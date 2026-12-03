# MaC — Plan d'implémentation

Référence : `docs/ARCHITECTURE.md`. Exécuter les phases **dans l'ordre**. Chaque phase se termine par ses critères de validation puis un commit.

## Règles pour l'exécutant

- **Pas de design** : HTML sémantique + CSS minimal (layout lisible, mobile-first). Aucune librairie UI, aucune police custom, aucune animation. Toutes les couleurs/espacements via les variables de `src/styles/tokens.css`.
- **UI en français**, unités kg / kcal / min. Code (identifiants, commentaires) en anglais.
- TypeScript `strict`, pas de `any`.
- Ne jamais commiter `.env` ni de clé `service_role`.
- Logique métier uniquement dans `src/lib/calc/` (fonctions pures, testées). Les composants ne font pas de calcul.
- Accès Supabase uniquement via `src/api/`. Les composants n'importent jamais `supabase` directement.
- Toute date de saisie est une chaîne `YYYY-MM-DD` locale produite par `src/lib/dates.ts`.
- Un commit par phase : `feat(phase-N): <résumé>`.
- Les actions manuelles de l'utilisateur sont décrites dans `docs/SETUP.md` (déjà rédigé — ne le modifier que pour corriger une incohérence avec le code réellement produit).
- **🛑 Points d'arrêt** : aux marqueurs 🛑 ci-dessous, s'arrêter, indiquer à l'utilisateur la section de `SETUP.md` à réaliser, et attendre sa confirmation avant de continuer.

---

## Phase 0 — Scaffold

1. `npm create vite@latest . -- --template react-ts` (dans le repo existant).
2. Dépendances :
   - `npm i @supabase/supabase-js @tanstack/react-query react-router react-hook-form @hookform/resolvers zod date-fns recharts`
   - `npm i -D vitest vite-plugin-pwa prettier eslint-config-prettier`
3. `tsconfig` : `strict: true`, alias `@/*` → `src/*` (dans tsconfig **et** `vite.config.ts`).
4. Scripts `package.json` : `dev`, `build` (`tsc -b && vite build && cp dist/index.html dist/404.html` — utiliser `node -e` pour rester multiplateforme), `preview`, `test` (`vitest run`), `lint`, `format`.
5. Créer l'arborescence de `ARCHITECTURE.md §6` (dossiers vides avec `.gitkeep` si nécessaire). Supprimer le contenu de démo Vite.
6. `.env.example` : `VITE_SUPABASE_URL=` et `VITE_SUPABASE_ANON_KEY=`. `.gitignore` : ajouter `.env`, `.env.local`, `.gemini/`.
7. `src/styles/tokens.css` : variables `--color-bg`, `--color-fg`, `--color-muted`, `--color-accent`, `--color-danger`, `--space-1..6`, `--radius`, `--font-sans` (system-ui). `global.css` : reset léger, `body { max-width: 640px; margin: 0 auto; }`.

**Validation** : `npm run dev` affiche une page vide, `npm run build`, `npm run lint` et `npm run test` passent.

---

## Phase 1 — Base de données Supabase

Créer `supabase/migrations/0001_init.sql` avec exactement ce contenu :

```sql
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
```

Puis :
1. `src/types/database.ts` : si la CLI Supabase est disponible et liée, `npx supabase gen types typescript --project-id <id> > src/types/database.ts` ; sinon écrire à la main le type `Database` au format supabase-js correspondant exactement au SQL ci-dessus (Row / Insert / Update pour chaque table, Row pour la vue).
2. Exporter des alias : `Profile`, `Meal`, `MealInsert`, `MealTemplate`, `Workout`, `WorkoutInsert`, `WeighIn`, `DailySummary`, `MealType`, `ActivityLevel`.
3. `src/lib/supabase.ts` : `createClient<Database>(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)` ; lever une erreur explicite si une variable manque. Déclarer les variables dans `src/vite-env.d.ts`.
**Validation** : `npm run build` passe.

🛑 **Point d'arrêt** : demander à l'utilisateur de réaliser `SETUP.md` §C (si pas déjà fait), §D (migration) et §E (configuration Auth). Reprendre quand `.env` est rempli et la migration exécutée.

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

1. `src/main.tsx` : `QueryClientProvider` (staleTime 30 s), `BrowserRouter`, `AuthProvider`.
2. `features/auth/AuthProvider.tsx` : contexte `{ session, user, loading }` via `supabase.auth.getSession()` + `onAuthStateChange`. Hook `useAuth()`.
3. `features/auth/LoginPage.tsx` : champ e-mail → `signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })`. Ensuite afficher « Vérifiez vos e-mails » + champ code à 6 chiffres → `verifyOtp({ email, token, type: 'email' })` (utile quand la PWA est installée et que le lien s'ouvre ailleurs).
4. `api/profile.ts` : `useProfile()`, `useUpdateProfile()`.
5. `features/auth/RequireAuth.tsx` : pas de session → `/login` ; profil incomplet (`height_cm`, `sex`, `birth_date`, `goal_weight_kg` ou `daily_calorie_target` null) → `/onboarding`.
6. `components/Layout.tsx` (header avec titre « MaC » + `<Outlet/>` + `BottomNav`) et `components/BottomNav.tsx` (Aujourd'hui · Journal · + · Progression · Réglages ; « + » ouvre un menu Repas / Séance / Poids).
7. `App.tsx` : toutes les routes de `ARCHITECTURE.md §5`, pages non encore faites = placeholder `<h1>`.
8. Composants génériques : `Field` (label + input + erreur), `EmptyState`, `ConfirmDialog` (`<dialog>` natif), `NumberInput`.

**Validation** : connexion par lien et par code fonctionne en local ; déconnexion ramène à `/login` ; un nouvel utilisateur est redirigé vers `/onboarding`.

🛑 **Point d'arrêt** : demander à l'utilisateur de tester la connexion (`SETUP.md` §E4).

---

## Phase 4 — Onboarding & réglages du profil

1. `features/onboarding/OnboardingPage.tsx` : formulaire (zod) prénom, sexe, date de naissance, taille, niveau d'activité, poids actuel, poids objectif.
2. Afficher en direct BMR, TDEE et cible suggérée (`lib/calc/energy`) ; la cible est pré-remplie et modifiable.
3. À la soumission : update `profiles` (avec `start_weight_kg` = poids actuel) **et** upsert d'une pesée du jour. Redirection vers `/`.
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

1. `api/weighIns.ts` : `useWeighIns(range?)`, `useLatestWeighIn()`, `useUpsertWeighIn` (`upsert` sur `user_id,entry_date`), `useDeleteWeighIn`.
2. `features/weight/WeightPage.tsx` : formulaire (date défaut aujourd'hui, poids, note) ; message « remplacera la pesée du jour » si elle existe ; historique inverse chronologique avec variation vs pesée précédente ; mini-courbe 30 j (poids brut en points + moyenne mobile en ligne, Recharts).

**Validation** : deux saisies le même jour → une seule ligne en base ; la courbe affiche bien la tendance.

---

## Phase 8 — Aujourd'hui & Journal

1. `api/summary.ts` : `useDailySummary(from, to)` sur la vue `daily_summary` ; `useActiveDates()` = union des dates de `daily_summary` et `weigh_ins` (pour les séries).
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

1. `vite-plugin-pwa` : `registerType: 'autoUpdate'`, manifest `{ name: 'Make a Change', short_name: 'MaC', lang: 'fr', start_url: '/', display: 'standalone', theme_color, background_color }`, icônes placeholder 192/512 dans `public/icons/`. Ne pas mettre en cache les requêtes Supabase.
2. `public/CNAME` contenant `mac.abdennour.tech`.
3. `.github/workflows/deploy.yml` :
   - déclencheurs : `push` sur `main` + `workflow_dispatch`
   - permissions : `contents: read`, `pages: write`, `id-token: write`
   - job build : `actions/checkout`, `actions/setup-node` (Node 22, cache npm), `npm ci`, `npm run test`, `npm run build` avec `env: VITE_SUPABASE_URL: ${{ vars.VITE_SUPABASE_URL }}` et `VITE_SUPABASE_ANON_KEY: ${{ vars.VITE_SUPABASE_ANON_KEY }}`, `actions/upload-pages-artifact` (`path: dist`)
   - job deploy : `actions/deploy-pages`, environment `github-pages`
4. `README.md` : présentation en 3 lignes, lancement local, liens vers `docs/`.

🛑 **Point d'arrêt** : après le push sur `main`, demander à l'utilisateur de réaliser `SETUP.md` §H (domaine, HTTPS, recette prod).

**Validation** : le workflow passe ; https://mac.abdennour.tech charge l'app ; un lien profond (`/journal/2026-12-01`) rechargé directement fonctionne ; connexion par lien magique en production OK ; l'app est installable sur mobile.

---

## Checklist de recette finale

- [ ] Nouveau compte → onboarding → Aujourd'hui sans erreur console
- [ ] CRUD complet repas, favoris, séances, pesées
- [ ] Isolation des données entre deux comptes (RLS)
- [ ] Changement de jour à minuit local : la saisie tombe sur la bonne date
- [ ] Série, jalons et tendance cohérents avec les données saisies
- [ ] `npm run lint`, `npm run test`, `npm run build` verts
- [ ] Utilisable sur écran 360 px de large sans défilement horizontal
