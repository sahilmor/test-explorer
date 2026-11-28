'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import UserNav from '@/components/Navbar/UserNav'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import ThemeToggle from '@/components/dashboard/theme-toggle'
import type { DashboardNavGroup } from '@/lib/dashboard/navigation'

interface DashboardShellProps {
  children: React.ReactNode
  groups: DashboardNavGroup[]
  profile: { full_name: string | null; role: string }
  email?: string
}

export default function DashboardShell({ children, groups, profile, email }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  // The longest matching link names the page
  const title = groups.flatMap((g) => g.items)
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.label ?? 'Admin'

  return (
    <div className="min-h-screen bg-paper">
      <DashboardSidebar groups={groups} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-paper px-4 sm:px-6 lg:px-8">
          <button type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} className="btn btn-secondary btn-sm md:hidden">
            Menu
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{title}</p>
          <ThemeToggle className="hidden sm:inline-flex" />
          <UserNav profile={profile} email={email} />
        </header>
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  )
}
