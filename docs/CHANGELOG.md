# Change Record

Every addition, change and removal is logged here, newest first.

`T/` means `app/courses/[courseId]/subjects/[subjectId]/test/`.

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
