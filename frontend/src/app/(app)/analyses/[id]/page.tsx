import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { getAnalysis, getPatient, getAnalysisDiagnoses, ApiNotFoundError } from "@/lib/api"
import {
  formatDate,
  formatDateTime,
  formatAnalysisType,
  getStatusColor,
  getStatusLabel,
  getSeverityColor,
  getSeverityLabel,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DiagnoseButton } from "@/components/analyses/diagnose-button"
import type { DiagnosisReport } from "@/lib/types"

interface Props {
  params: Promise<{ id: string }>
}

export default async function AnalysisDetailPage({ params }: Props) {
  const { id } = await params

  const analysis = await getAnalysis(id).catch((err) => {
    if (err instanceof ApiNotFoundError) notFound()
    throw err
  })

  const [patient, diagnoses] = await Promise.all([
    getPatient(analysis.patient_id).catch(() => null),
    getAnalysisDiagnoses(id).catch(() => [] as DiagnosisReport[]),
  ])

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href={patient ? `/patients/${patient.id}` : "/analyses"}>
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {formatAnalysisType(analysis.analysis_type)}
          </h1>
          <p className="text-sm text-slate-500">
            {patient ? `${patient.first_name} ${patient.last_name} — ` : ""}
            {formatDate(analysis.collection_date)}
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Laboratoire</p>
          <p className="mt-0.5 font-medium text-slate-900">{analysis.laboratory ?? "—"}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Date de prélèvement</p>
          <p className="mt-0.5 font-medium text-slate-900">{formatDate(analysis.collection_date)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Paramètres analysés</p>
          <p className="mt-0.5 font-medium text-slate-900">{analysis.results.length}</p>
        </Card>
      </div>

      {analysis.clinical_notes && (
        <Card className="mb-6 p-4">
          <p className="mb-1 text-xs font-medium text-slate-500">Notes cliniques</p>
          <p className="text-sm text-slate-700">{analysis.clinical_notes}</p>
        </Card>
      )}

      {/* Results table */}
      <Card className="mb-6 overflow-hidden p-0">
        <div className="border-b px-5 py-3">
          <h2 className="font-semibold text-slate-900">Résultats</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Paramètre</th>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Valeur</th>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Unité</th>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Référence</th>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Statut</th>
              <th className="px-5 py-3 text-left font-medium text-slate-600">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {analysis.results.map((r, i) => (
              <tr key={i} className="bg-white">
                <td className="px-5 py-3 font-medium text-slate-900">{r.name}</td>
                <td className="px-5 py-3 text-slate-900">{String(r.value)}</td>
                <td className="px-5 py-3 text-slate-600">{r.unit || "—"}</td>
                <td className="px-5 py-3 text-slate-600">
                  {r.reference_min != null && r.reference_max != null
                    ? `${r.reference_min} – ${r.reference_max}`
                    : r.reference_min != null
                      ? `≥ ${r.reference_min}`
                      : r.reference_max != null
                        ? `≤ ${r.reference_max}`
                        : "—"}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs ${getStatusColor(r.status)}`}
                  >
                    {getStatusLabel(r.status)}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-500">{r.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Diagnostic IA */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Diagnostic IA</h2>
          <DiagnoseButton analysisId={id} />
        </div>

        {diagnoses.length === 0 ? (
          <p className="text-sm text-slate-400">
            Aucun diagnostic généré. Cliquez sur &quot;Lancer le diagnostic IA&quot; pour analyser
            ces résultats.
          </p>
        ) : (
          <div className="divide-y">
            {diagnoses.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-3">
                <div>
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${getSeverityColor(d.severity)}`}
                  >
                    {getSeverityLabel(d.severity)}
                  </span>
                  <span className="ml-2 text-sm text-slate-600">
                    {d.differential_diagnoses.length} hypothèse(s) — {formatDateTime(d.created_at)}
                  </span>
                </div>
                <Link href={`/diagnoses/${d.id}`}>
                  <Button variant="outline" size="xs">
                    <ExternalLink className="size-3" />
                    Rapport
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
