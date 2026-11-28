import { test } from 'node:test'
import assert from 'node:assert/strict'
import { templateText, toWhatsAppNumber } from './whatsapp.ts'

test('Indian mobile numbers become 91XXXXXXXXXX', () => {
  for (const raw of ['98765 43210', '+91 98765 43210', '09876543210', '919876543210', '+91-98765-43210']) {
    assert.equal(toWhatsAppNumber(raw), '919876543210', raw)
  }
  for (const bad of ['', null, '12345', '5876543210', '98765 4321']) assert.equal(toWhatsAppNumber(bad), null, String(bad))
})

test('template text has no new lines or long runs of spaces', () => {
  assert.equal(templateText(' a\nb\t\tc      d '), 'a b c   d')
})

test('sends a Cloud API template request with body values and the result link suffix', async () => {
  const { sendTemplate } = await import('./whatsapp.ts')
  const calls: { url: string; init: RequestInit }[] = []
  const realFetch = globalThis.fetch
  process.env.WHATSAPP_TOKEN = 'test-token'
  process.env.WHATSAPP_PHONE_NUMBER_ID = '123'
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init })
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.1' }] }), { status: 200 })
  }) as typeof fetch
  try {
    const r = await sendTemplate('919876543210', 'mock_result', ['Asha', 'NEET UG Short Mock 1', '58', '80', 'Tip\nhere'], 'attempt-1')
    assert.deepEqual(r, { status: 'sent', detail: 'wamid.1' })
    assert.equal(calls[0].url, 'https://graph.facebook.com/v21.0/123/messages')
    assert.equal((calls[0].init.headers as Record<string, string>).Authorization, 'Bearer test-token')
    const body = JSON.parse(String(calls[0].init.body))
    assert.equal(body.to, '919876543210')
    assert.equal(body.template.name, 'mock_result')
    assert.deepEqual(body.template.components[0].parameters.map((p: { text: string }) => p.text), ['Asha', 'NEET UG Short Mock 1', '58', '80', 'Tip here'])
    assert.deepEqual(body.template.components[1], { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: 'attempt-1' }] })
  } finally {
    globalThis.fetch = realFetch
    delete process.env.WHATSAPP_TOKEN
    delete process.env.WHATSAPP_PHONE_NUMBER_ID
  }
})
