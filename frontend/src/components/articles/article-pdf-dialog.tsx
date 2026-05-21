"use client"

import { useState, useRef } from "react"
import { Upload } from "lucide-react"
import { uploadArticlePdf } from "@/lib/api"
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

export function ArticlePdfDialog() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const file = fileRef.current?.files?.[0]
    if (!file) {
      setError("Sélectionnez un fichier PDF")
      return
    }

    setPending(true)
    setError(null)

    const formData = new FormData(form)
    formData.set("file", file)

    try {
      await uploadArticlePdf(formData)
      setOpen(false)
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'upload")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <Upload className="size-4" />
        Importer PDF
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Importer un article PDF</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div className="space-y-1">
            <Label htmlFor="pdf_file">Fichier PDF *</Label>
            <input
              ref={fileRef}
              id="pdf_file"
              name="file"
              type="file"
              accept=".pdf"
              required
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="pdf_title">Titre *</Label>
            <Input id="pdf_title" name="title" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pdf_authors">Auteurs</Label>
              <Input id="pdf_authors" name="authors" placeholder="Dupont J, Martin A" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pdf_journal">Journal</Label>
              <Input id="pdf_journal" name="journal" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pdf_year">Année</Label>
              <Input id="pdf_year" name="year" type="number" min={1900} max={2099} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pdf_category">Catégorie</Label>
              <select
                id="pdf_category"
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
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter className="mt-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Traitement…" : "Importer et indexer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
