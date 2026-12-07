import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Award,
  Wrench,
  Truck,
  ShieldCheck,
  RefreshCw,
  BookOpen,
  Building2,
  MapPin,
  PhoneCall,
  Mail,
  Search,
  Heart,
  GitCompareArrows,
  User,
  Package,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getBlogPostData, getCatLabel } from '../i18n/darija';
import ProductCard from '../components/ProductCard';

export function BrandsPage() {
  const { marques, t } = useStore();
  return (
    <div className="bp-container py-6">
      <div className="bp-gradient-tech rounded-3xl p-8 text-white mb-6">
        <h1 className="font-display font-extrabold text-3xl">
          {t(`Nos Marques Partenaires (${marques.length})`, `الماركات ديالنا (${marques.length})`)}
        </h1>
        <p className="text-sm text-slate-200 mt-2">
          {t('Toutes les grandes marques de téléphonie, charge rapide et audio disponibles chez BADRPHONE.', 'جميع الماركات المعروفة ديال التيليفونات والشارجورات والصوتيات كاينة عند BADRPHONE.')}
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
        {marques.map((m) => (
          <Link
            key={m.id}
            to={`/boutique?marque=${encodeURIComponent(m.slug)}`}
            className="bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/40 hover:shadow-md p-5 text-center transition-all"
          >
            <Award className="w-7 h-7 text-[#1D4ED8] mx-auto mb-2" />
            <div className="font-display font-bold text-sm text-[#0B132B]">{m.nom}</div>
            <div className="text-xs text-[#64748B] mt-1">{m.nb_articles} {t('produits', 'منتوج')}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ServicesPage() {
  const { t } = useStore();
  const [repairArticles, setRepairArticles] = useState([]);
  useEffect(() => {
    fetch('/api/articles?famille=105&limit=12')
      .then((r) => r.json())
      .then((d) => setRepairArticles(d.items || []));
  }, []);

  return (
    <div className="bp-container py-6 space-y-8">
      <div className="bp-gradient-tech rounded-3xl p-8 sm:p-10 text-white">
        <h1 className="font-display font-extrabold text-3xl">
          {t('Services BADRPHONE & Atelier Réparation', 'خدمات BADRPHONE وورشة الإصلاح')}
        </h1>
        <p className="text-sm text-slate-200 mt-2 max-w-2xl">
          {t(
            'Livraison express partout au Maroc, paiement à la livraison, service après-vente réactif et atelier de réparation téléphonie.',
            'توصيل سريع لجميع مدن المغرب، الخلاص عند الاستلام، خدمة ما بعد البيع وورشة إصلاح الهواتف وتبديل الباتريات.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { icon: Truck, title: t('Livraison Express Maroc', 'توصيل سريع فالمغرب'), desc: t('Expédition 24h à Casablanca et 24h–72h vers toutes les régions.', 'توصيل فـ 24 ساعة فالدار البيضاء ومن 24 تا 72 ساعة لجميع المدن.') },
          { icon: RefreshCw, title: t('Retours sous 7 jours', 'الاسترجاع فـ 7 أيام'), desc: t('Échange ou remboursement sous 7 jours pour les produits neufs non ouverts.', 'تبديل أو إرجاع فـ 7 أيام للمنتوجات الجداد اللي باقين مسدودين.') },
          { icon: ShieldCheck, title: t('Garantie & SAV 48h', 'ضمان وخدمة ما بعد البيع'), desc: t('Assistance dédiée sous 48h par téléphone, WhatsApp et en boutique.', 'مرافقة وخدمة سريعة عبر الهاتف والواتساب وفالمحل.') },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-2">
            <s.icon className="w-8 h-8 text-[#1D4ED8]" />
            <h2 className="font-display font-bold text-lg text-[#0B132B]">{s.title}</h2>
            <p className="text-sm text-[#475569]">{s.desc}</p>
          </div>
        ))}
      </div>

      {repairArticles.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#1D4ED8]" />
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">{t('Prestations Atelier & Réparation', 'خدمات الورشة والإصلاح')}</h2>
            </div>
            <Link to="/categorie/batteries-telephone-104" className="text-sm font-bold text-[#1D4ED8] hover:underline">
              {t('Voir aussi nos 61 batteries →', 'شوف حتى 61 باتري عندنا ←')}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {repairArticles.slice(0, 8).map((a) => (
              <ProductCard key={a.id} article={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ShippingReturnsPage() {
  const { t } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-8 space-y-6">
        <h1 className="font-display font-extrabold text-3xl text-[#0B132B]">{t('Livraison, Paiement & Retours', 'التوصيل، الخلاص والاسترجاع')}</h1>
        <section className="space-y-2 text-sm text-[#475569]">
          <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('1. Délais et frais de livraison', '1. أوقات ومصاريف التوصيل')}</h2>
          <p>{t('Les commandes sont livrées sous 1 à 3 jours ouvrables partout au Maroc (24h sur Casablanca). Les frais sont de 20 DH à Casablanca et 35 DH dans les autres villes, et deviennent gratuits dès 350 DH d’achat.', 'الطلبيات كتوصل ما بين يوم حتى لـ 3 أيام لجميع مدن المغرب (24 ساعة فالدار البيضاء). مصاريف التوصيل 20 درهم فالدار البيضاء و 35 درهم لباقي المدن، وفابور ابتداءً من 350 درهم.')}</p>
        </section>
        <section className="space-y-2 text-sm text-[#475569]">
          <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('2. Paiement à la livraison', '2. الخلاص عند الاستلام')}</h2>
          <p>{t('Vous payez en espèces directement à la réception de votre colis. Pour les premières commandes dépassant 1 000 DH, un acompte de confirmation de 100 DH peut être demandé.', 'كتخلص كاش حتى كيوصل الكولي ليديك. بالنسبة لأول طلبية كثر من 1000 درهم يقدر يتطلب تسبيق ديال 100 درهم للتأكيد.')}</p>
        </section>
        <section className="space-y-2 text-sm text-[#475569]">
          <h2 className="font-display font-bold text-lg text-[#0B132B]">{t('3. Retours et échanges (7 jours)', '3. الاسترجاع والتبديل (7 أيام)')}</h2>
          <p>{t('Vous disposez de 7 jours après réception pour demander un retour ou un échange. Le produit doit être neuf, non utilisé et dans son emballage d’origine complet.', 'عندك الحق ترجع أو تبدل المنتوج فـ 7 أيام من بعد الاستلام، بشرط يكون باقي جديد فالكرتونة ديالو.')}</p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { t } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-8 space-y-4 text-sm text-[#475569]">
        <h1 className="font-display font-extrabold text-3xl text-[#0B132B]">{t('Conditions Générales de Vente', 'الشروط العامة للبيع')}</h1>
        <p>{t('Les présentes conditions régissent les ventes de téléphones, accessoires mobiles et prestations proposées par BADRPHONE au Maroc.', 'هاد الشروط كتحدد قواعد البيع ديال التيليفونات والأكسسوارات والخدمات فالمتجر ديال BADRPHONE فالمغرب.')}</p>
        <p>{t('Tous les prix sont indiqués en Dirhams Marocains (DH) TTC, hors frais de livraison précisés avant la validation.', 'جميع الأتمنة بالدرهم المغربي، ومصاريف التوصيل كتبان قبل ما تأكد الطلبية.')}</p>
      </div>
    </div>
  );
}

export function BlogPage() {
  const { lang, t } = useStore();
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    fetch('/api/blog').then((r) => r.json()).then((d) => setPosts(d.posts || []));
  }, []);

  return (
    <div className="bp-container py-6">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-7 h-7 text-[#1D4ED8]" />
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#0B132B]">{t('Blog & Guides d’Achat', 'المدونة ونصائح الشراء')}</h1>
          <p className="text-sm text-[#64748B]">{t('Astuces, comparatifs chargeurs, batteries et équipement mobile', 'نصائح ومقارنات للشارجورات والباتريات وأكسسوارات الهواتف')}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {posts.map((raw) => {
          const p = getBlogPostData(raw, lang);
          return (
            <Link key={p.id} to={`/blog/${p.slug}`} className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8] p-6 flex flex-col justify-between transition-all">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">{p.categorie}</span>
                <h2 className="font-display font-bold text-lg text-[#0B132B] mt-3">{p.titre}</h2>
                <p className="text-sm text-[#475569] mt-2">{p.resume}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] text-xs font-bold text-[#1D4ED8]">
                {t(`Lire (${p.temps_lecture}) →`, `قرا المقال (${p.temps_lecture}) ←`)}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function BlogPostPage() {
  const { lang, t } = useStore();
  const { slug } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`/api/blog/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).then(setData);
  }, [slug]);

  if (!data?.post) return <div className="max-w-4xl mx-auto px-4 py-12 text-center">{t('Chargement...', 'جاري التحميل...')}</div>;
  const post = getBlogPostData(data.post, lang);
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <article className="bg-white rounded-3xl border border-[#E2E8F0] p-8 space-y-4">
        <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">{post.categorie}</span>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B132B]">{post.titre}</h1>
        <p className="text-xs text-[#64748B]">{post.date_publication} • {post.temps_lecture}</p>
        <p className="text-base text-[#334155] leading-relaxed pt-2">{post.contenu}</p>
      </article>
      {data.articles_lies?.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-xl text-[#0B132B] mb-4">{t('Produits recommandés pour ce guide', 'منتوجات مناسبة لهاد المقال')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.articles_lies.map((a) => <ProductCard key={a.id} article={a} />)}
          </div>
        </div>
      )}
    </div>
  );
}

export function B2BPage() {
  const { familles, notify, lang, t } = useStore();
  const [form, setForm] = useState({ entreprise: '', contact_nom: '', telephone: '', email: '', ville: '', famille_interet: '', quantite_estimee: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/b2b', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSent(true);
      notify(t('Demande B2B envoyée avec succès !', 'الطلب ديالك تصيفط بنجاح!'));
    } else {
      notify(t('Veuillez vérifier les champs obligatoires.', 'عمر الخانات الضرورية.'), 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="bp-gradient-tech rounded-3xl p-8 text-white">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#22D3EE] text-xs font-bold mb-3">
          <Building2 className="w-4 h-4" /> {t('Espace Professionnels & Grossistes', 'فضاء المحترفين وتجار الجملة')}
        </span>
        <h1 className="font-display font-extrabold text-3xl">{t('B2B & Coopération BADRPHONE', 'البيع بالجملة والشراكة BADRPHONE')}</h1>
        <p className="text-sm text-slate-200 mt-2">
          {t('Vous êtes revendeur, boutique télécom ou entreprise ? Bénéficiez de tarifs dégressifs sur nos 48 catégories.', 'عندك محل ديال التيليفونات ولا شركة؟ استفد من أتمنة الجملة فـ 48 صنف.')}
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8">
        {sent ? (
          <div className="text-center py-8 space-y-2">
            <h2 className="font-display font-bold text-xl text-[#10B981]">{t('Demande enregistrée !', 'تسجل الطلب ديالك!')}</h2>
            <p className="text-sm text-[#475569]">{t('Notre responsable B2B vous répondra sous 24 heures ouvrables.', 'الفريق التجاري غادي يتواصل معاك فقل من 24 ساعة.')}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder={t("Nom de l'entreprise / Boutique *", 'سمية المحل أو الشركة *')} value={form.entreprise} onChange={(e) => setForm({ ...form, entreprise: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input required placeholder={t('Nom du contact *', 'سميتك *')} value={form.contact_nom} onChange={(e) => setForm({ ...form, contact_nom: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input required placeholder={t('Téléphone *', 'التيليفون *')} value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input required type="email" placeholder={t('Email professionnel *', 'الإيميل *')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input placeholder={t('Ville', 'المدينة')} value={form.ville} onChange={(e) => setForm({ ...form, ville: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <select value={form.famille_interet} onChange={(e) => setForm({ ...form, famille_interet: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white">
              <option value="">{t('Catégorie principale souhaitée', 'الصنف اللي باغي')}</option>
              {familles.map((f) => <option key={f.id} value={f.libelle}>{getCatLabel(f, f.libelle, lang)}</option>)}
            </select>
            <input placeholder={t('Quantité estimée (ex: 50 pièces)', 'الكمية اللي باغي (مثلا: 50 حبة)')} value={form.quantite_estimee} onChange={(e) => setForm({ ...form, quantite_estimee: e.target.value })} className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <textarea required rows={4} placeholder={t('Détaillez vos besoins, références et délais *', 'كتب لينا التفاصيل والمنتوجات اللي باغي *')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <button type="submit" className="sm:col-span-2 py-3.5 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer">
              {t('Envoyer ma demande de devis B2B', 'صيفط طلب عرض الأتمنة B2B')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { parametres, notify, t } = useStore();
  const [form, setForm] = useState({ nom: '', telephone: '', email: '', sujet: 'Question produit', numero_commande: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSent(true);
      notify(t('Message envoyé au SAV BADRPHONE !', 'الرسالة ديالك وصلاتنا!'));
    }
  };

  return (
    <div className="bp-container py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-[#0B132B] text-white rounded-3xl p-6 space-y-4">
          <h1 className="font-display font-extrabold text-2xl">{t('Contact & Magasins', 'التواصل والمحلات ديالنا')}</h1>
          <p className="text-xs text-slate-300">{t('Notre équipe vous accompagne avant et après votre achat.', 'الفريق ديالنا راه ديما موجود باش يعاونك قبل وبعد الشراء.')}</p>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2.5"><PhoneCall className="w-4 h-4 text-[#22D3EE]" /> <span dir="ltr">{parametres.telephone}</span></div>
            <div className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#22D3EE]" /> {parametres.email_support}</div>
            <div className="flex items-start gap-2.5 text-xs"><MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" /> {parametres.adresse_casa}</div>
            <div className="flex items-start gap-2.5 text-xs"><MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" /> {parametres.adresse_rabat}</div>
            <div className="flex items-start gap-2.5 text-xs"><MapPin className="w-4 h-4 text-[#22D3EE] shrink-0" /> {parametres.adresse_marrakech}</div>
          </div>
        </div>
      </div>
      <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F0] p-6">
        {sent ? (
          <div className="text-center py-10">
            <h2 className="font-display font-bold text-xl text-[#10B981]">{t('Message reçu !', 'وصلاتنا رسالتك!')}</h2>
            <p className="text-sm text-[#475569] mt-1">{t('Nous vous répondrons dans les plus brefs délais.', 'غادي نجاوبوك فأقرب وقت.')}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder={t('Nom complet *', 'السمية والكنية *')} value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input required placeholder={t('Téléphone *', 'التيليفون *')} value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <input type="email" placeholder={t('Email', 'الإيميل')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <select value={form.sujet} onChange={(e) => setForm({ ...form, sujet: e.target.value })} className="px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm bg-white">
              <option value="Question produit">{t('Question produit', 'سؤال على منتوج')}</option>
              <option value="Suivi de commande">{t('Suivi de commande', 'تتبع الطلبية')}</option>
              <option value="Service Après-Vente (SAV)">{t('Service Après-Vente (SAV)', 'خدمة ما بعد البيع')}</option>
              <option value="Réparation téléphone">{t('Réparation téléphone', 'إصلاح التيليفون')}</option>
            </select>
            <input placeholder={t('N° commande (si applicable)', 'رقم الطلبية (إلا كاين)')} value={form.numero_commande} onChange={(e) => setForm({ ...form, numero_commande: e.target.value })} className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <textarea required rows={4} placeholder={t('Votre message *', 'الرسالة ديالك *')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="sm:col-span-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm" />
            <button type="submit" className="sm:col-span-2 py-3.5 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer">
              {t('Envoyer mon message', 'صيفط الرسالة')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function OrderTrackingPage() {
  const { t, formatPrice } = useStore();
  const [searchParams] = useSearchParams();
  const [numero, setNumero] = useState(searchParams.get('numero') || '');
  const [tel, setTel] = useState(searchParams.get('tel') || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const lookup = async (e) => {
    if (e) e.preventDefault();
    if (!numero.trim()) return;
    setError('');
    const res = await fetch(`/api/commandes/suivi?numero=${encodeURIComponent(numero)}&telephone=${encodeURIComponent(tel)}`);
    const data = await res.json();
    if (!res.ok) {
      setResult(null);
      setError(data.error || t('Commande introuvable', 'ما لقيناش هاد الطلبية'));
    } else {
      setResult(data);
    }
  };

  useEffect(() => {
    if (searchParams.get('numero')) lookup();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7">
        <h1 className="font-display font-extrabold text-2xl text-[#0B132B] mb-2">{t('Suivi de Commande', 'تبع الطلبية ديالك')}</h1>
        <p className="text-sm text-[#64748B] mb-5">{t('Entrez votre numéro de commande (ex: CMD-20261206-XXXX) pour suivre l’expédition.', 'دخل رقم الطلبية ديالك باش تعرف فين وصلات.')}</p>
        <form onSubmit={lookup} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder={t('N° Commande (CMD-...)', 'رقم الطلبية (CMD-...)')} value={numero} onChange={(e) => setNumero(e.target.value)} className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm" />
          <input placeholder={t('Téléphone (optionnel)', 'التيليفون (اختياري)')} value={tel} onChange={(e) => setTel(e.target.value)} className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm" />
          <button type="submit" className="py-2.5 px-5 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
            <Search className="w-4 h-4" /> {t('Rechercher', 'قلب')}
          </button>
        </form>
        {error && <p className="mt-4 text-sm font-semibold text-[#E11D48]">{error}</p>}
      </div>

      {result && (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <div className="text-xs text-[#64748B]">{t('Commande', 'الطلبية')}</div>
              <div className="font-mono font-extrabold text-lg text-[#0B132B]">{result.commande.numero_commande}</div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-extrabold">
              {t('Statut :', 'الحالة :')} {result.commande.statut}
            </span>
          </div>
          <div className="text-sm text-[#475569]">
            {t('Client :', 'الزبون :')} <strong>{result.commande.client_nom}</strong> • {t('Ville :', 'المدينة :')} <strong>{result.commande.ville_nom}</strong>
          </div>
          <div className="space-y-2 text-sm">
            {result.lignes.map((l) => (
              <div key={l.id} className="flex justify-between">
                <span>{l.quantite}x {l.libelle}</span>
                <span className="font-bold">{formatPrice(l.sous_total)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#E2E8F0] flex justify-between font-extrabold text-[#1D4ED8]">
              <span>{t('Total TTC', 'المجموع')}</span>
              <span>{formatPrice(result.commande.total)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { wishlist, t } = useStore();
  return (
    <div className="bp-container py-6">
      <div className="flex items-center gap-2.5 mb-6">
        <Heart className="w-6 h-6 text-[#E11D48]" />
        <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">{t(`Ma Liste d’Envies (${wishlist.length})`, `المفضلة ديالي (${wishlist.length})`)}</h1>
      </div>
      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center text-sm text-[#64748B]">
          {t('Aucun produit enregistré en favori.', 'مازال ما زيدتي حتى منتوج للمفضلة.')}{' '}
          <Link to="/boutique" className="text-[#1D4ED8] font-bold underline">{t('Découvrir la boutique', 'شوف المتجر')}</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {wishlist.map((a) => <ProductCard key={a.id} article={a} />)}
        </div>
      )}
    </div>
  );
}

export function ComparePage() {
  const { compareList, toggleCompare, addToCart, lang, t, formatPrice } = useStore();
  return (
    <div className="bp-container py-6">
      <div className="flex items-center gap-2.5 mb-6">
        <GitCompareArrows className="w-6 h-6 text-[#0284C7]" />
        <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">{t(`Comparateur de Produits (${compareList.length}/4)`, `مقارنة المنتوجات (${compareList.length}/4)`)}</h1>
      </div>
      {compareList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center text-sm text-[#64748B]">
          {t('Ajoutez jusqu’à 4 produits depuis la boutique pour comparer leurs prix et caractéristiques.', 'زيد حتى لـ 4 منتوجات من المتجر باش تقارن بيناتهم.')}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead>
              <tr className="border-b border-[#E2E8F0]">
                <th className="p-4 text-[#64748B]">{t('Critère', 'المعيار')}</th>
                {compareList.map((a) => (
                  <th key={a.id} className="p-4 min-w-[200px]">
                    <div className="flex justify-between items-start gap-2">
                      <Link to={`/produit/${a.slug}`} className="font-bold text-[#0B132B] hover:text-[#1D4ED8]">{a.libelle}</Link>
                      <button onClick={() => toggleCompare(a)} className="text-slate-400 hover:text-[#E11D48] cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              <tr><td className="p-4 font-semibold">{t('Prix', 'التمن')}</td>{compareList.map((a) => <td key={a.id} className="p-4 font-extrabold text-[#1D4ED8]">{formatPrice(a.prix_vente)}</td>)}</tr>
              <tr><td className="p-4 font-semibold">{t('Catégorie', 'الصنف')}</td>{compareList.map((a) => <td key={a.id} className="p-4">{getCatLabel(a.famille_id, a.famille_libelle, lang)}</td>)}</tr>
              <tr><td className="p-4 font-semibold">{t('Marque', 'الماركة')}</td>{compareList.map((a) => <td key={a.id} className="p-4">{a.marque_nom}</td>)}</tr>
              <tr><td className="p-4 font-semibold">{t('Stock', 'الستوك')}</td>{compareList.map((a) => <td key={a.id} className="p-4">{a.stock_reel > 0 ? `${a.stock_reel} ${t('dispo', 'متوفر')}` : t('Rupture', 'سالا')}</td>)}</tr>
              <tr>
                <td className="p-4 font-semibold">{t('Action', 'الاختيار')}</td>
                {compareList.map((a) => (
                  <td key={a.id} className="p-4">
                    <button onClick={() => addToCart(a, 1)} className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer">
                      {t('Ajouter au panier', 'زيد للسلة')}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AccountPage() {
  const { t, formatPrice } = useStore();
  const [tel, setTel] = useState('');
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);

  const searchOrders = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/commandes/client?telephone=${encodeURIComponent(tel)}`);
    if (res.ok) {
      const d = await res.json();
      setOrders(d.commandes || []);
    }
    setSearched(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">{t('Mon Compte Client', 'حسابي الخاص')}</h1>
            <p className="text-xs text-[#64748B]">{t('Consultez vos commandes via votre numéro de téléphone', 'شوف الطلبيات ديالك بنمرة التيليفون')}</p>
          </div>
        </div>
        <Link to="/admin" className="px-4 py-2 rounded-xl bg-[#0B132B] text-white text-xs font-bold">
          {t('Accès Back-Office Admin →', 'دخول الإدارة ←')}
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7">
        <form onSubmit={searchOrders} className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            required
            placeholder={t('Votre numéro de téléphone (ex: 06...)', 'نمرة التيليفون ديالك (06...)')}
            value={tel}
            onChange={(e) => setTel(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm cursor-pointer">
            {t('Voir mes commandes', 'شوف الطلبيات ديالي')}
          </button>
        </form>

        {searched && orders.length === 0 && (
          <p className="text-sm text-[#64748B]">{t('Aucune commande trouvée pour ce numéro.', 'ما لقينا حتى طلبية بهاد النمرة.')}</p>
        )}
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/suivi-commande?numero=${o.numero_commande}`}
              className="flex items-center justify-between p-4 rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8]"
            >
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-[#1D4ED8]" />
                <div>
                  <div className="font-mono font-bold text-sm text-[#0B132B]">{o.numero_commande}</div>
                  <div className="text-xs text-[#64748B]">{o.date_creation} • {o.ville_nom}</div>
                </div>
              </div>
              <div className="text-end">
                <div className="font-extrabold text-[#1D4ED8]">{formatPrice(o.total)}</div>
                <div className="text-xs font-semibold text-[#10B981]">{o.statut}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
