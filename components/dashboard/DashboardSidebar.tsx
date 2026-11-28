'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Logo from '@/components/layout/logo'
import type { DashboardNavGroup } from '@/lib/dashboard/navigation'

interface SidebarProps {
  groups: DashboardNavGroup[]
  mobileOpen?: boolean
  onMobileClose?: () => void
}

function isRouteActive(pathname: string, href: string) {
  if (href === '/dashboard/admin') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function DashboardSidebar({ groups, mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <>
      {mobileOpen && (
        <button type="button" aria-label="Close menu" onClick={onMobileClose} className="fixed inset-0 z-40 bg-ink/40 md:hidden" />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo href="/dashboard/admin" />
          <button type="button" onClick={onMobileClose} className="btn btn-ghost btn-sm md:hidden">Close</button>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {groups.map((group, i) => (
            <div key={group.label || i}>
              {group.label && <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">{group.label}</p>}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isRouteActive(pathname, item.href)
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onMobileClose}
                        aria-current={active ? 'page' : undefined}
                        className={`block rounded-md px-3 py-2 text-sm font-medium ${active ? 'bg-brand-soft text-brand-strong' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-line p-3">
          <Link href="/" className="block rounded-md px-3 py-2 text-sm text-ink-2 hover:bg-surface-2 hover:text-ink">View student site</Link>
        </div>
      </aside>
    </>
  )
}
