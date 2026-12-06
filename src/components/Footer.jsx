import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, PhoneCall, Mail, Clock, Smartphone, ShieldCheck, Truck, Banknote } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { parametres, familles } = useStore();
  const topFamilles = familles.slice(0, 6);

  return (
    <footer className="bg-[#0B132B] text-slate-300 mt-16 border-t border-white/10 pb-16 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Colonne 1 : Enseigne & Points de vente */}
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bp-gradient-accent flex items-center justify-center text-white">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-xl text-white">
              {parametres.boutique_nom || 'BADRPHONE'}
            </span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-4">
            Votre boutique spécialisée en téléphones, chargeurs rapides, câbles, audio sans fil et accessoires high-tech au Maroc.
          </p>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>{parametres.adresse_casa || 'Boulevard Zerktouni / Derb Ghallef, Casablanca'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>{parametres.adresse_rabat || 'Avenue Fal Ould Oumeir, Agdal, Rabat'}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>{parametres.adresse_marrakech || 'Avenue Mohammed V, Guéliz, Marrakech'}</span>
            </div>
          </div>
        </div>

        {/* Colonne 2 : Aide & Informations */}
        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">Aide &amp; Informations</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/livraison-retours" className="hover:text-[#22D3EE] transition-colors">Livraison et retours (7 jours)</Link></li>
            <li><Link to="/suivi-commande" className="hover:text-[#22D3EE] transition-colors">Suivi de commande</Link></li>
            <li><Link to="/mon-compte" className="hover:text-[#22D3EE] transition-colors">Mon compte</Link></li>
            <li><Link to="/panier" className="hover:text-[#22D3EE] transition-colors">Mon panier</Link></li>
            <li><Link to="/services" className="hover:text-[#22D3EE] transition-colors">Services &amp; Atelier Réparation</Link></li>
            <li><Link to="/conditions-generales" className="hover:text-[#22D3EE] transition-colors">Conditions générales de vente</Link></li>
            <li><Link to="/contact" className="hover:text-[#22D3EE] transition-colors">Nous contacter</Link></li>
          </ul>
        </div>

        {/* Colonne 3 : La Boutique & Familles */}
        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">La Boutique</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/boutique" className="hover:text-[#22D3EE] transition-colors">Tous les articles</Link></li>
            <li><Link to="/familles" className="hover:text-[#22D3EE] transition-colors">Toutes les familles</Link></li>
            <li><Link to="/packs-offres" className="hover:text-[#22D3EE] transition-colors">Packs &amp; Offres</Link></li>
            <li><Link to="/nos-marques" className="hover:text-[#22D3EE] transition-colors">Nos marques</Link></li>
            <li><Link to="/blog" className="hover:text-[#22D3EE] transition-colors">Blog &amp; Guides</Link></li>
            <li><Link to="/b2b" className="hover:text-[#22D3EE] transition-colors">B2B &amp; Coopération</Link></li>
            {topFamilles.slice(0, 2).map((f) => (
              <li key={f.id}>
                <Link to={`/famille/${f.slug}`} className="text-slate-400 hover:text-[#22D3EE] transition-colors">
                  {f.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Colonne 4 : Contact & Support SAV */}
        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">Contact &amp; Support SAV</h4>
          <div className="space-y-3 text-sm">
            <a
              href={`tel:${(parametres.telephone || '+212600112233').replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-[#131F42] border border-white/10 hover:border-[#06B6D4] transition-colors"
            >
              <PhoneCall className="w-5 h-5 text-[#22D3EE]" />
              <div>
                <div className="text-xs text-slate-400">Service Client &amp; WhatsApp</div>
                <div className="font-bold text-white">{parametres.telephone || '+212 6 00 11 22 33'}</div>
              </div>
            </a>
            <div className="flex items-center gap-2.5 text-xs">
              <Mail className="w-4 h-4 text-[#22D3EE]" />
              <span>SAV : {parametres.email_support || 'support@badrphone.ma'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs">
              <Mail className="w-4 h-4 text-[#22D3EE]" />
              <span>B2B : {parametres.email_b2b || 'b2b@badrphone.ma'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Clock className="w-4 h-4 text-[#10B981]" />
              <span>{parametres.horaires || 'Lun - Sam : 09h30 - 20h30'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bandeau bas de page */}
      <div className="border-t border-white/10 bg-[#070D1F]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            Copyright © {new Date().getFullYear()} <strong className="text-white">{parametres.boutique_nom || 'BADRPHONE'}</strong> — Tous droits réservés.
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white">
              <Banknote className="w-3.5 h-3.5 text-[#10B981]" /> Paiement à la livraison (Cash)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white">
              <Truck className="w-3.5 h-3.5 text-[#22D3EE]" /> Livraison Maroc 24h-72h
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6]" /> Garantie SAV
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

