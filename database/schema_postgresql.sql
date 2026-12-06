CREATE TABLE IF NOT EXISTS parametres_site (
  cle VARCHAR(80) PRIMARY KEY,
  valeur TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS regions (
  id INTEGER PRIMARY KEY,
  libelle VARCHAR(120) NOT NULL,
  tarif_livraison NUMERIC(10,2) NOT NULL DEFAULT 35
);

CREATE TABLE IF NOT EXISTS villes (
  id INTEGER PRIMARY KEY,
  libelle VARCHAR(120) NOT NULL,
  region_id INTEGER NOT NULL REFERENCES regions(id),
  tarif_livraison NUMERIC(10,2) NOT NULL DEFAULT 35,
  delai_livraison VARCHAR(60) NOT NULL DEFAULT '24h à 72h ouvrables'
);

CREATE TABLE IF NOT EXISTS familles (
  id INTEGER PRIMARY KEY,
  code VARCHAR(80) NOT NULL,
  libelle VARCHAR(200) NOT NULL,
  libelle_ori VARCHAR(200),
  slug VARCHAR(120) NOT NULL UNIQUE,
  groupe_univers VARCHAR(80) NOT NULL,
  icone VARCHAR(60) DEFAULT 'package',
  ordre INTEGER DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS marques (
  id INTEGER PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  is_featured INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY,
  code VARCHAR(80) NOT NULL,
  code_barre VARCHAR(60),
  libelle VARCHAR(200) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT,
  specs_json TEXT,
  prix_vente NUMERIC(12,2) NOT NULL,
  prix_ancien NUMERIC(12,2),
  prix_achat_ht NUMERIC(12,2),
  stock_reel INTEGER NOT NULL DEFAULT 0,
  famille_id INTEGER NOT NULL REFERENCES familles(id),
  marque_id INTEGER REFERENCES marques(id),
  marque_nom VARCHAR(100),
  image_url TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_new INTEGER NOT NULL DEFAULT 0,
  is_bestseller INTEGER NOT NULL DEFAULT 0,
  is_pack INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  date_creation VARCHAR(40)
);

CREATE INDEX IF NOT EXISTS idx_articles_famille ON articles(famille_id);
CREATE INDEX IF NOT EXISTS idx_articles_marque ON articles(marque_id);
CREATE INDEX IF NOT EXISTS idx_articles_prix ON articles(prix_vente);
CREATE INDEX IF NOT EXISTS idx_articles_active ON articles(is_active);

CREATE TABLE IF NOT EXISTS commandes (
  id SERIAL PRIMARY KEY,
  numero_commande VARCHAR(40) NOT NULL UNIQUE,
  client_nom VARCHAR(120) NOT NULL,
  client_telephone VARCHAR(40) NOT NULL,
  client_email VARCHAR(120),
  region_id INTEGER,
  ville_id INTEGER,
  ville_nom VARCHAR(120) NOT NULL,
  adresse TEXT NOT NULL,
  notes TEXT,
  mode_paiement VARCHAR(60) NOT NULL DEFAULT 'Paiement à la livraison',
  sous_total NUMERIC(12,2) NOT NULL,
  frais_livraison NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL,
  acompte_requis INTEGER NOT NULL DEFAULT 0,
  statut VARCHAR(40) NOT NULL DEFAULT 'En attente',
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS commande_lignes (
  id SERIAL PRIMARY KEY,
  commande_id INTEGER NOT NULL REFERENCES commandes(id) ON DELETE CASCADE,
  article_id INTEGER NOT NULL,
  code VARCHAR(80),
  libelle VARCHAR(200) NOT NULL,
  prix_unitaire NUMERIC(12,2) NOT NULL,
  quantite INTEGER NOT NULL,
  sous_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS avis_articles (
  id SERIAL PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  auteur_nom VARCHAR(100) NOT NULL,
  note INTEGER NOT NULL,
  commentaire TEXT NOT NULL,
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS demandes_b2b (
  id SERIAL PRIMARY KEY,
  entreprise VARCHAR(150) NOT NULL,
  contact_nom VARCHAR(120) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  email VARCHAR(120) NOT NULL,
  ville VARCHAR(100),
  famille_interet VARCHAR(150),
  quantite_estimee VARCHAR(80),
  message TEXT NOT NULL,
  statut VARCHAR(40) NOT NULL DEFAULT 'Nouvelle',
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS messages_contact (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  email VARCHAR(120),
  sujet VARCHAR(160) NOT NULL,
  numero_commande VARCHAR(40),
  message TEXT NOT NULL,
  statut VARCHAR(40) NOT NULL DEFAULT 'Non lu',
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_articles (
  id INTEGER PRIMARY KEY,
  titre VARCHAR(200) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  categorie VARCHAR(80) NOT NULL,
  resume TEXT NOT NULL,
  contenu TEXT NOT NULL,
  famille_liee_id INTEGER,
  temps_lecture VARCHAR(30) DEFAULT '4 min',
  date_publication VARCHAR(30) NOT NULL
);
