import React, { useState } from 'react';
import { Printer, X, FileText, ClipboardList } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function OrderDocumentModal({ order, initialMode = 'facture', onClose }) {
  const { parametres, t, formatPrice } = useStore();
  const [docMode, setDocMode] = useState(initialMode);

  if (!order) return null;

  const isFacture = docMode === 'facture';
  const total = Number(order.total || 0);
  const paye = Number(order.montant_paye || 0);
  const reste = Math.max(0, Math.round((total - paye) * 100) / 100);
  const payStatus = order.statut_paiement || 'Non payée';

  const docNum = isFacture
    ? order.numero_facture || String(order.numero_commande || '').replace(/^CMD-/i, 'FAC-')
    : String(order.numero_commande || '').replace(/^CMD-/i, 'BC-');

  const payBadgeCls =
    payStatus === 'Payée'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
      : payStatus === 'Partiellement payée'
      ? 'bg-amber-50 text-amber-700 border-amber-300'
      : 'bg-rose-50 text-rose-700 border-rose-300';

  const payLabel =
    payStatus === 'Payée'
      ? t('PAYÉE', 'خالص')
      : payStatus === 'Partiellement payée'
      ? t('PARTIELLEMENT PAYÉE', 'خالص جزئياً')
      : t('NON PAYÉE', 'مازال ما خالصش');

  const address = parametres.adresse_agadir || 'Hay El Mohamadi, Agadir, Maroc';
  const phone = parametres.telephone || '+212 6 63 27 78 87';

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto">
        {/* Barre d'actions */}
        <div className="no-print bg-[#0B132B] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDocMode('facture')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                isFacture ? 'bg-[#1D4ED8] text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t('Facture', 'فاتورة')}</span>
            </button>
            <button
              type="button"
              onClick={() => setDocMode('bon')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                !isFacture ? 'bg-[#1D4ED8] text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{t('Bon de commande', 'وصل طلب')}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('Imprimer / PDF', 'طباعة / PDF')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Fermer', 'سد')}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Zone document imprimable */}
        <div id="bp-print-document" className="p-5 sm:p-8 space-y-6 text-[#0F172A] bg-white">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div className="flex items-center gap-3">
              <img
                src="/logo-badrphone.webp"
                alt="BADRPHONE"
                width={48}
                height={48}
                className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
              />
              <div>
                <div className="font-display font-extrabold text-xl text-[#0B132B]">BADRPHONE (L&apos;m3aLm)</div>
                <div className="text-xs text-[#475569]">{address}</div>
                <div className="text-xs text-[#475569]" dir="ltr">Tél: {phone}</div>
              </div>
            </div>

            <div className="sm:text-end space-y-1">
              <div className="text-lg font-display font-extrabold text-[#1D4ED8] uppercase">
                {isFacture ? t('FACTURE', 'فاتورة') : t('BON DE COMMANDE', 'وصل طلب')}
              </div>
              <div className="font-mono text-xs font-bold text-[#0F172A]" dir="ltr">N° {docNum}</div>
              <div className="text-[11px] text-[#64748B]" dir="ltr">
                {t('Réf CMD:', 'رقم الطلبية:')} {order.numero_commande} • {String(order.date_creation || '').slice(0, 10)}
              </div>
              <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-extrabold ${payBadgeCls}`}>
                {payLabel}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 text-xs">
            <div className="space-y-1">
              <div className="text-[10.5px] font-extrabold uppercase text-[#64748B]">
                {order.type_client === 'technicien' ? t('Technicien / Atelier Pro', 'التقني / الورشة') : t('Client', 'الزبون')}
              </div>
              <div className="font-bold text-sm text-[#0B132B]">
                {order.technicien_boutique || order.client_nom}
              </div>
              {order.technicien_nom && order.technicien_boutique && (
                <div className="text-[#475569]">{order.technicien_nom}</div>
              )}
              <div className="text-[#475569]" dir="ltr">{order.client_telephone}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10.5px] font-extrabold uppercase text-[#64748B]">
                {t('Livraison & Règlement', 'التوصيل والخلاص')}
              </div>
              <div className="text-[#0F172A] font-semibold">{order.ville_nom}</div>
              <div className="text-[#475569]">{order.adresse}</div>
              <div className="text-[#475569]">{t('Statut:', 'الحالة:')} <strong>{order.statut}</strong></div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#0B132B] text-white">
                  <th className="py-2.5 px-3 text-start rounded-ts-lg">{t('Réf.', 'المرجع')}</th>
                  <th className="py-2.5 px-3 text-start">{t('Désignation / Pièce', 'المنتوج / القطعة')}</th>
                  <th className="py-2.5 px-3 text-center">{t('Qté', 'الكمية')}</th>
                  <th className="py-2.5 px-3 text-end">{t('Prix U.', 'ثمن الوحدة')}</th>
                  <th className="py-2.5 px-3 text-end rounded-te-lg">{t('Total', 'المجموع')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] border-x border-b border-[#E2E8F0]">
                {(order.lignes || []).map((l, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748B]" dir="ltr">{l.code || '-'}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{l.libelle}</td>
                    <td className="py-2.5 px-3 text-center font-bold">{l.quantite}</td>
                    <td className="py-2.5 px-3 text-end" dir="ltr">{formatPrice(l.prix_unitaire)}</td>
                    <td className="py-2.5 px-3 text-end font-bold text-[#0F172A]" dir="ltr">{formatPrice(l.sous_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
            <div className="text-[11px] text-[#64748B] space-y-1">
              <div>{t('Merci pour votre confiance — BADRPHONE Agadir', 'شكراً على ثقتكم — متجر BADRPHONE أكادير')}</div>
              {order.date_paiement && (
                <div>{t('Dernier paiement le :', 'آخر خلاص بتاريخ :')} <span dir="ltr">{order.date_paiement}</span></div>
              )}
            </div>

            <div className="w-full sm:w-72 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B]">{t('Sous-total', 'مجموع المنتوجات')}</span>
                <span className="font-semibold" dir="ltr">{formatPrice(order.sous_total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">{t('Livraison', 'التوصيل')}</span>
                <span className="font-semibold" dir="ltr">
                  {Number(order.frais_livraison) === 0 ? t('Gratuite', 'فابور') : formatPrice(order.frais_livraison)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-sm font-extrabold text-[#0B132B]">
                <span>{t('Total Net', 'المجموع الإجمالي')}</span>
                <span className="text-[#1D4ED8]" dir="ltr">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>{t('Montant payé', 'المبلغ المدفوع')}</span>
                <span dir="ltr">{formatPrice(paye)}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-extrabold">
                <span>{t('Reste à payer', 'الباقي للخلاص')}</span>
                <span dir="ltr">{formatPrice(reste)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
