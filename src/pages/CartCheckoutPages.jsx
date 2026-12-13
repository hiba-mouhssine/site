import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Truck, ShieldCheck, CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import OrderDocumentModal from '../components/OrderDocumentModal';
import { getCatLabel } from '../i18n/darija';
import ProductVisual from '../components/ProductVisual';

export function CartPage() {
  const { cart, cartSummary, updateCartQty, removeFromCart, lang, t, formatPrice } = useStore();

  return (
    <div className="bp-container py-6">
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B132B] mb-6">
        {t(`Mon Panier (${cartSummary.count})`, `السلة ديالي (${cartSummary.count})`)}
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-12 text-center">
          <ShoppingBag className="w-14 h-14 text-slate-300 mx-auto mb-3" />
          <p className="font-display font-bold text-lg text-[#0B132B]">{t('Votre panier est actuellement vide', 'السلة ديالك خاوية دابا')}</p>
          <Link to="/boutique" className="inline-flex mt-5 px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm">
            {t('Parcourir la boutique', 'تصفح المتجر')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E2E8F0] divide-y divide-[#F1F5F9]">
            {cart.map((item) => (
              <div key={item.id} className="p-5 flex flex-col sm:flex-row items-center gap-4">
                <Link to={`/produit/${item.slug}`} className="w-24 h-24 rounded-xl border border-[#E2E8F0] overflow-hidden shrink-0">
                  <ProductVisual article={item} className="w-full h-full" />
                </Link>
                <div className="flex-1 min-w-0 text-center sm:text-start">
                  <Link to={`/produit/${item.slug}`} className="font-display font-bold text-base text-[#0B132B] hover:text-[#1D4ED8]">
                    {item.libelle}
                  </Link>
                  <div className="text-xs text-[#64748B] mt-0.5">{getCatLabel(item.famille_id, item.famille_libelle, lang)} • {item.code}</div>
                  <div className="text-sm font-bold text-[#1D4ED8] mt-1">{formatPrice(item.prix_vente)}</div>
                </div>
                <div className="inline-flex items-center border border-[#CBD5E1] rounded-xl">
                  <button onClick={() => updateCartQty(item.id, item.qty - 1)} className="p-2.5 cursor-pointer">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-bold">{item.qty}</span>
                  <button onClick={() => updateCartQty(item.id, item.qty + 1)} className="p-2.5 cursor-pointer">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-28 text-end font-extrabold text-[#0B132B]">{formatPrice(item.prix_vente * item.qty)}</div>
                <button onClick={() => removeFromCart(item.id)} className="p-2 text-slate-400 hover:text-[#E11D48] cursor-pointer">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E2E8F0] p-6 h-fit space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('Récapitulatif', 'ملخص الطلبية')}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">{t('Sous-total produits', 'مجموع المنتوجات')}</span>
                <span className="font-bold">{formatPrice(cartSummary.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">{t('Livraison estimée', 'التوصيل')}</span>
                <span className="font-bold text-[#10B981]">
                  {cartSummary.remainingForFree === 0 ? t('Gratuite', 'فابور') : t('20 à 35 DH', '20 حتى لـ 35 درهم')}
                </span>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
              <span className="font-bold text-[#0B132B]">{t('Total estimé', 'المجموع')}</span>
              <span className="text-2xl font-extrabold text-[#1D4ED8]">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            <Link
              to="/commander"
              className="w-full py-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {t('Valider ma commande', 'كمل الطلبية')} <ArrowRight className="w-4 h-4 rtl-flip" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const { cart, cartSummary, clearCart, regions, parametres, notify, t, formatPrice, technicien, techAuthHeaders } = useStore();
  const [villes, setVilles] = useState([]);
  const [docModal, setDocModal] = useState(null);
  const [form, setForm] = useState({
    client_nom: '',
    client_telephone: '',
    client_email: '',
    region_id: '',
    ville_id: '',
    adresse: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (technicien) {
      setForm((prev) => ({
        ...prev,
        client_nom: prev.client_nom || technicien.boutique_nom || technicien.nom || '',
        client_telephone: prev.client_telephone || technicien.telephone || '',
        adresse: prev.adresse || technicien.adresse || '',
      }));
    }
  }, [technicien]);

  useEffect(() => {
    const url = form.region_id ? `/api/villes?region_id=${form.region_id}` : '/api/villes';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setVilles(d.villes || []));
  }, [form.region_id]);

  const selectedVille = villes.find((v) => String(v.id) === String(form.ville_id));
  const freeThreshold = Number(parametres.seuil_livraison_gratuite || 350);
  const shipping = cartSummary.subtotal >= freeThreshold ? 0 : selectedVille ? selectedVille.tarif_livraison : 35;
  const total = cartSummary.subtotal + shipping;
  const depositThreshold = Number(parametres.seuil_acompte || 1000);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: techAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...form,
          ville_nom: selectedVille?.libelle || '',
          items: cart.map((i) => ({ article_id: i.id, quantite: i.qty })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || t('Erreur validation commande', 'وقع مشكل فالتسجيل'), 'error');
      } else {
        setReceipt(json);
        clearCart();
        notify(t(`Commande ${json.commande.numero_commande} confirmée !`, `تأكدات الطلبية ${json.commande.numero_commande}!`));
      }
    } catch {
      notify(t('Erreur réseau', 'مشكل فالاتصال'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-8 text-center space-y-5 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">
            {t(`Merci ${receipt.commande.client_nom} ! Commande enregistrée`, `شكرا ${receipt.commande.client_nom}! الطلبية ديالك تسجلات`)}
          </h1>
          <div className="inline-block px-4 py-2 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] font-mono font-bold text-[#1D4ED8] text-lg">
            {receipt.commande.numero_commande}
          </div>
          <p className="text-sm text-[#475569]">
            {t('Livraison prévue vers ', 'التوصيل لمدينة ')}
            <strong>{receipt.commande.ville_nom}</strong> ({receipt.commande.adresse}).
            {' '}{t('Mode de règlement :', 'طريقة الخلاص :')} <strong>{t('Paiement à la livraison', 'الخلاص عند الاستلام')}</strong>.
          </p>

          <div className="bg-[#F8FAFC] rounded-2xl p-4 text-start text-sm space-y-2 border border-[#E2E8F0]">
            {receipt.lignes.map((l, idx) => (
              <div key={idx} className="flex justify-between">
                <span>{l.quantite}x {l.libelle}</span>
                <span className="font-bold">{formatPrice(l.sous_total)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#E2E8F0] flex justify-between font-extrabold text-[#0B132B]">
              <span>{t('Total à payer', 'المجموع للخلاص')}</span>
              <span className="text-[#1D4ED8]">{formatPrice(receipt.commande.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={receipt.whatsapp_url}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-xl bg-[#25D366] text-white font-bold text-sm inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> {t('Confirmer via WhatsApp', 'أكد فالواتساب')}
            </a>
            <Link
              to={`/suivi-commande?numero=${receipt.commande.numero_commande}`}
              className="px-5 py-3 rounded-xl bg-[#0B132B] text-white font-bold text-sm"
            >
              {t('Suivre ma commande', 'تبع الطلبية ديالي')}
            </Link>
            <button
              type="button"
              onClick={() => setDocModal({ order: { ...receipt.commande, lignes: receipt.lignes }, mode: 'facture' })}
              className="px-5 py-3 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer"
            >
              {t('Facture / Bon de commande', 'فاتورة / وصل طلب')}
            </button>
          </div>
          {docModal && (
            <OrderDocumentModal
              order={docModal.order}
              initialMode={docModal.mode}
              onClose={() => setDocModal(null)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bp-container py-6">
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B132B] mb-6">
        {t('Finaliser la commande (Paiement à la livraison)', 'كمل الطلبية (الخلاص عند الاستلام)')}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('Coordonnées de livraison', 'معلومات التوصيل')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder={t('Nom complet *', 'السمية والكنية *')}
              value={form.client_nom}
              onChange={(e) => setForm({ ...form, client_nom: e.target.value })}
              className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              type="tel"
              required
              placeholder={t('Téléphone (06... / 07...) *', 'نمرة التيليفون (06... / 07...) *')}
              value={form.client_telephone}
              onChange={(e) => setForm({ ...form, client_telephone: e.target.value })}
              className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <input
              type="email"
              placeholder={t('Email (optionnel)', 'الإيميل (اختياري)')}
              value={form.client_email}
              onChange={(e) => setForm({ ...form, client_email: e.target.value })}
              className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <select
              value={form.region_id}
              onChange={(e) => setForm({ ...form, region_id: e.target.value, ville_id: '' })}
              className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
            >
              <option value="">{t('Filtrer par région', 'ختار الجهة')}</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>{r.libelle}</option>
              ))}
            </select>
            <select
              required
              value={form.ville_id}
              onChange={(e) => setForm({ ...form, ville_id: e.target.value })}
              className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
            >
              <option value="">{t('Sélectionner votre ville *', 'ختار المدينة ديالك *')}</option>
              {villes.map((v) => (
                <option key={v.id} value={v.id}>{v.libelle} — {formatPrice(v.tarif_livraison)}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder={t('Adresse complète (Quartier, Rue, Immeuble) *', 'العنوان الكامل (الحي، الزنقة، الرقم) *')}
              value={form.adresse}
              onChange={(e) => setForm({ ...form, adresse: e.target.value })}
              className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <textarea
              rows={2}
              placeholder={t('Notes pour le livreur (optionnel)', 'ملاحظات للموزع (اختياري)')}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </div>

          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] text-xs text-[#1E40AF] space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> {t('Paiement à la livraison (Cash on Delivery)', 'الخلاص عند الاستلام')}
            </div>
            <p>
              {t('Vous réglez votre commande en espèces directement au livreur après vérification.', 'كتخلص كاش نيشان للموزع ملي يوصلك الكولي وتقلبو.')}
              {total > depositThreshold && (
                <span className="block mt-1 font-semibold text-[#0B132B]">
                  {t(
                    `Information : pour une 1ère commande > ${depositThreshold} DH, un acompte de ${parametres.montant_acompte || 100} DH peut être demandé.`,
                    `معلومة: للطلبيات الأولى اللي كتفوت ${depositThreshold} درهم يقدر يتطلب تسبيق ديال ${parametres.montant_acompte || 100} درهم.`
                  )}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2E8F0] p-6 h-fit space-y-4">
          <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('Votre commande', 'الطلبية ديالك')}</h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto custom-scroll text-sm">
            {cart.map((i) => (
              <div key={i.id} className="flex justify-between gap-2">
                <span className="text-[#334155]">{i.qty}x {i.libelle}</span>
                <span className="font-bold shrink-0">{formatPrice(i.prix_vente * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">{t('Sous-total', 'المجموع الفرعي')}</span>
              <span className="font-bold">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B] inline-flex items-center gap-1">
                <Truck className="w-4 h-4" /> {t('Livraison', 'التوصيل')} {selectedVille ? `(${selectedVille.libelle})` : ''}
              </span>
              <span className="font-bold text-[#10B981]">{shipping === 0 ? t('Gratuite', 'فابور') : formatPrice(shipping)}</span>
            </div>
            <div className="pt-2 border-t border-[#E2E8F0] flex justify-between items-baseline">
              <span className="font-bold text-[#0B132B]">{t('Total à payer', 'المجموع للخلاص')}</span>
              <span className="text-2xl font-extrabold text-[#1D4ED8]">{formatPrice(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full py-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 text-white font-extrabold text-sm transition-colors cursor-pointer"
          >
            {submitting
              ? t('Confirmation...', 'جاري التأكيد...')
              : t(`Confirmer la commande (${formatPrice(total)})`, `أكد الطلبية (${formatPrice(total)})`)}
          </button>
        </div>
      </form>
    </div>
  );
}
