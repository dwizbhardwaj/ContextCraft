"""Shared analytics helpers for the dashboard and session listing."""

from __future__ import annotations

from datetime import date, timedelta
from itertools import combinations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Session, SessionMessage


def bloom_from_score(score: float) -> int:
    """Map a 0-100 mastery score to a 1-6 Bloom level for visualization."""
    if score >= 85:
        return 6
    if score >= 70:
        return 5
    if score >= 55:
        return 4
    if score >= 40:
        return 3
    if score >= 20:
        return 2
    return 1


async def session_concepts(db: AsyncSession, user_id: str) -> dict[str, set[str]]:
    """Return {session_id: {concepts demonstrated in that session}}."""
    rows = (
        await db.execute(
            select(SessionMessage.session_id, SessionMessage.evaluation)
            .join(Session, Session.id == SessionMessage.session_id)
            .where(Session.user_id == user_id)
        )
    ).all()

    result: dict[str, set[str]] = {}
    for session_id, evaluation in rows:
        if not evaluation:
            continue
        concepts = evaluation.get("concepts_demonstrated") or []
        bucket = result.setdefault(session_id, set())
        for c in concepts:
            if c:
                bucket.add(c.strip())
    return result


def cooccurrence_edges(
    per_session: dict[str, set[str]],
) -> list[tuple[str, str, int]]:
    """Build weighted undirected edges from concept co-occurrence per session."""
    weights: dict[tuple[str, str], int] = {}
    for concepts in per_session.values():
        for a, b in combinations(sorted(concepts), 2):
            key = (a, b)
            weights[key] = weights.get(key, 0) + 1
    return [(a, b, w) for (a, b), w in weights.items()]


def compute_streak(session_dates: list[date]) -> int:
    if not session_dates:
        return 0
    unique = sorted(set(session_dates), reverse=True)
    today = date.today()
    # Streak is only "current" if there was activity today or yesterday.
    if unique[0] < today - timedelta(days=1):
        return 0
    streak = 0
    cursor = unique[0]
    for d in unique:
        if d == cursor:
            streak += 1
            cursor = cursor - timedelta(days=1)
        elif d < cursor:
            break
    return streak


def compute_longest_streak(session_dates: list[date]) -> int:
    """Longest run of consecutive days with activity."""
    if not session_dates:
        return 0
    unique = sorted(set(session_dates))
    longest = 1
    run = 1
    for prev, cur in zip(unique, unique[1:]):
        if cur - prev == timedelta(days=1):
            run += 1
            longest = max(longest, run)
        else:
            run = 1
    return longest
