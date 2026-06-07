"""Seed the database with a demo user, documents, and session history.

Usage (from the backend/ directory):
    python -m scripts.seed

Idempotent: existing demo data is removed and recreated.
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select

from app.database import AsyncSessionLocal, init_db
from app.models import (
    Document,
    DocumentChunk,
    Session,
    SessionMessage,
    User,
    UserBadge,
    UserConceptScore,
    UserGamification,
)

DEMO_USER_ID = "user_demo_contextcraft"


async def _wipe(db) -> None:
    """Remove any prior demo data so the seed is repeatable."""
    sessions = (
        await db.execute(select(Session.id).where(Session.user_id == DEMO_USER_ID))
    ).scalars().all()
    if sessions:
        await db.execute(
            delete(SessionMessage).where(SessionMessage.session_id.in_(sessions))
        )
    docs = (
        await db.execute(select(Document.id).where(Document.user_id == DEMO_USER_ID))
    ).scalars().all()
    if docs:
        await db.execute(
            delete(DocumentChunk).where(DocumentChunk.document_id.in_(docs))
        )
    await db.execute(delete(Session).where(Session.user_id == DEMO_USER_ID))
    await db.execute(delete(Document).where(Document.user_id == DEMO_USER_ID))
    await db.execute(
        delete(UserConceptScore).where(UserConceptScore.user_id == DEMO_USER_ID)
    )
    await db.execute(delete(UserBadge).where(UserBadge.user_id == DEMO_USER_ID))
    await db.execute(
        delete(UserGamification).where(UserGamification.user_id == DEMO_USER_ID)
    )
    await db.execute(delete(User).where(User.clerk_user_id == DEMO_USER_ID))


async def seed() -> None:
    await init_db()
    async with AsyncSessionLocal() as db:
        await _wipe(db)

        # User
        db.add(
            User(
                clerk_user_id=DEMO_USER_ID,
                email="demo@contextcraft.dev",
                learning_goal="Understand machine learning fundamentals",
                topics=["Programming", "Math", "Science"],
                learning_style="deep_dives",
                daily_goal_minutes=30,
            )
        )

        # Documents (marked ready) + a couple of chunks each
        docs = [
            Document(
                user_id=DEMO_USER_ID,
                title="Intro to Neural Networks.pdf",
                file_type="pdf",
                s3_url="file:///seed/neural-networks.pdf",
                status="ready",
                step="ready",
                page_count=24,
                chunk_count=2,
            ),
            Document(
                user_id=DEMO_USER_ID,
                title="Photosynthesis Explained",
                file_type="url",
                source_url="https://example.com/photosynthesis",
                status="ready",
                step="ready",
                chunk_count=2,
            ),
        ]
        for d in docs:
            db.add(d)
        await db.flush()

        for d in docs:
            for i in range(2):
                db.add(
                    DocumentChunk(
                        document_id=d.id,
                        chunk_index=i,
                        text=f"Sample chunk {i} for {d.title}.",
                        embedding_id=f"{d.id}:{i}:seed",
                    )
                )

        # Sessions across the last several days, with messages + evaluations
        now = datetime.now(timezone.utc)
        concepts_pool = ["Backpropagation", "Gradient Descent", "Chloroplast", "ATP"]
        for day in range(5):
            started = now - timedelta(days=day, hours=1)
            ended = started + timedelta(minutes=18)
            score = 60 + day * 8
            session = Session(
                user_id=DEMO_USER_ID,
                document_id=docs[day % 2].id,
                concept_map=concepts_pool,
                total_questions=4,
                avg_score=float(score),
                bloom_level_reached=min(6, 2 + day),
                started_at=started,
                ended_at=ended,
            )
            db.add(session)
            await db.flush()

            db.add(
                SessionMessage(
                    session_id=session.id,
                    role="assistant",
                    content="What is the central idea here, and why does it matter?",
                    bloom_level=min(6, 2 + day),
                    evaluation={
                        "score": score,
                        "bloom_level": min(6, 2 + day),
                        "concepts_demonstrated": [concepts_pool[day % len(concepts_pool)]],
                        "concepts_missed": [],
                        "next_question_difficulty": "harder",
                    },
                    timestamp=started + timedelta(minutes=2),
                )
            )
            db.add(
                SessionMessage(
                    session_id=session.id,
                    role="user",
                    content="It converts inputs into outputs through weighted layers.",
                    timestamp=started + timedelta(minutes=1),
                )
            )

        # Concept scores
        for i, c in enumerate(concepts_pool):
            db.add(
                UserConceptScore(
                    user_id=DEMO_USER_ID,
                    concept=c,
                    document_id=docs[i % 2].id,
                    score=float(50 + i * 15),
                )
            )

        # Gamification snapshot
        db.add(
            UserGamification(
                user_id=DEMO_USER_ID,
                xp=520,
                level=4,
                current_streak=5,
                longest_streak=5,
            )
        )
        db.add(UserBadge(user_id=DEMO_USER_ID, badge_id="first_step"))

        await db.commit()
    print(f"Seeded demo data for user '{DEMO_USER_ID}'.")


if __name__ == "__main__":
    asyncio.run(seed())
