import { useMemo, useState } from 'react';
import { Check, Plus, Search as SearchIcon, Star, X } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';

interface SearchViewProps {
  catalog: MediaItem[];
  watchlistIds: string[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

type FilterKey =
  | 'all'
  | 'upcoming'
  | 'short-films'
  | 'movies'
  | 'podcasts'
  | 'interviews'
  | 'thrillers'
  | 'comedy';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Titles' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'short-films', label: 'Short Films' },
  { key: 'movies', label: 'Movies' },
  { key: 'podcasts', label: 'Podcasts' },
  { key: 'interviews', label: 'Interviews' },
  { key: 'thrillers', label: 'Thrillers' },
  { key: 'comedy', label: 'Comedy' },
];

export function SearchView({
  catalog,
  watchlistIds,
  onSelect,
  onToggleWatchlist,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'upcoming'
          ? item.status === 'Upcoming' || item.categories.includes('upcoming')
          : item.categories.includes(activeFilter));

      if (!matchesFilter) return false;
      if (!trimmed) return true;

      const haystack = [
        item.title,
        item.bengaliTitle,
        item.director,
        item.format,
        item.releaseDate || '',
        ...item.genres,
        ...item.cast.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(trimmed);
    });
  }, [catalog, query, activeFilter]);

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <header>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F3EE]">
            Search
          </h1>
          <p className="text-sm text-[#9C978E] mt-1">
            Find Bengali movies, originals, directors, and cast
          </p>
        </header>

        {/* Search input */}
        <div className="mt-5 relative">
          <SearchIcon
            className="w-5 h-5 text-[#9C978E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, actor, or genre (e.g. Chhayabaji, Abir, Thriller)"
            aria-label="Search movies and web series"
            className="w-full min-h-[52px] pl-12 pr-12 rounded-xl bg-[#161616] border border-white/10 text-sm sm:text-base text-[#F5F3EE] placeholder:text-[#706C64] focus:outline-none focus:border-[#F5C518] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#9C978E] hover:text-[#F5F3EE] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Interactive filter bar */}
        <div
          className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Filter catalog by category"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.key)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] ${
                  isActive
                    ? 'bg-[#F5C518] text-[#0D0D0D] font-semibold'
                    : 'bg-[#161616] text-[#C8C3B9] hover:bg-[#202020] hover:text-[#F5F3EE] border border-white/8'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Result count */}
        <div className="mt-6 mb-4 flex items-center justify-between text-xs text-[#9C978E]">
          <span className="tabular-nums">
            {results.length} {results.length === 1 ? 'title' : 'titles'} available
          </span>
          {(query || activeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('all');
              }}
              className="text-[#F5C518] hover:underline font-medium cursor-pointer py-1 px-2"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Results Grid */}
        {results.length === 0 ? (
          <div className="mt-12 py-14 px-6 text-center rounded-2xl bg-[#161616] border border-white/8">
            <p className="font-display text-lg font-semibold text-[#F5F3EE]">
              No matching titles found
            </p>
            <p className="text-sm text-[#9C978E] mt-1.5 max-w-sm mx-auto">
              Try searching for another Bengali movie, actor name, or switch back to all titles.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('all');
              }}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] text-[#0D0D0D] font-display font-bold text-sm cursor-pointer transition-colors"
            >
              Show All Titles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {results.map((item) => {
              const isSaved = watchlistIds.includes(item.id);
              return (
                <article key={item.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] rounded-xl block"
                  >
                    <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden border border-white/8 bg-[#161616] transition-transform duration-200 ease-out group-hover:scale-[1.02] group-active:scale-[0.98]">
                      <PosterArtwork
                        item={item}
                        variant="poster"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="mt-2.5 px-0.5">
                      <h2 className="font-display text-sm font-semibold text-[#F5F3EE] truncate group-hover:text-[#F5C518] transition-colors">
                        {item.title}
                      </h2>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#9C978E] truncate">
                        <span className="truncate">{item.format}</span>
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
                      className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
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
        )}
      </div>
    </div>
  );
}
