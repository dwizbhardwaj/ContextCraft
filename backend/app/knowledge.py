"""UserKnowledgeModel updates derived from session evaluations."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import UserConceptScore
from app.schemas import Evaluation

BASE_INCREMENT = 5
BASE_DECREMENT = 2


def _clamp(value: float) -> float:
    return max(0.0, min(100.0, value))


async def _get_or_create(
    db: AsyncSession, user_id: str, concept: str, document_id: str | None
) -> UserConceptScore:
    row = (
        await db.execute(
            select(UserConceptScore).where(
                UserConceptScore.user_id == user_id,
                UserConceptScore.concept == concept,
                UserConceptScore.document_id == document_id,
            )
        )
    ).scalar_one_or_none()
    if row is None:
        row = UserConceptScore(
            user_id=user_id, concept=concept, document_id=document_id, score=0.0
        )
        db.add(row)
    return row


async def update_concept_scores(
    db: AsyncSession,
    user_id: str,
    document_id: str | None,
    evaluation: Evaluation,
) -> None:
    """Apply increments/decrements based on demonstrated and missed concepts."""
    level = max(1, min(6, evaluation.bloom_level))
    inc = level * BASE_INCREMENT
    dec = level * BASE_DECREMENT

    for concept in evaluation.concepts_demonstrated:
        if not concept:
            continue
        row = await _get_or_create(db, user_id, concept.strip(), document_id)
        row.score = _clamp(row.score + inc)

    for concept in evaluation.concepts_missed:
        if not concept:
            continue
        row = await _get_or_create(db, user_id, concept.strip(), document_id)
        row.score = _clamp(row.score - dec)


async def build_summary(
    db: AsyncSession, user_id: str, document_id: str | None
) -> str:
    """Human-readable knowledge summary for the Claude system prompt."""
    rows = (
        await db.execute(
            select(UserConceptScore)
            .where(
                UserConceptScore.user_id == user_id,
                UserConceptScore.document_id == document_id,
            )
            .order_by(UserConceptScore.score.desc())
            .limit(20)
        )
    ).scalars().all()
    if not rows:
        return ""
    return "\n".join(f"- {r.concept}: {round(r.score)}/100" for r in rows)


async def starting_bloom_level(
    db: AsyncSession, user_id: str, document_id: str | None
) -> int:
    """Pick the opening Bloom level from prior mastery (level 1 for new users)."""
    rows = (
        await db.execute(
            select(UserConceptScore.score).where(
                UserConceptScore.user_id == user_id,
                UserConceptScore.document_id == document_id,
            )
        )
    ).scalars().all()
    if not rows:
        return 1
    avg = sum(rows) / len(rows)
    if avg >= 80:
        return 4
    if avg >= 60:
        return 3
    if avg >= 40:
        return 2
    return 1


def difficulty_to_level(current: int, difficulty: str) -> int:
    if difficulty == "harder":
        return min(6, current + 1)
    if difficulty == "easier":
        return max(1, current - 1)
    return current
