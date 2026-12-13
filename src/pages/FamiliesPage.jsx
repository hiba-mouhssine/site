import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getUnivTitle } from '../i18n/darija';

export default function FamiliesPage() {
  const { familles, univers, lang, t, formatPrice } = useStore();
  const [selectedUnivers, setSelectedUnivers] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = familles.filter((c) => {
    const matchU = selectedUnivers === 'all' || c.groupe_univers === selectedUnivers;
    const lbl = getCatLabel(c, c.libelle, lang);
    const matchQ =
      !search.trim() ||
      lbl.toLowerCase().includes(search.toLowerCase()) ||
      c.libelle.toLowerCase().includes(search.toLowerCase());
    return matchU && matchQ;
  });

  return (
    <div className="bp-container py-8">
      <div className="bg-white rounded-2xl border border-[#EAECEF] p-6 sm:p-8 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A]">
            {t(`Toutes nos Catégories (${familles.length})`, `جميع الأصناف ديالنا (${familles.length})`)}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {t('Explorez l’ensemble de nos catégories de téléphones et accessoires.', 'تصفح جميع الأصناف ديال التيليفونات والأكسسوارات.')}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#94A3B8] absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Chercher une catégorie...', 'قلب على شي صنف...')}
            className="w-full ps-10 pe-4 py-2.5 rounded-full border border-[#E2E8F0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedUnivers('all')}
          className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
            selectedUnivers === 'all' ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#EAECEF] text-[#334155]'
          }`}
        >
          {t(`Toutes (${familles.length})`, `الكل (${familles.length})`)}
        </button>
        {Object.entries(univers).map(([key]) => (
          <button
            key={key}
            onClick={() => setSelectedUnivers(key)}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              selectedUnivers === key ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#EAECEF] text-[#334155]'
            }`}
          >
            {getUnivTitle(key, univers, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {filtered.map((cat) => {
          const imgSrc = cat.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp';
          const isWhiteV2 = imgSrc.includes('images-articles-v2') || imgSrc.includes('images-services');
          return (
            <Link
              key={cat.id}
              to={`/categorie/${cat.slug}`}
              className="bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/40 hover:shadow-md overflow-hidden flex flex-col justify-between transition-all group"
            >
              <div className={`w-full aspect-[4/3] overflow-hidden ${isWhiteV2 ? 'bg-white' : 'bg-[#ECEFF3]'}`}>
                <img
                  src={imgSrc}
                  alt={getCatLabel(cat, cat.libelle, lang)}
                  width={320}
                  height={240}
                  className={`w-full h-full object-center group-hover:scale-110 transition-transform duration-500 block ${
                    isWhiteV2 ? 'object-contain p-1' : 'object-cover scale-[1.06]'
                  }`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-display font-bold text-sm text-[#0F172A] group-hover:text-[#1D4ED8] line-clamp-2">
                    {getCatLabel(cat, cat.libelle, lang)}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">{cat.nb_articles} {t('produits', 'منتوج')}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-bold">
                  <span className="text-[#0F172A]">{t('Dès', 'ابتداءً من')} {formatPrice(cat.prix_min)}</span>
                  <span className="text-[#1D4ED8] inline-flex items-center gap-1">
                    {t('Voir', 'شوف')} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
