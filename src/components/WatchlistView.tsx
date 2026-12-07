import { Bookmark, Play, Star, Trash2 } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface WatchlistViewProps {
  catalog: MediaItem[];
  watchlistIds: string[];
  onPlay: (item: MediaItem) => void;
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onExploreHome: () => void;
}

export function WatchlistView({
  catalog,
  watchlistIds,
  onPlay,
  onSelect,
  onToggleWatchlist,
  onExploreHome,
}: WatchlistViewProps) {
  const savedItems = watchlistIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item): item is MediaItem => Boolean(item));

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <header className="flex items-end justify-between gap-4 pb-5 border-b border-white/8">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EE]">
              My Watchlist
            </h1>
            <p className="text-sm text-[#9C978E] mt-1">
              আমার তালিকা ·{' '}
              <span className="tabular-nums">
                {savedItems.length} {savedItems.length === 1 ? 'title' : 'titles'} saved
              </span>
            </p>
          </div>
        </header>

        {savedItems.length === 0 ? (
          <div className="mt-12 py-16 px-6 text-center rounded-2xl bg-[#161616] border border-white/8 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#242119] border border-[#F5C518]/30 text-[#F5C518] flex items-center justify-center mx-auto">
              <Bookmark className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#F5F3EE] mt-4">
              Your watchlist is empty
            </h2>
            <p className="text-sm text-[#9C978E] mt-2 leading-relaxed">
              Save Bengali thrillers, comedies, and short films to keep them ready for your next evening watch.
            </p>
            <button
              type="button"
              onClick={onExploreHome}
              className="mt-6 min-h-[48px] px-6 py-3 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] text-[#0D0D0D] font-display font-bold text-sm transition-colors cursor-pointer"
            >
              Browse Originals
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {savedItems.map((item) => (
              <article
                key={item.id}
                className="flex gap-4 p-3.5 rounded-2xl bg-[#161616] border border-white/8 items-stretch"
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  aria-label={`Open details for ${item.title}`}
                  className="w-24 sm:w-28 shrink-0 aspect-[2/3] rounded-xl overflow-hidden border border-white/8 bg-[#121212] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
                >
                  <PosterArtwork
                    item={item}
                    variant="poster"
                    className="w-full h-full"
                  />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className="text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] rounded max-w-full"
                    >
                      <p className="text-xs font-medium text-[#F5C518] truncate">
                        {item.bengaliTitle}
                      </p>
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#F5F3EE] group-hover:text-[#F5C518] transition-colors truncate mt-0.5">
                        {item.title}
                      </h2>
                    </button>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9C978E]">
                      <span>{item.format}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 tabular-nums text-[#D6D1C7]">
                        <Star
                          className="w-3 h-3 fill-[#F5C518] text-[#F5C518]"
                          aria-hidden="true"
                        />
                        {item.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs sm:text-sm text-[#A8A39A] line-clamp-2 leading-relaxed">
                      {item.synopsis}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPlay(item)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] text-[#0D0D0D] font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-[#0D0D0D]" aria-hidden="true" />
                      Play
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWatchlist(item.id)}
                      aria-label={`Remove ${item.title} from Watchlist`}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1E1E1E] hover:bg-[#282222] border border-white/10 text-[#C8C3B9] hover:text-[#F5F3EE] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
