-- Students can save answers only while the test is running (30 seconds grace, see lib/timing.ts)
drop policy own_save on public.exam_attempts;
create policy own_save on public.exam_attempts for update to authenticated
  using (user_id = (select auth.uid()) and status = 'in_progress'
    and now() <= started_at + make_interval(mins => duration_minutes, secs => 30))
  with check (user_id = (select auth.uid()) and status = 'in_progress');
