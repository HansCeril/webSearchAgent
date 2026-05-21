import type {
  Patient,
  PatientCreate,
  BiologicalAnalysis,
  AnalysisCreate,
  DiagnosisReport,
  MedicalArticle,
  ArticleCreate,
} from "@/lib/types"

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export class ApiNotFoundError extends Error {
  constructor(path: string) { super(`Not found: ${path}`) }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  })
  if (res.status === 404) throw new ApiNotFoundError(path)
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

// ── Patients ──────────────────────────────────────────────────────────────────

export const getPatients = () => apiFetch<Patient[]>("/patients")
export const getPatient = (id: string) => apiFetch<Patient>(`/patients/${id}`)
export const createPatient = (data: PatientCreate) =>
  apiFetch<Patient>("/patients", { method: "POST", body: JSON.stringify(data) })
export const deletePatient = (id: string) =>
  apiFetch<void>(`/patients/${id}`, { method: "DELETE" })

// ── Analyses ──────────────────────────────────────────────────────────────────

export const getAnalyses = () => apiFetch<BiologicalAnalysis[]>("/analyses")
export const getAnalysis = (id: string) => apiFetch<BiologicalAnalysis>(`/analyses/${id}`)
export const getPatientAnalyses = (patientId: string) =>
  apiFetch<BiologicalAnalysis[]>(`/analyses/patient/${patientId}`)
export const createAnalysis = (data: AnalysisCreate) =>
  apiFetch<BiologicalAnalysis>("/analyses", { method: "POST", body: JSON.stringify(data) })

// ── Diagnoses ─────────────────────────────────────────────────────────────────

export const getDiagnosis = (id: string) => apiFetch<DiagnosisReport>(`/diagnoses/${id}`)
export const getPatientDiagnoses = (patientId: string) =>
  apiFetch<DiagnosisReport[]>(`/diagnoses/patient/${patientId}`)
export const getAnalysisDiagnoses = (analysisId: string) =>
  apiFetch<DiagnosisReport[]>(`/diagnoses/analysis/${analysisId}/reports`)
export const runDiagnosis = (analysisId: string) =>
  apiFetch<DiagnosisReport>(`/diagnoses/analysis/${analysisId}`, { method: "POST" })

// ── Articles ──────────────────────────────────────────────────────────────────

export const getArticles = () => apiFetch<MedicalArticle[]>("/articles")
export const getArticle = (id: string) => apiFetch<MedicalArticle>(`/articles/${id}`)
export const createArticle = (data: ArticleCreate) =>
  apiFetch<MedicalArticle>("/articles", { method: "POST", body: JSON.stringify(data) })
export const deleteArticle = (id: string) =>
  apiFetch<void>(`/articles/${id}`, { method: "DELETE" })
export const uploadArticlePdf = (formData: FormData) =>
  fetch(`${BASE_URL}/articles/upload`, { method: "POST", body: formData }).then(async (res) => {
    if (!res.ok) {
      const text = await res.text().catch(() => res.statusText)
      throw new Error(`API ${res.status}: ${text}`)
    }
    return res.json() as Promise<MedicalArticle>
  })
