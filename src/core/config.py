from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    anthropic_api_key: str = ""
    claude_model: str = "claude-sonnet-4-6"

    qdrant_url: str = ""
    qdrant_api_key: str = ""
    qdrant_articles_collection: str = "medical_articles"

    embedding_model: str = "sentence-transformers/all-mpnet-base-v2"
    embedding_dimension: int = 768

    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/medai"

    app_name: str = "MedAI Backend"
    debug: bool = False
    data_dir: str = "data"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
