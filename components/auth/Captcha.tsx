'use client'

import { useEffect, useRef, useState } from 'react'

// Cloudflare Turnstile, shown only while NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (Supabase checks the token when
// CAPTCHA is on under Authentication > Attack Protection). Most visitors never see it; it appears only when
// Cloudflare wants someone to tick a box. Inside a form the token travels as the captchaToken field.
export const CAPTCHA_ON = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global { interface Window { turnstile?: Turnstile } }

let loader: Promise<void> | null = null
const loadTurnstile = () => (loader ??= new Promise<void>((resolve, reject) => {
  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.async = true
  script.onload = () => resolve()
  script.onerror = () => { loader = null; reject(new Error('Turnstile failed to load')) }
  document.head.appendChild(script)
}))

// A token works once, so callers bump `round` after every request to get a fresh one
export default function Captcha({ onToken, round = 0 }: { onToken?: (token: string) => void; round?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const report = useRef(onToken)
  const roundRef = useRef(round)
  // A token from an earlier round is spent, so it no longer counts
  const [token, setToken] = useState({ round, value: '' })
  const value = token.round === round ? token.value : ''
  useEffect(() => { report.current = onToken })

  useEffect(() => {
    if (!CAPTCHA_ON) return
    let cancelled = false
    const set = (t: string) => { setToken({ round: roundRef.current, value: t }); report.current?.(t) }
    loadTurnstile().then(() => {
      if (cancelled || !box.current || !window.turnstile) return
      widget.current = window.turnstile.render(box.current, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        callback: set,
        'expired-callback': () => set(''),
        'error-callback': () => set(''),
      })
    }).catch(() => set(''))
    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [])

  useEffect(() => {
    roundRef.current = round
    if (round === 0 || !widget.current) return
    report.current?.('')
    window.turnstile?.reset(widget.current)
  }, [round])

  if (!CAPTCHA_ON) return null
  return (
    <>
      <div ref={box} />
      <input type="hidden" name="captchaToken" value={value} />
    </>
  )
}

export const CAPTCHA_WAIT = 'The security check is still running. Wait a second and try again.'
