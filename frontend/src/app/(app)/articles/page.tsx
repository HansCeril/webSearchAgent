import { revalidatePath } from "next/cache"
import { getArticles, createArticle, deleteArticle } from "@/lib/api"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ArticleDialog } from "@/components/articles/article-dialog"
import { ArticlePdfDialog } from "@/components/articles/article-pdf-dialog"
import { Trash2, BookOpen } from "lucide-react"
import type { MedicalArticle } from "@/lib/types"

async function handleCreate(formData: FormData) {
  "use server"
  const authorsRaw = (formData.get("authors") as string) ?? ""
  const yearRaw = formData.get("year") as string

  await createArticle({
    title: formData.get("title") as string,
    content: formData.get("content") as string,
    authors: authorsRaw
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean),
    journal: (formData.get("journal") as string) || undefined,
    year: yearRaw ? Number(yearRaw) : undefined,
    doi: (formData.get("doi") as string) || undefined,
    category: (formData.get("category") as string) || "general",
  })
  revalidatePath("/articles")
}

async function handleDelete(formData: FormData) {
  "use server"
  const id = formData.get("id") as string
  await deleteArticle(id)
  revalidatePath("/articles")
}

export default async function ArticlesPage() {
  const articles: MedicalArticle[] = await getArticles().catch(() => [])

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Base de connaissances</h1>
          <p className="text-sm text-slate-500">
            {articles.length} article(s) indexé(s) dans Qdrant
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ArticlePdfDialog />
          <ArticleDialog action={handleCreate} />
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center">
          <BookOpen className="mx-auto mb-2 size-8 text-slate-300" />
          <p className="text-slate-400">Aucun article indexé.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((a) => (
            <div
              key={a.id}
              className="flex flex-col rounded-xl border bg-white p-4 shadow-xs"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  {a.category}
                </span>
                <form action={handleDelete}>
                  <input type="hidden" name="id" value={a.id} />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon-xs"
                    className="text-red-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </form>
              </div>
              <h3 className="mb-1 text-sm font-semibold text-slate-900 leading-snug">
                {a.title}
              </h3>
              {a.authors.length > 0 && (
                <p className="text-xs text-slate-500">{a.authors.join(", ")}</p>
              )}
              {(a.journal || a.year) && (
                <p className="text-xs text-slate-400">
                  {a.journal}
                  {a.journal && a.year ? " · " : ""}
                  {a.year}
                </p>
              )}
              {a.doi && <p className="mt-1 text-xs text-slate-400 truncate">DOI : {a.doi}</p>}
              <div className="mt-auto pt-3">
                <p className="text-xs text-slate-400">
                  Indexé le {formatDate(a.created_at)} · {a.chunk_ids.length} chunk(s)
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
