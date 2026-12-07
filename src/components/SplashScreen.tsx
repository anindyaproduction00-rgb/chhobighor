import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setIsFadingOut(true);
    }, 2500);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 2950);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Loading chhobighor"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6 transition-opacity duration-450 ease-out overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Dramatic dark-theatre overhead & center crimson spotlight backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(200, 0, 0, 0.16) 0%, rgba(20, 4, 4, 0.45) 36%, rgba(8, 8, 8, 1) 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Enlarged 170x170 cinema emblem with projector zoom-in & crimson glow pulse */}
        <div className="relative w-[170px] h-[170px] sm:w-[196px] sm:h-[196px] flex items-center justify-center">
          {/* Pulsing crimson halo behind the film-frame emblem */}
          <div
            className="pointer-events-none absolute -inset-6 rounded-full blur-2xl animate-crimson-glow"
            style={{
              background:
                'radial-gradient(circle, rgba(200, 0, 0, 0.58) 0%, rgba(179, 0, 0, 0.18) 48%, rgba(8, 8, 8, 0) 75%)',
            }}
            aria-hidden="true"
          />

          <div className="relative w-full h-full animate-cinema-zoom">
            <svg
              viewBox="0 0 120 120"
              className="w-full h-full drop-shadow-[0_10px_34px_rgba(200,0,0,0.48)]"
              fill="none"
              aria-hidden="true"
            >
              {/* Subtle projector frame backing */}
              <rect
                x="8"
                y="14"
                width="104"
                height="92"
                rx="16"
                fill="#0D0D0D"
                fillOpacity="0.9"
                stroke="#C80000"
                strokeWidth="3.2"
              />
              {/* Inner cinema aperture border */}
              <rect
                x="27"
                y="24"
                width="66"
                height="72"
                rx="8"
                stroke="#C80000"
                strokeOpacity="0.48"
                strokeWidth="1.8"
              />
              {/* Left film sprockets */}
              <rect x="14.5" y="25" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="14.5" y="42.5" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="14.5" y="68" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="14.5" y="85.5" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              {/* Right film sprockets */}
              <rect x="99.5" y="25" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="99.5" y="42.5" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="99.5" y="68" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              <rect x="99.5" y="85.5" width="6" height="9.5" rx="2" fill="#C80000" fillOpacity="0.9" />
              {/* Bold stylized cinema "C" arc */}
              <path
                d="M71.5 45 A19 19 0 1 0 71.5 75"
                stroke="#C80000"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              {/* Crisp cinema play triangle inside aperture */}
              <polygon points="58,53 71.5,60 58,67" fill="#F5C518" />
            </svg>
          </div>
        </div>

        {/* Large 38px Deep Crimson Red lowercase brand logo with fade-up reveal */}
        <h1 className="mt-6 font-display text-[38px] sm:text-[44px] leading-none font-extrabold lowercase tracking-tight text-[#C80000] drop-shadow-[0_4px_20px_rgba(200,0,0,0.35)] select-none animate-brand-fade-up">
          chhobighor
        </h1>

        {/* Wider 220px sleek crimson loading bar filling smoothly over 2.5 seconds */}
        <div
          className="mt-8 w-[220px] h-1.5 rounded-full bg-white/10 overflow-hidden"
          aria-hidden="true"
        >
          <div className="h-full w-full bg-[#C80000] rounded-full origin-left animate-splash-progress shadow-[0_0_12px_rgba(200,0,0,0.7)]" />
        </div>
      </div>
    </div>
  );
}
