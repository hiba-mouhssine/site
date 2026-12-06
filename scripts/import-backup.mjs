import fs from 'node:fs';
import path from 'node:path';
import { parseBackupSql } from '../server/sql-parser.mjs';
import {
  POSTGRES_SCHEMA,
  getDefaultBlogPosts,
  getDefaultParams,
  ensureDatabaseSeeded,
  queryOne,
} from '../server/db.mjs';

function sqlLit(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  return "'" + String(val).replace(/'/g, "''") + "'";
}

function generatePostgreSqlFiles(parsed) {
  const dbDir = path.resolve(process.cwd(), 'database');
  fs.mkdirSync(dbDir, { recursive: true });

  fs.writeFileSync(path.join(dbDir, 'schema_postgresql.sql'), POSTGRES_SCHEMA.trim() + '\n', 'utf8');

  const lines = [
    '-- Seed PostgreSQL généré automatiquement depuis backup.sql',
    `-- Boutique: ${parsed.storeName} | ${parsed.familles.length} familles | ${parsed.articles.length} articles | ${parsed.villes.length} villes`,
    'BEGIN;',
    '',
  ];

  for (const [k, v] of getDefaultParams(parsed.storeName)) {
    lines.push(
      `INSERT INTO parametres_site (cle, valeur) VALUES (${sqlLit(k)}, ${sqlLit(v)}) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur;`
    );
  }
  lines.push('');

  for (const r of parsed.regions) {
    lines.push(
      `INSERT INTO regions (id, libelle, tarif_livraison) VALUES (${r.id}, ${sqlLit(r.libelle)}, ${r.tarif_livraison}) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle;`
    );
  }
  lines.push('');

  for (const v of parsed.villes) {
    lines.push(
      `INSERT INTO villes (id, libelle, region_id, tarif_livraison, delai_livraison) VALUES (${v.id}, ${sqlLit(v.libelle)}, ${v.region_id}, ${v.tarif_livraison}, ${sqlLit(v.delai_livraison)}) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle;`
    );
  }
  lines.push('');

  for (const f of parsed.familles) {
    lines.push(
      `INSERT INTO familles (id, code, libelle, libelle_ori, slug, groupe_univers, icone, ordre, is_active) VALUES (${f.id}, ${sqlLit(f.code)}, ${sqlLit(f.libelle)}, ${sqlLit(f.libelle_ori)}, ${sqlLit(f.slug)}, ${sqlLit(f.groupe_univers)}, ${sqlLit(f.icone)}, ${f.ordre}, ${f.is_active}) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle, slug = EXCLUDED.slug;`
    );
  }
  lines.push('');

  for (const m of parsed.marques) {
    lines.push(
      `INSERT INTO marques (id, nom, slug, is_featured) VALUES (${m.id}, ${sqlLit(m.nom)}, ${sqlLit(m.slug)}, ${m.is_featured}) ON CONFLICT (id) DO UPDATE SET nom = EXCLUDED.nom;`
    );
  }
  lines.push('');

  for (const a of parsed.articles) {
    lines.push(
      `INSERT INTO articles (id, code, code_barre, libelle, slug, description, specs_json, prix_vente, prix_ancien, prix_achat_ht, stock_reel, famille_id, marque_id, marque_nom, image_url, is_featured, is_new, is_bestseller, is_pack, is_active, date_creation) VALUES (${a.id}, ${sqlLit(a.code)}, ${sqlLit(a.code_barre)}, ${sqlLit(a.libelle)}, ${sqlLit(a.slug)}, ${sqlLit(a.description)}, ${sqlLit(a.specs_json)}, ${a.prix_vente}, ${sqlLit(a.prix_ancien)}, ${sqlLit(a.prix_achat_ht)}, ${a.stock_reel}, ${a.famille_id}, ${sqlLit(a.marque_id)}, ${sqlLit(a.marque_nom)}, ${sqlLit(a.image_url)}, ${a.is_featured}, ${a.is_new}, ${a.is_bestseller}, ${a.is_pack}, ${a.is_active}, ${sqlLit(a.date_creation)}) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle, prix_vente = EXCLUDED.prix_vente, stock_reel = EXCLUDED.stock_reel;`
    );
  }
  lines.push('');

  for (const b of getDefaultBlogPosts()) {
    lines.push(
      `INSERT INTO blog_articles (id, titre, slug, categorie, resume, contenu, famille_liee_id, temps_lecture, date_publication) VALUES (${b.id}, ${sqlLit(b.titre)}, ${sqlLit(b.slug)}, ${sqlLit(b.categorie)}, ${sqlLit(b.resume)}, ${sqlLit(b.contenu)}, ${sqlLit(b.famille_liee_id)}, ${sqlLit(b.temps_lecture)}, ${sqlLit(b.date_publication)}) ON CONFLICT (id) DO UPDATE SET titre = EXCLUDED.titre;`
    );
  }

  lines.push('', 'COMMIT;', '');
  fs.writeFileSync(path.join(dbDir, 'seed_postgresql.sql'), lines.join('\n'), 'utf8');
  return dbDir;
}

async function main() {
  const parsed = parseBackupSql();
  const dbDir = generatePostgreSqlFiles(parsed);
  console.log(`Fichiers PostgreSQL générés dans ${dbDir}:`);
  console.log(` - schema_postgresql.sql`);
  console.log(` - seed_postgresql.sql (${parsed.familles.length} familles, ${parsed.articles.length} articles, ${parsed.marques.length} marques, ${parsed.regions.length} régions, ${parsed.villes.length} villes)`);

  // Réinitialiser SQLite proprement si relancé manuellement (uniquement si pas de DATABASE_URL)
  if (!process.env.DATABASE_URL) {
    const sqliteFile = path.resolve(process.cwd(), 'data', 'badrphone.sqlite');
    if (fs.existsSync(sqliteFile)) fs.unlinkSync(sqliteFile);
  }

  const res = await ensureDatabaseSeeded();
  const famCount = await queryOne('SELECT COUNT(*) AS cnt FROM familles');
  const artCount = await queryOne('SELECT COUNT(*) AS cnt FROM articles');
  const villeTest = await queryOne('SELECT libelle FROM villes WHERE id = 1');
  console.log('Base active initialisée:', {
    mode: res.mode,
    familles: Number(famCount?.cnt),
    articles: Number(artCount?.cnt),
    exempleVilleUTF8: villeTest?.libelle,
  });
}

main().catch((err) => {
  console.error('Erreur import-backup:', err);
  process.exit(1);
});

