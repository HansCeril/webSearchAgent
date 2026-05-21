"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { createAnalysis } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import type { AnalysisType, TestResult, TestResultStatus } from "@/lib/types"

const ANALYSIS_TYPES: { value: AnalysisType; label: string }[] = [
  { value: "blood_count", label: "NFS — Numération formule sanguine" },
  { value: "metabolic_panel", label: "Bilan métabolique" },
  { value: "liver_function", label: "Bilan hépatique" },
  { value: "lipid_panel", label: "Bilan lipidique" },
  { value: "thyroid", label: "Bilan thyroïdien" },
  { value: "tumor_markers", label: "Marqueurs tumoraux" },
  { value: "inflammatory_markers", label: "Marqueurs inflammatoires" },
  { value: "coagulation", label: "Hémostase / Coagulation" },
  { value: "electrolytes", label: "Ionogramme" },
  { value: "hormones", label: "Dosages hormonaux" },
  { value: "urine_analysis", label: "Analyse d'urine" },
  { value: "custom", label: "Autre / Personnalisé" },
]

const STATUS_OPTIONS: { value: TestResultStatus; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "high", label: "Élevé" },
  { value: "low", label: "Bas" },
  { value: "critical_high", label: "Critique ↑" },
  { value: "critical_low", label: "Critique ↓" },
  { value: "abnormal", label: "Anormal" },
]

const emptyRow = (): TestResult => ({
  name: "",
  value: "",
  unit: "",
  status: "normal",
})

interface AnalysisFormProps {
  patientId: string
  patientName: string
}

export function AnalysisForm({ patientId, patientName }: AnalysisFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<TestResult[]>([emptyRow()])

  function addRow() {
    setRows((prev) => [...prev, emptyRow()])
  }

  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateRow(i: number, key: keyof TestResult, val: string) {
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === i
          ? {
              ...r,
              [key]:
                key === "value" || key === "reference_min" || key === "reference_max"
                  ? val === ""
                    ? key === "value"
                      ? val
                      : undefined
                    : Number(val)
                  : val,
            }
          : r
      )
    )
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const form = new FormData(e.currentTarget)

    const validRows = rows.filter((r) => r.name.trim())
    if (validRows.length === 0) {
      setError("Ajoutez au moins un paramètre de résultat.")
      return
    }

    startTransition(async () => {
      try {
        const analysis = await createAnalysis({
          patient_id: patientId,
          analysis_type: form.get("analysis_type") as AnalysisType,
          laboratory: (form.get("laboratory") as string) || undefined,
          collection_date: form.get("collection_date") as string,
          clinical_notes: (form.get("clinical_notes") as string) || undefined,
          results: validRows,
        })
        router.push(`/analyses/${analysis.id}`)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors de la création")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-5">
        <h2 className="mb-4 font-semibold text-slate-900">Informations générales</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="analysis_type">Type d&apos;analyse *</Label>
            <select
              id="analysis_type"
              name="analysis_type"
              required
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {ANALYSIS_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="collection_date">Date de prélèvement *</Label>
            <Input
              id="collection_date"
              name="collection_date"
              type="date"
              required
              defaultValue={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="laboratory">Laboratoire</Label>
            <Input id="laboratory" name="laboratory" placeholder="Ex : Laboratoire Central" />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="clinical_notes">Notes cliniques</Label>
            <Textarea
              id="clinical_notes"
              name="clinical_notes"
              rows={3}
              placeholder="Symptômes, contexte clinique…"
            />
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Résultats</h2>
          <Button type="button" variant="outline" size="sm" onClick={addRow}>
            <Plus className="size-3.5" />
            Ajouter un paramètre
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr>
                <th className="pb-2 text-left font-medium text-slate-600">Paramètre *</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Valeur *</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Unité</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Réf. min</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Réf. max</th>
                <th className="pb-2 pl-2 text-left font-medium text-slate-600">Statut</th>
                <th className="pb-2 pl-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, i) => (
                <tr key={i}>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.name}
                      onChange={(e) => updateRow(i, "name", e.target.value)}
                      placeholder="Ex: Hémoglobine"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={String(row.value)}
                      onChange={(e) => updateRow(i, "value", e.target.value)}
                      placeholder="9.2"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={row.unit}
                      onChange={(e) => updateRow(i, "unit", e.target.value)}
                      placeholder="g/dL"
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      value={row.reference_min ?? ""}
                      onChange={(e) => updateRow(i, "reference_min", e.target.value)}
                      placeholder="12"
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      value={row.reference_max ?? ""}
                      onChange={(e) => updateRow(i, "reference_max", e.target.value)}
                      placeholder="16"
                      className="w-20"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <select
                      value={row.status}
                      onChange={(e) => updateRow(i, "status", e.target.value)}
                      className="flex h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {STATUS_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeRow(i)}
                      disabled={rows.length === 1}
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
      </Card>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Enregistrement…" : "Soumettre l'analyse"}
        </Button>
      </div>
    </form>
  )
}
