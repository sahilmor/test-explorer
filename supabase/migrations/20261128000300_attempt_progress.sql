-- Visited and marked-for-review state plus the current question, so a reload or another device resumes in place.
-- Shape: { "marks": { "<question id>": "not_answered" | "review" }, "index": 0 }
alter table public.exam_attempts add column progress jsonb not null default '{}'::jsonb;
grant update (progress) on public.exam_attempts to authenticated;
