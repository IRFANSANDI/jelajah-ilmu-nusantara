import { useEffect, useRef, useState } from 'react';
import { Compass } from 'lucide-react';
import { PlayerProgress3D } from '../game3d/curriculumData';
import { runStartupPreload } from '../utils/startupPreloader';
import { WalkingSchoolKid } from './WalkingSchoolKid';

interface StartupSplashFlowProps {
  progress: PlayerProgress3D;
  onComplete: () => void;
}

type StartupPhase = 'splash' | 'loading' | 'exiting';

export function StartupSplashFlow({
  progress,
  onComplete,
}: StartupSplashFlowProps) {
  const [phase, setPhase] = useState<StartupPhase>('splash');
  const [logoSrc, setLogoSrc] = useState<string>('/icon.svg');
  const [targetPercent, setTargetPercent] = useState<number>(0);
  const [displayPercent, setDisplayPercent] = useState<number>(0);
  const [preloadDone, setPreloadDone] = useState<boolean>(false);
  const progressRef = useRef<PlayerProgress3D>(progress);
  progressRef.current = progress;

  // Phase 1: Show Splash Screen cleanly, then enter Loading Screen
  useEffect(() => {
    if (phase !== 'splash') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const splashDuration = prefersReduced ? 650 : 1250;

    const timer = window.setTimeout(() => {
      setPhase('loading');
    }, splashDuration);

    return () => window.clearTimeout(timer);
  }, [phase]);

  // Phase 2: Execute real asset, font, registry & 3D module preloading during Loading Screen
  useEffect(() => {
    if (phase !== 'loading') return;

    const signal = { cancelled: false };
    setTargetPercent(0);
    setDisplayPercent(0);
    setPreloadDone(false);

    runStartupPreload(
      progressRef.current,
      (state) => {
        if (!signal.cancelled) {
          setTargetPercent((prev) => Math.max(prev, state.progress));
        }
      },
      signal
    ).then(() => {
      if (!signal.cancelled) {
        setTargetPercent(100);
        setPreloadDone(true);
      }
    });

    return () => {
      signal.cancelled = true;
    };
  }, [phase]);

  // Smoothly interpolate visual progress toward real targetPercent (never exceeding targetPercent)
  useEffect(() => {
    if (phase !== 'loading') return;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      setDisplayPercent((current) => {
        if (current >= targetPercent) return targetPercent;
        const delta = targetPercent - current;
        const stepAmount = Math.max(dt * 48, delta * Math.min(1, dt * 8));
        const next = current + stepAmount;
        return next >= targetPercent - 0.35 ? targetPercent : next;
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, targetPercent]);

  // Auto-transition to Main Menu once real preloading completes and progress bar hits 100%
  useEffect(() => {
    if (phase !== 'loading' || !preloadDone || displayPercent < 100) return;

    const holdTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 320);

    return () => window.clearTimeout(holdTimer);
  }, [phase, preloadDone, displayPercent]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    const finishTimer = window.setTimeout(() => {
      onComplete();
    }, 260);
    return () => window.clearTimeout(finishTimer);
  }, [phase, onComplete]);

  const roundedPercent = Math.min(100, Math.max(0, Math.round(displayPercent)));

  return (
    <div
      data-testid="startup-screen"
      data-phase={phase}
      className={`fixed inset-0 z-50 w-full h-[100dvh] overflow-y-auto bg-gradient-to-br from-sky-500 via-sky-600 to-blue-900 text-white transition-opacity duration-300 ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* Decorative Sky Atmosphere Matching Main Game Menu */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-20 -right-16 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 -left-16 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-violet-400/20" />
        <div className="absolute top-1/4 left-8 w-20 h-20 rounded-full bg-amber-300/15" />
      </div>

      <div className="relative min-h-full w-full flex items-center justify-center px-4 py-4 sm:px-6 sm:py-8 [@media(max-height:460px)]:py-2.5">
        {phase === 'splash' ? (
          /* PHASE 1: SPLASH SCREEN WITH EXISTING GAME BASED LEARNING IDENTITY */
          <section
            data-testid="splash-view"
            aria-label="Layar Pembuka Game Based Learning"
            className="w-full max-w-md flex flex-col items-center text-center gap-5 sm:gap-6 [@media(max-height:460px)]:gap-2.5"
          >
            <div className="relative p-3 sm:p-4 [@media(max-height:460px)]:p-2 rounded-[2rem] bg-white/15 border-2 border-white/35 shadow-2xl">
              <img
                src={logoSrc}
                alt="Logo Game Based Learning"
                onError={() => {
                  if (logoSrc !== '/pwa-192x192.png') {
                    setLogoSrc('/pwa-192x192.png');
                  }
                }}
                className="w-28 h-28 sm:w-36 sm:h-36 [@media(max-height:460px)]:w-20 [@media(max-height:460px)]:h-20 rounded-3xl object-contain shadow-lg"
              />
            </div>

            <div className="space-y-2.5 [@media(max-height:460px)]:space-y-1">
              <div className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold text-amber-200">
                <Compass className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Petualangan Seru, Belajar Jadi Menyenangkan!</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl [@media(max-height:460px)]:text-2xl font-extrabold tracking-tight leading-[1.05] text-white drop-shadow-sm">
                GAME BASED LEARNING
              </h1>

              <p className="text-xs sm:text-sm font-semibold text-sky-100/95">
                Jelajah Ilmu Nusantara
              </p>
            </div>
          </section>
        ) : (
          /* PHASE 2: DEDICATED LOADING SCREEN WITH WALKING ELEMENTARY STUDENT & REAL PROGRESS */
          <section
            data-testid="loading-view"
            aria-label="Layar Memuat Permainan"
            className="w-full max-w-xl rounded-3xl bg-white/95 text-blue-950 border-2 border-sky-200/90 shadow-2xl p-5 sm:p-8 [@media(max-height:460px)]:p-3.5 flex flex-col items-center text-center gap-4 sm:gap-5 [@media(max-height:460px)]:gap-2"
          >
            {/* Compact Consistent Brand Header */}
            <div className="flex items-center justify-center gap-3">
              <img
                src={logoSrc}
                alt="Logo Game Based Learning"
                onError={() => {
                  if (logoSrc !== '/pwa-192x192.png') {
                    setLogoSrc('/pwa-192x192.png');
                  }
                }}
                className="w-10 h-10 sm:w-12 sm:h-12 [@media(max-height:460px)]:w-8 [@media(max-height:460px)]:h-8 rounded-xl object-contain shadow-sm shrink-0"
              />
              <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-blue-900 text-left">
                GAME BASED LEARNING
              </span>
            </div>

            {/* Required Welcome Heading */}
            <h1 className="font-display text-xl sm:text-3xl [@media(max-height:460px)]:text-lg font-extrabold tracking-tight leading-snug text-blue-950">
              SELAMAT DATANG DI GAME BASED LEARNING
            </h1>

            {/* Animated Walking School Kid on Sunny Nusantara Path */}
            <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-sky-100/80 via-sky-50 to-emerald-50/70 border border-sky-200 px-3 pt-3 pb-2 [@media(max-height:460px)]:pt-1 [@media(max-height:460px)]:pb-1 shadow-inner overflow-hidden">
              <WalkingSchoolKid
                heroStyle={progress.heroStyle}
                className="w-full max-w-[230px] sm:max-w-[260px] h-[145px] sm:h-[172px] [@media(max-height:460px)]:h-[110px] mx-auto"
              />
            </div>

            {/* Required Subtitle & Real Progress Bar */}
            <div className="w-full max-w-md space-y-2.5 [@media(max-height:460px)]:space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-left">
                <p className="text-xs sm:text-sm font-extrabold text-sky-900">
                  Sedang mempersiapkan petualangan...
                </p>
                <span
                  data-testid="loading-percent"
                  className="font-mono tabular-nums text-xs sm:text-sm font-extrabold text-orange-600 shrink-0"
                >
                  {roundedPercent}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Progres memuat Game Based Learning"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedPercent}
                className="w-full h-4 sm:h-4.5 rounded-full bg-sky-100 border border-sky-200 overflow-hidden p-0.5"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-orange-500 transition-[width] duration-75 ease-linear"
                  style={{ width: `${displayPercent}%` }}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
