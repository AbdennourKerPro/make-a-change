# Make a Change (MaC)

Carnet de suivi personnel : repas et calories, séances de sport et calories dépensées, poids, avec séries, jalons et courbes pour rester motivé.
Application web installable (PWA) publiée sur https://mac.abdennour.tech.
Stack : React + TypeScript (Vite), hébergée sur GitHub Pages, données et connexion par code e-mail sur Neon (Postgres + Data API + RLS).

## Lancer en local

Prérequis : Node 22 ou plus, et un projet Neon configuré (voir [`docs/SETUP.md`](docs/SETUP.md)).

```bash
npm install
cp .env.example .env      # puis renseigner VITE_NEON_AUTH_URL et VITE_NEON_DATA_API_URL
npm run dev               # http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types + build de production dans `dist/` |
| `npm run preview` | Sert le build de production |
| `npm run test` | Tests unitaires (Vitest) |
| `npm run lint` | Lint (oxlint) |
| `npm run format` | Formatage (Prettier) |

La base se met en place en exécutant dans l'ordre les fichiers de `db/migrations/` dans le SQL Editor de Neon.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) : architecture, modèle de données, logique métier.
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) : plan d'implémentation par phases.
- [`docs/SETUP.md`](docs/SETUP.md) : actions manuelles (Neon, DNS, GitHub Pages, mise en production).

## Déploiement

Chaque push sur `main` lance `.github/workflows/deploy.yml` : lint, tests, build, puis publication sur GitHub Pages.
Les deux URLs Neon sont lues depuis les **variables** du dépôt (`VITE_NEON_AUTH_URL`, `VITE_NEON_DATA_API_URL`).
