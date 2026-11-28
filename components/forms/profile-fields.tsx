'use client'

import { useState } from 'react'
import { City, State } from 'country-state-city'

export const STREAMS = [
  ['Non-Medical', 'Non-Medical (PCM)'],
  ['Medical', 'Medical (PCB)'],
  ['Commerce', 'Commerce'],
  ['Arts/Humanities', 'Arts / Humanities'],
] as const

const STATES = State.getStatesOfCountry('IN')

interface Props {
  defaults?: { phone?: string | null; stream?: string | null; state?: string | null; city?: string | null }
  showStream?: boolean
}

// Phone, stream, state and city. State and city values are names, ready to save.
export default function ProfileFields({ defaults = {}, showStream = true }: Props) {
  const [state, setState] = useState(defaults.state ?? '')
  const [city, setCity] = useState(defaults.city ?? '')
  const iso = STATES.find((s) => s.name === state)?.isoCode
  const cities = iso ? City.getCitiesOfState('IN', iso) : []

  return (
    <>
      {showStream && (
        <div>
          <label htmlFor="stream" className="label">Stream</label>
          <select id="stream" name="stream" required defaultValue={defaults.stream ?? ''} className="field">
            <option value="" disabled>Select your stream</option>
            {STREAMS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="phone" className="label">Phone number</label>
        <input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" defaultValue={defaults.phone ?? ''} placeholder="98765 43210" className="field" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="state" className="label">State</label>
          <select id="state" name="state" required value={state} onChange={(e) => { setState(e.target.value); setCity('') }} className="field">
            <option value="" disabled>Select state</option>
            {STATES.map((s) => <option key={s.isoCode} value={s.name}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="city" className="label">City</label>
          <select id="city" name="city" required value={city} onChange={(e) => setCity(e.target.value)} disabled={!state} className="field">
            <option value="" disabled>{state ? 'Select city' : 'Choose a state first'}</option>
            {cities.map((c) => <option key={`${c.name}-${c.latitude}`} value={c.name}>{c.name}</option>)}
          </select>
        </div>
      </div>
    </>
  )
}
