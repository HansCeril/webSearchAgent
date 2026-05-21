import { notFound } from "next/navigation"
import { getPatient } from "@/lib/api"
import { AnalysisForm } from "@/components/analyses/analysis-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface Props {
  params: Promise<{ id: string }>
}

export default async function NewAnalysisPage({ params }: Props) {
  const { id } = await params
  const patient = await getPatient(id).catch(() => null)
  if (!patient) notFound()

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href={`/patients/${id}`}>
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nouvelle analyse</h1>
          <p className="text-sm text-slate-500">
            Patient : {patient.first_name} {patient.last_name}
          </p>
        </div>
      </div>
      <AnalysisForm patientId={id} patientName={`${patient.first_name} ${patient.last_name}`} />
    </div>
  )
}
