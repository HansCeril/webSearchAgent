from functools import lru_cache
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlmodel import SQLModel
from src.core.config import get_settings


@lru_cache(maxsize=1)
def get_engine():
    settings = get_settings()
    return create_async_engine(settings.database_url, echo=settings.debug, future=True)


def get_session_maker():
    return async_sessionmaker(get_engine(), expire_on_commit=False, class_=AsyncSession)


async def get_session() -> AsyncSession:
    async with get_session_maker()() as session:
        yield session


async def init_db() -> None:
    # Import all table models so SQLModel registers them before create_all
    import src.storage.db_models  # noqa: F401
    async with get_engine().begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
