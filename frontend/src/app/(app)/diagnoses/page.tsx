import Link from "next/link"
import { getAnalyses, getAnalysisDiagnoses } from "@/lib/api"
import { formatDateTime, getSeverityColor, getSeverityLabel } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import type { DiagnosisReport, BiologicalAnalysis } from "@/lib/types"

export default async function DiagnosesPage() {
  const analyses: BiologicalAnalysis[] = await getAnalyses().catch(() => [])

  const diagnosesNested = await Promise.all(
    analyses.map((a) =>
      getAnalysisDiagnoses(a.id).catch(() => [] as DiagnosisReport[])
    )
  )

  const allDiagnoses = diagnosesNested.flat().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Diagnostics</h1>
        <p className="text-sm text-slate-500">{allDiagnoses.length} rapport(s) généré(s)</p>
      </div>

      {allDiagnoses.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-slate-400">
            Aucun diagnostic.{" "}
            <Link href="/analyses" className="text-blue-600 hover:underline">
              Lancez un diagnostic depuis une analyse.
            </Link>
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Sévérité</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Hypothèses</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Constats clés</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {allDiagnoses.map((d) => (
                <tr key={d.id} className="bg-white hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(d.created_at)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${getSeverityColor(d.severity)}`}
                    >
                      {getSeverityLabel(d.severity)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {d.differential_diagnoses.length}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-slate-600">
                    <p className="truncate">{d.key_findings[0] ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/diagnoses/${d.id}`}>
                      <Button variant="outline" size="xs">
                        <ExternalLink className="size-3" />
                        Rapport
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
