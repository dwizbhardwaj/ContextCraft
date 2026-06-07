"""Text extraction and chunking for the ingestion pipeline.

Heavy parsers (pypdf, trafilatura, langchain) are imported lazily.
"""

from __future__ import annotations


class ExtractionError(Exception):
    """Raised when a document cannot be parsed into usable text."""


def extract_pdf(data: bytes) -> tuple[str, int]:
    """Return (text, page_count) from PDF bytes."""
    import io

    from pypdf import PdfReader  # lazy

    try:
        reader = PdfReader(io.BytesIO(data))
    except Exception as exc:  # noqa: BLE001
        raise ExtractionError("Could not read the PDF file.") from exc

    pages = [page.extract_text() or "" for page in reader.pages]
    text = "\n\n".join(pages).strip()
    if not text:
        raise ExtractionError("No extractable text found in the PDF.")
    return text, len(reader.pages)


def extract_text_file(data: bytes) -> str:
    """Decode a .txt / .md file."""
    text = data.decode("utf-8", errors="replace").strip()
    if not text:
        raise ExtractionError("The uploaded text file is empty.")
    return text


def extract_url(url: str) -> str:
    """Fetch and extract readable text from a URL."""
    import trafilatura  # lazy

    downloaded = trafilatura.fetch_url(url)
    if not downloaded:
        raise ExtractionError(f"Could not fetch the URL: {url}")
    text = trafilatura.extract(downloaded, include_comments=False)
    if not text or not text.strip():
        raise ExtractionError("No readable content found at the URL.")
    return text.strip()


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 100) -> list[str]:
    """Split text using LangChain's RecursiveCharacterTextSplitter."""
    from langchain_text_splitters import RecursiveCharacterTextSplitter  # lazy

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return [c for c in splitter.split_text(text) if c.strip()]
