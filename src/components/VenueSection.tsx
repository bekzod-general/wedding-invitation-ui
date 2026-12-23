import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { WeddingPhase } from '../hooks/useWeddingClock';
import { WEDDING_CONFIG } from '../data/weddingData';
import { useParallaxTilt } from '../hooks/useParallaxTilt';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { MapPin, Navigation, Copy, Check, ExternalLink, Phone } from 'lucide-react';

interface VenueSectionProps {
  phase: WeddingPhase;
}

export const VenueSection: React.FC<VenueSectionProps> = ({ phase }) => {
  const { t } = useTranslation();
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'copied' | 'manual'>('idle');
  const address = `${t('venue.name')}, ${t('venue.address')} (${WEDDING_CONFIG.venue.lat}, ${WEDDING_CONFIG.venue.lng})`;
  const venueCardRef = useParallaxTilt<HTMLDivElement>({ maxRotation: 4, scale: 1.01 });

  // Scroll Reveal triggers
  const headerReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  const cardReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.08 });
  const hotlineReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function handleCopyAddress() {
    setCopyState('copying');
    try {
      await navigator.clipboard.writeText(address);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  }

  return (
    <section
      id="venue" tabIndex={-1}
      className="relative pt-24 pb-12 px-4 sm:px-6 w-full overflow-x-hidden flex flex-col items-center"
    >
      <div className="w-full max-w-xl mx-auto">
        {/* Section Header with Scroll Reveal */}
        <div
          ref={headerReveal.ref}
          className={`mb-7 scroll-reveal ${
            headerReveal.isRevealed ? 'is-revealed' : ''
          }`}
        >
          <h2 className="section-title">{t('venue.title')}</h2>
        </div>

        {/* Venue Title, Ballroom Photo & Amenities Card with 3D Parallax Tilt & Scroll Reveal */}
        <div
          ref={cardReveal.ref}
          className={`scroll-reveal reveal-stagger-1 ${
            cardReveal.isRevealed ? 'is-revealed' : ''
          }`}
        >
          <div
            ref={venueCardRef}
            className="glass-card-elevated interactive-tilt p-5 sm:p-7 mb-6 relative text-left overflow-hidden"
          >
            {/* Grand Ballroom Photo Banner embedded directly inside Card with Gold Accents */}
            <div className="relative w-full h-52 sm:h-64 rounded-2xl border border-gold/50 overflow-hidden mb-5 group shadow-lg">
              <img
                src="/images/venue-ballroom.jpg"
                loading="lazy"
                alt={t('venue.imageAlt')}
                className="w-full h-full object-cover animate-ken-burns filter brightness-95 contrast-105"
              />
              {/* Inner Vignette & Border */}
              <div className="absolute inset-0 bg-gradient-to-t from-surface-lowest via-transparent to-transparent pointer-events-none" />
              <div className="absolute rounded-xl inset-1.5 border border-gold/30 pointer-events-none" />

              {/* Venue Tag Overlay */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="rounded-full px-2.5 py-1 bg-surface-lowest/90 border border-gold/50 text-gold font-serif text-[11px] sm:text-xs uppercase tracking-widest font-semibold shadow-md">
                  {t('venue.name')}
                </span>
                <span className="rounded-full px-2.5 py-1 bg-velvet/90 border border-gold/40 text-champagne font-sans text-[11px] font-medium hidden sm:inline-block">
                  18:00
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold font-sans font-semibold mb-1.5">
              <MapPin className="w-4 h-4 text-gold" />
              <span>{t('venue.badge')}</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl text-gold-shimmer font-normal tracking-wide mb-2 leading-tight">
              {t('venue.name')}
            </h2>

            <p className="text-sm sm:text-base text-champagne-muted font-light leading-relaxed mb-4">
              {t('venue.address')}
            </p>

            <p className="invitation-quote text-center rounded-2xl mb-5 p-3.5 bg-surface-lowest/80 border border-gold/30 leading-relaxed">
              {phase === 'after' ? t('hero.date') : phase === 'celebrating' ? t('hero.celebrating') : t('venue.disclaimer')}
            </p>

            {/* Interactive Map Card with Golden Border Sheen */}
            <div className="relative rounded-2xl border border-gold/50 shadow-velvet-depth overflow-hidden bg-void mb-5 transition-all hover:border-gold/70">
              <div className="bg-surface-lowest/80 px-3.5 py-2 border-b border-gold/25 text-xs text-champagne-muted tracking-wider">
                {WEDDING_CONFIG.venue.gpsText}
              </div>

              {/* Embedded OpenStreetMap centered on the venue */}
              <div className="h-64 sm:h-72 w-full">
                <iframe
                  title={`${t('venue.name')} — ${t('venue.title')}`}
                  src={WEDDING_CONFIG.venue.embedUrl}
                  className="w-full h-full saturate-[0.8] opacity-95 hover:opacity-100 transition-opacity"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Primary Yandex Map Button */}
            <a
              href={WEDDING_CONFIG.venue.yandexMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-4 bg-gold-foil text-base flex items-center justify-center gap-2 mb-3"
            >
              <MapPin className="w-4 h-4 text-void" />
              <span>{t('venue.btnYandexMaps')}</span>
              <ExternalLink className="w-4 h-4 text-void/80 ml-1" />
            </a>

            {/* Secondary Action Buttons Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-1">
              <a
                href={WEDDING_CONFIG.venue.yandexGoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-action py-3 px-2 text-xs flex items-center justify-center gap-1.5 text-center btn-tactile"
                title={t('venue.btnYandexGo')}
              >
                <Navigation className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                <span className="break-words">Yandex Go</span>
              </a>

              <a
                href={WEDDING_CONFIG.venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-action py-3 px-2 text-xs flex items-center justify-center gap-1.5 text-center btn-tactile"
              >
                <ExternalLink className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                <span className="break-words">{t('venue.btnGoogle')}</span>
              </a>

              <button
                onClick={handleCopyAddress}
                disabled={copyState === 'copying'}
                aria-live="polite"
                className="col-span-2 sm:col-span-1 secondary-action py-3 px-2 text-xs flex items-center justify-center gap-1.5 text-center btn-tactile"
              >
                {copyState === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald flex-shrink-0" />
                    <span className="text-emerald">{t('venue.addressCopied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                    <span className="break-words">{t('venue.copyAddress')}</span>
                  </>
                )}
              </button>
            </div>
            {copyState === 'manual' && (
              <div role="status" className="mt-3 text-sm">
                <p>{t('venue.manualCopy')}</p>
                <p className="select-all font-medium mt-1">{address}</p>
              </div>
            )}
          </div>
        </div>

        {/* Venue Administration / Coordinator Hotline Card with Scroll Reveal */}
        <div
          ref={hotlineReveal.ref}
          className={`glass-card p-5 sm:p-6 text-center relative transition-all hover:border-gold/50 scroll-reveal reveal-stagger-2 ${
            hotlineReveal.isRevealed ? 'is-revealed' : ''
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center mx-auto mb-2.5 text-gold">
            <Phone className="w-5 h-5" />
          </div>
          <h4 className="font-serif text-lg text-champagne font-medium mb-1">
            {t('venue.adminTitle')}
          </h4>
          <p className="text-xs sm:text-sm text-champagne-muted font-light leading-relaxed max-w-sm mx-auto mb-3.5">
            {t('venue.adminDesc')}
          </p>
          <a
            href={`tel:${WEDDING_CONFIG.venue.organizerPhone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2.5 px-6 py-3 secondary-action text-sm btn-tactile"
          >
            <Phone className="w-4 h-4 text-gold" />
            <span>{WEDDING_CONFIG.venue.organizerPhone}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
