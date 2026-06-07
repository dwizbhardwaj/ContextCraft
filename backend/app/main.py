"""ContextCraft FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.routers import dashboard, documents, gamification, progress, reports, sessions, users
from app.ws_manager import broadcaster
from fastapi import WebSocket, WebSocketDisconnect

settings = get_settings()

# Optional Sentry error tracking — initialized only when a DSN is configured.
if settings.sentry_dsn:
    import sentry_sdk

    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        environment=settings.environment,
        traces_sample_rate=0.1,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure tables exist on startup (dev convenience; use migrations in prod).
    await init_db()
    yield


TAGS_METADATA = [
    {"name": "users", "description": "User profile and onboarding preferences."},
    {"name": "documents", "description": "Upload, ingest, list, and delete study documents."},
    {"name": "sessions", "description": "Adaptive Socratic learning sessions and streaming."},
    {"name": "dashboard", "description": "Aggregated stats and knowledge-graph data."},
    {"name": "progress", "description": "Charts: scores, Bloom radar, heatmap, streaks."},
    {"name": "reports", "description": "Shareable learning report generation."},
    {"name": "gamification", "description": "XP, levels, streaks, and achievement badges."},
    {"name": "health", "description": "Service health checks."},
]

app = FastAPI(
    title="ContextCraft API",
    version="0.1.0",
    description=(
        "Backend API for **ContextCraft** — an AI-powered adaptive learning "
        "platform. Upload documents, learn through Socratic questioning powered "
        "by Claude, and track mastery across a knowledge graph.\n\n"
        "All `/api/*` routes require a Clerk JWT in the `Authorization: Bearer` "
        "header. Use the **Authorize** button with a session token to try them."
    ),
    contact={"name": "ContextCraft", "url": "https://github.com/contextcraft/contextcraft"},
    license_info={"name": "MIT"},
    openapi_tags=TAGS_METADATA,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(documents.router)
app.include_router(sessions.router)
app.include_router(dashboard.router)
app.include_router(progress.router)
app.include_router(reports.router)
app.include_router(gamification.router)


@app.websocket("/ws/sessions/{session_id}")
async def session_ws(websocket: WebSocket, session_id: str) -> None:
    """Bidirectional Socratic session channel."""
    await sessions.run_session_socket(websocket, session_id)


@app.websocket("/ws/documents/{document_id}/status")
async def document_status_ws(websocket: WebSocket, document_id: str) -> None:
    """Push live ingestion progress for a document to the client."""
    await broadcaster.connect(document_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        await broadcaster.disconnect(document_id, websocket)
    except Exception:  # noqa: BLE001
        await broadcaster.disconnect(document_id, websocket)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok"}
