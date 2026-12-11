import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { RibbonCEmblem, TaperedCrimsonUnderline } from './ChhobighorLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

/**
 * 4.5-second theatrical cinema splash screen on #080808 obsidian black:
 * - Phase 1 (0.0s – 1.3s): Deep #080808 darkness -> #2A0404 crimson backlight + sculpted 3D crimson "C" emerges centered
 * - Phase 2 (1.3s – 3.0s): "C" settles smoothly left while a crimson-and-cream optical beam glides right,
 *   unmasking italic cream-white (#FFF8EB) "hhobighor" and drawing the tapered #C80000 underline bar beneath it
 * - Phase 3 (3.0s – 4.5s): Full 1.5s steady brand hold, then GPU-composited fade-out into the pre-rendered Home screen
 */
export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isDissolving, setIsDissolving] = useState(false);
  const completedRef = useRef(false);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    let rafId = 0;

    const dissolveTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        setIsDissolving(true);
      });
    }, 4500);

    // Safety fallback in case transitionend doesn't fire (e.g. prefers-reduced-motion)
    const fallbackTimer = window.setTimeout(() => {
      finishOnce();
    }, 5250);

    return () => {
      window.clearTimeout(dissolveTimer);
      window.clearTimeout(fallbackTimer);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Opening Chhobighor"
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'opacity' && isDissolving) {
          finishOnce();
        }
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#080808] overflow-hidden px-5 splash-overlay-gpu ${
        isDissolving ? 'splash-overlay-dissolving pointer-events-none' : 'splash-overlay-visible'
      }`}
    >
      {/* Phase 1 (0.0s – 1.3s): Soft #2A0404 crimson ambient backlight rendered with pure radial gradient (zero blur-filter stutter) */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center animate-splash-backlight"
        aria-hidden="true"
      >
        <div
          className="w-[560px] h-[420px] sm:w-[820px] sm:h-[540px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(56, 6, 6, 0.92) 0%, rgba(42, 4, 4, 0.72) 24%, rgba(28, 3, 3, 0.36) 46%, rgba(16, 2, 2, 0.12) 64%, rgba(8, 8, 8, 0) 78%)',
          }}
        />
      </div>

      {/* Centered side-by-side Chhobighor lockup stage */}
      <div
        className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2.5 select-none [--c-center-shift:92px] sm:[--c-center-shift:138px]"
        style={{} as CSSProperties}
      >
        {/* Phase 1 & 2: Glossy sculpted 3D Deep Crimson Red "C" emblem */}
        <div className="relative z-20 animate-splash-c shrink-0">
          <RibbonCEmblem className="w-[74px] h-[72px] sm:w-[108px] sm:h-[104px] drop-shadow-[0_8px_28px_rgba(200,0,0,0.42)]" />
        </div>

        {/* Phase 2: "hhobighor" lettering + optical light beam + tapered crimson underline */}
        <div className="relative flex flex-col justify-center overflow-hidden pr-2 py-2">
          {/* Soft crimson-and-cream optical light beam sweeping left-to-right */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-28 animate-splash-beam mix-blend-screen z-20"
            style={{
              background:
                'linear-gradient(90deg, rgba(200,0,0,0) 0%, rgba(200,0,0,0.28) 26%, rgba(255,248,235,0.78) 52%, rgba(200,0,0,0.24) 76%, rgba(200,0,0,0) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Bold italic warm cream-white (#FFF8EB) hhobighor */}
          <div className="animate-splash-wordmark">
            <span className="block font-display text-[38px] sm:text-[58px] font-bold leading-none tracking-[-0.025em] text-[#FFF8EB] -skew-x-[9deg] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] whitespace-nowrap">
              hhobighor
            </span>
          </div>

          {/* Sleek tapered Deep Crimson Red (#C80000) underline bar */}
          <div className="mt-2 sm:mt-2.5 animate-splash-underline">
            <TaperedCrimsonUnderline className="w-full h-[7px] sm:h-[9px] drop-shadow-[0_0_14px_rgba(200,0,0,0.85)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
