"""Progress analytics endpoints (charts)."""

from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app import analytics
from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import Document, Session, SessionMessage
from app.schemas import (
    BloomRadarPoint,
    DocumentProgress,
    HeatmapDay,
    ScorePoint,
    StreakInfo,
)

router = APIRouter(prefix="/api/progress", tags=["progress"])

BLOOM_NAMES = ["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"]


def _minutes(session: Session) -> int:
    if session.ended_at and session.started_at:
        delta = (session.ended_at - session.started_at).total_seconds() / 60
        return max(0, round(delta))
    return 0


@router.get("/score-over-time", response_model=list[ScorePoint])
async def score_over_time(
    range: str = Query("all", pattern="^(7d|30d|all)$"),
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[ScorePoint]:
    stmt = (
        select(Session)
        .where(Session.user_id == auth.user_id, Session.total_questions > 0)
        .order_by(Session.started_at.asc())
    )
    if range != "all":
        days = 7 if range == "7d" else 30
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        stmt = stmt.where(Session.started_at >= cutoff)

    sessions = (await db.execute(stmt)).scalars().all()
    return [
        ScorePoint(
            label=s.started_at.strftime("%b %d"),
            date=s.started_at.isoformat(),
            score=round(s.avg_score, 1),
        )
        for s in sessions
    ]


@router.get("/bloom-radar", response_model=list[BloomRadarPoint])
async def bloom_radar(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[BloomRadarPoint]:
    rows = (
        await db.execute(
            select(SessionMessage.bloom_level, func.count(SessionMessage.id))
            .join(Session, Session.id == SessionMessage.session_id)
            .where(
                Session.user_id == auth.user_id,
                SessionMessage.role == "assistant",
                SessionMessage.bloom_level.isnot(None),
            )
            .group_by(SessionMessage.bloom_level)
        )
    ).all()
    counts = {level: cnt for level, cnt in rows}
    return [
        BloomRadarPoint(level=BLOOM_NAMES[i], value=int(counts.get(i + 1, 0)))
        for i in range(6)
    ]


@router.get("/by-document", response_model=list[DocumentProgress])
async def by_document(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[DocumentProgress]:
    rows = (
        await db.execute(
            select(
                Session.document_id,
                func.count(Session.id),
                func.avg(Session.avg_score),
            )
            .where(Session.user_id == auth.user_id)
            .group_by(Session.document_id)
        )
    ).all()
    if not rows:
        return []

    doc_ids = [r[0] for r in rows]
    docs = (
        await db.execute(
            select(Document.id, Document.title).where(Document.id.in_(doc_ids))
        )
    ).all()
    titles = {d_id: title for d_id, title in docs}

    return [
        DocumentProgress(
            document_title=titles.get(doc_id, "Untitled"),
            sessions=int(count),
            avg_score=round(float(avg or 0), 1),
        )
        for doc_id, count, avg in rows
    ]


@router.get("/heatmap", response_model=list[HeatmapDay])
async def heatmap(
    weeks: int = Query(12, ge=1, le=53),
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[HeatmapDay]:
    cutoff = datetime.now(timezone.utc) - timedelta(weeks=weeks)
    sessions = (
        await db.execute(
            select(Session).where(
                Session.user_id == auth.user_id, Session.started_at >= cutoff
            )
        )
    ).scalars().all()

    minutes: dict[str, int] = defaultdict(int)
    counts: dict[str, int] = defaultdict(int)
    for s in sessions:
        key = s.started_at.date().isoformat()
        minutes[key] += _minutes(s)
        counts[key] += 1

    return [
        HeatmapDay(date=day, minutes=minutes[day], sessions=counts[day])
        for day in sorted(minutes.keys() | counts.keys())
    ]


@router.get("/streak", response_model=StreakInfo)
async def streak(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> StreakInfo:
    started = (
        await db.execute(
            select(Session.started_at).where(Session.user_id == auth.user_id)
        )
    ).scalars().all()
    dates = [d.date() for d in started if d]
    return StreakInfo(
        current_streak=analytics.compute_streak(dates),
        longest_streak=analytics.compute_longest_streak(dates),
    )
