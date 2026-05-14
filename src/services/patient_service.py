from uuid import UUID
from src.models.patient import Patient, PatientCreate
from src.storage.repository import JsonRepository

_repo: JsonRepository[Patient] | None = None


def get_repo() -> JsonRepository[Patient]:
    global _repo
    if _repo is None:
        _repo = JsonRepository(Patient, "patients")
    return _repo


def create_patient(data: PatientCreate) -> Patient:
    patient = Patient(**data.model_dump())
    return get_repo().save(patient)


def get_patient(patient_id: UUID) -> Patient | None:
    return get_repo().get(patient_id)


def list_patients() -> list[Patient]:
    return get_repo().list()


def delete_patient(patient_id: UUID) -> bool:
    return get_repo().delete(patient_id)
