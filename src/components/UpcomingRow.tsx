import { useMemo, useRef, useState } from 'react';
import { Calendar, Check, ChevronLeft, ChevronRight, Play, Plus } from 'lucide-react';
import type { MediaItem, UpcomingFilterCategory } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface UpcomingRowProps {
  items: MediaItem[];
  watchlistIds: string[];
  onSelect: (item: MediaItem) => void;
  onWatchPromo: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

type FilterOption = 'all' | UpcomingFilterCategory;

const UPCOMING_FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'movies', label: 'Movies' },
  { id: 'short-films', label: 'Short Films' },
  { id: 'podcasts', label: 'Podcasts' },
  { id: 'interviews', label: 'Interviews' },
];

function getItemUpcomingType(item: MediaItem): UpcomingFilterCategory {
  if (item.upcomingType) return item.upcomingType;
  if (item.format === 'Podcast' || item.categories.includes('podcasts')) {
    return 'podcasts';
  }
  if (item.format === 'Interview' || item.categories.includes('interviews')) {
    return 'interviews';
  }
  if (item.format === 'Short Film' || item.categories.includes('short-films')) {
    return 'short-films';
  }
  return 'movies';
}

export function UpcomingRow({
  items,
  watchlistIds,
  onSelect,
  onWatchPromo,
  onToggleWatchlist,
}: UpcomingRowProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const scrollerRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return items;
    return items.filter((item) => getItemUpcomingType(item) === activeFilter);
  }, [items, activeFilter]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const node = scrollerRef.current;
    if (!node) return;
    const distance = Math.max(node.clientWidth * 0.78, 280);
    node.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  if (items.length === 0) return null;

  return (
    <section
      id="section-upcoming"
      aria-label="Upcoming Releases"
      className="py-5 sm:py-7 scroll-mt-4"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-1.5 h-5 rounded-full bg-gradient-to-b from-[#C80000] to-[#F5C518] shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F5F3EE] truncate">
                Upcoming
              </h2>
            </div>
            <p className="text-xs text-[#9C978E] mt-0.5 truncate">
              শীঘ্রই আসছে · প্রোমো দেখুন
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Scroll Upcoming left"
              className="w-10 h-10 rounded-full bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Scroll Upcoming right"
              className="w-10 h-10 rounded-full bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Category filter bar for Upcoming releases */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3.5"
          role="tablist"
          aria-label="Filter upcoming titles by category"
        >
          {UPCOMING_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] ${
                  isActive
                    ? 'bg-[#C80000] text-[#FFF8EB] font-semibold border border-[#F5C518]/45 shadow-[0_0_14px_rgba(200,0,0,0.35)]'
                    : 'bg-[#161616] text-[#C8C3B9] hover:bg-[#202020] hover:text-[#F5F3EE] border border-white/8'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#151515] border border-white/8 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-[#A8A39A]">
              No upcoming releases in this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#222222] hover:bg-[#2C2C2C] text-xs font-display font-semibold text-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Show All Upcoming
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] pb-2"
        >
          {filteredItems.map((item) => {
            const isSaved = watchlistIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="group relative shrink-0 snap-start w-[244px] sm:w-[272px] lg:w-[292px] rounded-2xl bg-[#141414] border border-white/10 overflow-hidden flex flex-col transition-colors duration-200 hover:border-[#C80000]/55"
              >
                {/* Clickable Artwork Area */}
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="relative w-full aspect-[16/10] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F5C518] overflow-hidden block"
                >
                  <PosterArtwork
                    item={item}
                    variant="backdrop"
                    className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-black/25 to-black/45"
                    aria-hidden="true"
                  />

                  {/* Top-left Crimson/Gold UPCOMING Badge */}
                  <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-display font-bold tracking-wider uppercase bg-gradient-to-r from-[#C80000] to-[#9E0000] text-[#FFF8EB] border border-[#F5C518]/50 shadow-md">
                      UPCOMING
                    </span>
                  </div>

                  {/* Bottom-left Release Date tag */}
                  {item.releaseDate && (
                    <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center gap-1.5 text-[11px] font-medium text-[#F5C518]">
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.releaseDate}</span>
                    </div>
                  )}
                </button>

                {/* Quick Watchlist Button (44px accessible hitbox) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchlist(item.id);
                  }}
                  aria-label={
                    isSaved
                      ? `Remove ${item.title} from Watchlist`
                      : `Add ${item.title} to Watchlist`
                  }
                  aria-pressed={isSaved}
                  className="absolute top-0.5 right-0.5 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded-full"
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors duration-150 ${
                      isSaved
                        ? 'bg-[#F5C518] border-[#F5C518] text-[#0D0D0D]'
                        : 'bg-black/65 border-white/15 text-[#F5F3EE] hover:bg-black/85'
                    }`}
                  >
                    {isSaved ? (
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {/* Card Details & Watch Promo CTA */}
                <div className="p-3.5 pt-2.5 flex-1 flex flex-col justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded"
                  >
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#F5F3EE] leading-snug truncate group-hover:text-[#F5C518] transition-colors">
                      {item.title}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#9C978E] truncate">
                      <span className="text-[#D6D1C7] font-medium shrink-0">
                        {item.format}
                      </span>
                      <span aria-hidden="true" className="text-[#5C5852]">
                        ·
                      </span>
                      <span className="truncate">{item.genres[0]}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onWatchPromo(item)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#C80000] to-[#A60000] hover:from-[#DC0A0A] hover:to-[#B80000] active:scale-[0.98] text-[#FFF8EB] font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 border border-[#F5C518]/30 shadow-md transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Watch Promo
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
