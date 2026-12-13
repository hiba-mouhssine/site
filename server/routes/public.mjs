import { Router } from 'express';
import { executeSql, queryAll, queryOne } from '../db.mjs';
import { optionalTechnicien } from '../auth.mjs';
import { UNIVERS_CONFIG } from '../sql-parser.mjs';
import { getCategoryImage, matchProductImage } from '../image-matcher.mjs';

const router = Router();
router.use(optionalTechnicien);

// Colonnes publiques STRICTES (n'inclut JAMAIS prix_achat_ht ni exposition directe de prix_technicien)
const PUBLIC_ARTICLE_COLS = `
  a.id, a.code, a.code_barre, a.libelle, a.slug, a.description, a.specs_json,
  a.prix_vente, a.prix_ancien, a.prix_technicien, a.stock_reel, a.famille_id, a.marque_id, a.marque_nom,
  a.image_url, a.is_featured, a.is_new, a.is_bestseller, a.is_pack, a.is_active, a.date_creation,
  f.libelle AS famille_libelle, f.slug AS famille_slug, f.groupe_univers AS famille_univers
`;

export function resolveArticlePrice(row, technicien = null) {
  const basePublic = Number(row.prix_vente || 0);
  const promoAncien = row.prix_ancien ? Number(row.prix_ancien) : null;

  if (!technicien) {
    return {
      prixVente: basePublic,
      prixAncien: promoAncien,
      prixPublic: null,
      isPrixTechnicien: false,
    };
  }

  let techPrice = basePublic;
  const customTech = row.prix_technicien !== null && row.prix_technicien !== undefined ? Number(row.prix_technicien) : null;
  if (customTech !== null && Number.isFinite(customTech) && customTech > 0) {
    techPrice = customTech;
  } else if (Number(technicien.remise_defaut || 0) > 0) {
    techPrice = Math.max(1, Math.round(basePublic * (1 - Number(technicien.remise_defaut) / 100) * 100) / 100);
  }

  if (techPrice < basePublic) {
    return {
      prixVente: techPrice,
      prixAncien: basePublic,
      prixPublic: basePublic,
      isPrixTechnicien: true,
    };
  }

  return {
    prixVente: techPrice,
    prixAncien: promoAncien && promoAncien > techPrice ? promoAncien : null,
    prixPublic: basePublic,
    isPrixTechnicien: false,
  };
}

function formatArticle(row, technicien = null) {
  if (!row) return null;
  let specs = {};
  try {
    specs = row.specs_json ? JSON.parse(row.specs_json) : {};
  } catch {
    specs = {};
  }
  const { prixVente, prixAncien, prixPublic, isPrixTechnicien } = resolveArticlePrice(row, technicien);
  const discountPercent =
    prixAncien && prixAncien > prixVente ? Math.round(((prixAncien - prixVente) / prixAncien) * 100) : 0;
  const rawImg = row.image_url ? String(row.image_url) : '';
  const hasCustomUrl =
    rawImg &&
    !rawImg.startsWith('/images-articles/') &&
    !rawImg.startsWith('/images-articles-v2/') &&
    !rawImg.startsWith('/images-services/') &&
    !rawImg.startsWith('/img/cat/');
  const imageUrl = hasCustomUrl ? rawImg : matchProductImage(row.id, row.code, row.libelle, row.famille_id);

  return {
    id: Number(row.id),
    code: row.code,
    code_barre: row.code_barre,
    libelle: row.libelle,
    slug: row.slug,
    description: row.description,
    specs,
    prix_vente: prixVente,
    prix_ancien: prixAncien,
    prix_public: prixPublic,
    is_prix_technicien: isPrixTechnicien,
    discount_percent: discountPercent,
    stock_reel: Number(row.stock_reel || 0),
    famille_id: Number(row.famille_id),
    famille_libelle: row.famille_libelle,
    famille_slug: row.famille_slug,
    famille_univers: row.famille_univers,
    marque_id: row.marque_id ? Number(row.marque_id) : null,
    marque_nom: row.marque_nom,
    image_url: imageUrl,
    is_featured: Boolean(Number(row.is_featured)),
    is_new: Boolean(Number(row.is_new)),
    is_bestseller: Boolean(Number(row.is_bestseller)),
    is_pack: Boolean(Number(row.is_pack)),
  };
}

async function getSiteParams() {
  const rows = await queryAll('SELECT cle, valeur FROM parametres_site');
  const map = {};
  for (const r of rows) map[r.cle] = r.valeur;
  return map;
}

router.get('/bootstrap', async (req, res) => {
  try {
    const [params, famillesRaw, marquesRaw, regions] = await Promise.all([
      getSiteParams(),
      queryAll(`
        SELECT f.id, f.code, f.libelle, f.slug, f.groupe_univers, f.icone, f.ordre,
               COUNT(a.id) AS nb_articles,
               MIN(a.prix_vente) AS prix_min
        FROM familles f
        LEFT JOIN articles a ON a.famille_id = f.id AND a.is_active = 1
        WHERE f.is_active = 1
        GROUP BY f.id, f.code, f.libelle, f.slug, f.groupe_univers, f.icone, f.ordre
        ORDER BY f.ordre ASC, f.libelle ASC
      `),
      queryAll(`
        SELECT m.id, m.nom, m.slug, m.is_featured, COUNT(a.id) AS nb_articles
        FROM marques m
        LEFT JOIN articles a ON a.marque_id = m.id AND a.is_active = 1
        GROUP BY m.id, m.nom, m.slug, m.is_featured
        HAVING COUNT(a.id) > 0
        ORDER BY nb_articles DESC, m.nom ASC
      `),
      queryAll('SELECT id, libelle, tarif_livraison FROM regions ORDER BY id ASC'),
    ]);

    const familles = famillesRaw.map((f) => ({
      ...f,
      id: Number(f.id),
      nb_articles: Number(f.nb_articles || 0),
      prix_min: f.prix_min ? Number(f.prix_min) : 0,
      image_url: getCategoryImage(f.id),
    }));

    const marques = marquesRaw.map((m) => ({
      ...m,
      id: Number(m.id),
      is_featured: Boolean(Number(m.is_featured)),
      nb_articles: Number(m.nb_articles || 0),
    }));

    res.json({
      parametres: params,
      univers: UNIVERS_CONFIG,
      familles,
      marques,
      regions: regions.map((r) => ({ ...r, id: Number(r.id), tarif_livraison: Number(r.tarif_livraison) })),
    });
  } catch (err) {
    console.error('/api/bootstrap error:', err);
    res.status(500).json({ error: 'Erreur lors du chargement initial.' });
  }
});

function diversifyByImage(items, limit = 10) {
  const buckets = new Map();
  for (const item of items) {
    const key = item.image_url || 'default';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }
  const result = [];
  const queues = Array.from(buckets.values());
  while (result.length < limit) {
    let added = false;
    for (const q of queues) {
      if (q.length > 0 && result.length < limit) {
        result.push(q.shift());
        added = true;
      }
    }
    if (!added) break;
  }
  return result;
}

router.get('/home', async (req, res) => {
  try {
    const baseSelect = `SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id WHERE a.is_active = 1`;

    const [promos, promoFlaresRaw, packs, nouveautes, bestsellers, telephones, chargeurs, cables, audioSmartwatch, gaming] = await Promise.all([
      queryAll(`${baseSelect} AND a.prix_ancien IS NOT NULL AND a.prix_ancien > a.prix_vente AND a.stock_reel > 0 ORDER BY a.id DESC LIMIT 20`),
      queryAll('SELECT * FROM promo_flares WHERE is_active = 1 ORDER BY is_default DESC, ordre ASC, id ASC'),
      queryAll(`${baseSelect} AND (a.is_pack = 1 OR a.prix_ancien IS NOT NULL) AND a.stock_reel > 0 ORDER BY a.is_pack DESC, a.id DESC LIMIT 40`),
      queryAll(`${baseSelect} AND a.is_new = 1 AND a.stock_reel > 0 ORDER BY a.id DESC LIMIT 40`),
      queryAll(`${baseSelect} AND a.is_bestseller = 1 AND a.stock_reel > 0 ORDER BY a.stock_reel DESC, a.id ASC LIMIT 40`),
      queryAll(`${baseSelect} AND a.famille_id IN (94, 104) ORDER BY a.famille_id ASC, a.prix_vente DESC LIMIT 12`),
      queryAll(`${baseSelect} AND a.famille_id IN (63, 64, 65, 66, 67, 68, 69) AND a.stock_reel > 0 ORDER BY a.is_featured DESC, a.prix_vente DESC LIMIT 12`),
      queryAll(`${baseSelect} AND a.famille_id IN (58, 92, 95, 98, 99) AND a.stock_reel > 0 ORDER BY a.is_featured DESC, a.stock_reel DESC LIMIT 12`),
      queryAll(`${baseSelect} AND a.famille_id IN (91, 62, 76, 81) AND a.stock_reel > 0 ORDER BY a.is_featured DESC, a.id DESC LIMIT 12`),
      queryAll(`${baseSelect} AND a.famille_id IN (75, 77, 72, 74, 78, 83, 87, 89) AND a.stock_reel > 0 ORDER BY a.is_pack DESC, a.prix_vente DESC LIMIT 12`),
    ]);

    const fmt = (r) => formatArticle(r, req.technicien);
    const formattedPromos = promos.map(fmt);
    const promoFlares =
      formattedPromos.length > 0
        ? promoFlaresRaw.map((f) => ({
            id: Number(f.id),
            badge_fr: f.badge_fr || 'PROMO FLASH',
            badge_ary: f.badge_ary || 'برومو فلاش',
            titre_fr: f.titre_fr,
            titre_ary: f.titre_ary || f.titre_fr,
            sous_titre_fr: f.sous_titre_fr || '',
            sous_titre_ary: f.sous_titre_ary || f.sous_titre_fr || '',
            cta_fr: f.cta_fr || 'Profiter des promos',
            cta_ary: f.cta_ary || 'استافد من التخفيضات',
            cta_link: f.cta_link || '/boutique?promo=1',
            image_url: f.image_url || '',
            theme: f.theme || 'crimson',
            is_active: Boolean(Number(f.is_active)),
            is_default: Boolean(Number(f.is_default)),
            ordre: Number(f.ordre || 1),
          }))
        : [];

    res.json({
      promos: formattedPromos,
      promoFlares,
      packs: diversifyByImage(packs.map(fmt), 10),
      nouveautes: diversifyByImage(nouveautes.map(fmt), 10),
      bestsellers: diversifyByImage(bestsellers.map(fmt), 10),
      telephones: telephones.map(fmt),
      chargeurs: chargeurs.map(fmt),
      cables: cables.map(fmt),
      audioSmartwatch: audioSmartwatch.map(fmt),
      gaming: gaming.map(fmt),
    });
  } catch (err) {
    console.error('/api/home error:', err);
    res.status(500).json({ error: 'Erreur chargement page accueil.' });
  }
});

router.get('/articles/autocomplete', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const famille = String(req.query.famille || '').trim();
    if (!q) return res.json({ items: [] });

    const where = ['a.is_active = 1'];
    const params = [];
    const like = `%${q.toLowerCase()}%`;
    where.push('(LOWER(a.libelle) LIKE ? OR LOWER(a.code) LIKE ? OR LOWER(COALESCE(a.code_barre, \'\')) LIKE ? OR LOWER(f.libelle) LIKE ?)');
    params.push(like, like, like, like);

    if (famille && famille !== 'all') {
      if (/^\d+$/.test(famille)) {
        where.push('a.famille_id = ?');
        params.push(Number(famille));
      } else {
        where.push('f.slug = ?');
        params.push(famille);
      }
    }

    const rows = await queryAll(
      `SELECT ${PUBLIC_ARTICLE_COLS}
       FROM articles a JOIN familles f ON f.id = a.famille_id
       WHERE ${where.join(' AND ')}
       ORDER BY a.stock_reel DESC, a.is_featured DESC, a.id DESC
       LIMIT 8`,
      params
    );

    res.json({ items: rows.map((r) => formatArticle(r, req.technicien)) });
  } catch (err) {
    console.error('/api/articles/autocomplete error:', err);
    res.status(500).json({ error: 'Erreur autocomplétion.' });
  }
});

router.post('/articles/batch', async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 60) : [];
    if (ids.length === 0) return res.json({ items: [] });
    const placeholders = ids.map(() => '?').join(',');
    const rows = await queryAll(
      `SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id WHERE a.id IN (${placeholders}) AND a.is_active = 1`,
      ids
    );
    res.json({ items: rows.map((r) => formatArticle(r, req.technicien)) });
  } catch (err) {
    console.error('/api/articles/batch error:', err);
    res.status(500).json({ error: 'Erreur synchronisation panier.' });
  }
});

router.get('/articles', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(60, Math.max(1, Number(req.query.limit || 24)));
    const offset = (page - 1) * limit;

    const where = ['a.is_active = 1'];
    const params = [];

    if (req.query.famille && req.query.famille !== 'all') {
      const fam = String(req.query.famille).trim();
      if (/^\d+$/.test(fam)) {
        where.push('a.famille_id = ?');
        params.push(Number(fam));
      } else {
        where.push('f.slug = ?');
        params.push(fam);
      }
    }

    if (req.query.univers && req.query.univers !== 'all') {
      where.push('f.groupe_univers = ?');
      params.push(String(req.query.univers).trim());
    }

    if (req.query.marque && req.query.marque !== 'all') {
      const mq = String(req.query.marque).trim();
      if (/^\d+$/.test(mq)) {
        where.push('a.marque_id = ?');
        params.push(Number(mq));
      } else {
        where.push('(LOWER(a.marque_nom) = ? OR LOWER(m.slug) = ?)');
        params.push(mq.toLowerCase(), mq.toLowerCase());
      }
    }

    if (req.query.q) {
      const q = `%${String(req.query.q).trim().toLowerCase()}%`;
      where.push('(LOWER(a.libelle) LIKE ? OR LOWER(a.code) LIKE ? OR LOWER(COALESCE(a.code_barre, \'\')) LIKE ? OR LOWER(f.libelle) LIKE ? OR LOWER(COALESCE(a.marque_nom, \'\')) LIKE ?)');
      params.push(q, q, q, q, q);
    }

    if (req.query.min_price !== undefined && req.query.min_price !== '') {
      where.push('a.prix_vente >= ?');
      params.push(Number(req.query.min_price));
    }
    if (req.query.max_price !== undefined && req.query.max_price !== '') {
      where.push('a.prix_vente <= ?');
      params.push(Number(req.query.max_price));
    }
    if (req.query.in_stock === '1' || req.query.in_stock === 'true') {
      where.push('a.stock_reel > 0');
    }
    if (req.query.is_pack === '1' || req.query.is_pack === 'true') {
      where.push('a.is_pack = 1');
    }
    if (req.query.promo === '1' || req.query.promo === 'true') {
      where.push('a.prix_ancien IS NOT NULL AND a.prix_ancien > a.prix_vente');
    }

    let orderBy = 'a.is_featured DESC, a.stock_reel DESC, a.id DESC';
    switch (req.query.sort) {
      case 'price_asc':
        orderBy = 'a.prix_vente ASC, a.id DESC';
        break;
      case 'price_desc':
        orderBy = 'a.prix_vente DESC, a.id DESC';
        break;
      case 'name_asc':
        orderBy = 'a.libelle ASC';
        break;
      case 'newest':
        orderBy = 'a.id DESC';
        break;
      case 'popular':
        orderBy = 'a.is_bestseller DESC, a.stock_reel DESC, a.id DESC';
        break;
    }

    const whereSql = where.join(' AND ');
    const joinSql = 'FROM articles a JOIN familles f ON f.id = a.famille_id LEFT JOIN marques m ON m.id = a.marque_id';

    const countRow = await queryOne(`SELECT COUNT(*) AS total ${joinSql} WHERE ${whereSql}`, params);
    const total = Number(countRow?.total || 0);

    const rows = await queryAll(
      `SELECT ${PUBLIC_ARTICLE_COLS} ${joinSql} WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      items: rows.map((r) => formatArticle(r, req.technicien)),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error('/api/articles error:', err);
    res.status(500).json({ error: 'Erreur lors de la recherche d’articles.' });
  }
});

router.get('/articles/:slugOrId', async (req, res) => {
  try {
    const key = String(req.params.slugOrId).trim();
    const row = /^\d+$/.test(key)
      ? await queryOne(`SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id WHERE a.id = ? AND a.is_active = 1`, [Number(key)])
      : await queryOne(`SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id WHERE a.slug = ? AND a.is_active = 1`, [key]);

    if (!row) return res.status(404).json({ error: 'Article introuvable.' });

    const article = formatArticle(row, req.technicien);
    const [avis, similaires] = await Promise.all([
      queryAll('SELECT id, auteur_nom, note, commentaire, date_creation FROM avis_articles WHERE article_id = ? ORDER BY id DESC', [article.id]),
      queryAll(
        `SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id
         WHERE a.famille_id = ? AND a.id != ? AND a.is_active = 1
         ORDER BY a.stock_reel DESC, a.is_featured DESC LIMIT 8`,
        [article.famille_id, article.id]
      ),
    ]);

    res.json({
      article,
      avis: avis.map((av) => ({ ...av, id: Number(av.id), note: Number(av.note) })),
      similaires: similaires.map((r) => formatArticle(r, req.technicien)),
    });
  } catch (err) {
    console.error('/api/articles/:id error:', err);
    res.status(500).json({ error: 'Erreur chargement article.' });
  }
});

router.post('/articles/:id/avis', async (req, res) => {
  try {
    const articleId = Number(req.params.id);
    const { auteur_nom, note, commentaire } = req.body || {};
    if (!auteur_nom || !commentaire || !note) {
      return res.status(400).json({ error: 'Nom, note et commentaire sont obligatoires.' });
    }
    const cleanNote = Math.min(5, Math.max(1, Number(note)));
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await executeSql(
      'INSERT INTO avis_articles (article_id, auteur_nom, note, commentaire, date_creation) VALUES (?, ?, ?, ?, ?)',
      [articleId, String(auteur_nom).trim().slice(0, 100), cleanNote, String(commentaire).trim().slice(0, 1000), dt]
    );
    const avis = await queryAll('SELECT id, auteur_nom, note, commentaire, date_creation FROM avis_articles WHERE article_id = ? ORDER BY id DESC', [articleId]);
    res.status(201).json({ avis });
  } catch (err) {
    console.error('POST /avis error:', err);
    res.status(500).json({ error: 'Impossible d’enregistrer votre avis.' });
  }
});

router.get('/villes', async (req, res) => {
  try {
    const regionId = req.query.region_id ? Number(req.query.region_id) : null;
    const q = String(req.query.q || '').trim().toLowerCase();
    const where = [];
    const params = [];

    if (regionId) {
      where.push('v.region_id = ?');
      params.push(regionId);
    }
    if (q) {
      where.push('LOWER(v.libelle) LIKE ?');
      params.push(`%${q}%`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const rows = await queryAll(
      `SELECT v.id, v.libelle, v.region_id, r.libelle AS region_libelle, v.tarif_livraison, v.delai_livraison
       FROM villes v JOIN regions r ON r.id = v.region_id
       ${whereSql}
       ORDER BY v.libelle ASC`,
      params
    );

    res.json({
      villes: rows.map((v) => ({
        ...v,
        id: Number(v.id),
        region_id: Number(v.region_id),
        tarif_livraison: Number(v.tarif_livraison),
      })),
    });
  } catch (err) {
    console.error('/api/villes error:', err);
    res.status(500).json({ error: 'Erreur chargement des villes.' });
  }
});

router.post('/commandes', async (req, res) => {
  try {
    const {
      client_nom,
      client_telephone,
      client_email,
      region_id,
      ville_id,
      ville_nom,
      adresse,
      notes,
      items,
    } = req.body || {};

    if (!client_nom || !client_telephone || (!ville_nom && !ville_id) || !adresse) {
      return res.status(400).json({ error: 'Veuillez renseigner votre nom, téléphone, ville et adresse complète.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Votre panier est vide.' });
    }

    const params = await getSiteParams();
    const freeThreshold = Number(params.seuil_livraison_gratuite || 350);
    const depositThreshold = Number(params.seuil_acompte || 1000);
    const depositAmount = Number(params.montant_acompte || 100);

    let resolvedVille = String(ville_nom || '').trim();
    let shippingFee = 35;
    if (ville_id) {
      const vRow = await queryOne('SELECT libelle, tarif_livraison FROM villes WHERE id = ?', [Number(ville_id)]);
      if (vRow) {
        resolvedVille = vRow.libelle;
        shippingFee = Number(vRow.tarif_livraison);
      }
    } else if (/casablanca/i.test(resolvedVille)) {
      shippingFee = 20;
    }

    const verifiedLines = [];
    let sousTotal = 0;
    for (const item of items) {
      const aid = Number(item.article_id || item.id);
      const qty = Math.max(1, Math.min(99, Number(item.quantite || item.qty || 1)));
      const art = await queryOne('SELECT id, code, libelle, prix_vente, prix_ancien, prix_technicien, stock_reel FROM articles WHERE id = ? AND is_active = 1', [aid]);
      if (!art) {
        return res.status(400).json({ error: `Article #${aid} introuvable ou indisponible.` });
      }
      const { prixVente: pu } = resolveArticlePrice(art, req.technicien);
      const lineTotal = Math.round(pu * qty * 100) / 100;
      sousTotal += lineTotal;
      verifiedLines.push({
        article_id: Number(art.id),
        code: art.code,
        libelle: art.libelle,
        prix_unitaire: pu,
        quantite: qty,
        sous_total: lineTotal,
      });
    }

    sousTotal = Math.round(sousTotal * 100) / 100;
    const fraisLivraison = sousTotal >= freeThreshold ? 0 : shippingFee;
    const total = Math.round((sousTotal + fraisLivraison) * 100) / 100;
    const acompteRequis = total > depositThreshold ? depositAmount : 0;

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const numero = `CMD-${ymd}-${rand}`;
    const numeroFacture = `FAC-${ymd}-${rand}`;
    const dt = now.toISOString().slice(0, 19).replace('T', ' ');
    const techId = req.technicien?.id ? Number(req.technicien.id) : null;
    const typeClient = techId ? 'technicien' : 'normal';

    await executeSql(
      `INSERT INTO commandes (
        numero_commande, technicien_id, type_client, client_nom, client_telephone, client_email,
        region_id, ville_id, ville_nom, adresse, notes, mode_paiement,
        sous_total, frais_livraison, total, acompte_requis, statut, statut_paiement, montant_paye, numero_facture, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        numero,
        techId,
        typeClient,
        String(client_nom).trim().slice(0, 120),
        String(client_telephone).trim().slice(0, 40),
        client_email ? String(client_email).trim().slice(0, 120) : null,
        region_id ? Number(region_id) : null,
        ville_id ? Number(ville_id) : null,
        resolvedVille,
        String(adresse).trim().slice(0, 400),
        notes ? String(notes).trim().slice(0, 400) : null,
        'Paiement à la livraison',
        sousTotal,
        fraisLivraison,
        total,
        acompteRequis,
        'En attente',
        'Non payée',
        0,
        numeroFacture,
        dt,
      ]
    );

    const createdOrder = await queryOne('SELECT * FROM commandes WHERE numero_commande = ?', [numero]);

    for (const l of verifiedLines) {
      await executeSql(
        `INSERT INTO commande_lignes (commande_id, article_id, code, libelle, prix_unitaire, quantite, sous_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [createdOrder.id, l.article_id, l.code, l.libelle, l.prix_unitaire, l.quantite, l.sous_total]
      );
      await executeSql(
        'UPDATE articles SET stock_reel = CASE WHEN stock_reel >= ? THEN stock_reel - ? ELSE 0 END WHERE id = ?',
        [l.quantite, l.quantite, l.article_id]
      );
    }

    const whatsappNum = (params.whatsapp || '212702911187').replace(/\D/g, '');
    const linesText = verifiedLines.map((l) => `- ${l.quantite}x ${l.libelle} (${l.sous_total.toFixed(2)} DH)`).join('\n');
    const waMsg = `Bonjour BADRPHONE, je confirme ma commande ${numero}${techId ? ' (Compte Technicien)' : ''} :\n${linesText}\nTotal: ${total.toFixed(2)} DH\nNom: ${client_nom}\nVille: ${resolvedVille}\nAdresse: ${adresse}\nTél: ${client_telephone}`;

    res.status(201).json({
      commande: {
        ...createdOrder,
        id: Number(createdOrder.id),
        technicien_id: createdOrder.technicien_id ? Number(createdOrder.technicien_id) : null,
        sous_total: Number(createdOrder.sous_total),
        frais_livraison: Number(createdOrder.frais_livraison),
        total: Number(createdOrder.total),
        montant_paye: Number(createdOrder.montant_paye || 0),
        acompte_requis: Number(createdOrder.acompte_requis),
      },
      lignes: verifiedLines,
      whatsapp_url: `https://wa.me/${whatsappNum}?text=${encodeURIComponent(waMsg)}`,
    });
  } catch (err) {
    console.error('POST /api/commandes error:', err);
    res.status(500).json({ error: 'Erreur lors de l’enregistrement de la commande.' });
  }
});

router.get('/commandes/suivi', async (req, res) => {
  try {
    const numero = String(req.query.numero || '').trim().toUpperCase();
    const telephone = String(req.query.telephone || '').trim();
    if (!numero) {
      return res.status(400).json({ error: 'Veuillez saisir un numéro de commande (ex. CMD-...).' });
    }
    const order = await queryOne('SELECT * FROM commandes WHERE UPPER(numero_commande) = ?', [numero]);
    if (!order) {
      return res.status(404).json({ error: 'Aucune commande trouvée avec ce numéro.' });
    }
    if (telephone) {
      const cleanInput = telephone.replace(/\D/g, '').slice(-8);
      const cleanOrder = String(order.client_telephone || '').replace(/\D/g, '').slice(-8);
      if (cleanInput && cleanOrder && cleanInput !== cleanOrder) {
        return res.status(403).json({ error: 'Le numéro de téléphone ne correspond pas à cette commande.' });
      }
    }
    const lignes = await queryAll('SELECT * FROM commande_lignes WHERE commande_id = ?', [order.id]);
    res.json({
      commande: {
        ...order,
        sous_total: Number(order.sous_total),
        frais_livraison: Number(order.frais_livraison),
        total: Number(order.total),
      },
      lignes,
    });
  } catch (err) {
    console.error('/api/commandes/suivi error:', err);
    res.status(500).json({ error: 'Erreur lors de la recherche de commande.' });
  }
});

router.get('/commandes/client', async (req, res) => {
  try {
    const tel = String(req.query.telephone || '').replace(/\D/g, '').slice(-8);
    if (!tel || tel.length < 6) {
      return res.status(400).json({ error: 'Veuillez saisir un numéro de téléphone valide.' });
    }
    const orders = await queryAll(
      `SELECT id, numero_commande, client_nom, ville_nom, sous_total, frais_livraison, total, statut, date_creation
       FROM commandes
       WHERE REPLACE(REPLACE(REPLACE(client_telephone, ' ', ''), '+', ''), '-', '') LIKE ?
       ORDER BY id DESC LIMIT 20`,
      [`%${tel}`]
    );
    res.json({ commandes: orders });
  } catch (err) {
    console.error('/api/commandes/client error:', err);
    res.status(500).json({ error: 'Erreur historique commandes.' });
  }
});

router.get('/blog', async (req, res) => {
  try {
    const posts = await queryAll('SELECT * FROM blog_articles ORDER BY id DESC');
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: 'Erreur chargement du blog.' });
  }
});

router.get('/blog/:slug', async (req, res) => {
  try {
    const post = await queryOne('SELECT * FROM blog_articles WHERE slug = ?', [req.params.slug]);
    if (!post) return res.status(404).json({ error: 'Article de blog introuvable.' });
    const related = post.famille_liee_id
      ? await queryAll(
          `SELECT ${PUBLIC_ARTICLE_COLS} FROM articles a JOIN familles f ON f.id = a.famille_id WHERE a.famille_id = ? AND a.is_active = 1 LIMIT 4`,
          [post.famille_liee_id]
        )
      : [];
    res.json({ post, articles_lies: related.map(formatArticle) });
  } catch (err) {
    res.status(500).json({ error: 'Erreur chargement article blog.' });
  }
});

router.post('/b2b', async (req, res) => {
  try {
    const { entreprise, contact_nom, telephone, email, ville, famille_interet, quantite_estimee, message } = req.body || {};
    if (!entreprise || !contact_nom || !telephone || !email || !message) {
      return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
    }
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await executeSql(
      `INSERT INTO demandes_b2b (entreprise, contact_nom, telephone, email, ville, famille_interet, quantite_estimee, message, statut, date_creation)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Nouvelle', ?)`,
      [entreprise, contact_nom, telephone, email, ville || '', famille_interet || '', quantite_estimee || '', message, dt]
    );
    res.status(201).json({ ok: true, message: 'Votre demande B2B a bien été enregistrée. Notre équipe commerciale vous contactera sous 24h.' });
  } catch (err) {
    console.error('POST /api/b2b error:', err);
    res.status(500).json({ error: 'Erreur lors de l’envoi de la demande B2B.' });
  }
});

router.post('/contact', async (req, res) => {
  try {
    const { nom, telephone, email, sujet, numero_commande, message } = req.body || {};
    if (!nom || !telephone || !sujet || !message) {
      return res.status(400).json({ error: 'Veuillez renseigner votre nom, téléphone, sujet et message.' });
    }
    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await executeSql(
      `INSERT INTO messages_contact (nom, telephone, email, sujet, numero_commande, message, statut, date_creation)
       VALUES (?, ?, ?, ?, ?, ?, 'Non lu', ?)`,
      [nom, telephone, email || '', sujet, numero_commande || '', message, dt]
    );
    res.status(201).json({ ok: true, message: 'Votre message a bien été transmis au service client / SAV BADRPHONE.' });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    res.status(500).json({ error: 'Erreur lors de l’envoi du message.' });
  }
});

export default router;

