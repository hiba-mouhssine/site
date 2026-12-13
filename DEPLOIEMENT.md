# Déploiement gratuit : GitHub + Neon (PostgreSQL) + Render

## 0. À faire AVANT de publier (important)

`backup.sql` est un export complet de votre ERP (clients, employés, salaires, comptes...).
Il est déjà suivi par git et le dépôt est sur GitHub. À faire dans un terminal où `git` fonctionne :

```powershell
git rm --cached backup.sql
git add .gitignore
git commit -m "Retire backup.sql du suivi git"
git push
```

- Si le dépôt GitHub est **public** ou l'a été : le fichier reste dans l'historique. Passez le dépôt en **privé**
  (Settings > Danger Zone > Change visibility), et changez les mots de passe présents dans ce dump.
- Le site n'a pas besoin de `backup.sql` en ligne : on charge la base avec `database/*.sql` (étape 1).

## 1. Base PostgreSQL gratuite (Neon)

1. Créez un compte sur neon.tech, puis un projet (région Europe).
2. Copiez la chaîne de connexion (`postgresql://...?sslmode=require`) : c'est votre `DATABASE_URL`.
3. Dans Neon > SQL Editor, exécutez dans cet ordre :
   - le contenu de `database/schema_postgresql.sql`
   - le contenu de `database/seed_postgresql.sql` (0,7 Mo, si l'éditeur refuse, importez-le avec `psql`).

## 2. Mot de passe admin (hash)

```powershell
node -e "import('./server/auth.mjs').then(m=>console.log(m.hashPassword('VOTRE_MOT_DE_PASSE_FORT')))"
```

Gardez le résultat pour `ADMIN_PASSWORD_HASH`. Choisissez aussi une longue `ADMIN_ACCESS_KEY` (portail `/acces/<clé>`).

## 3. Application (Render, gratuit)

1. render.com > New > Blueprint (ou Web Service) > choisissez le dépôt GitHub (le fichier `render.yaml` est lu automatiquement).
2. Renseignez les variables demandées :
   - `DATABASE_URL` : chaîne Neon
   - `ADMIN_ACCESS_KEY`, `ADMIN_PASSWORD_HASH`
   - `SITE_URL` : l'URL Render (ou votre domaine)
   - `ADMIN_SECRET` est généré automatiquement.
3. Déployez, puis testez `https://<votre-app>.onrender.com/api/health` (doit afficher `"db":"postgres"`).

En production le serveur **refuse de démarrer** si les variables admin sont absentes ou par défaut.

## 4. Limites de l'offre gratuite

- Render gratuit : l'application s'endort après ~15 min sans visite (premier chargement lent, ~30 s).
  Pour éviter ça : plan payant (~7 $/mois) ou petit VPS Hetzner (~4 €/mois).
- Neon gratuit : 0,5 Go, largement suffisant (le catalogue pèse moins de 5 Mo).
- Ne pas utiliser SQLite sur Render gratuit : le disque est effacé à chaque redéploiement.
- Domaine personnalisé : Render > Settings > Custom Domains (HTTPS gratuit).
