'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useTheme } from 'next-themes'
import { signout } from '@/app/auth/actions'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface UserNavProps {
  profile: { full_name: string | null; role: string }
  email?: string
}

export default function UserNav({ profile, email }: UserNavProps) {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const isAdmin = profile.role === 'super_admin'
  const initials = (profile.full_name || 'U').split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()

  const handleSignOut = async () => {
    const result = await signout()
    if (result?.success) {
      toast.success('Logged out.')
      router.push('/')
      router.refresh()
    } else {
      toast.error('Could not log out. Try again.')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-surface-2"
      >
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold text-ink">{profile.full_name || 'Your account'}</p>
          <p className="truncate text-xs text-ink-3">{email || (isAdmin ? 'Admin' : 'Student')}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={isAdmin ? '/dashboard/admin' : '/dashboard/exams'}>{isAdmin ? 'Admin' : 'My attempts'}</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
          Switch to {resolvedTheme === 'dark' ? 'light' : 'dark'} mode
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut} className="text-danger focus:text-danger">
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
