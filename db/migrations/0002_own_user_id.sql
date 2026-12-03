-- The `authenticated` role cannot use the Neon-managed `auth` schema here
-- ("permission denied for schema auth"), and the project owner cannot grant that right.
-- We read the user id from the request JWT ourselves instead of calling auth.user_id().
-- PostgREST exposes the verified JWT claims in the `request.jwt.claims` setting.

create function public.current_user_id() returns text
language sql stable set search_path = '' as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub',
    nullif(current_setting('request.jwt.claim.sub', true), '')
  )
$$;

grant execute on function public.current_user_id() to authenticated;

-- Column defaults ----------------------------------------------------------
alter table public.profiles alter column id set default (public.current_user_id());
alter table public.meals alter column user_id set default (public.current_user_id());
alter table public.meal_templates alter column user_id set default (public.current_user_id());
alter table public.workouts alter column user_id set default (public.current_user_id());
alter table public.weigh_ins alter column user_id set default (public.current_user_id());

-- RLS policies -------------------------------------------------------------
alter policy "own profile" on public.profiles
  using (id = (select public.current_user_id()))
  with check (id = (select public.current_user_id()));
alter policy "own meals" on public.meals
  using (user_id = (select public.current_user_id()))
  with check (user_id = (select public.current_user_id()));
alter policy "own templates" on public.meal_templates
  using (user_id = (select public.current_user_id()))
  with check (user_id = (select public.current_user_id()));
alter policy "own workouts" on public.workouts
  using (user_id = (select public.current_user_id()))
  with check (user_id = (select public.current_user_id()));
alter policy "own weigh_ins" on public.weigh_ins
  using (user_id = (select public.current_user_id()))
  with check (user_id = (select public.current_user_id()));

-- RPC function that referenced auth.user_id() ------------------------------
create or replace function public.ensure_profile() returns public.profiles
language sql security invoker set search_path = '' as $$
  insert into public.profiles (id) values (public.current_user_id()) on conflict (id) do nothing;
  select * from public.profiles where id = public.current_user_id();
$$;
