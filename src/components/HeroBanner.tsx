import { useEffect, useState } from 'react';
import { Check, Database, Download, Info, Play, Plus, Smartphone, Star } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface HeroBannerProps {
  items: MediaItem[];
  watchlistIds: string[];
  isUsingSheet: boolean;
  canInstallApp?: boolean;
  onPlay: (item: MediaItem) => void;
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onOpenSheetSettings: () => void;
  onDownloadAppIcon: () => void;
  onInstallApp?: () => void;
}

export function HeroBanner({
  items,
  watchlistIds,
  isUsingSheet,
  canInstallApp = false,
  onPlay,
  onSelect,
  onToggleWatchlist,
  onOpenSheetSettings,
  onDownloadAppIcon,
  onInstallApp,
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
      className="relative w-full h-[70vh] min-h-[480px] max-h-[680px] overflow-hidden bg-[#0D0D0D]"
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

      {/* Top non-sticky brand wordmark (keeps mobile fixed height well below 15%) */}
      <header className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        <div className="whitespace-nowrap shrink-0">
          <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#B30000] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            chhobighor
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canInstallApp && onInstallApp && (
            <button
              type="button"
              onClick={onInstallApp}
              aria-label="Install chhobighor app"
              className="min-h-[44px] px-3 py-2 rounded-xl bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/12 text-xs font-medium text-[#F5F3EE] inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#F5C518]" aria-hidden="true" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDownloadAppIcon}
            title="Download 512×512 PNG App Icon for Google Play Store"
            aria-label="Download 512x512 PNG App Icon"
            className="min-h-[44px] px-3 py-2 rounded-xl bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/12 text-xs font-medium text-[#D6D1C7] hover:text-[#F5F3EE] inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#B30000]" aria-hidden="true" />
            <span>App Icon</span>
          </button>

          <button
            type="button"
            onClick={onOpenSheetSettings}
            aria-label="Configure Google Sheet movie catalog"
            className="min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/12 text-xs font-medium text-[#F5F3EE] inline-flex items-center gap-1.5 sm:gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[#F5C518]" aria-hidden="true" />
            <span>{isUsingSheet ? 'Sheet Connected' : 'Connect Sheet'}</span>
          </button>
        </div>
      </header>

      {/* Hero foreground content */}
      <div className="relative z-10 h-[calc(100%-56px)] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 flex flex-col justify-end">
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
