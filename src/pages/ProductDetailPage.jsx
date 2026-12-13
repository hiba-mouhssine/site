import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  GitCompareArrows,
  CheckCircle2,
  Truck,
  ShieldCheck,
  MessageCircle,
  Star,
  Plus,
  Minus,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getProductDesc, getSpecKeyLabel } from '../i18n/darija';
import ProductVisual from '../components/ProductVisual';
import ProductCard from '../components/ProductCard';
import { useProductSchema } from '../components/SeoHead';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareList, parametres, regions, notify, lang, isDarija, t, formatPrice, techToken, technicien, techAuthHeaders } = useStore();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('specs');

  const [villes, setVilles] = useState([]);
  useProductSchema(data?.article);
  const [codForm, setCodForm] = useState({
    client_nom: '',
    client_telephone: '',
    region_id: '',
    ville_id: '',
    ville_nom: '',
    adresse: '',
  });
  const [submittingCod, setSubmittingCod] = useState(false);
  const [reviewForm, setReviewForm] = useState({ auteur_nom: '', note: 5, commentaire: '' });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/articles/${encodeURIComponent(slug)}`, { headers: techAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [slug, techToken]);

  useEffect(() => {
    if (technicien) {
      setCodForm((prev) => ({
        ...prev,
        client_nom: prev.client_nom || technicien.boutique_nom || technicien.nom || '',
        client_telephone: prev.client_telephone || technicien.telephone || '',
        ville_nom: prev.ville_nom || technicien.ville || 'Agadir',
        adresse: prev.adresse || technicien.adresse || '',
      }));
    }
  }, [technicien]);

  useEffect(() => {
    const url = codForm.region_id ? `/api/villes?region_id=${codForm.region_id}` : '/api/villes';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setVilles(d.villes || []))
      .catch(() => {});
  }, [codForm.region_id]);

  if (loading) {
    return <div className="bp-container py-16 text-center text-sm text-[#64748B]">{t('Chargement de la fiche produit...', 'جاري تحميل تفاصيل المنتوج...')}</div>;
  }

  if (!data?.article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-[#0F172A]">{t('Produit introuvable', 'هاد المنتوج ما كاينش')}</h1>
        <Link to="/boutique" className="inline-block mt-4 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white font-bold text-sm">
          {t('Retour à la boutique', 'رجع للمتجر')}
        </Link>
      </div>
    );
  }

  const { article: produit, avis = [], similaires = [] } = data;
  const inStock = Number(produit.stock_reel) > 0;
  const inWishlist = wishlist.some((i) => i.id === produit.id);
  const inCompare = compareList.some((i) => i.id === produit.id);
  const catLabel = getCatLabel(produit.famille_id, produit.famille_libelle, lang);

  const selectedVilleObj = villes.find((v) => String(v.id) === String(codForm.ville_id));
  const freeThreshold = Number(parametres.seuil_livraison_gratuite || 350);
  const subtotalExpress = produit.prix_vente * qty;
  const shippingExpress = subtotalExpress >= freeThreshold ? 0 : selectedVilleObj ? selectedVilleObj.tarif_livraison : 35;
  const totalExpress = subtotalExpress + shippingExpress;

  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const waText = isDarija
    ? `السلام عليكم BADRPHONE، بغيت نطلب : ${qty}x ${produit.libelle} (المرجع: ${produit.code}) بالتمن ${formatPrice(produit.prix_vente)}.`
    : `Bonjour BADRPHONE, je souhaite commander : ${qty}x ${produit.libelle} (Réf: ${produit.code}) au prix de ${formatPrice(produit.prix_vente)}.`;
  const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;

  const handleCodSubmit = async (e) => {
    e.preventDefault();
    setSubmittingCod(true);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: techAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...codForm,
          ville_nom: selectedVilleObj?.libelle || codForm.ville_nom,
          items: [{ article_id: produit.id, quantite: qty }],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || t('Erreur lors de la commande', 'وقع مشكل فالطلبية'), 'error');
      } else {
        notify(t(`Commande ${json.commande.numero_commande} enregistrée !`, `تسجلات الطلبية ديالك ${json.commande.numero_commande}!`));
        navigate(`/suivi-commande?numero=${encodeURIComponent(json.commande.numero_commande)}&tel=${encodeURIComponent(codForm.client_telephone)}`);
      }
    } catch {
      notify(t('Erreur réseau lors de la commande', 'مشكل فالاتصال'), 'error');
    } finally {
      setSubmittingCod(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/articles/${produit.id}/avis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewForm),
    });
    if (res.ok) {
      const d = await res.json();
      setData((prev) => ({ ...prev, avis: d.avis }));
      setReviewForm({ auteur_nom: '', note: 5, commentaire: '' });
      notify(t('Merci ! Votre avis a été publié.', 'شكرا! التقييم ديالك تنشر.'));
    }
  };

  return (
    <div className="bp-container py-6 space-y-8">
      <nav className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#1D4ED8]">{t('Accueil', 'الرئيسية')}</Link>
        <span>/</span>
        <Link to={`/categorie/${produit.famille_slug}`} className="hover:text-[#1D4ED8]">{catLabel}</Link>
        <span>/</span>
        <span className="font-semibold text-[#0F172A]">{produit.libelle}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-[#EAECEF] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#EAECEF] relative">
            {produit.discount_percent > 0 && (
              <span className="absolute top-3 start-3 z-10 px-2.5 py-1 rounded-md bg-[#E11D48] text-white text-xs font-bold" dir="ltr">
                -{produit.discount_percent}%
              </span>
            )}
            <ProductVisual article={produit} className="w-full aspect-[4/3]" priority />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-2.5 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
              <div className="text-[#64748B]">{t('UGS / Réf.', 'المرجع')}</div>
              <div className="font-mono font-bold text-[#0F172A] mt-0.5 truncate">{produit.code}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
              <div className="text-[#64748B]">{t('Marque', 'الماركة')}</div>
              <div className="font-bold text-[#1D4ED8] mt-0.5 truncate">{produit.marque_nom}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
              <div className="text-[#64748B]">{t('Catégorie', 'الصنف')}</div>
              <Link to={`/categorie/${produit.famille_slug}`} className="font-bold text-[#0F172A] hover:text-[#1D4ED8] mt-0.5 block truncate">
                {catLabel}
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <Link to={`/categorie/${produit.famille_slug}`} className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8] hover:underline">
            {catLabel}
          </Link>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] mt-1">
            {produit.libelle}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#1D4ED8]">{formatPrice(produit.prix_vente)}</span>
            {produit.prix_ancien && (
              <span className="text-lg text-[#94A3B8] line-through">{formatPrice(produit.prix_ancien)}</span>
            )}
            <span className={`ms-auto inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${inStock ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#FFF1F2] text-[#E11D48]'}`}>
              <CheckCircle2 className="w-4 h-4" />
              {inStock ? t(`En stock (${produit.stock_reel})`, `متوفر فالستوك (${produit.stock_reel})`) : t('Rupture de stock', 'سالا من الستوك')}
            </span>
          </div>

          <p className="text-sm text-[#475569] mt-4 leading-relaxed">{getProductDesc(produit, lang)}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg bg-[#F7F8FA]">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 cursor-pointer">
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-bold text-sm">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-3 cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(produit, qty)}
              disabled={!inStock}
              className="flex-1 min-w-[180px] py-3 px-5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {t('Ajouter au panier', 'زيد للسلة')}
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="py-3 px-4 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t('WhatsApp', 'واتساب')}
            </a>

            <button
              onClick={() => toggleWishlist(produit)}
              className={`p-3 rounded-lg border cursor-pointer ${inWishlist ? 'border-[#E11D48] text-[#E11D48] bg-[#FFF1F2]' : 'border-[#E2E8F0] text-[#475569]'}`}
              title={t('Favoris', 'المفضلة')}
            >
              <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => toggleCompare(produit)}
              className={`p-3 rounded-lg border cursor-pointer ${inCompare ? 'border-[#06B6D4] text-[#0284C7] bg-[#ECFEFF]' : 'border-[#E2E8F0] text-[#475569]'}`}
              title={t('Comparer', 'قارن')}
            >
              <GitCompareArrows className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleCodSubmit} className="mt-6 rounded-xl bg-[#F7F8FA] border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display font-bold text-sm text-[#0F172A]">
                  {t('Acheter maintenant — Paiement à la livraison', 'شري دابا — الخلاص حتى يوصلك الكولي')}
                </h3>
              </div>
              <span className="text-xs font-bold text-[#10B981]">{t('Total :', 'المجموع :')} {formatPrice(totalExpress)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder={t('Nom complet *', 'السمية والكنية *')}
                value={codForm.client_nom}
                onChange={(e) => setCodForm({ ...codForm, client_nom: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
              <input
                type="tel"
                required
                placeholder={t('Téléphone (06... / 07...) *', 'نمرة التيليفون (06... / 07...) *')}
                value={codForm.client_telephone}
                onChange={(e) => setCodForm({ ...codForm, client_telephone: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
              <select
                value={codForm.region_id}
                onChange={(e) => setCodForm({ ...codForm, region_id: e.target.value, ville_id: '' })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="">{t('Toutes les régions', 'جميع الجهات')}</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.libelle}</option>
                ))}
              </select>
              <select
                required
                value={codForm.ville_id}
                onChange={(e) => setCodForm({ ...codForm, ville_id: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="">{t('Choisir votre ville *', 'ختار المدينة ديالك *')}</option>
                {villes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.libelle} ({formatPrice(v.tarif_livraison)})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder={t('Adresse de livraison *', 'العنوان الكامل للتوصيل *')}
                value={codForm.adresse}
                onChange={(e) => setCodForm({ ...codForm, adresse: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingCod || !inStock}
              className="mt-3 w-full py-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-slate-400 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {submittingCod
                ? t('Enregistrement...', 'جاري التسجيل...')
                : t(`Confirmer la commande (${formatPrice(totalExpress)})`, `أكد الطلبية دابا (${formatPrice(totalExpress)})`)}
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAECEF] p-6">
        <div className="flex flex-wrap gap-2 border-b border-[#EAECEF] pb-4 mb-5">
          {[
            ['specs', t('Description & Caractéristiques', 'الوصف والمميزات')],
            ['livraison', t('Livraison & Retours', 'التوصيل والاسترجاع')],
            ['avis', t(`Avis (${avis.length})`, `آراء الكليان (${avis.length})`)],
          ].map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                tab === k ? 'bg-[#1D4ED8] text-white' : 'bg-[#F7F8FA] text-[#475569]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {tab === 'specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {Object.entries(produit.specs || {}).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between p-3 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
                <span className="capitalize font-semibold text-[#64748B]">{getSpecKeyLabel(k, lang)}</span>
                <span className="font-bold text-[#0F172A]">{k === 'famille' ? catLabel : String(v)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'livraison' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-[#475569]">
            <div className="p-4 rounded-xl bg-[#F7F8FA] space-y-2">
              <div className="font-display font-bold text-[#0F172A] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#1D4ED8]" /> {t('Livraison partout au Maroc', 'التوصيل فجميع مدن المغرب')}
              </div>
              <p>
                {t(
                  `Expédition en 24h à Casablanca (20 DH) et 24h–72h ouvrables vers toutes les villes du Maroc (35 DH, gratuite dès ${freeThreshold} DH).`,
                  `التوصيل فـ 24 ساعة فالدار البيضاء (20 درهم) ومن 24 تا 72 ساعة لباقي المدن (35 درهم، وفابور ابتداءً من ${freeThreshold} درهم).`
                )}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7F8FA] space-y-2">
              <div className="font-display font-bold text-[#0F172A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" /> {t('Retours 7 jours & Garantie', 'الاسترجاع فـ 7 أيام والضمان')}
              </div>
              <p>
                {t(
                  'Échange ou retour accepté sous 7 jours dans l’emballage d’origine non ouvert. Signalement SAV sous 48h après réception.',
                  'تقدر تبدل أو ترجع المنتوج فـ 7 أيام إلى بقى جديد فالكرتونة ديالو. وفحالة شي عيب تواصل معانا فـ 48 ساعة.'
                )}
              </p>
            </div>
          </div>
        )}

        {tab === 'avis' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              {avis.length === 0 ? (
                <p className="text-sm text-[#64748B]">{t('Aucun avis pour le moment.', 'مازال ما كاين حتى تقييم.')}</p>
              ) : (
                avis.map((av) => (
                  <div key={av.id} className="p-4 rounded-xl bg-[#F7F8FA] border border-[#EAECEF]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#0F172A]">{av.auteur_nom}</span>
                      <div className="flex text-amber-400">
                        {Array.from({ length: av.note }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#475569] mt-2">{av.commentaire}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="p-4 rounded-xl bg-[#F7F8FA] space-y-3">
              <h4 className="font-display font-bold text-sm text-[#0F172A]">{t('Laisser un avis', 'خلي الرأي ديالك')}</h4>
              <input
                type="text"
                required
                placeholder={t('Votre nom', 'السمية ديالك')}
                value={reviewForm.auteur_nom}
                onChange={(e) => setReviewForm({ ...reviewForm, auteur_nom: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              />
              <select
                value={reviewForm.note}
                onChange={(e) => setReviewForm({ ...reviewForm, note: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} {t(`étoile${n > 1 ? 's' : ''}`, 'نجوم')}</option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                placeholder={t('Votre avis sur ce produit...', 'التجربة ديالك مع هاد المنتوج...')}
                value={reviewForm.commentaire}
                onChange={(e) => setReviewForm({ ...reviewForm, commentaire: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              />
              <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold cursor-pointer">
                {t('Publier', 'نشر الرأي')}
              </button>
            </form>
          </div>
        )}
      </div>

      {similaires.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
              {t('Produits similaires', 'منتوجات بحال هادا')}
            </h2>
            <Link to={`/categorie/${produit.famille_slug}`} className="text-sm font-bold text-[#1D4ED8] hover:underline">
              {t('Tout voir →', 'شوف الكل ←')}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {similaires.slice(0, 5).map((s) => (
              <ProductCard key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
