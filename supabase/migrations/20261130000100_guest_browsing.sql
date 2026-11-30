-- Logged-out visitors can browse exams and see which mocks exist (titles, timing, question counts).
-- Question text, options and answers stay limited to signed-in users, guests included (anonymous sign-in).
grant select on public.mock_tests, public.mock_test_questions to anon;
create policy guest_read on public.mock_tests for select to anon using (is_active and owner_id is null);
create policy guest_read on public.mock_test_questions for select to anon
  using (exists (select 1 from public.mock_tests m where m.id = mock_test_id and m.is_active and m.owner_id is null));
