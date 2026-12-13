import React from 'react';

const FEATURED_ORDER = [
  'apple-ios',
  'samsung',
  'xiaomi',
  'huawei',
  'jbl',
  'nokia',
  'sony',
  'ugreen',
  'dinex',
  'jawda',
  'iboga',
  'konfulon',
  'tenda',
  'borofone',
  'verbatim',
];

export function sortBrandsForShowcase(marques = []) {
  const rank = new Map(FEATURED_ORDER.map((slug, idx) => [slug, idx]));
  return [...marques].sort((a, b) => {
    if (a.slug === 'multi-marques') return 1;
    if (b.slug === 'multi-marques') return -1;
    const ra = rank.has(a.slug) ? rank.get(a.slug) : 999;
    const rb = rank.has(b.slug) ? rank.get(b.slug) : 999;
    if (ra !== rb) return ra - rb;
    return Number(b.nb_articles || 0) - Number(a.nb_articles || 0);
  });
}

function renderBrandSvg(slug, name) {
  switch (slug) {
    case 'apple-ios':
      return (
        <svg viewBox="0 0 64 64" className="w-8 h-8" aria-label="Apple">
          <path
            fill="#111827"
            d="M41.7 33.4c-.1-6.2 5.1-9.2 5.3-9.3-2.9-4.2-7.4-4.8-9-4.9-3.8-.4-7.5 2.3-9.4 2.3-2 0-5-2.2-8.2-2.2-4.2.1-8.1 2.4-10.2 6.2-4.4 7.6-1.1 18.8 3.1 25 2.1 3 4.6 6.4 7.8 6.3 3.1-.1 4.3-2 8.1-2s4.9 2 8.2 1.9c3.4-.1 5.5-3.1 7.6-6.1 2.4-3.5 3.4-6.9 3.4-7.1-.1 0-6.6-2.5-6.7-10.1zM35.5 15.2c1.7-2.1 2.9-5 2.6-7.9-2.5.1-5.6 1.7-7.4 3.8-1.6 1.8-3 4.8-2.6 7.6 2.8.2 5.7-1.4 7.4-3.5z"
          />
        </svg>
      );

    case 'samsung':
      return (
        <svg viewBox="0 0 120 44" className="w-20 h-9" aria-label="Samsung">
          <ellipse cx="60" cy="22" rx="54" ry="16" transform="rotate(-7 60 22)" fill="#1428A0" />
          <text
            x="60"
            y="26.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="14"
            letterSpacing="1.1"
          >
            SAMSUNG
          </text>
        </svg>
      );

    case 'xiaomi':
      return (
        <svg viewBox="0 0 64 64" className="w-8 h-8" aria-label="Xiaomi">
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#FF6900" />
          <path
            fill="#FFFFFF"
            d="M19 42V22h14.5c4.1 0 6.5 2.3 6.5 6.4V42h-5.2V29.2c0-1.6-.8-2.4-2.5-2.4H24.2V42H19zm9.5-10.2h4.7V42h-4.7V31.8zM42.8 22H48v20h-5.2V22z"
          />
        </svg>
      );

    case 'huawei':
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9" aria-label="Huawei">
          <g fill="#CF0A2C" transform="translate(32 42)">
            <path d="M0 0 C-4 -12 -11 -26 -4 -31 C1 -34 4 -24 0 0 Z" transform="rotate(-56)" />
            <path d="M0 0 C-4 -13 -10 -28 -3 -33 C2 -35 4 -24 0 0 Z" transform="rotate(-38)" />
            <path d="M0 0 C-4 -14 -8 -30 -2 -34 C3 -35 4 -25 0 0 Z" transform="rotate(-19)" />
            <path d="M0 0 C-3 -14 -4 -32 0 -35 C4 -32 3 -14 0 0 Z" />
            <path d="M0 0 C-4 -25 -3 -35 2 -34 C8 -30 4 -14 0 0 Z" transform="rotate(19)" />
            <path d="M0 0 C-4 -24 -2 -35 3 -33 C10 -28 4 -13 0 0 Z" transform="rotate(38)" />
            <path d="M0 0 C-4 -24 -1 -34 4 -31 C11 -26 4 -12 0 0 Z" transform="rotate(56)" />
          </g>
          <text
            x="32"
            y="56"
            textAnchor="middle"
            fill="#CF0A2C"
            fontFamily="Arial, sans-serif"
            fontWeight="900"
            fontSize="9.5"
            letterSpacing="1.2"
          >
            HUAWEI
          </text>
        </svg>
      );

    case 'nokia':
      return (
        <svg viewBox="0 0 110 38" className="w-20 h-8" aria-label="Nokia">
          <text
            x="55"
            y="25"
            textAnchor="middle"
            fill="#005AFF"
            fontFamily="Arial Black, Arial, sans-serif"
            fontWeight="900"
            fontSize="20"
            letterSpacing="2.2"
          >
            NOKIA
          </text>
        </svg>
      );

    case 'jbl':
      return (
        <svg viewBox="0 0 64 64" className="w-8 h-8" aria-label="JBL">
          <rect x="8" y="8" width="48" height="48" rx="10" fill="#FF3300" />
          <text
            x="32"
            y="41"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial Black, Arial, sans-serif"
            fontWeight="900"
            fontSize="21"
            letterSpacing="-0.5"
          >
            JBL
          </text>
          <circle cx="50" cy="18" r="2.6" fill="#FFFFFF" />
        </svg>
      );

    case 'sony':
      return (
        <svg viewBox="0 0 110 38" className="w-20 h-8" aria-label="Sony">
          <text
            x="55"
            y="25"
            textAnchor="middle"
            fill="#0F172A"
            fontFamily="Georgia, Times New Roman, serif"
            fontWeight="700"
            fontSize="22"
            letterSpacing="2.4"
          >
            SONY
          </text>
        </svg>
      );

    case 'ugreen':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="UGREEN">
          <rect x="4" y="8" width="22" height="24" rx="6" fill="#00A859" />
          <path d="M10 14v9a5 5 0 0 0 10 0v-9" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <text
            x="73"
            y="26"
            textAnchor="middle"
            fill="#00A859"
            fontFamily="Arial, sans-serif"
            fontWeight="900"
            fontSize="15.5"
            letterSpacing="0.8"
          >
            UGREEN
          </text>
        </svg>
      );

    case 'tenda':
      return (
        <svg viewBox="0 0 112 40" className="w-20 h-8" aria-label="Tenda">
          <path d="M12 18a11 11 0 0 1 16 0" fill="none" stroke="#FF6A00" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M16 23a6 6 0 0 1 8 0" fill="none" stroke="#FF6A00" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="28" r="2.2" fill="#FF6A00" />
          <text
            x="69"
            y="26"
            textAnchor="middle"
            fill="#FF6A00"
            fontFamily="Arial, sans-serif"
            fontWeight="900"
            fontSize="18"
          >
            Tenda
          </text>
        </svg>
      );

    case 'verbatim':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Verbatim">
          <polygon points="8,11 15,11 20,25 25,11 32,11 23,31 17,31" fill="#D9232E" />
          <text
            x="75"
            y="25"
            textAnchor="middle"
            fill="#1E293B"
            fontFamily="Arial, sans-serif"
            fontWeight="800"
            fontSize="14.5"
          >
            Verbatim
          </text>
        </svg>
      );

    case 'borofone':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Borofone">
          <rect x="4" y="8" width="24" height="24" rx="7" fill="#0072CE" />
          <text x="16" y="25" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="15">
            B
          </text>
          <text x="74" y="25" textAnchor="middle" fill="#0072CE" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="13">
            BOROFONE
          </text>
        </svg>
      );

    case 'konfulon':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Konfulon">
          <circle cx="16" cy="20" r="11" fill="#0F172A" />
          <path d="M12 13v14m0-7l7-6m-7 6l7 7" stroke="#E11D48" strokeWidth="2.6" strokeLinecap="round" />
          <text x="74" y="25" textAnchor="middle" fill="#0F172A" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="13.5">
            KONFULON
          </text>
        </svg>
      );

    case 'foneng':
      return (
        <svg viewBox="0 0 116 40" className="w-20 h-8" aria-label="Foneng">
          <rect x="5" y="9" width="22" height="22" rx="6" fill="#0284C7" />
          <path d="M12 26V14h10m-10 6h7" stroke="#FFFFFF" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <text x="72" y="25.5" textAnchor="middle" fill="#0284C7" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14.5">
            FONENG
          </text>
        </svg>
      );

    case 'kemei':
      return (
        <svg viewBox="0 0 110 40" className="w-20 h-8" aria-label="Kemei">
          <rect x="6" y="8" width="24" height="24" rx="12" fill="#B45309" />
          <text x="18" y="24" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11">
            KM
          </text>
          <text x="70" y="25.5" textAnchor="middle" fill="#78350F" fontFamily="Georgia, serif" fontWeight="700" fontSize="16.5">
            Kemei
          </text>
        </svg>
      );

    case 'gamenote':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Gamenote">
          <rect x="4" y="8" width="24" height="24" rx="6" fill="#7C3AED" />
          <path d="M10 22h12m-9-4v8m6-4h.1" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
          <text x="74" y="25" textAnchor="middle" fill="#4C1D95" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="13">
            GAMENOTE
          </text>
        </svg>
      );

    case 'scorpion':
      return (
        <svg viewBox="0 0 116 40" className="w-20 h-8" aria-label="Scorpion">
          <polygon points="16,7 27,13 24,28 16,33 8,28 5,13" fill="#DC2626" />
          <path d="M13 24c0-5 7-5 7-10a3 3 0 0 0-6 0" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <text x="72" y="25" textAnchor="middle" fill="#B91C1C" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="12.5">
            SCORPION
          </text>
        </svg>
      );

    case 'ziyoulang':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Ziyoulang">
          <rect x="4" y="8" width="24" height="24" rx="6" fill="#4F46E5" />
          <path d="M10 14h12l-12 12h12" stroke="#22D3EE" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="74" y="25" textAnchor="middle" fill="#312E81" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="12">
            ZIYOULANG
          </text>
        </svg>
      );

    case 'deepbass':
      return (
        <svg viewBox="0 0 118 40" className="w-20 h-8" aria-label="DeepBass">
          <rect x="4" y="8" width="24" height="24" rx="12" fill="#0F172A" />
          <path d="M11 24v-8m5 10V14m5 8v-4" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <text x="73" y="25" textAnchor="middle" fill="#0284C7" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="13.5">
            DeepBass
          </text>
        </svg>
      );

    case 'dinex':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Dinex">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#DC2626" />
          <path d="M18 12l-5 9h5l-2 7 7-10h-5z" fill="#FFFFFF" />
          <text x="68" y="25.5" textAnchor="middle" fill="#0F172A" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="16">
            DINEX
          </text>
        </svg>
      );

    case 'jawda':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Jawda">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#059669" />
          <path d="M17 12l2 4.5 5 .5-3.8 3.3 1.2 4.9-4.4-2.6-4.4 2.6 1.2-4.9-3.8-3.3 5-.5z" fill="#FDE047" />
          <text x="69" y="25.5" textAnchor="middle" fill="#065F46" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="15">
            JAWDA
          </text>
        </svg>
      );

    case 'iboga':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Iboga">
          <rect x="5" y="8" width="24" height="24" rx="8" fill="#2563EB" />
          <text x="17" y="25" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="14">
            ib
          </text>
          <text x="69" y="25.5" textAnchor="middle" fill="#1E3A8A" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="16">
            IBOGA
          </text>
        </svg>
      );

    case 'fjstar':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="FJStar">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#D97706" />
          <path d="M17 12l1.9 4.2 4.6.5-3.4 3.1 1 4.5-4.1-2.3-4.1 2.3 1-4.5-3.4-3.1 4.6-.5z" fill="#FFFFFF" />
          <text x="69" y="25.5" textAnchor="middle" fill="#92400E" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="15">
            FJStar
          </text>
        </svg>
      );

    case 'wiqmar':
      return (
        <svg viewBox="0 0 112 40" className="w-20 h-8" aria-label="Wiqmar">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#1D4ED8" />
          <path d="M10 15l3.5 11 3.5-8 3.5 8 3.5-11" stroke="#38BDF8" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="71" y="25.5" textAnchor="middle" fill="#1E3A8A" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14.5">
            WIQMAR
          </text>
        </svg>
      );

    case 'royal':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Royal">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#CA8A04" />
          <path d="M10 24l2-8 5 4 5-4 2 8z" fill="#FEF08A" />
          <text x="69" y="25.5" textAnchor="middle" fill="#854D0E" fontFamily="Georgia, serif" fontWeight="700" fontSize="17">
            ROYAL
          </text>
        </svg>
      );

    case 'plustar':
      return (
        <svg viewBox="0 0 112 40" className="w-20 h-8" aria-label="Plustar">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#EA580C" />
          <path d="M17 13v14m-7-7h14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <text x="71" y="25.5" textAnchor="middle" fill="#C2410C" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14.5">
            Plustar
          </text>
        </svg>
      );

    case 'azami':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Azami">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#0891B2" />
          <text x="17" y="24.5" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="12">
            AZ
          </text>
          <text x="69" y="25.5" textAnchor="middle" fill="#0E7490" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="15.5">
            AZAMI
          </text>
        </svg>
      );

    case 'cellxio':
      return (
        <svg viewBox="0 0 112 40" className="w-20 h-8" aria-label="Cellxio">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#6D28D9" />
          <text x="17" y="24.5" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="12">
            CX
          </text>
          <text x="71" y="25.5" textAnchor="middle" fill="#5B21B6" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14.5">
            CELLXIO
          </text>
        </svg>
      );

    case 'okapi':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Okapi">
          <rect x="5" y="8" width="24" height="24" rx="12" fill="#0D9488" />
          <circle cx="17" cy="20" r="5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <text x="69" y="25.5" textAnchor="middle" fill="#0F766E" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="15.5">
            OKAPI
          </text>
        </svg>
      );

    case 'golden-trust':
      return (
        <svg viewBox="0 0 120 40" className="w-20 h-8" aria-label="Golden Trust">
          <path d="M16 7l10 4v8c0 6-4.2 11-10 13-5.8-2-10-7-10-13v-8z" fill="#B45309" />
          <text x="16" y="23" textAnchor="middle" fill="#FEF08A" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="9.5">
            GT
          </text>
          <text x="74" y="25" textAnchor="middle" fill="#92400E" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11.5">
            GOLDEN TRUST
          </text>
        </svg>
      );

    case 'ovvo':
      return (
        <svg viewBox="0 0 108 40" className="w-20 h-8" aria-label="Ovvo">
          <rect x="5" y="8" width="24" height="24" rx="7" fill="#0F172A" />
          <circle cx="17" cy="20" r="6" fill="none" stroke="#06B6D4" strokeWidth="3" />
          <text x="69" y="25.5" textAnchor="middle" fill="#0F172A" fontFamily="Arial Black, sans-serif" fontWeight="900" fontSize="16">
            OVVO
          </text>
        </svg>
      );

    case 'multi-marques':
      return (
        <svg viewBox="0 0 64 64" className="w-8 h-8" aria-label="Multi-Marques">
          <rect x="10" y="10" width="20" height="20" rx="5" fill="#1D4ED8" />
          <rect x="34" y="10" width="20" height="20" rx="5" fill="#06B6D4" />
          <rect x="10" y="34" width="20" height="20" rx="5" fill="#0F172A" />
          <rect x="34" y="34" width="20" height="20" rx="5" fill="#3B82F6" />
        </svg>
      );

    default: {
      const initials = String(name || slug || 'BP')
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 2)
        .toUpperCase();
      return (
        <svg viewBox="0 0 64 64" className="w-8 h-8" aria-label={name || 'Marque'}>
          <rect x="8" y="8" width="48" height="48" rx="14" fill="#1D4ED8" />
          <text
            x="32"
            y="39"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial Black, sans-serif"
            fontWeight="900"
            fontSize="20"
          >
            {initials || 'BP'}
          </text>
        </svg>
      );
    }
  }
}

export default function BrandMark({ slug, name, size = 'md' }) {
  const boxCls =
    size === 'lg'
      ? 'h-14 px-3 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]'
      : size === 'sm'
      ? 'h-10 px-2 rounded-lg bg-[#F8FAFC]'
      : 'h-11 px-2.5 rounded-xl bg-white border border-[#EEF2F6]';

  return (
    <div className={`w-full flex items-center justify-center overflow-hidden ${boxCls}`}>
      {renderBrandSvg(slug, name)}
    </div>
  );
}

