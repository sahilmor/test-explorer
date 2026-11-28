-- Fixed question order inside a mock (subject by subject), used by the test and review screens
alter table public.mock_test_questions add column position int;

-- Students may read question bank names so the test screen can show subjects.
-- Questions themselves stay limited by their own policy.
create policy student_read on public.question_banks for select to authenticated using (true);
