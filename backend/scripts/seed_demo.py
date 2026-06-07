"""Seed a rich DEMO account so interviewers see a populated app immediately.

Creates: 3 documents (CS fundamentals, Python tutorial, ML concepts),
14 daily sessions (a real 14-day streak) with realistic scores/Bloom levels,
concept mastery scores, and unlocked badges.

Usage (from backend/):  python -m scripts.seed_demo
Idempotent: prior demo data is wiped and recreated.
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

DOCUMENTS = [
    {
        "title": "CS Fundamentals — Algorithms & Data Structures",
        "file_type": "pdf",
        "concepts": ["Big-O Notation", "Recursion", "Hash Tables", "Binary Search"],
        "chunks": [
            "Big-O notation describes the upper bound of an algorithm's growth rate as input size increases.",
            "A hash table maps keys to values using a hash function, giving average O(1) lookups.",
            "Binary search halves the search space each step, running in O(log n) on sorted input.",
        ],
    },
    {
        "title": "Python Tutorial — Intermediate Patterns",
        "file_type": "md",
        "concepts": ["List Comprehensions", "Decorators", "Generators", "Context Managers"],
        "chunks": [
            "List comprehensions build lists concisely: [x*x for x in range(10) if x % 2 == 0].",
            "Decorators wrap functions to extend behavior without modifying their body.",
            "Generators yield values lazily, enabling memory-efficient iteration.",
        ],
    },
    {
        "title": "Machine Learning Concepts",
        "file_type": "url",
        "concepts": ["Gradient Descent", "Overfitting", "Backpropagation", "Regularization"],
        "chunks": [
            "Gradient descent iteratively updates parameters in the direction of steepest loss decrease.",
            "Overfitting happens when a model memorizes training data and fails to generalize.",
            "Regularization (L1/L2) penalizes complexity to improve generalization.",
        ],
    },
]


async def _wipe(db) -> None:
    sessions = (
        await db.execute(select(Session.id).where(Session.user_id == DEMO_USER_ID))
    ).scalars().all()
    if sessions:
        await db.execute(delete(SessionMessage).where(SessionMessage.session_id.in_(sessions)))
    docs = (
        await db.execute(select(Document.id).where(Document.user_id == DEMO_USER_ID))
    ).scalars().all()
    if docs:
        await db.execute(delete(DocumentChunk).where(DocumentChunk.document_id.in_(docs)))
    await db.execute(delete(Session).where(Session.user_id == DEMO_USER_ID))
    await db.execute(delete(Document).where(Document.user_id == DEMO_USER_ID))
    await db.execute(delete(UserConceptScore).where(UserConceptScore.user_id == DEMO_USER_ID))
    await db.execute(delete(UserBadge).where(UserBadge.user_id == DEMO_USER_ID))
    await db.execute(delete(UserGamification).where(UserGamification.user_id == DEMO_USER_ID))
    await db.execute(delete(User).where(User.clerk_user_id == DEMO_USER_ID))


async def seed() -> None:
    await init_db()
    async with AsyncSessionLocal() as db:
        await _wipe(db)

        db.add(
            User(
                clerk_user_id=DEMO_USER_ID,
                email="demo@contextcraft.dev",
                learning_goal="Master CS, Python, and ML fundamentals",
                topics=["Programming", "Math", "Science"],
                learning_style="deep_dives",
                daily_goal_minutes=30,
            )
        )

        # Documents + chunks
        doc_rows: list[Document] = []
        for spec in DOCUMENTS:
            doc = Document(
                user_id=DEMO_USER_ID,
                title=spec["title"],
                file_type=spec["file_type"],
                source_url="https://example.com/ml" if spec["file_type"] == "url" else None,
                s3_url=None if spec["file_type"] == "url" else f"file:///seed/{spec['title']}.bin",
                status="ready",
                step="ready",
                page_count=18 if spec["file_type"] == "pdf" else None,
                chunk_count=len(spec["chunks"]),
            )
            db.add(doc)
            doc_rows.append(doc)
        await db.flush()

        for doc, spec in zip(doc_rows, DOCUMENTS):
            for i, text in enumerate(spec["chunks"]):
                db.add(
                    DocumentChunk(
                        document_id=doc.id,
                        chunk_index=i,
                        text=text,
                        embedding_id=f"{doc.id}:{i}:seed",
                    )
                )

        # 14 daily sessions -> real 14-day streak. Scores climb; Bloom rises.
        now = datetime.now(timezone.utc)
        for day in range(14):
            spec = DOCUMENTS[day % 3]
            doc = doc_rows[day % 3]
            # Score climbs from ~55 to ~98 over the two weeks.
            score = min(100, 55 + day * 3 + (10 if day == 13 else 0))
            bloom = min(6, 1 + day // 2)

            # Vary timing to unlock Night Owl (after midnight) + Speed Learner.
            hour_offset = 1 if day != 4 else 25  # day 4 lands after midnight
            started = now - timedelta(days=13 - day, hours=hour_offset)
            duration = 8 if (day >= 11 and score >= 90) else 16  # quick high-scorers
            ended = started + timedelta(minutes=duration)

            session = Session(
                user_id=DEMO_USER_ID,
                document_id=doc.id,
                concept_map=spec["concepts"],
                total_questions=4,
                avg_score=float(score),
                bloom_level_reached=bloom,
                started_at=started,
                ended_at=ended,
            )
            db.add(session)
            await db.flush()

            concept = spec["concepts"][day % len(spec["concepts"])]
            db.add(
                SessionMessage(
                    session_id=session.id,
                    role="user",
                    content=f"I think {concept.lower()} works by breaking the problem into smaller parts.",
                    timestamp=started + timedelta(minutes=1),
                )
            )
            db.add(
                SessionMessage(
                    session_id=session.id,
                    role="assistant",
                    content=f"Good intuition! Can you apply {concept} to a concrete example and predict the outcome?",
                    bloom_level=bloom,
                    evaluation={
                        "score": score,
                        "bloom_level": bloom,
                        "concepts_demonstrated": [concept],
                        "concepts_missed": [],
                        "next_question_difficulty": "harder",
                    },
                    timestamp=started + timedelta(minutes=2),
                )
            )

        # Concept scores — make 10+ concepts >= 90 (unlocks Concept Master).
        all_concepts = [(c, d.id) for d, spec in zip(doc_rows, DOCUMENTS) for c in spec["concepts"]]
        for idx, (concept, doc_id) in enumerate(all_concepts):
            score = 92 + (idx % 5) if idx < 10 else 70 - idx  # 10 strong, rest weaker
            db.add(
                UserConceptScore(
                    user_id=DEMO_USER_ID,
                    concept=concept,
                    document_id=doc_id,
                    score=float(max(20, min(100, score))),
                )
            )

        # Gamification snapshot (recomputed on profile load, seeded for immediacy).
        db.add(
            UserGamification(
                user_id=DEMO_USER_ID,
                xp=1840,
                level=8,
                current_streak=14,
                longest_streak=14,
            )
        )
        for badge_id in [
            "first_step",
            "deep_diver",
            "creator",
            "seven_day_warrior",
            "concept_master",
            "perfectionist",
            "speed_learner",
            "night_owl",
        ]:
            db.add(UserBadge(user_id=DEMO_USER_ID, badge_id=badge_id))

        await db.commit()

    print(
        f"Seeded rich demo for '{DEMO_USER_ID}': "
        f"{len(DOCUMENTS)} documents, 14 sessions, 14-day streak, 8 badges."
    )


if __name__ == "__main__":
    asyncio.run(seed())
