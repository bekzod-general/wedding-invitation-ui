import React, { useState, useEffect } from 'react';
import { useWeddingPhase } from './hooks/useWeddingClock';
import { useWeddingMusic } from './hooks/useWeddingMusic';
import { GoldParticles } from './components/GoldParticles';
import { InvitationCover } from './components/InvitationCover';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { HeroSection } from './components/HeroSection';
import { VenueSection } from './components/VenueSection';
import { GuestbookSection } from './components/GuestbookSection';
import { Footer } from './components/Footer';

function navigateToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView();
}

export const App: React.FC = () => {
  const phase = useWeddingPhase();
  const music = useWeddingMusic();
  const [activeSection, setActiveSection] = useState('hero');
  const onCover = activeSection === 'hero';

  useEffect(() => {
    const cover = document.getElementById('hero')!;
    const venue = document.getElementById('venue')!;
    const wishes = document.getElementById('wishes')!;
    const celebration = document.getElementById('celebration')!;
    let coverEnd = 0;
    let venueStart = 0;
    let wishesStart = 0;
    let current = '';

    function updateNavigation() {
      const y = window.scrollY;
      const next = y < coverEnd ? 'hero' : y >= wishesStart ? 'wishes'
        : y >= venueStart ? 'venue' : 'celebration';
      if (next === current) return;
      current = next;
      setActiveSection(next);
    }

    // Recalculate only when layout changes, including translations and calendar expansion.
    function measureSections() {
      const y = window.scrollY;
      coverEnd = cover.getBoundingClientRect().bottom + y - 100;
      venueStart = venue.getBoundingClientRect().top + y - 160;
      wishesStart = wishes.getBoundingClientRect().top + y - 160;
      updateNavigation();
    }

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measureSections);
    for (const section of [cover, celebration, venue, wishes]) observer?.observe(section);
    const onScroll = observer ? updateNavigation : measureSections;
    measureSections();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!observer) window.addEventListener('resize', measureSections);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureSections);
    };
  }, []);

  function openInvitation() {
    // Keep playback tied to this gesture. Navigation never waits for audio.
    music.play();
    navigateToSection('celebration');
  }

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-void text-champagne selection:bg-gold/30 selection:text-gold-light antialiased pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <GoldParticles />
      <Navbar onCover={onCover} onNavigate={navigateToSection} activeSection={activeSection}
        isPlayingAudio={music.playing} onToggleAudio={music.toggle} />

      <main>
        <InvitationCover phase={phase} onOpen={openInvitation} />
        <div className="relative z-10">
          <HeroSection
            phase={phase}
            onNavigateToVenue={() => navigateToSection('venue')}
            onNavigateToWishes={() => navigateToSection('wishes')}
            audioFailed={music.failed}
            isPlayingAudio={music.playing}
            onToggleAudio={music.toggle}
          />
          <div className="hairline-gold max-w-lg mx-auto my-4" />
          <VenueSection phase={phase} />
          <div className="hairline-gold max-w-lg mx-auto my-4" />
          <GuestbookSection />
        </div>
      </main>
      <Footer />
      {!onCover && <BottomNav activeSection={activeSection} onNavigate={navigateToSection} />}
    </div>
  );
};

export default App;
