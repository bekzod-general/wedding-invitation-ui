import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Language,
  getGoogleCalendarUrl,
  downloadIcsFile,
} from '../data/weddingData';
import { useParallaxTilt } from '../hooks/useParallaxTilt';
import { useCountdown, type WeddingPhase } from '../hooks/useWeddingClock';
import { FlipDigit } from './FlipDigit';
import {
  Calendar,
  ChevronDown,
  Sparkles,
  MapPin,
  Music,
  Play,
  Pause,
  ExternalLink,
  Download,
} from 'lucide-react';

function CountdownDigits() {
  const { t } = useTranslation();
  const timeLeft = useCountdown();
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 w-full max-w-[56rem] mx-auto">
      <FlipDigit value={timeLeft.days} label={t('hero.days')} />
      <FlipDigit value={timeLeft.hours} label={t('hero.hours')} />
      <FlipDigit value={timeLeft.minutes} label={t('hero.minutes')} />
      <FlipDigit value={timeLeft.seconds} label={t('hero.seconds')} />
    </div>
  );
}

interface HeroSectionProps {
  phase: WeddingPhase;
  onNavigateToWishes: () => void;
  audioFailed: boolean;
  onNavigateToVenue: () => void;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  phase,
  onNavigateToVenue,
  onNavigateToWishes,
  audioFailed,
  isPlayingAudio,
  onToggleAudio,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language || 'uz') as Language;
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);

  // 3D Parallax Tilt for Cards
  const invitationCardRef = useParallaxTilt<HTMLDivElement>({ maxRotation: 5, scale: 1.01 });
  const teaserCardRef = useParallaxTilt<HTMLDivElement>({ maxRotation: 5, scale: 1.01 });

  const after = phase === 'after';

  return (
    <section
      id="celebration" tabIndex={-1}
      className="relative pb-12 text-center"
    >
      <div className="celebration-intro pt-20 px-4 pb-12">
        {phase !== 'before' && (
          <div className="glass-card-elevated max-w-xl mx-auto p-6" role="status">
            <h2 className="section-title">{t(`hero.${phase}`)}</h2>
            <p className="text-sm my-3">{after ? t('hero.gratitude') : `${t('venue.name')} · ${t('hero.venueTime')}`}</p>
            <button onClick={after ? onNavigateToWishes : onNavigateToVenue}
              className="bg-gold-foil border border-gold py-3 px-5 text-sm font-semibold">
              {after ? t('wishes.title') : t('hero.viewOnMap')}
            </button>
          </div>
        )}

        {phase === 'before' && (
          <>
            <h2 className="section-title">{t('hero.countdown_title')}</h2>
            <p className="invitation-quote mt-3 mb-10">{t('hero.subheading')}</p>
            <CountdownDigits />

            <div className="max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => setShowCalendarOptions(!showCalendarOptions)}
                className="secondary-action py-3.5 px-6 text-sm inline-flex items-center justify-center gap-2.5 btn-tactile"
                aria-expanded={showCalendarOptions}
              >
                <Calendar className="w-4 h-4 text-gold" />
                <span>{t('hero.addToCalendar')}</span>
                <ChevronDown
                  className={`w-4 h-4 text-gold/80 transition-transform duration-300 ${
                    showCalendarOptions ? 'rotate-180 text-gold' : 'rotate-0'
                  }`}
                />
              </button>

              {/* In-Card Accordion Dropdown (Flows inside card, pushing content smoothly) */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  showCalendarOptions
                    ? 'grid-rows-[1fr] opacity-100 mt-2.5'
                    : 'grid-rows-[0fr] invisible opacity-0 mt-0 pointer-events-none'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="glass-card p-2 space-y-1.5">
                    <a
                      href={getGoogleCalendarUrl(currentLang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowCalendarOptions(false)}
                      className="flex items-center justify-between rounded-full px-3.5 py-3 text-xs sm:text-sm text-champagne hover:text-gold hover:bg-velvet/60 transition-all border border-gold/20 hover:border-gold/50 btn-tactile font-medium group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-gold shrink-0 group-hover:scale-110 transition-transform" />
                        <span>{t('hero.calendarGoogle')}</span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-gold/70 group-hover:text-gold" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        downloadIcsFile(currentLang);
                        setShowCalendarOptions(false);
                      }}
                      className="w-full flex items-center justify-between rounded-full px-3.5 py-3 text-xs sm:text-sm text-champagne hover:text-gold hover:bg-velvet/60 transition-all border border-gold/20 hover:border-gold/50 btn-tactile font-medium group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Download className="w-4 h-4 text-gold shrink-0 group-hover:translate-y-0.5 transition-transform" />
                        <span>{t('hero.calendarIcs')}</span>
                      </div>
                      <span className="text-[10px] uppercase font-sans tracking-wider text-champagne-muted group-hover:text-gold/90">
                        .ICS
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="max-w-xl mx-auto px-4">
        {/* Bismillahir Rohmanir Rohiym Sacred Badge & Quote */}
        <div className="w-full glass-card p-5 sm:p-7 mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-xs sm:text-sm font-serif tracking-widest text-gold uppercase font-semibold">
              {t('hero.badge')}
            </span>
            <Sparkles className="w-4 h-4 text-gold" />
          </div>
          <p className="invitation-quote">
            {t('hero.blessing_quote')}
          </p>
        </div>

        {/* Formal Invitation Card */}
        <div
          ref={invitationCardRef}
          className="w-full glass-card-elevated interactive-tilt p-6 sm:p-7 mb-6 text-left relative overflow-hidden"
        >
          {/* Watermark Crest */}
          <div className="absolute right-4 bottom-4 text-gold/5 font-serif text-8xl select-none pointer-events-none font-bold">
            BP
          </div>

          <div className="relative z-10 text-center">
            <h3 className="font-serif text-lg sm:text-xl text-champagne font-medium mb-3">
              {t('hero.invitation_dear')}
            </h3>
            <p className="font-sans text-sm sm:text-base text-champagne-muted font-light leading-relaxed mb-5">
              {t(after ? 'hero.afterLetter' : phase === 'before' ? 'hero.invitation_text' : 'hero.todayLetter')}
            </p>
            <p className="cover-script mb-5">{t('hero.signature')}</p>
            <div className="pt-3 border-t border-gold/20 flex items-center justify-between text-xs sm:text-sm text-gold/95 font-serif">
              <span>{t('hero.family_hosts')}</span>
              <span className="text-xs text-champagne-muted font-sans">
                {t('hero.cityYear')}
              </span>
            </div>
          </div>
        </div>

        {/* Ambient Wedding Music Player Bar */}
        <div className="w-full glass-card p-4 mb-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-left overflow-hidden">
            <button
              onClick={onToggleAudio}
              className="relative w-9 h-9 rounded-full bg-gold-foil text-void flex items-center justify-center flex-shrink-0 shadow-sm transition-transform hover:scale-105 active:scale-95"
              aria-label={isPlayingAudio ? t('audio.pauseAria') : t('audio.playAria')}
            >
              {/* Pulsing acoustic halo ring when active */}
              {isPlayingAudio && (
                <span className="absolute -inset-1.5 rounded-full border border-gold/60 animate-speaker-ring pointer-events-none" />
              )}
              {isPlayingAudio ? (
                <Pause className="w-4 h-4 text-void relative z-10" />
              ) : (
                <Play className="w-4 h-4 text-void translate-x-0.5 relative z-10" />
              )}
            </button>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs uppercase tracking-wider text-champagne-muted flex items-center gap-1">
                <Music className="w-3 h-3 text-gold" />
                <span>{t('hero.musicLabel')}</span>
              </p>
              <p className="text-xs sm:text-sm text-champagne truncate font-medium">
                {t('hero.audio_playing')}
              </p>
            </div>
          </div>
          <span className="text-[10px] sm:text-xs uppercase tracking-widest rounded-full text-gold bg-velvet/70 border border-gold/40 px-2 py-0.5 font-bold flex items-center gap-1.5">
            {isPlayingAudio && <span className="w-2 h-2 rounded-full bg-gold animate-ping inline-block" />}
            {t(isPlayingAudio ? 'hero.audio_live' : 'hero.paused')}
          </span>
        </div>

        {audioFailed && <p role="status" className="text-sm mb-3">{t('hero.audioError')}</p>}
        {/* Ceremonial Date & Time Card */}
        <div className="w-full glass-card p-5 sm:p-6 mb-6 text-center relative">
          <div className="flex items-center justify-center gap-2 mb-1.5">
            <Calendar className="w-5 h-5 text-gold" />
            <span className="font-serif text-xl sm:text-2xl text-champagne tracking-wider">
              {t('hero.date')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gold uppercase tracking-widest font-sans font-semibold">
            {t('hero.day_time')}
          </p>
        </div>

        {/* Banquet Hall Teaser Card with 3D Parallax Tilt */}
        <div
          ref={teaserCardRef}
          className="w-full glass-card-elevated interactive-tilt p-5 sm:p-6 mb-6 text-left relative overflow-hidden"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-gold mb-2">
            <span className="font-semibold">{t('hero.venueTeaserTitle')}</span>
            <span className="rounded-full px-2 py-0.5 bg-velvet border border-gold/40 text-[10px] font-sans">
              {t('hero.venueTime')}
            </span>
          </div>
          <h4 className="font-serif text-lg sm:text-xl text-champagne font-medium mb-1">
            {t('venue.name')}
          </h4>
          <p className="text-xs sm:text-sm text-champagne-muted font-light mb-4">
            {t('venue.address')}
          </p>
          <button
            onClick={onNavigateToVenue}
            className="secondary-action w-full py-3 text-sm flex items-center justify-center gap-2 btn-tactile"
          >
            <MapPin className="w-4 h-4 text-gold" />
            <span>{t('hero.viewOnMap')}</span>
          </button>
        </div>

        {/* Primary Venue Action Button */}
        <button
          onClick={onNavigateToVenue}
          className="w-full py-4 px-4 bg-gold-foil text-base flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4 text-void" />
          <span>{t('hero.viewVenue')}</span>
        </button>
      </div>
    </section>
  );
};
