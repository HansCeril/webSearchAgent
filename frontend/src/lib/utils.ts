import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { AnalysisType, TestResultStatus, SeverityLevel, Probability } from "@/lib/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function calcAge(dob: string): number {
  const today = new Date()
  const birth = new Date(dob)
  let age = today.getFullYear() - birth.getFullYear()
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age--
  }
  return age
}

const ANALYSIS_TYPE_LABELS: Record<AnalysisType, string> = {
  blood_count: "NFS — Numération formule sanguine",
  metabolic_panel: "Bilan métabolique",
  liver_function: "Bilan hépatique",
  lipid_panel: "Bilan lipidique",
  thyroid: "Bilan thyroïdien",
  tumor_markers: "Marqueurs tumoraux",
  inflammatory_markers: "Marqueurs inflammatoires",
  coagulation: "Hémostase / Coagulation",
  electrolytes: "Ionogramme",
  hormones: "Dosages hormonaux",
  urine_analysis: "Analyse d'urine",
  custom: "Autre / Personnalisé",
}

export function formatAnalysisType(type: string): string {
  return ANALYSIS_TYPE_LABELS[type as AnalysisType] ?? type
}

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "emergency":
      return "bg-red-100 text-red-700 border-red-200"
    case "urgent":
      return "bg-orange-100 text-orange-700 border-orange-200"
    case "routine":
      return "bg-green-100 text-green-700 border-green-200"
  }
}

export function getSeverityLabel(severity: SeverityLevel): string {
  switch (severity) {
    case "emergency":
      return "Urgence vitale"
    case "urgent":
      return "Urgent"
    case "routine":
      return "Routine"
  }
}

export function getProbabilityColor(probability: Probability): string {
  switch (probability) {
    case "high":
      return "bg-red-100 text-red-700"
    case "moderate":
      return "bg-orange-100 text-orange-700"
    case "low":
      return "bg-slate-100 text-slate-600"
  }
}

export function getProbabilityLabel(probability: Probability): string {
  switch (probability) {
    case "high":
      return "Élevée"
    case "moderate":
      return "Modérée"
    case "low":
      return "Faible"
  }
}

export function getStatusColor(status: TestResultStatus): string {
  switch (status) {
    case "normal":
      return "bg-green-100 text-green-700"
    case "high":
      return "bg-orange-100 text-orange-700"
    case "low":
      return "bg-blue-100 text-blue-700"
    case "critical_high":
      return "bg-red-100 text-red-700 font-semibold"
    case "critical_low":
      return "bg-red-100 text-red-700 font-semibold"
    case "abnormal":
      return "bg-yellow-100 text-yellow-700"
  }
}

export function getStatusLabel(status: TestResultStatus): string {
  switch (status) {
    case "normal":
      return "Normal"
    case "high":
      return "Élevé"
    case "low":
      return "Bas"
    case "critical_high":
      return "Critique ↑"
    case "critical_low":
      return "Critique ↓"
    case "abnormal":
      return "Anormal"
  }
}

export function formatGender(gender: string): string {
  switch (gender) {
    case "M":
      return "Homme"
    case "F":
      return "Femme"
    default:
      return "Autre"
  }
}
