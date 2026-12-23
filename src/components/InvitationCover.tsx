import { useTranslation } from 'react-i18next';
import type { WeddingPhase } from '../hooks/useWeddingClock';
import '@fontsource/great-vibes/400.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/poppins/latin-500.css';
import './InvitationCover.css';

interface InvitationCoverProps {
  phase: WeddingPhase;
  onOpen: () => void;
}

export function InvitationCover({ phase, onOpen }: InvitationCoverProps) {
  const { t } = useTranslation();
  const after = phase === 'after';
  return (
    <section id="hero" tabIndex={-1} className="invitation-cover" aria-labelledby="couple">
      <div className="cover-content">
        <p className="cover-date">{t('intro.date')}</p>
        <h1 id="couple" className="cover-names">
          <span className="cover-script">{t('hero.groom')}</span>
          <span className="cover-ampersand">&amp;</span>
          <span className="cover-script">{t('hero.bride')}</span>
        </h1>
        <p className="cover-title">{after ? t('hero.after') : t('intro.title')}</p>
        <p className="cover-welcome">{after ? t('hero.gratitude') : t('intro.hint')}</p>
        <button className="cover-open" onClick={onOpen} aria-describedby="music-hint">
          {t('intro.button')}
        </button>
        <span id="music-hint" className="sr-only">{t('audio.playAria')}</span>
        <span className="cover-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
