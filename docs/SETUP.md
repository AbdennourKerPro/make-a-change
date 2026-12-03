# MaC — Guide de mise en place (actions manuelles)

Ce document liste **ce que tu dois faire toi-même** (comptes, consoles, DNS), et **à quel moment** de l'implémentation. Sonnet s'arrêtera aux points marqués 🛑 dans `IMPLEMENTATION_PLAN.md` et te renverra ici.

| Étape | Quand | Durée | Bloquant pour |
|---|---|---|---|
| [A. Prérequis](#a-prérequis) | Avant de lancer Sonnet | 5 min | Phase 0 |
| [B. DNS](#b-dns--à-faire-tôt) | Dès le début (propagation) | 5 min | Phase 10 |
| [C. Projet Supabase](#c-créer-le-projet-supabase) | Avant / pendant la Phase 0 | 10 min | Phase 1 |
| [D. Migration SQL](#d-exécuter-la-migration) | 🛑 Fin de la Phase 1 | 5 min | Phase 3 |
| [E. Configuration Auth](#e-configurer-lauthentification) | 🛑 Avant la Phase 3 | 10 min | Phase 3 |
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

## C. Créer le projet Supabase

1. Va sur https://supabase.com/dashboard → connecte-toi (GitHub OK).
2. **New project** :
   - Name : `make-a-change`
   - Database password : génère-en un fort et **range-le dans ton gestionnaire de mots de passe** (tu n'en auras pas besoin au quotidien, mais il est irrécupérable).
   - Region : **West EU (Paris)** ou **Central EU (Frankfurt)**.
   - Plan : Free.
3. Attends que le projet soit prêt (~2 min).
4. Récupère les deux valeurs : bouton **Connect** en haut du projet (ou **Project Settings → API Keys / Data API**) :
   - **Project URL** : `https://xxxxxxxx.supabase.co`
   - **Clé publique** : la clé `anon` (onglet *Legacy API keys*) **ou** la *publishable key* (`sb_publishable_…`). Les deux fonctionnent.
   - ⛔ Ne copie **jamais** la clé `service_role` / *secret key* dans le projet.
5. À la racine du repo, crée `.env` (copie de `.env.example`, qui existe après la Phase 0) :
   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...   (ou sb_publishable_...)
   ```
6. Note le **Project ID** (`xxxxxxxx` dans l'URL) : Sonnet peut en avoir besoin pour générer les types.

> Ces deux valeurs sont publiques par nature (elles finissent dans le JS du site). La sécurité vient des règles RLS de la migration.

---

## D. Exécuter la migration

🛑 **Quand** : Sonnet a terminé la Phase 1 et te le signale (le fichier `supabase/migrations/0001_init.sql` existe).

1. Supabase → **SQL Editor** → **New query**.
2. Copie-colle **tout** le contenu de `supabase/migrations/0001_init.sql` → **Run**.
3. Résultat attendu : `Success. No rows returned`.
4. Vérifie dans **Table Editor** : `profiles`, `meals`, `meal_templates`, `workouts`, `weigh_ins` sont présentes, chacune avec le badge **RLS enabled** (pas « RLS disabled » en rouge). La vue `daily_summary` apparaît aussi.

En cas d'erreur : copie le message à Sonnet. Si tu dois relancer la migration sur une base partiellement créée, supprime d'abord les tables (ou recrée un projet vierge) — le script n'est pas rejouable tel quel.

**Optionnel — types générés automatiquement** (sinon Sonnet les écrit à la main) :
```bash
! npx supabase login
```
(à taper dans Claude Code avec le `!` : une page de connexion s'ouvre dans le navigateur). Puis donne le Project ID à Sonnet.

---

## E. Configurer l'authentification

🛑 **Quand** : avant que Sonnet attaque la Phase 3 (connexion).

### E1. URLs autorisées
Supabase → **Authentication** → **URL Configuration** :
- **Site URL** : `https://mac.abdennour.tech`
- **Redirect URLs** → **Add URL**, ajoute les deux :
  - `https://mac.abdennour.tech/**`
  - `http://localhost:5173/**`

Sans ça, le lien magique te renverra vers une page d'erreur.

### E2. Ajouter le code à 6 chiffres dans l'e-mail
L'app propose aussi la saisie d'un code (pratique quand l'app est installée sur le téléphone et que le lien s'ouvre dans le navigateur). Le modèle d'e-mail par défaut ne contient que le lien.

Supabase → **Authentication** → **Emails** (ou *Email Templates*) → **Magic Link** → remplace le corps par :

```html
<h2>Connexion à Make a Change</h2>
<p>Ton code : <strong style="font-size:24px;letter-spacing:4px">{{ .Token }}</strong></p>
<p>Ou clique sur ce lien : <a href="{{ .ConfirmationURL }}">Me connecter</a></p>
```
Sujet : `Ton code MaC : {{ .Token }}`. Fais de même pour le modèle **Confirm signup** (utilisé à la toute première connexion).

### E3. Limites d'envoi
Le serveur e-mail intégré de Supabase est limité (quelques e-mails par heure) — suffisant pour toi seul, mais **ne spamme pas le bouton « Envoyer »** pendant les tests. Si tu es bloqué : attends ~1 h, ou configure un SMTP (ex. Resend, gratuit) dans **Authentication → Emails → SMTP Settings**.

### E4. Tester
Quand Sonnet a fini la Phase 3 : `npm run dev` → http://localhost:5173 → saisis ton e-mail → vérifie que le lien **et** le code fonctionnent. Tu dois arriver sur l'onboarding.

---

## F. Tester l'isolation des données (RLS)

🛑 **Quand** : fin de la Phase 5 (repas fonctionnels).

1. Avec ton compte, crée 2–3 repas.
2. Déconnecte-toi, reconnecte-toi avec **une autre adresse e-mail** (un alias type `toi+test@gmail.com` fonctionne).
3. Ce second compte ne doit voir **aucun** de tes repas. S'il en voit : stoppe tout et signale-le à Sonnet.
4. Tu pourras supprimer ce compte test plus tard : **Authentication → Users** → `…` → **Delete user** (ses données partent avec, grâce au `on delete cascade`).

---

## G. Configurer GitHub Pages

🛑 **Quand** : avant la Phase 10 (ou n'importe quand avant).

1. GitHub → repo `make-a-change` → **Settings** → **Pages** → *Build and deployment* → **Source : GitHub Actions**.
2. **Settings** → **Secrets and variables** → **Actions** → onglet **Variables** (pas *Secrets*) → **New repository variable**, deux fois :
   - `VITE_SUPABASE_URL` = ton Project URL
   - `VITE_SUPABASE_ANON_KEY` = ta clé publique

   Les mêmes valeurs que dans ton `.env`.

---

## H. Mise en production

🛑 **Quand** : Sonnet a terminé la Phase 10 et poussé sur `main`.

1. **Suivre le déploiement** : repo → onglet **Actions** → workflow *Deploy* doit être vert (ou `gh run watch`). S'il est rouge, ouvre le job en échec et transmets l'erreur à Sonnet.
2. **Domaine personnalisé** : **Settings → Pages → Custom domain** → `mac.abdennour.tech` → **Save**. GitHub vérifie le DNS (étape B) : attends le ✅ *DNS check successful*.
   > Avec un déploiement par GitHub Actions, c'est ce réglage qui compte (le fichier `public/CNAME` est une simple sécurité).
3. **HTTPS** : quand la case devient cliquable (certificat émis : de quelques minutes à 24 h), coche **Enforce HTTPS**.
4. **Recette en production** :
   - https://mac.abdennour.tech s'ouvre.
   - Connexion par lien magique depuis la prod → retour sur `mac.abdennour.tech` (pas `localhost`).
   - Ouvre directement https://mac.abdennour.tech/journal/2026-12-01 → la page s'affiche (pas de 404 GitHub).
5. **Installer sur ton téléphone** :
   - Android / Chrome : menu ⋮ → **Ajouter à l'écran d'accueil** / **Installer l'application**.
   - iPhone / Safari : bouton Partager → **Sur l'écran d'accueil**.

---

## I. Verrouiller l'app

**Quand** : une fois la recette terminée et ton compte créé.

MaC est un carnet personnel : n'importe qui connaissant l'URL pourrait sinon créer un compte (sans voir tes données, mais en consommant ton quota gratuit).

Supabase → **Authentication** → **Sign In / Providers** (ou *Settings*) → désactive **Allow new users to sign up**. Ta connexion continue de fonctionner normalement.

---

## Maintenance

- **Mise en pause Supabase** : un projet gratuit inactif ~7 jours est mis en pause. Si ça arrive : dashboard → **Restore project** (les données sont conservées). Une utilisation quotidienne l'évite.
- **Sauvegardes** : le plan gratuit n'a pas de sauvegarde téléchargeable. Fais régulièrement **Réglages → Exporter (CSV)** dans l'app.
- **Fuite de clé `service_role`** : si elle a été commitée par erreur, régénère-la immédiatement dans **Project Settings → API Keys**.
- **Nouvelle migration** (évolutions futures) : même procédure que l'étape D avec le nouveau fichier `supabase/migrations/000X_*.sql`, **avant** de déployer le code qui en dépend.
