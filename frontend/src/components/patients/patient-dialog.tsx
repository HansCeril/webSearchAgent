"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface PatientDialogProps {
  action: (formData: FormData) => Promise<void>
}

export function PatientDialog({ action }: PatientDialogProps) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      const formData = new FormData(e.currentTarget)
      await action(formData)
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        Nouveau patient
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouveau patient</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="first_name">Prénom *</Label>
              <Input id="first_name" name="first_name" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="last_name">Nom *</Label>
              <Input id="last_name" name="last_name" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="date_of_birth">Date de naissance *</Label>
              <Input id="date_of_birth" name="date_of_birth" type="date" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="gender">Genre *</Label>
              <select
                id="gender"
                name="gender"
                required
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="M">Homme</option>
                <option value="F">Femme</option>
                <option value="other">Autre</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">Téléphone</Label>
              <Input id="phone" name="phone" />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="medical_history">Antécédents médicaux (un par ligne)</Label>
            <Textarea id="medical_history" name="medical_history" rows={3} />
          </div>

          <div className="space-y-1">
            <Label htmlFor="current_medications">Traitements en cours (un par ligne)</Label>
            <Textarea id="current_medications" name="current_medications" rows={3} />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter className="mt-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Enregistrement…" : "Créer le patient"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
