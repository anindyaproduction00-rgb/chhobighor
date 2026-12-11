import { useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Star } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface CarouselRowProps {
  sectionId?: string;
  title: string;
  bengaliSubtitle: string;
  items: MediaItem[];
  watchlistIds: string[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export function CarouselRow({
  sectionId,
  title,
  bengaliSubtitle,
  items,
  watchlistIds,
  onSelect,
  onToggleWatchlist,
}: CarouselRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const node = scrollerRef.current;
    if (!node) return;
    const distance = Math.max(node.clientWidth * 0.78, 280);
    node.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id={sectionId}
      aria-label={title}
      className="py-5 sm:py-6 scroll-mt-4"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F5F3EE] truncate">
              {title}
            </h2>
            <p className="text-xs text-[#9C978E] mt-0.5 truncate">{bengaliSubtitle}</p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Scroll ${title} left`}
              className="w-10 h-10 rounded-full bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Scroll ${title} right`}
              className="w-10 h-10 rounded-full bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] pb-2"
      >
        {items.map((item) => {
          const isSaved = watchlistIds.includes(item.id);
          return (
            <article
              key={item.id}
              className="group relative shrink-0 snap-start w-[144px] sm:w-[172px] lg:w-[196px]"
            >
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] rounded-xl cursor-pointer block"
              >
                <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden border border-white/8 bg-[#161616] transition-transform duration-200 ease-out group-hover:scale-[1.025] group-active:scale-[0.98]">
                  <PosterArtwork
                    item={item}
                    variant="poster"
                    className="w-full h-full"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-200"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-2.5 px-0.5">
                  <h3 className="font-display text-sm font-semibold text-[#F5F3EE] leading-snug truncate group-hover:text-[#F5C518] transition-colors duration-150">
                    {item.title}
                  </h3>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#9C978E] truncate">
                    <span className="truncate">{item.genres[0]}</span>
                    <span aria-hidden="true" className="text-[#5C5852]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-0.5 tabular-nums text-[#D6D1C7] shrink-0">
                      <Star
                        className="w-3 h-3 fill-[#F5C518] text-[#F5C518]"
                        aria-hidden="true"
                      />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
              </button>

              {/* Quick watchlist toggle on poster top-right (44px accessible hitbox) */}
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
                className="absolute top-1 right-1 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded-full"
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors duration-150 ${
                    isSaved
                      ? 'bg-[#F5C518] border-[#F5C518] text-[#0D0D0D]'
                      : 'bg-black/60 border-white/15 text-[#F5F3EE] hover:bg-black/80'
                  }`}
                >
                  {isSaved ? (
                    <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
