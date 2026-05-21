import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { getPatient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { PdfUploadForm } from "@/components/analyses/pdf-upload-form"

interface Props {
  params: Promise<{ id: string }>
}

export default async function UploadAnalysisPdfPage({ params }: Props) {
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
          <h1 className="text-2xl font-bold text-slate-900">Importer un bilan PDF</h1>
          <p className="text-sm text-slate-500">
            Patient : {patient.first_name} {patient.last_name}
          </p>
        </div>
      </div>

      <PdfUploadForm patientId={id} />
    </div>
  )
}
