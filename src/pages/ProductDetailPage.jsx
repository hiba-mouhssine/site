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
import { formatDH, useStore } from '../context/StoreContext';
import ProductVisual from '../components/ProductVisual';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareList, parametres, regions, notify } = useStore();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('specs');

  // Formulaire Commande Express COD sur la fiche (exactement comme les boutiques marocaines / iboga.ma)
  const [villes, setVilles] = useState([]);
  const [codForm, setCodForm] = useState({
    client_nom: '',
    client_telephone: '',
    region_id: '',
    ville_id: '',
    ville_nom: '',
    adresse: '',
  });
  const [submittingCod, setSubmittingCod] = useState(false);

  // Avis
  const [reviewForm, setReviewForm] = useState({ auteur_nom: '', note: 5, commentaire: '' });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/articles/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const url = codForm.region_id ? `/api/villes?region_id=${codForm.region_id}` : '/api/villes';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setVilles(d.villes || []))
      .catch(() => {});
  }, [codForm.region_id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#64748B]">Chargement de la fiche article...</div>;
  }

  if (!data?.article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-[#0B132B]">Article introuvable</h1>
        <Link to="/boutique" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
          Retour à la boutique
        </Link>
      </div>
    );
  }

  const { article, avis = [], similaires = [] } = data;
  const inStock = Number(article.stock_reel) > 0;
  const inWishlist = wishlist.some((i) => i.id === article.id);
  const inCompare = compareList.some((i) => i.id === article.id);

  const selectedVilleObj = villes.find((v) => String(v.id) === String(codForm.ville_id));
  const freeThreshold = Number(parametres.seuil_livraison_gratuite || 350);
  const subtotalExpress = article.prix_vente * qty;
  const shippingExpress = subtotalExpress >= freeThreshold ? 0 : selectedVilleObj ? selectedVilleObj.tarif_livraison : 35;
  const totalExpress = subtotalExpress + shippingExpress;

  const waNum = (parametres.whatsapp || '212600112233').replace(/\D/g, '');
  const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(
    `Bonjour BADRPHONE, je souhaite commander : ${qty}x ${article.libelle} (Réf: ${article.code}) au prix de ${formatDH(article.prix_vente)}.`
  )}`;

  const handleCodSubmit = async (e) => {
    e.preventDefault();
    setSubmittingCod(true);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...codForm,
          ville_nom: selectedVilleObj?.libelle || codForm.ville_nom,
          items: [{ article_id: article.id, quantite: qty }],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || 'Erreur lors de la commande', 'error');
      } else {
        notify(`Commande ${json.commande.numero_commande} enregistrée !`);
        navigate(`/suivi-commande?numero=${encodeURIComponent(json.commande.numero_commande)}&tel=${encodeURIComponent(codForm.client_telephone)}`);
      }
    } catch {
      notify('Erreur réseau lors de la commande', 'error');
    } finally {
      setSubmittingCod(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/articles/${article.id}/avis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewForm),
    });
    if (res.ok) {
      const d = await res.json();
      setData((prev) => ({ ...prev, avis: d.avis }));
      setReviewForm({ auteur_nom: '', note: 5, commentaire: '' });
      notify('Merci ! Votre avis a été publié.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      {/* Fil d'Ariane */}
      <nav className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#1D4ED8]">Accueil</Link>
        <span>/</span>
        <Link to={`/famille/${article.famille_slug}`} className="hover:text-[#1D4ED8]">{article.famille_libelle}</Link>
        <span>/</span>
        <span className="font-semibold text-[#0B132B]">{article.libelle}</span>
      </nav>

      {/* Bloc Principal */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Colonne Gauche : Visuel */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] relative">
            {article.discount_percent > 0 && (
              <span className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#E11D48] text-white text-xs font-extrabold">
                -{article.discount_percent}% PROMO
              </span>
            )}
            <ProductVisual article={article} className="h-80 sm:h-96 w-full" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="font-bold text-[#0B132B]">Réf. SKU</div>
              <div className="font-mono text-[#475569] mt-0.5 truncate">{article.code}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="font-bold text-[#0B132B]">Marque</div>
              <div className="text-[#1D4ED8] font-semibold mt-0.5 truncate">{article.marque_nom}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="font-bold text-[#0B132B]">Code-barres</div>
              <div className="font-mono text-[#475569] mt-0.5 truncate">{article.code_barre || '—'}</div>
            </div>
          </div>
        </div>

        {/* Colonne Droite : Prix, Actions & Formulaire Commande Express */}
        <div className="lg:col-span-7 flex flex-col">
          <Link to={`/famille/${article.famille_slug}`} className="text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:underline">
            {article.famille_libelle}
          </Link>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B132B] mt-1">
            {article.libelle}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#1D4ED8]">{formatDH(article.prix_vente)}</span>
            {article.prix_ancien && (
              <span className="text-lg text-[#94A3B8] line-through">{formatDH(article.prix_ancien)}</span>
            )}
            <span className={`ml-auto inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${inStock ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#FFF1F2] text-[#E11D48]'}`}>
              <CheckCircle2 className="w-4 h-4" />
              {inStock ? `En stock (${article.stock_reel} unités)` : 'Rupture temporaire'}
            </span>
          </div>

          <p className="text-sm text-[#475569] mt-4 leading-relaxed">{article.description}</p>

          {/* Boutons Panier + Quantité + WhatsApp */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-[#CBD5E1] rounded-xl bg-[#F8FAFC]">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 cursor-pointer">
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-bold text-sm">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-3 cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(article, qty)}
              disabled={!inStock}
              className="flex-1 min-w-[180px] py-3 px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Ajouter au panier
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>

            <button
              onClick={() => toggleWishlist(article)}
              className={`p-3 rounded-xl border cursor-pointer ${inWishlist ? 'border-[#E11D48] text-[#E11D48] bg-[#FFF1F2]' : 'border-[#CBD5E1] text-[#475569]'}`}
              title="Favoris"
            >
              <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => toggleCompare(article)}
              className={`p-3 rounded-xl border cursor-pointer ${inCompare ? 'border-[#06B6D4] text-[#0284C7] bg-[#ECFEFF]' : 'border-[#CBD5E1] text-[#475569]'}`}
              title="Comparer"
            >
              <GitCompareArrows className="w-5 h-5" />
            </button>
          </div>

          {/* Formulaire Commande Directe "Paiement à la livraison" (style iboga.ma) */}
          <form onSubmit={handleCodSubmit} className="mt-6 rounded-2xl bg-[#F4F7FB] border-2 border-[#1D4ED8]/25 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="font-display font-extrabold text-sm text-[#0B132B]">
                  Acheter maintenant — Paiement à la livraison (COD)
                </h3>
              </div>
              <span className="text-xs font-bold text-[#10B981]">Total : {formatDH(totalExpress)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nom complet *"
                value={codForm.client_nom}
                onChange={(e) => setCodForm({ ...codForm, client_nom: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
              <input
                type="tel"
                required
                placeholder="Téléphone (06... / 07...) *"
                value={codForm.client_telephone}
                onChange={(e) => setCodForm({ ...codForm, client_telephone: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
              <select
                value={codForm.region_id}
                onChange={(e) => setCodForm({ ...codForm, region_id: e.target.value, ville_id: '' })}
                className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="">Toutes les régions (optionnel)</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.libelle}</option>
                ))}
              </select>
              <select
                required
                value={codForm.ville_id}
                onChange={(e) => setCodForm({ ...codForm, ville_id: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="">Choisir votre ville *</option>
                {villes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.libelle} ({v.tarif_livraison} DH)
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Adresse de livraison (Quartier, Rue, N°) *"
                value={codForm.adresse}
                onChange={(e) => setCodForm({ ...codForm, adresse: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingCod || !inStock}
              className="mt-3 w-full py-3 rounded-xl bg-[#0B132B] hover:bg-[#131F42] disabled:bg-slate-400 text-white font-extrabold text-sm transition-colors cursor-pointer"
            >
              {submittingCod ? 'Enregistrement en cours...' : `Confirmer la commande (${formatDH(totalExpress)})`}
            </button>
          </form>
        </div>
      </div>

      {/* Onglets Détails / Livraison / Avis */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6">
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4 mb-5">
          {[
            ['specs', 'Caractéristiques techniques'],
            ['livraison', 'Livraison & Retours SAV'],
            ['avis', `Avis clients (${avis.length})`],
          ].map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                tab === k ? 'bg-[#1D4ED8] text-white' : 'bg-[#F4F7FB] text-[#475569]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {tab === 'specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {Object.entries(article.specs || {}).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="capitalize font-semibold text-[#64748B]">{k.replace(/_/g, ' ')}</span>
                <span className="font-bold text-[#0B132B]">{String(v)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'livraison' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-[#475569]">
            <div className="p-4 rounded-2xl bg-[#F4F7FB] space-y-2">
              <div className="font-display font-bold text-[#0B132B] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#1D4ED8]" /> Livraison partout au Maroc
              </div>
              <p>Expédition en 24h à Casablanca (20 DH) et 24h–72h ouvrables vers les 394 villes du Maroc (35 DH, gratuite dès {freeThreshold} DH).</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F7FB] space-y-2">
              <div className="font-display font-bold text-[#0B132B] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" /> Retours 7 jours &amp; Garantie
              </div>
              <p>Échange ou retour accepté sous 7 jours dans l’emballage d’origine non ouvert. Signalement SAV sous 48h après réception.</p>
            </div>
          </div>
        )}

        {tab === 'avis' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              {avis.length === 0 ? (
                <p className="text-sm text-[#64748B]">Aucun avis pour le moment. Soyez le premier à noter cet article !</p>
              ) : (
                avis.map((av) => (
                  <div key={av.id} className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#0B132B]">{av.auteur_nom}</span>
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

            <form onSubmit={handleReviewSubmit} className="p-4 rounded-2xl bg-[#F4F7FB] space-y-3">
              <h4 className="font-display font-bold text-sm text-[#0B132B]">Laisser un avis</h4>
              <input
                type="text"
                required
                placeholder="Votre nom"
                value={reviewForm.auteur_nom}
                onChange={(e) => setReviewForm({ ...reviewForm, auteur_nom: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm"
              />
              <select
                value={reviewForm.note}
                onChange={(e) => setReviewForm({ ...reviewForm, note: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} étoile{n > 1 ? 's' : ''}</option>
                ))}
              </select>
              <textarea
                required
                rows={3}
                placeholder="Votre avis sur cet article..."
                value={reviewForm.commentaire}
                onChange={(e) => setReviewForm({ ...reviewForm, commentaire: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold cursor-pointer">
                Publier mon avis
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Articles similaires de la même famille */}
      {similaires.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-xl text-[#0B132B]">
              Dans la même famille : {article.famille_libelle}
            </h2>
            <Link to={`/famille/${article.famille_slug}`} className="text-sm font-bold text-[#1D4ED8] hover:underline">
              Tout voir →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {similaires.slice(0, 4).map((s) => (
              <ProductCard key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

