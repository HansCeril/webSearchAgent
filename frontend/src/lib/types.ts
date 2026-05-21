export type Gender = "M" | "F" | "other"

export interface PatientCreate {
  first_name: string
  last_name: string
  date_of_birth: string
  gender: Gender
  email?: string
  phone?: string
  medical_history: string[]
  current_medications: string[]
}

export interface Patient extends PatientCreate {
  id: string
  created_at: string
}

export type AnalysisType =
  | "blood_count"
  | "metabolic_panel"
  | "liver_function"
  | "lipid_panel"
  | "thyroid"
  | "tumor_markers"
  | "inflammatory_markers"
  | "coagulation"
  | "electrolytes"
  | "hormones"
  | "urine_analysis"
  | "custom"

export type TestResultStatus =
  | "normal"
  | "high"
  | "low"
  | "critical_high"
  | "critical_low"
  | "abnormal"

export interface TestResult {
  name: string
  value: number | string
  unit: string
  reference_min?: number
  reference_max?: number
  status: TestResultStatus
  notes?: string
}

export interface AnalysisCreate {
  patient_id: string
  analysis_type: AnalysisType
  results: TestResult[]
  laboratory?: string
  collection_date: string
  clinical_notes?: string
}

export interface BiologicalAnalysis extends AnalysisCreate {
  id: string
  created_at: string
}

export type SeverityLevel = "routine" | "urgent" | "emergency"
export type Probability = "high" | "moderate" | "low"

export interface DiagnosisEntry {
  condition: string
  icd_code?: string
  probability: Probability
  supporting_findings: string[]
  evidence_summary: string
}

export interface DiagnosisReport {
  id: string
  patient_id: string
  analysis_id: string
  differential_diagnoses: DiagnosisEntry[]
  severity: SeverityLevel
  key_findings: string[]
  recommendations: string[]
  references: string[]
  disclaimer: string
  created_at: string
}

export interface ArticleCreate {
  title: string
  content: string
  authors: string[]
  journal?: string
  year?: number
  doi?: string
  category: string
}

export interface MedicalArticle extends ArticleCreate {
  id: string
  created_at: string
  chunk_ids: string[]
}
