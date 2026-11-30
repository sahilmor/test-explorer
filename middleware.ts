import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { routeAccess } from '@/lib/routes'

export const config = {
  // Everything except Next.js assets, the favicon and images in /public
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}

const AUTH_ROUTES = ['/login', '/signup', '/forgot-password']

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const access = routeAccess(path)

  if (access === 'blocked') {
    return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 })
  }

  const next = () => {
    const headers = new Headers(request.headers)
    headers.set('x-current-path', path)
    return NextResponse.next({ request: { headers } })
  }
  let response = next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = next()
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Guests (anonymous sign-in) may still log in or sign up
  if (user && !user.is_anonymous && AUTH_ROUTES.includes(path)) {
    return NextResponse.redirect(new URL('/categories', request.url))
  }
  if (!user && access === 'signed-in') {
    return NextResponse.redirect(new URL(`/login?next=${path}`, request.url))
  }

  return response
}
