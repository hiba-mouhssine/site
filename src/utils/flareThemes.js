export const FLARE_THEMES = {
  crimson: {
    key: 'crimson',
    labelFr: 'Rouge Flash',
    labelAry: 'أحمر فلاش',
    heroBg: 'from-[#0B132B] via-[#881337] to-[#E11D48]',
    mobileBg: 'from-[#0B132B] via-[#9F1239] to-[#E11D48]',
    badgeBg: 'bg-white/15 border border-white/25 text-white',
    accentPill: 'bg-[#FDE047] text-[#0B132B]',
    ctaClass: 'bg-white text-[#9F1239] hover:bg-rose-50',
    dotActive: 'bg-[#FB7185]',
    swatch: 'from-[#0B132B] via-[#881337] to-[#E11D48]',
  },
  amber: {
    key: 'amber',
    labelFr: 'Or & Feu',
    labelAry: 'ذهبي وناري',
    heroBg: 'from-[#0F172A] via-[#B45309] to-[#F59E0B]',
    mobileBg: 'from-[#0F172A] via-[#B45309] to-[#D97706]',
    badgeBg: 'bg-white/15 border border-white/25 text-white',
    accentPill: 'bg-[#FEF08A] text-[#0F172A]',
    ctaClass: 'bg-white text-[#92400E] hover:bg-amber-50',
    dotActive: 'bg-[#FBBF24]',
    swatch: 'from-[#0F172A] via-[#B45309] to-[#F59E0B]',
  },
  royal: {
    key: 'royal',
    labelFr: 'Bleu Électrique',
    labelAry: 'أزرق إلكتريك',
    heroBg: 'from-[#0B132B] via-[#1D4ED8] to-[#0284C7]',
    mobileBg: 'from-[#0B132B] via-[#1E40AF] to-[#0284C7]',
    badgeBg: 'bg-white/15 border border-white/25 text-white',
    accentPill: 'bg-[#38BDF8] text-[#0B132B]',
    ctaClass: 'bg-white text-[#1E3A8A] hover:bg-sky-50',
    dotActive: 'bg-[#38BDF8]',
    swatch: 'from-[#0B132B] via-[#1D4ED8] to-[#0284C7]',
  },
  emerald: {
    key: 'emerald',
    labelFr: 'Émeraude Deal',
    labelAry: 'أخضر زمردي',
    heroBg: 'from-[#064E3B] via-[#047857] to-[#10B981]',
    mobileBg: 'from-[#064E3B] via-[#065F46] to-[#059669]',
    badgeBg: 'bg-white/15 border border-white/25 text-white',
    accentPill: 'bg-[#A7F3D0] text-[#064E3B]',
    ctaClass: 'bg-white text-[#065F46] hover:bg-emerald-50',
    dotActive: 'bg-[#34D399]',
    swatch: 'from-[#064E3B] via-[#047857] to-[#10B981]',
  },
};

export const FLARE_THEME_LIST = Object.values(FLARE_THEMES);

export function getFlareTheme(key) {
  return FLARE_THEMES[key] || FLARE_THEMES.crimson;
}
