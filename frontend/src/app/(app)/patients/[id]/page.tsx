import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Plus, FlaskConical, Stethoscope, ExternalLink, FileUp } from "lucide-react"
import { getPatient, getPatientAnalyses, getPatientDiagnoses, ApiNotFoundError } from "@/lib/api"
import {
  formatDate,
  formatDateTime,
  formatGender,
  formatAnalysisType,
  calcAge,
  getSeverityColor,
  getSeverityLabel,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { BiologicalAnalysis, DiagnosisReport } from "@/lib/types"

interface Props {
  params: Promise<{ id: string }>
}

export default async function PatientDetailPage({ params }: Props) {
  const { id } = await params

  const patient = await getPatient(id).catch((err) => {
    if (err instanceof ApiNotFoundError) notFound()
    throw err
  })

  const [analyses, diagnoses] = await Promise.all([
    getPatientAnalyses(id).catch(() => [] as BiologicalAnalysis[]),
    getPatientDiagnoses(id).catch(() => [] as DiagnosisReport[]),
  ])

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/patients">
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {patient.first_name} {patient.last_name}
          </h1>
          <p className="text-sm text-slate-500">Patient · {formatDate(patient.created_at)}</p>
        </div>
      </div>

      {/* Info card */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="col-span-1 p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Informations</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Genre</dt>
              <dd className="font-medium">{formatGender(patient.gender)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Naissance</dt>
              <dd className="font-medium">{formatDate(patient.date_of_birth)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Âge</dt>
              <dd className="font-medium">{calcAge(patient.date_of_birth)} ans</dd>
            </div>
            {patient.email && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium">{patient.email}</dd>
              </div>
            )}
            {patient.phone && (
              <div className="flex justify-between">
                <dt className="text-slate-500">Téléphone</dt>
                <dd className="font-medium">{patient.phone}</dd>
              </div>
            )}
          </dl>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Antécédents médicaux</h2>
          {patient.medical_history.length === 0 ? (
            <p className="text-sm text-slate-400">Aucun antécédent</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {patient.medical_history.map((h, i) => (
                <Badge key={i} variant="secondary">
                  {h}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Traitements en cours</h2>
          {patient.current_medications.length === 0 ? (
            <p className="text-sm text-slate-400">Aucun traitement</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {patient.current_medications.map((m, i) => (
                <Badge key={i} variant="outline">
                  {m}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="analyses">
        <TabsList>
          <TabsTrigger value="analyses">
            Analyses ({analyses.length})
          </TabsTrigger>
          <TabsTrigger value="diagnoses">
            Diagnostics ({diagnoses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analyses" className="mt-4">
          <div className="mb-4 flex justify-end gap-2">
            <Link href={`/patients/${id}/analyses/upload`}>
              <Button variant="outline" size="sm">
                <FileUp className="size-3.5" />
                Importer un PDF
              </Button>
            </Link>
            <Link href={`/patients/${id}/analyses/new`}>
              <Button size="sm">
                <Plus className="size-3.5" />
                Saisie manuelle
              </Button>
            </Link>
          </div>
          {analyses.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center">
              <FlaskConical className="mx-auto mb-2 size-8 text-slate-300" />
              <p className="text-sm text-slate-400">Aucune analyse pour ce patient</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Type</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Laboratoire</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Résultats</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {analyses.map((a) => (
                    <tr key={a.id} className="bg-white hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {formatAnalysisType(a.analysis_type)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.laboratory ?? "—"}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(a.collection_date)}</td>
                      <td className="px-4 py-3 text-slate-600">{a.results.length} paramètre(s)</td>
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
        </TabsContent>

        <TabsContent value="diagnoses" className="mt-4">
          {diagnoses.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center">
              <Stethoscope className="mx-auto mb-2 size-8 text-slate-300" />
              <p className="text-sm text-slate-400">Aucun diagnostic pour ce patient</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Sévérité</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Diagnostics différentiels</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {diagnoses.map((d) => (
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
                        {d.differential_diagnoses.length} hypothèse(s)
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
        </TabsContent>
      </Tabs>
    </div>
  )
}
