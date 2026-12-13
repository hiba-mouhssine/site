import { Router } from 'express';
import { executeSql, queryAll, queryOne } from '../db.mjs';
import { createTechToken, requireTechnicien, verifyPassword } from '../auth.mjs';

const router = Router();

function formatTechOrder(order, lignes = []) {
  const total = Number(order.total || 0);
  const paye = Number(order.montant_paye || 0);
  return {
    ...order,
    id: Number(order.id),
    technicien_id: order.technicien_id ? Number(order.technicien_id) : null,
    sous_total: Number(order.sous_total || 0),
    frais_livraison: Number(order.frais_livraison || 0),
    total,
    montant_paye: paye,
    reste_a_payer: Math.max(0, Math.round((total - paye) * 100) / 100),
    lignes: lignes.map((l) => ({
      ...l,
      id: Number(l.id),
      article_id: Number(l.article_id),
      prix_unitaire: Number(l.prix_unitaire),
      quantite: Number(l.quantite),
      sous_total: Number(l.sous_total),
    })),
  };
}

router.get('/access/:accessToken', async (req, res) => {
  try {
    const token = String(req.params.accessToken || '').trim();
    if (!token || token.length < 8) {
      return res.status(404).json({ error: 'Lien d’accès invalide.' });
    }
    const tech = await queryOne(
      'SELECT id, nom, boutique_nom, telephone, ville, is_active FROM techniciens WHERE access_token = ?',
      [token]
    );
    if (!tech || !Number(tech.is_active)) {
      return res.status(404).json({ error: 'Lien technicien introuvable ou désactivé.' });
    }
    res.json({
      valid: true,
      nom: tech.nom,
      boutique_nom: tech.boutique_nom,
      telephone: tech.telephone,
      ville: tech.ville,
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur vérification lien technicien.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { telephone, password, access_token } = req.body || {};
    if (!password || (!telephone && !access_token)) {
      return res.status(400).json({ error: 'Identifiant et mot de passe requis.' });
    }
    let tech = null;
    if (access_token) {
      tech = await queryOne('SELECT * FROM techniciens WHERE access_token = ?', [String(access_token).trim()]);
      if (tech && telephone) {
        const cleanDigits = String(telephone).replace(/\D/g, '').slice(-9);
        const rowDigits = String(tech.telephone || '').replace(/\D/g, '').slice(-9);
        if (cleanDigits && rowDigits && cleanDigits !== rowDigits) {
          tech = null;
        }
      }
    } else {
      const cleanPhone = String(telephone).trim();
      const digits = cleanPhone.replace(/\D/g, '').slice(-9);
      tech = await queryOne('SELECT * FROM techniciens WHERE telephone = ?', [cleanPhone]);
      if (!tech && digits.length >= 6) {
        tech = await queryOne(
          "SELECT * FROM techniciens WHERE REPLACE(REPLACE(REPLACE(telephone, ' ', ''), '+', ''), '-', '') LIKE ?",
          [`%${digits}`]
        );
      }
    }
    if (!tech || !verifyPassword(password, tech.password_hash)) {
      return res.status(401).json({ error: 'Téléphone ou mot de passe incorrect.' });
    }
    if (!Number(tech.is_active)) {
      return res.status(403).json({ error: 'Votre compte technicien est désactivé. Contactez BADRPHONE.' });
    }
    const token = createTechToken(tech);
    res.json({
      token,
      technicien: {
        id: Number(tech.id),
        nom: tech.nom,
        boutique_nom: tech.boutique_nom,
        telephone: tech.telephone,
        ville: tech.ville,
        adresse: tech.adresse,
        remise_defaut: Number(tech.remise_defaut || 0),
      },
    });
  } catch (err) {
    console.error('POST /api/technicien/login error:', err);
    res.status(500).json({ error: 'Erreur lors de la connexion technicien.' });
  }
});

router.get('/me', requireTechnicien, async (req, res) => {
  try {
    const [agg, reclAgg] = await Promise.all([
      queryOne(
        `SELECT
          COUNT(*) AS total_commandes,
          COALESCE(SUM(total), 0) AS total_montant,
          COALESCE(SUM(montant_paye), 0) AS total_paye,
          SUM(CASE WHEN statut_paiement = 'Payée' THEN 1 ELSE 0 END) AS nb_payees,
          SUM(CASE WHEN statut_paiement = 'Partiellement payée' THEN 1 ELSE 0 END) AS nb_partielles,
          SUM(CASE WHEN COALESCE(statut_paiement, 'Non payée') = 'Non payée' THEN 1 ELSE 0 END) AS nb_non_payees,
          SUM(CASE WHEN statut IN ('En attente', 'Confirmée', 'En préparation') THEN 1 ELSE 0 END) AS nb_en_attente,
          SUM(CASE WHEN COALESCE(montant_paye, 0) > 0 THEN 1 ELSE 0 END) AS nb_paiements_effectues
         FROM commandes WHERE technicien_id = ?`,
        [req.technicien.id]
      ),
      queryOne(
        `SELECT
          COUNT(*) AS total_reclamations,
          SUM(CASE WHEN statut IN ('En attente', 'En cours') THEN 1 ELSE 0 END) AS en_attente
         FROM technicien_reclamations WHERE technicien_id = ?`,
        [req.technicien.id]
      ),
    ]);
    const totalMontant = Number(agg?.total_montant || 0);
    const totalPaye = Number(agg?.total_paye || 0);
    res.json({
      technicien: req.technicien,
      stats: {
        total_commandes: Number(agg?.total_commandes || 0),
        total_montant: totalMontant,
        total_paye: totalPaye,
        reste_a_payer: Math.max(0, Math.round((totalMontant - totalPaye) * 100) / 100),
        nb_payees: Number(agg?.nb_payees || 0),
        nb_partielles: Number(agg?.nb_partielles || 0),
        nb_non_payees: Number(agg?.nb_non_payees || 0),
        nb_en_attente: Number(agg?.nb_en_attente || 0),
        nb_paiements_effectues: Number(agg?.nb_paiements_effectues || 0),
        nb_reclamations: Number(reclAgg?.total_reclamations || 0),
        nb_reclamations_attente: Number(reclAgg?.en_attente || 0),
      },
    });
  } catch (err) {
    console.error('GET /api/technicien/me error:', err);
    res.status(500).json({ error: 'Erreur chargement profil technicien.' });
  }
});

router.get('/commandes', requireTechnicien, async (req, res) => {
  try {
    const orders = await queryAll(
      'SELECT * FROM commandes WHERE technicien_id = ? ORDER BY id DESC LIMIT 200',
      [req.technicien.id]
    );
    const full = await Promise.all(
      orders.map(async (o) => {
        const lignes = await queryAll('SELECT * FROM commande_lignes WHERE commande_id = ?', [o.id]);
        return formatTechOrder(o, lignes);
      })
    );
    res.json({ commandes: full });
  } catch (err) {
    console.error('GET /api/technicien/commandes error:', err);
    res.status(500).json({ error: 'Erreur chargement commandes technicien.' });
  }
});

router.get('/commandes/:id/document', requireTechnicien, async (req, res) => {
  try {
    const order = await queryOne('SELECT * FROM commandes WHERE id = ? AND technicien_id = ?', [
      Number(req.params.id),
      req.technicien.id,
    ]);
    if (!order) {
      return res.status(404).json({ error: 'Document introuvable.' });
    }
    const lignes = await queryAll('SELECT * FROM commande_lignes WHERE commande_id = ?', [order.id]);
    const paramRows = await queryAll('SELECT cle, valeur FROM parametres_site');
    const boutique = {};
    for (const r of paramRows) boutique[r.cle] = r.valeur;

    res.json({
      commande: formatTechOrder(order, lignes).lignes ? formatTechOrder(order, lignes) : order,
      lignes,
      technicien: req.technicien,
      boutique,
    });
  } catch (err) {
    console.error('GET /api/technicien/commandes/:id/document error:', err);
    res.status(500).json({ error: 'Erreur chargement document.' });
  }
});

router.get('/reclamations', requireTechnicien, async (req, res) => {
  try {
    const rows = await queryAll(
      'SELECT * FROM technicien_reclamations WHERE technicien_id = ? ORDER BY id DESC LIMIT 100',
      [req.technicien.id]
    );
    res.json({
      reclamations: rows.map((r) => ({
        ...r,
        id: Number(r.id),
        technicien_id: Number(r.technicien_id),
        commande_id: r.commande_id ? Number(r.commande_id) : null,
      })),
    });
  } catch (err) {
    console.error('GET /api/technicien/reclamations error:', err);
    res.status(500).json({ error: 'Erreur chargement réclamations.' });
  }
});

router.post('/reclamations', requireTechnicien, async (req, res) => {
  try {
    const { commande_id, type, sujet, message } = req.body || {};
    const cleanSujet = String(sujet || '').trim();
    const cleanMsg = String(message || '').trim();
    if (!cleanSujet || !cleanMsg) {
      return res.status(400).json({ error: 'Sujet et message sont obligatoires.' });
    }
    const allowedTypes = ['retour', 'reclamation', 'garantie'];
    const cleanType = allowedTypes.includes(type) ? type : 'retour';

    let cmdId = null;
    let numeroCmd = null;
    if (commande_id) {
      const cmd = await queryOne(
        'SELECT id, numero_commande FROM commandes WHERE id = ? AND technicien_id = ?',
        [Number(commande_id), req.technicien.id]
      );
      if (cmd) {
        cmdId = Number(cmd.id);
        numeroCmd = cmd.numero_commande;
      }
    }

    const dt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const info = await executeSql(
      `INSERT INTO technicien_reclamations (
        technicien_id, commande_id, numero_commande, type, sujet, message, statut, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, 'En attente', ?)`,
      [
        req.technicien.id,
        cmdId,
        numeroCmd,
        cleanType,
        cleanSujet.slice(0, 200),
        cleanMsg.slice(0, 2000),
        dt,
      ]
    );
    const createdId =
      info.lastInsertRowid ||
      (await queryOne('SELECT id FROM technicien_reclamations WHERE technicien_id = ? ORDER BY id DESC LIMIT 1', [req.technicien.id]))?.id;
    const created = await queryOne('SELECT * FROM technicien_reclamations WHERE id = ?', [createdId]);
    res.status(201).json({
      reclamation: {
        ...created,
        id: Number(created.id),
        technicien_id: Number(created.technicien_id),
        commande_id: created.commande_id ? Number(created.commande_id) : null,
      },
    });
  } catch (err) {
    console.error('POST /api/technicien/reclamations error:', err);
    res.status(500).json({ error: 'Erreur envoi réclamation.' });
  }
});

export default router;
