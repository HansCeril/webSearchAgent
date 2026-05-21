"use client"

import { useState, useRef, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  Upload,
  FileText,
  Loader2,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { createAnalysis } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { getStatusLabel, getStatusColor } from "@/lib/utils"
import type { AnalysisType, TestResult, TestResultStatus } from "@/lib/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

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

const ANALYSIS_TYPES = Object.entries(ANALYSIS_TYPE_LABELS) as [AnalysisType, string][]

const STATUS_OPTIONS: { value: TestResultStatus; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "high", label: "Élevé" },
  { value: "low", label: "Bas" },
  { value: "critical_high", label: "Critique ↑" },
  { value: "critical_low", label: "Critique ↓" },
  { value: "abnormal", label: "Anormal" },
]

type Step = "upload" | "extracting" | "preview" | "saving"

interface PreviewData {
  analysis_type: AnalysisType
  laboratory: string | null
  collection_date: string
  clinical_notes: string | null
  results: TestResult[]
}

interface PdfUploadFormProps {
  patientId: string
}

export function PdfUploadForm({ patientId }: PdfUploadFormProps) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [isPending, startTransition] = useTransition()

  const [step, setStep] = useState<Step>("upload")
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [extractError, setExtractError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Editable preview state
  const [preview, setPreview] = useState<PreviewData | null>(null)

  // ── File selection ──────────────────────────────────────────────────────────

  function handleFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setExtractError("Seuls les fichiers PDF sont acceptés.")
      return
    }
    setSelectedFile(file)
    setExtractError(null)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  // ── Extract ─────────────────────────────────────────────────────────────────

  async function handleExtract() {
    if (!selectedFile) return
    setStep("extracting")
    setExtractError(null)

    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const res = await fetch(`${API_URL}/analyses/extract-pdf`, {
        method: "POST",
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }))
        throw new Error(err.detail ?? "Erreur d'extraction")
      }
      const data = await res.json()
      setPreview({
        analysis_type: data.analysis_type ?? "custom",
        laboratory: data.laboratory ?? "",
        collection_date: data.collection_date ?? new Date().toISOString().split("T")[0],
        clinical_notes: data.clinical_notes ?? "",
        results: data.results ?? [],
      })
      setStep("preview")
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : "Erreur inconnue")
      setStep("upload")
    }
  }

  // ── Preview editing ─────────────────────────────────────────────────────────

  function updateRow(i: number, key: keyof TestResult, val: string) {
    if (!preview) return
    setPreview({
      ...preview,
      results: preview.results.map((r, idx) => {
        if (idx !== i) return r
        const numKeys = ["reference_min", "reference_max"] as const
        if ((numKeys as readonly string[]).includes(key)) {
          return { ...r, [key]: val === "" ? undefined : Number(val) }
        }
        if (key === "value") {
          const n = Number(val)
          return { ...r, value: isNaN(n) ? val : n }
        }
        return { ...r, [key]: val }
      }),
    })
  }

  function addRow() {
    if (!preview) return
    setPreview({
      ...preview,
      results: [...preview.results, { name: "", value: "", unit: "", status: "normal" }],
    })
  }

  function removeRow(i: number) {
    if (!preview) return
    setPreview({ ...preview, results: preview.results.filter((_, idx) => idx !== i) })
  }

  // ── Save ────────────────────────────────────────────────────────────────────

  function handleSave() {
    if (!preview) return
    setSaveError(null)
    startTransition(async () => {
      try {
        const analysis = await createAnalysis({
          patient_id: patientId,
          analysis_type: preview.analysis_type,
          laboratory: preview.laboratory || undefined,
          collection_date: preview.collection_date,
          clinical_notes: preview.clinical_notes || undefined,
          results: preview.results.filter((r) => String(r.name).trim()),
        })
        router.push(`/analyses/${analysis.id}`)
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : "Erreur lors de la sauvegarde")
      }
    })
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  if (step === "upload" || step === "extracting") {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        {/* Drop zone */}
        <div
          className={`relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${
            dragOver
              ? "border-blue-400 bg-blue-50"
              : selectedFile
                ? "border-green-400 bg-green-50"
                : "border-slate-200 bg-slate-50 hover:border-slate-300"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {selectedFile ? (
            <>
              <div className="flex size-14 items-center justify-center rounded-xl bg-green-100">
                <FileText className="size-7 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{selectedFile.name}</p>
                <p className="text-sm text-slate-500">
                  {(selectedFile.size / 1024).toFixed(0)} Ko
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setSelectedFile(null); if (fileRef.current) fileRef.current.value = "" }}
              >
                Changer de fichier
              </Button>
            </>
          ) : (
            <>
              <div className="flex size-14 items-center justify-center rounded-xl bg-slate-100">
                <Upload className="size-7 text-slate-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-700">Déposez votre bilan PDF ici</p>
                <p className="text-sm text-slate-400">ou cliquez pour sélectionner</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                Parcourir…
              </Button>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          />
        </div>

        {extractError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {extractError}
          </div>
        )}

        <div className="rounded-xl border bg-slate-50 p-4 text-sm text-slate-500">
          <p className="mb-1 font-medium text-slate-700">Comment ça fonctionne</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Uploadez le PDF de votre bilan biologique (compte-rendu de laboratoire)</li>
            <li>L&apos;IA extrait automatiquement les paramètres, valeurs et unités</li>
            <li>Vous vérifiez et corrigez si nécessaire avant de sauvegarder</li>
          </ol>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={step === "extracting"}
          >
            Annuler
          </Button>
          <Button
            onClick={handleExtract}
            disabled={!selectedFile || step === "extracting"}
          >
            {step === "extracting" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Extraction en cours…
              </>
            ) : (
              <>
                <FileText className="size-4" />
                Extraire les données
              </>
            )}
          </Button>
        </div>
      </div>
    )
  }

  if (!preview) return null

  // ── Preview step ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Success banner */}
      <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <CheckCircle className="size-4 shrink-0 text-green-600" />
        <span>
          Données extraites depuis <strong>{selectedFile?.name}</strong>.
          Vérifiez et corrigez si nécessaire avant de sauvegarder.
        </span>
      </div>

      {/* General info */}
      <Card className="p-5">
        <h2 className="mb-4 font-semibold text-slate-900">Informations générales</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label>Type d&apos;analyse</Label>
            <select
              value={preview.analysis_type}
              onChange={(e) => setPreview({ ...preview, analysis_type: e.target.value as AnalysisType })}
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {ANALYSIS_TYPES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label>Date de prélèvement</Label>
            <Input
              type="date"
              value={preview.collection_date}
              onChange={(e) => setPreview({ ...preview, collection_date: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <Label>Laboratoire</Label>
            <Input
              value={preview.laboratory ?? ""}
              onChange={(e) => setPreview({ ...preview, laboratory: e.target.value })}
              placeholder="Nom du laboratoire"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label>Notes cliniques</Label>
            <Textarea
              rows={2}
              value={preview.clinical_notes ?? ""}
              onChange={(e) => setPreview({ ...preview, clinical_notes: e.target.value })}
              placeholder="Contexte clinique, symptômes…"
            />
          </div>
        </div>
      </Card>

      {/* Results table */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">
            Résultats extraits ({preview.results.length} paramètre(s))
          </h2>
          <Button type="button" variant="outline" size="sm" onClick={addRow}>
            <Plus className="size-3.5" />
            Ajouter
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr>
                <th className="pb-2 text-left font-medium text-slate-600">Paramètre</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Valeur</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Unité</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Réf. min</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Réf. max</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Statut</th>
                <th className="pb-2 pl-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {preview.results.map((row, i) => (
                <tr key={i}>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.name}
                      onChange={(e) => updateRow(i, "name", e.target.value)}
                      className="min-w-28"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={String(row.value)}
                      onChange={(e) => updateRow(i, "value", e.target.value)}
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.unit}
                      onChange={(e) => updateRow(i, "unit", e.target.value)}
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      value={row.reference_min ?? ""}
                      onChange={(e) => updateRow(i, "reference_min", e.target.value)}
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      value={row.reference_max ?? ""}
                      onChange={(e) => updateRow(i, "reference_max", e.target.value)}
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <select
                      value={row.status}
                      onChange={(e) => updateRow(i, "status", e.target.value)}
                      className={`flex h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${getStatusColor(row.status)}`}
                    >
                      {STATUS_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeRow(i)}
                      className="text-red-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {preview.results.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-400">
            Aucun paramètre extrait — ajoutez-en manuellement.
          </p>
        )}
      </Card>

      {saveError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {saveError}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => { setStep("upload"); setPreview(null) }}
          disabled={isPending}
        >
          ← Recommencer
        </Button>
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? (
            <><Loader2 className="size-4 animate-spin" /> Sauvegarde…</>
          ) : (
            <><CheckCircle className="size-4" /> Confirmer et sauvegarder</>
          )}
        </Button>
      </div>
    </div>
  )
}
