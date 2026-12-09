import { useEffect, useState } from 'react';
import { Check, Info, Play, Plus, Star } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface HeroBannerProps {
  items: MediaItem[];
  watchlistIds: string[];
  onPlay: (item: MediaItem) => void;
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export function HeroBanner({
  items,
  watchlistIds,
  onPlay,
  onSelect,
  onToggleWatchlist,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [items]);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 9000);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused]);

  const current = items[activeIndex] ?? items[0];
  if (!current) return null;

  const isInWatchlist = watchlistIds.includes(current.id);

  return (
    <section
      aria-label="Featured spotlight"
      className="relative w-full h-[70vh] min-h-[480px] max-h-[680px] overflow-hidden bg-[#0D0D0D] flex flex-col"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background cinematic artwork */}
      <div className="absolute inset-0">
        <PosterArtwork
          key={current.id}
          item={current}
          variant="backdrop"
          priority
          className="w-full h-full transition-opacity duration-500"
        />
        {/* Measured scrims ensuring >= 4.5:1 text contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/55 to-black/40"
          aria-hidden="true"
        />
        <div
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/90 via-[#0D0D0D]/40 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Minimal studio-grade top header showing only the seamlessly blended official Chhobighor emblem */}
      <header className="relative w-full bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 flex items-center">
          <div
            className="relative h-[64px] sm:h-[82px] w-auto aspect-square overflow-hidden bg-transparent border-0 shadow-none p-0 select-none shrink-0 flex items-center justify-center mix-blend-lighten"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle, black 58%, transparent 92%)',
              maskImage: 'radial-gradient(circle, black 58%, transparent 92%)',
            }}
          >
            <img
              src="/logo.png"
              alt="Chhobighor"
              className="h-full w-auto object-contain scale-[1.48] mix-blend-lighten pointer-events-none"
              style={{
                WebkitMaskImage:
                  'radial-gradient(circle, black 58%, transparent 92%)',
                maskImage:
                  'radial-gradient(circle, black 58%, transparent 92%)',
              }}
              loading="eager"
            />
          </div>
        </div>
      </header>

      {/* Hero foreground content */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 flex flex-col justify-end">
        <div className="max-w-xl">
          <p className="text-sm sm:text-base font-medium text-[#F5C518] tracking-wide">
            {current.bengaliTitle}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F3EE] leading-[1.06] mt-1 [text-wrap:balance]">
            {current.title}
          </h1>

          {/* Unboxed clean metadata line */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#D6D1C7]">
            <span>{current.format}</span>
            <span aria-hidden="true" className="text-[#706C64]">
              ·
            </span>
            <span className="tabular-nums">{current.year}</span>
            <span aria-hidden="true" className="text-[#706C64]">
              ·
            </span>
            <span>{current.genres.slice(0, 2).join(', ')}</span>
            <span aria-hidden="true" className="text-[#706C64]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[#F5C518] font-semibold">
              <Star className="w-3.5 h-3.5 fill-[#F5C518] text-[#F5C518]" aria-hidden="true" />
              {current.rating.toFixed(1)}
            </span>
          </div>

          <p className="mt-3 text-sm sm:text-[15px] text-[#C8C3B9] leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-lg">
            {current.synopsis}
          </p>

          {/* Primary Play & Watchlist CTAs (48px touch targets) */}
          <div className="mt-5 flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => onPlay(current)}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] active:scale-[0.98] text-[#0D0D0D] font-display font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-[#0D0D0D]" aria-hidden="true" />
              {current.videoUrl ? 'Play Now' : 'Play Preview'}
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(current.id)}
              aria-pressed={isInWatchlist}
              className={`min-h-[48px] px-5 py-3 rounded-xl font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer ${
                isInWatchlist
                  ? 'bg-[#F5C518]/15 border-[#F5C518]/60 text-[#F5C518]'
                  : 'bg-[#161616]/85 border-white/15 text-[#F5F3EE] hover:bg-[#222222]'
              }`}
            >
              {isInWatchlist ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  In Watchlist
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Watchlist
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelect(current)}
              aria-label={`View details for ${current.title}`}
              className="min-h-[48px] min-w-[48px] px-4 py-3 rounded-xl bg-[#161616]/75 hover:bg-[#222222] border border-white/12 text-[#F5F3EE] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Info className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Details</span>
            </button>
          </div>
        </div>

        {/* Hero slide selector bars */}
        {items.length > 1 && (
          <div
            className="mt-6 flex items-center gap-2"
            role="tablist"
            aria-label="Featured spotlight titles"
          >
            {items.map((slide, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Show featured title ${slide.title}`}
                  onClick={() => setActiveIndex(index)}
                  className="py-3 px-0.5 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      isSelected ? 'w-9 bg-[#F5C518]' : 'w-4 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
