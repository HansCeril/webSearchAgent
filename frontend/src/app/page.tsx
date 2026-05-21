import Link from "next/link"
import {
  Stethoscope,
  ArrowRight,
  Play,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  ShieldCheck,
  Star,
  Zap,
  BarChart3,
  FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"

// ─── Mock diagnosis card shown in hero ───────────────────────────────────────

function MockReportCard() {
  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 overflow-hidden">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 border-b bg-slate-50 px-4 py-2.5">
        <div className="size-2.5 rounded-full bg-red-400" />
        <div className="size-2.5 rounded-full bg-yellow-400" />
        <div className="size-2.5 rounded-full bg-green-400" />
        <span className="ml-2 text-xs text-slate-400 font-medium">MedAI — Rapport de diagnostic</span>
      </div>

      <div className="p-5 space-y-4">
        {/* Severity */}
        <div className="flex items-center gap-2.5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5">
          <AlertTriangle className="size-4 text-orange-500 shrink-0" />
          <div>
            <p className="text-xs font-bold text-orange-800">⚠ Urgent — Prise en charge dans les 24h</p>
            <p className="text-xs text-orange-600">NFS · Marie D. · 15/05/2026</p>
          </div>
        </div>

        {/* Results */}
        <div className="rounded-xl border border-slate-100 divide-y divide-slate-50 overflow-hidden bg-slate-50/50">
          {[
            { name: "Hémoglobine", val: "9.2 g/dL", status: "Bas", cls: "text-blue-600 bg-blue-50" },
            { name: "Ferritine", val: "5 µg/L", status: "Critique ↓", cls: "text-red-600 bg-red-50 font-semibold" },
            { name: "VGM (MCV)", val: "68 fL", status: "Bas", cls: "text-blue-600 bg-blue-50" },
            { name: "Leucocytes", val: "6.8 G/L", status: "Normal", cls: "text-green-600 bg-green-50" },
          ].map((r) => (
            <div key={r.name} className="flex items-center justify-between px-3.5 py-2 text-xs">
              <span className="text-slate-700 font-medium">{r.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">{r.val}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${r.cls}`}>{r.status}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Diagnoses */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Diagnostics différentiels</p>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="flex justify-between items-start mb-1">
              <p className="text-sm font-bold text-slate-900">Anémie ferriprive</p>
              <span className="text-[10px] font-bold rounded-full bg-red-100 text-red-700 px-2 py-0.5">Élevée</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">Ferritine effondrée + microcytose hypochrome · CIM-10 D50.9</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 opacity-60">
            <div className="flex justify-between items-start">
              <p className="text-sm font-medium text-slate-700">Anémie des maladies chroniques</p>
              <span className="text-[10px] rounded-full bg-slate-100 text-slate-500 px-2 py-0.5">Faible</span>
            </div>
          </div>
        </div>

        {/* Reco */}
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-3.5">
          <p className="text-xs font-bold text-blue-800 mb-1">Recommandation</p>
          <p className="text-xs text-blue-700 leading-relaxed">Supplémentation fer per os · Contrôle NFS à 4 semaines</p>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-full bg-white text-slate-900 scroll-smooth">

      {/* ── Nav ── */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-100/80 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Stethoscope className="size-4" />
            </div>
            <span className="font-bold text-slate-900">MedAI</span>
          </div>

          <nav className="hidden items-center gap-8 text-sm text-slate-500 md:flex">
            <a href="#fonctionnalites" className="hover:text-slate-900 transition-colors">Fonctionnalités</a>
            <a href="#video" className="hover:text-slate-900 transition-colors">Démonstration</a>
            <a href="#comment" className="hover:text-slate-900 transition-colors">Comment ça marche</a>
          </nav>

          <Link href="/dashboard">
            <Button size="sm" className="gap-1.5 shadow-sm">
              Accéder à l&apos;app
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-28 pb-20">
        {/* Bg */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-blue-50/60 via-white to-white" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, #0f172a 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
            {/* Left */}
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-sm text-blue-700 font-medium">
                <Zap className="size-3.5" />
                Rapport de diagnostic en moins de 30 secondes
              </div>

              <h1 className="mb-6 text-5xl font-extrabold leading-[1.1] tracking-tight text-slate-900 lg:text-6xl">
                Vos bilans biologiques,{" "}
                <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                  interprétés par l&apos;IA
                </span>
              </h1>

              <p className="mb-8 text-xl leading-relaxed text-slate-500">
                Saisissez vos résultats d&apos;analyses. MedAI identifie les anomalies,
                établit des hypothèses diagnostiques classées par probabilité et vous
                propose des recommandations concrètes — en un clic.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/dashboard">
                  <Button size="lg" className="h-12 gap-2 px-7 text-base shadow-md shadow-blue-200/50 w-full sm:w-auto">
                    Analyser mes bilans
                    <ChevronRight className="size-4" />
                  </Button>
                </Link>
                <a href="#video">
                  <Button variant="outline" size="lg" className="h-12 gap-2 px-7 text-base w-full sm:w-auto">
                    <Play className="size-4 fill-current" />
                    Voir la démo
                  </Button>
                </a>
              </div>

              <div className="mt-8 flex items-center gap-6 text-sm text-slate-500">
                {["Gratuit", "Sans inscription", "Résultat immédiat"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle className="size-3.5 text-blue-500" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — Mock card */}
            <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
              <div className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-br from-blue-100/50 via-violet-50/30 to-transparent blur-2xl" />
              <MockReportCard />
            </div>
          </div>
        </div>
      </section>

      {/* ── Reassurance bar ── */}
      <div className="border-y bg-slate-50">
        <div className="mx-auto max-w-5xl px-6 py-6">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-medium text-slate-500">
            {[
              "12 types de bilans supportés",
              "Diagnostics différentiels avec code CIM-10",
              "3 niveaux de sévérité clinique",
              "Recommandations thérapeutiques",
              "Références médicales incluses",
            ].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-blue-400" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Problème / Solution ── */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Avant */}
            <div className="rounded-2xl border border-red-100 bg-red-50/40 p-7">
              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-red-400">Avant MedAI</p>
              <ul className="space-y-3">
                {[
                  "Résultats difficiles à interpréter sans contexte",
                  "Temps perdu à chercher dans la littérature médicale",
                  "Pas de hiérarchisation des hypothèses diagnostiques",
                  "Recommandations génériques, sans personnalisation",
                  "Historique patient éparpillé et difficile à retrouver",
                ].map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="mt-1 size-4 shrink-0 rounded-full bg-red-100 text-red-500 flex items-center justify-center text-[10px] font-bold">✕</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            {/* Après */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-7">
              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-500">Avec MedAI</p>
              <ul className="space-y-3">
                {[
                  "Interprétation automatique des valeurs anormales",
                  "Diagnostic différentiel basé sur la littérature médicale",
                  "Hypothèses classées par probabilité (élevée / modérée / faible)",
                  "Recommandations personnalisées avec niveau d'urgence",
                  "Dossiers patients centralisés et historique complet",
                ].map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle className="mt-0.5 size-4 shrink-0 text-blue-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Fonctionnalités ── */}
      <section id="fonctionnalites" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">Fonctionnalités</p>
            <h2 className="mb-4 text-4xl font-bold leading-tight">
              Tout ce dont vous avez besoin
            </h2>
            <p className="mx-auto max-w-xl text-lg text-slate-500">
              De la saisie des résultats jusqu&apos;au rapport complet — un outil conçu pour les professionnels de santé.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BarChart3,
                color: "bg-blue-100 text-blue-600",
                title: "Analyse de vos bilans biologiques",
                desc: "NFS, bilan hépatique, thyroïdien, lipidique, marqueurs tumoraux, ionogramme, coagulation… Saisissez tous vos paramètres avec leurs valeurs de référence.",
                check: ["12 types de bilans", "Statuts par paramètre", "Notes cliniques"],
              },
              {
                icon: ClipboardList,
                color: "bg-violet-100 text-violet-600",
                title: "Diagnostic différentiel structuré",
                desc: "Obtenez une liste d'hypothèses diagnostiques classées par probabilité, chacune étayée par des arguments cliniques et des preuves médicales.",
                check: ["Code CIM-10 inclus", "Probabilité élevée / modérée / faible", "Résumé de preuves"],
              },
              {
                icon: AlertTriangle,
                color: "bg-orange-100 text-orange-600",
                title: "Évaluation de la sévérité",
                desc: "L'IA évalue automatiquement le degré d'urgence clinique et oriente vers la prise en charge adaptée.",
                check: ["Urgence vitale", "Urgent (24-48h)", "Routine ambulatoire"],
              },
              {
                icon: TrendingUp,
                color: "bg-emerald-100 text-emerald-600",
                title: "Recommandations personnalisées",
                desc: "Des recommandations thérapeutiques concrètes, adaptées au profil du patient (âge, antécédents, traitements en cours).",
                check: ["Traitements suggérés", "Examens complémentaires", "Délais de suivi"],
              },
              {
                icon: FileText,
                color: "bg-sky-100 text-sky-600",
                title: "Dossier patient complet",
                desc: "Centralisez tous vos patients avec leur historique d'analyses, leurs antécédents médicaux et l'ensemble des rapports de diagnostic générés.",
                check: ["Historique complet", "Antécédents & traitements", "Export des rapports"],
              },
              {
                icon: ShieldCheck,
                color: "bg-rose-100 text-rose-600",
                title: "Références médicales citées",
                desc: "Chaque rapport inclut les références bibliographiques des articles qui ont servi à appuyer les hypothèses diagnostiques.",
                check: ["Sources identifiées", "Littérature actualisée", "Base personnalisable"],
              },
            ].map(({ icon: Icon, color, title, desc, check }) => (
              <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs hover:shadow-md transition-shadow">
                <div className={`mb-4 inline-flex size-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="size-5" />
                </div>
                <h3 className="mb-2 font-semibold text-slate-900">{title}</h3>
                <p className="mb-4 text-sm leading-relaxed text-slate-500">{desc}</p>
                <ul className="space-y-1">
                  {check.map((c) => (
                    <li key={c} className="flex items-center gap-1.5 text-xs text-slate-500">
                      <CheckCircle className="size-3 shrink-0 text-blue-400" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Vidéo ── */}
      <section id="video" className="py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">Démonstration</p>
            <h2 className="mb-4 text-4xl font-bold leading-tight">Voir MedAI en action</h2>
            <p className="mx-auto max-w-xl text-lg text-slate-500">
              De la saisie des résultats au rapport complet, découvrez le flux complet en quelques minutes.
            </p>
          </div>

          {/* Video player placeholder */}
          <div className="group relative mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl shadow-slate-200 aspect-video cursor-pointer">
            {/* Fake screenshot overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-slate-900/80" />

            {/* Fake UI elements in background */}
            <div className="absolute inset-0 p-8 opacity-20">
              <div className="h-6 w-48 rounded-lg bg-white/30 mb-4" />
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="h-20 rounded-xl bg-white/20" />
                <div className="h-20 rounded-xl bg-white/20" />
                <div className="h-20 rounded-xl bg-white/20" />
              </div>
              <div className="h-40 rounded-xl bg-white/10" />
            </div>

            {/* Play button */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div className="flex size-20 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm border border-white/20 group-hover:bg-white/20 transition-all group-hover:scale-110 duration-300 shadow-xl">
                <Play className="size-8 text-white fill-white ml-1" />
              </div>
              <p className="text-sm font-medium text-white/70">Voir la démonstration complète</p>
            </div>

            {/* Duration badge */}
            <div className="absolute bottom-4 right-4 rounded-full bg-black/50 backdrop-blur-sm px-3 py-1 text-xs font-medium text-white/80 border border-white/10">
              3 min
            </div>
          </div>

          <p className="mt-4 text-center text-sm text-slate-400">
            Ajoutez l&apos;URL de votre vidéo de démonstration dans{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
              src/app/page.tsx
            </code>
          </p>
        </div>
      </section>

      {/* ── Comment ça marche ── */}
      <section id="comment" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-14 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">Workflow</p>
            <h2 className="mb-4 text-4xl font-bold leading-tight">3 étapes, 30 secondes</h2>
            <p className="text-lg text-slate-500">Un processus simple de la saisie au rapport.</p>
          </div>

          <div className="relative">
            {/* Connector */}
            <div className="pointer-events-none absolute top-12 left-12 right-12 hidden h-0.5 bg-gradient-to-r from-blue-200 via-violet-200 to-blue-200 md:block" />

            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              {[
                {
                  num: "1",
                  color: "bg-blue-600",
                  title: "Saisissez vos résultats",
                  desc: "Entrez les paramètres biologiques de votre bilan (valeur, unité, fourchette de référence). Tous les types d'analyses sont supportés.",
                },
                {
                  num: "2",
                  color: "bg-violet-600",
                  title: "L'IA analyse et raisonne",
                  desc: "Notre moteur de diagnostic identifie les anomalies, recherche des cas similaires dans la littérature médicale et formule des hypothèses.",
                },
                {
                  num: "3",
                  color: "bg-blue-600",
                  title: "Consultez le rapport",
                  desc: "Un rapport structuré avec niveau de sévérité, hypothèses probabilisées, recommandations et références bibliographiques.",
                },
              ].map(({ num, color, title, desc }) => (
                <div key={num} className="relative flex flex-col items-center text-center">
                  <div className={`relative mb-5 flex size-24 items-center justify-center rounded-2xl ${color} text-3xl font-extrabold text-white shadow-lg`}>
                    {num}
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-slate-900">{title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 text-center">
            <Link href="/dashboard">
              <Button size="lg" className="h-12 gap-2 px-8 text-base shadow-md shadow-blue-200/50">
                Essayer maintenant
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-12 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">Ils utilisent MedAI</p>
            <h2 className="text-4xl font-bold">Ce qu&apos;ils en disent</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                quote: "MedAI m'a permis de croiser rapidement les hypothèses sur un cas d'anémie complexe. Le rapport est clair, structuré et référencé.",
                name: "Dr. Sophie M.",
                role: "Médecin généraliste",
              },
              {
                quote: "En tant qu'interne, je l'utilise pour vérifier mon raisonnement diagnostique. Les probabilités et les codes CIM-10 sont particulièrement utiles.",
                name: "Thomas L.",
                role: "Interne en médecine",
              },
              {
                quote: "La gestion des dossiers patients et l'historique des analyses en font un outil de suivi réellement pratique au quotidien.",
                name: "Dr. Claire P.",
                role: "Biologiste médicale",
              },
            ].map(({ quote, name, role }) => (
              <div key={name} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs">
                <div className="mb-4 flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="size-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mb-5 text-sm leading-relaxed text-slate-600 italic">&quot;{quote}&quot;</p>
                <div>
                  <p className="font-semibold text-slate-900">{name}</p>
                  <p className="text-xs text-slate-400">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Disclaimer ── */}
      <div className="border-t border-b bg-amber-50/50 py-5">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-sm text-amber-700">
            <strong className="font-semibold">Avertissement :</strong>{" "}
            MedAI est un outil d&apos;aide à la décision réservé à la recherche et à l&apos;éducation.
            Il ne constitue pas un avis médical et ne remplace pas le jugement clinique d&apos;un médecin.
          </p>
        </div>
      </div>

      {/* ── CTA Final ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 py-28 text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -right-32 size-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-white/5 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-2xl px-6 text-center">
          <h2 className="mb-5 text-5xl font-extrabold leading-tight">
            Prêt à obtenir votre premier diagnostic ?
          </h2>
          <p className="mb-10 text-xl leading-relaxed text-blue-100">
            Créez un patient, saisissez vos résultats biologiques et obtenez un rapport complet en moins de 30 secondes.
          </p>
          <Link href="/dashboard">
            <Button
              size="lg"
              className="h-14 gap-2 bg-white px-10 text-lg font-bold text-blue-700 shadow-2xl shadow-blue-900/30 hover:bg-blue-50"
            >
              Commencer gratuitement
              <ArrowRight className="size-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t bg-slate-900 py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Stethoscope className="size-4" />
              </div>
              <span className="font-bold text-white">MedAI</span>
              <span className="text-slate-500 text-sm">Diagnostic IA</span>
            </div>
            <nav className="flex gap-8 text-sm text-slate-400">
              <Link href="/dashboard" className="hover:text-white transition-colors">Application</Link>
              <Link href="/patients" className="hover:text-white transition-colors">Patients</Link>
              <Link href="/articles" className="hover:text-white transition-colors">Base de connaissances</Link>
            </nav>
            <p className="text-xs text-slate-600">Réservé à la recherche & éducation</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
