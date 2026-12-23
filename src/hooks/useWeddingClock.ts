import { useEffect, useState } from 'react';
import { WEDDING_CONFIG } from '../data/weddingData';

const start = WEDDING_CONFIG.targetDate.getTime();
const day = 86_400_000;
const bukharaOffset = 5 * 3_600_000;
const midnight = Math.floor((start + bukharaOffset) / day) * day - bukharaOffset;
const tomorrow = midnight + day;

function weddingPhase(now: number) {
  if (now < midnight) return 'before';
  if (now < start) return 'today';
  if (now < tomorrow) return 'celebrating';
  return 'after';
}

export type WeddingPhase = ReturnType<typeof weddingPhase>;

export function useWeddingPhase() {
  const [phase, setPhase] = useState<WeddingPhase>(() => weddingPhase(Date.now()));
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = Date.now();
      setPhase(weddingPhase(now));
      const next = [midnight, start, tomorrow].find(time => time > now);
      if (next && !document.hidden) {
        // Long timeouts overflow the browser's signed 32-bit timer.
        timer = window.setTimeout(refresh, Math.min(day, next - now));
      }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);
  return phase;
}

export function useCountdown() {
  const remaining = () => Math.max(0, Math.ceil((start - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(remaining);
  useEffect(() => {
    const tick = () => setSeconds(remaining());
    const interval = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
