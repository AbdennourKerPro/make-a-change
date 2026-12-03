-- Prerequisite: Neon Auth + Data API enabled on the branch
-- (provides the `authenticated` role and auth.user_id()).

-- Profiles ---------------------------------------------------------------
create table public.profiles (
  id text primary key default (auth.user_id()),
  display_name text,
  sex text check (sex in ('male','female')),
  birth_date date,
  height_cm numeric(4,1) check (height_cm between 100 and 250),
  activity_level text not null default 'sedentary'
    check (activity_level in ('sedentary','light','moderate','active','very_active')),
  start_weight_kg numeric(5,2) check (start_weight_kg between 20 and 400),
  goal_weight_kg numeric(5,2) check (goal_weight_kg between 20 and 400),
  daily_calorie_target int check (daily_calorie_target between 800 and 6000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Meals ------------------------------------------------------------------
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.user_id()),
  entry_date date not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  name text not null check (length(name) between 1 and 120),
  calories int not null check (calories between 0 and 10000),
  protein_g numeric(6,1) check (protein_g >= 0),
  carbs_g numeric(6,1) check (carbs_g >= 0),
  fat_g numeric(6,1) check (fat_g >= 0),
  notes text,
  created_at timestamptz not null default now()
);
create index meals_user_date on public.meals (user_id, entry_date);

create table public.meal_templates (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.user_id()),
  name text not null check (length(name) between 1 and 120),
  meal_type text check (meal_type in ('breakfast','lunch','dinner','snack')),
  calories int not null check (calories between 0 and 10000),
  protein_g numeric(6,1) check (protein_g >= 0),
  carbs_g numeric(6,1) check (carbs_g >= 0),
  fat_g numeric(6,1) check (fat_g >= 0),
  created_at timestamptz not null default now()
);
create index meal_templates_user on public.meal_templates (user_id);

-- Workouts ---------------------------------------------------------------
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.user_id()),
  entry_date date not null,
  activity text not null,
  duration_min int not null check (duration_min between 1 and 1440),
  calories_burned int not null check (calories_burned between 0 and 10000),
  notes text,
  created_at timestamptz not null default now()
);
create index workouts_user_date on public.workouts (user_id, entry_date);

-- Weigh-ins --------------------------------------------------------------
create table public.weigh_ins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.user_id()),
  entry_date date not null,
  weight_kg numeric(5,2) not null check (weight_kg between 20 and 400),
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

-- RLS --------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.meals enable row level security;
alter table public.meal_templates enable row level security;
alter table public.workouts enable row level security;
alter table public.weigh_ins enable row level security;

create policy "own profile" on public.profiles for all to authenticated
  using (id = (select auth.user_id())) with check (id = (select auth.user_id()));
create policy "own meals" on public.meals for all to authenticated
  using (user_id = (select auth.user_id())) with check (user_id = (select auth.user_id()));
create policy "own templates" on public.meal_templates for all to authenticated
  using (user_id = (select auth.user_id())) with check (user_id = (select auth.user_id()));
create policy "own workouts" on public.workouts for all to authenticated
  using (user_id = (select auth.user_id())) with check (user_id = (select auth.user_id()));
create policy "own weigh_ins" on public.weigh_ins for all to authenticated
  using (user_id = (select auth.user_id())) with check (user_id = (select auth.user_id()));

-- RPC functions (security invoker => RLS applies) ------------------------
create function public.ensure_profile() returns public.profiles
language sql security invoker set search_path = '' as $$
  insert into public.profiles (id) values (auth.user_id()) on conflict (id) do nothing;
  select * from public.profiles where id = auth.user_id();
$$;

create function public.upsert_weigh_in(p_entry_date date, p_weight_kg numeric, p_note text default null)
returns public.weigh_ins
language sql security invoker set search_path = '' as $$
  insert into public.weigh_ins (entry_date, weight_kg, note)
  values (p_entry_date, p_weight_kg, p_note)
  on conflict (user_id, entry_date)
  do update set weight_kg = excluded.weight_kg, note = excluded.note
  returning *;
$$;

create function public.daily_summary(p_from date, p_to date)
returns table (entry_date date, kcal_in int, kcal_out int, workout_min int)
language sql stable security invoker set search_path = '' as $$
  with m as (
    select entry_date, sum(calories)::int as kcal_in
    from public.meals where entry_date between p_from and p_to
    group by entry_date
  ), w as (
    select entry_date, sum(calories_burned)::int as kcal_out,
           sum(duration_min)::int as workout_min
    from public.workouts where entry_date between p_from and p_to
    group by entry_date
  )
  select coalesce(m.entry_date, w.entry_date),
         coalesce(m.kcal_in, 0), coalesce(w.kcal_out, 0), coalesce(w.workout_min, 0)
  from m full outer join w on m.entry_date = w.entry_date
  order by 1;
$$;

create function public.active_dates() returns setof date
language sql stable security invoker set search_path = '' as $$
  select entry_date from public.meals
  union select entry_date from public.workouts
  union select entry_date from public.weigh_ins
  order by 1;
$$;

-- Grants -----------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

revoke execute on function public.ensure_profile() from public;
revoke execute on function public.upsert_weigh_in(date, numeric, text) from public;
revoke execute on function public.daily_summary(date, date) from public;
revoke execute on function public.active_dates() from public;
grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.upsert_weigh_in(date, numeric, text) to authenticated;
grant execute on function public.daily_summary(date, date) to authenticated;
grant execute on function public.active_dates() to authenticated;
