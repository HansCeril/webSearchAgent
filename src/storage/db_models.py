from datetime import date, datetime
from uuid import UUID, uuid4
from sqlalchemy import Column, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import SQLModel, Field


class PatientTable(SQLModel, table=True):
    __tablename__ = "patients"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    first_name: str
    last_name: str
    date_of_birth: date
    gender: str
    email: str | None = None
    phone: str | None = None
    medical_history: list = Field(default_factory=list, sa_column=Column(JSONB, nullable=False, server_default="[]"))
    current_medications: list = Field(default_factory=list, sa_column=Column(JSONB, nullable=False, server_default="[]"))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class AnalysisTable(SQLModel, table=True):
    __tablename__ = "analyses"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    patient_id: UUID = Field(foreign_key="patients.id", index=True)
    analysis_type: str
    results: list = Field(sa_column=Column(JSONB, nullable=False))
    laboratory: str | None = None
    collection_date: date = Field(default_factory=date.today)
    clinical_notes: str | None = Field(default=None, sa_column=Column(Text, nullable=True))
    created_at: datetime = Field(default_factory=datetime.utcnow)


class DiagnosisTable(SQLModel, table=True):

    __tablename__ = "diagnoses"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    patient_id: UUID = Field(foreign_key="patients.id", index=True)
    analysis_id: UUID = Field(foreign_key="analyses.id", index=True)
    differential_diagnoses: list = Field(sa_column=Column(JSONB, nullable=False))
    severity: str
    key_findings: list = Field(sa_column=Column(JSONB, nullable=False))
    recommendations: list = Field(sa_column=Column(JSONB, nullable=False))
    references: list = Field(sa_column=Column(JSONB, nullable=False, server_default="[]"))
    disclaimer: str = Field(
        default=(
            "This AI-generated report is for informational purposes only and does not "
            "constitute medical advice. Always consult a qualified healthcare professional "
            "for diagnosis and treatment decisions."
        ),
        sa_column=Column(Text, nullable=False),
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ArticleTable(SQLModel, table=True):
    __tablename__ = "articles"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    title: str
    content: str = Field(sa_column=Column(Text, nullable=False))
    authors: list = Field(default_factory=list, sa_column=Column(JSONB, nullable=False, server_default="[]"))
    journal: str | None = None
    year: int | None = None
    doi: str | None = None
    category: str = "general"
    chunk_ids: list = Field(default_factory=list, sa_column=Column(JSONB, nullable=False, server_default="[]"))
    created_at: datetime = Field(default_factory=datetime.utcnow)
