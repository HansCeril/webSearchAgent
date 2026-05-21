import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, AlertTriangle, CheckCircle, Info } from "lucide-react"
import { getDiagnosis, getPatient, getAnalysis } from "@/lib/api"
import {
  formatDateTime,
  formatDate,
  formatAnalysisType,
  getSeverityColor,
  getSeverityLabel,
  getProbabilityColor,
  getProbabilityLabel,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface Props {
  params: Promise<{ id: string }>
}

export default async function DiagnosisReportPage({ params }: Props) {
  const { id } = await params

  const report = await getDiagnosis(id).catch(() => null)
  if (!report) notFound()

  const [patient, analysis] = await Promise.all([
    getPatient(report.patient_id).catch(() => null),
    getAnalysis(report.analysis_id).catch(() => null),
  ])

  const severityIcon =
    report.severity === "emergency"
      ? AlertTriangle
      : report.severity === "urgent"
        ? AlertTriangle
        : CheckCircle

  const SeverityIcon = severityIcon

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href={analysis ? `/analyses/${analysis.id}` : "/diagnoses"}>
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rapport de diagnostic IA</h1>
          <p className="text-sm text-slate-500">
            {patient ? `${patient.first_name} ${patient.last_name} — ` : ""}
            {formatDateTime(report.created_at)}
          </p>
        </div>
      </div>

      {/* Severity banner */}
      <div
        className={`mb-6 flex items-center gap-3 rounded-xl border p-4 ${getSeverityColor(report.severity)}`}
      >
        <SeverityIcon className="size-5 shrink-0" />
        <div>
          <p className="font-semibold">{getSeverityLabel(report.severity)}</p>
          {analysis && (
            <p className="text-sm opacity-80">
              {formatAnalysisType(analysis.analysis_type)} — {formatDate(analysis.collection_date)}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Key findings */}
          {report.key_findings.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-slate-900">Constats clés</h2>
              <ul className="space-y-1.5">
                {report.key_findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-blue-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Differential diagnoses */}
          <div>
            <h2 className="mb-3 font-semibold text-slate-900">
              Diagnostics différentiels ({report.differential_diagnoses.length})
            </h2>
            <div className="space-y-3">
              {report.differential_diagnoses.map((entry, i) => (
                <Card key={i} className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-slate-900">{entry.condition}</h3>
                      {entry.icd_code && (
                        <span className="text-xs text-slate-400">CIM-10 : {entry.icd_code}</span>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${getProbabilityColor(entry.probability)}`}
                    >
                      Probabilité {getProbabilityLabel(entry.probability)}
                    </span>
                  </div>

                  {entry.supporting_findings.length > 0 && (
                    <div className="mb-3">
                      <p className="mb-1.5 text-xs font-medium text-slate-500">
                        Arguments diagnostiques
                      </p>
                      <ul className="space-y-1">
                        {entry.supporting_findings.map((sf, j) => (
                          <li key={j} className="flex items-start gap-1.5 text-sm text-slate-700">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-slate-400" />
                            {sf}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {entry.evidence_summary && (
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-600">{entry.evidence_summary}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Recommendations */}
          {report.recommendations.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-slate-900">Recommandations</h2>
              <ol className="space-y-2">
                {report.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      {i + 1}
                    </span>
                    {r}
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {/* References */}
          {report.references.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-slate-900">Références</h2>
              <ul className="space-y-1.5">
                {report.references.map((ref, i) => (
                  <li key={i} className="text-xs text-slate-600">
                    {ref}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Info className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <p className="text-xs text-amber-700">{report.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
