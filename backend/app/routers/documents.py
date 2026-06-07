"""Document ingestion routes: upload, list, delete, and status WebSocket."""

from __future__ import annotations

import os

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    Response,
    UploadFile,
    status,
)
from sqlalchemy import delete as sa_delete
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import storage, vectorstore
from app.auth import AuthContext, require_auth
from app.database import get_db
from app.models import Document, DocumentChunk
from app.pipeline import run_ingestion
from app.schemas import DocumentResponse, UrlUploadRequest
from app.ws_manager import broadcaster

router = APIRouter(prefix="/api/documents", tags=["documents"])

# Accepted file extensions -> internal file_type.
EXT_TO_TYPE = {".pdf": "pdf", ".txt": "txt", ".md": "md"}
MAX_BYTES = 50 * 1024 * 1024  # 50 MB

CONTENT_TYPES = {
    "pdf": "application/pdf",
    "txt": "text/plain",
    "md": "text/markdown",
}


@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_document(
    background: BackgroundTasks,
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> Document:
    """Accept a file upload, persist it, and kick off the ingestion pipeline."""
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in EXT_TO_TYPE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Allowed: PDF, .txt, .md.",
        )

    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File exceeds the 50 MB limit.",
        )
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty.",
        )

    file_type = EXT_TO_TYPE[ext]
    s3_url = storage.upload_bytes(
        data, file.filename or f"document{ext}", CONTENT_TYPES[file_type]
    )

    doc = Document(
        user_id=auth.user_id,
        title=title or (file.filename or "Untitled"),
        file_type=file_type,
        s3_url=s3_url,
        status="processing",
        step="uploading",
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    background.add_task(run_ingestion, doc.id)
    return doc


@router.post(
    "/upload-url",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_url(
    payload: UrlUploadRequest,
    background: BackgroundTasks,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> Document:
    """Register a URL document and kick off ingestion."""
    doc = Document(
        user_id=auth.user_id,
        title=payload.title or payload.url,
        file_type="url",
        source_url=payload.url,
        status="processing",
        step="uploading",
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    background.add_task(run_ingestion, doc.id)
    return doc


@router.get("", response_model=list[DocumentResponse])
async def list_documents(
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> list[Document]:
    """Return the authenticated user's documents, newest first."""
    result = await db.execute(
        select(Document)
        .where(Document.user_id == auth.user_id)
        .order_by(Document.created_at.desc())
    )
    return list(result.scalars().all())


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
async def delete_document(
    document_id: str,
    auth: AuthContext = Depends(require_auth),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Delete a document from storage, Pinecone, and the database."""
    doc = (
        await db.execute(select(Document).where(Document.id == document_id))
    ).scalar_one_or_none()

    if doc is None or doc.user_id != auth.user_id:
        # Don't reveal existence of other users' documents.
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Document not found."
        )

    if doc.s3_url:
        try:
            storage.delete_object(doc.s3_url)
        except Exception:  # noqa: BLE001 - best effort
            pass

    try:
        vectorstore.delete_document(document_id)
    except Exception:  # noqa: BLE001
        pass

    await db.execute(
        sa_delete(DocumentChunk).where(DocumentChunk.document_id == document_id)
    )
    await db.delete(doc)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
