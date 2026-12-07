import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, PhoneCall, Mail, Clock, ShieldCheck, Truck, Banknote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const { parametres, t } = useStore();

  return (
    <footer className="bg-[#0F172A] text-slate-300 mt-12 border-t border-white/10 pb-16 lg:pb-0">
      <div className="bp-container py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="mb-4">
            <BrandLogo dark />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {t(
              'Votre boutique en ligne pour les téléphones, chargeurs rapides, câbles, audio sans fil et accessoires high-tech au Maroc.',
              'المتجر ديالكم في المغرب لبيع التيليفونات، الشارجورات السريعين، الكابليات، ليزيكوتور وأكسسوارات الهواتف بأحسن تمن.'
            )}
          </p>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
              <span>{parametres.adresse_casa || 'Boulevard Zerktouni / Derb Ghallef, Casablanca'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
              <span>{parametres.adresse_rabat || 'Avenue Fal Ould Oumeir, Agdal, Rabat'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
              <span>{parametres.adresse_marrakech || 'Avenue Mohammed V, Guéliz, Marrakech'}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">
            {t('Aide & Informations', 'المساعدة والمعلومات')}
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/livraison-retours" className="hover:text-[#38BDF8] transition-colors">{t('Livraison et retours', 'التوصيل والاسترجاع')}</Link></li>
            <li><Link to="/suivi-commande" className="hover:text-[#38BDF8] transition-colors">{t('Suivi de commande', 'تبع الطلبية ديالك')}</Link></li>
            <li><Link to="/mon-compte" className="hover:text-[#38BDF8] transition-colors">{t('Mon compte', 'حسابي')}</Link></li>
            <li><Link to="/panier" className="hover:text-[#38BDF8] transition-colors">{t('Mon panier', 'السلة ديالي')}</Link></li>
            <li><Link to="/conditions-generales" className="hover:text-[#38BDF8] transition-colors">{t('Conditions générales', 'الشروط العامة')}</Link></li>
            <li><Link to="/contact" className="hover:text-[#38BDF8] transition-colors">{t('Nous contacter', 'تواصل معانا')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">
            {t('La boutique', 'المتجر')}
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/boutique" className="hover:text-[#38BDF8] transition-colors">{t('Tous les produits', 'جميع المنتوجات')}</Link></li>
            <li><Link to="/categories" className="hover:text-[#38BDF8] transition-colors">{t('Toutes les catégories', 'جميع الأصناف')}</Link></li>
            <li><Link to="/packs-offres" className="hover:text-[#38BDF8] transition-colors">{t('Packs & Offres', 'الباقات والعروض')}</Link></li>
            <li><Link to="/nos-marques" className="hover:text-[#38BDF8] transition-colors">{t('Nos marques', 'الماركات ديالنا')}</Link></li>
            <li><Link to="/services" className="hover:text-[#38BDF8] transition-colors">{t('Services BADRPHONE', 'خدمات BADRPHONE')}</Link></li>
            <li><Link to="/blog" className="hover:text-[#38BDF8] transition-colors">{t('Blog', 'المدونة')}</Link></li>
            <li><Link to="/b2b" className="hover:text-[#38BDF8] transition-colors">{t('B2B & Coopération', 'البيع بالجملة B2B')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">
            {t('Contact & SAV', 'التواصل وخدمة ما بعد البيع')}
          </h4>
          <div className="space-y-3 text-xs">
            <a
              href={`tel:${(parametres.telephone || '+212600112233').replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#38BDF8] transition-colors"
            >
              <PhoneCall className="w-5 h-5 text-[#38BDF8] shrink-0" />
              <div>
                <div className="text-[11px] text-slate-400">{t('Service Client & WhatsApp', 'خدمة الكليان والواتساب')}</div>
                <div className="font-bold text-sm text-white" dir="ltr">{parametres.telephone || '+212 6 00 11 22 33'}</div>
              </div>
            </a>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span>{t('Support', 'الدعم')}: {parametres.email_support || 'support@badrphone.ma'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span>B2B : {parametres.email_b2b || 'b2b@badrphone.ma'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>{t(parametres.horaires || 'Lun - Sam : 09h30 - 20h30', 'من الإثنين للسبت: 09:30 - 20:30')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#070C18]">
        <div className="bp-container py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            Copyright © {new Date().getFullYear()} <strong className="text-white">{parametres.boutique_nom || 'BADRPHONE'}</strong>. {t('Tous droits réservés.', 'جميع الحقوق محفوظة.')}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Banknote className="w-3.5 h-3.5 text-[#10B981]" /> {t('Paiement à la livraison', 'الخلاص عند الاستلام')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Truck className="w-3.5 h-3.5 text-[#38BDF8]" /> {t('Livraison Maroc 24h-72h', 'توصيل المغرب 24-72 ساعة')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6]" /> {t('Garantie SAV', 'ضمان الجودة')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
