// WhatsApp Cloud API (Meta) for result and weekly parent messages. Server use only: reads secret env vars.
// Setup and template wording: docs/WHATSAPP_SETUP.md. Without WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID
// every send is logged as skipped, so the rest of the app works the same.
import type { SupabaseClient } from '@supabase/supabase-js'

// Indian mobile numbers in any common format -> 91XXXXXXXXXX
export function toWhatsAppNumber(raw?: string | null): string | null {
  let d = (raw ?? '').replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  return d.length === 10 && /^[6-9]/.test(d) ? `91${d}` : null
}

// Template parameters may not contain new lines, tabs or more than four spaces in a row
export const templateText = (s: string) => s.replace(/[\n\t]+/g, ' ').replace(/ {4,}/g, '   ').trim().slice(0, 300)

type SendResult = { status: 'sent' | 'skipped' | 'failed'; detail?: string }

export async function sendTemplate(to: string, template: string, bodyParams: string[], urlSuffix?: string): Promise<SendResult> {
  const token = process.env.WHATSAPP_TOKEN
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID
  if (!token || !phoneId) return { status: 'skipped', detail: 'WhatsApp is not configured' }

  const components: object[] = [{ type: 'body', parameters: bodyParams.map((text) => ({ type: 'text', text: templateText(text) })) }]
  if (urlSuffix) components.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: urlSuffix }] })

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: { name: template, language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? 'en' }, components },
      }),
    })
    const body = await res.json().catch(() => ({}))
    return res.ok
      ? { status: 'sent', detail: body?.messages?.[0]?.id }
      : { status: 'failed', detail: JSON.stringify(body?.error ?? body).slice(0, 500) }
  } catch (e) {
    return { status: 'failed', detail: String(e).slice(0, 500) }
  }
}

// The log row is written first and (kind, ref) is unique, so a retry or a double submit never sends twice
export async function sendOnce(
  db: SupabaseClient,
  msg: { userId: string; kind: 'result' | 'weekly_parent'; ref: string; to: string | null; template: string; params: string[]; urlSuffix?: string },
) {
  const { error } = await db.from('whatsapp_messages').insert({ user_id: msg.userId, kind: msg.kind, ref: msg.ref })
  if (error) return // already handled
  const result: SendResult = msg.to
    ? await sendTemplate(msg.to, msg.template, msg.params, msg.urlSuffix)
    : { status: 'skipped', detail: 'No valid WhatsApp number' }
  if (result.status === 'failed') console.error('WhatsApp send failed', msg.kind, msg.ref, result.detail)
  await db.from('whatsapp_messages').update({ status: result.status, detail: result.detail ?? null }).eq('kind', msg.kind).eq('ref', msg.ref)
}
