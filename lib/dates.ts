// Students are in India. Servers (Vercel) run on UTC, so always format in India time.
export const TIME_ZONE = 'Asia/Kolkata'

export const formatDate = (d: string | number | Date, opts: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) =>
  new Date(d).toLocaleString('en-IN', { ...opts, timeZone: TIME_ZONE })
