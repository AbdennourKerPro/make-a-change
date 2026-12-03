# Make a Change (MaC) — Architecture

Carnet de suivi personnel : repas & calories, séances de sport & calories dépensées, poids, avec une couche de motivation (séries, objectifs, jalons, tendances).

- **URL** : https://mac.abdennour.tech
- **Hébergement front** : GitHub Pages (site statique)
- **Backend** : Supabase (Auth + Postgres + Row Level Security)
- **Design** : hors périmètre pour l'instant — l'UI est fonctionnelle et neutre, pensée pour être habillée plus tard sans refonte.

---

## 1. Vue d'ensemble

```
┌──────────────────────────────┐         HTTPS (supabase-js)        ┌──────────────────────────┐
│  SPA React (GitHub Pages)    │ ─────────────────────────────────▶ │  Supabase                │
│  mac.abdennour.tech          │                                    │  ├─ Auth (magic link/OTP)│
│  ├─ UI (pages / features)    │ ◀───────────────────────────────── │  ├─ Postgres + RLS       │
│  ├─ TanStack Query (cache)   │          JWT de l'utilisateur      │  └─ Vue daily_summary    │
│  └─ lib/calc (logique pure)  │                                    └──────────────────────────┘
└──────────────────────────────┘
        ▲
        │ build + deploy (GitHub Actions → Pages)
   repo GitHub
```

**Principe clé** : pas de serveur applicatif. Le navigateur parle directement à Supabase avec la clé publique (`anon`) ; la sécurité repose entièrement sur les **politiques RLS** (chaque ligne appartient à `auth.uid()`). Toute la logique « motivation » (séries, tendance, jalons, BMR) est calculée côté client dans des fonctions pures et testées.

### Pourquoi Supabase plutôt que Neon
| Besoin | Supabase | Neon |
|---|---|---|
| Auth intégrée | ✅ | ❌ (à ajouter) |
| Accès direct depuis un site statique | ✅ PostgREST + RLS | ❌ nécessite une API serveur |
| Tier gratuit suffisant pour un usage perso | ✅ | ✅ |

Neon imposerait une couche serveur (fonctions edge, etc.) que GitHub Pages ne fournit pas. **Supabase seul suffit.**

> ⚠️ Le tier gratuit Supabase met le projet en pause après ~7 jours sans activité. Un usage quotidien l'évite ; sinon un ping planifié (GitHub Action cron) peut être ajouté plus tard.

---

## 2. Stack technique

| Couche | Choix | Rôle |
|---|---|---|
| Build | Vite + TypeScript (strict) | Dev server, build statique |
| UI | React 19 | Composants |
| Routing | React Router (`react-router`) | Routes SPA, garde d'auth |
| Données serveur | `@supabase/supabase-js` v2 + TanStack Query v5 | Requêtes, cache, invalidation |
| Formulaires | react-hook-form + zod | Saisie + validation (schémas partagés) |
| Graphiques | Recharts | Courbe de poids, bilan calorique |
| Dates | date-fns (locale `fr`) | Formatage, calculs de jours |
| PWA | vite-plugin-pwa | Installable sur mobile (écran d'accueil) |
| Tests | Vitest | Fonctions pures de `lib/calc` |
| Qualité | ESLint + Prettier | Cohérence du code |
| Styles | CSS natif + variables (`tokens.css`) | Volontairement minimal, prêt pour le design |

---

## 3. Modèle de données

Toutes les tables applicatives ont `user_id uuid default auth.uid()` + RLS. Les dates de saisie sont des `date` **locales** (le jour choisi par l'utilisateur), pas des timestamps — cela évite les décalages de fuseau horaire.

```
auth.users (Supabase)
   │ 1
   ├──1 profiles          profil, objectifs, cible calorique
   ├──n meals             repas (date, type, nom, kcal, macros optionnelles)
   ├──n meal_templates    repas favoris pour saisie rapide
   ├──n workouts          séances (date, activité, durée, kcal dépensées)
   └──n weigh_ins         pesées (1 par jour max)

daily_summary (vue)       par (user, date) : kcal_in, kcal_out, minutes de sport
```

### Tables
**profiles** — `id` (= auth.users.id), `display_name`, `sex` (`male|female`), `birth_date`, `height_cm`, `activity_level` (`sedentary|light|moderate|active|very_active`), `start_weight_kg`, `goal_weight_kg`, `daily_calorie_target`, `created_at`, `updated_at`. Créé automatiquement à l'inscription (trigger).

**meals** — `id`, `user_id`, `entry_date`, `meal_type` (`breakfast|lunch|dinner|snack`), `name`, `calories`, `protein_g?`, `carbs_g?`, `fat_g?`, `notes?`, `created_at`.

**meal_templates** — `id`, `user_id`, `name`, `meal_type?`, `calories`, `protein_g?`, `carbs_g?`, `fat_g?`, `created_at`.

**workouts** — `id`, `user_id`, `entry_date`, `activity` (clé de la table MET ou `other`), `duration_min`, `calories_burned`, `notes?`, `created_at`.

**weigh_ins** — `id`, `user_id`, `entry_date`, `weight_kg`, `note?`, `created_at`. Contrainte `unique(user_id, entry_date)` → une saisie le même jour remplace la précédente (upsert).

**daily_summary** (vue, `security_invoker = true` pour hériter du RLS) — agrège meals + workouts par jour.

Le SQL exact est dans `docs/IMPLEMENTATION_PLAN.md` (Phase 1).

---

## 4. Logique métier (côté client, `src/lib/calc/`)

Fonctions pures, sans dépendance à React ni Supabase, couvertes par Vitest.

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
| `/login` | Connexion | E-mail → lien magique **ou** code OTP à 6 chiffres |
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
├─ docs/                            architecture & plan
├─ public/
│  ├─ CNAME                         mac.abdennour.tech
│  └─ icons/                        icônes PWA (placeholder)
├─ supabase/migrations/0001_init.sql
├─ src/
│  ├─ main.tsx                      providers (QueryClient, Router, Auth)
│  ├─ App.tsx                       définition des routes
│  ├─ lib/
│  │  ├─ supabase.ts                client typé
│  │  ├─ dates.ts                   today(), toISODate(), formatFr()
│  │  └─ calc/                      logique pure + *.test.ts
│  ├─ types/database.ts             types Supabase (générés)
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
├─ .env.example                     VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
└─ vite.config.ts
```

Règle de dépendance : `features → api → lib`. `lib/calc` ne dépend de rien.

---

## 7. Flux de données

1. Un composant appelle un hook (`useMeals(date)`), qui interroge Supabase via TanStack Query (clé `['meals', date]`).
2. Une mutation (`useCreateMeal`) écrit puis **invalide** les clés concernées (`['meals', date]`, `['summary']`) → l'écran se met à jour.
3. Les écrans agrégés (Aujourd'hui, Progression) lisent `daily_summary` + `weigh_ins`, puis passent les données aux fonctions de `lib/calc`.

---

## 8. Sécurité

- RLS activé sur **toutes** les tables ; politique unique `user_id = auth.uid()` en lecture et écriture.
- Seule la clé `anon` (publique par nature) est dans le front. La clé `service_role` n'est **jamais** utilisée côté client ni commitée.
- Contraintes `check` en base (kcal ≥ 0, poids 20–400 kg…) en plus de la validation zod côté client.
- Auth : Site URL `https://mac.abdennour.tech`, redirections autorisées : cette URL + `http://localhost:5173`.

---

## 9. Déploiement

- Push sur `main` → GitHub Action : `npm ci` → `npm run test` → `npm run build` → `actions/deploy-pages`.
- Variables `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` stockées en **Variables** du repo, injectées au build.
- Domaine : `public/CNAME` + enregistrement DNS `CNAME mac → abdennourkerpro.github.io`, HTTPS forcé.
- SPA sur Pages : `index.html` copié en `404.html` au build pour que les liens profonds (`/journal/2026-12-03`) fonctionnent.

---

## 10. Évolutions envisagées (hors V1)

- Recherche d'aliments via l'API Open Food Facts (scan code-barres).
- Mode hors-ligne avec file d'attente de saisies.
- Rappels (notifications push PWA).
- Mensurations (tour de taille…) et photos de progression (Supabase Storage).
- Passe design complète (identité visuelle, animations, dataviz soignée).
