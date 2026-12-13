import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Lock,
  Plus,
  Trash2,
  Edit3,
  Database,
  Package,
  Layers,
  ShoppingCart,
  Mail,
  Building2,
  LogOut,
  Percent,
  Settings,
  Tag,
  Check,
  Search,
  Wrench,
  FileText,
  ClipboardList,
  Copy,
  MessageCircle,
  RefreshCw,
  Archive,
  ArchiveRestore,
  Link2,
  Flame,
  Sparkles,
  Star,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getUnivTitle } from '../i18n/darija';
import OrderDocumentModal from '../components/OrderDocumentModal';
import { FLARE_THEME_LIST, getFlareTheme } from '../utils/flareThemes';

function formatWaPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('212')) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `212${digits.slice(1)}`;
  return digits;
}

const PAYMENT_STATUSES = [
  ['Non payée', 'مازال ما خالصاش'],
  ['Partiellement payée', 'خالصة جزئياً'],
  ['Payée', 'خالصة'],
];

const ORDER_STATUSES = [
  ['En attente', 'في الانتظار'],
  ['Confirmée', 'مؤكدة'],
  ['En préparation', 'قيد التحضير'],
  ['Expédiée', 'تم الإرسال'],
  ['Livrée', 'تم التوصيل'],
  ['Annulée', 'ملغاة'],
];

export default function AdminPage() {
  const { secretKey } = useParams();
  const navigate = useNavigate();
  const { refreshBootstrap, notify, univers, lang, setLang, t, formatPrice } = useStore();
  const [portalState, setPortalState] = useState('checking');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [creds, setCreds] = useState({ username: 'admin', password: '' });
  const [tab, setTab] = useState('articles');

  const [stats, setStats] = useState(null);
  const [articles, setArticles] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [familles, setFamilles] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [techniciens, setTechniciens] = useState([]);
  const [b2b, setB2b] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [reclDrafts, setReclDrafts] = useState({});
  const [q, setQ] = useState('');
  const [techSearch, setTechSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderArchiveView, setOrderArchiveView] = useState('active');
  const [famSearch, setFamSearch] = useState('');
  const [msgSearch, setMsgSearch] = useState('');
  const [lastCreatedTech, setLastCreatedTech] = useState(null);
  const [docModal, setDocModal] = useState(null);
  const [payDrafts, setPayDrafts] = useState({});

  // Formulaire Nouvel Article / Édition
  const [editingArt, setEditingArt] = useState(null);
  const [artForm, setArtForm] = useState({
    libelle: '',
    code: '',
    code_barre: '',
    prix_vente: '',
    prix_ancien: '',
    prix_technicien: '',
    stock_reel: '10',
    famille_id: '',
    image_url: '',
  });
  const [editingTech, setEditingTech] = useState(null);
  const [techForm, setTechForm] = useState({
    nom: '',
    boutique_nom: '',
    telephone: '',
    ville: 'Agadir',
    adresse: '',
    password: '',
    remise_defaut: '0',
  });
  const [newFamName, setNewFamName] = useState('');
  const [newFamUnivers, setNewFamUnivers] = useState('telephones-batteries');

  // Gestion des promotions
  const [promoSearch, setPromoSearch] = useState('');
  const [promoCandidates, setPromoCandidates] = useState([]);
  const [selectedPromoArt, setSelectedPromoArt] = useState(null);
  const [promoPercent, setPromoPercent] = useState('20');
  const [promoPrice, setPromoPrice] = useState('');

  // Bannières Flare Hero Accueil (Promotions)
  const EMPTY_FLARE_FORM = {
    badge_fr: 'PROMO FLASH',
    badge_ary: 'برومو فلاش',
    titre_fr: '',
    titre_ary: '',
    sous_titre_fr: '',
    sous_titre_ary: '',
    cta_fr: 'Profiter des promos',
    cta_ary: 'استافد من التخفيضات',
    cta_link: '/boutique?promo=1',
    image_url: '',
    theme: 'crimson',
    is_active: true,
    is_default: false,
  };
  const [promoFlares, setPromoFlares] = useState([]);
  const [editingFlare, setEditingFlare] = useState(null);
  const [flareForm, setFlareForm] = useState(EMPTY_FLARE_FORM);

  // Paramètres boutique + B2B
  const [siteParams, setSiteParams] = useState({
    activer_b2b: '0',
    telephone: '+212 6 63 27 78 87',
    whatsapp: '212702911187',
    horaires: 'Du lundi au dimanche : 10h00 – 23h00',
    adresse_agadir: 'Hay El Mohamadi, Agadir, Maroc',
    seuil_livraison_gratuite: '350',
  });
  const [savingParams, setSavingParams] = useState(false);

  const adminFetch = (url, opts = {}) =>
    fetch(url, {
      credentials: 'same-origin',
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
      },
    });

  useEffect(() => {
    localStorage.removeItem('bp_admin_token');
    if (!secretKey) {
      setPortalState('invalid');
      navigate('/', { replace: true });
      return;
    }
    let cancelled = false;
    setPortalState('checking');
    fetch(`/api/admin/portal/${encodeURIComponent(secretKey)}`, { credentials: 'same-origin' })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setPortalState('invalid');
          navigate('/', { replace: true });
          return;
        }
        const data = await res.json();
        setPortalState('valid');
        setIsAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        if (!cancelled) {
          setPortalState('invalid');
          navigate('/', { replace: true });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [secretKey, navigate]);

  const loadAll = async () => {
    if (!isAuthenticated) return;
    try {
      const [sRes, fRes, aRes, pRes, flRes, cRes, tRes, bRes, mRes, rRes, prRes] = await Promise.all([
        adminFetch('/api/admin/stats'),
        adminFetch('/api/admin/familles'),
        adminFetch(`/api/admin/articles?q=${encodeURIComponent(q)}&limit=30`),
        adminFetch('/api/admin/promotions'),
        adminFetch('/api/admin/promo-flares'),
        adminFetch('/api/admin/commandes'),
        adminFetch('/api/admin/techniciens'),
        adminFetch('/api/admin/b2b'),
        adminFetch('/api/admin/messages'),
        adminFetch('/api/admin/reclamations'),
        adminFetch('/api/admin/parametres'),
      ]);
      if (sRes.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      setStats(await sRes.json());
      const fJson = await fRes.json();
      setFamilles(fJson.familles || []);
      const aJson = await aRes.json();
      setArticles(aJson.items || []);
      if (pRes.ok) {
        setPromotions((await pRes.json()).items || []);
      }
      if (flRes.ok) {
        setPromoFlares((await flRes.json()).flares || []);
      }
      const cmdList = (await cRes.json()).commandes || [];
      setCommandes(cmdList);
      const drafts = {};
      for (const c of cmdList) {
        drafts[c.id] = { statut_paiement: c.statut_paiement || 'Non payée', montant_paye: String(c.montant_paye ?? 0) };
      }
      setPayDrafts(drafts);
      if (tRes.ok) {
        setTechniciens((await tRes.json()).techniciens || []);
      }
      setB2b((await bRes.json()).demandes || []);
      setMessages((await mRes.json()).messages || []);
      if (rRes.ok) {
        const rList = (await rRes.json()).reclamations || [];
        setReclamations(rList);
        const rDrafts = {};
        for (const r of rList) {
          rDrafts[r.id] = { statut: r.statut || 'En attente', reponse_admin: r.reponse_admin || '' };
        }
        setReclDrafts(rDrafts);
      }
      if (prRes.ok) {
        const prData = (await prRes.json()).parametres || {};
        setSiteParams((prev) => ({
          ...prev,
          ...prData,
          activer_b2b: prData.activer_b2b === '1' ? '1' : '0',
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, [isAuthenticated, q]);

  useEffect(() => {
    if (!isAuthenticated) return;
    adminFetch(`/api/admin/articles?q=${encodeURIComponent(promoSearch)}&limit=15`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setPromoCandidates(d.items || []))
      .catch(() => {});
  }, [isAuthenticated, promoSearch]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...creds, access_key: secretKey }),
    });
    if (res.status === 404) {
      navigate('/', { replace: true });
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify(data.error || t('Identifiant ou mot de passe incorrect', 'اسم المستخدم أو كلمة السر غالطة'), 'error');
    } else {
      setCreds((c) => ({ ...c, password: '' }));
      setIsAuthenticated(true);
      notify(t('Connecté au Back-Office BADRPHONE', 'مرحبا بك فلوحة إدارة BADRPHONE'));
    }
  };

  const handleLogout = async () => {
    await adminFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setIsAuthenticated(false);
    notify(t('Déconnecté', 'تم تسجيل الخروج'));
  };

  const saveArticle = async (e) => {
    e.preventDefault();
    const url = editingArt ? `/api/admin/articles/${editingArt.id}` : '/api/admin/articles';
    const method = editingArt ? 'PUT' : 'POST';
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify(artForm),
    });
    if (res.ok) {
      notify(editingArt ? t('Produit mis à jour', 'تم تحديث المنتوج بنجاح') : t('Produit créé', 'تمت إضافة المنتوج بنجاح'));
      setEditingArt(null);
      setArtForm({
        libelle: '',
        code: '',
        code_barre: '',
        prix_vente: '',
        prix_ancien: '',
        prix_technicien: '',
        stock_reel: '10',
        famille_id: familles[0]?.id || '',
        image_url: '',
      });
      loadAll();
      refreshBootstrap();
    } else {
      const err = await res.json();
      notify(err.error || t('Erreur enregistrement', 'وقع خطأ أثناء الحفظ'), 'error');
    }
  };

  const deleteArticle = async (id) => {
    if (!confirm(t('Supprimer ce produit ?', 'واش متأكد باغي تمسح هاد المنتوج؟'))) return;
    await adminFetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
    notify(t('Produit supprimé', 'تم حذف المنتوج'));
    loadAll();
    refreshBootstrap();
  };

  const createFamily = async (e) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin/familles', {
      method: 'POST',
      body: JSON.stringify({ libelle: newFamName, groupe_univers: newFamUnivers }),
    });
    if (res.ok) {
      setNewFamName('');
      notify(t('Nouvelle catégorie ajoutée', 'تمت إضافة الصنف الجديد'));
      loadAll();
      refreshBootstrap();
    }
  };

  const updateOrderStatus = async (id, statut) => {
    const res = await adminFetch(`/api/admin/commandes/${id}/statut`, {
      method: 'PATCH',
      body: JSON.stringify({ statut }),
    });
    const data = await res.json().catch(() => ({}));
    if (statut === 'Livrée' || data.is_archived) {
      notify(t(`Commande #${id} livrée et archivée automatiquement`, `تم توصيل وأرشفة الطلبية #${id} أوتوماتيكياً`));
    } else {
      notify(t(`Commande #${id} mise à jour`, `تم تحديث حالة الطلبية #${id}`));
    }
    loadAll();
  };

  const toggleOrderArchive = async (id, nextArchived) => {
    const res = await adminFetch(`/api/admin/commandes/${id}/archive`, {
      method: 'PATCH',
      body: JSON.stringify({ is_archived: nextArchived }),
    });
    if (res.ok) {
      notify(nextArchived ? t(`Commande #${id} archivée`, `تمت أرشفة الطلبية #${id}`) : t(`Commande #${id} restaurée`, `تم استرجاع الطلبية #${id}`));
      loadAll();
    }
  };

  const saveTechnicien = async (e) => {
    e.preventDefault();
    const url = editingTech ? `/api/admin/techniciens/${editingTech.id}` : '/api/admin/techniciens';
    const method = editingTech ? 'PUT' : 'POST';
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify(techForm),
    });
    const data = await res.json();
    if (res.ok) {
      notify(editingTech ? t('Compte technicien mis à jour', 'تم تحديث حساب التقني') : t('Compte technicien créé avec son lien privé !', 'تم إنشاء حساب التقني والرابط الخاص بنجاح!'));
      if (!editingTech && data.technicien) {
        setLastCreatedTech(data.technicien);
      }
      setEditingTech(null);
      setTechForm({ nom: '', boutique_nom: '', telephone: '', ville: 'Agadir', adresse: '', password: '', remise_defaut: '0' });
      loadAll();
    } else {
      notify(data.error || t('Erreur technicien', 'وقع مشكل فحساب التقني'), 'error');
    }
  };

  const buildTechLink = (accessToken) => `${window.location.origin}/pro/${accessToken}`;

  const copyTechLink = async (accessToken) => {
    try {
      await navigator.clipboard.writeText(buildTechLink(accessToken));
      notify(t('Lien privé copié !', 'تم نسخ الرابط الخاص!'));
    } catch {
      notify(buildTechLink(accessToken), 'info');
    }
  };

  const buildTechWhatsAppHref = (tech) => {
    const waPhone = formatWaPhone(tech.telephone);
    const link = buildTechLink(tech.access_token);
    const text = [
      `Bonjour ${tech.boutique_nom || tech.nom},`,
      'Voici votre lien privé d’accès Technicien Pro BADRPHONE (tarifs pièces atelier & factures) :',
      link,
      `Téléphone : ${tech.telephone}`,
      '(Utilisez le mot de passe communiqué par BADRPHONE)',
    ].join('\n');
    return waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const regenerateTechLink = async (id) => {
    const res = await adminFetch(`/api/admin/techniciens/${id}/regenerate-link`, {
      method: 'POST',
    });
    if (res.ok) {
      notify(t('Nouveau lien privé généré', 'تم تجديد الرابط الخاص'));
      loadAll();
    }
  };

  const resetFlareForm = () => {
    setEditingFlare(null);
    setFlareForm(EMPTY_FLARE_FORM);
  };

  const editFlare = (f) => {
    setEditingFlare(f);
    setFlareForm({
      badge_fr: f.badge_fr || 'PROMO FLASH',
      badge_ary: f.badge_ary || 'برومو فلاش',
      titre_fr: f.titre_fr || '',
      titre_ary: f.titre_ary || '',
      sous_titre_fr: f.sous_titre_fr || '',
      sous_titre_ary: f.sous_titre_ary || '',
      cta_fr: f.cta_fr || 'Profiter des promos',
      cta_ary: f.cta_ary || 'استافد من التخفيضات',
      cta_link: f.cta_link || '/boutique?promo=1',
      image_url: f.image_url || '',
      theme: f.theme || 'crimson',
      is_active: Boolean(f.is_active),
      is_default: Boolean(f.is_default),
    });
  };

  const saveFlare = async (e) => {
    e.preventDefault();
    const url = editingFlare ? `/api/admin/promo-flares/${editingFlare.id}` : '/api/admin/promo-flares';
    const method = editingFlare ? 'PUT' : 'POST';
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify(flareForm),
    });
    const data = await res.json();
    if (res.ok) {
      notify(editingFlare ? t('Bannière Flare mise à jour', 'تم تحديث شريحة برومو فلاش') : t('Nouvelle bannière Flare créée !', 'تم إنشاء شريحة برومو فلاش!'));
      resetFlareForm();
      loadAll();
    } else {
      notify(data.error || t('Erreur bannière Flare', 'وقع مشكل فحفظ الشريحة'), 'error');
    }
  };

  const toggleFlareActive = async (flare) => {
    const res = await adminFetch(`/api/admin/promo-flares/${flare.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: !flare.is_active }),
    });
    if (res.ok) {
      notify(flare.is_active ? t('Flare masqué sur l’accueil', 'تم إخفاء الشريحة') : t('Flare activé sur l’accueil', 'تم تفعيل الشريحة'));
      loadAll();
    }
  };

  const setDefaultFlare = async (id) => {
    const res = await adminFetch(`/api/admin/promo-flares/${id}/default`, {
      method: 'PATCH',
    });
    if (res.ok) {
      notify(t('Flare défini comme 1er slide par défaut !', 'تم تعيين الشريحة كأول سلايد افتراضي!'));
      loadAll();
    }
  };

  const deleteFlare = async (id) => {
    const res = await adminFetch(`/api/admin/promo-flares/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      if (editingFlare?.id === id) resetFlareForm();
      notify(t('Bannière Flare supprimée', 'تم حذف الشريحة'));
      loadAll();
    }
  };

  const updateOrderPayment = async (id, draft) => {
    const res = await adminFetch(`/api/admin/commandes/${id}/paiement`, {
      method: 'PATCH',
      body: JSON.stringify({
        statut_paiement: draft.statut_paiement,
        montant_paye: Number(draft.montant_paye || 0),
      }),
    });
    if (res.ok) {
      notify(t(`Paiement commande #${id} enregistré`, `تم حفظ خلاص الطلبية #${id}`));
      loadAll();
    } else {
      const err = await res.json();
      notify(err.error || t('Erreur paiement', 'وقع مشكل فالخلاص'), 'error');
    }
  };

  const updateReclamation = async (id, draft) => {
    const res = await adminFetch(`/api/admin/reclamations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      notify(t(`Réclamation #${id} mise à jour`, `تم تحديث البلاغ #${id}`));
      loadAll();
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || t('Erreur réclamation', 'وقع مشكل فالبلاغ'), 'error');
    }
  };

  const toggleTechActive = async (tech) => {
    const res = await adminFetch(`/api/admin/techniciens/${tech.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: !tech.is_active }),
    });
    if (res.ok) {
      notify(tech.is_active ? t('Compte désactivé', 'تم إيقاف الحساب') : t('Compte activé', 'تم تفعيل الحساب'));
      loadAll();
    }
  };

  const deleteTechnicien = async (id) => {
    if (!confirm(t('Supprimer ou désactiver ce technicien ?', 'واش باغي تمسح أو توقف هاد التقني؟'))) return;
    await adminFetch(`/api/admin/techniciens/${id}`, { method: 'DELETE' });
    loadAll();
  };

  const applyPromotion = async (e) => {
    e.preventDefault();
    if (!selectedPromoArt) {
      notify(t('Choisissez d’abord un produit', 'اختار المنتوج أولاً'), 'error');
      return;
    }
    const payload = promoPrice
      ? {
          prix_vente: Number(promoPrice),
          prix_ancien:
            selectedPromoArt.prix_ancien && selectedPromoArt.prix_ancien > Number(promoPrice)
              ? Number(selectedPromoArt.prix_ancien)
              : Number(selectedPromoArt.prix_vente),
        }
      : { discount_percent: Number(promoPercent) };

    const res = await adminFetch(`/api/admin/articles/${selectedPromoArt.id}/promo`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || t('Erreur promotion', 'وقع مشكل فالتخفيض'), 'error');
      return;
    }
    notify(t('Promotion activée sur la page d’accueil !', 'تم تفعيل العرض فالصفحة الرئيسية بنجاح!'));
    setSelectedPromoArt(null);
    setPromoPrice('');
    loadAll();
    refreshBootstrap();
  };

  const removePromotion = async (id) => {
    const res = await adminFetch(`/api/admin/articles/${id}/promo`, {
      method: 'PATCH',
      body: JSON.stringify({ remove: true }),
    });
    if (res.ok) {
      notify(t('Promotion retirée', 'تمت إزالة التخفيض'));
      loadAll();
      refreshBootstrap();
    }
  };

  const saveSettings = async (updates, toastMsg) => {
    setSavingParams(true);
    try {
      const res = await adminFetch('/api/admin/parametres', {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        notify(toastMsg || t('Paramètres enregistrés', 'تم حفظ الإعدادات بنجاح'));
        await loadAll();
        await refreshBootstrap();
      }
    } finally {
      setSavingParams(false);
    }
  };

  const b2bEnabled = siteParams.activer_b2b === '1';

  const selectProductForPromo = (art) => {
    setSelectedPromoArt(art);
    setPromoPercent('20');
    setPromoPrice('');
    setTab('promotions');
  };

  const previewPromoBase = selectedPromoArt
    ? selectedPromoArt.prix_ancien && selectedPromoArt.prix_ancien > selectedPromoArt.prix_vente
      ? Number(selectedPromoArt.prix_ancien)
      : Number(selectedPromoArt.prix_vente)
    : 0;
  const previewPromoNew = selectedPromoArt
    ? promoPrice
      ? Number(promoPrice)
      : Math.max(1, Math.round(previewPromoBase * (1 - Number(promoPercent || 0) / 100) * 100) / 100)
    : 0;

  if (portalState !== 'valid') {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7 shadow-lg space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'ary' : 'fr')}
              className="px-3 py-1 rounded-full bg-[#F1F5F9] text-xs font-extrabold text-[#1D4ED8] cursor-pointer"
            >
              {lang === 'fr' ? '🇲🇦 الدارجة' : 'Français'}
            </button>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#22D3EE] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center">
            <h1 className="font-display font-extrabold text-xl text-[#0B132B]">
              {t('Administration BADRPHONE', 'لوحة إدارة BADRPHONE')}
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              {t(
                'Gestion des Catégories, Produits, Promotions & Commandes',
                'تسيير الأصناف، المنتوجات، التخفيضات والطلبيات'
              )}
            </p>
          </div>
          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold text-center">
            {t(
              'Portail privé protégé • Enregistrez ce lien en favori sur votre appareil',
              'بوابة خاصة ومحمية • سجل هاد الرابط فالمفضلة ديالك'
            )}
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              required
              autoComplete="username"
              placeholder={t('Identifiant', 'اسم المستخدم')}
              value={creds.username}
              onChange={(e) => setCreds({ ...creds, username: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              required
              type="password"
              autoComplete="current-password"
              placeholder={t('Mot de passe', 'كلمة السر')}
              value={creds.password}
              onChange={(e) => setCreds({ ...creds, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer">
              {t('Se connecter', 'دخول للوحة التحكم')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs = [
    ['articles', t('Produits', 'المنتوجات'), Package],
    ['promotions', t(`Promotions (${promotions.length})`, `التخفيضات (${promotions.length})`), Percent],
    ['techniciens', t(`Techniciens (${techniciens.length})`, `التقنيين (${techniciens.length})`), Wrench],
    ['familles', t('Catégories', 'الأصناف'), Layers],
    ['commandes', t('Commandes', 'الطلبيات'), ShoppingCart],
    ...(b2bEnabled ? [['b2b', t('Demandes B2B', 'طلبات B2B'), Building2]] : []),
    ['messages', t('Messages & Atelier', 'الرسائل والورشة'), Mail],
    ['parametres', t('Paramètres', 'الإعدادات'), Settings],
  ];

  return (
    <div className="bp-container py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">
            {t('Back-Office Boutique', 'لوحة تحكم المتجر')}
          </h1>
          <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5 mt-0.5">
            <Database className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{t('Base de données active :', 'قاعدة البيانات المفعلة :')}</span>
            <strong className="uppercase">{stats?.db_mode || '...'}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'fr' ? 'ary' : 'fr')}
            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-extrabold text-[#1D4ED8] cursor-pointer"
          >
            {lang === 'fr' ? '🇲🇦 الدارجة' : 'FR'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> {t('Déconnexion', 'خروج')}
          </button>
        </div>
      </div>

      {/* KPIs */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">{t('Catégories / Produits', 'الأصناف / المنتوجات')}</div>
            <div className="text-2xl font-extrabold text-[#0B132B] mt-1">
              {stats.familles_total} / {stats.articles_total}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">{t('Promotions actives', 'العروض والتخفيضات المفعلة')}</div>
            <div className="text-2xl font-extrabold text-[#E11D48] mt-1">{stats.promos_total ?? promotions.length}</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">
              {t(`Commandes (${stats.commandes_en_attente} en attente)`, `الطلبيات (${stats.commandes_en_attente} كتسنى)`)}
            </div>
            <div className="text-2xl font-extrabold text-[#1D4ED8] mt-1">{stats.commandes_total}</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
            <div className="text-xs text-[#64748B]">{t('Chiffre d’affaires Web', 'مجموع مبيعات الموقع')}</div>
            <div className="text-2xl font-extrabold text-[#10B981] mt-1">{formatPrice(stats.ca_total)}</div>
          </div>
        </div>
      )}

      {/* Onglets */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(([k, lbl, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
              tab === k ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
            }`}
          >
            <Icon className="w-4 h-4" /> {lbl}
          </button>
        ))}
      </div>

      {/* Onglet Produits */}
      {tab === 'articles' && (
        <div className="space-y-6">
          <form onSubmit={saveArticle} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <h3 className="sm:col-span-4 font-display font-bold text-sm text-[#0B132B]">
              {editingArt
                ? t(`Modifier : ${editingArt.libelle}`, `تعديل : ${editingArt.libelle}`)
                : t('Ajouter un nouveau produit', 'إضافة منتوج جديد')}
            </h3>
            <input
              required
              placeholder={t('Nom du produit *', 'سمية المنتوج *')}
              value={artForm.libelle}
              onChange={(e) => setArtForm({ ...artForm, libelle: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Référence / Code SKU (ex: ART001)', 'كود المنتوج SKU (المرجع الداخلي)')}
              title={t('Code référence interne unique du produit', 'المرجع الداخلي الخاص بالمنتوج')}
              value={artForm.code}
              onChange={(e) => setArtForm({ ...artForm, code: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Code-barres (optionnel)', 'الكود بار (اختياري)')}
              value={artForm.code_barre}
              onChange={(e) => setArtForm({ ...artForm, code_barre: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <select
              required
              value={artForm.famille_id}
              onChange={(e) => setArtForm({ ...artForm, famille_id: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-white"
            >
              <option value="">{t('Catégorie *', 'الصنف *')}</option>
              {familles.map((f) => (
                <option key={f.id} value={f.id}>
                  {getCatLabel(f, f.libelle, lang)}
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              step="0.01"
              placeholder={t('Prix de vente (DH) *', 'ثمن البيع بالدرهم *')}
              value={artForm.prix_vente}
              onChange={(e) => setArtForm({ ...artForm, prix_vente: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              type="number"
              step="0.01"
              placeholder={t('Ancien prix barré (pour promo)', 'الثمن القديم (باش تبان برومو)')}
              value={artForm.prix_ancien}
              onChange={(e) => setArtForm({ ...artForm, prix_ancien: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              type="number"
              step="0.01"
              placeholder={t('Prix Technicien Pro (DH, opt.)', 'ثمن التقني بالدرهم (اختياري)')}
              value={artForm.prix_technicien}
              onChange={(e) => setArtForm({ ...artForm, prix_technicien: e.target.value })}
              className="px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs"
            />
            <input
              type="number"
              placeholder={t('Stock réel', 'الكمية فالمخزون')}
              value={artForm.stock_reel}
              onChange={(e) => setArtForm({ ...artForm, stock_reel: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Lien image (optionnel)', 'رابط الصورة (اختياري)')}
              value={artForm.image_url}
              onChange={(e) => setArtForm({ ...artForm, image_url: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <div className="sm:col-span-4 flex gap-2">
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                <Plus className="w-4 h-4" /> {editingArt ? t('Enregistrer', 'حفظ التعديلات') : t('Créer produit', 'إضافة المنتوج')}
              </button>
              {editingArt && (
                <button type="button" onClick={() => setEditingArt(null)} className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold cursor-pointer">
                  {t('Annuler', 'إلغاء')}
                </button>
              )}
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
            <input
              placeholder={t('Rechercher un produit par nom, SKU ou code-barres...', 'قلب على منتوج بالسمية، كود SKU أو الكود بار...')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full mb-4 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5 text-start">{t('SKU', 'كود SKU')}</th>
                    <th className="py-2.5 text-start">{t('Produit', 'المنتوج')}</th>
                    <th className="py-2.5 text-start">{t('Catégorie', 'الصنف')}</th>
                    <th className="py-2.5 text-start">{t('Achat HT', 'ثمن الشراء')}</th>
                    <th className="py-2.5 text-start">{t('Vente TTC', 'ثمن البيع')}</th>
                    <th className="py-2.5 text-start">{t('Prix Tech.', 'ثمن التقني')}</th>
                    <th className="py-2.5 text-start">{t('Stock', 'الستوك')}</th>
                    <th className="py-2.5 text-end">{t('Actions', 'إجراءات')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {articles.map((a) => {
                    const hasPromo = a.prix_ancien && a.prix_ancien > a.prix_vente;
                    const pct = hasPromo ? Math.round(((a.prix_ancien - a.prix_vente) / a.prix_ancien) * 100) : 0;
                    return (
                      <tr key={a.id}>
                        <td className="py-2.5 font-mono" dir="ltr">{a.code}</td>
                        <td className="py-2.5 font-bold text-[#0B132B]">
                          <span>{a.libelle}</span>
                          {hasPromo && (
                            <span className="ms-2 px-1.5 py-0.5 rounded bg-[#E11D48] text-white text-[10px] font-extrabold" dir="ltr">
                              -{pct}%
                            </span>
                          )}
                        </td>
                        <td className="py-2.5">{getCatLabel(a.famille_id, a.famille_libelle, lang)}</td>
                        <td className="py-2.5 text-[#64748B]">{formatPrice(a.prix_achat_ht)}</td>
                        <td className="py-2.5 font-bold text-[#1D4ED8]">
                          {formatPrice(a.prix_vente)}
                          {hasPromo && (
                            <span className="block text-[10px] text-[#94A3B8] line-through">{formatPrice(a.prix_ancien)}</span>
                          )}
                        </td>
                        <td className="py-2.5 font-bold text-[#059669]">
                          {a.prix_technicien ? formatPrice(a.prix_technicien) : <span className="text-[#94A3B8]">—</span>}
                        </td>
                        <td className="py-2.5">{a.stock_reel}</td>
                        <td className="py-2.5 text-end whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            title={t('Mettre en promotion', 'دير لو تخفيض')}
                            onClick={() => selectProductForPromo(a)}
                            className="text-[#E11D48] hover:opacity-80 cursor-pointer"
                          >
                            <Tag className="w-4 h-4 inline" />
                          </button>
                          <button
                            type="button"
                            title={t('Modifier', 'تعديل')}
                            onClick={() => {
                              setEditingArt(a);
                              setArtForm({
                                libelle: a.libelle,
                                code: a.code,
                                code_barre: a.code_barre || '',
                                prix_vente: String(a.prix_vente),
                                prix_ancien: a.prix_ancien ? String(a.prix_ancien) : '',
                                prix_technicien: a.prix_technicien ? String(a.prix_technicien) : '',
                                stock_reel: String(a.stock_reel),
                                famille_id: String(a.famille_id),
                                image_url: a.image_url || '',
                              });
                            }}
                            className="text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4 inline" />
                          </button>
                          <button
                            type="button"
                            title={t('Supprimer', 'مسح')}
                            onClick={() => deleteArticle(a.id)}
                            className="text-[#E11D48] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Onglet Promotions */}
      {tab === 'promotions' && (
        <div className="space-y-6">
          {/* Gestion des Bannières Flare Hero sur la page d'accueil */}
          {(() => {
            const activeFlaresCount = promoFlares.filter((f) => f.is_active).length;
            const isFlareLive = promotions.length > 0 && activeFlaresCount > 0;
            const previewTheme = getFlareTheme(flareForm.theme);
            const maxPromoPct = promotions.reduce((m, p) => Math.max(m, Number(p.discount_percent || 0)), 0);
            return (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-extrabold text-sm text-[#0B132B] flex items-center gap-2">
                      <Flame className="w-4 h-4 text-[#E11D48]" />
                      <span>
                        {t(
                          'Bannières Flare Accueil (Slide Promo en haut du site)',
                          'شرائح برومو فلاش فالواجهة الرئيسية (أول سلايد فوق)'
                        )}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {t(
                        'Le Flare défini par défaut s’affiche automatiquement en 1er slide sur Web et Mobile dès qu’au moins 1 produit est en promotion.',
                        'الشريحة الافتراضية كتبان تلقائياً فأول سلايد فالويب والموبايل غير يكون على الأقل منتوج واحد فالتخفيض.'
                      )}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                      isFlareLive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${isFlareLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                    {isFlareLive
                      ? t(`Visible en haut de l’accueil (${activeFlaresCount} actif)`, `باين فوق فالصفحة الرئيسية (${activeFlaresCount} مفعّل)`)
                      : promotions.length === 0
                      ? t('En attente d’au moins 1 produit en promo', 'كيستنى تفعيل تخفيض على منتوج واحد على الأقل')
                      : t('Aucun Flare actif pour le moment', 'ما كاين حتى شريحة فلاش مفعلة دابا')}
                  </span>
                </div>

                {/* Liste des Flares existants */}
                {promoFlares.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {promoFlares.map((fl) => {
                      const th = getFlareTheme(fl.theme);
                      return (
                        <div
                          key={fl.id}
                          className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                            fl.is_default ? 'border-[#E11D48] bg-rose-50/30' : 'border-[#E2E8F0] bg-[#FAFAFB]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-r ${th.swatch} shrink-0 border border-white shadow-xs`} />
                                <span className="px-2 py-0.5 rounded bg-[#0B132B] text-white text-[10px] font-extrabold">
                                  {t(fl.badge_fr, fl.badge_ary || fl.badge_fr)}
                                </span>
                                {fl.is_default && (
                                  <span className="px-2 py-0.5 rounded bg-[#E11D48] text-white text-[10px] font-extrabold inline-flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-current" />
                                    {t('1er slide par défaut', 'الافتراضي الأول')}
                                  </span>
                                )}
                                {!fl.is_active && (
                                  <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-bold">
                                    {t('Masqué', 'مخفي')}
                                  </span>
                                )}
                              </div>
                              <div className="font-bold text-xs text-[#0B132B]">{t(fl.titre_fr, fl.titre_ary || fl.titre_fr)}</div>
                              <div className="text-[11px] text-[#64748B] truncate" dir="ltr">
                                {fl.cta_link} • {th.labelFr}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EAECEF]">
                            {!fl.is_default && (
                              <button
                                type="button"
                                onClick={() => setDefaultFlare(fl.id)}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Star className="w-3 h-3" />
                                {t('Définir par défaut', 'ديرو افتراضي')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleFlareActive(fl)}
                              className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              {fl.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              {fl.is_active ? t('Masquer', 'إخفاء') : t('Activer', 'تفعيل')}
                            </button>
                            <button
                              type="button"
                              onClick={() => editFlare(fl)}
                              className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-[#1D4ED8] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              {t('Modifier', 'تعديل')}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteFlare(fl.id)}
                              className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ms-auto"
                            >
                              <Trash2 className="w-3 h-3" />
                              {t('Supprimer', 'مسح')}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Formulaire création / modification Flare + Mini-aperçu */}
                <form onSubmit={saveFlare} className="pt-3 border-t border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-xs text-[#0B132B]">
                      {editingFlare
                        ? t(`Modifier la bannière Flare #${editingFlare.id}`, `تعديل شريحة برومو فلاش #${editingFlare.id}`)
                        : t('Ajouter une nouvelle bannière Flare Accueil', 'إضافة شريحة برومو فلاش جديدة للواجهة')}
                    </h4>
                    {editingFlare && (
                      <button type="button" onClick={resetFlareForm} className="text-xs font-bold text-[#64748B] hover:text-[#0F172A] cursor-pointer">
                        {t('Annuler modification', 'إلغاء التعديل')}
                      </button>
                    )}
                  </div>

                  {/* Mini aperçu temps réel */}
                  <div className={`rounded-xl p-4 bg-gradient-to-br ${previewTheme.heroBg} text-white flex flex-wrap items-center justify-between gap-3`}>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${previewTheme.badgeBg}`}>
                          <Flame className="w-3 h-3" />
                          <span>{t(flareForm.badge_fr || 'PROMO FLASH', flareForm.badge_ary || flareForm.badge_fr || 'برومو فلاش')}</span>
                        </span>
                        {maxPromoPct > 0 && (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${previewTheme.accentPill}`} dir="ltr">
                            <Sparkles className="w-3 h-3" /> -{maxPromoPct}%
                          </span>
                        )}
                      </div>
                      <div className="font-display font-extrabold text-sm truncate">
                        {t(
                          flareForm.titre_fr || 'Titre du Flare Accueil...',
                          flareForm.titre_ary || flareForm.titre_fr || 'عنوان شريحة برومو فلاش...'
                        )}
                      </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 ${previewTheme.ctaClass}`}>
                      {t(flareForm.cta_fr || 'Profiter des promos', flareForm.cta_ary || flareForm.cta_fr || 'استافد من التخفيضات')}
                    </span>
                  </div>

                  {/* Choix du thème visuel */}
                  <div>
                    <div className="text-[11px] font-bold text-[#334155] mb-1.5">
                      {t('Couleur / Thème du Flare :', 'لون / ستيل الشريحة :')}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {FLARE_THEME_LIST.map((th) => (
                        <button
                          key={th.key}
                          type="button"
                          onClick={() => setFlareForm({ ...flareForm, theme: th.key })}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
                            flareForm.theme === th.key ? 'border-[#0B132B] bg-slate-100 text-[#0B132B]' : 'border-[#CBD5E1] bg-white text-[#475569]'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full bg-gradient-to-r ${th.swatch}`} />
                          <span>{t(th.labelFr, th.labelAry)}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      placeholder={t('Badge FR (ex: PROMO FLASH)', 'بادج بالفرنسية')}
                      value={flareForm.badge_fr}
                      onChange={(e) => setFlareForm({ ...flareForm, badge_fr: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Badge Darija (ex: برومو فلاش)', 'بادج بالدارجة')}
                      value={flareForm.badge_ary}
                      onChange={(e) => setFlareForm({ ...flareForm, badge_ary: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      required
                      placeholder={t('Titre FR *', 'العنوان بالفرنسية *')}
                      value={flareForm.titre_fr}
                      onChange={(e) => setFlareForm({ ...flareForm, titre_fr: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Titre Darija', 'العنوان بالدارجة')}
                      value={flareForm.titre_ary}
                      onChange={(e) => setFlareForm({ ...flareForm, titre_ary: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Sous-titre FR', 'الوصف بالفرنسية')}
                      value={flareForm.sous_titre_fr}
                      onChange={(e) => setFlareForm({ ...flareForm, sous_titre_fr: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Sous-titre Darija', 'الوصف بالدارجة')}
                      value={flareForm.sous_titre_ary}
                      onChange={(e) => setFlareForm({ ...flareForm, sous_titre_ary: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Texte bouton FR', 'نص الزر بالفرنسية')}
                      value={flareForm.cta_fr}
                      onChange={(e) => setFlareForm({ ...flareForm, cta_fr: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <input
                      placeholder={t('Texte bouton Darija', 'نص الزر بالدارجة')}
                      value={flareForm.cta_ary}
                      onChange={(e) => setFlareForm({ ...flareForm, cta_ary: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                    <div className="space-y-1">
                      <input
                        placeholder={t('Lien bouton (ex: /boutique?promo=1)', 'رابط الزر')}
                        value={flareForm.cta_link}
                        onChange={(e) => setFlareForm({ ...flareForm, cta_link: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                        dir="ltr"
                      />
                      <div className="flex flex-wrap gap-1">
                        {['/boutique?promo=1', '/boutique', '/categories'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setFlareForm({ ...flareForm, cta_link: preset })}
                            className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono text-[#334155] cursor-pointer"
                            dir="ltr"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      placeholder={t('Image URL (vide = photo du top produit promo)', 'رابط الصورة (خاوية = صورة منتوج برومو تلقائياً)')}
                      value={flareForm.image_url}
                      onChange={(e) => setFlareForm({ ...flareForm, image_url: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                      dir="ltr"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#334155]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={flareForm.is_active}
                          onChange={(e) => setFlareForm({ ...flareForm, is_active: e.target.checked })}
                        />
                        <span>{t('Activer sur l’accueil', 'تفعيل فالصفحة الرئيسية')}</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={flareForm.is_default}
                          onChange={(e) => setFlareForm({ ...flareForm, is_default: e.target.checked })}
                        />
                        <span>{t('Définir comme 1er slide par défaut', 'تعيين كأول سلايد افتراضي')}</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#0B132B] hover:bg-[#1E293B] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{editingFlare ? t('Enregistrer le Flare', 'حفظ التعديلات') : t('Créer le Flare Accueil', 'إضافة شريحة برومو فلاش')}</span>
                    </button>
                  </div>
                </form>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Sélection produit */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#0B132B]">
                {t('1. Choisir un produit à mettre en promotion', '1. اختار المنتوج اللي باغي دير ليه التخفيض')}
              </h3>
              <div className="relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  placeholder={t('Chercher produit par nom ou SKU...', 'قلب على منتوج بالسمية أو SKU...')}
                  value={promoSearch}
                  onChange={(e) => setPromoSearch(e.target.value)}
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9] border border-[#EAECEF] rounded-xl">
                {promoCandidates.map((art) => {
                  const selected = selectedPromoArt?.id === art.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => {
                        setSelectedPromoArt(art);
                        setPromoPrice('');
                      }}
                      className={`w-full text-start px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        selected ? 'bg-[#EFF6FF] font-bold text-[#1D4ED8]' : 'hover:bg-[#F8FAFC] text-[#0F172A]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{art.libelle}</div>
                        <div className="text-[10px] text-[#64748B]" dir="ltr">{art.code}</div>
                      </div>
                      <span className="shrink-0 font-bold text-[#0F172A]">{formatPrice(art.prix_vente)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Configurer la remise */}
            <form onSubmit={applyPromotion} className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
              <h3 className="font-display font-bold text-sm text-[#0B132B]">
                {t('2. Définir la réduction (affichée sur la page d’accueil)', '2. حدد نسبة أو ثمن التخفيض (غادي يبان فـ الصفحة الرئيسية)')}
              </h3>

              {selectedPromoArt ? (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-xs">
                  <div className="font-extrabold text-[#0B132B]">{selectedPromoArt.libelle}</div>
                  <div className="text-[#64748B]">
                    {t('Prix actuel :', 'الثمن الحالي :')} <strong>{formatPrice(previewPromoBase)}</strong>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {t('Sélectionnez un produit dans la liste ci-contre.', 'اختار شي منتوج من الليستة باش تحدد لو التخفيض.')}
                </div>
              )}

              <div>
                <div className="text-xs font-bold text-[#334155] mb-2">
                  {t('Réduction rapide (%)', 'نسبة التخفيض السريعة (%)')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {['10', '15', '20', '25', '30', '40'].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        setPromoPercent(pct);
                        setPromoPrice('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                        !promoPrice && promoPercent === pct
                          ? 'bg-[#E11D48] text-white'
                          : 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
                      }`}
                      dir="ltr"
                    >
                      -{pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#334155] mb-1">
                    {t('Ou pourcentage personnalisé (%)', 'أو نسبة مخصصة (%)')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="94"
                    value={promoPercent}
                    onChange={(e) => {
                      setPromoPercent(e.target.value);
                      setPromoPrice('');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#334155] mb-1">
                    {t('Ou nouveau prix promo exact (DH)', 'أو الثمن الجديد مباشرة (درهم)')}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={t('Optionnel', 'اختياري')}
                    value={promoPrice}
                    onChange={(e) => setPromoPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
              </div>

              {selectedPromoArt && previewPromoNew > 0 && previewPromoNew < previewPromoBase && (
                <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs flex items-center justify-between">
                  <span className="font-bold text-[#065F46]">{t('Aperçu prix final :', 'الثمن الجديد بعد التخفيض :')}</span>
                  <span className="flex items-center gap-2">
                    <span className="line-through text-[#64748B]">{formatPrice(previewPromoBase)}</span>
                    <span className="font-extrabold text-[#E11D48] text-sm">{formatPrice(previewPromoNew)}</span>
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedPromoArt}
                className="w-full py-3 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Percent className="w-4 h-4" />
                <span>{t('Activer la promotion sur le site', 'تفعيل التخفيض فالموقع')}</span>
              </button>
            </form>
          </div>

          {/* Liste des promotions actives */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
            <h3 className="font-display font-bold text-sm text-[#0B132B]">
              {t(`Promotions actives sur la page d’accueil (${promotions.length})`, `التخفيضات المفعلة فالصفحة الرئيسية (${promotions.length})`)}
            </h3>
            {promotions.length === 0 ? (
              <p className="text-xs text-[#64748B]">{t('Aucune promotion active.', 'ما كاين حتى تخفيض مفعل دابا.')}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {promotions.map((p) => (
                  <div key={p.id} className="p-3.5 rounded-xl border border-[#EAECEF] bg-[#FAFAFB] flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#E11D48] text-white text-[10px] font-extrabold" dir="ltr">
                          -{p.discount_percent}%
                        </span>
                        <span className="text-xs font-bold text-[#0F172A] truncate">{p.libelle}</span>
                      </div>
                      <div className="flex items-baseline gap-2 text-xs">
                        <span className="font-extrabold text-[#1D4ED8]">{formatPrice(p.prix_vente)}</span>
                        <span className="line-through text-[#94A3B8] text-[11px]">{formatPrice(p.prix_ancien)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePromotion(p.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      {t('Retirer', 'إزالة')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Onglet Techniciens (créés uniquement par l'admin) */}
      {tab === 'techniciens' && (
        <div className="space-y-6">
          <form onSubmit={saveTechnicien} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <h3 className="sm:col-span-3 font-display font-bold text-sm text-[#0B132B]">
              {editingTech
                ? t(`Modifier technicien : ${editingTech.nom}`, `تعديل حساب التقني : ${editingTech.nom}`)
                : t('Créer un compte technicien (accès tarifs pro)', 'إنشاء حساب تقني جديد (أتمنة خاصة)')}
            </h3>
            <input
              required
              placeholder={t('Nom complet du technicien *', 'سمية التقني *')}
              value={techForm.nom}
              onChange={(e) => setTechForm({ ...techForm, nom: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Nom de sa boutique / atelier', 'سمية المحل أو الورشة')}
              value={techForm.boutique_nom}
              onChange={(e) => setTechForm({ ...techForm, boutique_nom: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              required
              dir="ltr"
              placeholder={t('Téléphone (identifiant connexion) *', 'رقم الهاتف (باش يدخل) *')}
              value={techForm.telephone}
              onChange={(e) => setTechForm({ ...techForm, telephone: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              required={!editingTech}
              type="password"
              placeholder={editingTech ? t('Nouveau mot de passe (laisser vide = inchangé)', 'كلمة سر جديدة (اختياري)') : t('Mot de passe *', 'كلمة السر *')}
              value={techForm.password}
              onChange={(e) => setTechForm({ ...techForm, password: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Ville (ex: Agadir)', 'المدينة (مثلا: أكادير)')}
              value={techForm.ville}
              onChange={(e) => setTechForm({ ...techForm, ville: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              type="number"
              min="0"
              max="90"
              step="1"
              placeholder={t('Remise par défaut % (si pas de prix fixe)', 'نسبة التخفيض العامة %')}
              title={t('Appliquée aux produits qui n’ont pas de prix technicien fixe', 'كتطبق على المنتوجات اللي ما عندهاش ثمن تقني محدد')}
              value={techForm.remise_defaut}
              onChange={(e) => setTechForm({ ...techForm, remise_defaut: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <input
              placeholder={t('Adresse boutique technicien', 'عنوان محل التقني')}
              value={techForm.adresse}
              onChange={(e) => setTechForm({ ...techForm, adresse: e.target.value })}
              className="sm:col-span-3 px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-4 h-4" />
                {editingTech ? t('Enregistrer', 'حفظ التعديلات') : t('Créer compte technicien', 'إنشاء حساب التقني')}
              </button>
              {editingTech && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTech(null);
                    setTechForm({ nom: '', boutique_nom: '', telephone: '', ville: 'Agadir', adresse: '', password: '', remise_defaut: '0' });
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-xs font-bold cursor-pointer"
                >
                  {t('Annuler', 'إلغاء')}
                </button>
              )}
            </div>
          </form>

          {lastCreatedTech && lastCreatedTech.access_token && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {t(
                    `Lien privé généré pour ${lastCreatedTech.boutique_nom || lastCreatedTech.nom} :`,
                    `الرابط الخاص ديال ${lastCreatedTech.boutique_nom || lastCreatedTech.nom} :`
                  )}
                </span>
              </div>
              <div className="bg-white px-3 py-2 rounded-xl border border-emerald-200 font-mono text-[11px] break-all select-all" dir="ltr">
                {buildTechLink(lastCreatedTech.access_token)}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyTechLink(lastCreatedTech.access_token)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> {t('Copier le lien', 'نسخ الرابط')}
                </button>
                <a
                  href={buildTechWhatsAppHref(lastCreatedTech)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#25D366] text-white font-bold inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> {t('Envoyer sur WhatsApp', 'صيفط ليه فالواتساب')}
                </a>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-display font-bold text-sm text-[#0B132B]">
                {t(`Comptes Techniciens enregistrés (${techniciens.length})`, `حسابات التقنيين المسجلين (${techniciens.length})`)}
              </h3>
              <div className="relative sm:w-80">
                <Search className="w-4 h-4 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  placeholder={t('Rechercher un technicien, boutique ou tél...', 'قلب على تقني، محل أو هاتف...')}
                  value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>
            </div>
            {(() => {
              const ql = techSearch.trim().toLowerCase();
              const filteredTechs = techniciens.filter(
                (tech) =>
                  !ql ||
                  String(tech.nom || '').toLowerCase().includes(ql) ||
                  String(tech.boutique_nom || '').toLowerCase().includes(ql) ||
                  String(tech.telephone || '').toLowerCase().includes(ql) ||
                  String(tech.ville || '').toLowerCase().includes(ql)
              );
              if (filteredTechs.length === 0) {
                return <p className="text-xs text-[#64748B]">{t('Aucun technicien trouvé.', 'ما لقينا حتى تقني.')}</p>;
              }
              return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredTechs.map((tech) => (
                  <div key={tech.id} className="p-4 rounded-2xl border border-[#E2E8F0] space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-[#0B132B]">
                          {tech.boutique_nom ? `${tech.boutique_nom} (${tech.nom})` : tech.nom}
                        </div>
                        <div className="text-[#64748B]" dir="ltr">{tech.telephone} • {tech.ville || 'Agadir'}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${tech.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {tech.is_active ? t('Actif', 'مفعل') : t('Désactivé', 'موقوف')}
                      </span>
                    </div>

                    {tech.access_token && (
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#64748B] inline-flex items-center gap-1">
                            <Link2 className="w-3 h-3 text-[#1D4ED8]" /> {t('Lien privé :', 'الرابط الخاص :')}
                          </span>
                          <button
                            type="button"
                            onClick={() => regenerateTechLink(tech.id)}
                            className="text-[10px] font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" /> {t('Régénérer', 'تجديد')}
                          </button>
                        </div>
                        <div className="font-mono text-[10.5px] text-[#0F172A] truncate" dir="ltr">
                          {buildTechLink(tech.access_token)}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyTechLink(tech.access_token)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1] text-[#0F172A] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" /> {t('Copier', 'نسخ')}
                          </button>
                          <a
                            href={buildTechWhatsAppHref(tech)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-[#25D366] text-white font-bold inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" /> {t('Envoyer WhatsApp', 'صيفط فالواتساب')}
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 bg-[#F8FAFC] p-2.5 rounded-xl text-center">
                      <div>
                        <div className="text-[10px] text-[#64748B]">{t('Commandes', 'الطلبيات')}</div>
                        <div className="font-extrabold text-[#0B132B]">{tech.nb_commandes}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#64748B]">{t('Payé', 'مدفوع')}</div>
                        <div className="font-extrabold text-emerald-700">{formatPrice(tech.total_paye)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#64748B]">{t('Reste', 'الباقي')}</div>
                        <div className="font-extrabold text-rose-600">{formatPrice(tech.reste_a_payer)}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTech(tech);
                          setTechForm({
                            nom: tech.nom,
                            boutique_nom: tech.boutique_nom || '',
                            telephone: tech.telephone,
                            ville: tech.ville || 'Agadir',
                            adresse: tech.adresse || '',
                            password: '',
                            remise_defaut: String(tech.remise_defaut || 0),
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] font-bold cursor-pointer"
                      >
                        {t('Modifier', 'تعديل')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTechActive(tech)}
                        className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-[#334155] font-bold cursor-pointer"
                      >
                        {tech.is_active ? t('Désactiver', 'إيقاف') : t('Activer', 'تفعيل')}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTechnicien(tech.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-bold cursor-pointer"
                      >
                        {t('Supprimer', 'مسح')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Onglet Catégories */}
      {tab === 'familles' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-5">
          <form onSubmit={createFamily} className="flex flex-wrap gap-3">
            <input
              required
              placeholder={t('Nom nouvelle catégorie', 'سمية الصنف الجديد')}
              value={newFamName}
              onChange={(e) => setNewFamName(e.target.value)}
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <select
              value={newFamUnivers}
              onChange={(e) => setNewFamUnivers(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
            >
              {Object.entries(univers).map(([k, u]) => (
                <option key={k} value={k}>
                  {getUnivTitle(k, u.titre, lang)}
                </option>
              ))}
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer">
              {t('+ Ajouter Catégorie', '+ إضافة صنف')}
            </button>
          </form>
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              placeholder={t('Rechercher une catégorie par nom ou code...', 'قلب على صنف بالسمية أو الكود...')}
              value={famSearch}
              onChange={(e) => setFamSearch(e.target.value)}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {familles
              .filter((f) => {
                const ql = famSearch.trim().toLowerCase();
                if (!ql) return true;
                const darijaName = getCatLabel(f, f.libelle, 'ary').toLowerCase();
                return (
                  String(f.libelle || '').toLowerCase().includes(ql) ||
                  darijaName.includes(ql) ||
                  String(f.code || '').toLowerCase().includes(ql)
                );
              })
              .map((f) => (
              <div key={f.id} className="p-3.5 rounded-xl border border-[#E2E8F0] flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#0B132B]">{getCatLabel(f, f.libelle, lang)}</div>
                  <div className="text-[#64748B]">
                    {t('Code', 'الكود')}: {f.code} • {f.nb_articles} {t('produits', 'منتوج')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Onglet Commandes (Actives vs Archives Livrées + Recherche) */}
      {tab === 'commandes' && (() => {
        const activeCount = commandes.filter((c) => !c.is_archived).length;
        const archiveCount = commandes.filter((c) => c.is_archived).length;
        const ql = orderSearch.trim().toLowerCase();
        const visibleOrders = commandes.filter((c) => {
          const matchTab = orderArchiveView === 'archived' ? Boolean(c.is_archived) : !c.is_archived;
          if (!matchTab) return false;
          if (!ql) return true;
          const linesTxt = (c.lignes || []).map((l) => `${l.code} ${l.libelle}`).join(' ').toLowerCase();
          return (
            String(c.numero_commande || '').toLowerCase().includes(ql) ||
            String(c.numero_facture || '').toLowerCase().includes(ql) ||
            String(c.client_nom || '').toLowerCase().includes(ql) ||
            String(c.technicien_nom || '').toLowerCase().includes(ql) ||
            String(c.technicien_boutique || '').toLowerCase().includes(ql) ||
            String(c.client_telephone || '').toLowerCase().includes(ql) ||
            String(c.ville_nom || '').toLowerCase().includes(ql) ||
            String(c.adresse || '').toLowerCase().includes(ql) ||
            linesTxt.includes(ql)
          );
        });

        return (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOrderArchiveView('active')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                  orderArchiveView === 'active' ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#334155]'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{t(`Commandes en cours (${activeCount})`, `الطلبيات الحالية (${activeCount})`)}</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderArchiveView('archived')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                  orderArchiveView === 'archived' ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#334155]'
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                <span>{t(`Archives / Livrées (${archiveCount})`, `الأرشيف / المسلمة (${archiveCount})`)}</span>
              </button>
            </div>

            <div className="relative md:w-80">
              <Search className="w-4 h-4 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                placeholder={t('Rechercher n° CMD, client, tél, ville...', 'قلب برقم الطلبية، السمية، التيليفون...')}
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
          </div>

          {visibleOrders.length === 0 ? (
            <p className="text-sm text-[#64748B] py-4">
              {orderArchiveView === 'archived'
                ? t('Aucune commande archivée pour le moment.', 'ما كاينة حتى طلبية فالأرشيف دابا.')
                : t('Aucune commande active pour le moment.', 'ما كاينة حتى طلبية حالية دابا.')}
            </p>
          ) : (
            visibleOrders.map((c) => {
              const draft = payDrafts[c.id] || { statut_paiement: c.statut_paiement || 'Non payée', montant_paye: String(c.montant_paye ?? 0) };
              const stPay = c.statut_paiement || 'Non payée';
              return (
                <div key={c.id} className="p-4 rounded-2xl border border-[#E2E8F0] space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="text-xs space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#0B132B]" dir="ltr">
                          {c.numero_commande} — {formatPrice(c.total)}
                        </span>
                        {c.type_client === 'technicien' && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[10.5px] font-extrabold">
                            {t('Compte Technicien', 'حساب تقني')}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                            stPay === 'Payée'
                              ? 'bg-emerald-50 text-emerald-700'
                              : stPay === 'Partiellement payée'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {t(stPay, stPay === 'Payée' ? 'خالصة' : stPay === 'Partiellement payée' ? 'خالصة جزئياً' : 'مازال ما خالصاش')}
                        </span>
                      </div>
                      <div>
                        {c.technicien_boutique ? `${c.technicien_boutique} — ` : ''}
                        {c.client_nom} (<span dir="ltr">{c.client_telephone}</span>) • {c.ville_nom} — {c.adresse}
                      </div>
                      <div className="text-[#64748B]">
                        {c.lignes?.map((l) => `${l.quantite}x ${l.libelle}`).join(', ')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={c.statut}
                        onChange={(e) => updateOrderStatus(c.id, e.target.value)}
                        className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-white"
                      >
                        {ORDER_STATUSES.map(([val, lblAr]) => (
                          <option key={val} value={val}>
                            {t(val, lblAr)}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setDocModal({ order: c, mode: 'facture' })}
                        className="px-3 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{t('Facture / Bon', 'فاتورة / وصل')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleOrderArchive(c.id, !c.is_archived)}
                        title={c.is_archived ? t('Restaurer', 'استرجاع') : t('Archiver', 'أرشفة')}
                        className="px-3 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {c.is_archived ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                        <span>{c.is_archived ? t('Restaurer', 'استرجاع') : t('Archiver', 'أرشفة')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Contrôle Paiement */}
                  <div className="pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#475569]">{t('Paiement :', 'حالة الخلاص :')}</span>
                    <select
                      value={draft.statut_paiement}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPayDrafts((prev) => ({
                          ...prev,
                          [c.id]: {
                            statut_paiement: val,
                            montant_paye: val === 'Payée' ? String(c.total) : val === 'Non payée' ? '0' : draft.montant_paye,
                          },
                        }));
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white font-semibold"
                    >
                      {PAYMENT_STATUSES.map(([val, lblAr]) => (
                        <option key={val} value={val}>
                          {t(val, lblAr)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      placeholder={t('Montant payé (DH)', 'المبلغ المدفوع')}
                      value={draft.montant_paye}
                      onChange={(e) =>
                        setPayDrafts((prev) => ({
                          ...prev,
                          [c.id]: { ...draft, montant_paye: e.target.value },
                        }))
                      }
                      className="w-28 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1]"
                    />
                    <button
                      type="button"
                      onClick={() => updateOrderPayment(c.id, draft)}
                      className="px-3 py-1.5 rounded-lg bg-[#10B981] text-white font-bold cursor-pointer"
                    >
                      {t('Enregistrer paiement', 'حفظ الخلاص')}
                    </button>
                    <span className="text-[11px] text-[#64748B]">
                      {t('Payé:', 'مدفوع:')} {formatPrice(c.montant_paye)} • {t('Reste:', 'الباقي:')} {formatPrice(c.reste_a_payer)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
        );
      })()}

      {/* Onglet Demandes B2B (uniquement si activé dans Paramètres) */}
      {tab === 'b2b' && b2bEnabled && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
          {b2b.length === 0 ? (
            <p className="text-[#64748B]">{t('Aucune demande B2B.', 'ما كاين حتى طلب B2B.')}</p>
          ) : (
            b2b.map((d) => (
              <div key={d.id} className="p-4 rounded-xl border border-[#E2E8F0]">
                <div className="font-bold text-sm">
                  {d.entreprise} ({d.contact_nom}) — <span dir="ltr">{d.telephone}</span>
                </div>
                <div className="text-[#64748B] mt-1">
                  {d.famille_interet} • {t('Qté', 'الكمية')}: {d.quantite_estimee} • {d.ville}
                </div>
                <p className="mt-2 text-[#0F172A]">{d.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Onglet Messages, Réclamations Techniciens & Demandes Atelier */}
      {tab === 'messages' && (() => {
        const ql = msgSearch.trim().toLowerCase();
        const filteredMsgs = messages.filter(
          (m) =>
            !ql ||
            String(m.sujet || '').toLowerCase().includes(ql) ||
            String(m.nom || '').toLowerCase().includes(ql) ||
            String(m.telephone || '').toLowerCase().includes(ql) ||
            String(m.message || '').toLowerCase().includes(ql)
        );
        const filteredRecls = reclamations.filter(
          (r) =>
            !ql ||
            String(r.sujet || '').toLowerCase().includes(ql) ||
            String(r.message || '').toLowerCase().includes(ql) ||
            String(r.tech_nom || '').toLowerCase().includes(ql) ||
            String(r.tech_boutique || '').toLowerCase().includes(ql) ||
            String(r.numero_commande || '').toLowerCase().includes(ql)
        );
        return (
        <div className="space-y-5 text-xs">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                placeholder={t('Rechercher réclamation ou message (sujet, technicien, client, tél)...', 'قلب على بلاغ أو رسالة (الموضوع، التقني، التيليفون)...')}
                value={msgSearch}
                onChange={(e) => setMsgSearch(e.target.value)}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>

            <div className="space-y-3">
              <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
                {t(`Réclamations & Retours Techniciens (${filteredRecls.length})`, `بلاغات ومرجوعات التقنيين (${filteredRecls.length})`)}
              </h3>
              {filteredRecls.length === 0 ? (
                <p className="text-[#64748B]">{t('Aucune réclamation ou retour technicien.', 'ما كاين حتى بلاغ أو مرجوع من التقنيين.')}</p>
              ) : (
                filteredRecls.map((r) => {
                  const draft = reclDrafts[r.id] || { statut: r.statut || 'En attente', reponse_admin: r.reponse_admin || '' };
                  return (
                    <div key={r.id} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#FAFAFB] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-extrabold uppercase text-[10px]">
                            {r.type}
                          </span>
                          <span className="font-bold text-sm text-[#0B132B]">{r.sujet}</span>
                          {r.numero_commande && (
                            <span className="px-2 py-0.5 rounded bg-slate-200 text-[#0B132B] font-mono text-[10px]" dir="ltr">
                              {r.numero_commande}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#64748B]" dir="ltr">{r.date_creation}</span>
                      </div>
                      <div className="text-[11px] text-[#475569] font-semibold">
                        {r.tech_boutique ? `${r.tech_boutique} — ${r.tech_nom}` : r.tech_nom} (<span dir="ltr">{r.tech_telephone}</span>)
                      </div>
                      <p className="text-[#0F172A] whitespace-pre-line">{r.message}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                        <select
                          value={draft.statut}
                          onChange={(e) =>
                            setReclDrafts((prev) => ({
                              ...prev,
                              [r.id]: { ...draft, statut: e.target.value },
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white font-semibold"
                        >
                          {['En attente', 'En cours', 'Résolue', 'Refusée'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <input
                          placeholder={t('Réponse admin au technicien...', 'جواب الإدارة للتقني...')}
                          value={draft.reponse_admin}
                          onChange={(e) =>
                            setReclDrafts((prev) => ({
                              ...prev,
                              [r.id]: { ...draft, reponse_admin: e.target.value },
                            }))
                          }
                          className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => updateReclamation(r.id, draft)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0B132B] hover:bg-[#1D4ED8] text-white font-bold cursor-pointer"
                        >
                          {t('Enregistrer', 'حفظ')}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3">
            <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
              {t(`Messages & Demandes Atelier (${filteredMsgs.length})`, `الرسائل وطلبات الورشة (${filteredMsgs.length})`)}
            </h3>
            {filteredMsgs.length === 0 ? (
              <p className="text-[#64748B]">{t('Aucun message trouvé.', 'ما لقينا حتى رسالة.')}</p>
            ) : (
              filteredMsgs.map((m) => (
                <div key={m.id} className="p-4 rounded-xl border border-[#E2E8F0] space-y-1">
                  <div className="font-bold text-sm">
                    {m.sujet} — {m.nom} (<span dir="ltr">{m.telephone}</span>)
                  </div>
                  <p className="text-[#0F172A] whitespace-pre-line">{m.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {/* Onglet Paramètres (inclut activation B2B & Coopération) */}
      {tab === 'parametres' && (
        <div className="space-y-6">
          {/* Option B2B & Coopération */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#1D4ED8]" />
                <h3 className="font-display font-extrabold text-base text-[#0B132B]">
                  {t('Option B2B & Coopération (Vente en gros)', 'خيار البيع بالجملة والشراكة (B2B)')}
                </h3>
              </div>
              <p className="text-xs text-[#64748B]">
                {t(
                  'Activez ou masquez la section B2B & Coopération sur le site web et la version mobile.',
                  'فعّل أو خفي قسم البيع بالجملة والشراكة (B2B) فالموقع ديال الويب والموبايل.'
                )}
              </p>
            </div>
            <button
              type="button"
              disabled={savingParams}
              onClick={() => {
                const nextVal = b2bEnabled ? '0' : '1';
                setSiteParams((prev) => ({ ...prev, activer_b2b: nextVal }));
                saveSettings(
                  { activer_b2b: nextVal },
                  nextVal === '1'
                    ? t('B2B & Coopération activé sur le site', 'تم تفعيل قسم B2B فالموقع')
                    : t('B2B & Coopération masqué du site', 'تم إخفاء قسم B2B من الموقع')
                );
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 shrink-0 cursor-pointer ${
                b2bEnabled
                  ? 'bg-[#10B981] text-white'
                  : 'bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155]'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{b2bEnabled ? t('Activé sur le site', 'مفعل فالموقع') : t('Désactivé (masqué)', 'مخفي (غير مفعل)')}</span>
            </button>
          </div>

          {/* Paramètres généraux boutique */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSettings(siteParams);
            }}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <h3 className="sm:col-span-2 font-display font-bold text-sm text-[#0B132B]">
              {t('Coordonnées & Paramètres de la boutique', 'معلومات وإعدادات المتجر')}
            </h3>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Numéro de téléphone affiché', 'رقم الهاتف المعروض')}
              </label>
              <input
                dir="ltr"
                value={siteParams.telephone}
                onChange={(e) => setSiteParams({ ...siteParams, telephone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Numéro WhatsApp commandes (ex: 212702911187)', 'رقم الواتساب ديال الطلبيات')}
              </label>
              <input
                dir="ltr"
                value={siteParams.whatsapp}
                onChange={(e) => setSiteParams({ ...siteParams, whatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Horaires d’ouverture', 'أوقات العمل')}
              </label>
              <input
                value={siteParams.horaires}
                onChange={(e) => setSiteParams({ ...siteParams, horaires: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Seuil livraison gratuite (DH)', 'مبلغ التوصيل المجاني (درهم)')}
              </label>
              <input
                type="number"
                value={siteParams.seuil_livraison_gratuite}
                onChange={(e) => setSiteParams({ ...siteParams, seuil_livraison_gratuite: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Adresse de la boutique', 'عنوان المحل')}
              </label>
              <input
                value={siteParams.adresse_agadir}
                onChange={(e) => setSiteParams({ ...siteParams, adresse_agadir: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={savingParams}
                className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer"
              >
                {savingParams ? t('Enregistrement...', 'جاري الحفظ...') : t('Enregistrer les paramètres', 'حفظ الإعدادات')}
              </button>
            </div>
          </form>
        </div>
      )}
      {docModal && (
        <OrderDocumentModal
          order={docModal.order}
          initialMode={docModal.mode}
          onClose={() => setDocModal(null)}
        />
      )}
    </div>
  );
}
