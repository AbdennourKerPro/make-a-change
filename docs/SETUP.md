# MaC — Guide de mise en place (actions manuelles)

Ce document liste **ce que tu dois faire toi-même** (comptes, consoles, DNS), et **à quel moment** de l'implémentation. Sonnet s'arrêtera aux points marqués 🛑 dans `IMPLEMENTATION_PLAN.md` et te renverra ici.

Backend : **Neon** (Postgres + Managed Better Auth + Data API). L'interface de la console Neon évolue : si un libellé diffère légèrement, cherche l'équivalent dans le même menu.

| Étape | Quand | Durée | Bloquant pour |
|---|---|---|---|
| [A. Prérequis](#a-prérequis) | Avant de lancer Sonnet | 5 min | Phase 0 |
| [B. DNS](#b-dns--à-faire-tôt) | Dès le début (propagation) | 5 min | Phase 10 |
| [C. Projet Neon](#c-créer-le-projet-neon) | 🛑 Fin de la Phase 1 | 15 min | Phase 3 |
| [D. Migration SQL](#d-exécuter-la-migration) | 🛑 Fin de la Phase 1 | 5 min | Phase 3 |
| [E. Test de connexion](#e-tester-la-connexion) | 🛑 Fin de la Phase 3 | 5 min | Phase 4 |
| [F. Test d'isolation](#f-tester-lisolation-des-données-rls) | 🛑 Fin de la Phase 5 | 5 min | — |
| [G. GitHub Pages](#g-configurer-github-pages) | 🛑 Avant la Phase 10 | 5 min | Phase 10 |
| [H. Mise en production](#h-mise-en-production) | 🛑 Fin de la Phase 10 | 15 min | — |
| [I. Verrouillage](#i-verrouiller-lapp) | Après la recette | 2 min | — |

---

## A. Prérequis

Vérifie dans un terminal :

```bash
node -v   # v22.x ou plus
npm -v
git -v
gh auth status   # optionnel, utile pour suivre les workflows
```

Si Node manque ou est trop ancien : installe la version LTS depuis https://nodejs.org.

Le repo `AbdennourKerPro/make-a-change` est **public** : c'est nécessaire pour GitHub Pages sur un compte gratuit. Ne le passe pas en privé.

---

## B. DNS — à faire tôt

La propagation DNS peut prendre de quelques minutes à quelques heures : fais-le dès maintenant.

1. Connecte-toi chez le registrar qui gère `abdennour.tech`.
2. Dans la zone DNS, ajoute :

   | Type | Nom / Hôte | Valeur | TTL |
   |---|---|---|---|
   | `CNAME` | `mac` | `abdennourkerpro.github.io` | auto / 3600 |

   ⚠️ La valeur est le domaine de ton **compte** GitHub (sans `/make-a-change`). Certains registrars exigent un point final : `abdennourkerpro.github.io.`
3. Vérifie (après quelques minutes) :
   ```bash
   nslookup mac.abdennour.tech
   ```
   La réponse doit mentionner `abdennourkerpro.github.io`.

**Recommandé (anti-détournement de domaine)** : GitHub → photo de profil → **Settings** → **Pages** → **Add a domain** → `abdennour.tech`. GitHub te donne un enregistrement `TXT` à ajouter dans la même zone DNS, puis clique **Verify**.

---

## C. Créer le projet Neon

🛑 **Quand** : Sonnet a terminé la Phase 1 (tu peux aussi le faire avant). **L'ordre des sous-étapes compte** : Auth et Data API doivent être activés **avant** la migration (étape D), car ils créent le rôle `authenticated` et la fonction `auth.user_id()` utilisés par le SQL.

### C1. Projet
1. Va sur https://console.neon.tech → connecte-toi (GitHub OK).
2. **New project** :
   - Name : `make-a-change`
   - Postgres version : **17 ou 18** (⚠️ la Data API ne prend pas en charge Postgres 19).
   - Cloud / Region : **AWS – Europe Central 1 (Frankfurt)**.
   - Database name : laisse `neondb`.
3. Plan : Free.

### C2. Activer l'authentification
1. Dans le projet → onglet **Auth** → **Enable** (Managed Better Auth, anciennement « Neon Auth »).
2. **Auth → Configuration → Domains** → **Add domain** : `https://mac.abdennour.tech` (avec `https://`, sans `/` final).
   - `localhost` est déjà autorisé quel que soit le port : rien à ajouter pour le développement.
3. Vérifie que la connexion par **Email OTP** (code par e-mail) est activée dans la configuration Auth. C'est la seule méthode utilisée par l'app.
4. Copie l'**Auth URL**. Elle ressemble à :
   `https://ep-xxxx.neonauth.eu-central-1.aws.neon.tech/neondb/auth`

### C3. Activer la Data API
1. **Postgres database** (ou **Branches → main**) → **Data API**.
2. Coche **Use Neon Auth** (ou « Use Managed Better Auth ») et **Grant public schema access**.
3. Clique **Enable Data API**.
4. Copie l'**API URL**. Elle ressemble à :
   `https://ep-xxxx.apirest.eu-central-1.aws.neon.tech/neondb/rest/v1`
5. **Settings → Advanced settings → CORS allowed origins** : ajoute `https://mac.abdennour.tech` et `http://localhost:5173`. (Vide = tout autorisé : ça marche, mais restreindre est plus propre.)

### C4. Fichier `.env`
À la racine du repo, copie `.env.example` en `.env` et remplis :
```
VITE_NEON_AUTH_URL=https://ep-xxxx.neonauth.eu-central-1.aws.neon.tech/neondb/auth
VITE_NEON_DATA_API_URL=https://ep-xxxx.apirest.eu-central-1.aws.neon.tech/neondb/rest/v1
```

> Ces deux URLs sont publiques par nature (elles finissent dans le JS du site). La sécurité vient des règles RLS de la migration.
> ⛔ Ne mets **jamais** la *connection string* Postgres (`postgresql://neondb_owner:mot-de-passe@…`) dans `.env` ni dans le code.

---

## D. Exécuter la migration

🛑 **Quand** : juste après l'étape C (le fichier `db/migrations/0001_init.sql` existe).

1. Console Neon → **SQL Editor** (base `neondb`, branche `main`).
2. Copie-colle **tout** le contenu de `db/migrations/0001_init.sql` → **Run**, puis fais pareil avec `db/migrations/0002_own_user_id.sql` → **Run** (le rôle `authenticated` n'a pas accès au schéma `auth` de Neon : cette migration lit l'identifiant utilisateur directement dans le jeton, via `public.current_user_id()`). Exécute toujours les fichiers dans l'ordre des numéros.
3. Résultat attendu : succès, sans erreur.
   - Erreur `permission denied for schema auth` dans l'app → la migration 0002 (`0002_own_user_id.sql`) n'a pas été exécutée.
   - Erreur `function auth.user_id() does not exist` ou `role "authenticated" does not exist` → l'étape C2/C3 n'est pas terminée. Active Auth et la Data API, puis relance.
4. Vérifie dans **Tables** : `profiles`, `meals`, `meal_templates`, `workouts`, `weigh_ins` sont présentes.
5. **Data API → Refresh schema cache** (bouton dans la page Data API). **Obligatoire** après chaque modification du schéma : sinon l'API ne voit pas les nouvelles tables ou fonctions.

Si tu dois relancer la migration sur une base partiellement créée : supprime d'abord les tables et fonctions, ou crée une nouvelle branche vierge. Le script n'est pas rejouable tel quel.

---

## E. Tester la connexion

🛑 **Quand** : Sonnet a fini la Phase 3.

1. `npm run dev` → ouvre http://localhost:5173.
2. Saisis ton e-mail → tu reçois un **code à 6 chiffres** (regarde aussi les spams).
3. Saisis le code → tu arrives sur l'**onboarding**.
4. Recharge la page : tu dois rester connecté.
5. Dans la console Neon → **Tables → profiles** : une ligne existe avec ton identifiant.

Si le code n'arrive pas : vérifie dans **Auth → Configuration** que l'Email OTP est activé, et consulte les réglages d'envoi d'e-mails (le service d'envoi intégré a des limites, donc évite de redemander un code en boucle).

---

## F. Tester l'isolation des données (RLS)

🛑 **Quand** : fin de la Phase 5 (repas fonctionnels).

1. Avec ton compte, crée 2–3 repas.
2. Déconnecte-toi, reconnecte-toi avec **une autre adresse e-mail** (un alias type `toi+test@gmail.com` fonctionne).
3. Ce second compte ne doit voir **aucun** de tes repas. S'il en voit : stoppe tout et signale-le à Sonnet.
4. Pour nettoyer ensuite : supprime l'utilisateur test dans **Auth → Users** (si disponible), puis ses données dans le SQL Editor (il n'y a pas de suppression en cascade, car les tables ne référencent pas la table des utilisateurs) :
   ```sql
   -- remplace par l'id de l'utilisateur test (visible dans profiles.id)
   delete from public.meals          where user_id = 'ID_TEST';
   delete from public.meal_templates where user_id = 'ID_TEST';
   delete from public.workouts       where user_id = 'ID_TEST';
   delete from public.weigh_ins      where user_id = 'ID_TEST';
   delete from public.profiles       where id      = 'ID_TEST';
   ```

---

## G. Configurer GitHub Pages

🛑 **Quand** : avant la Phase 10 (ou n'importe quand avant).

1. GitHub → repo `make-a-change` → **Settings** → **Pages** → *Build and deployment* → **Source : GitHub Actions**.
2. **Settings** → **Secrets and variables** → **Actions** → onglet **Variables** (pas *Secrets*) → **New repository variable**, deux fois :
   - `VITE_NEON_AUTH_URL` = ton Auth URL
   - `VITE_NEON_DATA_API_URL` = ton API URL

   Les mêmes valeurs que dans ton `.env`.

---

## H. Mise en production

🛑 **Quand** : Sonnet a terminé la Phase 10 et poussé sur `main`.

1. **Suivre le déploiement** : repo → onglet **Actions** → workflow *Deploy* doit être vert (ou `gh run watch`). S'il est rouge, ouvre le job en échec et transmets l'erreur à Sonnet.
2. **Domaine personnalisé** : **Settings → Pages → Custom domain** → `mac.abdennour.tech` → **Save**. GitHub vérifie le DNS (étape B) : attends le ✅ *DNS check successful*.
   > Avec un déploiement par GitHub Actions, c'est ce réglage qui compte (le fichier `public/CNAME` est une simple sécurité).
3. **HTTPS** : quand la case devient cliquable (certificat émis : de quelques minutes à 24 h), coche **Enforce HTTPS**.
4. **Neon** : vérifie que `https://mac.abdennour.tech` figure bien dans **Auth → Domains** (C2) et dans **CORS allowed origins** (C3).
5. **Recette en production** :
   - https://mac.abdennour.tech s'ouvre.
   - Connexion par code depuis la prod.
   - Ouvre directement https://mac.abdennour.tech/journal/2026-12-01 → la page s'affiche (pas de 404 GitHub).
   - Une erreur `INVALID_ORIGIN` ou CORS dans la console du navigateur signale un domaine manquant à l'étape 4.
6. **Installer sur ton téléphone** :
   - Android / Chrome : menu ⋮ → **Ajouter à l'écran d'accueil** / **Installer l'application**.
   - iPhone / Safari : bouton Partager → **Sur l'écran d'accueil**.

---

## I. Verrouiller l'app

**Quand** : une fois la recette terminée et ton compte créé.

MaC est un carnet personnel : n'importe qui connaissant l'URL pourrait créer un compte. Il ne verrait pas tes données (RLS), mais il consommerait ton quota gratuit.

Console Neon → **Auth → Configuration** : si une option permet de **désactiver les nouvelles inscriptions** (*Disable sign-ups* ou équivalent), active-la. Ta connexion continue de fonctionner. Si l'option n'existe pas, ce n'est pas bloquant.

---

## Maintenance

- **Mise en veille** : la base Neon s'arrête après 5 min sans requête et redémarre automatiquement à la suivante (un court délai au premier chargement). Rien à faire, aucune donnée perdue.
- **Quota gratuit** : 100 heures de calcul par mois et par projet. Grâce à la mise en veille, un usage personnel en reste très loin. Si le quota était dépassé, la base serait suspendue jusqu'au mois suivant : surveille **Billing / Usage** au début.
- **Sauvegardes** : fais régulièrement **Réglages → Exporter (CSV)** dans l'app. Neon permet aussi de restaurer une branche à un instant récent (fenêtre limitée sur le plan gratuit).
- **Fuite de mot de passe** : si la *connection string* Postgres a été commitée ou partagée par erreur, réinitialise le mot de passe du rôle dans **Roles** (console Neon).
- **Nouvelle migration** (évolutions futures) : même procédure que l'étape D avec le nouveau fichier `db/migrations/000X_*.sql`, **puis Refresh schema cache**, **avant** de déployer le code qui en dépend.
