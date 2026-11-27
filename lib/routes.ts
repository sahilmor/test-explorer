// The only URLs the MVP serves. Anything not listed returns 404 (see middleware.ts).
const ID = '[^/]+'
const attempt = `/courses/${ID}/subjects/${ID}/test/mock/${ID}`

const PUBLIC = [
  '/', '/about', '/contact', '/privacy', '/terms', '/cookie-policy',
  '/login', '/signup', '/forgot-password', '/update-password',
  // These pages send logged-out visitors to login themselves
  '/categories', `/categories/${ID}`, '/courses', `/courses/${ID}`, `/mocktest/exam/${ID}`,
]

const SIGNED_IN = [
  '/profile', '/complete-profile',
  `${attempt}/result/${ID}`, `${attempt}/review/${ID}`,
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
