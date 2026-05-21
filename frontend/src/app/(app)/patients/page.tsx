import Link from "next/link"
import { Plus, Trash2, Eye } from "lucide-react"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getPatients, deletePatient, createPatient } from "@/lib/api"
import { formatDate, formatGender, calcAge } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PatientDialog } from "@/components/patients/patient-dialog"
import type { Patient } from "@/lib/types"

async function handleDelete(formData: FormData) {
  "use server"
  const id = formData.get("id") as string
  await deletePatient(id)
  revalidatePath("/patients")
}

async function handleCreate(formData: FormData) {
  "use server"
  const history = (formData.get("medical_history") as string)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
  const medications = (formData.get("current_medications") as string)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)

  await createPatient({
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    date_of_birth: formData.get("date_of_birth") as string,
    gender: formData.get("gender") as "M" | "F" | "other",
    email: (formData.get("email") as string) || undefined,
    phone: (formData.get("phone") as string) || undefined,
    medical_history: history,
    current_medications: medications,
  })
  revalidatePath("/patients")
}

export default async function PatientsPage() {
  const patients: Patient[] = await getPatients().catch(() => [])

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="text-sm text-slate-500">{patients.length} patient(s) enregistré(s)</p>
        </div>
        <PatientDialog action={handleCreate} />
      </div>

      {patients.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <p className="text-slate-400">Aucun patient. Créez le premier patient.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Nom</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Genre</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Âge</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Naissance</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Email</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {patients.map((p) => (
                <tr key={p.id} className="bg-white hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {p.first_name} {p.last_name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatGender(p.gender)}</td>
                  <td className="px-4 py-3 text-slate-600">{calcAge(p.date_of_birth)} ans</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(p.date_of_birth)}</td>
                  <td className="px-4 py-3 text-slate-600">{p.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/patients/${p.id}`}>
                        <Button variant="ghost" size="icon-sm">
                          <Eye className="size-3.5" />
                        </Button>
                      </Link>
                      <form action={handleDelete}>
                        <input type="hidden" name="id" value={p.id} />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon-sm"
                          className="text-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </form>
                    </div>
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
