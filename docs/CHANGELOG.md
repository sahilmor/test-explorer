# Change Record

Every addition, change and removal is logged here, newest first.

`T/` means `app/courses/[courseId]/subjects/[subjectId]/test/`.

## 2026-12-04: README for GitHub

### Added
| File | Purpose |
|---|---|
| `README.md` | What Test Explorer is, the real screenshots, how it works, local setup, adding a mock, checks |
| `docs/assets/logo.png` | The brand mark (copy of the favicon) for the README header |

## 2026-12-01: Daily job keeps Supabase awake

### Added
| File | Purpose |
|---|---|
| `app/api/cron/keep-awake/route.ts` | Reads one category row so the free Supabase project never goes a week without activity (it pauses after 7 idle days). Checks `CRON_SECRET` when it is set |

### Changed
| File | Change |
|---|---|
| `vercel.json` | Second cron: `/api/cron/keep-awake` every day at 03:00 UTC (8:30 AM India) |
| `lib/routes.ts` | Allows `/api/cron/keep-awake` |

## 2026-11-30: Product Hunt badge on the home page

### Changed
| File | Change |
|---|---|
| `components/landing/hero-main.tsx` | Product Hunt's own "Find us on Product Hunt" badge under "Free for every student", linking to the launch (post 1336880). Light or dark badge follows the site theme. Shown only from the launch, Sat 5 Dec 2026 00:00 Pacific, because the post is private before then |

## 2026-11-30: Favicon matches the new branding

### Changed
| File | Change |
|---|---|
| `app/favicon.ico` | The old blue checklist icon is replaced by the header's mark: brand green circle with ring and a white Fraunces "T" (256 x 256 PNG, transparent corners). The same mark, 600 x 600 on the paper colour, is the Product Hunt logo |

## 2026-11-30: Real comparison instead of PASS/FAIL and a made-up topper

### Added
| File | Purpose |
|---|---|
| `lib/peers.ts` + test | Compares an attempt with other students' first attempts at the same mock: count, average, best, average time, share scored below. Needs 5 other students |

### Changed
| File | Change |
|---|---|
| Result page | "Compared with other students" uses real attempts (read on the server); until 5 others have taken the mock it says so |
| `docs/MVP_PLAN.md` | Notes the change to the 2026-11-27 decision |

### Removed
| What | Why |
|---|---|
| PASS/FAIL badge and row (pass at 35%) | Neither NEET UG nor JEE Main has a pass mark |
| "Compared with the topper" (95% of maximum marks, 80% of your time) | Invented figures shown as real |

## 2026-11-30: Faster Begin and Submit

Live report: starting and submitting a test was slow. Vercel ran the server code in Washington (iad1) while the database is in Seoul, so every query crossed the Pacific, and submit plus the result page made about 13 of them one after another.

### Changed
| File | Change |
|---|---|
| `vercel.json` | `"regions": ["icn1"]`: server code runs in Seoul, next to Supabase |
| `app/mocktest/actions.ts` | Submit reads the attempt, the marking and the answer keys together; dropped an unused rank lookup |
| Result page | Answer keys, rank table and deck count are read together |
| `app/mocktest/[mockId]/page.tsx` | Questions and the running attempt are read together |

## 2026-11-30: Security check waits instead of failing

Live report: pressing Begin as a guest showed "The security check is still running" with no way to tell why.

### Changed
| File | Change |
|---|---|
| `components/auth/Captcha.tsx` | `readCaptcha(id)` waits up to 10 s for the Turnstile token, then clears it and asks for the next one. If Cloudflare refuses, the message names its error code (for example 600010) |
| Login, signup, forgot-password forms, `ResendConfirmation`, `GuestStart` | Read the token with `readCaptcha` right before each request |
| `app/mocktest/actions.ts` | A guest start rejected by the CAPTCHA says the security check failed, instead of sending them to sign up |

## 2026-11-30: CAPTCHA (Cloudflare Turnstile)

Anyone can create a guest account now, so sign-ins can be protected from bots.

### Added
| File | Purpose |
|---|---|
| `components/auth/Captcha.tsx` | Turnstile widget (loaded from Cloudflare, no package). Renders only while `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set; invisible unless Cloudflare asks for a tick. Puts the token in forms as `captchaToken`; `round` gets a fresh token after each request |

### Changed
| File | Change |
|---|---|
| `app/auth/actions.ts` | Login, signup, resend and password reset pass the token to Supabase |
| `app/mocktest/actions.ts`, `components/exam/GuestStart.tsx` | Guest Begin passes the token to the anonymous sign-in |
| Login, signup, forgot-password forms, `ResendConfirmation` | Show the widget; wait for its token; get a new one after every attempt |
| `app/mocktest/MockTestInterface.tsx` | Right after Begin a guest sees "Test started" instead of "Resumed your test. 0 answers are saved." |
| `supabase/config.toml` | Commented local CAPTCHA block with Cloudflare's always-pass test keys |
| `docs/EMAIL_AND_GOOGLE_SETUP.md` | Turnstile setup, in the order that keeps logins working |

## 2026-11-30: Guest mocks, rank estimate, free for every student

Fixes from launch feedback: no account wall before the first mock, no unfinished-looking text, and clear pricing.

### Added
| File | Purpose |
|---|---|
| `components/exam/GuestStart.tsx` | Instructions screen for a visitor with no account; Begin signs them in as a guest (Supabase anonymous sign-in) and starts the test |
| `supabase/migrations/20261130000100_guest_browsing.sql` | Logged-out visitors can read active, shared mocks and their question counts (not questions). Applied locally and online |
| `content/jee-main-quick-test/` | JEE Main Quick Test: 15 original questions (4 + 1 numerical per subject), 36 min, no rank |
| Rank tables in `content/*-full-mock-1/index.mjs` | NEET UG 2025 marks vs rank (ZyNerd, consistent with Motion), about 20.8 lakh candidates; JEE Main 2025 marks vs percentile, rank for about 14 lakh. `load-mock.mjs` loads them once per exam and checks the bands cover every score |
| `docs/EMAIL_AND_GOOGLE_SETUP.md` step 5b | Dashboard switches for guests: anonymous sign-ins, manual linking, CAPTCHA |

### Changed
| File | Change |
|---|---|
| `app/mocktest/actions.ts` | `startMockAction` signs a logged-out visitor in as a guest; if that is switched off, they are sent to sign up |
| `app/mocktest/[mockId]/page.tsx` | Logged-out visitors see the instructions (outline from the server, no questions) |
| `app/categories`, `app/courses/[courseId]` | Open without an account; quick tests listed first; course facts describe the longest mock |
| Signup (`app/auth/actions.ts`, `SignupForm`, signup page) | A guest who signs up keeps their attempts: the anonymous account gets the email and password, and the profile gets their details. Google links to the guest account. Copy says "Save your results" |
| `app/auth/callback/route.ts` | A guest's confirmation link lands on My attempts with "Your results are saved" |
| Result page | Guests see "Save this result". Estimated rank only for full-length mocks (same maximum marks as the rank table), with "from 2025 results"; otherwise "Full mocks only" |
| Header, layout, middleware | Guests get Exams, My attempts and "Sign up to save results"; they may open login and signup |
| Landing page, FAQ, auth side panel | "Free for every student" replaces "Free while we launch"; hero links the NEET quick test; FAQ answers "Do I need an account?" and explains the rank estimate; mentions JEE Main |
| `NEET UG Short Mock 1` | Renamed NEET UG Quick Test (seed and both databases) |
| `supabase/templates/email_change.html`, `config.toml` | Guest wording when there is no old email; subject "Confirm your email for Test Explorer"; anonymous sign-ins and manual linking on locally |

### Removed
| File | Why |
|---|---|
| `app/loading.tsx` (moved to `app/mocktest/loading.tsx`) | The site-wide loading screen put "Loading..." and A B C D into every page's HTML ahead of the content |
| `components/layout/omr-row.tsx` | Decorative answer bubbles ("Q. Ready?") read as unfinished text |

## 2026-11-30: Full NEET UG and JEE Main mocks, numerical answers

Full-length mocks for the Reddit launch. Every question is original (not copied from NTA papers, which are copyrighted) and follows the current NTA pattern and syllabus.

### Added
| File | Purpose |
|---|---|
| `content/neet-ug-full-mock-1/` | NEET UG Full Mock 1: 180 questions, 45 each in Physics, Chemistry, Botany, Zoology; 180 min, +4 / -1, 720 marks. Includes assertion-reason and statement questions |
| `content/jee-main-full-mock-1/` | JEE Main Full Mock 1: 75 questions, 20 single-answer + 5 numerical per subject (Mathematics, Physics, Chemistry); 180 min, +4 / -1 in both sections, 300 marks. New course `jee-main` under Engineering Entrance |
| `scripts/load-mock.mjs` | Checks a paper (counts per subject, 4 distinct options, valid answer, explanation, no duplicates, prints the A/B/C/D answer spread), then loads it. Skips a mock already loaded; the mock goes live only once every question is in. `--check` validates without the database |
| `supabase/migrations/20261130000000_numerical_answers.sql` | `question_answer_keys.correct_value`; a key holds either an option or a number. Applied locally and online |

### Changed
| File | Change |
|---|---|
| `lib/scoring.ts` | `isRight`: numerical questions match the typed number (8.0 counts as 8); used by scoring, the strategy report, the mistakes deck and review |
| `lib/db/answer-keys.ts` | Reads `correct_value` as `answer` |
| Test screen | A question with no options shows a number box (digits, one point, one minus sign) and a Numerical tag; clearing the box clears the answer. Instructions mention Section B when a paper has numerical questions |
| Review page | Numerical questions show your answer next to the correct one |
| Profile | WhatsApp section hidden until `WHATSAPP_TOKEN` is set; saving the profile then leaves the WhatsApp fields untouched |

### Removed
| File | Why |
|---|---|
| `components/exam/modals/ExamCalculator.tsx` and the Calculator button on the test screen | Neither NEET UG nor JEE Main allows a calculator, so the mocks should not either |

## 2026-11-28: Exam strategy, mistakes deck and WhatsApp reports

The differentiator: help students turn what they know into marks. Chosen from six ideas: 1 (confidence tagging), 2 (time analysis), 3 (mistakes mock), 6 (WhatsApp).

### Added
| File | Purpose |
|---|---|
| `supabase/migrations/20261128000500_strategy_mistakes_whatsapp.sql` | `mock_tests.owner_id` (personal mocks, hidden from lists; RLS lets only the owner see one), `mistake_cards`, WhatsApp opt-in columns on `profiles`, `whatsapp_messages` log (unique per kind and ref). Applied locally and online |
| `lib/strategy.ts` + test | Confidence report (per level answered, accuracy, marks; guess break-even 20% for +4 / -1; sure-but-wrong) and time report (per subject time and marks, order reached, never opened, time sinks, suggested order by marks per minute); `topTip` one-liner |
| `lib/mistakes.ts` + test | Deck rules: a mock adds wrong answers and lucky guesses; a mistakes mock masters a card after two right answers in a row, a wrong one resets it, a guessed right answer does not count |
| `lib/whatsapp.ts` + test | Indian number normalisation, Cloud API template send, `sendOnce` (log first, never twice). Logs `skipped` while unconfigured |
| `lib/db/after-submit.ts` | Deck update and result WhatsApp after a submit |
| `components/results/strategy-report.tsx` | "How sure you were" and "How you spent your minutes" panels |
| `components/results/start-mistakes-mock.tsx` | Button that builds or resumes a mistakes mock |
| `app/api/cron/weekly-report/route.ts`, `vercel.json` | Sunday 18:00 IST parent report; requires `CRON_SECRET` |
| `docs/WHATSAPP_SETUP.md` | Meta account, the two templates, Vercel variables |

### Changed
| File | Change |
|---|---|
| Test screen | Sure / 50-50 / Guess chips after answering; seconds per question and first-visit time saved in `progress` with every save and sent with submit |
| `app/mocktest/actions.ts` | Submit stores progress, updates the deck, queues WhatsApp with `after()`; `startMistakesMockAction` builds up to 20 open cards from one exam, grouped by subject, a minute a question; replaces never-started ones |
| Result page | Exam strategy panels and a mistakes deck strip; mistakes mocks hide rank, PASS/FAIL, topper and retake |
| My attempts | Mistakes deck card (to fix, fixed, start); summary and trend use full mocks only; mistakes mocks tagged in the list |
| Course page, exam list counts, admin overview and mock list | Exclude personal mocks |
| Profile | WhatsApp section (results; parent number and weekly report with parent agreement), validated; form keeps its fields when a save fails (was cleared by the form action) |
| `lib/routes.ts` | `/api/cron/weekly-report` allowed (the route checks the secret) |

Checked locally: a mock with tags and timing gave 9/80 with Sure 2 (50%, +3), 50-50 1 (+4), Guess 3 (33%, +2, "keep guessing"), one sure-but-wrong; 5 cards added. Mistakes mock 1 (5 questions, grouped Physics then Chemistry): 15/20, streaks moved as designed, no rank or topper shown. Mistakes mock 2: 20/20, 3 cards fixed. Weekly route: 401 without the secret, one report per week; result and weekly rows logged as skipped (WhatsApp not configured). The Cloud API request shape is covered by a test. Not tested: a real WhatsApp delivery (needs the Meta setup).

Follow-up: attempts from before the deck existed no longer claim they added questions to it (checked by the presence of first-visit timing).

## 2026-11-28: Removed everything outside the MVP

The pages hidden in Phase 1 (404 since then) and all code only they used are deleted. Found by walking imports from every page `lib/routes.ts` allows, plus layouts, loading and error files, middleware, scripts and tests.

| Removed | Count / detail |
|---|---|
| Hidden pages and their code | 233 source files: school dashboards (academics, people, parent, communication, evaluation, intelligence, rubrics, question bank, assessments), old admin pages (blogs, courses, exams, landing pages, schools, streams, tags, users, operations, leaderboard), blogs, faqs, library, security, getting-started, exam landing, assessments player, subject learn pages, `api/v1/health`, all of `features/`, unused components and lib modules |
| `public/` images | 9 unused (instruction, leftman, nta, avatar and Next template SVGs). Kept `public/screens/*` |
| Old reports and plans | 5 audit reports in the project root, 9 school-product plans in `docs/` |
| npm packages | `@radix-ui/react-accordion`, `@radix-ui/react-avatar`, `chart.js`, `react-chartjs-2`, `lucide-react`, `react-quill-new`, `use-debounce`, `tw-animate-css`. node_modules 536 MB to 478 MB |
| Dead code in kept files | Eight unused dropdown-menu parts; `lib/auth/roles.ts` now only `student` and `super_admin` (the database allows no others); `images.domains` for the old Supabase project in `next.config.ts` |

Changed: contact and privacy pages show mor.sahil05.28@gmail.com.

Checked: types (0 errors), tests, design and access checks, production build (30 routes); every allowed URL loads locally and removed ones return 404. Lint: 46 old problems remain in admin files (298 at the start of the MVP work).

## 2026-11-28: Contact details

| File | Change |
|---|---|
| `app/contact/page.tsx` | Email `help@testexplorer.space` (was `help@testexplorer.in`), phone `+91 93061 11259` (was `+91 98966 62669`) |
| `app/privacy/page.tsx` | `privacy@testexplorer.space` (was `privacy@testexplorer.in`) |
| `docs/EMAIL_AND_GOOGLE_SETUP.md` | Step 6: receiving mail. Neither domain has MX records, so these addresses bounce until forwarding is set up |

Hidden pre-MVP pages (security, getting-started, schools) still mention testexplorer.in; they return 404 and were left alone.

## 2026-11-28: Toasts, branded email, email confirmation, Google sign-in, loading screens

### Added
| File | Purpose |
|---|---|
| `components/layout/notice-toast.tsx` | Shows a toast for `?notice=` after server redirects (email confirmed, Google sign-in, message sent, expired link), then removes the parameter |
| `components/auth/GoogleSignIn.tsx` | "Continue with Google" on login and signup. Checks Supabase's public settings first, so a disabled provider shows a toast instead of a raw 400 page |
| `components/auth/ResendConfirmation.tsx` | Resend button on the confirm-email screen and on login for unconfirmed accounts |
| `components/layout/page-loading.tsx`, `app/loading.tsx`, `app/dashboard/loading.tsx` | Loading screen while a page fetches data: answer-sheet bubbles fill in turn (still for reduced motion). The dashboard one keeps the admin sidebar |
| `supabase/templates/{confirmation,recovery,magic_link,email_change,invite,reauthentication}.html` | Branded Test Explorer emails, one shared layout. Buttons open `/auth/callback` with the matching type |
| `supabase/migrations/20261128000400_google_profiles.sql` | `handle_new_user` also reads Google's `name` and `picture`. Applied locally and online |
| `docs/EMAIL_AND_GOOGLE_SETUP.md` | Resend SMTP, templates, confirm email, URLs and Google OAuth steps for the dashboards |

### Changed
| File | Change |
|---|---|
| `components/ui/sonner.tsx` | Toasts were the header colour and easy to miss: now deep-teal cards with a coloured edge (solid red for errors), placed under the header, 5 seconds |
| `app/auth/callback/route.ts` | Handles Google (`code`, `error`) and every email link type; new users without a stream go to `/complete-profile`; adds a notice for the toast |
| `app/auth/actions.ts` | Signup without a session returns `confirmEmail`; login explains unconfirmed email; `resendConfirmation` |
| `components/auth/SignupForm.tsx`, `app/login/page.tsx` | Google button; "Confirm your email" screen after signup; resend on unconfirmed login |
| Logout, complete profile, forgot password, contact | Success toasts |
| `supabase/config.toml` | All six templates; email confirmation on locally (like online); redirect URLs; Google section (off until credentials are set) |
| `scripts/check-design.mjs` rule | The loading keyframes line is marked `check-design: allow`; every other animation is still flagged |

Checked locally: Google button toast with the provider off; signup shows "Confirm your email" and a toast; login before confirming explains and offers resend; branded confirmation and reset emails arrive in Mailpit; the confirmation link logs in and shows "Email confirmed"; logout and contact toasts; the loading screen rendered on the way to My attempts. Build passes.

Note: a template containing an empty `{{ }}` fails to parse and Supabase silently sends its default email.

## 2026-11-28: Fixes from the live demo run

### Added
| File | Purpose |
|---|---|
| `lib/dates.ts` | `formatDate()` always formats in India time (`Asia/Kolkata`); Vercel servers run on UTC |
| `supabase/migrations/20261128000300_attempt_progress.sql` | `exam_attempts.progress` (marks and current question). Applied locally and online before the code shipped |

### Changed
| File | Change |
|---|---|
| Result page, My attempts, admin messages and message modal, question upload titles, `lib/pilot.ts` | Dates through `formatDate()` / `TIME_ZONE`. The result page showed 8:39 am for a 2:09 pm IST submit |
| `app/mocktest/actions.ts`, `[mockId]/page.tsx`, `MockTestInterface.tsx`, `components/exam/types.ts` | Visited, marked-for-review and the current question are saved with each answer save and restored on reload or another device |
| `components/exam/stages/TestStage.tsx` | Submit button in the header below the `lg` breakpoint, where the palette is behind "Questions" |
| `components/exam/modals/SubmitConfirmationModal.tsx` | "Still unanswered" now counts questions marked for review without an answer (said 18 where 19 were unanswered) |

Checked locally: reload on question 4 kept 1 answered, 1 marked, 2 not answered, 16 not visited and returned to question 4; header Submit opened the summary; a new attempt started clean; the formatter gives 2:09 pm on a UTC clock where the old code gave 8:39 am.

## 2026-11-28: Live site on the new database

| Item | Change |
|---|---|
| GitHub | Local history replayed on top of `sahilmor/test-explorer` "starting version 2" (same files), pushed as a fast-forward; Vercel deploys from it |
| `scripts/seed-local.mjs` | `--content-only` loads the NEET sample content without test accounts; used once on the online project |
| Vercel | Environment variables switched by the user from the old project `ykbehghnwjciwwlxipcw` (JEE and CUET content) to `rmzvtpiqxejtpcvxucyj` |

Checked on https://www.testexplorer.space with a demo student the user signed up: exam list, start page, answering, reload resume (5 answers kept, timer continued), submit, result 15 / 80 (+16, -1, 15 skipped), review, My attempts. The attempt is in Supabase and was kept.

Found: dates on the result page show UTC (8:39 am instead of 2:09 pm IST) because Vercel renders on a UTC server.

## 2026-11-28: Online Supabase project

Project `rmzvtpiqxejtpcvxucyj` (name test-explorer, region ap-northeast-2 Seoul). It was empty; applied all four migrations through the Supabase connection. 15 tables, all with RLS, 29 policies, both triggers.

### Added
| File | Purpose |
|---|---|
| `supabase/migrations/20261128000200_function_grants.sql` | Trigger functions can no longer be called through the API; `is_admin()` only by signed-in users (security advisor). Applied online and locally |
| `.env.production.local` (git-ignored) | Online URL and publishable key for `next build` / `next start`. The secret key line is left for the user to fill |

### Changed
| File | Change |
|---|---|
| `.env.local` (git-ignored) | Removed the online lines added by hand, so local dev and the local-only scripts keep using the local database |

### Still to do in the Supabase dashboard
Secret key into `.env.production.local`; Auth URL configuration (site URL and redirect URL once the app is hosted); the recovery email template from `supabase/templates/recovery.html`; email delivery (custom SMTP). Seed content is not loaded online: the seed script is local-only and creates test accounts.

## 2026-11-28: Toasts across the product

Sonner was already installed and mounted once in `app/layout.tsx` (themed in `components/ui/sonner.tsx`). Admin pages, profile, complete-profile, logout and test-screen errors already used it. Filled the gaps:

### Changed
| File | Change |
|---|---|
| `app/login/page.tsx` | "Logged in." on success |
| `components/auth/SignupForm.tsx` | "Account created. Welcome to Test Explorer." on success |
| `app/update-password/page.tsx` | "Password updated." on success |
| `app/mocktest/MockTestInterface.tsx` | Toasts for resuming an unfinished attempt (with saved answer count), time up, saving working again after a failure, and test submitted. The resume toast waits one tick, since the page-wide Toaster starts listening after the page's own effects |
| `components/admin/{blueprint-creator,csv-upload-modal,rank-uploader,subject-uploader}.tsx` | Toast copy without "Success!" and exclamation marks |

Kept as they were: form errors on login, signup and the password pages stay next to the form, where they remain visible while the user fixes the input. The contact page keeps its inline thank-you.

## 2026-11-28: Phase 5, pilot readiness

### Added
| File | Purpose |
|---|---|
| `lib/pilot.ts` | Counts students who started a mock, finished one, and came back on a later day (India time) |
| `lib/pilot.test.ts` | Test for those counts, including the India day boundary |

### Changed
| File | Change |
|---|---|
| `app/dashboard/admin/page.tsx` | Overview shows the pilot funnel: Started a mock, Finished a mock, Came back another day. Reads up to 1000 attempts, enough for the pilot |

### Reviewed, no change needed
Every kept admin server action calls `requireSuperAdmin` or `requireRole`, and the database allows content writes only for admins. Hidden testimonial and announcement actions write to tables that no longer exist. The messages page's inline action is limited by the `admin_update` policy.

## 2026-11-28: Phase 4b, richer design (commit `044cb16`)

Direction: an exam-hall look built on the answer sheet. Deep teal blocks with marigold accents, Fraunces display type with italic emphasis, raised cards, and the OMR bubble as the signature shape.

### Added
| File | Purpose |
|---|---|
| `components/layout/omr-row.tsx` | Decorative row of answer-sheet bubbles |
| `components/exam/SectionBar.tsx` | Proportion bar of a paper's subjects (teal tints) |
| `components/results/score-ring.tsx` | Circular score meter |
| `components/results/trend-chart.tsx` | Score trend line for My attempts |

### Changed
| Area | Change |
|---|---|
| `app/globals.css`, `app/layout.tsx` | Tokens `deep`, `deep-2`, `deep-ink`, `marigold`, card shadow; classes `display`, `tag`, `bubble`, `card-flat`, `btn-on-deep`; eyebrow with a rule; Fraunces replaces Source Serif 4 |
| Logo | Filled bubble mark, "Test *Explorer*" wordmark |
| Test screen | Bubble palette and answer letters, answered progress bar, deep timer block, candidate chip, subject pills, question on a raised sheet |
| Start page | Deep header band with paper facts, candidate panel overlapping it, section proportion bar |
| Result page | Deep band with score ring, "Where your marks went" (earned, lost to wrong answers, left unattempted), stat strip, subject bars |
| Review | Same sheet and bubble style as the test |
| My attempts | Summary strip, score trend chart, rows with score bars |
| Exam page, exam list | Deep exam header with your progress, numbered mock rows with status tags, mock counts |
| Home | Larger hero with layered screenshot, NEET paper anatomy, worked marking example, deep result band, numbered steps, bubble FAQ, closing call to action |
| Auth, footer | Deep teal panel and footer |
| `public/screens/*` | Recaptured with the new design |

Admin pages pick up the new colors and fonts but were not otherwise redesigned.

## 2026-11-28: Phase 4, redesign and NEET UG (commit `044cb16`)

### Design system
| File | Purpose |
|---|---|
| `app/globals.css` | New tokens: warm paper, slate ink, deep teal brand, ochre for "marked for review", red for errors. Light and dark. Shared classes `btn`, `field`, `card`, `eyebrow`, `heading`, `link` |
| `app/layout.tsx` | IBM Plex Sans for text, Source Serif 4 for headings and questions; site header and footer on every page |
| `lib/chrome.ts` | Which pages hide the header and footer (admin, auth, test and review screens) |
| `scripts/check-design.mjs` | Scans every file the app can reach for banned patterns. Run `node --no-warnings scripts/check-design.mjs` |

### Test flow (rebuilt)
- `components/exam/`: one start page (instructions, sections, consent), new test screen with subject tabs, palette, timer, save status, mobile question drawer, and dialogs for question paper, instructions and a per-subject submit summary. Removed `ConsentStage`, `InstructionStage`, `InstructionModal`, `ResultReportModal`.
- `app/mocktest/MockTestInterface.tsx`: opens the result page after submit; 5-minute warning; warns before leaving only when an answer is unsaved.
- `app/mocktest/[mockId]/page.tsx`, `lib/db/answer-keys.ts`: questions grouped by subject in a fixed order.
- `supabase/migrations/20261128000100_exam_layout.sql`: `mock_test_questions.position`, students may read question bank names. Blueprint generator saves positions.
- Result page rebuilt (score, correct/wrong/skipped bar, subject table, rank estimate when data exists, topper table kept). `lib/scoring.ts` now counts per subject.
- Review rebuilt with All, Wrong, Skipped and Correct filters.

### Student and public pages
- Rebuilt: home, exam list (all categories, stream match first), exam page (status per mock: start, resume, retake, last result), My attempts, profile, complete profile, login, signup, password pages (shared `components/auth/AuthShell.tsx`, `components/forms/*`), about, contact, privacy, terms, cookies (`components/layout/legal-page.tsx`), new 404 and error pages.
- Students no longer see the admin sidebar; they use the site header. Account menu has My attempts, Profile, theme switch and Log out.
- Removed made-up content: testimonials with invented people, the FAQ promising a "Preference Optimizer", "100+ partner schools", external illustrations, NTA logo on mock rows, analytics row in the cookie table. Legal pages no longer mention school subdomains.
- Fixed: guest home page error in dev (login checked twice per request). `getCurrentUser` in `lib/supabase/server.ts` now shares one check.

### Admin
- Sidebar and header rebuilt. Overview, content, uploads, blueprints, mocks, rank data and messages restyled with the tokens; icons replaced by text buttons; category icon and color pickers removed.

### Content (local only)
- `scripts/seed-local.mjs` now seeds NEET UG: Medical Entrance category, four subjects, 20 original sample questions with explanations, a 20-question short mock, and a full-mock blueprint (45 per subject, 180 minutes, 720 marks). No rank data seeded.
- Home page images in `public/screens/` are captures of the local sample mock.

## 2026-11-27: Phase 3, trust fixes

### Added
| File | Purpose |
|---|---|
| `lib/timing.ts`, `lib/timing.test.ts` | Time left, time taken and deadline (30 seconds grace) |
| `supabase/migrations/20261128000000_attempt_deadline.sql` | Database ignores answer saves after the deadline |
| `app/auth/callback/route.ts` | Opens the password reset link with a one-time token |
| `supabase/templates/recovery.html` | Reset email. A hosted project needs this template and its site URL set too |

### Changed
| File | Change |
|---|---|
| `app/mocktest/actions.ts` | New start and save actions. Late submissions are scored from answers saved in time |
| `app/mocktest/[mockId]/page.tsx` | No longer starts the clock on page load; resumes a running attempt; fixed question order |
| `app/mocktest/MockTestInterface.tsx` | Clock starts at "I am ready to begin"; answers save on every change with retry and a warning; timeout submits current answers and retries; hooks moved above the empty state |
| `app/auth/actions.ts`, `supabase/config.toml` | Reset email uses the new template; site URL is `http://localhost:3000` |
| `app/update-password` access, `middleware.ts`, `lib/routes.ts` | Password page now needs a signed-in user (it used to redirect them away) |
| `app/forgot-password/page.tsx` | Explains an invalid or expired link |
| `app/login/page.tsx` | Returns to the requested page after login |
| `scripts/check-access.mjs`, `lib/routes.test.ts` | Checks for the deadline rule and new URLs |

Kept by decision: the result page "Topper (Avg)" table and PASS/FAIL line.

## 2026-11-27: Phase 2, one test flow

New URLs: `/mocktest/[mockId]`, `/mocktest/attempt/[attemptId]/result`, `/mocktest/attempt/[attemptId]/review`.
`T/` below means the old `app/courses/[courseId]/subjects/[subjectId]/test/`.

### Moved
| From | To |
|---|---|
| `app/mocktest/exam/[examId]/page.tsx` | `app/mocktest/[mockId]/page.tsx` |
| `T/mock/[examId]/MockTestInterface.tsx` | `app/mocktest/MockTestInterface.tsx` |
| `T/[testType]/[examId]/actions.ts` (`submitExamAction`) | `app/mocktest/actions.ts` (`submitMockTestAction(mockId, answers)`) |
| `T/.../result/[attemptId]/page.tsx` | `app/mocktest/attempt/[attemptId]/result/page.tsx` |
| `T/.../review/[attemptId]/page.tsx` | `app/mocktest/attempt/[attemptId]/review/page.tsx` |

### Changed
- Result and review need only the attempt ID. The `returnTo` URL parameter is gone, so links can no longer be set from the address bar.
- `lib/routes.ts` and its test, `components/Courses/CourseTabs.tsx`, `app/dashboard/exams/page.tsx` use the new URLs.
- Fixed: starting a test could fail when the page loaded twice at once (introduced by the one-open-attempt rule in the new database). A duplicate now counts as already started.

Old URLs return 404. The hidden `components/Courses/SubjectContent.tsx` still contains an old link.

## 2026-11-27: Phase 1, hide everything outside the MVP

### Added
| File | Purpose |
|---|---|
| `lib/routes.ts`, `lib/routes.test.ts` | The only URLs the app serves, and a test. A new page must be listed here |

### Changed
| File | Change |
|---|---|
| `middleware.ts` | Unlisted URLs return 404; school-name routing removed (fixes the `assessments`/`faqs` bug) |
| `app/layout.tsx`, `components/layout/site-header.tsx` | No school branding or Blogs link |
| `components/Home/LandingPage.tsx`, `components/landing/footer.tsx` | No school sections; removed links to hidden pages, FAQs and empty social links |
| `app/about/page.tsx`, `app/contact/page.tsx` | No school variants |
| `app/signup/page.tsx`, `components/auth/SignupForm.tsx` | No school search; unsafe `next` redirect fixed |
| `app/auth/actions.ts` | After login: admin to overview, others to exams |
| `lib/dashboard/navigation.ts`, `app/dashboard/layout.tsx`, `components/dashboard/{DashboardSidebar,dashboard-shell}.tsx`, `components/Navbar/UserNav.tsx` | Student and admin menus only, no menu icons, no sample notifications or school branding |
| `app/dashboard/page.tsx` | Sends students to My Attempts and admins to Overview |
| `app/dashboard/admin/page.tsx` | Rewritten as a short list of MVP counts |
| `app/dashboard/admin/messages/page.tsx`, `components/admin/MessageDetailModal.tsx` | No organization column |
| result page | Close button goes to My Attempts |

### Removed
`lib/db/school.ts`, `lib/get-branding.ts`, `components/signup/schoolSearchInput.tsx`, `components/landing/{hero-school,school-updates,school-promo}.tsx`

Hidden page files are still in the repo, unreachable. Delete them after the pilot.

## 2026-11-27: New Supabase database for the MVP

### Added
| File | Purpose |
|---|---|
| `supabase/migrations/20261127000000_mvp_schema.sql` | 15 tables, triggers and access rules |
| `supabase/config.toml`, `supabase/.gitignore` | Local Supabase setup (`supabase init`) |
| `lib/db/answer-keys.ts` | Server-only reader for the protected answer keys |
| `lib/scoring.ts`, `lib/scoring.test.ts` | Shared scoring and its test |
| `scripts/check-access.mjs` | Access rule checks, local database only |
| `scripts/seed-local.mjs` | Sample exam and local test accounts |
| `.claude/launch.json` | Dev server setting for the preview |
| `.env.local` | Local keys, ignored by git |

### Changed
| File | Change |
|---|---|
| `T/[testType]/[examId]/actions.ts` | Mocks only. Needs a started attempt, takes time from the server, scores with protected keys, writes the score from the server |
| `T/[testType]/[examId]/result/...`, `review/...` | Only the owner of a completed attempt can open them. Retake link goes to `/mocktest/exam/[id]` |
| `T/mock/[examId]/MockTestInterface.tsx` | Uses the new submit action and server time |
| `app/mocktest/exam/[examId]/page.tsx` | Does not load explanations or correct answers; database sets attempt time and marks |
| `app/dashboard/admin/question-uploads/actions.ts` | Saves answer keys separately, skips rows with an unmatched answer, no automatic practice sets or subject mocks |
| `app/dashboard/admin/subjects/actions.ts`, `subjects/[id]/edit/page.tsx` | Database handles delete cleanup; practice, prep and subject mock generators removed |
| `app/courses/[courseId]/page.tsx`, `components/Courses/CourseTabs.tsx` | Full mocks only, free for all, no locks |
| `app/categories/[categoryId]/page.tsx` | Exam cards open the mock list |
| `app/dashboard/exams/page.tsx`, `app/dashboard/page.tsx` | Query mock tests only; history links fixed |
| `app/auth/actions.ts` | Database trigger creates the profile; signup no longer accepts a school or uses the service key |
| `lib/auth/require-role.ts`, `app/dashboard/school-settings/actions.ts` | Removed use of `organization_id` |
| `app/contact/page.tsx`, `lib/contact.ts`, admin `page.tsx` and `messages/page.tsx` | Removed school fields from contact messages |
| `tsconfig.json` | Allows `.ts` import endings for the Node test |
| `docs/MVP_PLAN.md` | Phase 0 notes |

### Removed (all recoverable from commit `82cb16e`)
- 9 old files in `supabase/migrations/`
- `T/[testType]/[examId]/page.tsx` and `components/Courses/TestInterface.tsx`
- `app/mocktest/actions.ts`
- `components/admin/content-generator.tsx`, `components/admin/generate-tests-card.tsx`

## 2026-11-27: Baseline
Commit `82cb16e`: the original code (380 files).
