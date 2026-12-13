import React from 'react';
import { useStore } from '../context/StoreContext';

export default function BrandLogo({ dark = false, compact = false }) {
  const store = useStore();
  const isDarija = store?.isDarija;

  return (
    <div className={`flex items-center select-none ${compact ? 'gap-2' : 'gap-2.5'}`}>
      <img
        src="/logo-badrphone.webp"
        alt="BADRPHONE L'm3aLm"
        width={compact ? 32 : 40}
        height={compact ? 32 : 40}
        decoding="async"
        className={`${compact ? 'w-8 h-8' : 'w-10 h-10'} rounded-full bg-white object-cover ring-1 ${
          dark ? 'ring-white/25' : 'ring-slate-200'
        } shadow-2xs shrink-0`}
      />
      <div className="leading-none">
        <div className={`font-display font-extrabold tracking-tight ${compact ? 'text-[16px]' : 'text-xl'}`}>
          <span className={dark ? 'text-white' : 'text-[#0F172A]'}>BADR</span>
          <span className={dark ? 'text-[#22D3EE]' : 'text-[#1D4ED8]'}>PHONE</span>
        </div>
        {!compact && (
          <div className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${dark ? 'text-slate-400' : 'text-[#64748B]'}`}>
            {isDarija ? 'أكادير • 10:00–23:00' : "L'm3aLm • 10h00–23h00"}
          </div>
        )}
      </div>
    </div>
  );
}
