import { Router } from 'express';
import { executeSql, queryAll, queryOne, DB_MODE } from '../db.mjs';
import { createAdminToken, requireAdmin, verifyCredentials } from '../auth.mjs';
import { slugify, detectBrand, extractSpecs } from '../sql-parser.mjs';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
  }
  const token = createAdminToken(username);
  res.json({ token, username });
});

router.use(requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    const [artCnt, famCnt, stockOut, cmdStats, b2bCnt, msgCnt] = await Promise.all([
      queryOne('SELECT COUNT(*) AS cnt FROM articles'),
      queryOne('SELECT COUNT(*) AS cnt FROM familles'),
      queryOne('SELECT COUNT(*) AS cnt FROM articles WHERE stock_reel <= 0 AND is_active = 1'),
      queryOne(`
        SELECT COUNT(*) AS total_cmd,
               COALESCE(SUM(total), 0) AS ca_total,
               SUM(CASE WHEN statut = 'En attente' THEN 1 ELSE 0 END) AS en_attente
        FROM commandes
      `),
      queryOne("SELECT COUNT(*) AS cnt FROM demandes_b2b WHERE statut = 'Nouvelle'"),
      queryOne("SELECT COUNT(*) AS cnt FROM messages_contact WHERE statut = 'Non lu'"),
    ]);

    res.json({
      db_mode: DB_MODE,
      articles_total: Number(artCnt?.cnt || 0),
      familles_total: Number(famCnt?.cnt || 0),
      ruptures_stock: Number(stockOut?.cnt || 0),
      commandes_total: Number(cmdStats?.total_cmd || 0),
      commandes_en_attente: Number(cmdStats?.en_attente || 0),
      ca_total: Number(cmdStats?.ca_total || 0),
      b2b_nouvelles: Number(b2bCnt?.cnt || 0),
      messages_non_lus: Number(msgCnt?.cnt || 0),
    });
  } catch (err) {
    console.error('/api/admin/stats error:', err);
    res.status(500).json({ error: 'Erreur statistiques admin.' });
  }
});

// CRUD Familles
router.get('/familles', async (req, res) => {
  const rows = await queryAll(`
    SELECT f.*, COUNT(a.id) AS nb_articles
    FROM familles f
    LEFT JOIN articles a ON a.famille_id = f.id
    GROUP BY f.id
    ORDER BY f.ordre ASC, f.libelle ASC
  `);
  res.json({ familles: rows.map((r) => ({ ...r, id: Number(r.id), nb_articles: Number(r.nb_articles || 0) })) });
});

router.post('/familles', async (req, res) => {
  try {
    const { libelle, code, groupe_univers, icone, ordre } = req.body || {};
    if (!libelle) return res.status(400).json({ error: 'Le libellé de la famille est requis.' });
    const maxRow = await queryOne('SELECT COALESCE(MAX(id), 105) AS max_id FROM familles');
    const newId = Number(maxRow.max_id) + 1;
    const cleanCode = (code || slugify(libelle).toUpperCase().replace(/-/g, '')).slice(0, 30);
    const slug = `${slugify(libelle)}-${newId}`;
    await executeSql(
      `INSERT INTO familles (id, code, libelle, libelle_ori, slug, groupe_univers, icone, ordre, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [newId, cleanCode, libelle.trim(), libelle.trim(), slug, groupe_univers || 'telephones-batteries', icone || 'package', Number(ordre || newId)]
    );
    const created = await queryOne('SELECT * FROM familles WHERE id = ?', [newId]);
    res.status(201).json({ famille: created });
  } catch (err) {
    res.status(500).json({ error: 'Erreur création famille.' });
  }
});

router.put('/familles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { libelle, groupe_univers, icone, ordre, is_active } = req.body || {};
    await executeSql(
      `UPDATE familles SET libelle = COALESCE(?, libelle),
                           groupe_univers = COALESCE(?, groupe_univers),
                           icone = COALESCE(?, icone),
                           ordre = COALESCE(?, ordre),
                           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [libelle ?? null, groupe_univers ?? null, icone ?? null, ordre !== undefined ? Number(ordre) : null, is_active !== undefined ? (is_active ? 1 : 0) : null, id]
    );
    const updated = await queryOne('SELECT * FROM familles WHERE id = ?', [id]);
    res.json({ famille: updated });
  } catch (err) {
    res.status(500).json({ error: 'Erreur mise à jour famille.' });
  }
});

router.delete('/familles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cnt = await queryOne('SELECT COUNT(*) AS cnt FROM articles WHERE famille_id = ?', [id]);
    if (Number(cnt?.cnt || 0) > 0) {
      return res.status(400).json({ error: `Impossible de supprimer : ${cnt.cnt} articles appartiennent encore à cette famille.` });
    }
    await executeSql('DELETE FROM familles WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur suppression famille.' });
  }
});

// CRUD Articles (inclut prix_achat_ht pour l'admin)
router.get('/articles', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
    const offset = (page - 1) * limit;
    const where = [];
    const params = [];

    if (req.query.q) {
      const q = `%${String(req.query.q).trim().toLowerCase()}%`;
      where.push('(LOWER(a.libelle) LIKE ? OR LOWER(a.code) LIKE ? OR LOWER(COALESCE(a.code_barre, \'\')) LIKE ?)');
      params.push(q, q, q);
    }
    if (req.query.famille_id && req.query.famille_id !== 'all') {
      where.push('a.famille_id = ?');
      params.push(Number(req.query.famille_id));
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const countRow = await queryOne(`SELECT COUNT(*) AS total FROM articles a ${whereSql}`, params);
    const rows = await queryAll(
      `SELECT a.*, f.libelle AS famille_libelle
       FROM articles a JOIN familles f ON f.id = a.famille_id
       ${whereSql}
       ORDER BY a.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      items: rows.map((r) => ({
        ...r,
        id: Number(r.id),
        prix_vente: Number(r.prix_vente),
        prix_ancien: r.prix_ancien ? Number(r.prix_ancien) : null,
        prix_achat_ht: r.prix_achat_ht ? Number(r.prix_achat_ht) : 0,
        stock_reel: Number(r.stock_reel),
        famille_id: Number(r.famille_id),
      })),
      total: Number(countRow?.total || 0),
      page,
      totalPages: Math.max(1, Math.ceil(Number(countRow?.total || 0) / limit)),
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur listing articles admin.' });
  }
});

router.post('/articles', async (req, res) => {
  try {
    const {
      code,
      code_barre,
      libelle,
      description,
      prix_vente,
      prix_ancien,
      prix_achat_ht,
      stock_reel,
      famille_id,
      marque_nom,
      image_url,
      is_featured,
      is_new,
      is_bestseller,
      is_pack,
    } = req.body || {};

    if (!libelle || !prix_vente || !famille_id) {
      return res.status(400).json({ error: 'Libellé, prix de vente et famille sont obligatoires.' });
    }

    const fam = await queryOne('SELECT id, libelle FROM familles WHERE id = ?', [Number(famille_id)]);
    if (!fam) return res.status(400).json({ error: 'Famille invalide.' });

    const maxRow = await queryOne('SELECT COALESCE(MAX(id), 1500) AS max_id FROM articles');
    const newId = Number(maxRow.max_id) + 1;
    const brand = marque_nom || detectBrand(libelle);
    let marqueRow = await queryOne('SELECT id FROM marques WHERE LOWER(nom) = ?', [brand.toLowerCase()]);
    if (!marqueRow) {
      const maxM = await queryOne('SELECT COALESCE(MAX(id), 1) AS max_id FROM marques');
      const mId = Number(maxM.max_id) + 1;
      await executeSql('INSERT INTO marques (id, nom, slug, is_featured) VALUES (?, ?, ?, 0)', [mId, brand, slugify(brand)]);
      marqueRow = { id: mId };
    }

    const slug = `${slugify(libelle)}-${newId}`;
    const specs = extractSpecs(libelle, fam.libelle);
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await executeSql(
      `INSERT INTO articles (
        id, code, code_barre, libelle, slug, description, specs_json,
        prix_vente, prix_ancien, prix_achat_ht, stock_reel,
        famille_id, marque_id, marque_nom, image_url,
        is_featured, is_new, is_bestseller, is_pack, is_active, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        newId,
        code || `ART${newId}`,
        code_barre || null,
        libelle.trim(),
        slug,
        description || `${libelle.trim()} - ${fam.libelle}`,
        JSON.stringify(specs),
        Number(prix_vente),
        prix_ancien ? Number(prix_ancien) : null,
        prix_achat_ht ? Number(prix_achat_ht) : 0,
        Number(stock_reel ?? 10),
        Number(famille_id),
        Number(marqueRow.id),
        brand,
        image_url || null,
        is_featured ? 1 : 0,
        is_new !== undefined ? (is_new ? 1 : 0) : 1,
        is_bestseller ? 1 : 0,
        is_pack ? 1 : 0,
        dt,
      ]
    );
    const created = await queryOne('SELECT * FROM articles WHERE id = ?', [newId]);
    res.status(201).json({ article: created });
  } catch (err) {
    console.error('POST /api/admin/articles error:', err);
    res.status(500).json({ error: 'Erreur création article.' });
  }
});

router.put('/articles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    await executeSql(
      `UPDATE articles SET
        libelle = COALESCE(?, libelle),
        code = COALESCE(?, code),
        code_barre = COALESCE(?, code_barre),
        description = COALESCE(?, description),
        prix_vente = COALESCE(?, prix_vente),
        prix_ancien = ?,
        prix_achat_ht = COALESCE(?, prix_achat_ht),
        stock_reel = COALESCE(?, stock_reel),
        famille_id = COALESCE(?, famille_id),
        marque_nom = COALESCE(?, marque_nom),
        image_url = ?,
        is_featured = COALESCE(?, is_featured),
        is_new = COALESCE(?, is_new),
        is_bestseller = COALESCE(?, is_bestseller),
        is_pack = COALESCE(?, is_pack),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [
        b.libelle ?? null,
        b.code ?? null,
        b.code_barre ?? null,
        b.description ?? null,
        b.prix_vente !== undefined ? Number(b.prix_vente) : null,
        b.prix_ancien !== undefined && b.prix_ancien !== '' && b.prix_ancien !== null ? Number(b.prix_ancien) : null,
        b.prix_achat_ht !== undefined ? Number(b.prix_achat_ht) : null,
        b.stock_reel !== undefined ? Number(b.stock_reel) : null,
        b.famille_id !== undefined ? Number(b.famille_id) : null,
        b.marque_nom ?? null,
        b.image_url || null,
        b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : null,
        b.is_new !== undefined ? (b.is_new ? 1 : 0) : null,
        b.is_bestseller !== undefined ? (b.is_bestseller ? 1 : 0) : null,
        b.is_pack !== undefined ? (b.is_pack ? 1 : 0) : null,
        b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
        id,
      ]
    );
    const updated = await queryOne('SELECT * FROM articles WHERE id = ?', [id]);
    res.json({ article: updated });
  } catch (err) {
    console.error('PUT /api/admin/articles error:', err);
    res.status(500).json({ error: 'Erreur modification article.' });
  }
});

router.delete('/articles/:id', async (req, res) => {
  try {
    await executeSql('DELETE FROM articles WHERE id = ?', [Number(req.params.id)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur suppression article.' });
  }
});

// Commandes
router.get('/commandes', async (req, res) => {
  const commandes = await queryAll('SELECT * FROM commandes ORDER BY id DESC LIMIT 100');
  const withLines = await Promise.all(
    commandes.map(async (c) => ({
      ...c,
      sous_total: Number(c.sous_total),
      frais_livraison: Number(c.frais_livraison),
      total: Number(c.total),
      lignes: await queryAll('SELECT * FROM commande_lignes WHERE commande_id = ?', [c.id]),
    }))
  );
  res.json({ commandes: withLines });
});

router.patch('/commandes/:id/statut', async (req, res) => {
  const { statut } = req.body || {};
  const allowed = ['En attente', 'Confirmée', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'];
  if (!allowed.includes(statut)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }
  await executeSql('UPDATE commandes SET statut = ? WHERE id = ?', [statut, Number(req.params.id)]);
  res.json({ ok: true });
});

// B2B & Messages
router.get('/b2b', async (req, res) => {
  const demandes = await queryAll('SELECT * FROM demandes_b2b ORDER BY id DESC LIMIT 100');
  res.json({ demandes });
});

router.get('/messages', async (req, res) => {
  const messages = await queryAll('SELECT * FROM messages_contact ORDER BY id DESC LIMIT 100');
  res.json({ messages });
});

router.put('/parametres', async (req, res) => {
  const updates = req.body || {};
  for (const [cle, valeur] of Object.entries(updates)) {
    await executeSql(
      'INSERT INTO parametres_site (cle, valeur) VALUES (?, ?) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur',
      [cle, String(valeur)]
    );
  }
  res.json({ ok: true });
});

export default router;

