import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

/**
 * 4.5-second theatrical cinema splash screen on #080808 obsidian:
 * - Phase 1 (0.0s – 1.2s): Deep darkness -> crimson ambient backlight (#2A0404) & bottom red horizon glow
 * - Phase 2 (1.2s – 3.0s): Slow weighted /logo.png emergence (scale 0.86 -> 1.0) + diagonal specular light sheen
 * - Phase 3 (3.0s – 4.5s): Steady 1.5s commanding brand hold, followed by smooth cross-fade dissolve into Home
 */
export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isDissolving, setIsDissolving] = useState(false);

  useEffect(() => {
    const dissolveTimer = window.setTimeout(() => {
      setIsDissolving(true);
    }, 4500);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 5200);

    return () => {
      window.clearTimeout(dissolveTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Opening Chhobighor"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#080808] overflow-hidden transition-opacity duration-700 ease-out ${
        isDissolving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Phase 1 (0.0s – 1.2s): Deep crimson ambient backlight (#2A0404) slowly awakening from pitch black */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center animate-crimson-awakening"
        aria-hidden="true"
      >
        <div
          className="w-[460px] h-[460px] sm:w-[620px] sm:h-[620px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #2A0404 0%, rgba(42, 4, 4, 0.72) 34%, rgba(20, 2, 2, 0.25) 60%, rgba(8, 8, 8, 0) 78%)',
          }}
        />
      </div>

      {/* Phase 1 (0.0s – 1.2s): Subtle bottom red horizon glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[22%] sm:bottom-[18%] flex justify-center animate-horizon-awakening"
        aria-hidden="true"
      >
        <div
          className="w-[260px] sm:w-[380px] h-14 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(200, 0, 0, 0.48) 0%, rgba(120, 0, 0, 0.18) 52%, rgba(8, 8, 8, 0) 80%)',
          }}
        />
      </div>

      {/* Phase 2 (1.2s – 3.0s) & Phase 3 Hold (3.0s – 4.5s): Slow majestic /logo.png emergence */}
      <div className="relative z-10 flex items-center justify-center px-6">
        <div
          className="relative w-[290px] h-[290px] sm:w-[360px] sm:h-[360px] md:w-[400px] md:h-[400px] overflow-hidden animate-logo-emerge select-none"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at 50% 48%, #000 50%, rgba(0,0,0,0.85) 60%, transparent 77%)',
            maskImage:
              'radial-gradient(circle at 50% 48%, #000 50%, rgba(0,0,0,0.85) 60%, transparent 77%)',
          }}
        >
          <img
            src="/logo.png"
            alt="Chhobighor"
            loading="eager"
            className="w-full h-full object-contain mix-blend-lighten pointer-events-none"
          />

          {/* Slow diagonal specular light sheen sweeping across the 3D crimson "C" and "hhobighor" */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
            aria-hidden="true"
          >
            <div
              className="absolute -inset-y-16 left-0 w-24 sm:w-28 animate-specular-sheen"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,220,214,0.16) 35%, rgba(255,248,242,0.38) 50%, rgba(255,220,214,0.16) 65%, rgba(255,255,255,0) 100%)',
                filter: 'blur(6px)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
