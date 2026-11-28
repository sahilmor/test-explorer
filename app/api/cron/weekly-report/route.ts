import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendOnce, toWhatsAppNumber } from '@/lib/whatsapp'

// Weekly WhatsApp report to parents who opted in. Vercel Cron calls this every Sunday (vercel.json)
// and sends "Authorization: Bearer <CRON_SECRET>". The message log allows one report per student per week.
const weekKey = (d: Date) => {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7)) // ISO week: Thursday decides the year
  const week = Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = createAdminClient()
  const since = new Date(Date.now() - 7 * 864e5).toISOString()
  const week = weekKey(new Date())
  const { data: students } = await db
    .from('profiles')
    .select('id, full_name, parent_phone')
    .eq('parent_whatsapp_opt_in', true)
    .not('parent_phone', 'is', null)

  // ponytail: one student at a time; batch the queries if opted-in parents reach the thousands
  let reports = 0
  for (const s of students ?? []) {
    const [{ data: attempts }, { count: toFix }] = await Promise.all([
      db.from('exam_attempts')
        .select('percentage, mock_tests!inner (owner_id)')
        .eq('user_id', s.id)
        .eq('status', 'completed')
        .gte('completed_at', since)
        .is('mock_tests.owner_id', null),
      db.from('mistake_cards').select('question_id', { count: 'exact', head: true }).eq('user_id', s.id).is('mastered_at', null),
    ])
    const scores = (attempts ?? []).map((a) => Number(a.percentage ?? 0))
    const taken = scores.length
    await sendOnce(db, {
      userId: s.id,
      kind: 'weekly_parent',
      ref: `${s.id}:${week}`,
      to: toWhatsAppNumber(s.parent_phone),
      template: process.env.WHATSAPP_WEEKLY_TEMPLATE ?? 'parent_weekly_report',
      params: [
        (s.full_name ?? 'Your child').split(' ')[0],
        String(taken),
        taken ? `${Math.round(Math.max(...scores))}%` : '-',
        taken ? `${Math.round(scores.reduce((a, b) => a + b, 0) / taken)}%` : '-',
        taken
          ? `${toFix ?? 0} questions are waiting in the mistakes deck to be fixed.`
          : 'No full mock this week. One full mock a week keeps exam timing sharp.',
      ],
    })
    reports++
  }
  return NextResponse.json({ week, reports })
}
