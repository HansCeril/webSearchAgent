from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4
from pydantic import BaseModel, Field


class SeverityLevel(str, Enum):
    routine = "routine"
    urgent = "urgent"
    emergency = "emergency"


class DiagnosisEntry(BaseModel):
    condition: str
    icd_code: str | None = None
    probability: str  # "high" | "moderate" | "low"
    supporting_findings: list[str] = Field(default_factory=list)
    evidence_summary: str = ""


class DiagnosisReport(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    patient_id: UUID
    analysis_id: UUID
    differential_diagnoses: list[DiagnosisEntry] = Field(default_factory=list)
    severity: SeverityLevel = SeverityLevel.routine
    key_findings: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)
    references: list[str] = Field(default_factory=list)
    disclaimer: str = (
        "This AI-generated report is for informational purposes only and does not "
        "constitute medical advice. Always consult a qualified healthcare professional "
        "for diagnosis and treatment decisions."
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}
