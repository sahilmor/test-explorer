'use client'

import { useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  // false during server render and hydration, true afterwards
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)

  // Same label on server and first client render, so there is no hydration mismatch
  const dark = mounted && resolvedTheme === 'dark'
  return (
    <button type="button" onClick={() => setTheme(dark ? 'light' : 'dark')} className={`btn btn-ghost btn-sm ${className}`}>
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
