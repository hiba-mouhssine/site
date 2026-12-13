import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, PhoneCall, Clock, ShieldCheck, Truck, Banknote, Instagram, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const { parametres, t } = useStore();
  const phoneDisplay = parametres.telephone || '+212 6 63 27 78 87';
  const phoneHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const igUrl = parametres.instagram || 'https://www.instagram.com/badrphonne';
  const igHandle = parametres.instagram_handle || '@badrphonne';

  return (
    <footer className="bg-[#0F172A] text-slate-300 mt-12 border-t border-white/10 pb-16 lg:pb-0">
      <div className="bp-container py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="mb-4">
            <BrandLogo dark />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {t(
              "BADRPHONE (L'm3aLm) — Boutique téléphones, accessoires high-tech et atelier de réparation à Agadir. Ouvert du lundi au dimanche de 10h00 à 23h00.",
              'متجر BADRPHONE (المعلم) — الحي المحمدي، أكادير. بيع التيليفونات، الأكسسوارات وإصلاح الهواتف من الإثنين للأحد من 10:00 حتى 23:00.'
            )}
          </p>
          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
              <span>{parametres.adresse_agadir || 'Hay El Mohamadi, Agadir, Maroc'}</span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <span>{t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}</span>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={igUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white font-bold text-xs shadow-sm hover:opacity-95 transition-opacity"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span dir="ltr">{igHandle}</span>
              </a>
              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 text-[#4ADE80] hover:bg-[#25D366] hover:text-white font-bold text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>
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
            <li><Link to="/notre-location" className="hover:text-[#38BDF8] transition-colors">{t('Notre Location', 'الموقع ديالنا')}</Link></li>
            {parametres.activer_b2b === '1' && (
              <li><Link to="/b2b" className="hover:text-[#38BDF8] transition-colors">{t('B2B & Coopération', 'البيع بالجملة B2B')}</Link></li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">
            {t('Contact & SAV', 'التواصل وخدمة ما بعد البيع')}
          </h4>
          <div className="space-y-3 text-xs">
            <a
              href={phoneHref}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#38BDF8] transition-colors"
            >
              <PhoneCall className="w-5 h-5 text-[#38BDF8] shrink-0" />
              <div>
                <div className="text-[11px] text-slate-400">{t('Service Client & WhatsApp', 'خدمة الكليان والواتساب')}</div>
                <div className="font-bold text-sm text-white" dir="ltr">{phoneDisplay}</div>
              </div>
            </a>
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>{t(parametres.horaires || 'Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}</span>
            </div>
            <Link
              to="/notre-location"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8] hover:underline pt-1"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Voir notre location & carte →', 'شوف الموقع ديالنا فالخريطة ←')}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#070C18]">
        <div className="bp-container py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            Copyright © {new Date().getFullYear()} <strong className="text-white">{parametres.boutique_nom || 'BADRPHONE'}</strong> — Hay El Mohamadi, Agadir. {t('Tous droits réservés.', 'جميع الحقوق محفوظة.')}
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
