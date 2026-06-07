"""Clerk authentication for FastAPI.

Validates the Clerk session JWT carried in the `Authorization: Bearer <token>`
header using Clerk's official Python SDK (`clerk-backend-api`). The verified
Clerk user id (the token's `sub` claim) is injected into route handlers.
"""

from functools import lru_cache

import httpx
from clerk_backend_api import AuthenticateRequestOptions, Clerk
from fastapi import Depends, HTTPException, Request, status

from app.config import Settings, get_settings


@lru_cache
def _clerk_client() -> Clerk:
    settings = get_settings()
    return Clerk(bearer_auth=settings.clerk_secret_key)


class AuthContext:
    """Authenticated request context."""

    def __init__(self, user_id: str, claims: dict):
        self.user_id = user_id
        self.claims = claims


async def require_auth(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> AuthContext:
    """Dependency that authenticates the incoming request via Clerk.

    Raises 401 if the token is missing, invalid, or expired.
    """
    if not settings.clerk_secret_key:
        # Local dev without Clerk: resolve to the demo user so the app is usable.
        return AuthContext(user_id=settings.dev_user_id, claims={"sub": settings.dev_user_id})

    # Adapt the FastAPI request into the httpx.Request the SDK expects.
    httpx_request = httpx.Request(
        method=request.method,
        url=str(request.url),
        headers=dict(request.headers),
    )

    try:
        state = _clerk_client().authenticate_request(
            httpx_request,
            AuthenticateRequestOptions(
                authorized_parties=settings.allowed_origins,
            ),
        )
    except Exception as exc:  # noqa: BLE001 - surface as a clean 401
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not verify authentication token.",
        ) from exc

    if not state.is_signed_in:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=getattr(state, "reason", None) or "Not authenticated.",
        )

    claims = dict(state.payload or {})
    user_id = claims.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is missing a subject claim.",
        )

    return AuthContext(user_id=user_id, claims=claims)


async def authenticate_token(token: str | None) -> AuthContext | None:
    """Validate a raw Clerk JWT (e.g. from a WebSocket query param).

    Returns an AuthContext on success, or None if the token is missing/invalid.
    When Clerk is not configured (local dev), returns a dev context so the
    flow remains usable offline.
    """
    settings = get_settings()
    if not settings.clerk_secret_key:
        return AuthContext(user_id=settings.dev_user_id, claims={"sub": settings.dev_user_id})
    if not token:
        return None

    httpx_request = httpx.Request(
        method="GET",
        url="http://localhost/ws",
        headers={"Authorization": f"Bearer {token}"},
    )
    try:
        state = _clerk_client().authenticate_request(
            httpx_request,
            AuthenticateRequestOptions(authorized_parties=settings.allowed_origins),
        )
    except Exception:  # noqa: BLE001
        return None
    if not state.is_signed_in:
        return None
    claims = dict(state.payload or {})
    user_id = claims.get("sub")
    if not user_id:
        return None
    return AuthContext(user_id=user_id, claims=claims)
