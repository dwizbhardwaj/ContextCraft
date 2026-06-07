"""Gamification endpoints: post-session check and profile."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import badges as badge_defs
from app import gamification
from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import UserBadge
from app.schemas import (
    BadgeInfo,
    GamificationCheckResult,
    GamificationProfile,
)

router = APIRouter(prefix="/api/gamification", tags=["gamification"])


def _badge_info(badge: badge_defs.Badge, unlocked: bool, unlocked_at=None) -> BadgeInfo:
    return BadgeInfo(
        id=badge.id,
        name=badge.name,
        description=badge.description,
        icon=badge.icon,
        hidden=badge.hidden,
        unlocked=unlocked,
        unlocked_at=unlocked_at,
    )


@router.post("/check", response_model=GamificationCheckResult)
async def check(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> GamificationCheckResult:
    """Recompute XP/streaks and award any newly earned badges."""
    record = (
        await db.execute(
            select(gamification.UserGamification).where(
                gamification.UserGamification.user_id == auth.user_id
            )
        )
    ).scalar_one_or_none()
    prev_level = record.level if record else 1

    record, stats, xp_gained = await gamification.sync(db, auth.user_id)
    new_badges = await gamification.award_badges(db, auth.user_id, stats)
    await db.commit()

    return GamificationCheckResult(
        xp_gained=xp_gained,
        total_xp=record.xp,
        level=record.level,
        level_title=gamification.level_title(record.level),
        leveled_up=record.level > prev_level,
        current_streak=record.current_streak,
        longest_streak=record.longest_streak,
        new_badges=[_badge_info(b, True) for b in new_badges],
    )


@router.get("/profile", response_model=GamificationProfile)
async def profile(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> GamificationProfile:
    record, stats, _ = await gamification.sync(db, auth.user_id)
    # Persist the refreshed snapshot so XP stays current on view.
    await db.commit()

    unlocked_rows = (
        await db.execute(
            select(UserBadge.badge_id, UserBadge.unlocked_at).where(
                UserBadge.user_id == auth.user_id
            )
        )
    ).all()
    unlocked = {bid: at for bid, at in unlocked_rows}

    level, xp_into, xp_next = gamification.level_progress(record.xp)

    badges_info = [
        _badge_info(b, b.id in unlocked, unlocked.get(b.id))
        for b in badge_defs.BADGES
    ]

    return GamificationProfile(
        xp=record.xp,
        level=level,
        level_title=gamification.level_title(level),
        xp_into_level=xp_into,
        xp_for_next_level=xp_next,
        current_streak=record.current_streak,
        longest_streak=record.longest_streak,
        badges=badges_info,
        active_dates=stats["active_dates"],
    )
