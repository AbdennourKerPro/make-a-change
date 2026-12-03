# Make a Change (MaC) — Architecture

Carnet de suivi personnel : repas & calories, séances de sport & calories dépensées, poids, avec une couche de motivation (séries, objectifs, jalons, tendances).

- **URL** : https://mac.abdennour.tech
- **Hébergement front** : GitHub Pages (site statique)
- **Backend** : Neon — Postgres + **Managed Better Auth** (ex-« Neon Auth ») + **Data API** (API REST compatible PostgREST, sécurisée par RLS)
- **Design** : hors périmètre pour l'instant — l'UI est fonctionnelle et neutre, pensée pour être habillée plus tard sans refonte.

---

## 1. Vue d'ensemble

```
┌──────────────────────────────┐   1. code OTP par e-mail → JWT     ┌──────────────────────────────┐
│  SPA React (GitHub Pages)    │ ─────────────────────────────────▶ │  Neon                        │
│  mac.abdennour.tech          │                                    │  ├─ Managed Better Auth      │
│  ├─ UI (pages / features)    │   2. requêtes REST + JWT           │  ├─ Data API (PostgREST)    │
│  ├─ TanStack Query (cache)   │ ─────────────────────────────────▶ │  └─ Postgres + RLS          │
│  └─ lib/calc (logique pure)  │                                    │     auth.user_id() = sub JWT │
└──────────────────────────────┘                                    └──────────────────────────────┘
        ▲
        │ build + deploy (GitHub Actions → Pages)
   repo GitHub
```

**Principe clé** : pas de serveur applicatif. Le navigateur s'authentifie auprès de Neon Auth, reçoit un JWT, et interroge la Data API. Postgres prend le rôle `authenticated` et applique les **politiques RLS** : chaque ligne appartient à `auth.user_id()`, l'identifiant contenu dans le JWT. Toute la logique « motivation » (séries, tendance, jalons, BMR) est calculée côté client dans des fonctions pures et testées.

### Pourquoi Neon (et plus Supabase)
Le plan gratuit Supabase est limité à 2 projets actifs, et cette limite est atteinte. Neon fournit maintenant les mêmes briques pour un site statique :

| Besoin | Neon (Free) |
|---|---|
| Auth intégrée | ✅ Managed Better Auth (code OTP par e-mail, Google…), 60 000 MAU |
| Accès direct depuis le navigateur | ✅ Data API compatible PostgREST + RLS |
| Projets gratuits | ✅ jusqu'à 100 |
| Stockage | 1 Go par projet (largement suffisant) |

**Différences avec Supabase à connaître** :
- **Pas de lien magique** : connexion uniquement par **code à 6 chiffres** reçu par e-mail. C'est aussi plus simple sur mobile et dans la PWA installée.
- **Pas de trigger à l'inscription** : le profil est créé par l'app au premier chargement (fonction `ensure_profile()`).
- **Mise en veille** : la base s'arrête après 5 min d'inactivité ; la première requête suivante prend un peu plus de temps (démarrage à froid). Aucune donnée n'est perdue, et il n'y a pas de mise en pause sur plusieurs jours comme chez Supabase.
- Les identifiants utilisateur sont stockés en `text` (ce que renvoie `auth.user_id()`).

---

## 2. Stack technique

| Couche | Choix | Rôle |
|---|---|---|
| Build | Vite + TypeScript (strict) | Dev server, build statique |
| UI | React 19 | Composants |
| Routing | React Router (`react-router`) | Routes SPA, garde d'auth |
| Backend | `@neon/neon-js` (auth + Data API) | Client unique : `client.auth.*` et `client.from()/rpc()` |
| Cache données | TanStack Query v5 | Requêtes, cache, invalidation |
| Formulaires | react-hook-form + zod | Saisie + validation (schémas partagés) |
| Graphiques | Recharts | Courbe de poids, bilan calorique |
| Dates | date-fns (locale `fr`) | Formatage, calculs de jours |
| PWA | vite-plugin-pwa | Installable sur mobile (écran d'accueil) |
| Tests | Vitest | Fonctions pures de `lib/calc` |
| Qualité | oxlint + Prettier | Cohérence du code |
| Styles | CSS natif + variables (`tokens.css`) | Volontairement minimal, prêt pour le design |

---

## 3. Modèle de données

Toutes les tables applicatives ont `user_id text not null default auth.user_id()` + RLS. Les dates de saisie sont des `date` **locales** (le jour choisi par l'utilisateur), pas des timestamps — cela évite les décalages de fuseau horaire.

```
neon_auth.user (géré par Neon Auth)
   │ 1          (lien logique via auth.user_id(), pas de clé étrangère)
   ├──1 profiles          profil, objectifs, cible calorique
   ├──n meals             repas (date, type, nom, kcal, macros optionnelles)
   ├──n meal_templates    repas favoris pour saisie rapide
   ├──n workouts          séances (date, activité, durée, kcal dépensées)
   └──n weigh_ins         pesées (1 par jour max)

Fonctions appelées via rpc() (security invoker → RLS appliqué) :
   ensure_profile()                     crée le profil s'il n'existe pas, le renvoie
   upsert_weigh_in(date, kg, note)      crée ou remplace la pesée du jour
   daily_summary(from, to)              par jour : kcal_in, kcal_out, minutes de sport
   active_dates()                       jours ayant au moins une saisie (séries)
```

Les agrégats passent par des **fonctions** plutôt que par une vue, et l'upsert par une fonction SQL plutôt que par la méthode `upsert` du client : c'est le chemin documenté et fiable de la Data API Neon.

### Tables
**profiles** — `id` (= `auth.user_id()`), `display_name`, `sex` (`male|female`), `birth_date`, `height_cm`, `activity_level` (`sedentary|light|moderate|active|very_active`), `start_weight_kg`, `goal_weight_kg`, `daily_calorie_target`, `created_at`, `updated_at`.

**meals** — `id`, `user_id`, `entry_date`, `meal_type` (`breakfast|lunch|dinner|snack`), `name`, `calories`, `protein_g?`, `carbs_g?`, `fat_g?`, `notes?`, `created_at`.

**meal_templates** — `id`, `user_id`, `name`, `meal_type?`, `calories`, `protein_g?`, `carbs_g?`, `fat_g?`, `created_at`.

**workouts** — `id`, `user_id`, `entry_date`, `activity` (clé de la table MET ou `other`), `duration_min`, `calories_burned`, `notes?`, `created_at`.

**weigh_ins** — `id`, `user_id`, `entry_date`, `weight_kg`, `note?`, `created_at`. Contrainte `unique(user_id, entry_date)`.

Le SQL exact est dans `docs/IMPLEMENTATION_PLAN.md` (Phase 1).

---

## 4. Logique métier (côté client, `src/lib/calc/`)

Fonctions pures, sans dépendance à React ni au backend, couvertes par Vitest.

| Module | Fonction | Détail |
|---|---|---|
| `energy.ts` | `bmr()` | Mifflin-St Jeor : `10·kg + 6.25·cm − 5·âge + (5 \| −161)` |
| | `tdee()` | BMR × facteur d'activité (1.2 / 1.375 / 1.55 / 1.725 / 1.9) |
| | `suggestedTarget()` | perte : TDEE − 500 ; prise : TDEE + 300 ; maintien : TDEE. Plancher 1200 (F) / 1500 (H) |
| `met.ts` | `estimateCalories(activity, minutes, kg)` | `MET × kg × heures`, table MET fixe (marche 3.5, course 9.8, vélo 7.5, natation 7, muscu 5, HIIT 8, yoga 2.5, foot 7, autre 5) |
| `balance.ts` | `dailyBalance()` | `in − out`, reste = cible − in + out |
| `trend.ts` | `movingAverage(weighIns, 7)` | Moyenne mobile 7 jours du poids (lisse les fluctuations — essentiel pour la motivation) |
| `streak.ts` | `currentStreak()`, `bestStreak()` | Jours consécutifs avec ≥ 1 saisie (repas, séance ou pesée) |
| `progress.ts` | `goalProgress()` | % parcouru entre poids de départ et objectif, kg restants |
| `milestones.ts` | `computeMilestones()` | Jalons dérivés des données : 1ʳᵉ saisie, séries 3/7/30 j, −1/−5/−10 kg, objectif atteint, 10/50 séances |

Les jalons sont **calculés**, pas stockés : aucune table à synchroniser, pas d'incohérence possible.

---

## 5. Écrans et navigation

| Route | Écran | Contenu |
|---|---|---|
| `/login` | Connexion | E-mail → code à 6 chiffres reçu par e-mail |
| `/onboarding` | Profil initial | Taille, sexe, naissance, activité, poids actuel, objectif → cible kcal suggérée (modifiable) |
| `/` | **Aujourd'hui** | Kcal mangées / dépensées / restantes, poids du jour, série en cours, message de motivation, ajouts rapides |
| `/journal/:date?` | Journal du jour | Repas groupés par type, séances, pesée ; navigation jour précédent/suivant ; édition/suppression |
| `/meals/new`, `/meals/:id` | Repas | Formulaire, sélection depuis favoris, « enregistrer comme favori » |
| `/workouts/new`, `/workouts/:id` | Séance | Formulaire avec estimation MET auto (écrasable) |
| `/weight` | Poids | Saisie du jour + historique + courbe brute/tendance |
| `/progress` | Progression | Courbe de poids (30/90/365 j), bilan calorique quotidien, résumé hebdo, jalons |
| `/settings` | Réglages | Profil, objectifs, favoris, export CSV, déconnexion |

Navigation : barre inférieure mobile (Aujourd'hui · Journal · + · Progression · Réglages), le « + » ouvre un choix Repas / Séance / Poids.

Garde de routes : sans session → `/login` ; session sans profil complet → `/onboarding`.

---

## 6. Organisation du code

```
make-a-change/
├─ .github/workflows/deploy.yml     build + déploiement Pages
├─ db/migrations/0001_init.sql      schéma, RLS, grants, fonctions
├─ docs/                            architecture, plan, setup
├─ public/
│  ├─ CNAME                         mac.abdennour.tech
│  └─ icons/                        icônes PWA (placeholder)
├─ src/
│  ├─ main.tsx                      providers (QueryClient, Router, Auth)
│  ├─ App.tsx                       définition des routes
│  ├─ lib/
│  │  ├─ neon.ts                    client Neon typé (auth + Data API)
│  │  ├─ dates.ts                   today(), toISODate(), formatFr()
│  │  └─ calc/                      logique pure + *.test.ts
│  ├─ types/database.ts             types de la base (écrits à la main)
│  ├─ api/                          1 fichier par table : fonctions CRUD + hooks Query
│  ├─ features/
│  │  ├─ auth/                      AuthProvider, LoginPage, RequireAuth
│  │  ├─ onboarding/
│  │  ├─ today/
│  │  ├─ journal/
│  │  ├─ meals/
│  │  ├─ workouts/
│  │  ├─ weight/
│  │  ├─ progress/
│  │  └─ settings/
│  ├─ components/                   Layout, BottomNav, Field, EmptyState, ConfirmDialog
│  └─ styles/                       tokens.css (variables), global.css
├─ .env.example                     VITE_NEON_AUTH_URL, VITE_NEON_DATA_API_URL
└─ vite.config.ts
```

Règle de dépendance : `features → api → lib`. `lib/calc` ne dépend de rien. Seuls `src/api/` (données) et `features/auth/` (authentification) importent `lib/neon.ts`.

---

## 7. Flux de données

1. Un composant appelle un hook (`useMeals(date)`), qui interroge la Data API via TanStack Query (clé `['meals', date]`). Le client Neon ajoute lui-même le JWT à chaque requête.
2. Une mutation (`useCreateMeal`) écrit puis **invalide** les clés concernées (`['meals', date]`, `['summary']`) → l'écran se met à jour.
3. Les écrans agrégés (Aujourd'hui, Progression) appellent `rpc('daily_summary')`, `rpc('active_dates')` et lisent `weigh_ins`, puis passent les données aux fonctions de `lib/calc`.

---

## 8. Sécurité

- RLS activé sur **toutes** les tables ; politique unique `user_id = auth.user_id()` pour le rôle `authenticated`, en lecture et écriture.
- Le rôle `anonymous` n'a **aucun** droit : sans JWT valide, la Data API ne renvoie rien.
- Les fonctions sont en `security invoker` : elles s'exécutent avec les droits de l'utilisateur, donc sous RLS.
- Le front ne contient que des URLs publiques (Auth et Data API). La chaîne de connexion Postgres (`postgresql://…` avec mot de passe) n'est **jamais** utilisée côté client ni commitée.
- Contraintes `check` en base (kcal ≥ 0, poids 20–400 kg…) en plus de la validation zod côté client.
- Neon Auth : domaine de confiance `https://mac.abdennour.tech` (localhost est autorisé par défaut). Data API : CORS limité à `https://mac.abdennour.tech` et `http://localhost:5173`.

---

## 9. Déploiement

- Push sur `main` → GitHub Action : `npm ci` → `npm run test` → `npm run build` → `actions/deploy-pages`.
- Variables `VITE_NEON_AUTH_URL` / `VITE_NEON_DATA_API_URL` stockées en **Variables** du repo, injectées au build.
- Domaine : réglage *Custom domain* de GitHub Pages + `public/CNAME` + enregistrement DNS `CNAME mac → abdennourkerpro.github.io`, HTTPS forcé.
- SPA sur Pages : `index.html` copié en `404.html` au build pour que les liens profonds (`/journal/2026-12-03`) fonctionnent.

---

## 10. Évolutions envisagées (hors V1)

- Recherche d'aliments via l'API Open Food Facts (scan code-barres).
- Mode hors-ligne avec file d'attente de saisies.
- Rappels (notifications push PWA).
- Mensurations (tour de taille…) et photos de progression.
- Connexion Google (déjà proposée par Neon Auth).
- Passe design complète (identité visuelle, animations, dataviz soignée).
