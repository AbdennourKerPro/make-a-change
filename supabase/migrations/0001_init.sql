-- Profiles ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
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

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Meals ------------------------------------------------------------------
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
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
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 120),
  meal_type text check (meal_type in ('breakfast','lunch','dinner','snack')),
  calories int not null check (calories between 0 and 10000),
  protein_g numeric(6,1) check (protein_g >= 0),
  carbs_g numeric(6,1) check (carbs_g >= 0),
  fat_g numeric(6,1) check (fat_g >= 0),
  created_at timestamptz not null default now()
);

-- Workouts ---------------------------------------------------------------
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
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
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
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

create policy "own profile" on public.profiles for all
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own meals" on public.meals for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own templates" on public.meal_templates for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own workouts" on public.workouts for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own weigh_ins" on public.weigh_ins for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Daily summary ----------------------------------------------------------
create view public.daily_summary with (security_invoker = true) as
with m as (
  select user_id, entry_date, sum(calories)::int as kcal_in
  from public.meals group by user_id, entry_date
), w as (
  select user_id, entry_date, sum(calories_burned)::int as kcal_out,
         sum(duration_min)::int as workout_min
  from public.workouts group by user_id, entry_date
)
select coalesce(m.user_id, w.user_id) as user_id,
       coalesce(m.entry_date, w.entry_date) as entry_date,
       coalesce(m.kcal_in, 0) as kcal_in,
       coalesce(w.kcal_out, 0) as kcal_out,
       coalesce(w.workout_min, 0) as workout_min
from m full outer join w
  on m.user_id = w.user_id and m.entry_date = w.entry_date;
