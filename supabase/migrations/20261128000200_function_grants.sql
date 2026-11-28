-- Trigger functions are not API endpoints. Triggers still fire; Postgres does not check EXECUTE when they do.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_attempt_defaults() from public, anon, authenticated;

-- is_admin() is used inside policies for signed-in users only.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
