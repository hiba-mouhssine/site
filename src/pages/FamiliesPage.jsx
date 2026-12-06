import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function FamiliesPage() {
  const { familles, univers } = useStore();
  const [selectedUnivers, setSelectedUnivers] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = familles.filter((f) => {
    const matchU = selectedUnivers === 'all' || f.groupe_univers === selectedUnivers;
    const matchQ = !search.trim() || f.libelle.toLowerCase().includes(search.toLowerCase());
    return matchU && matchQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bp-gradient-tech rounded-3xl p-7 sm:p-10 text-white mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#22D3EE] text-xs font-bold mb-3">
          <Layers className="w-3.5 h-3.5" /> Architecture par Familles &amp; Articles
        </span>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl">
          Toutes nos Familles de Produits ({familles.length})
        </h1>
        <p className="text-sm text-slate-200 mt-2 max-w-2xl">
          Retrouvez l’ensemble des familles issues de notre catalogue boutique : téléphones, batteries, chargeurs rapides, câbles, audio, gaming, supports et services.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedUnivers('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              selectedUnivers === 'all' ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
            }`}
          >
            Tous les univers ({familles.length})
          </button>
          {Object.entries(univers).map(([key, u]) => (
            <button
              key={key}
              onClick={() => setSelectedUnivers(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                selectedUnivers === key ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
              }`}
            >
              {u.titre}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher une famille..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((fam) => (
          <Link
            key={fam.id}
            to={`/famille/${fam.slug}`}
            className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8] hover:shadow-lg p-5 flex flex-col justify-between transition-all group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-[#64748B]">#{fam.code}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
                  {fam.nb_articles} articles
                </span>
              </div>
              <h2 className="font-display font-bold text-base text-[#0B132B] group-hover:text-[#1D4ED8]">
                {fam.libelle}
              </h2>
              <p className="text-xs text-[#64748B] mt-1">{univers[fam.groupe_univers]?.titre}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-bold">
              <span className="text-[#0F172A]">À partir de {fam.prix_min} DH</span>
              <span className="text-[#1D4ED8] inline-flex items-center gap-1">
                Ouvrir <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

