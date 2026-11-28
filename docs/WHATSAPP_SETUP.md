# WhatsApp reports setup

The code is live and safe without this setup: every message is logged as `skipped` until the keys below exist.
Messages go through Meta's WhatsApp Cloud API. Students opt in on their profile page.

## 1. Meta (about an hour, plus template approval)

1. Create a Meta Business account at business.facebook.com (business name: Test Explorer).
2. developers.facebook.com > **Create app** > type **Business** > add the **WhatsApp** product.
3. **WhatsApp > API Setup**: add and verify a phone number that is not already on the WhatsApp app (a new SIM works). Set the display name to `Test Explorer` and wait for approval.
4. Copy the **Phone number ID**.
5. Business settings > **System users** > add one (Admin) > **Generate token** for the app with `whatsapp_business_messaging` and `whatsapp_business_management`, expiry **Never**. Copy the token. Keep it private.
6. **Payment**: add a card in WhatsApp Manager. Utility messages are charged per message; check Meta's current rate for India.

## 2. Message templates (WhatsApp Manager > Message templates)

Both: category **Utility**, language **English** (code `en`). Variables must stay in this order.

**`mock_result`**

Body:
```
Hi {{1}}, your result for {{2}} is ready: {{3}} out of {{4}}.

Tip: {{5}}
```
Button: **Visit website**, dynamic URL `https://www.testexplorer.space/mocktest/attempt/{{1}}/result`, text `View result`.
Sample values: Asha, NEET UG Short Mock 1, 58, 80, Your guesses earned 6 marks.

**`parent_weekly_report`**

Body:
```
Weekly Test Explorer report for {{1}}: {{2}} full mock tests this week, best score {{3}}, average {{4}}.

{{5}}
```
Sample values: Asha, 3, 72%, 64%, 12 questions are waiting in the mistakes deck to be fixed.

## 3. Vercel environment variables (Production)

| Variable | Value |
|---|---|
| `WHATSAPP_TOKEN` | the system user token |
| `WHATSAPP_PHONE_NUMBER_ID` | the Phone number ID |
| `CRON_SECRET` | any long random string (Vercel sends it to the weekly job) |
| `WHATSAPP_RESULT_TEMPLATE` | optional, default `mock_result` |
| `WHATSAPP_WEEKLY_TEMPLATE` | optional, default `parent_weekly_report` |
| `WHATSAPP_TEMPLATE_LANGUAGE` | optional, default `en` |

Redeploy after adding them. The weekly report runs every Sunday at 18:00 IST (`vercel.json`).

## How to check

- Supabase table `whatsapp_messages`: one row per message with `sent`, `failed` (with Meta's error in `detail`) or `skipped`.
- Turn on WhatsApp in your own profile, take a mock, and look for the message and its row.
