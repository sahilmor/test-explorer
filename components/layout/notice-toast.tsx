'use client'

import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'

// Server redirects cannot toast, so they add ?notice=<key> and this shows it once.
const NOTICES: Record<string, () => void> = {
  'email-confirmed': () => toast.success('Email confirmed. Welcome to Test Explorer.'),
  'results-saved': () => toast.success('Email confirmed. Your results are saved to your account.'),
  'google-signed-in': () => toast.success('Logged in with Google.'),
  'email-changed': () => toast.success('Your new email address is confirmed.'),
  'message-sent': () => toast.success('Message sent. We will reply by email.'),
  'link-expired': () => toast.error('That link is invalid or has expired.'),
  'google-failed': () => toast.error('Google sign-in did not finish. Try again.'),
}

export function NoticeToast() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const notice = params.get('notice')

  useEffect(() => {
    if (!notice) return
    // Deferred so the Toaster is listening; the cleanup stops a double toast in development
    const t = setTimeout(() => {
      NOTICES[notice]?.()
      const rest = new URLSearchParams(params)
      rest.delete('notice')
      router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false })
    })
    return () => clearTimeout(t)
  }, [notice, params, pathname, router])

  return null
}
