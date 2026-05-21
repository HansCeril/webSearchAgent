import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { getAnalyses } from "@/lib/api"
import { formatDate, formatAnalysisType } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { BiologicalAnalysis } from "@/lib/types"

export default async function AnalysesPage() {
  const analyses: BiologicalAnalysis[] = await getAnalyses().catch(() => [])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Analyses</h1>
        <p className="text-sm text-slate-500">{analyses.length} analyse(s) enregistrée(s)</p>
      </div>

      {analyses.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-slate-400">
            Aucune analyse.{" "}
            <Link href="/patients" className="text-blue-600 hover:underline">
              Créez une analyse depuis la fiche d&apos;un patient.
            </Link>
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Type</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Laboratoire</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Prélèvement</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Paramètres</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[...analyses].reverse().map((a) => (
                <tr key={a.id} className="bg-white hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatAnalysisType(a.analysis_type)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{a.laboratory ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(a.collection_date)}</td>
                  <td className="px-4 py-3 text-slate-600">{a.results.length}</td>
                  <td className="px-4 py-3">
                    <Link href={`/analyses/${a.id}`}>
                      <Button variant="outline" size="xs">
                        <ExternalLink className="size-3" />
                        Voir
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
