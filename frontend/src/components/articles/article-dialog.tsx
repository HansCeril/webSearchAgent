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

const CATEGORIES = [
  "general",
  "hematology",
  "hepatology",
  "endocrinology",
  "nephrology",
  "oncology",
  "cardiology",
  "neurology",
  "infectiology",
  "rheumatology",
]

interface ArticleDialogProps {
  action: (formData: FormData) => Promise<void>
}

export function ArticleDialog({ action }: ArticleDialogProps) {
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
      <DialogTrigger render={<Button variant="outline" />}>
        <Plus className="size-4" />
        Ajouter article
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Indexer un article</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="space-y-1">
            <Label htmlFor="title">Titre *</Label>
            <Input id="title" name="title" required />
          </div>

          <div className="space-y-1">
            <Label htmlFor="content">Contenu *</Label>
            <Textarea id="content" name="content" rows={5} required placeholder="Copiez ici le texte intégral de l'article…" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="authors">Auteurs (séparés par virgule)</Label>
              <Input id="authors" name="authors" placeholder="Dupont J, Martin A" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="journal">Journal</Label>
              <Input id="journal" name="journal" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="year">Année</Label>
              <Input id="year" name="year" type="number" min={1900} max={2099} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="doi">DOI</Label>
              <Input id="doi" name="doi" placeholder="10.xxxx/yyyy" />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="category">Catégorie</Label>
            <select
              id="category"
              name="category"
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter className="mt-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Indexation…" : "Indexer l'article"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
