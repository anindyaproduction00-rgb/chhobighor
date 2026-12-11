import { useState } from 'react';
import type { MediaItem, PosterMotif } from '../types/media';

interface PosterArtworkProps {
  item: MediaItem;
  variant?: 'poster' | 'backdrop';
  showOverlayTitle?: boolean;
  priority?: boolean;
  className?: string;
}

function MotifGlyph({ motif, color }: { motif: PosterMotif; color: string }) {
  switch (motif) {
    case 'howrah':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M10 92 H150 M26 92 L50 30 L74 92 M86 92 L110 30 L134 92 M50 30 L80 48 L110 30 M38 62 H122 M18 104 Q80 96 142 104"
            stroke={color}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <circle cx="80" cy="24" r="6" fill={color} opacity="0.9" />
        </svg>
      );
    case 'rain-moon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M94 24 A30 30 0 1 0 94 84 A23 23 0 1 1 94 24 Z"
            fill={color}
            opacity="0.82"
          />
          <path
            d="M36 74 L28 96 M56 80 L48 102 M112 72 L104 94 M128 60 L120 82"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      );
    case 'reel':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="34" stroke={color} strokeWidth="1.75" opacity="0.82" />
          <circle cx="80" cy="60" r="8" fill={color} opacity="0.9" />
          <circle cx="80" cy="39" r="5" stroke={color} strokeWidth="1.5" opacity="0.7" />
          <circle cx="80" cy="81" r="5" stroke={color} strokeWidth="1.5" opacity="0.7" />
          <circle cx="59" cy="60" r="5" stroke={color} strokeWidth="1.5" opacity="0.7" />
          <circle cx="101" cy="60" r="5" stroke={color} strokeWidth="1.5" opacity="0.7" />
          <path d="M114 60 H144" stroke={color} strokeWidth="1.5" opacity="0.5" />
        </svg>
      );
    case 'bhaar':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M52 52 H108 L100 94 Q80 100 60 94 Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <path
            d="M68 42 Q64 32 70 24 M80 40 Q76 28 82 18 M92 42 Q88 32 94 24"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.65"
          />
        </svg>
      );
    case 'envelope':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <rect
            x="34"
            y="34"
            width="92"
            height="58"
            rx="4"
            stroke={color}
            strokeWidth="1.75"
            opacity="0.82"
          />
          <path
            d="M35 36 L80 68 L125 36"
            stroke={color}
            strokeWidth="1.75"
            strokeLinejoin="round"
            opacity="0.82"
          />
          <circle cx="80" cy="68" r="4" fill={color} />
        </svg>
      );
    case 'gramophone':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="34" stroke={color} strokeWidth="1.75" opacity="0.85" />
          <circle cx="80" cy="60" r="24" stroke={color} strokeWidth="1" opacity="0.45" />
          <circle cx="80" cy="60" r="15" stroke={color} strokeWidth="1" opacity="0.45" />
          <circle cx="80" cy="60" r="5" fill={color} />
          <path d="M116 30 L94 64" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="34" stroke={color} strokeWidth="1.5" opacity="0.65" />
          <path
            d="M80 22 L87 55 L118 60 L87 65 L80 98 L73 65 L42 60 L73 55 Z"
            stroke={color}
            strokeWidth="1.5"
            fill={color}
            fillOpacity="0.16"
          />
          <circle cx="80" cy="60" r="4" fill={color} />
        </svg>
      );
    case 'spotlight':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M80 18 L34 102 H126 Z"
            fill={color}
            fillOpacity="0.12"
            stroke={color}
            strokeWidth="1.4"
            opacity="0.7"
          />
          <circle cx="80" cy="18" r="5" fill={color} />
          <path d="M46 102 H114" stroke={color} strokeWidth="2" opacity="0.8" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <rect x="52" y="28" width="56" height="58" rx="8" stroke={color} strokeWidth="1.75" opacity="0.82" />
          <path d="M52 58 H108 M80 28 V16 M64 16 H96" stroke={color} strokeWidth="1.6" opacity="0.75" />
          <circle cx="80" cy="72" r="5" fill={color} />
          <path d="M62 86 L46 106 M98 86 L114 106" stroke={color} strokeWidth="1.6" opacity="0.6" />
        </svg>
      );
    case 'mic':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <rect x="67" y="22" width="26" height="44" rx="13" stroke={color} strokeWidth="1.8" opacity="0.9" />
          <path d="M73 34 H87 M73 44 H87 M73 54 H87" stroke={color} strokeWidth="1.3" opacity="0.5" />
          <path d="M55 56 A25 25 0 0 0 105 56" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.82" />
          <path d="M80 81 V98 M64 98 H96" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.82" />
          <path d="M40 42 Q34 52 40 62 M120 42 Q126 52 120 62" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <path d="M31 35 Q23 52 31 69 M129 35 Q137 52 129 69" stroke={color} strokeWidth="1.3" strokeLinecap="round" opacity="0.35" />
        </svg>
      );
    case 'studio':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <rect x="28" y="34" width="70" height="48" rx="7" stroke={color} strokeWidth="1.8" opacity="0.86" />
          <path d="M98 48 L128 34 V82 L98 68 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill={color} fillOpacity="0.14" opacity="0.88" />
          <circle cx="52" cy="58" r="10" stroke={color} strokeWidth="1.5" opacity="0.72" />
          <circle cx="52" cy="58" r="3.5" fill={color} opacity="0.9" />
          <path d="M72 48 H86 M72 58 H86 M72 68 H82" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <circle cx="116" cy="24" r="4" fill="#C80000" />
        </svg>
      );
    case 'marigold':
    default:
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M20 26 Q80 78 140 26"
            stroke={color}
            strokeWidth="1.6"
            strokeDasharray="4 4"
            opacity="0.75"
          />
          <circle cx="52" cy="45" r="7" fill={color} opacity="0.85" />
          <circle cx="80" cy="54" r="9" fill={color} opacity="0.92" />
          <circle cx="108" cy="45" r="7" fill={color} opacity="0.85" />
          <path d="M80 63 V86" stroke={color} strokeWidth="1.5" opacity="0.6" />
          <circle cx="80" cy="90" r="4" fill={color} opacity="0.75" />
        </svg>
      );
  }
}

export function PosterArtwork({
  item,
  variant = 'poster',
  showOverlayTitle = false,
  priority = false,
  className = '',
}: PosterArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const imageSrc = variant === 'backdrop' ? item.backdropImage ?? item.posterImage : item.posterImage;
  const shouldRenderImage = Boolean(imageSrc) && !imgFailed;

  if (shouldRenderImage && imageSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#141414] ${className}`}>
        <img
          src={imageSrc}
          alt={`${item.title} (${item.bengaliTitle}) — ${item.format}`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
        {showOverlayTitle && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-10 pb-3 px-3">
            <p className="text-[11px] font-medium text-[#F5C518] tracking-wide truncate">
              {item.bengaliTitle}
            </p>
            <p className="font-display text-sm font-semibold text-[#F5F3EE] leading-tight truncate mt-0.5">
              {item.title}
            </p>
          </div>
        )}
      </div>
    );
  }

  const { gradientFrom, gradientVia, gradientTo, accentHex, motif, tagline } = item.artDirection;

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 34%, ${gradientFrom} 0%, ${gradientVia} 54%, ${gradientTo} 100%)`,
      }}
      role="img"
      aria-label={`${item.title} (${item.bengaliTitle}) artwork`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(rgba(245, 197, 24, 0.22) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between px-3.5 pt-3">
        <span className="text-[10px] font-medium tracking-wider text-[#F5F3EE]/60">
          {item.format}
        </span>
        <span className="text-[10px] font-medium tabular-nums text-[#F5C518]/90">
          {item.year}
        </span>
      </div>

      <div className="relative z-10 mx-auto w-3/4 max-w-[140px] aspect-[4/3] flex items-center justify-center my-auto">
        <MotifGlyph motif={motif} color={accentHex} />
      </div>

      <div className="relative z-10 px-3.5 pb-3.5 pt-6 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
        <p className="text-xs font-semibold text-[#F5C518] leading-snug truncate">
          {item.bengaliTitle}
        </p>
        <p className="font-display text-base font-bold text-[#F5F3EE] leading-tight truncate mt-0.5">
          {item.title}
        </p>
        {variant === 'backdrop' && (
          <p className="text-xs text-[#A8A39A] mt-1 line-clamp-1">{tagline}</p>
        )}
      </div>
    </div>
  );
}
