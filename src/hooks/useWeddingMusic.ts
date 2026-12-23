import { useEffect, useRef, useState } from 'react';
import { WEDDING_CONFIG } from '../data/weddingData';

const volume = 0.45;

export function useWeddingMusic() {
  const player = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    player.current = audio;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      setPlaying(false);
    };
    audio.onpause = stop;
    audio.onerror = () => {
      stop();
      setFailed(true);
    };
    audio.onplaying = () => {
      setPlaying(true);
      setFailed(false);
      cancelAnimationFrame(frame);
      const start = performance.now();
      const fade = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - start) / 3000);
        audio.volume = volume * progress;
        if (progress < 1) frame = requestAnimationFrame(fade);
      };
      frame = requestAnimationFrame(fade);
    };
    return () => {
      player.current = null;
      cancelAnimationFrame(frame);
      audio.onpause = audio.onerror = audio.onplaying = null;
      audio.pause();
    };
  }, []);

  function play() {
    const audio = player.current;
    if (!audio || !audio.paused) return;
    setFailed(false);
    // Start from the user gesture. Silent visits never request the track.
    if (!audio.src || audio.error) audio.src = WEDDING_CONFIG.audioUrl;
    audio.volume = 0;
    audio.play().catch(error => {
      if (player.current === audio && error.name !== 'AbortError') setFailed(true);
    });
  }

  const toggle = () => player.current?.paused ? play() : player.current?.pause();
  return { playing, failed, play, toggle };
}
