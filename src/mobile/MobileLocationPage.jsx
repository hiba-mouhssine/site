import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  Navigation,
  PhoneCall,
  MessageCircle,
  Instagram,
  Clock,
  Store,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function MobileLocationPage() {
  const { parametres, t } = useStore();
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const isMutedRef = useRef(true);

  const address = parametres.adresse_agadir || 'Hay El Mohamadi, Agadir, Maroc';
  const phoneDisplay = parametres.telephone || '+212 6 63 27 78 87';
  const phoneHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`;
  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const igUrl = parametres.instagram || 'https://www.instagram.com/badrphonne';
  const igHandle = parametres.instagram_handle || '@badrphonne';

  const mapsEmbedUrl =
    'https://maps.google.com/maps?q=Hay+El+Mohamadi,+Agadir,+Maroc&t=&z=15&ie=UTF8&iwloc=&output=embed';
  const mapsDirectionsUrl =
    'https://www.google.com/maps/search/?api=1&query=Hay+El+Mohamadi,+Agadir,+Maroc';

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;

    const ensurePlaying = () => {
      v.muted = isMutedRef.current;
      v.defaultMuted = true;
      v.volume = isMutedRef.current ? 0 : 1;
      v.loop = true;
      v.play().catch(() => {
        isMutedRef.current = true;
        setIsMuted(true);
        v.muted = true;
        v.volume = 0;
        v.play().catch(() => {});
      });
    };

    ensurePlaying();
    const onVisibility = () => {
      if (!document.hidden) ensurePlaying();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const toggleSound = () => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    const v = videoRef.current;
    if (v) {
      v.muted = nextMuted;
      v.volume = nextMuted ? 0 : 1;
      v.play().catch(() => {});
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-3.5 space-y-3.5">
      {/* En-tête compacte */}
      <div className="bp-gradient-tech rounded-2xl p-4 text-white">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#22D3EE] text-[10.5px] font-bold mb-2">
          <MapPin className="w-3 h-3 shrink-0" />
          <span>{t('Boutique Officielle • Agadir', 'المحل الرسمي • أكادير')}</span>
        </span>
        <h1 className="font-display font-extrabold text-xl leading-tight">
          {t('Notre Location', 'الموقع ديالنا')}
        </h1>
        <p className="text-xs text-slate-200 mt-1 leading-relaxed">
          {t(
            "BADRPHONE (L'm3aLm) — Hay El Mohamadi, Agadir • Du lundi au dimanche : 10h00 – 23h00",
            'محل BADRPHONE (المعلم) — الحي المحمدي، أكادير • من الإثنين للأحد : 10:00 – 23:00'
          )}
        </p>
      </div>

      {/* Section 1 : Vidéo de la boutique en boucle continue et muette */}
      <section className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Store className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <h2 className="font-display font-extrabold text-[13px] text-[#0F172A] truncate">
              {t('Visite de la boutique', 'جولة فالمحل ديالنا')}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-extrabold shrink-0">
            10h00 – 23h00
          </span>
        </div>

        <div className="relative w-full aspect-square bg-[#0B132B] overflow-hidden">
          <video
            ref={videoRef}
            src="/badrphone-location.mp4"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            disablePictureInPicture
            preload="auto"
            onPause={(e) => {
              e.currentTarget.muted = isMutedRef.current;
              e.currentTarget.volume = isMutedRef.current ? 0 : 1;
              e.currentTarget.play().catch(() => {});
            }}
            onEnded={(e) => {
              e.currentTarget.currentTime = 0;
              e.currentTarget.play().catch(() => {});
            }}
            className="w-full h-full object-cover pointer-events-none select-none block"
          />
          <button
            type="button"
            onClick={toggleSound}
            aria-label={isMuted ? t('Activer le son', 'شغّل الصوت') : t('Couper le son', 'كتّم الصوت')}
            className="absolute top-3 end-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B132B]/75 hover:bg-[#0B132B]/90 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md transition-all active:scale-95 cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
            )}
            <span>{isMuted ? t('Activer le son', 'شغّل الصوت') : t('Couper le son', 'كتّم الصوت')}</span>
          </button>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B132B]/85 via-[#0B132B]/35 to-transparent px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] text-white">
            <span className="font-extrabold shrink-0">BADRPHONE (L&apos;m3aLm)</span>
            <span className="text-[#38BDF8] font-semibold truncate">{address}</span>
          </div>
        </div>
      </section>

      {/* Section 2 : Carte Google Maps interactive */}
      <section className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <h2 className="font-display font-extrabold text-[13px] text-[#0F172A] truncate">
              {t('Localisation sur la carte', 'الموقع على الخريطة')}
            </h2>
          </div>
          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] shrink-0"
          >
            <span>{t('Agrandir', 'كبّر')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="w-full bg-[#E2E8F0]">
          <iframe
            title={t('Carte BADRPHONE Hay El Mohamadi Agadir', 'خريطة BADRPHONE الحي المحمدي أكادير')}
            src={mapsEmbedUrl}
            className="w-full h-[260px] border-0 block"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="p-3 bg-white border-t border-[#F1F5F9]">
          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] active:bg-[#1E40AF] text-white text-xs font-extrabold flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4 shrink-0" />
            <span>{t('Itinéraire dans Google Maps', 'فتح الطريق فـ Google Maps')}</span>
          </a>
        </div>
      </section>

      {/* Section 3 : Informations structurées de la boutique */}
      <section className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs divide-y divide-[#F1F5F9]">
        <div className="p-3.5 flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#0F172A]">{t('Adresse', 'العنوان')}</div>
            <div className="text-xs text-[#475569] mt-0.5 leading-relaxed">{address}</div>
          </div>
        </div>

        <div className="p-3.5 flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#0F172A]">
              {t('Horaires & Atelier', 'أوقات العمل والورشة')}
            </div>
            <div className="text-xs text-[#475569] mt-0.5 leading-relaxed">
              {t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}
            </div>
          </div>
        </div>

        <div className="p-3.5 flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center shrink-0">
            <PhoneCall className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#0F172A]">
              {t('Téléphone & WhatsApp', 'الهاتف والواتساب')}
            </div>
            <div className="text-xs text-[#475569] mt-0.5 font-semibold" dir="ltr">
              {phoneDisplay}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 : Actions rapides symétriques */}
      <section className="bg-white rounded-2xl border border-[#EAECEF] shadow-2xs p-3 space-y-2.5">
        <div className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wide px-0.5">
          {t('Contact direct', 'تواصل مباشر')}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={phoneHref}
            className="bg-[#0F172A] text-white rounded-xl py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <PhoneCall className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>{t('Appeler', 'اتصل دابا')}</span>
          </a>

          <a
            href={`https://wa.me/${waNum}`}
            target="_blank"
            rel="noreferrer"
            className="bg-[#25D366] text-white rounded-xl py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t('WhatsApp', 'واتساب')}</span>
          </a>
        </div>

        <a
          href={igUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white text-xs font-bold flex items-center justify-center gap-2"
        >
          <Instagram className="w-4 h-4 shrink-0" />
          <span>{t('Suivre', 'تابعنا')}</span>
          <span dir="ltr">{igHandle}</span>
        </a>
      </section>
    </div>
  );
}

