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

export default function ServicesPage() {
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
      notify(t('Votre demande de réparation a bien été enregistrée !', 'تسجل طلب الإصلاح ديالك بنجاح!'));
    } catch {
      setErrorMsg(t('Erreur réseau, veuillez réessayer.', 'وقع مشكل فالاتصال، عاود جرب.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bp-container py-6 space-y-8">
      {/* Bannière Atelier Réparation & Préparation */}
      <section className="bp-gradient-tech rounded-3xl p-8 sm:p-10 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#22D3EE] text-xs font-bold">
              <Wrench className="w-3.5 h-3.5" />
              {t("Atelier BADRPHONE (L'm3aLm) • Lun–Dim 10h00–23h00 • Agadir", 'ورشة BADRPHONE (المعلم) • الإثنين–الأحد 10:00–23:00 • أكادير')}
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">
              {t('Services de Réparation & Préparation Téléphone', 'خدمات إصلاح وتحضير الهواتف')}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {t(
                'Changement d’afficheur, connecteur de charge, nettoyage complet, flashage, pose incassable et protection sur mesure. Choisissez un service ou décrivez directement votre besoin ci-dessous.',
                'تبديل الأفيشور، إصلاح الشارج، تنظيف شامل، فلاش وديبوكاج، تركيب incassable وحماية الهاتف. اختار الخدمة أو وصف لينا شنو خاصك لتحت.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToForm(form.serviceId)}
              className="px-5 py-3.5 rounded-xl bg-[#06B6D4] hover:bg-[#0891B2] text-[#0B132B] font-extrabold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{t('Décrire mon besoin', 'وصف المشكل ديالك')}</span>
              <ArrowDown className="w-4 h-4" />
            </button>
            <Link
              to="/notre-location"
              className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#22D3EE]" />
              <span>{t('Voir notre atelier', 'شوف موقع المحل')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Grille des 6 Services Atelier (zéro stock, zéro panier) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">
                {t('Nos Services en Atelier', 'الخدمات اللي كنقدمو فالورشة')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {t(
                  'Cliquez sur le service souhaité pour pré-remplir votre demande en bas de page.',
                  'برك على أي خدمة بغيتيها باش تعمر الطلب ديالك لتحت بسهولة.'
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WORKSHOP_SERVICES.map((svc) => (
            <article
              key={svc.id}
              className="bg-white rounded-2xl border border-[#EAECEF] hover:border-[#1D4ED8]/40 hover:shadow-md overflow-hidden flex flex-col transition-all group"
            >
              <div className="relative aspect-[4/3] w-full bg-white border-b border-[#F1F5F9] p-4 flex items-center justify-center overflow-hidden">
                <span className="absolute top-3 start-3 z-10 px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[11px] font-extrabold">
                  {t(svc.badgeFr, svc.badgeAr)}
                </span>
                <img
                  src={svc.image}
                  alt={t(svc.titleFr, svc.titleAr)}
                  width={480}
                  height={360}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h3 className="font-display font-extrabold text-base text-[#0B132B] leading-snug">
                    {t(svc.titleFr, svc.titleAr)}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {t(svc.descFr, svc.descAr)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToForm(svc.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1D4ED8] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{t('Demander ce service', 'طلب هاد الخدمة')}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Formulaire interactif : le client précise son besoin */}
      <section id="service-request-form" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24">
        <div className="lg:col-span-5 bg-[#0B132B] text-white rounded-3xl p-7 space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#22D3EE] text-[11px] font-bold">
              <Clock className="w-3.5 h-3.5" />
              {t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}
            </span>
            <h2 className="font-display font-extrabold text-2xl">
              {t('Comment ça marche ?', 'كيفاش كتم الخدمة؟')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t(
                'Chaque téléphone est vérifié avec soin par notre technicien à Hay El Mohamadi, Agadir.',
                'كل تيليفون كيدوز من الفحص الدقيق عند المعلم ديالنا فالحي المحمدي، أكادير.'
              )}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                step: '1',
                title: t('Décrivez votre besoin', 'اختار الخدمة ووصف المشكل'),
                desc: t(
                  'Afficheur cassé, nettoyage, batterie, connecteur de charge, déblocage ou préparation.',
                  'أفيشور مهرس، تنظيف، باتري، شارجور، فلاش أو حماية الهاتف.'
                ),
              },
              {
                step: '2',
                title: t('Diagnostic & estimation rapide', 'تشخيص وتقييم سريع'),
                desc: t(
                  'Nous vous répondons rapidement par téléphone ou WhatsApp avec la solution adaptée.',
                  'كنجاوبوك بسرعة فالتيليفون أو الواتساب بالحل المناسب والثمن.'
                ),
              },
              {
                step: '3',
                title: t('Réparation & préparation en atelier', 'إصلاح وتحضير مضمون فالورشة'),
                desc: t(
                  'Intervention propre avec test complet avant remise de votre appareil.',
                  'خدمة نقية ومجربة مزيان قبل ما تستلم التيليفون ديالك.'
                ),
              },
            ].map((item) => (
              <div key={item.step} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#1D4ED8] text-white font-extrabold flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <div>
                  <div className="font-bold text-white">{item.title}</div>
                  <div className="text-slate-300 mt-0.5 leading-relaxed">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-[#22D3EE] shrink-0" />
              <span dir="ltr">{phoneDisplay}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs">
          <div className="mb-5">
            <h2 className="font-display font-extrabold text-2xl text-[#0B132B]">
              {t('Demander une réparation ou préparation', 'طلب خدمة إصلاح أو تحضير')}
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              {t(
                'Remplissez ce formulaire avec le service souhaité et le modèle de votre téléphone.',
                'عمر هاد الاستمارة بالخدمة اللي باغي وبنوع التيليفون ديالك.'
              )}
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-6 text-center space-y-4">
              <CheckCircle2 className="w-11 h-11 text-[#10B981] mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-xl text-[#065F46]">
                  {t('Demande envoyée avec succès !', 'الطلب ديالك تسجل بنجاح!')}
                </h3>
                <p className="text-xs text-[#047857] max-w-md mx-auto">
                  {t(
                    'Notre atelier vous contactera très rapidement. Vous pouvez aussi envoyer directement les détails sur WhatsApp.',
                    'الورشة غادي تواصل معاك فأقرب وقت. تقدر تصيفط التفاصيل مباشرة فالواتساب دابا.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-extrabold inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('Continuer sur WhatsApp', 'كمل فالواتساب')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-5 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-xs font-bold cursor-pointer"
                >
                  {t('Faire une autre demande', 'دير طلب آخر')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#0F172A] mb-2">
                  {t('Quel service recherchez-vous ? *', 'شنو هي الخدمة اللي محتاج؟ *')}
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {WORKSHOP_SERVICES.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, serviceId: svc.id }))}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        form.serviceId === svc.id
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {t(svc.titleFr, svc.titleAr)}
                    </button>
                  ))}
                </div>
                <select
                  value={form.serviceId}
                  onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white font-semibold text-[#0F172A]"
                >
                  {SERVICE_FORM_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {t(opt.labelFr, opt.labelAr)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    {t('Marque & modèle du téléphone *', 'ماركة وموديل الهاتف *')}
                  </label>
                  <input
                    required
                    placeholder={t('Ex: iPhone 13, Samsung A54, Redmi Note 12...', 'مثال: iPhone 13، Samsung A54...')}
                    value={form.appareil}
                    onChange={(e) => setForm({ ...form, appareil: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    {t('Souhait d’intervention', 'الوقت المناسب ليك')}
                  </label>
                  <select
                    value={form.urgence}
                    onChange={(e) => setForm({ ...form, urgence: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                  >
                    <option value="Aujourd’hui">{t('Aujourd’hui', 'اليوم')}</option>
                    <option value="Demain">{t('Demain', 'غداً')}</option>
                    <option value="Urgent">{t('Urgent (dès que possible)', 'مستعجل (فأقرب وقت)')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    {t('Votre nom complet *', 'السمية الكاملة *')}
                  </label>
                  <input
                    required
                    placeholder={t('Ex: Youssef Alami', 'مثال: يوسف العلمي')}
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1">
                    {t('Numéro de téléphone / WhatsApp *', 'رقم الهاتف / الواتساب *')}
                  </label>
                  <input
                    required
                    dir="ltr"
                    placeholder="06 00 00 00 00"
                    value={form.telephone}
                    onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">
                  {t('Décrivez votre besoin ou panne *', 'وصف لينا المشكل أو الخدمة اللي باغي *')}
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder={t(
                    'Ex: Écran cassé à remplacer, nettoyage du port de charge et pose incassable...',
                    'مثال: الأفيشور مهرس خاصو تبدال، تنظيف الشارجور وتركيب زجاجة واقية...'
                  )}
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-w-[200px] py-3.5 px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? t('Envoi en cours...', 'جاري الإرسال...')
                      : t('Envoyer ma demande à l’atelier', 'صيفط الطلب ديالي للورشة')}
                  </span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('WhatsApp direct', 'واتساب مباشر')}</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

