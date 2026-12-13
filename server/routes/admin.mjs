import crypto from 'node:crypto';
import { Router } from 'express';
import { executeSql, queryAll, queryOne, DB_MODE } from '../db.mjs';
import {
  ADMIN_COOKIE_NAME,
  checkAdminRateLimit,
  clearAdminLoginFailures,
  clearAdminSessionCookie,
  createAdminToken,
  getClientIp,
  hashPassword,
  parseCookies,
  recordAdminLoginFailure,
  requireAdmin,
  setAdminSessionCookie,
  verifyAdminAccessKey,
  verifyAdminToken,
  verifyCredentials,
} from '../auth.mjs';
import { slugify, detectBrand, extractSpecs } from '../sql-parser.mjs';

const router = Router();

router.get('/portal/:secretKey', (req, res) => {
  if (!verifyAdminAccessKey(req.params.secretKey)) {
    return res.status(404).json({ error: 'Not found' });
  }
  const cookies = parseCookies(req);
  const user = verifyAdminToken(cookies[ADMIN_COOKIE_NAME]);
  res.json({
    valid: true,
    authenticated: Boolean(user),
    username: user?.sub || null,
  });
});

router.post('/login', (req, res) => {
  const { username, password, access_key } = req.body || {};
  if (!verifyAdminAccessKey(access_key)) {
    return res.status(404).json({ error: 'Not found' });
  }

  const ip = getClientIp(req);
  const rate = checkAdminRateLimit(ip);
  if (rate.blocked) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    const mins = Math.max(1, Math.ceil(rate.retryAfterSec / 60));
    return res.status(429).json({
      error: `Trop de tentatives. Réessayez dans ${mins} minute(s).`,
      retryAfterSec: rate.retryAfterSec,
    });
  }

  if (!verifyCredentials(username, password)) {
    const fail = recordAdminLoginFailure(ip);
    if (fail.blocked) {
      res.setHeader('Retry-After', String(fail.retryAfterSec));
      const mins = Math.max(1, Math.ceil(fail.retryAfterSec / 60));
      return res.status(429).json({
        error: `Trop de tentatives. Compte bloqué pendant ${mins} minute(s).`,
        retryAfterSec: fail.retryAfterSec,
      });
    }
    return res.status(401).json({
      error: `Identifiant ou mot de passe incorrect. (${fail.remaining} essai(s) restant(s))`,
      remaining: fail.remaining,
    });
  }

  clearAdminLoginFailures(ip);
  const token = createAdminToken(username);
  setAdminSessionCookie(req, res, token);
  res.json({ ok: true, username });
});

router.post('/logout', (req, res) => {
  clearAdminSessionCookie(req, res);
  res.json({ ok: true });
});

router.use(requireAdmin);

router.get('/me', (req, res) => {
  res.json({ authenticated: true, username: req.admin.sub });
});

router.get('/stats', async (req, res) => {
  try {
    const [artCnt, famCnt, stockOut, promoCnt, cmdStats, b2bCnt, msgCnt, techCnt, unpaidCnt] = await Promise.all([
      queryOne('SELECT COUNT(*) AS cnt FROM articles'),
      queryOne('SELECT COUNT(*) AS cnt FROM familles'),
      queryOne('SELECT COUNT(*) AS cnt FROM articles WHERE stock_reel <= 0 AND is_active = 1'),
      queryOne('SELECT COUNT(*) AS cnt FROM articles WHERE prix_ancien IS NOT NULL AND prix_ancien > prix_vente AND is_active = 1'),
      queryOne(`
        SELECT COUNT(*) AS total_cmd,
               COALESCE(SUM(total), 0) AS ca_total,
               SUM(CASE WHEN statut = 'En attente' THEN 1 ELSE 0 END) AS en_attente,
               SUM(CASE WHEN COALESCE(is_archived, 0) = 0 THEN 1 ELSE 0 END) AS actives,
               SUM(CASE WHEN COALESCE(is_archived, 0) = 1 THEN 1 ELSE 0 END) AS archivees
        FROM commandes
      `),
      queryOne("SELECT COUNT(*) AS cnt FROM demandes_b2b WHERE statut = 'Nouvelle'"),
      queryOne("SELECT COUNT(*) AS cnt FROM messages_contact WHERE statut = 'Non lu'"),
      queryOne('SELECT COUNT(*) AS cnt FROM techniciens'),
      queryOne("SELECT COUNT(*) AS cnt FROM commandes WHERE COALESCE(statut_paiement, 'Non payée') != 'Payée'"),
    ]);

    res.json({
      db_mode: DB_MODE,
      articles_total: Number(artCnt?.cnt || 0),
      familles_total: Number(famCnt?.cnt || 0),
      ruptures_stock: Number(stockOut?.cnt || 0),
      promos_total: Number(promoCnt?.cnt || 0),
      commandes_total: Number(cmdStats?.total_cmd || 0),
      commandes_actives: Number(cmdStats?.actives || 0),
      commandes_archivees: Number(cmdStats?.archivees || 0),
      commandes_en_attente: Number(cmdStats?.en_attente || 0),
      ca_total: Number(cmdStats?.ca_total || 0),
      b2b_nouvelles: Number(b2bCnt?.cnt || 0),
      messages_non_lus: Number(msgCnt?.cnt || 0),
      techniciens_total: Number(techCnt?.cnt || 0),
      commandes_non_payees: Number(unpaidCnt?.cnt || 0),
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
        prix_technicien: r.prix_technicien !== null && r.prix_technicien !== undefined ? Number(r.prix_technicien) : null,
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
      prix_technicien,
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
        prix_vente, prix_ancien, prix_technicien, prix_achat_ht, stock_reel,
        famille_id, marque_id, marque_nom, image_url,
        is_featured, is_new, is_bestseller, is_pack, is_active, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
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
        prix_technicien !== undefined && prix_technicien !== '' && prix_technicien !== null ? Number(prix_technicien) : null,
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
        prix_technicien = ?,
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
        b.prix_technicien !== undefined && b.prix_technicien !== '' && b.prix_technicien !== null ? Number(b.prix_technicien) : null,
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

// Promotions
router.get('/promotions', async (req, res) => {
  try {
    const rows = await queryAll(`
      SELECT a.*, f.libelle AS famille_libelle
      FROM articles a
      JOIN familles f ON f.id = a.famille_id
      WHERE a.prix_ancien IS NOT NULL AND a.prix_ancien > a.prix_vente
      ORDER BY a.id DESC
    `);
    res.json({
      items: rows.map((r) => {
        const pv = Number(r.prix_vente || 0);
        const pa = Number(r.prix_ancien || 0);
        return {
          ...r,
          id: Number(r.id),
          prix_vente: pv,
          prix_ancien: pa,
          discount_percent: pa > pv ? Math.round(((pa - pv) / pa) * 100) : 0,
          stock_reel: Number(r.stock_reel || 0),
          famille_id: Number(r.famille_id),
        };
      }),
    });
  } catch (err) {
    console.error('GET /api/admin/promotions error:', err);
    res.status(500).json({ error: 'Erreur chargement promotions.' });
  }
});

router.patch('/articles/:id/promo', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const current = await queryOne('SELECT * FROM articles WHERE id = ?', [id]);
    if (!current) return res.status(404).json({ error: 'Produit introuvable.' });

    const { remove, discount_percent, prix_vente, prix_ancien } = req.body || {};

    if (remove) {
      const restored = current.prix_ancien ? Number(current.prix_ancien) : Number(current.prix_vente);
      await executeSql('UPDATE articles SET prix_vente = ?, prix_ancien = NULL WHERE id = ?', [restored, id]);
    } else if (discount_percent !== undefined && discount_percent !== '' && (prix_vente === undefined || prix_vente === '')) {
      const pct = Number(discount_percent);
      if (!Number.isFinite(pct) || pct <= 0 || pct >= 95) {
        return res.status(400).json({ error: 'Pourcentage invalide (1 à 94%).' });
      }
      const base =
        current.prix_ancien && Number(current.prix_ancien) > Number(current.prix_vente)
          ? Number(current.prix_ancien)
          : Number(current.prix_vente);
      const newPrice = Math.max(1, Math.round(base * (1 - pct / 100) * 100) / 100);
      await executeSql('UPDATE articles SET prix_ancien = ?, prix_vente = ? WHERE id = ?', [base, newPrice, id]);
    } else {
      const pv = Number(prix_vente);
      const pa = prix_ancien !== undefined && prix_ancien !== ''
        ? Number(prix_ancien)
        : current.prix_ancien && Number(current.prix_ancien) > pv
        ? Number(current.prix_ancien)
        : Number(current.prix_vente);
      if (!Number.isFinite(pv) || pv <= 0 || !Number.isFinite(pa) || pa <= pv) {
        return res.status(400).json({ error: 'Le prix promo doit être strictement inférieur à l’ancien prix.' });
      }
      await executeSql('UPDATE articles SET prix_ancien = ?, prix_vente = ? WHERE id = ?', [pa, pv, id]);
    }

    const updated = await queryOne('SELECT * FROM articles WHERE id = ?', [id]);
    res.json({ ok: true, article: updated });
  } catch (err) {
    console.error('PATCH /api/admin/articles/:id/promo error:', err);
    res.status(500).json({ error: 'Erreur mise à jour promotion.' });
  }
});

// Commandes
router.get('/commandes', async (req, res) => {
  const commandes = await queryAll(`
    SELECT c.*, t.nom AS technicien_nom, t.boutique_nom AS technicien_boutique, t.telephone AS technicien_telephone
    FROM commandes c
    LEFT JOIN techniciens t ON t.id = c.technicien_id
    ORDER BY c.id DESC LIMIT 300
  `);
  const withLines = await Promise.all(
    commandes.map(async (c) => {
      const total = Number(c.total || 0);
      const paye = Number(c.montant_paye || 0);
      return {
        ...c,
        id: Number(c.id),
        technicien_id: c.technicien_id ? Number(c.technicien_id) : null,
        sous_total: Number(c.sous_total),
        frais_livraison: Number(c.frais_livraison),
        total,
        montant_paye: paye,
        reste_a_payer: Math.max(0, Math.round((total - paye) * 100) / 100),
        statut_paiement: c.statut_paiement || 'Non payée',
        is_archived: Boolean(Number(c.is_archived)),
        lignes: await queryAll('SELECT * FROM commande_lignes WHERE commande_id = ?', [c.id]),
      };
    })
  );
  res.json({ commandes: withLines });
});

router.patch('/commandes/:id/statut', async (req, res) => {
  const { statut } = req.body || {};
  const allowed = ['En attente', 'Confirmée', 'En préparation', 'Expédiée', 'Livrée', 'Annulée'];
  if (!allowed.includes(statut)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }
  const id = Number(req.params.id);
  const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
  if (statut === 'Livrée') {
    await executeSql('UPDATE commandes SET statut = ?, is_archived = 1, archived_at = ? WHERE id = ?', [statut, dt, id]);
  } else {
    await executeSql('UPDATE commandes SET statut = ? WHERE id = ?', [statut, id]);
  }
  res.json({ ok: true, is_archived: statut === 'Livrée' });
});

router.patch('/commandes/:id/archive', async (req, res) => {
  const id = Number(req.params.id);
  const archived = Boolean(req.body?.is_archived);
  const dt = archived ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null;
  await executeSql('UPDATE commandes SET is_archived = ?, archived_at = ? WHERE id = ?', [archived ? 1 : 0, dt, id]);
  res.json({ ok: true, is_archived: archived });
});

router.patch('/commandes/:id/paiement', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const cmd = await queryOne('SELECT * FROM commandes WHERE id = ?', [id]);
    if (!cmd) return res.status(404).json({ error: 'Commande introuvable.' });

    const { statut_paiement, montant_paye } = req.body || {};
    const allowed = ['Non payée', 'Partiellement payée', 'Payée'];
    if (!allowed.includes(statut_paiement)) {
      return res.status(400).json({ error: 'Statut de paiement invalide.' });
    }

    const total = Number(cmd.total || 0);
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    let resolvedPaid = 0;
    let resolvedDate = null;

    if (statut_paiement === 'Payée') {
      resolvedPaid = total;
      resolvedDate = dt;
    } else if (statut_paiement === 'Partiellement payée') {
      const m = Number(montant_paye || 0);
      resolvedPaid = Math.min(total, Math.max(0, Math.round(m * 100) / 100));
      resolvedDate = resolvedPaid > 0 ? dt : null;
    }

    await executeSql(
      'UPDATE commandes SET statut_paiement = ?, montant_paye = ?, date_paiement = ? WHERE id = ?',
      [statut_paiement, resolvedPaid, resolvedDate, id]
    );
    res.json({ ok: true, statut_paiement, montant_paye: resolvedPaid, date_paiement: resolvedDate });
  } catch (err) {
    console.error('PATCH /api/admin/commandes/:id/paiement error:', err);
    res.status(500).json({ error: 'Erreur mise à jour paiement.' });
  }
});

// CRUD Techniciens (créés uniquement par l'admin)
router.get('/techniciens', async (req, res) => {
  try {
    const rows = await queryAll(`
      SELECT t.id, t.nom, t.boutique_nom, t.telephone, t.ville, t.adresse, t.remise_defaut, t.access_token, t.is_active, t.date_creation,
             COUNT(c.id) AS nb_commandes,
             COALESCE(SUM(c.total), 0) AS total_commandes,
             COALESCE(SUM(c.montant_paye), 0) AS total_paye
      FROM techniciens t
      LEFT JOIN commandes c ON c.technicien_id = t.id
      GROUP BY t.id
      ORDER BY t.id DESC
    `);
    res.json({
      techniciens: rows.map((t) => {
        const tot = Number(t.total_commandes || 0);
        const paye = Number(t.total_paye || 0);
        return {
          ...t,
          id: Number(t.id),
          remise_defaut: Number(t.remise_defaut || 0),
          is_active: Boolean(Number(t.is_active)),
          nb_commandes: Number(t.nb_commandes || 0),
          total_commandes: tot,
          total_paye: paye,
          reste_a_payer: Math.max(0, Math.round((tot - paye) * 100) / 100),
        };
      }),
    });
  } catch (err) {
    console.error('GET /api/admin/techniciens error:', err);
    res.status(500).json({ error: 'Erreur chargement techniciens.' });
  }
});

router.post('/techniciens', async (req, res) => {
  try {
    const { nom, boutique_nom, telephone, ville, adresse, password, remise_defaut } = req.body || {};
    if (!nom || !telephone || !password) {
      return res.status(400).json({ error: 'Nom, téléphone et mot de passe sont obligatoires.' });
    }
    const cleanPhone = String(telephone).trim();
    const existing = await queryOne('SELECT id FROM techniciens WHERE telephone = ?', [cleanPhone]);
    if (existing) {
      return res.status(400).json({ error: 'Un compte technicien existe déjà avec ce numéro.' });
    }
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const passHash = hashPassword(password);
    const remise = Math.min(90, Math.max(0, Number(remise_defaut || 0)));
    const accessToken = crypto.randomBytes(12).toString('hex');

    const info = await executeSql(
      `INSERT INTO techniciens (nom, boutique_nom, telephone, ville, adresse, password_hash, remise_defaut, access_token, is_active, date_creation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        String(nom).trim().slice(0, 120),
        boutique_nom ? String(boutique_nom).trim().slice(0, 150) : null,
        cleanPhone.slice(0, 40),
        ville ? String(ville).trim().slice(0, 100) : 'Agadir',
        adresse ? String(adresse).trim().slice(0, 300) : null,
        passHash,
        remise,
        accessToken,
        dt,
      ]
    );
    const created = await queryOne(
      'SELECT id, nom, boutique_nom, telephone, ville, adresse, remise_defaut, access_token, is_active, date_creation FROM techniciens WHERE id = ?',
      [info.lastInsertRowid || (await queryOne('SELECT id FROM techniciens WHERE telephone = ?', [cleanPhone])).id]
    );
    res.status(201).json({ technicien: created });
  } catch (err) {
    console.error('POST /api/admin/techniciens error:', err);
    res.status(500).json({ error: 'Erreur création compte technicien.' });
  }
});

router.put('/techniciens/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const existing = await queryOne('SELECT * FROM techniciens WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Technicien introuvable.' });

    const newHash = b.password && String(b.password).trim() ? hashPassword(String(b.password).trim()) : existing.password_hash;
    await executeSql(
      `UPDATE techniciens SET
        nom = COALESCE(?, nom),
        boutique_nom = COALESCE(?, boutique_nom),
        telephone = COALESCE(?, telephone),
        ville = COALESCE(?, ville),
        adresse = COALESCE(?, adresse),
        remise_defaut = COALESCE(?, remise_defaut),
        is_active = COALESCE(?, is_active),
        password_hash = ?
       WHERE id = ?`,
      [
        b.nom ?? null,
        b.boutique_nom ?? null,
        b.telephone ? String(b.telephone).trim() : null,
        b.ville ?? null,
        b.adresse ?? null,
        b.remise_defaut !== undefined && b.remise_defaut !== '' ? Math.min(90, Math.max(0, Number(b.remise_defaut))) : null,
        b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
        newHash,
        id,
      ]
    );
    const updated = await queryOne(
      'SELECT id, nom, boutique_nom, telephone, ville, adresse, remise_defaut, access_token, is_active, date_creation FROM techniciens WHERE id = ?',
      [id]
    );
    res.json({ technicien: updated });
  } catch (err) {
    console.error('PUT /api/admin/techniciens error:', err);
    res.status(500).json({ error: 'Erreur modification technicien.' });
  }
});

router.post('/techniciens/:id/regenerate-link', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT id FROM techniciens WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Technicien introuvable.' });
    const accessToken = crypto.randomBytes(12).toString('hex');
    await executeSql('UPDATE techniciens SET access_token = ? WHERE id = ?', [accessToken, id]);
    res.json({ ok: true, access_token: accessToken });
  } catch (err) {
    res.status(500).json({ error: 'Erreur régénération du lien.' });
  }
});

router.delete('/techniciens/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const hasOrders = await queryOne('SELECT COUNT(*) AS cnt FROM commandes WHERE technicien_id = ?', [id]);
    if (Number(hasOrders?.cnt || 0) > 0) {
      await executeSql('UPDATE techniciens SET is_active = 0 WHERE id = ?', [id]);
      return res.json({ ok: true, disabledOnly: true });
    }
    await executeSql('DELETE FROM techniciens WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur suppression technicien.' });
  }
});

const ALLOWED_FLARE_THEMES = ['crimson', 'amber', 'royal', 'emerald'];

function formatFlare(f) {
  if (!f) return null;
  return {
    id: Number(f.id),
    badge_fr: f.badge_fr || 'PROMO FLASH',
    badge_ary: f.badge_ary || 'برومو فلاش',
    titre_fr: f.titre_fr,
    titre_ary: f.titre_ary || '',
    sous_titre_fr: f.sous_titre_fr || '',
    sous_titre_ary: f.sous_titre_ary || '',
    cta_fr: f.cta_fr || 'Profiter des promos',
    cta_ary: f.cta_ary || 'استافد من التخفيضات',
    cta_link: f.cta_link || '/boutique?promo=1',
    image_url: f.image_url || '',
    theme: ALLOWED_FLARE_THEMES.includes(f.theme) ? f.theme : 'crimson',
    is_active: Boolean(Number(f.is_active)),
    is_default: Boolean(Number(f.is_default)),
    ordre: Number(f.ordre || 1),
    date_creation: f.date_creation,
  };
}

router.get('/promo-flares', async (req, res) => {
  try {
    const rows = await queryAll('SELECT * FROM promo_flares ORDER BY is_default DESC, ordre ASC, id ASC');
    res.json({ flares: rows.map(formatFlare) });
  } catch (err) {
    console.error('GET /api/admin/promo-flares error:', err);
    res.status(500).json({ error: 'Erreur chargement des bannières promo.' });
  }
});

router.post('/promo-flares', async (req, res) => {
  try {
    const b = req.body || {};
    const titreFr = String(b.titre_fr || '').trim();
    if (!titreFr) {
      return res.status(400).json({ error: 'Le titre en français est obligatoire.' });
    }
    const theme = ALLOWED_FLARE_THEMES.includes(b.theme) ? b.theme : 'crimson';
    const ctaLink = String(b.cta_link || '/boutique?promo=1').trim().slice(0, 255) || '/boutique?promo=1';
    const wantsDefault = Boolean(b.is_default);
    const hasDefaultRow = await queryOne('SELECT id FROM promo_flares WHERE is_default = 1 LIMIT 1');
    const isActive = wantsDefault ? 1 : b.is_active === undefined ? 1 : b.is_active ? 1 : 0;
    const isDefault = wantsDefault || (isActive === 1 && !hasDefaultRow) ? 1 : 0;

    if (isDefault === 1) {
      await executeSql('UPDATE promo_flares SET is_default = 0');
    }

    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const ordre = Math.max(1, Number(b.ordre || 1));
    const info = await executeSql(
      `INSERT INTO promo_flares (
        badge_fr, badge_ary, titre_fr, titre_ary, sous_titre_fr, sous_titre_ary,
        cta_fr, cta_ary, cta_link, image_url, theme, is_active, is_default, ordre, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(b.badge_fr || 'PROMO FLASH').trim().slice(0, 100) || 'PROMO FLASH',
        String(b.badge_ary || 'برومو فلاش').trim().slice(0, 100),
        titreFr.slice(0, 200),
        String(b.titre_ary || '').trim().slice(0, 200),
        String(b.sous_titre_fr || '').trim().slice(0, 600),
        String(b.sous_titre_ary || '').trim().slice(0, 600),
        String(b.cta_fr || 'Profiter des promos').trim().slice(0, 100) || 'Profiter des promos',
        String(b.cta_ary || 'استافد من التخفيضات').trim().slice(0, 100),
        ctaLink,
        String(b.image_url || '').trim().slice(0, 500),
        theme,
        isActive,
        isDefault,
        ordre,
        dt,
      ]
    );
    const createdId = info.lastInsertRowid || (await queryOne('SELECT id FROM promo_flares ORDER BY id DESC LIMIT 1'))?.id;
    const created = await queryOne('SELECT * FROM promo_flares WHERE id = ?', [createdId]);
    res.status(201).json({ flare: formatFlare(created) });
  } catch (err) {
    console.error('POST /api/admin/promo-flares error:', err);
    res.status(500).json({ error: 'Erreur création bannière promo.' });
  }
});

router.put('/promo-flares/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM promo_flares WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Bannière promo introuvable.' });

    const b = req.body || {};
    const theme = b.theme !== undefined ? (ALLOWED_FLARE_THEMES.includes(b.theme) ? b.theme : existing.theme) : existing.theme;
    const nextIsActiveRaw = b.is_active !== undefined ? (b.is_active ? 1 : 0) : Number(existing.is_active);
    let nextIsActive = nextIsActiveRaw;
    let nextIsDefault = b.is_default !== undefined ? (b.is_default ? 1 : 0) : Number(existing.is_default);

    if (nextIsActive === 0 && b.is_default !== true) {
      nextIsDefault = 0;
    } else if (nextIsDefault === 1) {
      await executeSql('UPDATE promo_flares SET is_default = 0 WHERE id != ?', [id]);
      nextIsActive = 1;
    }

    await executeSql(
      `UPDATE promo_flares SET
        badge_fr = ?,
        badge_ary = ?,
        titre_fr = ?,
        titre_ary = ?,
        sous_titre_fr = ?,
        sous_titre_ary = ?,
        cta_fr = ?,
        cta_ary = ?,
        cta_link = ?,
        image_url = ?,
        theme = ?,
        is_active = ?,
        is_default = ?,
        ordre = ?
       WHERE id = ?`,
      [
        b.badge_fr !== undefined ? String(b.badge_fr || 'PROMO FLASH').trim().slice(0, 100) || 'PROMO FLASH' : existing.badge_fr,
        b.badge_ary !== undefined ? String(b.badge_ary || '').trim().slice(0, 100) : existing.badge_ary,
        b.titre_fr !== undefined ? String(b.titre_fr || existing.titre_fr).trim().slice(0, 200) || existing.titre_fr : existing.titre_fr,
        b.titre_ary !== undefined ? String(b.titre_ary || '').trim().slice(0, 200) : existing.titre_ary,
        b.sous_titre_fr !== undefined ? String(b.sous_titre_fr || '').trim().slice(0, 600) : existing.sous_titre_fr,
        b.sous_titre_ary !== undefined ? String(b.sous_titre_ary || '').trim().slice(0, 600) : existing.sous_titre_ary,
        b.cta_fr !== undefined ? String(b.cta_fr || 'Profiter des promos').trim().slice(0, 100) || 'Profiter des promos' : existing.cta_fr,
        b.cta_ary !== undefined ? String(b.cta_ary || '').trim().slice(0, 100) : existing.cta_ary,
        b.cta_link !== undefined ? String(b.cta_link || '/boutique?promo=1').trim().slice(0, 255) || '/boutique?promo=1' : existing.cta_link,
        b.image_url !== undefined ? String(b.image_url || '').trim().slice(0, 500) : existing.image_url,
        theme,
        nextIsActive,
        nextIsDefault,
        b.ordre !== undefined ? Math.max(1, Number(b.ordre || 1)) : Number(existing.ordre || 1),
        id,
      ]
    );
    const updated = await queryOne('SELECT * FROM promo_flares WHERE id = ?', [id]);
    res.json({ flare: formatFlare(updated) });
  } catch (err) {
    console.error('PUT /api/admin/promo-flares error:', err);
    res.status(500).json({ error: 'Erreur mise à jour bannière promo.' });
  }
});

router.patch('/promo-flares/:id/default', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT id FROM promo_flares WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Bannière promo introuvable.' });
    await executeSql('UPDATE promo_flares SET is_default = 0');
    await executeSql('UPDATE promo_flares SET is_default = 1, is_active = 1 WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/admin/promo-flares/:id/default error:', err);
    res.status(500).json({ error: 'Erreur définition bannière par défaut.' });
  }
});

router.delete('/promo-flares/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    await executeSql('DELETE FROM promo_flares WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/promo-flares error:', err);
    res.status(500).json({ error: 'Erreur suppression bannière promo.' });
  }
});

// B2B, Réclamations Techniciens & Messages
router.get('/reclamations', async (req, res) => {
  try {
    const rows = await queryAll(`
      SELECT r.*, t.nom AS tech_nom, t.boutique_nom AS tech_boutique, t.telephone AS tech_telephone
      FROM technicien_reclamations r
      LEFT JOIN techniciens t ON t.id = r.technicien_id
      ORDER BY r.id DESC LIMIT 150
    `);
    res.json({
      reclamations: rows.map((r) => ({
        ...r,
        id: Number(r.id),
        technicien_id: Number(r.technicien_id),
        commande_id: r.commande_id ? Number(r.commande_id) : null,
      })),
    });
  } catch (err) {
    console.error('GET /api/admin/reclamations error:', err);
    res.status(500).json({ error: 'Erreur chargement réclamations techniciens.' });
  }
});

router.patch('/reclamations/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM technicien_reclamations WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Réclamation introuvable.' });

    const { statut, reponse_admin } = req.body || {};
    const allowed = ['En attente', 'En cours', 'Résolue', 'Refusée'];
    const nextStatut = statut !== undefined ? (allowed.includes(statut) ? statut : null) : existing.statut;
    if (!nextStatut) return res.status(400).json({ error: 'Statut invalide.' });

    const nextReply = reponse_admin !== undefined ? String(reponse_admin || '').trim().slice(0, 2000) : existing.reponse_admin;
    await executeSql('UPDATE technicien_reclamations SET statut = ?, reponse_admin = ? WHERE id = ?', [
      nextStatut,
      nextReply || null,
      id,
    ]);
    const updated = await queryOne('SELECT * FROM technicien_reclamations WHERE id = ?', [id]);
    res.json({
      ok: true,
      reclamation: {
        ...updated,
        id: Number(updated.id),
        technicien_id: Number(updated.technicien_id),
        commande_id: updated.commande_id ? Number(updated.commande_id) : null,
      },
    });
  } catch (err) {
    console.error('PATCH /api/admin/reclamations/:id error:', err);
    res.status(500).json({ error: 'Erreur mise à jour réclamation.' });
  }
});

router.get('/b2b', async (req, res) => {
  const demandes = await queryAll('SELECT * FROM demandes_b2b ORDER BY id DESC LIMIT 100');
  res.json({ demandes });
});

router.get('/messages', async (req, res) => {
  const messages = await queryAll('SELECT * FROM messages_contact ORDER BY id DESC LIMIT 100');
  res.json({ messages });
});

router.get('/parametres', async (req, res) => {
  const rows = await queryAll('SELECT cle, valeur FROM parametres_site');
  const parametres = {};
  for (const r of rows) parametres[r.cle] = r.valeur;
  res.json({ parametres });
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

