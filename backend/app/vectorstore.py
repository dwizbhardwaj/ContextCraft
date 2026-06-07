"""Pinecone vector store helpers (lazy pinecone import)."""

from __future__ import annotations

from functools import lru_cache

from app.config import get_settings
from app.embeddings import embedding_dimension


def is_configured() -> bool:
    return bool(get_settings().pinecone_api_key)


@lru_cache
def _index():
    from pinecone import Pinecone, ServerlessSpec  # lazy

    settings = get_settings()
    pc = Pinecone(api_key=settings.pinecone_api_key)

    existing = {i["name"] for i in pc.list_indexes()}
    if settings.pinecone_index not in existing:
        pc.create_index(
            name=settings.pinecone_index,
            dimension=embedding_dimension(),
            metric="cosine",
            spec=ServerlessSpec(cloud="aws", region=settings.pinecone_region),
        )
    return pc.Index(settings.pinecone_index)


def upsert_chunks(
    vectors: list[tuple[str, list[float], dict]],
) -> None:
    """Upsert (id, embedding, metadata) tuples. No-op if not configured."""
    if not is_configured() or not vectors:
        return
    index = _index()
    payload = [
        {"id": vid, "values": emb, "metadata": meta}
        for vid, emb, meta in vectors
    ]
    # Pinecone recommends batches of <=100.
    for start in range(0, len(payload), 100):
        index.upsert(vectors=payload[start : start + 100])


def delete_document(document_id: str) -> None:
    """Delete all vectors for a document by metadata filter."""
    if not is_configured():
        return
    index = _index()
    index.delete(filter={"document_id": document_id})


def search(
    query_vector: list[float],
    document_id: str,
    user_id: str,
    top_k: int = 10,
) -> list[str]:
    """Return the texts of the top_k most relevant chunks for a document."""
    if not is_configured():
        return []
    index = _index()
    result = index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True,
        filter={"document_id": document_id, "user_id": user_id},
    )
    matches = result.get("matches", []) if isinstance(result, dict) else result.matches
    texts: list[str] = []
    for m in matches:
        meta = m.get("metadata", {}) if isinstance(m, dict) else (m.metadata or {})
        if meta.get("text"):
            texts.append(meta["text"])
    return texts
