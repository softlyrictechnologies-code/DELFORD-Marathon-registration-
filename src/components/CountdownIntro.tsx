import { useEffect, useState } from 'react';
import { MARATHON_CONFIG } from '../config/marathonConfig';

const SESSION_KEY = 'delford_marathon_intro_seen';
const SEQUENCE = ['3', '2', '1', 'GO!'] as const;

export function CountdownIntro() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setFading(true);
    window.setTimeout(() => setVisible(false), 220);
  };

  useEffect(() => {
    if (!visible) return;

    const timers: number[] = [];
    // Total duration ~1.72s (under 2 seconds)
    timers.push(window.setTimeout(() => setStepIndex(1), 360));
    timers.push(window.setTimeout(() => setStepIndex(2), 720));
    timers.push(window.setTimeout(() => setStepIndex(3), 1080));
    timers.push(window.setTimeout(() => dismiss(), 1500));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  const currentLabel = SEQUENCE[stepIndex];
  const isGo = currentLabel === 'GO!';

  return (
    <div
      role="dialog"
      aria-label="DELFORD Marathon intro countdown"
      className={`fixed inset-0 z-50 bg-dps-navy text-white flex flex-col items-center justify-center track-lanes transition-opacity duration-200 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <p className="font-support text-xs sm:text-sm font-bold tracking-[0.26em] uppercase text-white/75 mb-4">
        {MARATHON_CONFIG.hero.titleLine1} {MARATHON_CONFIG.hero.titleLine2}
      </p>

      <div
        key={currentLabel}
        className={`countdown-pop font-athletic leading-none select-none ${
          isGo
            ? 'text-[clamp(6rem,20vw,13rem)] text-white'
            : 'text-[clamp(7.5rem,24vw,15rem)] text-dps-orange'
        }`}
      >
        {currentLabel}
      </div>

      <p className="mt-5 font-support text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-dps-light-green">
        {MARATHON_CONFIG.hero.headline}
      </p>

      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-6 sm:bottom-10 sm:right-10 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-support font-bold uppercase tracking-wider text-white/85 hover:text-white border border-white/30 hover:border-white/70 rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span>Skip Intro</span>
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          skip_next
        </span>
      </button>
    </div>
  );
}
