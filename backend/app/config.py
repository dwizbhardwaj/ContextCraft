"""Application configuration loaded from environment variables."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    # Database (Neon / Postgres). Use the asyncpg driver.
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/contextcraft"

    # Clerk
    clerk_secret_key: str = ""
    clerk_publishable_key: str = ""

    # CORS / authorized parties — the frontend origin(s), comma-separated.
    frontend_url: str = "http://localhost:3000"

    # Embeddings: "sentence-transformers" (local) or "openai"
    embedding_provider: str = "sentence-transformers"
    openai_api_key: str = ""

    # Anthropic (Claude)
    anthropic_api_key: str = ""
    claude_model: str = "claude-sonnet-4-20250514"

    # Pinecone
    pinecone_api_key: str = ""
    pinecone_index: str = "contextcraft"
    pinecone_region: str = "us-east-1"

    # Object storage (S3 / R2)
    s3_bucket: str = ""
    s3_endpoint_url: str = ""
    s3_access_key_id: str = ""
    s3_secret_access_key: str = ""
    s3_region: str = ""
    s3_public_base_url: str = ""
    # Local fallback dir when storage is not configured.
    local_storage_dir: str = "./_local_storage"

    # Sentry (optional error tracking)
    sentry_dsn: str = ""
    environment: str = "development"

    # When Clerk is not configured (local dev), requests resolve to this user.
    dev_user_id: str = "user_demo_contextcraft"

    @property
    def allowed_origins(self) -> list[str]:
        return [o.strip() for o in self.frontend_url.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
