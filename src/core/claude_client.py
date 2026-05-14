from functools import lru_cache
import anthropic
from src.core.config import get_settings


@lru_cache(maxsize=1)
def get_claude_client() -> anthropic.Anthropic:
    settings = get_settings()
    return anthropic.Anthropic(api_key=settings.anthropic_api_key)
