# Email and Google sign-in setup (online project)

Project: `rmzvtpiqxejtpcvxucyj` (test-explorer). Site: https://www.testexplorer.space

The code is ready. These steps happen in the Resend, Supabase and Google dashboards.

## 1. Resend: send email as Test Explorer

1. Sign up at resend.com.
2. **Domains > Add domain**: `testexplorer.space`. Add the DNS records Resend shows (at the company where you bought the domain). Wait until it says **Verified**.
3. **API Keys > Create API key**, permission **Sending access**. Copy it once (starts with `re_`). Do not paste it in chat or commit it.

## 2. Supabase: use Resend for all auth email

Supabase dashboard > test-explorer > **Authentication > Emails > SMTP Settings**, turn on custom SMTP:

| Field | Value |
|---|---|
| Sender email | `no-reply@testexplorer.space` |
| Sender name | `Test Explorer` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | the Resend API key |

Then **Authentication > Rate Limits**: raise "emails sent per hour" (Supabase sets 30 once custom SMTP is on; 100 or more suits a pilot).

## 3. Supabase: branded templates

**Authentication > Emails > Templates**. For each one, set the subject and paste the whole file as the body (Source / HTML view):

| Template | Subject | File |
|---|---|---|
| Confirm signup | Confirm your Test Explorer account | `supabase/templates/confirmation.html` |
| Reset password | Reset your Test Explorer password | `supabase/templates/recovery.html` |
| Magic link | Your Test Explorer login link | `supabase/templates/magic_link.html` |
| Change email address | Confirm your email for Test Explorer | `supabase/templates/email_change.html` (also used when a guest signs up) |
| Invite user | You are invited to Test Explorer | `supabase/templates/invite.html` |
| Reauthentication | Your Test Explorer verification code | `supabase/templates/reauthentication.html` |

The links use `{{ .SiteURL }}`, so step 4 must be right or links point to the wrong site.

## 4. Supabase: confirm email and URLs

- **Authentication > Sign In / Providers > Email**: turn **Confirm email** on.
- **Authentication > URL Configuration**:
  - Site URL: `https://www.testexplorer.space`
  - Redirect URLs: add `https://www.testexplorer.space/**` (and `http://localhost:3000/**` for local work)

## 5. Google sign-in

Google Cloud Console (console.cloud.google.com):

1. Create a project (or pick one) named Test Explorer.
2. **APIs & Services > OAuth consent screen**: External, app name `Test Explorer`, your support email, app domain `testexplorer.space`, links to `/privacy` and `/terms`. Scopes: email, profile, openid only. Publish the app (In production) so any Google account can sign in.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**, type **Web application**:
   - Authorized JavaScript origins: `https://www.testexplorer.space`
   - Authorized redirect URIs: `https://rmzvtpiqxejtpcvxucyj.supabase.co/auth/v1/callback`
4. Copy the Client ID and Client secret.

Supabase > **Authentication > Sign In / Providers > Google**: enable, paste Client ID and Client secret, save.

Until Google is enabled, the "Continue with Google" button shows a toast and stays on the page.

## 5b. Guest mocks (no account needed to start)

Supabase dashboard, **Authentication → Sign In / Providers**:
1. Turn on **Allow anonymous sign-ins**. A visitor who presses Begin on a mock becomes a guest.
2. Turn on **Allow manual linking**. A guest can then save results with Google.
3. Recommended: CAPTCHA, since anyone can create a guest. Do it in this order, or every login fails:
   1. Cloudflare dashboard → **Turnstile** → **Add widget**. Name it Test Explorer, add the hostnames `testexplorer.space` and `www.testexplorer.space`, and choose **Managed**. Copy the **Site key** and the **Secret key**.
   2. Vercel → Settings → Environment Variables: add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = the site key (Production and Preview), then redeploy.
   3. Supabase → **Authentication → Attack Protection**: turn on **Enable CAPTCHA protection**, choose **Turnstile by Cloudflare**, paste the **secret key** and save.
   The site key is public; the secret key only goes into Supabase. Most visitors never see the check; it shows a box only when Cloudflare is unsure.

Until step 1 is on, Begin sends logged-out visitors to sign up instead.

A guest who signs up keeps their tests: their anonymous account gets the email and password, and the **Change email address** email (step 3) asks them to confirm. Paste the latest `email_change.html` so that email reads correctly for guests.

## How it fits together

- Every email button opens `/auth/callback?token_hash=...&type=...` on the site (`app/auth/callback/route.ts`).
- Google returns to the same route with `?code=`. New Google users get a profile row from the `handle_new_user` trigger (name and photo from Google) and are sent to `/complete-profile` for stream, phone, state and city.
- Local: emails land in Mailpit at http://127.0.0.1:54324. Google stays off locally unless `GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` are set and `[auth.external.google]` is enabled in `supabase/config.toml`.

## 6. Receiving mail at help@ and privacy@testexplorer.space

Resend only sends. The domain has no MX records, so mail to `help@` or `privacy@testexplorer.space` bounces until forwarding is set up. Free option, ImprovMX (improvmx.com):

1. Add domain `testexplorer.space`, forward `*` (all addresses) to your Gmail.
2. Add the two MX records and the SPF TXT record it shows on the root domain `testexplorer.space`. Keep Resend's records on `send` and `resend._domainkey` as they are.
3. Send a test to `help@testexplorer.space` from another account.

If the domain's DNS is on Cloudflare, Cloudflare Email Routing does the same for free.
