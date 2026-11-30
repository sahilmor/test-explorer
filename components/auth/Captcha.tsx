'use client'

import { useEffect, useRef } from 'react'

// Cloudflare Turnstile, shown only while NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (Supabase checks the token when
// CAPTCHA is on under Authentication > Attack Protection). Most visitors never see it; it appears only when
// Cloudflare wants someone to tick a box. The token sits in a hidden input (#id, name captchaToken);
// read it with readCaptcha(id) right before each request.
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
  script.onerror = () => { loader = null; reject(new Error('blocked')) }
  document.head.appendChild(script)
}))

const widgets = new Map<string, string>() // input id -> Turnstile widget id

export default function Captcha({ id = 'captcha' }: { id?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!CAPTCHA_ON) return
    let cancelled = false
    let widget: string | null = null
    // Written straight to the input so a request can read the newest value without a re-render
    const set = (token: string, error = '') => {
      if (!input.current) return
      input.current.value = token
      input.current.dataset.error = error
    }
    loadTurnstile().then(() => {
      if (cancelled || !box.current || !window.turnstile) return
      widget = window.turnstile.render(box.current, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        callback: (token: string) => set(token),
        'expired-callback': () => set(''),
        'error-callback': (code: string) => { set('', code || 'unknown'); return true },
        'unsupported-callback': () => set('', 'unsupported browser'),
      })
      widgets.set(id, widget)
    }).catch(() => set('', 'script blocked'))
    return () => {
      cancelled = true
      if (widget) window.turnstile?.remove(widget)
      widgets.delete(id)
    }
  }, [id])

  if (!CAPTCHA_ON) return null
  return (
    <>
      <div ref={box} />
      <input ref={input} id={id} type="hidden" name="captchaToken" defaultValue="" />
    </>
  )
}

// Waits up to 10 s for the token, so a quick click does not fail. Returns the token, or an error to show.
// A token works once, so this clears it and asks Turnstile for the next one.
export async function readCaptcha(id = 'captcha'): Promise<{ token?: string; error?: string }> {
  if (!CAPTCHA_ON) return {}
  const el = () => document.getElementById(id) as HTMLInputElement | null
  for (let waited = 0; waited < 10000 && !el()?.value && !el()?.dataset.error; waited += 250) {
    await new Promise((r) => setTimeout(r, 250))
  }
  const token = el()?.value ?? ''
  const code = el()?.dataset.error
  const widget = widgets.get(id)
  if (token && el()) el()!.value = ''
  if (token && widget) window.turnstile?.reset(widget)
  if (token) return { token }
  return {
    error: code
      ? `The security check could not finish (Cloudflare: ${code}). Turn off ad blockers or VPN for this site, or try another browser.`
      : 'The security check is taking too long. Check your connection and try again.',
  }
}
