-- Exam strategy, mistakes deck and WhatsApp reports.
-- Confidence tags and time per question live in exam_attempts.progress (no schema change needed).

-- 1. Personal mocks: a mistakes mock belongs to one student and never shows in exam lists
alter table public.mock_tests add column owner_id uuid references public.profiles(id) on delete cascade;
create index on public.mock_tests (owner_id);

drop policy student_read on public.mock_tests;
create policy student_read on public.mock_tests for select to authenticated
  using (is_active and (owner_id is null or owner_id = (select auth.uid())));

drop policy student_read on public.mock_test_questions;
create policy student_read on public.mock_test_questions for select to authenticated
  using (exists (
    select 1 from public.mock_tests m
    where m.id = mock_test_id and m.is_active and (m.owner_id is null or m.owner_id = (select auth.uid()))
  ));

-- 2. Mistakes deck: wrong answers and lucky guesses, retested until right twice in a row
create table public.mistake_cards (
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  reason text not null check (reason in ('wrong', 'lucky')),
  streak int not null default 0,
  added_at timestamptz not null default now(),
  last_seen_at timestamptz,
  mastered_at timestamptz,
  primary key (user_id, question_id)
);
create index on public.mistake_cards (user_id) where mastered_at is null;

alter table public.mistake_cards enable row level security;
revoke all on public.mistake_cards from anon, authenticated;
grant all on public.mistake_cards to service_role;
grant select on public.mistake_cards to authenticated;
create policy own_or_admin_read on public.mistake_cards for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- 3. WhatsApp opt-in (student results, weekly parent report)
alter table public.profiles
  add column whatsapp_opt_in boolean not null default false,
  add column parent_phone text check (char_length(parent_phone) <= 20),
  add column parent_whatsapp_opt_in boolean not null default false;
grant update (whatsapp_opt_in, parent_phone, parent_whatsapp_opt_in) on public.profiles to authenticated;

-- 4. WhatsApp send log: one row per message, so a result or weekly report is never sent twice
create table public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('result', 'weekly_parent')),
  ref text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  detail text,
  created_at timestamptz not null default now(),
  unique (kind, ref)
);
alter table public.whatsapp_messages enable row level security;
revoke all on public.whatsapp_messages from anon, authenticated;
grant all on public.whatsapp_messages to service_role;
