-- MVP schema: mock test prep only. Columns were derived from the application code.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'super_admin')),
  full_name text,
  phone text,
  stream text,
  state text,
  city text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon_key text,
  bg_color text,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

-- A "course" in the code is one exam.
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text unique,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create table public.question_banks (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  question_bank_id uuid not null references public.question_banks(id) on delete cascade,
  text text not null,
  direction text,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  text text not null,
  unique (id, question_id)
);

-- Kept apart from questions so students can never read it. The server reads it with the service role.
create table public.question_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_option_id uuid not null,
  explanation text,
  foreign key (correct_option_id, question_id)
    references public.question_options(id, question_id) on delete cascade
);

create table public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete cascade,
  title text not null,
  description text,
  duration_minutes int not null check (duration_minutes > 0),
  total_marks numeric not null default 0,
  marks_correct numeric not null default 4,
  marks_incorrect numeric not null default -1,
  marks_unattempted numeric not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.mock_test_questions (
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  primary key (mock_test_id, question_id)
);

create table public.mock_blueprints (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  total_duration_minutes int not null check (total_duration_minutes > 0),
  total_marks numeric not null default 0,
  created_at timestamptz not null default now()
);

create table public.mock_blueprint_items (
  blueprint_id uuid not null references public.mock_blueprints(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  question_count int not null check (question_count > 0),
  primary key (blueprint_id, subject_id)
);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  answers jsonb not null default '{}'::jsonb,
  score numeric,
  total_marks numeric not null default 0,
  percentage numeric,
  duration_minutes int not null default 0,
  time_taken_seconds int,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);
create unique index exam_attempts_one_open on public.exam_attempts (user_id, mock_test_id) where status = 'in_progress';
create index exam_attempts_user on public.exam_attempts (user_id);

create table public.exam_rank_predictions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  min_score numeric not null,
  max_score numeric not null,
  approx_rank text,
  approx_percentile text
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 320),
  message text not null check (char_length(message) <= 5000),
  status text not null default 'unread' check (status in ('unread', 'read')),
  created_at timestamptz not null default now()
);

create index on public.courses (category_id);
create index on public.subjects (course_id);
create index on public.question_banks (subject_id);
create index on public.questions (question_bank_id);
create index on public.question_options (question_id);
create index on public.mock_tests (course_id);
create index on public.mock_test_questions (question_id);
create index on public.exam_rank_predictions (course_id);

-- Functions -------------------------------------------------------------------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'super_admin')
$$;

-- Every new account gets a student profile. Role is never read from signup data.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, stream, state, city)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'stream',
    new.raw_user_meta_data ->> 'state',
    new.raw_user_meta_data ->> 'city'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Duration and total marks come from the mock test, not from the browser.
create function public.set_attempt_defaults() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select duration_minutes, total_marks into new.duration_minutes, new.total_marks
  from public.mock_tests where id = new.mock_test_id;
  return new;
end $$;

create trigger exam_attempts_defaults before insert on public.exam_attempts
for each row execute function public.set_attempt_defaults();

-- Access rules ----------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','categories','courses','subjects','question_banks','questions','question_options',
    'question_answer_keys','mock_tests','mock_test_questions','mock_blueprints','mock_blueprint_items',
    'exam_attempts','exam_rank_predictions','contact_messages'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;

  -- Content the admin manages. RLS below limits writes to admins.
  foreach t in array array[
    'categories','courses','subjects','question_banks','questions','question_options',
    'question_answer_keys','mock_tests','mock_test_questions','mock_blueprints','mock_blueprint_items',
    'exam_rank_predictions'
  ] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

grant select on public.categories, public.courses, public.subjects to anon;
create policy public_read on public.categories for select to anon, authenticated using (true);
create policy public_read on public.courses for select to anon, authenticated using (is_published);
create policy public_read on public.subjects for select to anon, authenticated using (true);

create policy student_read on public.mock_tests for select to authenticated using (is_active);
create policy student_read on public.mock_test_questions for select to authenticated
  using (exists (select 1 from public.mock_tests m where m.id = mock_test_id and m.is_active));
create policy student_read on public.questions for select to authenticated
  using (exists (select 1 from public.mock_test_questions q where q.question_id = id));
create policy student_read on public.question_options for select to authenticated
  using (exists (select 1 from public.questions q where q.id = question_id));
create policy student_read on public.exam_rank_predictions for select to authenticated using (true);

-- Profiles: read and edit your own; the role column is not editable.
grant select on public.profiles to authenticated;
grant update (full_name, phone, stream, state, city, avatar_url, updated_at) on public.profiles to authenticated;
create policy own_or_admin_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());
create policy own_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Attempts: students start them and save answers. Scores are written only by the server.
grant select on public.exam_attempts to authenticated;
grant insert (user_id, mock_test_id) on public.exam_attempts to authenticated;
grant update (answers) on public.exam_attempts to authenticated;
create policy own_or_admin_read on public.exam_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy own_start on public.exam_attempts for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.mock_tests m where m.id = mock_test_id and m.is_active));
create policy own_save on public.exam_attempts for update to authenticated
  using (user_id = (select auth.uid()) and status = 'in_progress')
  with check (user_id = (select auth.uid()) and status = 'in_progress');

-- Contact form: anyone can send, only admins can read or update.
grant insert (name, email, message) on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;
create policy anyone_send on public.contact_messages for insert to anon, authenticated with check (true);
create policy admin_read on public.contact_messages for select to authenticated using (public.is_admin());
create policy admin_update on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
