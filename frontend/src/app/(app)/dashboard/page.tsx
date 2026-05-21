import Link from "next/link"
import { Users, FlaskConical, Stethoscope, ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getPatients, getAnalyses } from "@/lib/api"
import { formatDate, formatAnalysisType } from "@/lib/utils"
import type { Patient, BiologicalAnalysis } from "@/lib/types"

async function getDashboardData() {
  const [patients, analyses] = await Promise.all([
    getPatients().catch(() => [] as Patient[]),
    getAnalyses().catch(() => [] as BiologicalAnalysis[]),
  ])
  return { patients, analyses }
}

export default async function DashboardPage() {
  const { patients, analyses } = await getDashboardData()

  const recentPatients = [...patients].reverse().slice(0, 5)
  const recentAnalyses = [...analyses].reverse().slice(0, 5)

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Vue d&apos;ensemble de l&apos;activité médicale</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100">
              <Users className="size-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{patients.length}</p>
              <p className="text-sm text-slate-500">Patients</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-100">
              <FlaskConical className="size-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{analyses.length}</p>
              <p className="text-sm text-slate-500">Analyses</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-green-100">
              <Stethoscope className="size-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                <Link href="/diagnoses" className="hover:text-blue-600">→</Link>
              </p>
              <p className="text-sm text-slate-500">Diagnostics IA</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent patients */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Patients récents</h2>
            <Link
              href="/patients"
              className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
            >
              Voir tous <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentPatients.length === 0 ? (
            <p className="text-sm text-slate-400">Aucun patient enregistré</p>
          ) : (
            <ul className="divide-y">
              {recentPatients.map((p) => (
                <li key={p.id} className="py-2.5">
                  <Link
                    href={`/patients/${p.id}`}
                    className="group flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 group-hover:text-blue-600">
                        {p.first_name} {p.last_name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {p.gender === "M" ? "Homme" : p.gender === "F" ? "Femme" : "Autre"} —{" "}
                        {formatDate(p.date_of_birth)}
                      </p>
                    </div>
                    <ArrowRight className="size-3.5 text-slate-300 group-hover:text-blue-600" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent analyses */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Analyses récentes</h2>
            <Link
              href="/analyses"
              className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
            >
              Voir toutes <ArrowRight className="size-3" />
            </Link>
          </div>
          {recentAnalyses.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune analyse enregistrée</p>
          ) : (
            <ul className="divide-y">
              {recentAnalyses.map((a) => (
                <li key={a.id} className="py-2.5">
                  <Link
                    href={`/analyses/${a.id}`}
                    className="group flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 group-hover:text-blue-600">
                        {formatAnalysisType(a.analysis_type)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {a.laboratory ? `${a.laboratory} — ` : ""}
                        {formatDate(a.collection_date)}
                      </p>
                    </div>
                    <ArrowRight className="size-3.5 text-slate-300 group-hover:text-blue-600" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
