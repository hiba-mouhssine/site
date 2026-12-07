import React from 'react';
import { useStore } from '../context/StoreContext';

export default function BrandLogo({ dark = false, compact = false }) {
  const store = useStore();
  const isDarija = store?.isDarija;

  return (
    <div className={`flex items-center select-none ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
      <svg viewBox="0 0 40 40" className={`${compact ? 'w-7 h-7' : 'w-9 h-9'} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="bpLogoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#bpLogoGrad)" />
        <rect x="12" y="7" width="16" height="26" rx="3.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M21 14L16.5 21H20L19 26L23.5 19H20L21 14Z" fill="#FFFFFF" />
      </svg>
      <div className="leading-none">
        <div className={`font-display font-extrabold tracking-tight ${compact ? 'text-[16px]' : 'text-xl'}`}>
          <span className={dark ? 'text-white' : 'text-[#0F172A]'}>BADR</span>
          <span className={dark ? 'text-[#22D3EE]' : 'text-[#1D4ED8]'}>PHONE</span>
        </div>
        {!compact && (
          <div className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${dark ? 'text-slate-400' : 'text-[#64748B]'}`}>
            {isDarija ? 'تيليفونات وأكسسوارات' : 'Téléphones & Accessoires'}
          </div>
        )}
      </div>
    </div>
  );
}
