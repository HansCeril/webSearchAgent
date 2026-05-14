import json
from pathlib import Path
from typing import TypeVar, Generic, Type
from uuid import UUID
from pydantic import BaseModel
from src.core.config import get_settings

T = TypeVar("T", bound=BaseModel)


class JsonRepository(Generic[T]):
    def __init__(self, model_class: Type[T], collection_name: str):
        self._model = model_class
        settings = get_settings()
        self._file = Path(settings.data_dir) / f"{collection_name}.json"
        self._file.parent.mkdir(parents=True, exist_ok=True)
        self._store: dict[str, dict] = {}
        self._load()

    def save(self, obj: T) -> T:
        key = str(obj.id)  # type: ignore[attr-defined]
        self._store[key] = obj.model_dump(mode="json")
        self._persist()
        return obj

    def get(self, id: UUID | str) -> T | None:
        data = self._store.get(str(id))
        return self._model.model_validate(data) if data else None

    def list(self) -> list[T]:
        return [self._model.model_validate(v) for v in self._store.values()]

    def filter_by(self, field: str, value) -> list[T]:
        return [
            self._model.model_validate(v)
            for v in self._store.values()
            if str(v.get(field)) == str(value)
        ]

    def delete(self, id: UUID | str) -> bool:
        key = str(id)
        if key not in self._store:
            return False
        del self._store[key]
        self._persist()
        return True

    def _load(self) -> None:
        if self._file.exists():
            with open(self._file) as f:
                self._store = json.load(f)

    def _persist(self) -> None:
        with open(self._file, "w") as f:
            json.dump(self._store, f, indent=2, default=str)
