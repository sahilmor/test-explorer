# Change Record

Every addition, change and removal is logged here, newest first.

`T/` means `app/courses/[courseId]/subjects/[subjectId]/test/`.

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
