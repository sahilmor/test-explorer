// Allows for network delay around the deadline. The database policy in
// supabase/migrations/*_attempt_deadline.sql uses the same number.
export const GRACE_SECONDS = 30

const elapsedSeconds = (startedAt: string, now: number) => Math.max(0, (now - new Date(startedAt).getTime()) / 1000)

export function secondsLeft(startedAt: string, durationMinutes: number, now = Date.now()) {
  return Math.max(0, Math.ceil(durationMinutes * 60 - elapsedSeconds(startedAt, now)))
}

export function timeTakenSeconds(startedAt: string, durationMinutes: number, now = Date.now()) {
  return Math.min(durationMinutes * 60, Math.round(elapsedSeconds(startedAt, now)))
}

export function isTooLate(startedAt: string, durationMinutes: number, now = Date.now()) {
  return elapsedSeconds(startedAt, now) > durationMinutes * 60 + GRACE_SECONDS
}
