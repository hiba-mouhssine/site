import React, { useState } from 'react';

const UNIVERS_STYLES = {
  'telephones-batteries': { bg: 'from-[#EFF6FF] to-[#DBEAFE]', accent: '#1D4ED8', glow: '#3B82F6' },
  'chargeurs-energie': { bg: 'from-[#ECFEFF] to-[#CFFAFE]', accent: '#0284C7', glow: '#06B6D4' },
  'cables-adaptateurs-stockage': { bg: 'from-[#F0F9FF] to-[#E0F2FE]', accent: '#0369A1', glow: '#38BDF8' },
  'audio-kits-son': { bg: 'from-[#EEF2FF] to-[#E0E7FF]', accent: '#4338CA', glow: '#6366F1' },
  'smartwatch-connectes': { bg: 'from-[#F0FDFA] to-[#CCFBF1]', accent: '#0F766E', glow: '#14B8A6' },
  'gaming-informatique': { bg: 'from-[#0F172A] to-[#1E293B]', accent: '#06B6D4', glow: '#22D3EE', dark: true },
  'supports-createurs-auto': { bg: 'from-[#F8FAFC] to-[#E2E8F0]', accent: '#1E40AF', glow: '#3B82F6' },
  'tv-reseau-equipement': { bg: 'from-[#F1F5F9] to-[#E2E8F0]', accent: '#0F172A', glow: '#0284C7' },
};

function getVisualType(familleId, libelle = '') {
  const id = Number(familleId);
  const up = libelle.toUpperCase();
  if (id === 94) return 'phone';
  if (id === 104) return 'battery';
  if (id === 69) return 'powerbank';
  if ([63, 64, 65, 66, 67, 68, 70, 96].includes(id)) {
    if (up.includes('CABLE') || up.includes('CABL')) return 'cable';
    if (id === 70) return 'carcharger';
    return 'charger';
  }
  if ([58, 95].includes(id)) return 'cable';
  if ([92, 99].includes(id)) return 'adapter';
  if (id === 98) return 'storage';
  if ([59, 60, 61, 62].includes(id)) return 'earbuds';
  if ([76, 77].includes(id)) return 'headset';
  if ([81, 86].includes(id)) return 'speaker';
  if (id === 91) return 'watch';
  if ([72, 71].includes(id)) return 'mouse';
  if ([73, 74, 75].includes(id)) return 'keyboard';
  if (id === 78) return 'gamepad';
  if ([83, 84, 100].includes(id)) return 'ringlight';
  if ([79, 80, 82].includes(id)) return 'mount';
  if ([87, 89, 97, 85, 102].includes(id)) return 'tvbox';
  if (id === 105) return 'repair';
  return 'gadget';
}

function renderIllustration(type, accent, dark) {
  const strokeMain = dark ? '#E2E8F0' : '#0B132B';
  const fillBody = dark ? '#1E293B' : '#FFFFFF';

  switch (type) {
    case 'phone':
      return (
        <g>
          <rect x="64" y="20" width="72" height="132" rx="14" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <rect x="70" y="28" width="60" height="114" rx="9" fill="url(#screenGrad)" />
          <rect x="88" y="32" width="24" height="4" rx="2" fill="#0B132B" />
          <circle cx="84" cy="48" r="6" fill="#38BDF8" opacity="0.85" />
          <circle cx="100" cy="48" r="6" fill="#10B981" opacity="0.85" />
          <circle cx="116" cy="48" r="6" fill="#E11D48" opacity="0.85" />
          <rect x="78" y="66" width="44" height="24" rx="5" fill="#FFFFFF" opacity="0.22" />
          <rect x="78" y="96" width="44" height="8" rx="3" fill="#FFFFFF" opacity="0.3" />
        </g>
      );
    case 'battery':
      return (
        <g>
          <rect x="62" y="34" width="76" height="106" rx="10" fill="#0F172A" stroke={accent} strokeWidth="3" />
          <rect x="84" y="24" width="32" height="10" rx="3" fill={accent} />
          <rect x="72" y="48" width="56" height="80" rx="6" fill="#1E293B" />
          <path d="M104 62 L89 88 H101 L96 114 L114 84 H102 Z" fill="#06B6D4" />
        </g>
      );
    case 'powerbank':
      return (
        <g>
          <rect x="56" y="26" width="88" height="122" rx="14" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <rect x="68" y="40" width="64" height="36" rx="6" fill="#131F42" stroke="#06B6D4" strokeWidth="1.5" />
          <text x="100" y="64" textAnchor="middle" fill="#22D3EE" fontSize="16" fontWeight="800" fontFamily="sans-serif">100%</text>
          <path d="M103 90 L93 108 H101 L97 124 L111 104 H102 Z" fill="#10B981" />
          <rect x="74" y="20" width="14" height="6" rx="2" fill="#94A3B8" />
          <rect x="112" y="20" width="14" height="6" rx="2" fill="#94A3B8" />
        </g>
      );
    case 'charger':
    case 'carcharger':
      return (
        <g>
          <rect x="64" y="44" width="72" height="84" rx="14" fill={fillBody} stroke={strokeMain} strokeWidth="3" />
          <rect x="82" y="24" width="10" height="20" rx="4" fill="#94A3B8" />
          <rect x="108" y="24" width="10" height="20" rx="4" fill="#94A3B8" />
          <rect x="84" y="102" width="32" height="10" rx="3" fill={accent} />
          <path d="M104 56 L92 75 H101 L97 92 L110 71 H102 Z" fill={accent} />
        </g>
      );
    case 'cable':
      return (
        <g>
          <path d="M62 128 C62 60, 138 112, 138 44" fill="none" stroke={accent} strokeWidth="9" strokeLinecap="round" />
          <path d="M62 128 C62 60, 138 112, 138 44" fill="none" stroke="#0B132B" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
          <rect x="52" y="122" width="20" height="26" rx="4" fill="#0B132B" />
          <rect x="56" y="148" width="12" height="8" rx="1" fill="#94A3B8" />
          <rect x="128" y="24" width="20" height="24" rx="4" fill="#0B132B" />
          <rect x="132" y="16" width="12" height="8" rx="2" fill="#06B6D4" />
        </g>
      );
    case 'earbuds':
      return (
        <g>
          <rect x="56" y="46" width="88" height="86" rx="26" fill={fillBody} stroke={strokeMain} strokeWidth="3" />
          <line x1="56" y1="84" x2="144" y2="84" stroke={accent} strokeWidth="2.5" />
          <circle cx="82" cy="68" r="11" fill="#0B132B" />
          <circle cx="118" cy="68" r="11" fill="#0B132B" />
          <circle cx="100" cy="108" r="4" fill="#10B981" />
        </g>
      );
    case 'headset':
      return (
        <g>
          <path d="M52 96 C52 46, 148 46, 148 96" fill="none" stroke={strokeMain} strokeWidth="9" strokeLinecap="round" />
          <rect x="40" y="88" width="24" height="44" rx="10" fill={accent} stroke="#0B132B" strokeWidth="2.5" />
          <rect x="136" y="88" width="24" height="44" rx="10" fill={accent} stroke="#0B132B" strokeWidth="2.5" />
          <circle cx="52" cy="110" r="6" fill="#06B6D4" />
          <circle cx="148" cy="110" r="6" fill="#06B6D4" />
        </g>
      );
    case 'speaker':
      return (
        <g>
          <rect x="58" y="28" width="84" height="118" rx="18" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <circle cx="100" cy="68" r="22" fill="#131F42" stroke="#06B6D4" strokeWidth="3" />
          <circle cx="100" cy="68" r="8" fill="#06B6D4" />
          <circle cx="100" cy="116" r="16" fill="#131F42" stroke={accent} strokeWidth="2.5" />
          <circle cx="100" cy="116" r="6" fill={accent} />
        </g>
      );
    case 'watch':
      return (
        <g>
          <rect x="82" y="18" width="36" height="28" rx="6" fill="#1E293B" />
          <rect x="82" y="128" width="36" height="28" rx="6" fill="#1E293B" />
          <rect x="64" y="42" width="72" height="90" rx="20" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <rect x="72" y="50" width="56" height="74" rx="14" fill="url(#screenGrad)" />
          <text x="100" y="86" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="sans-serif">12:45</text>
          <text x="100" y="106" textAnchor="middle" fill="#22D3EE" fontSize="10" fontWeight="700" fontFamily="sans-serif">AMOLED</text>
          <rect x="136" y="72" width="6" height="18" rx="2" fill={accent} />
        </g>
      );
    case 'keyboard':
    case 'gamepad':
      return (
        <g>
          <rect x="34" y="54" width="132" height="66" rx="12" fill="#0F172A" stroke="#06B6D4" strokeWidth="3" />
          <rect x="46" y="66" width="18" height="12" rx="3" fill="#1D4ED8" />
          <rect x="68" y="66" width="18" height="12" rx="3" fill="#06B6D4" />
          <rect x="90" y="66" width="18" height="12" rx="3" fill="#8B5CF6" />
          <rect x="112" y="66" width="18" height="12" rx="3" fill="#10B981" />
          <rect x="134" y="66" width="20" height="12" rx="3" fill="#E11D48" />
          <rect x="52" y="88" width="96" height="14" rx="4" fill="#334155" />
        </g>
      );
    case 'mouse':
      return (
        <g>
          <rect x="70" y="28" width="60" height="114" rx="30" fill="#0F172A" stroke="#06B6D4" strokeWidth="3" />
          <line x1="100" y1="28" x2="100" y2="74" stroke="#334155" strokeWidth="2" />
          <rect x="95" y="44" width="10" height="20" rx="5" fill="#06B6D4" />
          <path d="M74 108 Q100 124 126 108" fill="none" stroke="#1D4ED8" strokeWidth="3" />
        </g>
      );
    case 'ringlight':
      return (
        <g>
          <circle cx="100" cy="68" r="40" fill="none" stroke="#06B6D4" strokeWidth="10" />
          <circle cx="100" cy="68" r="35" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="100" y1="112" x2="100" y2="152" stroke={strokeMain} strokeWidth="5" strokeLinecap="round" />
          <line x1="100" y1="128" x2="72" y2="154" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
          <line x1="100" y1="128" x2="128" y2="154" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'tvbox':
      return (
        <g>
          <rect x="44" y="70" width="112" height="52" rx="10" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <line x1="64" y1="70" x2="54" y2="30" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
          <line x1="136" y1="70" x2="146" y2="30" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
          <circle cx="72" cy="96" r="5" fill="#10B981" />
          <circle cx="92" cy="96" r="5" fill="#06B6D4" />
          <rect x="112" y="92" width="28" height="8" rx="4" fill={accent} />
        </g>
      );
    case 'storage':
      return (
        <g>
          <rect x="70" y="34" width="60" height="92" rx="8" fill="#0B132B" stroke={accent} strokeWidth="3" />
          <rect x="80" y="18" width="40" height="18" rx="2" fill="#94A3B8" />
          <rect x="82" y="52" width="36" height="44" rx="4" fill="#1D4ED8" />
          <text x="100" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="sans-serif">USB</text>
        </g>
      );
    default:
      return (
        <g>
          <rect x="56" y="36" width="88" height="100" rx="18" fill={fillBody} stroke={accent} strokeWidth="3" />
          <circle cx="100" cy="86" r="24" fill={accent} opacity="0.16" />
          <circle cx="100" cy="86" r="12" fill={accent} />
        </g>
      );
  }
}

export default function ProductVisual({ article, className = 'h-48', showBadges = true }) {
  const [imgError, setImgError] = useState(false);

  if (article?.image_url && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-white flex items-center justify-center ${className}`}>
        <img
          src={article.image_url}
          alt={article.libelle}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
    );
  }

  const univ = UNIVERS_STYLES[article?.famille_univers] || UNIVERS_STYLES['chargeurs-energie'];
  const visualType = getVisualType(article?.famille_id, article?.libelle);
  const specBadge =
    article?.specs?.puissance ||
    article?.specs?.capacite ||
    article?.specs?.stockage ||
    article?.specs?.connectique ||
    null;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${univ.bg} flex items-center justify-center select-none ${className}`}
    >
      <svg viewBox="0 0 200 172" className="w-4/5 h-4/5 drop-shadow-sm transition-transform duration-300 group-hover:scale-105">
        <defs>
          <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="86" r="64" fill={univ.glow} opacity="0.08" />
        {renderIllustration(visualType, univ.accent, Boolean(univ.dark))}
      </svg>

      {showBadges && article?.marque_nom && article.marque_nom !== 'Multi-Marques' && (
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#0B132B]/85 text-white backdrop-blur-sm">
          {article.marque_nom}
        </span>
      )}

      {showBadges && specBadge && (
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#06B6D4]/15 text-[#0369A1] border border-[#06B6D4]/30 backdrop-blur-sm">
          {specBadge}
        </span>
      )}
    </div>
  );
}

