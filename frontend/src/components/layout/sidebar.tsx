"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  FlaskConical,
  Stethoscope,
  BookOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/analyses", label: "Analyses", icon: FlaskConical },
  { href: "/diagnoses", label: "Diagnostics", icon: Stethoscope },
  { href: "/articles", label: "Base de connaissances", icon: BookOpen },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-full w-60 flex-col border-r bg-slate-50 px-3 py-5">
      <div className="mb-6 px-2">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Stethoscope className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">MedAI</p>
            <p className="text-xs text-slate-500">Diagnostic IA</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto border-t pt-4">
        <p className="px-2 text-xs text-slate-400">
          API : {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}
        </p>
      </div>
    </aside>
  )
}
