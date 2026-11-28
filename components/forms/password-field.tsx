'use client'

import { useState } from 'react'

export default function PasswordField({ id = 'password', name = 'password', label = 'Password', autoComplete = 'current-password', hint }: {
  id?: string; name?: string; label?: string; autoComplete?: string; hint?: string
}) {
  const [shown, setShown] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input id={id} name={name} type={shown ? 'text' : 'password'} required minLength={8} autoComplete={autoComplete} className="field pr-16" />
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-ink-2 hover:text-ink">
          {shown ? 'Hide' : 'Show'}
        </button>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  )
}
