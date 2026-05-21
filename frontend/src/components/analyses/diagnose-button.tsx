"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Stethoscope, Loader2 } from "lucide-react"
import { runDiagnosis } from "@/lib/api"
import { Button } from "@/components/ui/button"

interface DiagnoseButtonProps {
  analysisId: string
}

export function DiagnoseButton({ analysisId }: DiagnoseButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setLoading(true)
    setError(null)
    try {
      const report = await runDiagnosis(analysisId)
      router.push(`/diagnoses/${report.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du diagnostic")
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button onClick={handleClick} disabled={loading} size="sm">
        {loading ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            Analyse en cours…
          </>
        ) : (
          <>
            <Stethoscope className="size-3.5" />
            Lancer le diagnostic IA
          </>
        )}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
