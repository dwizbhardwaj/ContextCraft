"""User profile routes: onboarding setup and current-user lookup."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import User
from app.schemas import UserProfileResponse, UserSetupRequest

router = APIRouter(prefix="/api/users", tags=["users"])


async def _get_user(db: AsyncSession, clerk_user_id: str) -> User | None:
    result = await db.execute(
        select(User).where(User.clerk_user_id == clerk_user_id)
    )
    return result.scalar_one_or_none()


@router.post(
    "/setup",
    response_model=UserProfileResponse,
    status_code=status.HTTP_200_OK,
)
async def setup_user(
    payload: UserSetupRequest,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Create or update the authenticated user's profile from onboarding data.

    Idempotent: calling again updates the existing record so re-running
    onboarding never creates duplicates.
    """
    email = auth.claims.get("email")
    user = await _get_user(db, auth.user_id)

    if user is None:
        user = User(clerk_user_id=auth.user_id)
        db.add(user)

    user.email = email or user.email
    user.learning_goal = payload.learning_goal
    user.topics = payload.topics
    user.learning_style = payload.learning_style.value
    user.daily_goal_minutes = payload.daily_goal_minutes

    await db.commit()
    await db.refresh(user)
    return user


@router.get("/me", response_model=UserProfileResponse)
async def get_me(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Return the authenticated user's profile."""
    user = await _get_user(db, auth.user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found. Complete onboarding first.",
        )
    return user
