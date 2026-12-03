# MaC — Plan d'implémentation

Référence : `docs/ARCHITECTURE.md`. Exécuter les phases **dans l'ordre**. Chaque phase se termine par ses critères de validation puis un commit.

> **État au 2026-12-03** : Phase 0 faite (commit `b2402ef`). Phase 1 a été faite **pour Supabase** (commit `f5fa4b1`) ; le backend passe à **Neon** (limite de projets Supabase atteinte) → **refaire la Phase 1** selon la version ci-dessous, en commençant par son étape « Nettoyage ».

## Règles pour l'exécutant

- **Pas de design** : HTML sémantique + CSS minimal (layout lisible, mobile-first). Aucune librairie UI, aucune police custom, aucune animation. Toutes les couleurs/espacements via les variables de `src/styles/tokens.css`.
- **UI en français**, unités kg / kcal / min. Code (identifiants, commentaires) en anglais.
- TypeScript `strict`, pas de `any`.
- Ne jamais commiter `.env` ni la chaîne de connexion Postgres (`postgresql://…`).
- Logique métier uniquement dans `src/lib/calc/` (fonctions pures, testées). Les composants ne font pas de calcul.
- Accès aux données uniquement via `src/api/` ; accès à l'auth uniquement via `src/features/auth/`. Les autres composants n'importent jamais `@/lib/neon`.
- Toute date de saisie est une chaîne `YYYY-MM-DD` locale produite par `src/lib/dates.ts`.
- Un commit par phase : `feat(phase-N): <résumé>`.
- Les actions manuelles de l'utilisateur sont décrites dans `docs/SETUP.md` (déjà rédigé — ne le modifier que pour corriger une incohérence avec le code réellement produit).
- **🛑 Points d'arrêt** : aux marqueurs 🛑 ci-dessous, s'arrêter, indiquer à l'utilisateur la section de `SETUP.md` à réaliser, et attendre sa confirmation avant de continuer.

### SDK Neon — à lire avant la Phase 1

Le SDK évolue vite (renommage récent `@neondatabase/neon-js` → `@neon/neon-js`). **Les noms d'API ci-dessous viennent de la doc de décembre 2026 ; vérifie-les dans les `.d.ts` du paquet installé** (`node_modules/@neon/neon-js/`) et adapte si besoin, sans changer le comportement attendu. Références :
- SDK : https://neon.com/docs/reference/javascript-sdk
- Guide React + Auth + Data API : https://neon.com/guides/react-neon-auth-data-api
- Data API / RLS : https://neon.com/docs/data-api/get-started et https://neon.com/docs/data-api/access-control

Points à retenir :
- Requêtes au style supabase-js / PostgREST : `.from('meals').select().eq().order()`, `.insert().select()`, `.update().eq()`, `.delete().eq()`, `.rpc('fn', params)`, réponses `{ data, error }`.
- **N'utiliser ni `.upsert()` ni de vue** : on passe par les fonctions SQL `ensure_profile`, `upsert_weigh_in`, `daily_summary`, `active_dates`.
- **Vérifié sur `@neon/neon-js@0.10.2` (Phase 1)** : le client est configuré avec `throw: false`, donc les méthodes `auth.*` renvoient normalement `{ data, error }` ; certains chemins peuvent aussi lever une exception. Gérer **les deux** (`try/catch` + test de `error`).
- **Vérifié** : le plugin `emailOtp` est chargé à l'exécution mais **absent des types** de `neon.auth` (`neon.auth.emailOtp` et `neon.auth.signIn.emailOtp` ne compilent pas). En Phase 3, créer `features/auth/otpApi.ts` qui caste `neon.auth` vers une interface minimale typée à la main (`emailOtp.sendVerificationOtp`, `signIn.emailOtp`, résultat `{ data, error }`) et n'utiliser que ce wrapper. `neon.auth.useSession()`, `getSession()` et `signOut()` sont, eux, bien typés.
- **Vérifié** : `createClient<Database>({ auth: { url, adapter: BetterAuthReactAdapter() }, dataApi: { url } })` compile ; `from()`, `rpc()` sont typés par `Database`. `isAuthError` s'importe de `@neon/neon-js/auth`.
- Le JWT est ajouté automatiquement aux requêtes de la Data API ; il expire vite (~15 min) et le SDK le rafraîchit seul.

---

## Phase 0 — Scaffold ✅ (fait)

Vite + React + TS, dépendances, alias `@/*`, scripts, arborescence, `tokens.css` / `global.css`. Écarts acceptés : **oxlint** au lieu d'ESLint (gabarit Vite actuel), alias `@/*` via `paths` seul (TypeScript 7 n'a plus `baseUrl`).

---

## Phase 1 — Base de données Neon ✅ (code fait, migration à exécuter par l'utilisateur)

### Nettoyage de l'implémentation Supabase
1. `npm uninstall @supabase/supabase-js` puis `npm i @neon/neon-js` (si introuvable sur npm : `@neondatabase/neon-js`, et adapter les imports).
2. Supprimer `supabase/` (`git rm -r supabase`) et `src/lib/supabase.ts`.

### Migration
Créer `db/migrations/0001_init.sql` avec exactement ce contenu :

```sql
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
```

### Migration 0002 (correctif vérifié en conditions réelles)
`db/migrations/0002_own_user_id.sql` : sur Neon, le rôle `authenticated` n'a pas `USAGE` sur le schéma `auth` (erreur `permission denied for schema auth`, 42501) et le propriétaire du projet ne peut pas l'accorder. La migration crée `public.current_user_id()` (lit `sub` dans `request.jwt.claims`) et remplace partout `auth.user_id()` (valeurs par défaut, policies, `ensure_profile`). **Dans le code et le SQL futurs, utiliser `public.current_user_id()` et jamais `auth.user_id()`.**

### Code
1. `src/types/database.ts` : réécrire le type `Database` au format supabase-js/PostgREST pour ce SQL :
   - `user_id: string` partout, `profiles.id: string`, `Insert` sans `id`/`user_id`/`created_at` obligatoires.
   - `Views: {}` (plus de vue).
   - `Functions` : `ensure_profile` (`Args: Record<string, never>`, `Returns: Profile`), `upsert_weigh_in` (`Args: { p_entry_date: string; p_weight_kg: number; p_note?: string | null }`, `Returns: WeighIn`), `daily_summary` (`Args: { p_from: string; p_to: string }`, `Returns: DailySummary[]`), `active_dates` (`Args: Record<string, never>`, `Returns: string[]`).
   - Alias exportés : `Profile`, `ProfileUpdate`, `Meal`, `MealInsert`, `MealUpdate`, `MealTemplate`, `MealTemplateInsert`, `Workout`, `WorkoutInsert`, `WorkoutUpdate`, `WeighIn`, `DailySummary` (`{ entry_date: string; kcal_in: number; kcal_out: number; workout_min: number }`), `MealType`, `ActivityLevel`, `Sex`.
2. `src/lib/neon.ts` :
   ```ts
   import { createClient } from '@neon/neon-js'
   import { BetterAuthReactAdapter } from '@neon/neon-js/auth/react/adapters'
   import type { Database } from '@/types/database'
   // throw a clear error if VITE_NEON_AUTH_URL or VITE_NEON_DATA_API_URL is missing (see docs/SETUP.md §C)
   export const neon = createClient<Database>({
     auth: { url: authUrl, adapter: BetterAuthReactAdapter() },
     dataApi: { url: dataApiUrl },
   })
   ```
   Si la forme objet + adaptateur n'est pas acceptée par la version installée, suivre la forme documentée dans le guide React et garder le même export `neon`.
3. `src/vite-env.d.ts` : remplacer les variables par `VITE_NEON_AUTH_URL` et `VITE_NEON_DATA_API_URL`. Même chose dans `.env.example`.

**Validation** : `npm run build` et `npm run lint` passent ; plus aucune occurrence de `supabase` dans `src/` (`grep -ri supabase src` vide).

🛑 **Point d'arrêt** : demander à l'utilisateur de réaliser `SETUP.md` §C (projet Neon, Auth, Data API, `.env`) et §D (migration). Reprendre quand `.env` est rempli et la migration exécutée.

---

## Phase 2 — Logique pure (`src/lib`)

1. `src/lib/dates.ts` : `today(): string`, `toISODate(d: Date): string` (locale, **pas** `toISOString`), `parseISODate(s): Date`, `addDaysISO(s, n)`, `formatFr(s, pattern)` (date-fns + locale `fr`), `ageFrom(birthDate, ref?)`.
2. Implémenter les modules de `ARCHITECTURE.md §4` avec ces signatures :
   ```ts
   // energy.ts
   bmr(p: { sex: 'male'|'female'; weightKg: number; heightCm: number; age: number }): number
   tdee(bmr: number, level: ActivityLevel): number
   suggestedTarget(tdee: number, currentKg: number, goalKg: number, sex): number // arrondi à 50
   // met.ts
   export const ACTIVITIES: Record<string, { label: string; met: number }> // clés: walking, running, cycling, swimming, strength, hiit, yoga, football, other
   estimateCalories(activity: string, minutes: number, weightKg: number): number // arrondi entier
   // balance.ts
   dailyBalance(kcalIn: number, kcalOut: number, target: number | null): { net: number; remaining: number | null }
   // trend.ts
   movingAverage(points: { date: string; value: number }[], windowDays = 7): { date: string; value: number; avg: number }[]
   // fenêtre calendaire (jours), pas en nombre de points
   // streak.ts
   currentStreak(activeDates: string[], today: string): number // une série reste valide si aujourd'hui n'a pas encore d'entrée mais hier oui
   bestStreak(activeDates: string[]): number
   // progress.ts
   goalProgress(startKg: number, currentKg: number, goalKg: number): { percent: number; remainingKg: number; direction: 'lose'|'gain'|'maintain' } // percent borné 0..100
   // milestones.ts
   type Milestone = { id: string; label: string; achieved: boolean; achievedOn?: string }
   computeMilestones(input: { activeDates: string[]; weighIns: {date:string; value:number}[]; workoutsCount: number; startKg: number|null; goalKg: number|null; today: string }): Milestone[]
   ```
3. `src/lib/motivation.ts` : `dailyMessage(ctx)` renvoie une phrase courte en français selon le contexte (série en cours, objectif kcal respecté hier, nouveau jalon, aucune saisie aujourd'hui). Liste de ~15 messages, choix déterministe par date.
4. Tests Vitest pour chaque module (`*.test.ts` à côté du fichier) : cas nominaux + limites (liste vide, un seul point, trous dans les dates, objectif déjà atteint, changement de mois).

**Validation** : `npm run test` vert, ≥ 1 test par fonction exportée.

---

## Phase 3 — Auth et structure de l'app

1. `src/main.tsx` : `QueryClientProvider` (staleTime 30 s, `retry: 1`), `BrowserRouter`, `AuthProvider`.
2. `features/auth/AuthProvider.tsx` : contexte `{ session, user, loading }` alimenté par `neon.auth.useSession()` (adaptateur React ; `isPending` → `loading`). Hook `useAuth()`. Fonction `signOut()` : `await neon.auth.signOut()` puis `queryClient.clear()`.
3. `features/auth/LoginPage.tsx` (connexion **par code uniquement**, pas de lien magique) :
   - Étape 1 : champ e-mail → `neon.auth.emailOtp.sendVerificationOtp({ email, type: 'sign-in' })` → afficher « Code envoyé à <email> ».
   - Étape 2 : champ code (6 chiffres, `inputMode="numeric"`, `autoComplete="one-time-code"`) → `neon.auth.signIn.emailOtp({ email, otp })` → redirection vers `/`.
   - Boutons « Renvoyer le code » et « Changer d'e-mail ». Erreurs en français (code invalide/expiré, trop de tentatives) via `try/catch` + `isAuthError`.
4. `api/profile.ts` : `useProfile()` = `neon.rpc('ensure_profile')` (crée le profil au premier passage, remplace le trigger Supabase) ; `useUpdateProfile()` = `.from('profiles').update(...).eq('id', user.id)`.
5. `features/auth/RequireAuth.tsx` : pas de session → `/login` ; profil incomplet (`height_cm`, `sex`, `birth_date`, `goal_weight_kg` ou `daily_calorie_target` null) → `/onboarding`. Pendant le chargement, afficher « Chargement… » (la base Neon peut mettre un instant à se réveiller).
6. `components/Layout.tsx` (header avec titre « MaC » + `<Outlet/>` + `BottomNav`) et `components/BottomNav.tsx` (Aujourd'hui · Journal · + · Progression · Réglages ; « + » ouvre un menu Repas / Séance / Poids).
7. `App.tsx` : toutes les routes de `ARCHITECTURE.md §5`, pages non encore faites = placeholder `<h1>`.
8. Composants génériques : `Field` (label + input + erreur), `EmptyState`, `ConfirmDialog` (`<dialog>` natif), `NumberInput`.

**Validation** : connexion par code fonctionne en local ; recharger la page conserve la session ; déconnexion ramène à `/login` ; un nouvel utilisateur est redirigé vers `/onboarding` et une ligne `profiles` est créée.

🛑 **Point d'arrêt** : demander à l'utilisateur de tester la connexion (`SETUP.md` §E).

---

## Phase 4 — Onboarding & réglages du profil

1. `features/onboarding/OnboardingPage.tsx` : formulaire (zod) prénom, sexe, date de naissance, taille, niveau d'activité, poids actuel, poids objectif.
2. Afficher en direct BMR, TDEE et cible suggérée (`lib/calc/energy`) ; la cible est pré-remplie et modifiable.
3. À la soumission : update `profiles` (avec `start_weight_kg` = poids actuel) **et** `rpc('upsert_weigh_in', { p_entry_date: today(), p_weight_kg })`. Redirection vers `/`.
4. `features/settings/SettingsPage.tsx` : même formulaire réutilisé (composant `ProfileForm` partagé) + bouton déconnexion. (Favoris et export ajoutés en phases 5 et 9.)

**Validation** : après onboarding, le profil et la première pesée existent en base ; recharger `/` ne renvoie plus à l'onboarding.

---

## Phase 5 — Repas & favoris

1. `api/meals.ts` : `useMealsByDate(date)`, `useMeal(id)`, `useCreateMeal`, `useUpdateMeal`, `useDeleteMeal`. Les mutations invalident `['meals', date]` et `['summary']`.
2. `api/mealTemplates.ts` : `useMealTemplates`, `useCreateTemplate`, `useDeleteTemplate`.
3. Schéma zod partagé `features/meals/mealSchema.ts`.
4. `features/meals/MealFormPage.tsx` (routes `/meals/new?date=&type=` et `/meals/:id`) : date (défaut `today()`), type (défaut selon l'heure : <11h petit-déj, <15h déjeuner, <18h collation, sinon dîner), nom, kcal, macros repliables, notes. Liste des favoris en haut : un clic pré-remplit. Case « Enregistrer comme favori ». Bouton supprimer en édition (avec `ConfirmDialog`).
5. Section « Favoris » dans Réglages : liste + suppression.

**Validation** : créer / modifier / supprimer un repas ; un favori pré-remplit le formulaire.

🛑 **Point d'arrêt** : demander à l'utilisateur le test d'isolation RLS (`SETUP.md` §F).

---

## Phase 6 — Séances de sport

1. `api/workouts.ts` : mêmes hooks que les repas.
2. `features/workouts/WorkoutFormPage.tsx` : date, activité (select depuis `ACTIVITIES`), durée, kcal dépensées, notes.
3. Les kcal sont recalculées via `estimateCalories` (avec le dernier poids connu) tant que l'utilisateur ne les a pas modifiées manuellement ; afficher « estimation » à côté. Si aucun poids connu : champ vide, saisie manuelle.

**Validation** : 30 min de course à 80 kg → 392 kcal proposées ; une valeur saisie à la main n'est plus écrasée.

---

## Phase 7 — Poids

1. `api/weighIns.ts` : `useWeighIns(range?)`, `useLatestWeighIn()`, `useUpsertWeighIn` (= `rpc('upsert_weigh_in', …)`), `useDeleteWeighIn`.
2. `features/weight/WeightPage.tsx` : formulaire (date défaut aujourd'hui, poids, note) ; message « remplacera la pesée du jour » si elle existe ; historique inverse chronologique avec variation vs pesée précédente ; mini-courbe 30 j (poids brut en points + moyenne mobile en ligne, Recharts).

**Validation** : deux saisies le même jour → une seule ligne en base ; la courbe affiche bien la tendance.

---

## Phase 8 — Aujourd'hui & Journal

1. `api/summary.ts` : `useDailySummary(from, to)` = `rpc('daily_summary', { p_from, p_to })` ; `useActiveDates()` = `rpc('active_dates')` (pour les séries). Clés de requête sous `['summary', …]`.
2. `features/today/TodayPage.tsx` :
   - Bloc énergie : mangées / dépensées / restantes (`dailyBalance`) + barre de progression simple (`<progress>`).
   - Poids du jour (ou bouton « Me peser ») + écart à l'objectif (`goalProgress`).
   - Série en cours et meilleure série.
   - `dailyMessage`.
   - Raccourcis : + Repas, + Séance, + Poids ; liste compacte des saisies du jour.
3. `features/journal/JournalPage.tsx` (`/journal/:date?`) : flèches jour −1 / +1 (pas après aujourd'hui), sélecteur de date ; repas groupés par type avec sous-totaux, séances, pesée ; chaque ligne cliquable vers son formulaire ; état vide avec liens d'ajout.

**Validation** : les totaux de l'écran Aujourd'hui correspondent à la somme des saisies ; ajouter un repas met à jour l'écran sans recharger.

---

## Phase 9 — Progression, jalons, export

1. `features/progress/ProgressPage.tsx` :
   - Sélecteur de période 30 / 90 / 365 j.
   - Courbe de poids : points bruts + moyenne mobile 7 j + ligne horizontale d'objectif.
   - Barres kcal entrées vs sorties par jour + ligne de cible.
   - Résumé hebdo (semaine en cours vs précédente) : moyenne kcal/j, nb séances, minutes de sport, variation de la tendance de poids.
   - Barre de progression vers l'objectif (`goalProgress`).
   - Grille de jalons (`computeMilestones`) : atteints avec date, non atteints grisés.
2. Export CSV dans Réglages : un fichier par table (meals, workouts, weigh_ins), généré côté client (`Blob` + lien de téléchargement).

**Validation** : graphiques corrects sur données de test ; les CSV s'ouvrent dans un tableur avec accents corrects (préfixer d'un BOM UTF-8).

---

## Phase 10 — PWA & déploiement

🛑 **Avant de commencer** : vérifier avec l'utilisateur que `SETUP.md` §B (DNS) et §G (Pages + variables) sont faits.

1. `vite-plugin-pwa` : `registerType: 'autoUpdate'`, manifest `{ name: 'Make a Change', short_name: 'MaC', lang: 'fr', start_url: '/', display: 'standalone', theme_color, background_color }`, icônes placeholder 192/512 dans `public/icons/`. Ne mettre en cache **aucune** requête vers `*.neon.tech` (auth et Data API).
2. `public/CNAME` contenant `mac.abdennour.tech`.
3. `.github/workflows/deploy.yml` :
   - déclencheurs : `push` sur `main` + `workflow_dispatch`
   - permissions : `contents: read`, `pages: write`, `id-token: write`
   - job build : `actions/checkout`, `actions/setup-node` (Node 22, cache npm), `npm ci`, `npm run test`, `npm run build` avec `env: VITE_NEON_AUTH_URL: ${{ vars.VITE_NEON_AUTH_URL }}` et `VITE_NEON_DATA_API_URL: ${{ vars.VITE_NEON_DATA_API_URL }}`, `actions/upload-pages-artifact` (`path: dist`)
   - job deploy : `actions/deploy-pages`, environment `github-pages`
4. `README.md` : présentation en 3 lignes, lancement local, liens vers `docs/`.

🛑 **Point d'arrêt** : après le push sur `main`, demander à l'utilisateur de réaliser `SETUP.md` §H (domaine, HTTPS, Neon en production, recette).

**Validation** : le workflow passe ; https://mac.abdennour.tech charge l'app ; un lien profond (`/journal/2026-12-01`) rechargé directement fonctionne ; connexion par code en production OK ; l'app est installable sur mobile.

---

## Checklist de recette finale

- [ ] Nouveau compte → onboarding → Aujourd'hui sans erreur console
- [ ] CRUD complet repas, favoris, séances, pesées
- [ ] Isolation des données entre deux comptes (RLS)
- [ ] Changement de jour à minuit local : la saisie tombe sur la bonne date
- [ ] Série, jalons et tendance cohérents avec les données saisies
- [ ] Première ouverture après une longue pause : l'app affiche « Chargement… » puis les données (réveil de Neon), sans erreur
- [ ] `npm run lint`, `npm run test`, `npm run build` verts
- [ ] Utilisable sur écran 360 px de large sans défilement horizontal
