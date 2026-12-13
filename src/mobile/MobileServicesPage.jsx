import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  CheckCircle2,
  MessageCircle,
  MapPin,
  Clock,
  PhoneCall,
  Send,
  Sparkles,
  ArrowDown,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  WORKSHOP_SERVICES,
  SERVICE_FORM_OPTIONS,
  buildServiceWhatsAppUrl,
} from '../data/servicesCatalog';

export default function MobileServicesPage() {
  const { parametres, notify, isDarija, t } = useStore();
  const [form, setForm] = useState({
    serviceId: 'afficheur',
    appareil: '',
    nom: '',
    telephone: '',
    urgence: 'Aujourd’hui',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const phoneDisplay = parametres.telephone || '+212 6 63 27 78 87';
  const address = parametres.adresse_agadir || 'Hay El Mohamadi, Agadir, Maroc';

  const selectedOption =
    SERVICE_FORM_OPTIONS.find((o) => o.id === form.serviceId) || SERVICE_FORM_OPTIONS[0];
  const selectedLabel = t(selectedOption.labelFr, selectedOption.labelAr);

  const scrollToForm = (serviceId) => {
    if (serviceId) {
      setForm((prev) => ({ ...prev, serviceId }));
      setSent(false);
    }
    const el = document.getElementById('service-request-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const whatsappUrl = buildServiceWhatsAppUrl(waNum, {
    serviceLabel: selectedLabel,
    appareil: form.appareil,
    details: form.details,
    nom: form.nom,
    telephone: form.telephone,
    urgence: form.urgence,
    isDarija,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: form.nom,
          telephone: form.telephone,
          email: '',
          sujet: `[Atelier Réparation] ${selectedOption.labelFr}`,
          numero_commande: form.appareil,
          message: [
            `Service demandé : ${selectedOption.labelFr}`,
            `Appareil / Modèle : ${form.appareil}`,
            `Urgence souhaitée : ${form.urgence}`,
            `Détails client : ${form.details}`,
          ].join('\n'),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t('Impossible d’envoyer la demande.', 'تعذر إرسال الطلب.'));
        return;
      }
      setSent(true);
      notify(t('Demande enregistrée !', 'تسجل الطلب ديالك بنجاح!'));
    } catch {
      setErrorMsg(t('Erreur réseau, veuillez réessayer.', 'وقع مشكل فالاتصال، عاود جرب.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-3.5 space-y-3.5">
      {/* En-tête compact Atelier */}
      <section className="bp-gradient-tech rounded-2xl p-4 text-white space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#22D3EE] text-[10.5px] font-bold">
          <Wrench className="w-3 h-3 shrink-0" />
          <span>{t("Atelier BADRPHONE (L'm3aLm) • 10h00 – 23h00", 'ورشة BADRPHONE (المعلم) • 10:00 – 23:00')}</span>
        </span>
        <h1 className="font-display font-extrabold text-xl leading-tight">
          {t('Services de Réparation & Préparation', 'خدمات إصلاح وتحضير الهواتف')}
        </h1>
        <p className="text-xs text-slate-200 leading-relaxed">
          {t(
            'Afficheur, connecteur de charge, nettoyage, flashage, incassable et protection téléphone. Choisissez votre service ou décrivez votre besoin.',
            'تبديل الأفيشور، الشارج، تنظيف شامل، فلاش، زجاجة واقية وحماية الهاتف. اختار الخدمة أو عمر الطلب ديالك لتحت.'
          )}
        </p>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => scrollToForm(form.serviceId)}
            className="py-2.5 px-3 rounded-xl bg-[#06B6D4] text-[#0B132B] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{t('Décrire mon besoin', 'وصف المشكل')}</span>
            <ArrowDown className="w-3.5 h-3.5 shrink-0" />
          </button>
          <Link
            to="/notre-location"
            className="py-2.5 px-3 rounded-xl bg-white/15 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
            <span>{t('Notre Location', 'الموقع ديالنا')}</span>
          </Link>
        </div>
      </section>

      {/* Grille 2 colonnes structurée des 6 services atelier (zéro stock) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-0.5">
          <Sparkles className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <h2 className="font-display font-extrabold text-sm text-[#0F172A]">
            {t('Nos Services en Atelier', 'خدمات الورشة ديالنا')}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {WORKSHOP_SERVICES.map((svc) => (
            <article
              key={svc.id}
              className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs overflow-hidden flex flex-col min-w-0"
            >
              <div className="relative aspect-square w-full bg-white border-b border-[#F1F5F9] p-2.5 flex items-center justify-center overflow-hidden">
                <span className="absolute top-2 start-2 z-10 px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[9.5px] font-extrabold">
                  {t(svc.badgeFr, svc.badgeAr)}
                </span>
                <img
                  src={svc.image}
                  alt={t(svc.titleFr, svc.titleAr)}
                  width={300}
                  height={300}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain block"
                />
              </div>

              <div className="p-2.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <h3 className="text-[12px] font-extrabold text-[#0F172A] leading-snug line-clamp-2">
                    {t(svc.titleFr, svc.titleAr)}
                  </h3>
                  <p className="text-[10.5px] text-[#64748B] leading-relaxed line-clamp-3">
                    {t(svc.descFr, svc.descAr)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToForm(svc.id)}
                  className="w-full py-2 px-2.5 rounded-xl bg-[#0F172A] active:bg-[#1D4ED8] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Wrench className="w-3 h-3 shrink-0" />
                  <span>{t('Choisir', 'اختار الخدمة')}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Formulaire de demande de service */}
      <section
        id="service-request-form"
        className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs p-3.5 space-y-3 scroll-mt-16"
      >
        <div>
          <h2 className="font-display font-extrabold text-base text-[#0F172A]">
            {t('Décrivez votre besoin', 'عمر الطلب ديالك')}
          </h2>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            {t(
              'Fix afficheur, nettoyage, charge, batterie ou autre réparation téléphone.',
              'تبديل الأفيشور، تنظيف، شارج، باتري أو أي خدمة أخرى للهاتف.'
            )}
          </p>
        </div>

        {sent ? (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-[#10B981] mx-auto" />
            <div className="space-y-1">
              <div className="font-display font-extrabold text-sm text-[#065F46]">
                {t('Demande envoyée avec succès !', 'الطلب ديالك تسجل بنجاح!')}
              </div>
              <p className="text-[11px] text-[#047857]">
                {t(
                  'Vous pouvez aussi envoyer directement les détails sur WhatsApp.',
                  'تقدر تصيفط التفاصيل مباشرة فالواتساب دابا.'
                )}
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] text-white text-xs font-extrabold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t('Continuer sur WhatsApp', 'كمل فالواتساب')}</span>
            </a>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full py-2 px-4 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-xs font-bold cursor-pointer"
            >
              {t('Nouvelle demande', 'طلب جديد')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-extrabold text-[#0F172A] mb-1">
                {t('Service demandé *', 'الخدمة المطلوبة *')}
              </label>
              <select
                value={form.serviceId}
                onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A]"
              >
                {SERVICE_FORM_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {t(opt.labelFr, opt.labelAr)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#334155] mb-1">
                {t('Marque & modèle du téléphone *', 'ماركة وموديل الهاتف *')}
              </label>
              <input
                required
                placeholder={t('Ex: iPhone 13, Samsung A54...', 'مثال: iPhone 13، Samsung A54...')}
                value={form.appareil}
                onChange={(e) => setForm({ ...form, appareil: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#334155] mb-1">
                  {t('Votre nom *', 'السمية *')}
                </label>
                <input
                  required
                  placeholder={t('Nom complet', 'السمية الكاملة')}
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#334155] mb-1">
                  {t('Téléphone *', 'التيليفون *')}
                </label>
                <input
                  required
                  dir="ltr"
                  placeholder="06 00 00 00 00"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#334155] mb-1">
                {t('Quand souhaitez-vous passer ?', 'فوقاش بغيتي تجي؟')}
              </label>
              <select
                value={form.urgence}
                onChange={(e) => setForm({ ...form, urgence: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-xs"
              >
                <option value="Aujourd’hui">{t('Aujourd’hui', 'اليوم')}</option>
                <option value="Demain">{t('Demain', 'غداً')}</option>
                <option value="Urgent">{t('Urgent (dès que possible)', 'مستعجل (فأقرب وقت)')}</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#334155] mb-1">
                {t('Détails de votre besoin *', 'وصف المشكل أو الخدمة *')}
              </label>
              <textarea
                required
                rows={3}
                placeholder={t(
                  'Ex: Écran cassé à changer, nettoyage complet, incassable...',
                  'مثال: الأفيشور مهرس، تنظيف شامل، زجاجة واقية...'
                )}
                value={form.details}
                onChange={(e) => setForm({ ...form, details: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
              />
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2 pt-0.5">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] active:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {submitting
                    ? t('Envoi en cours...', 'جاري الإرسال...')
                    : t('Envoyer ma demande', 'صيفط الطلب ديالي')}
                </span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] text-white text-xs font-extrabold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{t('Envoyer directement sur WhatsApp', 'صيفط مباشرة فالواتساب')}</span>
              </a>
            </div>
          </form>
        )}
      </section>

      {/* Infos rapides de l'atelier */}
      <section className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs p-3.5 space-y-2 text-xs text-[#475569]">
        <div className="flex items-center gap-2 font-bold text-[#0F172A]">
          <Clock className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <span>{address}</span>
        </div>
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-[#0F172A] shrink-0" />
          <span dir="ltr">{phoneDisplay}</span>
        </div>
      </section>
    </div>
  );
}

