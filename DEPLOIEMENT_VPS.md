# Déploiement sur VPS Hetzner (Node 22 + PostgreSQL + Caddy HTTPS)

Coût indicatif : serveur CX22 ≈ 4–5 €/mois + sauvegardes Hetzner ≈ 20 % en plus. PostgreSQL tourne sur le même serveur : **aucun coût de base de données**.
Prérequis : le code est sur GitHub (dépôt privé), `backup.sql` n'est plus suivi par git (voir `DEPLOIEMENT.md` §0), un nom de domaine du client.

## 1. Créer le serveur

1. Compte sur hetzner.com > Cloud > nouveau projet > **Add Server**.
2. Image **Ubuntu 24.04**, type **CX22** (2 vCPU / 4 Go), région Falkenstein ou Nuremberg.
3. Ajoutez votre **clé SSH** (PowerShell : `ssh-keygen -t ed25519`, puis collez le contenu de `~/.ssh/id_ed25519.pub`).
4. Cochez **Backups** (sauvegarde automatique du serveur entier, +20 %).
5. Notez l'IP du serveur (ex. `203.0.113.10`).

## 2. DNS

Chez le registrar du domaine, créez un enregistrement **A** : `@` (et `www`) → IP du serveur. Attendez la propagation (quelques minutes à quelques heures).

## 3. Préparer le serveur

```bash
ssh root@IP_DU_SERVEUR

apt update && apt upgrade -y
adduser --disabled-password --gecos "" deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh

# Pare-feu : SSH + web uniquement
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# SSH par clé uniquement
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
systemctl restart ssh

# Node 22, PostgreSQL, Caddy, git
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs postgresql git debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
apt update && apt install -y caddy
```

## 4. Base de données PostgreSQL

Choisissez un mot de passe fort (remplacez `MOT_DE_PASSE_DB`) :

```bash
sudo -u postgres psql -c "CREATE USER badrphone WITH PASSWORD 'MOT_DE_PASSE_DB';"
sudo -u postgres psql -c "CREATE DATABASE badrphone OWNER badrphone;"
```

PostgreSQL n'écoute que sur `localhost` par défaut : ne l'ouvrez pas sur Internet.

## 5. Installer l'application

```bash
su - deploy
git clone https://github.com/hiba-mouhssine/site.git app   # dépôt privé : utilisez un deploy key ou un token GitHub
cd app
npm ci --include=dev
npm run build
```

Charger la base (schéma puis données) :

```bash
export PGPASSWORD='MOT_DE_PASSE_DB'
psql -h localhost -U badrphone -d badrphone -f database/schema_postgresql.sql
psql -h localhost -U badrphone -d badrphone -f database/seed_postgresql.sql
unset PGPASSWORD
```

## 6. Variables d'environnement

Générez le hash du mot de passe admin :

```bash
node -e "import('./server/auth.mjs').then(m=>console.log(m.hashPassword('MOT_DE_PASSE_ADMIN_FORT')))"
```

Si la commande échoue faute de variables, lancez-la depuis votre PC (voir `DEPLOIEMENT.md` §2) et copiez le résultat.

Le compte `deploy` n'a pas `sudo` : exécutez les commandes `sudo` de ce guide en `root` (`exit` pour quitter `deploy`, ou `ssh root@IP`). Créez le fichier `/etc/badrphone.env` (droits restreints) :

```bash
sudo tee /etc/badrphone.env >/dev/null <<'EOF'
NODE_ENV=production
PORT=3000
SITE_URL=https://VOTRE-DOMAINE.com
DATABASE_URL=postgresql://badrphone:MOT_DE_PASSE_DB@localhost:5432/badrphone
ADMIN_USER=admin
ADMIN_PASSWORD_HASH=COLLER_LE_HASH
ADMIN_ACCESS_KEY=UNE_LONGUE_CLE_ALEATOIRE
ADMIN_SECRET=UN_SECRET_ALEATOIRE_DE_32_CARACTERES_OU_PLUS
EOF
sudo chmod 600 /etc/badrphone.env
```

Astuce pour générer `ADMIN_SECRET` : `openssl rand -hex 32`. Si le mot de passe de la base contient des caractères spéciaux (`@ : / #`), encodez-les dans l'URL ou choisissez un mot de passe alphanumérique.

## 7. Service systemd (démarrage automatique)

```bash
sudo tee /etc/systemd/system/badrphone.service >/dev/null <<'EOF'
[Unit]
Description=BADRPHONE
After=network.target postgresql.service

[Service]
User=deploy
WorkingDirectory=/home/deploy/app
EnvironmentFile=/etc/badrphone.env
ExecStart=/usr/bin/node --no-warnings server/index.mjs --prod
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now badrphone
sudo systemctl status badrphone --no-pager
curl http://localhost:3000/api/health     # doit afficher "db":"postgres"
```

Logs : `journalctl -u badrphone -f`.

## 8. HTTPS avec Caddy

```bash
sudo tee /etc/caddy/Caddyfile >/dev/null <<'EOF'
VOTRE-DOMAINE.com, www.VOTRE-DOMAINE.com {
    encode zstd gzip
    reverse_proxy localhost:3000
}
EOF
sudo systemctl reload caddy
```

Le certificat HTTPS (Let's Encrypt) est obtenu et renouvelé automatiquement une fois le DNS en place.

## 9. Sauvegarde quotidienne de la base

En plus des sauvegardes Hetzner (copie du serveur entier), faites un dump PostgreSQL tous les jours :

```bash
En `root` :

```bash
mkdir -p /var/backups/badrphone && chmod 700 /var/backups/badrphone

cat > /usr/local/bin/backup-badrphone.sh <<'EOF'
#!/bin/bash
set -e
DATABASE_URL=$(grep '^DATABASE_URL=' /etc/badrphone.env | cut -d= -f2-)
pg_dump "$DATABASE_URL" | gzip > /var/backups/badrphone/db-$(date +%F).sql.gz
find /var/backups/badrphone -name 'db-*.sql.gz' -mtime +14 -delete
EOF
chmod 700 /usr/local/bin/backup-badrphone.sh
/usr/local/bin/backup-badrphone.sh && ls -lh /var/backups/badrphone   # test immédiat
```

Planification (`crontab -e` en `root`) :

```
30 3 * * * /usr/local/bin/backup-badrphone.sh
```

Copiez régulièrement `/var/backups/badrphone` hors du serveur (votre PC, ou un stockage objet) : une sauvegarde sur la même machine ne protège pas d'une perte du serveur.

Restauration : `gunzip -c db-AAAA-MM-JJ.sql.gz | psql "$DATABASE_URL"`.

## 10. Mettre à jour le site

```bash
ssh deploy@IP_DU_SERVEUR
cd app && git pull && npm ci --include=dev && npm run build
sudo systemctl restart badrphone
```

## 11. Liste de contrôle avant mise en ligne

- [ ] `https://VOTRE-DOMAINE.com/api/health` répond `"db":"postgres"`
- [ ] Connexion admin via `/acces/<ADMIN_ACCESS_KEY>` puis `/admin` fonctionne
- [ ] Le mot de passe admin par défaut n'existe nulle part (ni `.env`, ni serveur)
- [ ] Dépôt GitHub en **privé**, `backup.sql` retiré du suivi git
- [ ] Sauvegardes Hetzner activées + cron de dump testé (une restauration d'essai)
- [ ] `ufw status` : seuls SSH, 80 et 443 sont ouverts

Mises à jour système : `sudo apt update && sudo apt upgrade -y` une fois par mois (ou activez `unattended-upgrades`).
