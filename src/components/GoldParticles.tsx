import { memo } from 'react';

// Distribute the motes once. Only their transforms and opacity change during playback.
export const GoldParticles = memo(function GoldParticles() {
  return (
    <div className="gold-particles fixed inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} style={{
          left: `${(i * 37 + 7) % 100}%`,
          animationDelay: `-${(i * 13) % 31}s`,
          animationDuration: `${24 + (i * 7) % 15}s`,
        }} />
      ))}
    </div>
  );
});
