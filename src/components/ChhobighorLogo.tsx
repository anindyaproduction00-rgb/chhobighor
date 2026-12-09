import { useId } from 'react';

interface RibbonCProps {
  className?: string;
}

/**
 * Glossy, sculpted 3D Deep Crimson Red (#C80000) ribbon-style italic capital "C" emblem
 * with a clean empty interior, layered 3D ribbon folds, and crimson specular highlights.
 */
export function RibbonCEmblem({ className = '' }: RibbonCProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 112 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Main sculpted crimson body gradient */}
        <linearGradient
          id={`${uid}-body`}
          x1="14"
          y1="12"
          x2="94"
          y2="98"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF3A3A" />
          <stop offset="28%" stopColor="#D60606" />
          <stop offset="68%" stopColor="#B00000" />
          <stop offset="100%" stopColor="#6D0000" />
        </linearGradient>

        {/* Deep inner ribbon bevel gradient */}
        <linearGradient
          id={`${uid}-inner`}
          x1="28"
          y1="20"
          x2="86"
          y2="92"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#5C0000" />
          <stop offset="45%" stopColor="#940000" />
          <stop offset="80%" stopColor="#D40808" />
          <stop offset="100%" stopColor="#FF4848" />
        </linearGradient>

        {/* Glossy upper-left ribbon sweep highlight */}
        <linearGradient
          id={`${uid}-glossTop`}
          x1="12"
          y1="26"
          x2="96"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF6E6E" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#EE1B1B" stopOpacity="0.9" />
          <stop offset="72%" stopColor="#C80000" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FF4A4A" stopOpacity="0.85" />
        </linearGradient>

        {/* Bottom-right sculpted curl sheen */}
        <linearGradient
          id={`${uid}-glossBottom`}
          x1="36"
          y1="96"
          x2="98"
          y2="68"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7C0000" />
          <stop offset="45%" stopColor="#C80000" />
          <stop offset="85%" stopColor="#F02424" />
          <stop offset="100%" stopColor="#FF7A7A" />
        </linearGradient>

        {/* Razor specular rim */}
        <linearGradient
          id={`${uid}-rim`}
          x1="14"
          y1="44"
          x2="82"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="45%" stopColor="#FFD2D2" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FF6B6B" stopOpacity="0.15" />
        </linearGradient>

        {/* Soft ambient crimson glow */}
        <filter
          id={`${uid}-glow`}
          x="-18%"
          y="-18%"
          width="136%"
          height="136%"
        >
          <feDropShadow
            dx="0"
            dy="3"
            stdDeviation="4.5"
            floodColor="#C80000"
            floodOpacity="0.48"
          />
        </filter>
      </defs>

      <g filter={`url(#${uid}-glow)`} transform="skewX(-7) translate(6, 0)">
        {/* Outer 3D ribbon C base silhouette (clean empty interior) */}
        <path
          d="M95.5 34.5 C95.8 18.2 81.8 7.5 60.5 7.5 C31.5 7.5 11.2 28.2 11.2 55.2 C11.2 82.4 30.8 101 59.6 101 C80.2 101 93.4 90.4 96.4 74.2 C96.8 72.1 95.3 70.5 93.1 70.5 L72.6 70.5 C70.8 70.5 69.5 71.5 68.7 73.1 C66.2 78.4 61.8 81.4 55.2 81.4 C41.6 81.4 33.4 70.6 33.4 55 C33.4 38.8 42.4 27.2 56.2 27.2 C63.6 27.2 68.2 30.6 70.2 36.2 C70.8 37.8 72.1 38.8 73.9 38.8 L92.6 38.8 C94.6 38.8 95.5 37.3 95.5 34.5 Z"
          fill={`url(#${uid}-body)`}
        />

        {/* Deep inner bevel rim (gives 3D thickness along the inner cavity) */}
        <path
          d="M56.2 27.2 C42.4 27.2 33.4 38.8 33.4 55 C33.4 70.6 41.6 81.4 55.2 81.4 C61.8 81.4 66.2 78.4 68.7 73.1 L72.6 70.5 L92.4 70.5 C88.6 87.2 76.4 96.6 58.6 96.6 C34.8 96.6 18.6 79.4 18.6 55 C18.6 31.8 35.6 13.5 59.6 13.5 C77.6 13.5 89.2 21.8 92.4 36.5 L74.2 36.5 C71.6 29.8 65.4 27.2 56.2 27.2 Z"
          fill={`url(#${uid}-inner)`}
          opacity="0.72"
        />

        {/* Overlapping upper-left sculpted crimson ribbon sweep */}
        <path
          d="M12.4 58.6 C10.6 30.8 31.2 7.8 60.5 7.8 C79.8 7.8 93.2 16.8 95.4 33.5 C95.6 35.4 94.3 36.6 92.4 36.6 L73.6 36.6 C71.2 29.2 65.8 25.4 57.6 25.4 C41.2 25.4 26.8 39.2 12.4 58.6 Z"
          fill={`url(#${uid}-glossTop)`}
        />

        {/* Sculpted diagonal fold shadow beneath the overlapping top ribbon */}
        <path
          d="M12.4 58.6 C24.6 42.4 38.6 29.6 56.4 25.6 C41.2 30.8 27.6 45.2 16.2 66.8 C13.8 64.2 12.6 61.5 12.4 58.6 Z"
          fill="#3E0000"
          opacity="0.78"
        />

        {/* Lower-right curved ribbon polish */}
        <path
          d="M27.6 85.4 C36.2 95.4 47.4 100.8 60.2 100.8 C80.2 100.8 93.2 90.2 96.2 74.2 C96.5 72.4 95.2 70.8 93.2 70.8 L73.4 70.8 C71.2 76.2 66.4 81.8 56.8 82.8 C46.4 83.8 37.8 89.2 27.6 85.4 Z"
          fill={`url(#${uid}-glossBottom)`}
          opacity="0.9"
        />

        {/* Crisp glossy specular rim along top-left outer arc */}
        <path
          d="M15.8 46.8 C20.4 23.8 38.4 10.6 60.8 10.6 C73.4 10.6 83.2 14.8 88.8 22.2"
          stroke={`url(#${uid}-rim)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Subtle glossy catchlight on top & bottom right horizontal lips */}
        <line
          x1="75"
          y1="37.2"
          x2="92"
          y2="37.2"
          stroke="#FFE0E0"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          x1="74"
          y1="71.6"
          x2="92.5"
          y2="71.6"
          stroke="#FFE0E0"
          strokeOpacity="0.58"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

interface TaperedUnderlineProps {
  className?: string;
}

/**
 * Sleek tapered Deep Crimson Red (#C80000) underline bar with subtle crimson glow.
 */
export function TaperedCrimsonUnderline({
  className = '',
}: TaperedUnderlineProps) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 220 10"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${uid}-bar`}
          x1="0"
          y1="5"
          x2="220"
          y2="5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E00808" />
          <stop offset="55%" stopColor="#C80000" />
          <stop offset="100%" stopColor="#8A0000" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        d="M1 2.2 L219 4.2 L219 5.3 L0 8.2 Z"
        fill={`url(#${uid}-bar)`}
      />
    </svg>
  );
}

interface HeaderLockupProps {
  className?: string;
}

/**
 * Side-by-side header lockup: glossy sculpted 3D crimson "C" emblem on the left
 * paired with bold italic warm cream-white (#FFF8EB) "hhobighor" + tapered #C80000 underline.
 */
export function ChhobighorHeaderLockup({ className = '' }: HeaderLockupProps) {
  return (
    <div
      className={`inline-flex items-center gap-1 sm:gap-1.5 h-[38px] sm:h-[48px] bg-transparent border-0 shadow-none p-0 select-none shrink-0 ${className}`}
      aria-label="Chhobighor"
    >
      <RibbonCEmblem className="h-[38px] w-[39px] sm:h-[48px] sm:w-[50px] shrink-0" />

      <div className="flex flex-col justify-center -ml-0.5">
        <span className="font-display text-[23px] sm:text-[30px] font-bold leading-none tracking-[-0.025em] text-[#FFF8EB] -skew-x-[9deg] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] whitespace-nowrap">
          hhobighor
        </span>
        <TaperedCrimsonUnderline className="w-full h-[5px] sm:h-[6px] mt-1 drop-shadow-[0_0_8px_rgba(200,0,0,0.75)]" />
      </div>
    </div>
  );
}
