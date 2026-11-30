# Test Explorer MVP: Mock Test Prep

Decided 2026-11-27. Based on reading the code; nothing has been run. Defaults assumed: free at launch, one exam first.

**The loop:** sign up → pick exam → take a timed full mock → score and estimated rank → review → past attempts.

## 1. Keep

| Step | Files |
|---|---|
| Auth | `app/login`, `app/signup`, `app/forgot-password`, `app/update-password`, `app/auth/actions.ts`, `components/auth/SignupForm.tsx`, `app/complete-profile`, `app/profile` |
| Pick exam | `app/categories/**`, `components/categories`, `app/courses/page.tsx`, `app/courses/[courseId]/page.tsx`, `components/Courses/CourseTabs.tsx` (mocks only) |
| Take test | `app/mocktest/exam/[examId]/page.tsx`, `.../test/mock/[examId]/MockTestInterface.tsx`, `components/exam/**` |
| Score | `.../test/[testType]/[examId]/actions.ts` (`submitExamAction`) |
| Result, review | `.../result/[attemptId]/page.tsx`, `.../review/[attemptId]/page.tsx`, `components/Courses/ReviewInterface.tsx` |
| History | `app/dashboard/exams`, `app/dashboard/page.tsx` (student branch), dashboard layout and shell |
| Admin content | `manage-content` (categories, exams, subjects), `subjects/[id]/edit` and `question-uploads` (CSV), `blueprints` (build mocks), `mocktest` (edit, delete), `rank-prediction`; all under `app/dashboard/admin/` |
| Admin support | `app/dashboard/admin/page.tsx` (trim school and blog stats), `messages` |
| Public | `app/page.tsx` and `components/landing` (without school parts), `about`, `contact`, `privacy`, `terms`, `cookie-policy` |
| Shared | `lib/supabase`, `lib/auth`, `lib/security`, `middleware.ts`, `components/ui`, `app/layout.tsx`, `components/layout`, `components/Navbar` |

Before hiding the standalone admin `streams`, `courses` and `subjects` pages, confirm `manage-content` does everything they do. Keep their `actions.ts` files, which `manage-content` imports. Keep `subjects/[id]/edit`.

## 2. Hide (block the URL and remove links; deleted 2026-11-28, see CHANGELOG)

- **School:** `features/**`, `app/assessments`, and under `app/dashboard`: `academics`, `analytics`, `announcements`, `assessments`, `assigned-assessments`, `communication`, `evaluation`, `intelligence`, `onboarding`, `parent`, `people`, `question-bank`, `rubrics`, `school-settings`, `settings`, `students`, `testimonials`
- **School admin:** `admin/schools`, `admin/users`, `admin/operations`
- **Extra content:** `app/blogs`, `app/exams`, `app/library`, `app/getting-started`, `app/faqs`, `app/security`, and under admin: `blogs`, `tags`, `exam-landing-pages`, `exams`, `leaderboard`
- **Practice and study:** `courses/[courseId]/subjects/[subjectId]/page.tsx`, `.../learn`, practice branch of `.../test/[testType]`, `components/Courses/{SubjectContent,QuizInterface,TestInterface}.tsx`, `app/dashboard/my-courses`
- **Unused libraries:** `lib/platform` (the health route imports `api.ts`; hide both), `lib/productivity`, `lib/communication`
- **Likely unused, verify before removing:** `app/mocktest/actions.ts`, `components/Courses/Calculator.tsx`, `components/auth/LoginForm.tsx`

Do not move or delete any database tables for the MVP.

## 3. Changes needed so the kept flow holds together

| Change | Where |
|---|---|
| Exam cards link to `/courses/[id]`, not the hidden `/exams/[slug]` | `app/categories/[categoryId]/page.tsx` |
| Show full mocks only; remove Subjects tab | `CourseTabs.tsx` |
| Free for all: remove lock logic and the CUET special case | `app/courses/[courseId]/page.tsx`, `CourseTabs.tsx` |
| Student menu: Exams, My Attempts, Profile | `lib/dashboard/navigation.ts` |
| Replace school-style student home ("My school day", assigned assessments) with My Attempts | `app/dashboard/page.tsx` |
| Admin menu: kept pages only | `lib/dashboard/navigation.ts` |
| CSV upload stops auto-generating practice tests and subject mocks | `admin/question-uploads/actions.ts` |
| Remove school selection and slug routing | `app/signup`, `SignupForm.tsx`, `app/auth/actions.ts`, `middleware.ts`, `app/layout.tsx`, `lib/db/school.ts` and its callers |

**Target routes** (replacing the long course/subject paths):
`/mocktest/[mockId]`, `/mocktest/attempt/[attemptId]/result`, `/mocktest/attempt/[attemptId]/review`

## 4. Fix

### Blockers before any real student
| # | Problem | Where |
|---|---|---|
| 1 | Timer auto-submit holds values from test start: likely submits no answers and a wrong time | `MockTestInterface.tsx` |
| 2 | `question_options (*)` sends the answer key to the browser during the test (check `explanation` too) | `app/mocktest/exam/[examId]/page.tsx` |
| 3 | Answers are not saved during the test and the timer restarts on refresh. Take time left from the attempt's `started_at`, also on the server | test page, `MockTestInterface.tsx`, submit action |
| 4 | Result and review load by attempt ID with no user or status check in code. Also check database access rules (RLS), including direct reads of correct answers | result and review pages, database |
| 5 | History builds result links from the subject; full mocks have none, so links get `undefined`/`null` | `app/dashboard/exams/page.tsx` (new routes solve it) |
| 6 | Submit trusts the browser's time taken and can insert a completed attempt without a started one | `submitExamAction` |
| 7 | Password reset points to `/auth/callback`, which was not found (deferred by choice until Phase 3) | `app/auth` |

### Should fix before the pilot
- Login appears to ignore `?next=`, so users lose their destination (`app/login/page.tsx`).
- `assessments`/`faqs` routing bug (deferred): goes away when slug routing is removed and those pages are hidden.
- Done (Phase 5): every kept admin page and action requires `super_admin`.

## 5. Phases

| Phase | Work | Done when |
|---|---|---|
| 0. Safety | `git init`, first commit; get the full database schema into the repo; run a baseline build; use a non-production database | The app builds and a fresh database can be set up |
| 1. Cut down | Section 2, then section 3 menus, links and slug removal | Only kept URLs open; build passes |
| 2. One flow | Target routes, one submit action, mocks only | Sign up to history works for a full mock |
| 3. Trust | All blockers; one small test for scoring and timing | Refresh and timeout keep answers; answer key is not readable mid-test; users cannot open others' attempts |
| 4. Content and design | Apply section 6 to all kept screens; one exam, 3 full mocks, rank data; mobile, loading and error states | The whole loop works on a phone |
| 5. Pilot | 10–20 students; count started, finished, returned | Results decide what is built next |

### Phase 0 status (2026-11-27): done

| Item | Result |
|---|---|
| Git | Baseline commit `82cb16e` on `main`. Database work is in the following commit |
| Build, types | Pass. Lint had 298 errors at baseline and was not rerun |
| Database | New local Supabase from `supabase/migrations/`. The old project is not used. No online project yet |
| Checks | `node --test lib/scoring.test.ts` and `node --env-file=.env.local scripts/check-access.mjs` pass |
| Local flow | With the seeded student: log in, take a mock, submit, result, review, history all worked |

Fixed early from section 4: blockers 2, 4, 5 and 6. Still open: 1 (timer), 3 (saving and refresh), 7 (password reset).

Run locally: start Docker, `supabase start`, `node --env-file=.env.local scripts/seed-local.mjs`, `npm run dev`. Test accounts are in the seed script.

Pages that depend on removed tables (school, blogs, exam landing, practice, leaderboard, school signup search) will not work until Phase 1 hides them.

All changes are logged in `docs/CHANGELOG.md`.

### Phase 1 status (2026-11-27): done

Allowed URLs live in `lib/routes.ts`; all others return 404. Build, types and tests pass. New signup works. A link crawl as guest, student and admin found no broken pages. Details in `docs/CHANGELOG.md`.

### Phase 2 status (2026-11-27): done

One flow on the target routes. In a browser: new signup, mock, submit, result, review, history and retake page worked. Another student gets 404 on that result and review. Section 1 and 4 file paths above describe the code before this phase; see `docs/CHANGELOG.md`.

### Phase 3 status (2026-11-27): done

All blockers in section 4 are fixed. Browser checks: login returns to the requested page, refresh kept answers and time, timeout submitted all answers (12/12), password reset worked and the link worked once. Not tested: offline save retry. Known limits: "marked for review" and current question are not restored after refresh. An email scanner that opens links could use up a reset link.

The user chose to keep the "Topper (Avg)" table and PASS/FAIL line for competitive exams. Changed on 2026-11-30: PASS/FAIL removed (neither exam has one), and the made-up topper figures replaced by real numbers from other students' first attempts.

### Phase 4 status (2026-11-28): design and sample content done

Launch exam: NEET UG (single-answer MCQ, +4 / -1 fits the engine; JEE Main needs numerical answers, CUET needs subject choice). New design applied to every reachable page; `scripts/check-design.mjs` reports 0 problems. Still needed before the pilot: real questions for at least 3 full NEET mocks (540 questions), real marks-versus-rank data, and a sharper home page image.

### Phase 5 status (2026-11-28): code ready, pilot not started

Admin overview shows the pilot funnel (started, finished, came back another day). Admin access reviewed. Still needed to run the pilot: an online Supabase project and app hosting, email delivery for password reset, real NEET questions, and 10 to 20 students.

## 6. Design and copy rules (apply to all work)

| Never use | In practice |
|---|---|
| Lucide icons | Use text labels. Icon-only controls get a visible word or an accessible plain symbol such as "Close" |
| Emojis, sparkle icons | None in UI, copy, code comments or logs |
| Liquid glass | No backdrop blur or frosted translucent panels |
| Em dashes | None in UI copy or docs (also the HTML entity) |
| Inter, Geist, Space Grotesk | Pick another font; `app/globals.css` still points to Geist variables |
| Feature cards in a row, bento grids | Use plain sections, lists or tables for marketing and feature content |
| Terminal window mockups | None |
| "It's not X, it's Y" phrasing | State what the thing does |
| Marketing without a real demo | Show the actual product (real screens or a working sample test), never fake mockups |
| Purple and black styling, rainbow coloring | One restrained accent color, no per-item color cycling |
| Radial orbs, dot grids | Plain backgrounds |
| Animated arrows, hover animations | No hover motion, scale, lift or animated shadows. Keep a static hover and focus state for accessibility |

Existing screens break many of these. Clean only kept screens, so nothing hidden gets restyled. New or edited code follows the rules from Phase 0 on.

## 7. Still open
- Which exam launches first? Its marking scheme, sections and timing may affect the test screen.
- Is any school or student already waiting?
