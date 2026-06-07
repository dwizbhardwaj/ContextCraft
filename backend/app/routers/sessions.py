"""Adaptive Socratic session engine: start, end, and the streaming WebSocket."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import analytics, knowledge, llm, rag
from app.auth import AuthContext, authenticate_token, require_auth
from app.database import AsyncSessionLocal, get_db
from app.models import Document, Session, SessionMessage
from app.schemas import (
    SessionListItem,
    SessionMessageResponse,
    SessionStartRequest,
    SessionStartResponse,
    SessionSummaryResponse,
)

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/start", response_model=SessionStartResponse)
async def start_session(
    payload: SessionStartRequest,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> SessionStartResponse:
    doc = (
        await db.execute(select(Document).where(Document.id == payload.document_id))
    ).scalar_one_or_none()
    if doc is None or doc.user_id != auth.user_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Document not found.")
    if doc.status != "ready":
        raise HTTPException(
            status.HTTP_409_CONFLICT, "Document is still processing."
        )

    # Retrieve representative context and identify concepts.
    context_chunks = await rag.retrieve_context(
        db, doc.title, doc.id, auth.user_id, top_k=10
    )
    context = "\n\n".join(context_chunks)
    concept_map = await llm.generate_concept_map(context)

    bloom_level = await knowledge.starting_bloom_level(db, auth.user_id, doc.id)
    knowledge_summary = await knowledge.build_summary(db, auth.user_id, doc.id)
    first_question = await llm.generate_first_question(
        context=context, bloom_level=bloom_level, knowledge_summary=knowledge_summary
    )

    session = Session(
        user_id=auth.user_id,
        document_id=doc.id,
        concept_map=concept_map,
        bloom_level_reached=bloom_level,
    )
    db.add(session)
    await db.flush()

    db.add(
        SessionMessage(
            session_id=session.id,
            role="assistant",
            content=first_question,
            bloom_level=bloom_level,
        )
    )
    await db.commit()
    await db.refresh(session)

    return SessionStartResponse(
        session_id=session.id,
        document_id=doc.id,
        first_question=first_question,
        bloom_level=bloom_level,
        concept_map=concept_map,
    )


@router.get("", response_model=list[SessionListItem])
async def list_sessions(
    limit: int = 5,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[SessionListItem]:
    """Return the user's most recent sessions with document titles + concepts."""
    sessions = (
        await db.execute(
            select(Session)
            .where(Session.user_id == auth.user_id)
            .order_by(Session.started_at.desc())
            .limit(max(1, min(50, limit)))
        )
    ).scalars().all()

    if not sessions:
        return []

    doc_ids = {s.document_id for s in sessions}
    docs = (
        await db.execute(
            select(Document.id, Document.title).where(Document.id.in_(doc_ids))
        )
    ).all()
    titles = {d_id: title for d_id, title in docs}

    per_session = await analytics.session_concepts(db, auth.user_id)

    return [
        SessionListItem(
            id=s.id,
            document_id=s.document_id,
            document_title=titles.get(s.document_id, "Untitled"),
            avg_score=round(s.avg_score, 1),
            bloom_level_reached=s.bloom_level_reached,
            total_questions=s.total_questions,
            concepts=sorted(per_session.get(s.id, set())),
            started_at=s.started_at,
            ended_at=s.ended_at,
        )
        for s in sessions
    ]


@router.get("/{session_id}/messages", response_model=list[SessionMessageResponse])
async def get_messages(
    session_id: str,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[SessionMessage]:
    session = await _owned_session(db, session_id, auth.user_id)
    rows = await db.execute(
        select(SessionMessage)
        .where(SessionMessage.session_id == session.id)
        .order_by(SessionMessage.timestamp)
    )
    return list(rows.scalars().all())


@router.post("/{session_id}/end", response_model=SessionSummaryResponse)
async def end_session(
    session_id: str,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> Session:
    session = await _owned_session(db, session_id, auth.user_id)

    msgs = (
        await db.execute(
            select(SessionMessage).where(
                SessionMessage.session_id == session.id,
                SessionMessage.role == "assistant",
            )
        )
    ).scalars().all()

    scored = [m.evaluation.get("score", 0) for m in msgs if m.evaluation]
    session.total_questions = len(scored)
    session.avg_score = round(sum(scored) / len(scored), 1) if scored else 0.0
    session.bloom_level_reached = max(
        [session.bloom_level_reached] + [m.bloom_level or 1 for m in msgs]
    )
    from sqlalchemy import func as sa_func

    session.ended_at = sa_func.now()
    await db.commit()
    await db.refresh(session)
    return session


async def _owned_session(
    db: AsyncSession, session_id: str, user_id: str
) -> Session:
    session = (
        await db.execute(select(Session).where(Session.id == session_id))
    ).scalar_one_or_none()
    if session is None or session.user_id != user_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Session not found.")
    return session


# ---------------------------------------------------------------------------
# WebSocket — registered at /ws/sessions/{session_id} in main.py
# ---------------------------------------------------------------------------

def _to_anthropic_messages(stored: list[SessionMessage]) -> list[dict]:
    """Map stored messages to Anthropic format, ensuring it starts with a user turn."""
    msgs = [{"role": m.role, "content": m.content} for m in stored]
    if msgs and msgs[0]["role"] == "assistant":
        msgs.insert(0, {"role": "user", "content": "Let's begin."})
    return msgs


async def run_session_socket(websocket: WebSocket, session_id: str) -> None:
    token = websocket.query_params.get("token")
    auth = await authenticate_token(token)
    if auth is None:
        await websocket.close(code=4401)
        return

    async with AsyncSessionLocal() as db:
        session = (
            await db.execute(select(Session).where(Session.id == session_id))
        ).scalar_one_or_none()
        if session is None or session.user_id != auth.user_id:
            await websocket.close(code=4404)
            return

        await websocket.accept()
        current_level = session.bloom_level_reached or 1

        try:
            while True:
                raw = await websocket.receive_text()
                answer = _extract_answer(raw)
                if not answer:
                    continue

                # Persist the learner's answer.
                db.add(
                    SessionMessage(
                        session_id=session.id, role="user", content=answer
                    )
                )
                await db.commit()

                # RAG: retrieve context relevant to the answer.
                context_chunks = await rag.retrieve_context(
                    db, answer, session.document_id, auth.user_id, top_k=10
                )
                context = "\n\n".join(context_chunks)
                summary = await knowledge.build_summary(
                    db, auth.user_id, session.document_id
                )

                # Share the chunks used for context (transparency panel).
                await websocket.send_json(
                    {"type": "context", "chunks": context_chunks[:3]}
                )

                history_rows = (
                    await db.execute(
                        select(SessionMessage)
                        .where(SessionMessage.session_id == session.id)
                        .order_by(SessionMessage.timestamp)
                    )
                ).scalars().all()
                history = _to_anthropic_messages(history_rows)

                await websocket.send_json({"type": "start"})

                async def on_token(chunk: str) -> None:
                    await websocket.send_json({"type": "token", "content": chunk})

                visible, evaluation = await llm.stream_socratic_turn(
                    history=history,
                    context=context,
                    knowledge_summary=summary,
                    bloom_level=current_level,
                    on_token=on_token,
                )

                # Persist assistant turn + evaluation.
                db.add(
                    SessionMessage(
                        session_id=session.id,
                        role="assistant",
                        content=visible,
                        evaluation=evaluation.model_dump(),
                        bloom_level=current_level,
                    )
                )

                # Update the knowledge model.
                await knowledge.update_concept_scores(
                    db, auth.user_id, session.document_id, evaluation
                )

                # Advance Bloom level and session aggregates.
                next_level = knowledge.difficulty_to_level(
                    current_level, evaluation.next_question_difficulty
                )
                session.total_questions += 1
                prev = session.avg_score * (session.total_questions - 1)
                session.avg_score = round(
                    (prev + evaluation.score) / session.total_questions, 1
                )
                session.bloom_level_reached = max(
                    session.bloom_level_reached, current_level, next_level
                )
                await db.commit()

                current_level = next_level

                await websocket.send_json(
                    {"type": "evaluation", "data": evaluation.model_dump()}
                )
                await websocket.send_json(
                    {"type": "done", "bloomLevel": next_level}
                )

        except WebSocketDisconnect:
            return
        except Exception as exc:  # noqa: BLE001
            try:
                await websocket.send_json({"type": "error", "message": str(exc)})
                await websocket.close(code=1011)
            except Exception:  # noqa: BLE001
                pass


def _extract_answer(raw: str) -> str:
    try:
        data = json.loads(raw)
        if isinstance(data, dict):
            return str(data.get("content", "")).strip()
    except Exception:  # noqa: BLE001
        pass
    return raw.strip()
