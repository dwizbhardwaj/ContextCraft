"""XP, levels, streaks, and badge awarding."""

from __future__ import annotations

from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app import analytics, badges
from app.models import Document, Session, UserBadge, UserConceptScore, UserGamification

MAX_LEVEL = 20

LEVEL_TITLES = [
    (1, "Novice"),
    (5, "Scholar"),
    (9, "Expert"),
    (13, "Sage"),
    (17, "Oracle"),
]


def xp_threshold(level: int) -> int:
    """Cumulative XP required to reach a given level (level 1 = 0)."""
    n = level - 1
    return 100 * n + 25 * n * n


def level_from_xp(xp: int) -> int:
    level = 1
    for lvl in range(1, MAX_LEVEL + 1):
        if xp >= xp_threshold(lvl):
            level = lvl
        else:
            break
    return level


def level_title(level: int) -> str:
    title = "Novice"
    for threshold, name in LEVEL_TITLES:
        if level >= threshold:
            title = name
    return title


def level_progress(xp: int) -> tuple[int, int, int]:
    """Return (level, xp_into_level, xp_needed_for_next)."""
    level = level_from_xp(xp)
    current_floor = xp_threshold(level)
    if level >= MAX_LEVEL:
        return level, xp - current_floor, 0
    next_floor = xp_threshold(level + 1)
    return level, xp - current_floor, next_floor - current_floor


async def compute_stats(db: AsyncSession, user_id: str) -> dict:
    sessions = (
        await db.execute(select(Session).where(Session.user_id == user_id))
    ).scalars().all()

    documents = (
        await db.execute(
            select(func.count(Document.id)).where(Document.user_id == user_id)
        )
    ).scalar_one()

    concept_scores = (
        await db.execute(
            select(UserConceptScore.score).where(UserConceptScore.user_id == user_id)
        )
    ).scalars().all()

    dates = [s.started_at.date() for s in sessions if s.started_at]

    def minutes(s: Session) -> float:
        if s.ended_at and s.started_at:
            return (s.ended_at - s.started_at).total_seconds() / 60
        return 0.0

    return {
        "total_sessions": len(sessions),
        "total_questions": sum(s.total_questions for s in sessions),
        "concepts_mastered": sum(1 for c in concept_scores if c >= 80),
        "concepts_90": sum(1 for c in concept_scores if c >= 90),
        "documents": int(documents),
        "distinct_docs_studied": len({s.document_id for s in sessions}),
        "max_bloom": max((s.bloom_level_reached for s in sessions), default=0),
        "longest_streak": analytics.compute_longest_streak(dates),
        "current_streak": analytics.compute_streak(dates),
        "has_perfect": any(s.avg_score >= 100 for s in sessions),
        "has_speed_90_under10": any(
            s.avg_score >= 90 and 0 < minutes(s) < 10 for s in sessions
        ),
        "has_night_owl": any(
            s.started_at and 0 <= s.started_at.hour < 4 for s in sessions
        ),
        "has_early_bird": any(
            s.started_at and 4 <= s.started_at.hour < 7 for s in sessions
        ),
        "active_dates": sorted({d.isoformat() for d in dates}),
    }


def total_xp(stats: dict) -> int:
    return (
        stats["total_questions"] * 10
        + stats["concepts_mastered"] * 20
        + stats["total_sessions"] * 50
        + (stats["longest_streak"] // 7) * 100
    )


async def _get_or_create(db: AsyncSession, user_id: str) -> UserGamification:
    row = (
        await db.execute(
            select(UserGamification).where(UserGamification.user_id == user_id)
        )
    ).scalar_one_or_none()
    if row is None:
        row = UserGamification(user_id=user_id)
        db.add(row)
    return row


async def sync(db: AsyncSession, user_id: str) -> tuple[UserGamification, dict, int]:
    """Recompute XP/streaks, persist, and return (record, stats, xp_gained)."""
    stats = await compute_stats(db, user_id)
    new_xp = total_xp(stats)

    record = await _get_or_create(db, user_id)
    xp_gained = max(0, new_xp - record.xp)
    record.xp = new_xp
    record.level = level_from_xp(new_xp)
    record.current_streak = stats["current_streak"]
    record.longest_streak = stats["longest_streak"]

    return record, stats, xp_gained


async def award_badges(
    db: AsyncSession, user_id: str, stats: dict
) -> list[badges.Badge]:
    """Insert any newly satisfied badges; return the new ones."""
    unlocked = badges.evaluate(stats)

    existing = set(
        (
            await db.execute(
                select(UserBadge.badge_id).where(UserBadge.user_id == user_id)
            )
        ).scalars().all()
    )
    new_ids = unlocked - existing
    for badge_id in new_ids:
        db.add(UserBadge(user_id=user_id, badge_id=badge_id))

    return [badges.BADGES_BY_ID[bid] for bid in new_ids if bid in badges.BADGES_BY_ID]
