import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Wrench,
  LogOut,
  ShoppingBag,
  ShoppingCart,
  FileText,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Clock,
  Lock,
  PhoneCall,
  Home,
  Package,
  CreditCard,
  RotateCcw,
  Search,
  ChevronLeft,
  ChevronRight,
  Zap,
  Flame,
  Plus,
  Send,
  User,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel } from '../i18n/darija';
import OrderDocumentModal from '../components/OrderDocumentModal';

export default function TechnicienPage() {
  const { accessToken } = useParams();
  const navigate = useNavigate();
  const {
    familles,
    lang,
    setLang,
    techToken,
    technicien,
    loginTechnicien,
    logoutTechnicien,
    techAuthHeaders,
    cartSummary,
    addToCart,
    setIsCartOpen,
    notify,
    t,
    formatPrice,
  } = useStore();

  const [creds, setCreds] = useState({ telephone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [checkingLink, setCheckingLink] = useState(Boolean(accessToken));
  const [linkValid, setLinkValid] = useState(false);
  const [linkInfo, setLinkInfo] = useState(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [commandes, setCommandes] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [homeData, setHomeData] = useState(null);
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offerIdx, setOfferIdx] = useState(0);

  // Onglet Produits
  const [prodSearch, setProdSearch] = useState('');
  const [prodCat, setProdCat] = useState('all');
  const [prodPromoOnly, setProdPromoOnly] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);

  // Onglet Commandes
  const [orderSearch, setOrderSearch] = useState('');
  const [payFilter, setPayFilter] = useState('all');
  const [docModal, setDocModal] = useState(null);

  // Onglet Réclamations & Retours
  const [reclForm, setReclForm] = useState({
    type: 'retour',
    commande_id: '',
    sujet: '',
    message: '',
  });
  const [sendingRecl, setSendingRecl] = useState(false);

  useEffect(() => {
    if (!accessToken || techToken) {
      setCheckingLink(false);
      return;
    }
    setCheckingLink(true);
    fetch(`/api/technicien/access/${encodeURIComponent(accessToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.valid) {
          setLinkValid(true);
          setLinkInfo(d);
          setCreds((prev) => ({ ...prev, telephone: d.telephone || '' }));
        } else {
          setLinkValid(false);
        }
      })
      .catch(() => setLinkValid(false))
      .finally(() => setCheckingLink(false));
  }, [accessToken, techToken]);

  const loadTechData = async (tok = techToken) => {
    if (!tok) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${tok}` };
      const [meRes, cmdRes, reclRes, homeRes, latestRes] = await Promise.all([
        fetch('/api/technicien/me', { headers }),
        fetch('/api/technicien/commandes', { headers }),
        fetch('/api/technicien/reclamations', { headers }),
        fetch('/api/home', { headers }),
        fetch('/api/articles?sort=newest&limit=6', { headers }),
      ]);
      if (meRes.status === 401) {
        logoutTechnicien();
        return;
      }
      if (meRes.ok) {
        const meJson = await meRes.json();
        setStats(meJson.stats || null);
      }
      if (cmdRes.ok) {
        const cmdJson = await cmdRes.json();
        setCommandes(cmdJson.commandes || []);
      }
      if (reclRes.ok) {
        const rJson = await reclRes.json();
        setReclamations(rJson.reclamations || []);
      }
      if (homeRes.ok) {
        setHomeData(await homeRes.json());
      }
      if (latestRes.ok) {
        const lJson = await latestRes.json();
        setLatestProducts(lJson.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTechData();
  }, [techToken]);

  useEffect(() => {
    if (!techToken || activeTab !== 'produits') return;
    let cancelled = false;
    setCatalogLoading(true);
    const params = new URLSearchParams({ limit: '24', sort: 'featured' });
    if (prodSearch.trim()) params.set('q', prodSearch.trim());
    if (prodCat !== 'all') params.set('famille', prodCat);
    if (prodPromoOnly) params.set('promo', '1');
    fetch(`/api/articles?${params.toString()}`, { headers: techAuthHeaders() })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (!cancelled) setCatalogProducts(d.items || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [techToken, activeTab, prodSearch, prodCat, prodPromoOnly]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/technicien/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...creds, access_token: accessToken || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || t('Identifiants invalides', 'رقم الهاتف أو كلمة السر غالطة'), 'error');
        return;
      }
      loginTechnicien(data.token, data.technicien);
      notify(t('Connecté en Mode Technicien Pro ! Tarifs réduits activés.', 'مرحبا بك فحساب التقني! الأتمنة الخاصة تفعّلات.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAdd = (product) => {
    addToCart(product, 1, false);
    notify(t(`${product.libelle} ajouté au panier`, `تزاد ${product.libelle} للسلة`));
  };

  const submitReclamation = async (e) => {
    e.preventDefault();
    setSendingRecl(true);
    try {
      const res = await fetch('/api/technicien/reclamations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${techToken}` },
        body: JSON.stringify(reclForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || t('Erreur envoi réclamation', 'وقع مشكل فإرسال البلاغ'), 'error');
        return;
      }
      setReclForm({ type: 'retour', commande_id: '', sujet: '', message: '' });
      notify(t('Votre réclamation / retour a été envoyé à l’administration.', 'تم إرسال البلاغ ديالك للإدارة بنجاح.'));
      await loadTechData();
    } finally {
      setSendingRecl(false);
    }
  };

  const openReportForOrder = (order) => {
    setReclForm((prev) => ({
      ...prev,
      type: 'retour',
      commande_id: String(order.id),
      sujet: t(`Retour / Suivi ${order.numero_commande}`, `إرجاع / تتبع ${order.numero_commande}`),
    }));
    setActiveTab('reclamations');
  };

  const filteredOrders = useMemo(() => {
    const ql = orderSearch.trim().toLowerCase();
    return commandes.filter((c) => {
      const stPay = c.statut_paiement || 'Non payée';
      if (payFilter === 'paid' && stPay !== 'Payée') return false;
      if (payFilter === 'partial' && stPay !== 'Partiellement payée') return false;
      if (payFilter === 'unpaid' && stPay !== 'Non payée') return false;
      if (!ql) return true;
      return (
        String(c.numero_commande || '').toLowerCase().includes(ql) ||
        String(c.ville_nom || '').toLowerCase().includes(ql) ||
        String(c.statut || '').toLowerCase().includes(ql)
      );
    });
  }, [commandes, payFilter, orderSearch]);

  const offerItems = useMemo(() => {
    if (homeData?.promos?.length) return homeData.promos;
    return homeData?.bestsellers || latestProducts || [];
  }, [homeData, latestProducts]);

  const currentOffer = offerItems.length ? offerItems[offerIdx % offerItems.length] : null;
  const topPromoBanners = useMemo(() => (homeData?.promos || []).slice(0, 3), [homeData]);

  // 1. Portail privé / Connexion lorsque non authentifié
  if (!techToken || !technicien) {
    if (!accessToken) {
      return <Navigate to="/" replace />;
    }
    if (checkingLink) {
      return (
        <div className="max-w-md mx-auto px-4 py-14 text-center text-xs text-[#64748B]">
          {t('Vérification de votre accès privé...', 'جاري التحقق من الرابط الخاص بك...')}
        </div>
      );
    }
    if (!linkValid) {
      return <Navigate to="/" replace />;
    }
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 shadow-lg space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#0B132B] text-[#22D3EE] flex items-center justify-center mx-auto">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="text-center space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
              {t('Accès Privé Technicien Pro', 'دخول خاص للتقني')}
            </span>
            <h1 className="font-display font-extrabold text-xl text-[#0B132B]">
              {linkInfo?.boutique_nom ? `${linkInfo.boutique_nom} (${linkInfo.nom})` : linkInfo?.nom}
            </h1>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {t(
                'Saisissez votre mot de passe pour activer les tarifs spéciaux pièces & réparation et accéder à vos factures.',
                'دخل كلمة السر ديالك باش تفعل أتمنة التقنيين الخاصة فالبياس وتشوف الفاتورات ديالك.'
              )}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Numéro de téléphone *', 'رقم الهاتف *')}
              </label>
              <div className="relative">
                <PhoneCall className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  dir="ltr"
                  placeholder="06 00 00 00 00"
                  value={creds.telephone}
                  onChange={(e) => setCreds({ ...creds, telephone: e.target.value })}
                  className="w-full ps-10 pe-3.5 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                {t('Mot de passe *', 'كلمة السر *')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  value={creds.password}
                  onChange={(e) => setCreds({ ...creds, password: e.target.value })}
                  className="w-full ps-10 pe-3.5 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-extrabold text-sm cursor-pointer"
            >
              {submitting ? t('Connexion...', 'جاري الدخول...') : t('Se connecter', 'دخول لحساب التقني')}
            </button>
          </form>

          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] text-center">
            {t(
              'Les comptes techniciens sont créés uniquement par l’administration BADRPHONE. Contactez la boutique pour obtenir votre accès.',
              'حسابات التقنيين كيتصاوبو فقط من عند إدارة BADRPHONE. تواصل مع المحل باش يعطيك كود الدخول ديالك.'
            )}
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    ['dashboard', t('Accueil', 'الرئيسية'), Home, null],
    ['produits', t('Produits Pro', 'المنتوجات'), Package, null],
    ['commandes', t('Commandes', 'الطلبيات'), ShoppingBag, stats?.total_commandes ?? commandes.length],
    ['paiements', t('Paiements', 'الدفعات'), CreditCard, null],
    ['reclamations', t('Réclamations & Retours', 'البلاغات والمرجوعات'), RotateCcw, stats?.nb_reclamations_attente || null],
  ];

  const resteAPayer = Number(stats?.reste_a_payer || 0);
  const techDisplayName = technicien.boutique_nom || technicien.nom;

  return (
    <div className="bg-[#F4F6FA] min-h-[75vh] overflow-x-hidden">
      <div className="bp-container py-4 sm:py-6 min-w-0">
        {/* Barre mobile compacte + onglets horizontaux */}
        <div className="lg:hidden mb-4 space-y-3 min-w-0">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 flex items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-extrabold text-sm text-[#0B132B] truncate">{techDisplayName}</div>
                <div className="text-[11px] text-[#64748B] truncate" dir="ltr">
                  {technicien.telephone}
                  {Number(technicien.remise_defaut) > 0 && ` • -${technicien.remise_defaut}%`}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{cartSummary.count}</span>
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'fr' ? 'ary' : 'fr')}
                className="px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] text-[#0B132B] text-[11px] font-extrabold cursor-pointer"
              >
                {lang === 'fr' ? 'الدارجة' : 'FR'}
              </button>
              <button
                type="button"
                onClick={() => {
                  logoutTechnicien();
                  navigate('/');
                }}
                aria-label={t('Déconnexion', 'خروج')}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {navItems.map(([key, label, Icon, badge]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                  activeTab === key
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'bg-white border border-[#E2E8F0] text-[#334155]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                {badge !== null && badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      activeTab === key ? 'bg-white/25 text-white' : 'bg-[#EFF6FF] text-[#1D4ED8]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
          {/* Sidebar Desktop (style tableau de bord moderne) */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden sticky top-20">
            <div className="p-4 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Wrench className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs text-[#0B132B]">
                    {t('Espace Technicien Pro', 'فضاء التقني')}
                  </div>
                  <div className="text-[10px] text-[#64748B] truncate">{t('Tarifs atelier actifs', 'أثمنة الورشة مفعلة')}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLang(lang === 'fr' ? 'ary' : 'fr')}
                className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[10px] font-extrabold text-[#1D4ED8] cursor-pointer"
              >
                {lang === 'fr' ? '🇲🇦 الدارجة' : 'FR'}
              </button>
            </div>

            {/* Carte profil technicien */}
            <div className="p-5 border-b border-[#F1F5F9] text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2563EB] to-[#0284C7] text-white flex items-center justify-center mx-auto shadow-md">
                <User className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-base text-[#0B132B] leading-tight">{techDisplayName}</h2>
                {technicien.boutique_nom && technicien.nom !== technicien.boutique_nom && (
                  <div className="text-xs text-[#475569]">{technicien.nom}</div>
                )}
                <div className="text-[11px] text-[#64748B] mt-0.5" dir="ltr">{technicien.telephone}</div>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                  {t('Actif ✓', 'حساب مفعل ✓')}
                </span>
                {Number(technicien.remise_defaut) > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-extrabold">
                    {t(`Remise -${technicien.remise_defaut}%`, `تخفيض -${technicien.remise_defaut}%`)}
                  </span>
                )}
              </div>
            </div>

            {/* Navigation 5 sections */}
            <nav className="p-3 space-y-1">
              {navItems.map(([key, label, Icon, badge]) => {
                const active = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />
                      <span className="truncate">{label}</span>
                    </span>
                    {badge !== null && badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          active ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#334155]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Résumé panier rapide + Déconnexion */}
            <div className="p-3 mt-auto border-t border-[#F1F5F9] space-y-2.5">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#334155] inline-flex items-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    {t(`Panier (${cartSummary.count})`, `السلة (${cartSummary.count})`)}
                  </span>
                  <span className="font-extrabold text-[#1D4ED8]" dir="ltr">{formatPrice(cartSummary.subtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="py-1.5 px-2 rounded-lg bg-white border border-[#CBD5E1] text-[11px] font-bold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                  >
                    {t('Voir panier', 'شوف السلة')}
                  </button>
                  <Link
                    to="/commander"
                    className="py-1.5 px-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[11px] font-extrabold text-center"
                  >
                    {t('Commander', 'دوز الطلب')}
                  </Link>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  logoutTechnicien();
                  navigate('/');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#E11D48] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('Déconnexion', 'تسجيل الخروج')}</span>
              </button>
            </div>
          </aside>

          {/* Contenu principal */}
          <main className="lg:col-span-9 space-y-5 min-w-0">
            {/* 1. ACCUEIL DASHBOARD */}
            {activeTab === 'dashboard' && (
              <>
                {/* Bandeau horizontal d'offres promo rapides */}
                {topPromoBanners.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {topPromoBanners.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setProdPromoOnly(true);
                          setActiveTab('produits');
                        }}
                        className="bg-white hover:border-[#1D4ED8] rounded-2xl border border-[#E2E8F0] p-3 flex items-center gap-3 text-start shadow-xs transition-all cursor-pointer group min-w-0"
                      >
                        <div className="w-16 h-16 rounded-xl bg-[#F8FAFC] overflow-hidden shrink-0 relative">
                          <img src={p.image_url} alt={p.libelle} className="w-full h-full object-cover" />
                          {p.discount_percent > 0 && (
                            <span className="absolute top-1 start-1 px-1.5 py-0.5 rounded bg-[#FDE047] text-[#0B132B] text-[9px] font-black" dir="ltr">
                              -{p.discount_percent}%
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="font-bold text-xs text-[#0B132B] truncate group-hover:text-[#1D4ED8]">{p.libelle}</div>
                          <div className="flex items-baseline gap-1.5 text-xs">
                            <span className="font-extrabold text-[#1D4ED8]" dir="ltr">{formatPrice(p.prix_vente)}</span>
                            {p.prix_ancien && (
                              <span className="text-[10px] text-[#94A3B8] line-through" dir="ltr">{formatPrice(p.prix_ancien)}</span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-[#D97706] inline-flex items-center gap-1">
                            {t('Voir l’offre', 'شاهد العرض')} <ChevronRight className="w-3 h-3 rtl-flip" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Rangée 2 : Résumé Financier + Carrousel Offres */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  {/* Résumé financier / Solde client */}
                  <div className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                          <Wallet className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] text-[#64748B] font-semibold">
                            {t('Situation financière', 'الملخص المالي')}
                          </div>
                          <div className="font-display font-extrabold text-base text-[#0B132B] truncate">{techDisplayName}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('paiements')}
                        className="px-2.5 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        {t('Solde client', 'رصيد الزبون')}
                      </button>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 text-center space-y-1 ${
                        resteAPayer > 0
                          ? 'bg-rose-50/70 border-rose-200'
                          : 'bg-emerald-50/70 border-emerald-200'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#64748B]">
                        {t('Reste à payer (Crédit)', 'الرصيد المتبقي للخلاص')}
                      </div>
                      <div
                        className={`font-display font-extrabold text-2xl sm:text-3xl ${
                          resteAPayer > 0 ? 'text-[#E11D48]' : 'text-[#059669]'
                        }`}
                        dir="ltr"
                      >
                        {formatPrice(resteAPayer)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
                        <span className="text-[#64748B]">{t('Total facturé', 'المجموع')}</span>
                        <strong className="text-[#0B132B]" dir="ltr">{formatPrice(stats?.total_montant || 0)}</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2">
                        <span className="text-[#64748B]">{t('Total payé', 'المدفوع')}</span>
                        <strong className="text-[#059669]" dir="ltr">{formatPrice(stats?.total_paye || 0)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Panneau Offres & Promos (carte ambre douce inspirée du screen) */}
                  <div className="xl:col-span-6 rounded-2xl border border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] via-[#FEF9C3]/40 to-white p-5 shadow-xs flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-7 h-7 rounded-full bg-[#FEF08A] text-[#B45309] text-xs font-extrabold flex items-center justify-center">
                        {offerItems.length}
                      </span>
                      <div className="text-end flex items-center gap-2">
                        <div>
                          <div className="font-display font-extrabold text-sm text-[#0B132B]">
                            {t('Offres & Promos Pro', 'العروض والتخفيضات')}
                          </div>
                          <div className="text-[10px] text-[#64748B]">
                            {t('Tarifs spéciaux techniciens', 'منتجات بثمن ترويجي خاص بك')}
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shrink-0">
                          <Zap className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    {currentOffer ? (
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setOfferIdx((i) => (i - 1 + offerItems.length) % offerItems.length)}
                          aria-label={t('Offre précédente', 'العرض السابق')}
                          className="w-8 h-8 rounded-full bg-white hover:bg-amber-50 border border-[#FDE68A] flex items-center justify-center text-[#0B132B] shrink-0 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4 rtl-flip" />
                        </button>

                        <div className="bg-white rounded-2xl border border-[#FDE68A]/80 p-3 flex-1 max-w-[230px] mx-auto shadow-xs space-y-2 text-center">
                          <div className="relative h-24 rounded-xl bg-[#F8FAFC] overflow-hidden">
                            <img
                              src={currentOffer.image_url}
                              alt={currentOffer.libelle}
                              className="w-full h-full object-contain mx-auto"
                            />
                            {currentOffer.discount_percent > 0 && (
                              <span
                                className="absolute top-1.5 start-1.5 px-2 py-0.5 rounded-full bg-[#F59E0B] text-white text-[10px] font-black"
                                dir="ltr"
                              >
                                -{currentOffer.discount_percent}%
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-[#0B132B] line-clamp-2 min-h-[2rem]">{currentOffer.libelle}</div>
                          <div className="flex items-center justify-center gap-2 text-xs">
                            <span className="font-extrabold text-[#E11D48]" dir="ltr">{formatPrice(currentOffer.prix_vente)}</span>
                            {currentOffer.prix_ancien && (
                              <span className="text-[10px] text-[#94A3B8] line-through" dir="ltr">
                                {formatPrice(currentOffer.prix_ancien)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(currentOffer)}
                            className="w-full py-1.5 rounded-lg bg-[#0B132B] hover:bg-[#1D4ED8] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{t('Ajouter au panier', 'أضف للسلة')}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setOfferIdx((i) => (i + 1) % offerItems.length)}
                          aria-label={t('Offre suivante', 'العرض التالي')}
                          className="w-8 h-8 rounded-full bg-white hover:bg-amber-50 border border-[#FDE68A] flex items-center justify-center text-[#0B132B] shrink-0 cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4 rtl-flip" />
                        </button>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-[#64748B]">
                        {t('Aucune offre active pour le moment.', 'ما كاين حتى عرض خاص دابا.')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rangée 3 : Statistiques du compte (3 cartes comme le screen) */}
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-extrabold text-sm text-[#0B132B]">
                      {t('Statistiques du compte', 'إحصائيات الحساب')}
                    </h2>
                    <span className="text-[11px] text-[#64748B]">{t('Cliquez pour détailler', 'كليكي للتفاصيل')}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('commandes')}
                      className="p-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#64748B]">{t('Commandes', 'الطلبيات')}</div>
                        <div className="font-display font-extrabold text-2xl text-[#0B132B] mt-0.5">
                          {stats?.total_commandes ?? commandes.length}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {t(`${stats?.nb_en_attente ?? 0} en cours`, `${stats?.nb_en_attente ?? 0} قيد المعالجة`)}
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('paiements')}
                      className="p-4 rounded-xl bg-[#F8FAFC] hover:bg-emerald-50/70 border border-[#E2E8F0] flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#64748B]">{t('Paiements', 'الدفعات')}</div>
                        <div className="font-display font-extrabold text-2xl text-[#0B132B] mt-0.5">
                          {stats?.nb_paiements_effectues ?? 0}
                        </div>
                        <div className="text-[11px] text-[#059669] font-semibold" dir="ltr">
                          {formatPrice(stats?.total_paye || 0)}
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('reclamations')}
                      className="p-4 rounded-xl bg-[#F8FAFC] hover:bg-amber-50/70 border border-[#E2E8F0] flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#64748B]">{t('Retours & Réclamations', 'المرجوعات والبلاغات')}</div>
                        <div className="font-display font-extrabold text-2xl text-[#0B132B] mt-0.5">
                          {stats?.nb_reclamations ?? reclamations.length}
                        </div>
                        <div className="text-[11px] text-[#D97706]">
                          {t(`${stats?.nb_reclamations_attente ?? 0} en attente`, `${stats?.nb_reclamations_attente ?? 0} قيد الانتظار`)}
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-amber-100 text-[#D97706] flex items-center justify-center shrink-0">
                        <RotateCcw className="w-5 h-5" />
                      </div>
                    </button>
                  </div>
                </section>

                {/* Rangée 4 : Derniers produits ajoutés + Dernières activités */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  {/* Derniers produits ajoutés */}
                  <section className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
                          {t('Derniers produits ajoutés', 'آخر المنتجات المضافة')}
                        </h3>
                        <p className="text-[11px] text-[#64748B]">
                          {t('Nouveautés avec vos tarifs Technicien Pro', 'منتجات جديدة بأثمنة التقني الخاصة بك')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('produits')}
                        className="px-3 py-1.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-extrabold shrink-0 cursor-pointer"
                      >
                        {t('Voir le catalogue', 'عرض المتجر')}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {latestProducts.map((art) => (
                        <div
                          key={art.id}
                          className="p-2.5 rounded-xl border border-[#F1F5F9] hover:border-[#DBEAFE] bg-[#FAFAFB] flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={art.image_url}
                              alt={art.libelle}
                              className="w-11 h-11 rounded-lg object-cover bg-white border border-[#EAECEF] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] text-[9px] font-extrabold inline-flex items-center gap-0.5 shrink-0">
                                  <Sparkles className="w-2.5 h-2.5" /> {t('Nouveau', 'جديد')}
                                </span>
                                <span className="text-xs font-bold text-[#0B132B] truncate">{art.libelle}</span>
                              </div>
                              <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="font-extrabold text-xs text-[#1D4ED8]" dir="ltr">
                                  {formatPrice(art.prix_vente)}
                                </span>
                                {art.prix_public && art.prix_public > art.prix_vente && (
                                  <span className="text-[10px] text-[#94A3B8] line-through" dir="ltr">
                                    {formatPrice(art.prix_public)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(art)}
                            aria-label={t(`Ajouter ${art.libelle}`, `أضف ${art.libelle}`)}
                            className="w-8 h-8 rounded-lg bg-white hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white border border-[#E2E8F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Dernières activités (commandes récentes) */}
                  <section className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
                          {t('Dernières activités', 'آخر الأنشطة')}
                        </h3>
                        <p className="text-[11px] text-[#64748B]">
                          {t('Vos dernières commandes et factures', 'آخر الطلبيات والفاتورات ديالك')}
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-extrabold flex items-center justify-center">
                        {Math.min(5, commandes.length)}
                      </span>
                    </div>

                    {commandes.length === 0 ? (
                      <div className="py-10 text-center space-y-2">
                        <p className="text-xs text-[#64748B]">{t('Aucune commande passée pour le moment.', 'ما دوزتي حتى طلبية دابا.')}</p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('produits')}
                          className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                        >
                          {t('Commander des pièces', 'شوف المنتوجات')}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {commandes.slice(0, 5).map((c) => {
                          const isPaid = c.statut_paiement === 'Payée';
                          const statusChip =
                            c.statut === 'Livrée' || isPaid
                              ? 'bg-emerald-50 text-emerald-700'
                              : c.statut === 'Annulée'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700';
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setDocModal({ order: c, mode: 'facture' })}
                              className="w-full p-3 rounded-xl border border-[#F1F5F9] hover:border-[#DBEAFE] bg-[#FAFAFB] flex items-center justify-between gap-3 text-start cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono font-bold text-xs text-[#0B132B]" dir="ltr">
                                      #{c.numero_commande}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${statusChip}`}>
                                      {c.statut}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#64748B] mt-0.5" dir="ltr">{c.date_creation}</div>
                                </div>
                              </div>
                              <div className="font-extrabold text-xs text-[#0B132B] shrink-0" dir="ltr">
                                {formatPrice(c.total)}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>
              </>
            )}

            {/* 2. PRODUITS PRO (Catalogue interne tarifs techniciens) */}
            {activeTab === 'produits' && (
              <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-extrabold text-lg text-[#0B132B]">
                      {t('Catalogue Pièces & Accessoires Pro', 'كتالوج المنتوجات والبياس (أثمنة التقني)')}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {t('Tous les prix affichés incluent votre remise technicien.', 'الأثمنة المعروضة فيها التخفيض الخاص بك.')}
                    </p>
                  </div>
                  <Link
                    to="/boutique"
                    className="px-3.5 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B132B] text-xs font-bold shrink-0"
                  >
                    {t('Ouvrir la boutique complète →', 'فتح المتجر كامل ←')}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-6 relative">
                    <Search className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      placeholder={t('Rechercher afficheur, batterie, câble, SKU...', 'قلب على أفيشور، بطارية، كابلي، SKU...')}
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      className="w-full ps-10 pe-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                    />
                  </div>
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="sm:col-span-4 px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                  >
                    <option value="all">{t('Toutes les catégories', 'جميع الأصناف')}</option>
                    {familles.map((f) => (
                      <option key={f.id} value={f.id}>
                        {getCatLabel(f.id, f.libelle, lang)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setProdPromoOnly((v) => !v)}
                    className={`sm:col-span-2 px-3 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer border ${
                      prodPromoOnly
                        ? 'bg-[#E11D48] border-[#E11D48] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#334155]'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{t('Promos', 'برومو')}</span>
                  </button>
                </div>

                {catalogLoading ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">{t('Chargement du catalogue...', 'جاري تحميل المنتوجات...')}</div>
                ) : catalogProducts.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">
                    {t('Aucun produit trouvé pour ce filtre.', 'ما لقينا حتى منتوج بهاد البحث.')}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                    {catalogProducts.map((art) => (
                      <div
                        key={art.id}
                        className="rounded-2xl border border-[#E2E8F0] p-3.5 bg-[#FAFAFB] flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          <div className="aspect-[4/3] rounded-xl bg-white border border-[#EAECEF] overflow-hidden relative">
                            <img src={art.image_url} alt={art.libelle} className="w-full h-full object-contain p-2" />
                            {art.is_prix_technicien && (
                              <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                                {t('Prix Pro ✓', 'ثمن التقني ✓')}
                              </span>
                            )}
                            {art.discount_percent > 0 && (
                              <span className="absolute top-2 end-2 px-2 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-black" dir="ltr">
                                -{art.discount_percent}%
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="text-[10px] text-[#64748B] font-mono" dir="ltr">{art.code}</div>
                            <h3 className="font-bold text-xs text-[#0B132B] line-clamp-2 mt-0.5">{art.libelle}</h3>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-[#EAECEF]">
                          <div className="flex items-baseline justify-between gap-2">
                            <div>
                              <span className="font-extrabold text-sm text-[#1D4ED8]" dir="ltr">{formatPrice(art.prix_vente)}</span>
                              {(art.prix_public || art.prix_ancien) && (
                                <span className="ms-1.5 text-[11px] text-[#94A3B8] line-through" dir="ltr">
                                  {formatPrice(art.prix_public || art.prix_ancien)}
                                </span>
                              )}
                            </div>
                            <span className={`text-[10px] font-bold ${art.stock_reel > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {art.stock_reel > 0 ? t(`Stock: ${art.stock_reel}`, `متوفر: ${art.stock_reel}`) : t('Rupture', 'سالى')}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={art.stock_reel <= 0}
                            onClick={() => handleQuickAdd(art)}
                            className="w-full py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{t('Ajouter au panier', 'أضف للسلة')}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 3. COMMANDES */}
            {activeTab === 'commandes' && (
              <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display font-extrabold text-lg text-[#0B132B]">
                    {t('Mes Commandes, Factures & Bons', 'الطلبيات والفاتورات ديالي')}
                  </h2>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ['all', t(`Toutes (${commandes.length})`, `الكل (${commandes.length})`)],
                      ['paid', t('Payées', 'خالصة')],
                      ['partial', t('Partielles', 'خالصة جزئياً')],
                      ['unpaid', t('Non payées', 'ما خالصاش')],
                    ].map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setPayFilter(k)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          payFilter === k ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#334155]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    placeholder={t('Rechercher une commande par N°, ville ou statut...', 'قلب على طلبية بالرقم، المدينة أو الحالة...')}
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full ps-10 pe-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>

                {loading ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">{t('Chargement...', 'جاري التحميل...')}</div>
                ) : filteredOrders.length === 0 ? (
                  <div className="py-10 text-center space-y-3">
                    <p className="text-sm text-[#64748B]">{t('Aucune commande trouvée.', 'ما كاينة حتى طلبية.')}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('produits')}
                      className="inline-flex px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                    >
                      {t('Passer une commande', 'دوز طلبية دابا')}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map((c) => {
                      const stPay = c.statut_paiement || 'Non payée';
                      const payBadge =
                        stPay === 'Payée'
                          ? { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: t('Payée', 'خالصة') }
                          : stPay === 'Partiellement payée'
                          ? { cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, label: t('Partiellement payée', 'خالصة جزئياً') }
                          : { cls: 'bg-rose-50 text-rose-700 border-rose-200', icon: AlertCircle, label: t('Non payée', 'مازال ما خالصاش') };
                      const PayIcon = payBadge.icon;

                      return (
                        <div key={c.id} className="rounded-2xl border border-[#E2E8F0] p-4 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-extrabold text-sm text-[#0B132B]" dir="ltr">
                                  {c.numero_commande}
                                </span>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${payBadge.cls}`}>
                                  <PayIcon className="w-3.5 h-3.5" />
                                  {payBadge.label}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-bold">
                                  {c.statut}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#64748B]" dir="ltr">
                                {c.date_creation} • {c.ville_nom}
                              </div>
                            </div>

                            <div className="text-end text-xs">
                              <div className="font-extrabold text-base text-[#1D4ED8]" dir="ltr">{formatPrice(c.total)}</div>
                              {stPay !== 'Payée' && (
                                <div className="text-[11px] text-[#E11D48] font-bold">
                                  {t('Reste :', 'الباقي :')} <span dir="ltr">{formatPrice(c.reste_a_payer)}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bg-[#F8FAFC] rounded-xl p-3 text-xs space-y-1">
                            {(c.lignes || []).map((l, idx) => (
                              <div key={idx} className="flex justify-between gap-2">
                                <span className="truncate">
                                  {l.quantite}x {l.libelle}
                                </span>
                                <span className="font-bold shrink-0" dir="ltr">{formatPrice(l.sous_total)}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setDocModal({ order: c, mode: 'facture' })}
                              className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{t('Facture', 'فاتورة')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDocModal({ order: c, mode: 'bon' })}
                              className="px-3.5 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <ClipboardList className="w-3.5 h-3.5" />
                              <span>{t('Bon de commande', 'وصل طلب')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openReportForOrder(c)}
                              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ms-auto"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{t('Signaler / Retour', 'بلاغ / إرجاع')}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 4. PAIEMENTS */}
            {activeTab === 'paiements' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                    <div className="text-xs text-[#64748B]">{t('Total facturé', 'المجموع العام للفواتير')}</div>
                    <div className="text-2xl font-extrabold text-[#1D4ED8] mt-1" dir="ltr">{formatPrice(stats?.total_montant || 0)}</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                    <div className="text-xs text-[#64748B]">{t('Total payé', 'المبلغ المدفوع')}</div>
                    <div className="text-2xl font-extrabold text-[#059669] mt-1" dir="ltr">{formatPrice(stats?.total_paye || 0)}</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                    <div className="text-xs text-[#64748B]">{t('Reste à payer (Crédit)', 'الباقي للخلاص (كريدي)')}</div>
                    <div className="text-2xl font-extrabold text-[#E11D48] mt-1" dir="ltr">{formatPrice(resteAPayer)}</div>
                  </div>
                </div>

                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-xs space-y-3">
                  <h2 className="font-display font-extrabold text-base text-[#0B132B]">
                    {t('Relevé des Paiements & Crédits', 'سجل الدفعات والكريدي')}
                  </h2>

                  {commandes.length === 0 ? (
                    <p className="text-xs text-[#64748B] py-6 text-center">{t('Aucun mouvement financier.', 'ما كاينة حتى عملية مالية دابا.')}</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-start">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                            <th className="py-2.5 text-start">{t('Commande / Facture', 'الطلبية / الفاتورة')}</th>
                            <th className="py-2.5 text-start">{t('Date', 'التاريخ')}</th>
                            <th className="py-2.5 text-start">{t('Total', 'المجموع')}</th>
                            <th className="py-2.5 text-start">{t('Payé', 'المدفوع')}</th>
                            <th className="py-2.5 text-start">{t('Reste', 'الباقي')}</th>
                            <th className="py-2.5 text-start">{t('Statut', 'الحالة')}</th>
                            <th className="py-2.5 text-end">{t('Facture', 'الفاتورة')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {commandes.map((c) => {
                            const stPay = c.statut_paiement || 'Non payée';
                            const badgeCls =
                              stPay === 'Payée'
                                ? 'bg-emerald-50 text-emerald-700'
                                : stPay === 'Partiellement payée'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700';
                            return (
                              <tr key={c.id}>
                                <td className="py-2.5 font-mono font-bold text-[#0B132B]" dir="ltr">
                                  {c.numero_facture || c.numero_commande}
                                </td>
                                <td className="py-2.5 text-[#64748B]" dir="ltr">{c.date_paiement || c.date_creation}</td>
                                <td className="py-2.5 font-bold" dir="ltr">{formatPrice(c.total)}</td>
                                <td className="py-2.5 font-bold text-[#059669]" dir="ltr">{formatPrice(c.montant_paye)}</td>
                                <td className="py-2.5 font-bold text-[#E11D48]" dir="ltr">{formatPrice(c.reste_a_payer)}</td>
                                <td className="py-2.5">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}`}>{stPay}</span>
                                </td>
                                <td className="py-2.5 text-end">
                                  <button
                                    type="button"
                                    onClick={() => setDocModal({ order: c, mode: 'facture' })}
                                    className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B132B] font-bold cursor-pointer"
                                  >
                                    {t('Voir', 'عرض')}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 5. RÉCLAMATIONS & RETOURS */}
            {activeTab === 'reclamations' && (
              <div className="space-y-4">
                <form onSubmit={submitReclamation} className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-xs space-y-3">
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0B132B]">
                      {t('Nouvelle réclamation ou demande de retour', 'تقديم بلاغ جديد أو طلب إرجاع بياسة')}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {t('Signalez une pièce défectueuse, une garantie ou un retour commande.', 'بلغ على شي بياسة فيها مشكل، ضمان، أو طلب إرجاع.')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#334155] mb-1">
                        {t('Type de demande', 'نوع الطلب')}
                      </label>
                      <select
                        value={reclForm.type}
                        onChange={(e) => setReclForm({ ...reclForm, type: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                      >
                        <option value="retour">{t('Retour pièce / produit', 'إرجاع بياسة / منتوج')}</option>
                        <option value="garantie">{t('Demande de garantie SAV', 'طلب ضمان SAV')}</option>
                        <option value="reclamation">{t('Réclamation commande / prix', 'بلاغ على طلبية / ثمن')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#334155] mb-1">
                        {t('Commande concernée (optionnel)', 'الطلبية المعنية (اختياري)')}
                      </label>
                      <select
                        value={reclForm.commande_id}
                        onChange={(e) => setReclForm({ ...reclForm, commande_id: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                      >
                        <option value="">{t('Aucune commande liée', 'بدون ربط بطلبية')}</option>
                        {commandes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.numero_commande} ({formatPrice(c.total)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <input
                    required
                    placeholder={t('Sujet (ex: Afficheur iPhone 13 défectueux au test)', 'الموضوع (مثال: أفيشور فيه مشكل فالتيست)')}
                    value={reclForm.sujet}
                    onChange={(e) => setReclForm({ ...reclForm, sujet: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                  />

                  <textarea
                    required
                    rows={3}
                    placeholder={t('Décrivez le problème ou le motif du retour...', 'شرح لينا المشكل أو سبب الإرجاع...')}
                    value={reclForm.message}
                    onChange={(e) => setReclForm({ ...reclForm, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                  />

                  <button
                    type="submit"
                    disabled={sendingRecl}
                    className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingRecl ? t('Envoi...', 'جاري الإرسال...') : t('Envoyer à l’administration', 'إرسال للإدارة')}</span>
                  </button>
                </form>

                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 shadow-xs space-y-3">
                  <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
                    {t(`Historique des réclamations (${reclamations.length})`, `سجل البلاغات والمرجوعات (${reclamations.length})`)}
                  </h3>

                  {reclamations.length === 0 ? (
                    <p className="text-xs text-[#64748B] py-6 text-center">
                      {t('Aucune réclamation ou retour enregistré.', 'ما كاين حتى بلاغ أو مرجوع مسجل دابا.')}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reclamations.map((r) => {
                        const stCls =
                          r.statut === 'Résolue'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : r.statut === 'Refusée'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : r.statut === 'En cours'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200';
                        return (
                          <div key={r.id} className="p-4 rounded-xl border border-[#E2E8F0] bg-[#FAFAFB] space-y-2 text-xs">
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
                              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${stCls}`}>
                                {r.statut}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#64748B]" dir="ltr">{r.date_creation}</div>
                            <p className="text-[#0F172A] whitespace-pre-line">{r.message}</p>
                            {r.reponse_admin && (
                              <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A]">
                                <strong>{t('Réponse BADRPHONE :', 'جواب الإدارة :')}</strong> {r.reponse_admin}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            )}
          </main>
        </div>
      </div>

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
