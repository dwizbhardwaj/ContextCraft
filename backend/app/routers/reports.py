"""Shareable learning reports."""

from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import Report, Session, UserConceptScore
from app.schemas import ReportCreateRequest, ReportPayload, ReportResponse

router = APIRouter(prefix="/api/reports", tags=["reports"])

REPORT_TTL_DAYS = 90
MASTERY_THRESHOLD = 80


@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_report(
    body: ReportCreateRequest,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> ReportResponse:
    # Aggregate the snapshot.
    scores = (
        await db.execute(
            select(UserConceptScore)
            .where(UserConceptScore.user_id == auth.user_id)
            .order_by(UserConceptScore.score.desc())
        )
    ).scalars().all()
    top = scores[0] if scores else None
    concepts_mastered = sum(1 for s in scores if s.score >= MASTERY_THRESHOLD)

    total_sessions = (
        await db.execute(
            select(func.count(Session.id)).where(Session.user_id == auth.user_id)
        )
    ).scalar_one()
    avg_score = (
        await db.execute(
            select(func.avg(Session.avg_score)).where(
                Session.user_id == auth.user_id, Session.total_questions > 0
            )
        )
    ).scalar_one()

    from app import analytics

    started = (
        await db.execute(
            select(Session.started_at).where(Session.user_id == auth.user_id)
        )
    ).scalars().all()
    dates = [d.date() for d in started if d]
    current_streak = analytics.compute_streak(dates)
    date_range = (
        f"{min(dates).isoformat()} – {max(dates).isoformat()}" if dates else ""
    )

    display_name = (
        body.display_name
        or auth.claims.get("name")
        or auth.claims.get("email")
        or "ContextCraft Learner"
    )

    payload = ReportPayload(
        display_name=display_name,
        top_concept=top.concept if top else None,
        top_concept_score=round(top.score, 1) if top else 0.0,
        current_streak=current_streak,
        avg_score=round(float(avg_score or 0), 1),
        concepts_mastered=concepts_mastered,
        total_sessions=total_sessions,
        date_range=date_range,
    )

    now = datetime.now(timezone.utc)
    report = Report(
        token=secrets.token_urlsafe(16),
        user_id=auth.user_id,
        payload=payload.model_dump(by_alias=True),
        expires_at=now + timedelta(days=REPORT_TTL_DAYS),
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    return ReportResponse(
        token=report.token,
        payload=payload,
        created_at=report.created_at,
        expires_at=report.expires_at,
        expired=False,
    )


@router.get("/{token}", response_model=ReportResponse)
async def get_report(token: str, db: AsyncSession = Depends(get_db)) -> ReportResponse:
    """Public, unauthenticated read of a shareable report."""
    report = (
        await db.execute(select(Report).where(Report.token == token))
    ).scalar_one_or_none()
    if report is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report not found.")

    expired = bool(
        report.expires_at and report.expires_at < datetime.now(timezone.utc)
    )
    return ReportResponse(
        token=report.token,
        payload=ReportPayload.model_validate(report.payload),
        created_at=report.created_at,
        expires_at=report.expires_at,
        expired=expired,
    )
