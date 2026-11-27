import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Opened from the password reset email. Signs the user in with the one-time token.
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get('token_hash')

  if (tokenHash) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash })
    if (!error) return NextResponse.redirect(new URL('/update-password', request.url))
  }

  return NextResponse.redirect(new URL('/forgot-password?error=expired', request.url))
}
