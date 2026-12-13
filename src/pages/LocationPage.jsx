import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, PhoneCall, MessageCircle, Instagram, Clock, Volume2, VolumeX } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function LocationPage() {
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
    <div className="bp-container py-5 sm:py-8 space-y-5">
      {/* En-tête de la page */}
      <div className="bp-gradient-tech rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#22D3EE] text-[11px] font-bold mb-2.5">
          <MapPin className="w-3.5 h-3.5" />
          {t('Boutique Officielle • Agadir', 'المحل الرسمي • أكادير')}
        </span>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
          {t('Notre Location', 'الموقع ديالنا')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-2xl leading-relaxed">
          {t(
            'Visitez notre boutique BADRPHONE à Hay El Mohamadi, Agadir — Du lundi au dimanche : 10h00 – 23h00',
            'زورونا فالمحل ديال BADRPHONE فالحي المحمدي، أكادير — من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً'
          )}
        </p>
      </div>

      {/* Grille Vidéo sans son en boucle + Carte Google Maps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Vidéo en boucle continue et muette */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAECEF] overflow-hidden flex flex-col shadow-xs">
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
              className="absolute top-3 end-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B132B]/75 hover:bg-[#0B132B]/90 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
              )}
              <span>{isMuted ? t('Activer le son', 'شغّل الصوت') : t('Couper le son', 'كتّم الصوت')}</span>
            </button>
          </div>
          <div className="p-4 flex items-center justify-between gap-2 bg-[#0F172A] text-white text-xs">
            <span className="font-extrabold">BADRPHONE (L&apos;m3aLm)</span>
            <span className="text-[#38BDF8] font-semibold truncate">{address}</span>
          </div>
        </div>

        {/* Carte interactive & Coordonnées */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAECEF] overflow-hidden flex flex-col shadow-xs">
          <div className="w-full bg-[#E2E8F0]">
            <iframe
              title={t('Carte BADRPHONE Hay El Mohamadi Agadir', 'خريطة BADRPHONE الحي المحمدي أكادير')}
              src={mapsEmbedUrl}
              className="w-full h-[320px] sm:h-[380px] lg:h-[420px] border-0 block"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#EAECEF] flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#0F172A]">{t('Adresse', 'العنوان')}</div>
                  <div className="text-[#475569] mt-0.5">{address}</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F8FA] border border-[#EAECEF] flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-[#0F172A]">{t('Horaires', 'أوقات العمل')}</div>
                  <div className="text-[#475569] mt-0.5">
                    {t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[180px] py-3 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>{t('Ouvrir dans Google Maps', 'فتح فـ Google Maps')}</span>
              </a>

              <a
                href={phoneHref}
                className="py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span dir="ltr">{phoneDisplay}</span>
              </a>

              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <a
                href={igUrl}
                target="_blank"
                rel="noreferrer"
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span dir="ltr">{igHandle}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

