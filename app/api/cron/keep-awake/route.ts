import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Supabase's free plan pauses a project after a week with no database activity.
// Vercel Cron calls this once a day (vercel.json) and it reads one row, which counts as activity.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { error } = await createAdminClient().from('categories').select('id').limit(1)
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 })
}
