"""Dashboard aggregation endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app import analytics
from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import Document, Session, UserConceptScore
from app.schemas import (
    DashboardStats,
    GraphEdge,
    GraphNode,
    KnowledgeGraph,
    WeakConcept,
)

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

MASTERY_THRESHOLD = 80


@router.get("/stats", response_model=DashboardStats)
async def get_stats(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> DashboardStats:
    total_sessions = (
        await db.execute(
            select(func.count(Session.id)).where(Session.user_id == auth.user_id)
        )
    ).scalar_one()

    scores = (
        await db.execute(
            select(UserConceptScore.score).where(
                UserConceptScore.user_id == auth.user_id
            )
        )
    ).scalars().all()
    concepts_mastered = sum(1 for s in scores if s >= MASTERY_THRESHOLD)

    avg_session = (
        await db.execute(
            select(func.avg(Session.avg_score)).where(
                Session.user_id == auth.user_id, Session.total_questions > 0
            )
        )
    ).scalar_one()
    average_score = round(float(avg_session), 1) if avg_session is not None else 0.0

    started = (
        await db.execute(
            select(Session.started_at).where(Session.user_id == auth.user_id)
        )
    ).scalars().all()
    streak = analytics.compute_streak([d.date() for d in started if d])

    return DashboardStats(
        total_sessions=total_sessions,
        concepts_mastered=concepts_mastered,
        current_streak=streak,
        average_score=average_score,
    )


@router.get("/knowledge-graph", response_model=KnowledgeGraph)
async def get_knowledge_graph(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> KnowledgeGraph:
    rows = (
        await db.execute(
            select(UserConceptScore).where(UserConceptScore.user_id == auth.user_id)
        )
    ).scalars().all()

    # Collapse duplicate concepts (same concept across documents) by max score.
    best: dict[str, float] = {}
    for r in rows:
        best[r.concept] = max(best.get(r.concept, 0.0), r.score)

    nodes = [
        GraphNode(
            id=concept,
            label=concept,
            score=round(score, 1),
            bloom_level=analytics.bloom_from_score(score),
        )
        for concept, score in best.items()
    ]

    per_session = await analytics.session_concepts(db, auth.user_id)
    node_ids = set(best.keys())
    edges = [
        GraphEdge(source=a, target=b, weight=w)
        for a, b, w in analytics.cooccurrence_edges(per_session)
        if a in node_ids and b in node_ids
    ]

    return KnowledgeGraph(nodes=nodes, edges=edges)


@router.get("/weak-concepts", response_model=list[WeakConcept])
async def get_weak_concepts(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[WeakConcept]:
    rows = (
        await db.execute(
            select(UserConceptScore)
            .where(UserConceptScore.user_id == auth.user_id)
            .order_by(UserConceptScore.score.asc())
            .limit(5)
        )
    ).scalars().all()

    # Resolve document titles for any referenced documents.
    doc_ids = {r.document_id for r in rows if r.document_id}
    titles: dict[str, str] = {}
    if doc_ids:
        docs = (
            await db.execute(
                select(Document.id, Document.title).where(Document.id.in_(doc_ids))
            )
        ).all()
        titles = {d_id: title for d_id, title in docs}

    return [
        WeakConcept(
            concept=r.concept,
            score=round(r.score, 1),
            document_id=r.document_id,
            document_title=titles.get(r.document_id) if r.document_id else None,
        )
        for r in rows
    ]
