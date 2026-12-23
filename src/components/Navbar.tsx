import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { Volume2, VolumeX } from 'lucide-react';

interface NavbarProps {
  onCover: boolean;
  onNavigate: (id: string) => void;
  activeSection: string;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onCover,
  onNavigate,
  activeSection,
  isPlayingAudio,
  onToggleAudio,
}) => {
  const { t, i18n } = useTranslation();
  const progressLine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports('animation-timeline: scroll(root)')) return;

    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressLine.current) {
        const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, scrollHeight)));
        progressLine.current.style.transform = `scaleX(${progress})`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'venue':
        return t('nav.sectionVenue');
      case 'wishes':
        return t('nav.sectionWishes');
      default:
        return t('nav.sectionCeremony');
    }
  };

  return (
    <header className="cover-header">
      <button className="cover-script" onClick={() => onNavigate('hero')} aria-label={t('nav.invitation')}>
        <span className="hidden min-[375px]:inline">{t('intro.groomBrideNames')}</span>
        <span className="min-[375px]:hidden">B &amp; P</span>
      </button>
      {!onCover && <span className="hidden md:block text-xs tracking-wider text-champagne-muted mr-3">{getSectionTitle()}</span>}
      <select aria-label={t('intro.language')} value={i18n.language}
        onChange={event => i18n.changeLanguage(event.target.value)}>
        {SUPPORTED_LANGUAGES.map(lang => (
          <option key={lang} value={lang}>{lang.toUpperCase()}</option>
        ))}
      </select>
      <button className="venue-link" onClick={() => onNavigate('venue')}>{t('nav.venue')}</button>
      {(!onCover || isPlayingAudio) && (
        <button onClick={onToggleAudio} title={t('audio.music')}
          aria-label={isPlayingAudio ? t('audio.pauseAria') : t('audio.playAria')}
          className="p-2 rounded-full bg-velvet/70 text-champagne-muted">
          {isPlayingAudio ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      )}
      <div ref={progressLine} className="scroll-progress-line absolute bottom-0 left-0 w-full" aria-hidden="true" />
    </header>
  );
};
