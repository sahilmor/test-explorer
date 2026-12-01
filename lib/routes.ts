// The only URLs the MVP serves. Anything not listed returns 404 (see middleware.ts).
const ID = '[^/]+'

const PUBLIC = [
  '/', '/about', '/contact', '/privacy', '/terms', '/cookie-policy',
  '/login', '/signup', '/forgot-password', '/auth/callback',
  // Open to everyone. Pressing Begin on a mock makes a logged-out visitor a guest (anonymous sign-in)
  '/categories', `/categories/${ID}`, '/courses', `/courses/${ID}`, `/mocktest/(?!attempt$)${ID}`,
  // Vercel Cron; the routes check CRON_SECRET
  '/api/cron/weekly-report', '/api/cron/keep-awake',
]

const SIGNED_IN = [
  '/profile', '/complete-profile', '/update-password',
  `/mocktest/attempt/${ID}/(result|review)`,
  '/dashboard', '/dashboard/exams', '/dashboard/admin',
  ...['manage-content', `subjects/${ID}/edit`, 'question-uploads', 'blueprints', 'mocktest', 'rank-prediction', 'messages']
    .map((page) => `/dashboard/admin/${page}`),
]

const matcher = (paths: string[]) => new RegExp(`^(${paths.join('|')})/?$`)
const publicPattern = matcher(PUBLIC)
const signedInPattern = matcher(SIGNED_IN)

export function routeAccess(path: string): 'public' | 'signed-in' | 'blocked' {
  if (publicPattern.test(path)) return 'public'
  if (signedInPattern.test(path)) return 'signed-in'
  return 'blocked'
}
