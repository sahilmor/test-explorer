-- Google sign-in: Google sends the name as full_name or name, and the photo as avatar_url or picture.
-- Phone, stream, state and city stay empty; /auth/callback sends these users to /complete-profile.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, stream, state, city, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'stream',
    new.raw_user_meta_data ->> 'state',
    new.raw_user_meta_data ->> 'city',
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );
  return new;
end $$;

-- create or replace keeps the earlier grants, but restate them so this file stands alone
revoke execute on function public.handle_new_user() from public, anon, authenticated;
