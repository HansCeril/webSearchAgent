from datetime import date, datetime
from enum import Enum
from uuid import UUID, uuid4
from pydantic import BaseModel, Field


class AnalysisType(str, Enum):
    blood_count = "blood_count"
    metabolic_panel = "metabolic_panel"
    liver_function = "liver_function"
    lipid_panel = "lipid_panel"
    thyroid = "thyroid"
    tumor_markers = "tumor_markers"
    inflammatory_markers = "inflammatory_markers"
    coagulation = "coagulation"
    electrolytes = "electrolytes"
    hormones = "hormones"
    urine_analysis = "urine_analysis"
    custom = "custom"


class TestResultStatus(str, Enum):
    normal = "normal"
    high = "high"
    low = "low"
    critical_high = "critical_high"
    critical_low = "critical_low"
    abnormal = "abnormal"


class TestResult(BaseModel):
    name: str
    value: float | str
    unit: str = ""
    reference_min: float | None = None
    reference_max: float | None = None
    status: TestResultStatus = TestResultStatus.normal
    notes: str | None = None


class AnalysisCreate(BaseModel):
    patient_id: UUID
    analysis_type: AnalysisType
    results: list[TestResult]
    laboratory: str | None = None
    collection_date: date = Field(default_factory=date.today)
    clinical_notes: str | None = None


class BiologicalAnalysis(AnalysisCreate):
    id: UUID = Field(default_factory=uuid4)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}
