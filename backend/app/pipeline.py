"""Document ingestion pipeline: extract -> chunk -> embed -> upsert -> ready.

Runs in a FastAPI BackgroundTask and pushes progress over the status
WebSocket as it advances through each step.
"""

from __future__ import annotations

import uuid

from sqlalchemy import select

from app import extraction, embeddings, storage, vectorstore
from app.database import AsyncSessionLocal
from app.models import Document, DocumentChunk
from app.ws_manager import broadcaster


async def _publish(doc_id: str, status: str, step: str | None, progress: int,
                   chunk_count: int = 0, error: str | None = None) -> None:
    await broadcaster.publish(
        doc_id,
        {
            "documentId": doc_id,
            "status": status,
            "step": step,
            "progress": progress,
            "chunkCount": chunk_count,
            "error": error,
        },
    )


async def _load_source_bytes(doc: Document) -> bytes | None:
    """Read the stored raw file back for text/pdf documents."""
    if not doc.s3_url:
        return None
    if doc.s3_url.startswith("file://"):
        path = doc.s3_url[len("file://") :]
        with open(path, "rb") as fh:
            return fh.read()
    # Remote object: fetch via http(s).
    import httpx

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(doc.s3_url)
        resp.raise_for_status()
        return resp.content


async def run_ingestion(document_id: str) -> None:
    """Execute the full pipeline for a single document."""
    async with AsyncSessionLocal() as db:
        doc = (
            await db.execute(select(Document).where(Document.id == document_id))
        ).scalar_one_or_none()
        if doc is None:
            return

        try:
            # 1. Extract text
            doc.step = "extracting"
            await db.commit()
            await _publish(document_id, "processing", "extracting", 15)

            if doc.file_type == "url":
                text = extraction.extract_url(doc.source_url or "")
                page_count = None
            else:
                data = await _load_source_bytes(doc)
                if data is None:
                    raise extraction.ExtractionError("Source file is missing.")
                if doc.file_type == "pdf":
                    text, page_count = extraction.extract_pdf(data)
                else:  # txt | md
                    text = extraction.extract_text_file(data)
                    page_count = None

            # 2. Chunk
            doc.step = "chunking"
            doc.page_count = page_count
            await db.commit()
            await _publish(document_id, "processing", "chunking", 40)

            chunks = extraction.chunk_text(text, chunk_size=800, overlap=100)
            if not chunks:
                raise extraction.ExtractionError("Document produced no chunks.")

            # 3. Embed
            doc.step = "embedding"
            await db.commit()
            await _publish(document_id, "processing", "embedding", 65,
                           chunk_count=len(chunks))

            vectors = embeddings.embed_texts(chunks)

            # 4. Persist chunks + upsert to Pinecone
            pinecone_vectors: list[tuple[str, list[float], dict]] = []
            for idx, (chunk, vec) in enumerate(zip(chunks, vectors)):
                embedding_id = f"{document_id}:{idx}:{uuid.uuid4().hex[:8]}"
                db.add(
                    DocumentChunk(
                        document_id=document_id,
                        chunk_index=idx,
                        text=chunk,
                        embedding_id=embedding_id,
                    )
                )
                pinecone_vectors.append(
                    (
                        embedding_id,
                        vec,
                        {
                            "document_id": document_id,
                            "chunk_index": idx,
                            "user_id": doc.user_id,
                            "text": chunk,
                        },
                    )
                )

            vectorstore.upsert_chunks(pinecone_vectors)

            # 5. Ready
            doc.status = "ready"
            doc.step = "ready"
            doc.chunk_count = len(chunks)
            await db.commit()
            await _publish(document_id, "ready", "ready", 100,
                           chunk_count=len(chunks))

        except Exception as exc:  # noqa: BLE001
            await db.rollback()
            doc = (
                await db.execute(
                    select(Document).where(Document.id == document_id)
                )
            ).scalar_one_or_none()
            if doc is not None:
                doc.status = "failed"
                doc.step = "failed"
                doc.error = str(exc)[:1000]
                await db.commit()
            await _publish(document_id, "failed", "failed", 100, error=str(exc)[:500])
