"""Embedding generation with pluggable providers.

Supports OpenAI (text-embedding-ada-002) and a local sentence-transformers
model (all-MiniLM-L6-v2). Heavy SDKs are imported lazily so the app boots
without them installed.
"""

from __future__ import annotations

from functools import lru_cache

from app.config import get_settings

# Vector dimensions per provider (used when configuring the Pinecone index).
DIMENSIONS = {
    "openai": 1536,
    "sentence-transformers": 384,
}


def provider() -> str:
    return get_settings().embedding_provider


def embedding_dimension() -> int:
    return DIMENSIONS.get(provider(), 384)


@lru_cache
def _st_model():
    from sentence_transformers import SentenceTransformer  # lazy

    return SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Return one embedding vector per input text."""
    if not texts:
        return []

    if provider() == "openai":
        from openai import OpenAI  # lazy

        client = OpenAI(api_key=get_settings().openai_api_key)
        resp = client.embeddings.create(
            model="text-embedding-ada-002",
            input=texts,
        )
        return [item.embedding for item in resp.data]

    # default: local sentence-transformers
    model = _st_model()
    vectors = model.encode(texts, normalize_embeddings=True)
    return [v.tolist() for v in vectors]
