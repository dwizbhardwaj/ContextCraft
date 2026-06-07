"""Retrieval-augmented context fetching for the session engine.

Uses Pinecone semantic search when configured, otherwise falls back to the
document's chunks stored in Postgres so the flow works in local dev.
"""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import embeddings, vectorstore
from app.models import DocumentChunk


async def retrieve_context(
    db: AsyncSession,
    query: str,
    document_id: str,
    user_id: str,
    top_k: int = 10,
) -> list[str]:
    """Return the most relevant chunk texts for the query."""
    # Try semantic search first.
    if vectorstore.is_configured() and query.strip():
        try:
            vec = embeddings.embed_texts([query])[0]
            hits = vectorstore.search(vec, document_id, user_id, top_k)
            if hits:
                return hits
        except Exception:  # noqa: BLE001 - fall back to DB
            pass

    # Fallback: pull stored chunks from Postgres (ordered by index).
    rows = await db.execute(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
        .limit(top_k)
    )
    return [r.text for r in rows.scalars().all()]
