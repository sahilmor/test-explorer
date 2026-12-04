<p align="center">
  <img src="docs/assets/logo.png" alt="Test Explorer logo" width="88" height="88">
</p>

<h1 align="center">Test Explorer</h1>

<p align="center">
  Full-length NEET UG and JEE Main mock tests under real exam conditions. Free for every student.
</p>

<p align="center">
  <a href="https://www.testexplorer.space"><strong>testexplorer.space</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.producthunt.com/posts/test-explorer">Product Hunt</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-0d6b5b" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-0d6b5b" alt="React 19">
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-0d6b5b" alt="Supabase">
  <img src="https://img.shields.io/badge/hosted%20on-Vercel-0d6b5b" alt="Hosted on Vercel">
</p>

<p align="center">
  <img src="public/screens/test-screen.png" alt="The test screen mid-mock: a question, the timer and the question palette" width="760">
</p>

## Why

About 20 lakh students sit NEET UG each year and about 14 lakh sit JEE Main. Most practice online is chapter quizzes, so many students meet the full 3-hour paper, with its timer and negative marking, for the first time on exam day. Test Explorer lets them sit the whole paper first.

## What a student gets

| | NEET UG | JEE Main |
|---|---|---|
| Questions | 180 (Physics, Chemistry, Botany, Zoology) | 75 (Mathematics, Physics, Chemistry) |
| Time | 3 hours | 3 hours |
| Marking | +4 / −1 | +4 / −1, numerical-answer questions included |
| Quick test | 20 questions | 15 questions |

- **No account to start.** A visitor can begin any mock as a guest and sign up at the end to keep the result. Signing up turns the guest into a full account, attempts included.
- **Answers save as you go.** A refresh or a dropped connection keeps every answer and the time left, which the server works out from the start time.
- **Result the moment you submit:** score by subject, accuracy, time per question and an estimated rank from 2025 results (full-length mocks only).
- **Comparison with other students** who took the same mock, from their first attempts, once at least five have.
- **Review** with the correct answer and an explanation for every question.
- **Past attempts** in one list, with a retake for each mock.

<p align="center">
  <img src="public/screens/result-screen.png" alt="The result page: score, subject breakdown and estimated rank" width="760">
</p>

## How it works

| Part | Choice |
|---|---|
| App | Next.js 16 (App Router, server actions), React 19, Tailwind CSS 4 |
| Data and sign-in | Supabase: Postgres with row-level security, email and Google sign-in, anonymous sign-in for guests |
| Bot protection | Cloudflare Turnstile on sign-up, log-in, password reset and guest start |
| Hosting | Vercel in Seoul (`icn1`), next to the Supabase database |
| Email | Supabase Auth templates in `supabase/templates`, sent through Resend |

A few rules the code keeps:

- The answer key never reaches the browser during a test. It is read on the server when the attempt is submitted.
- Students can only read their own attempts; the database enforces it, and `scripts/check-access.mjs` tests it.
- Every URL the app serves is listed in `lib/routes.ts`. Anything else returns 404.
- A daily Vercel cron (`/api/cron/keep-awake`) reads one row so the free Supabase project is never paused.

## Project layout

```
app/                 Pages, server actions and API routes
  mocktest/          Start, take, submit, result and review
  dashboard/         My attempts, admin content tools
components/          UI: test screen, result, review, landing, auth
lib/                 Scoring, rank, peer comparison, Supabase clients, routes
content/             Mock papers as code, checked before loading
scripts/             Seed, mock loader, access and design checks
supabase/            Migrations, email templates, local config
docs/                Plan, change log, setup guides
```

## Run it locally

You need Node.js, Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started).

1. Install packages:
   ```bash
   npm install
   ```
2. Start the local database (Docker must be running):
   ```bash
   supabase start
   ```
3. Create `.env.local` with the values `supabase start` printed:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   SUPABASE_SERVICE_ROLE_KEY=<service role key>
   ```
4. Add sample content and local test accounts:
   ```bash
   node --env-file=.env.local scripts/seed-local.mjs
   ```
5. Load the full mocks:
   ```bash
   node --env-file=.env.local scripts/load-mock.mjs content/neet-ug-full-mock-1
   node --env-file=.env.local scripts/load-mock.mjs content/jee-main-full-mock-1
   ```
6. Start the app at http://localhost:3000:
   ```bash
   npm run dev
   ```

Emails sent locally (sign-up, password reset) appear in Mailpit at http://127.0.0.1:54324.

### Optional settings

| Variable | Turns on |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | The Cloudflare security check. The secret key goes in Supabase, never in this app |
| `CRON_SECRET` | Locks the cron routes to Vercel's scheduled calls |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Weekly WhatsApp reports to parents (off at launch) |

Setup guides: [email and Google sign-in](docs/EMAIL_AND_GOOGLE_SETUP.md), [WhatsApp](docs/WHATSAPP_SETUP.md).

## Adding a mock

A paper is a folder in `content/` with an `index.mjs` (exam, timing, marking, rank table) and one file per subject. Each question is one line:

```js
// multiple choice: text, four options, index of the right one, explanation
['Which of these is a vector quantity?', ['Speed', 'Mass', 'Velocity', 'Time'], 2, 'Velocity has size and direction.']
// numerical: text, null, the answer, explanation
['A body starts from rest at 2 m/s². How far does it go in 5 s (in m)?', null, 25, 's = ½at² = ½ × 2 × 25 = 25 m.']
```

Check a paper without touching the database, then load it:

```bash
node scripts/load-mock.mjs content/<folder> --check
node --env-file=.env.local scripts/load-mock.mjs content/<folder>
```

The check counts questions per subject, looks for duplicates and missing explanations, and prints how the right answers spread across A, B, C and D.

## Checks

```bash
node --test lib/*.test.ts                               # scoring, rank and comparison
node --env-file=.env.local scripts/check-access.mjs     # database access rules (local only)
node --no-warnings scripts/check-design.mjs             # design rules
npx tsc --noEmit                                        # types
```

## Docs

- [MVP plan](docs/MVP_PLAN.md): what is in scope and why
- [Change log](docs/CHANGELOG.md): every change, newest first

## Feedback

Found a wrong question or answer, or something that felt different from the real exam? [Open an issue](https://github.com/sahilmor/test-explorer/issues) or write through the contact page on [testexplorer.space](https://www.testexplorer.space/contact).
