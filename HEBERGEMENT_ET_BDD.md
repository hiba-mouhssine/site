# Guide Base de Données & Hébergement Pas Cher — BADRPHONE

## 1. Quelle base de données choisir pour payer le moins cher possible ?

Votre catalogue complet (**48 familles**, **778 articles**, **394 villes**) pèse **moins de 5 Mo**.
**PostgreSQL est un excellent choix** et peut vous coûter **0 $/mois** en hébergement cloud !

### Option A — 100 % Gratuit (0 $/mois) : Neon.tech ou Supabase + Render / Koyeb
1. Créez un compte gratuit sur **Neon.tech** (0,5 Go PostgreSQL gratuit, sans carte bancaire) ou **Supabase** (500 Mo PostgreSQL gratuit).
2. Copiez l'URL de connexion PostgreSQL (`DATABASE_URL`), par exemple :
   `postgresql://user:motdepasse@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`
3. Importez la structure et vos données depuis votre ordinateur ou directement depuis l'éditeur SQL de Neon/Supabase :
   - Exécutez `database/schema_postgresql.sql`
   - Puis `database/seed_postgresql.sql` *(ou laissez simplement le serveur les importer automatiquement au premier démarrage si la base est vide !)*.
4. Déployez l'application Node.js sur **Render.com** ou **Koyeb.com** (offre gratuite ou ~5 $/mois pour zéro mise en veille) avec la variable d'environnement `DATABASE_URL`.

### Option B — Ultra-économique Tout-en-Un (~3,5 €/mois) : Petit VPS (Hetzner / Contabo / Hostinger)
- Un VPS à 3,5 €/mois suffit pour héberger **à la fois** Node.js et PostgreSQL sur le même serveur (0 € de surcoût base de données).
- Ou sans même installer PostgreSQL : si `DATABASE_URL` est laissé vide, le serveur bascule automatiquement sur **SQLite intégré (`data/badrphone.sqlite`)**, zéro coût et zéro configuration !

---

## 2. Commandes pour lancer en local

```bash
# 1. Importer / réinitialiser backup.sql (génère PostgreSQL SQL + SQLite)
npm run seed

# 2. Mode développement (API + Vite sur http://localhost:3000)
npm run dev

# 3. Mode production (build + serveur)
npm run build
npm start
```

---

## 3. Accès Administration (`/admin`)

- URL : `http://localhost:3000/admin`
- Il n'y a **aucun identifiant ni mot de passe par défaut**. Définissez dans `.env` : `ADMIN_USER`, `ADMIN_PASSWORD` (dev) ou `ADMIN_PASSWORD_HASH` (production), `ADMIN_SECRET` et `ADMIN_ACCESS_KEY` (voir `.env.example` et `DEPLOIEMENT.md`).
- L'ancien mot de passe par défaut est considéré comme compromis : ne le réutilisez pas.

Vous pouvez y gérer vos **Familles**, vos **Articles** (prix, promos, stocks, photos), vos **Commandes clients**, vos **Demandes B2B** et vos **Messages SAV**.

