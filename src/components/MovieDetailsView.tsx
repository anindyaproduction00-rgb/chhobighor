import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Play,
  Plus,
  Share2,
  Star,
} from 'lucide-react';
import type { Episode, MediaItem } from '../types/media';
import { PosterArtwork } from './PosterArtwork';
import { TrailerPlayer } from './TrailerPlayer';
import { CarouselRow } from './CarouselRow';

interface MovieDetailsViewProps {
  item: MediaItem;
  catalog: MediaItem[];
  autoPlayPreview?: boolean;
  watchlistIds: string[];
  onBack: () => void;
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
}

export function MovieDetailsView({
  item,
  catalog,
  autoPlayPreview = false,
  watchlistIds,
  onBack,
  onSelect,
  onToggleWatchlist,
}: MovieDetailsViewProps) {
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(
    item.episodes?.[0] ?? null
  );
  const [playSignal, setPlaySignal] = useState(autoPlayPreview);
  const [playNonce, setPlayNonce] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const playerAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveEpisode(item.episodes?.[0] ?? null);
    setPlaySignal(autoPlayPreview);
    setPlayNonce(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [item.id, autoPlayPreview]);

  const isInWatchlist = watchlistIds.includes(item.id);

  const handlePlayClick = (ep?: Episode) => {
    if (ep) {
      setActiveEpisode(ep);
    }
    setPlaySignal(true);
    setPlayNonce((prev) => prev + 1);
    playerAnchorRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleShare = async () => {
    const shareText = `${item.title} (${item.bengaliTitle}) on chhobighor`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    }
  };

  const similarTitles = catalog
    .filter(
      (candidate) =>
        candidate.id !== item.id &&
        candidate.categories.some((cat) => item.categories.includes(cat))
    )
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-28">
      {/* Compact top navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] pr-4 pl-2 rounded-xl bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>

        <span className="font-display text-sm font-semibold text-[#A8A39A] truncate">
          {item.format}
        </span>

        <button
          type="button"
          onClick={handleShare}
          aria-label={`Copy share title for ${item.title}`}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#161616] hover:bg-[#222222] border border-white/10 text-[#F5F3EE] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">
            {copiedNotice ? 'Copied' : 'Share'}
          </span>
        </button>
      </div>

      {/* Built-in Video Player Preview stage */}
      <div
        ref={playerAnchorRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-1"
      >
        <TrailerPlayer
          item={
            item.status === 'Upcoming' && item.promoUrl
              ? { ...item, videoUrl: item.promoUrl }
              : item
          }
          autoPlay={playSignal}
          playNonce={playNonce}
          activeEpisode={activeEpisode}
        />
      </div>

      {/* Main Details Content: Poster + Info + Cast */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left column: Vertical Poster + Primary Actions */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-row sm:flex-row lg:flex-col gap-4 sm:gap-6 items-start">
            <div className="w-28 sm:w-36 lg:w-full shrink-0 aspect-[2/3] rounded-xl overflow-hidden border border-white/10 bg-[#161616]">
              <PosterArtwork
                item={item}
                variant="poster"
                priority
                className="w-full h-full"
              />
            </div>

            <div className="flex-1 lg:w-full min-w-0">
              {/* Mobile/Tablet Title & quick meta next to poster */}
              <div className="lg:hidden">
                <p className="text-xs sm:text-sm font-medium text-[#F5C518]">
                  {item.bengaliTitle}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] leading-tight mt-0.5 [text-wrap:balance]">
                  {item.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A39A]">
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#F5C518] font-semibold">
                    <Star
                      className="w-3.5 h-3.5 fill-[#F5C518] text-[#F5C518]"
                      aria-hidden="true"
                    />
                    {item.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.ageRating}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D6D1C7]">
                  <Clock className="w-3.5 h-3.5 text-[#9C978E]" aria-hidden="true" />
                  <span>{item.duration}</span>
                </div>
                <p className="mt-1.5 text-xs text-[#9C978E]">
                  {item.genres.join(' · ')}
                </p>
              </div>

              {/* Action buttons */}
              <div className="mt-4 lg:mt-0 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePlayClick()}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] active:scale-[0.98] text-[#0D0D0D] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-[#0D0D0D]" aria-hidden="true" />
                  {item.status === 'Upcoming'
                    ? playSignal
                      ? 'Restart Promo'
                      : 'Watch Promo'
                    : item.videoUrl
                      ? playSignal
                        ? 'Restart Video'
                        : 'Play Now'
                      : playSignal
                        ? 'Restart Preview'
                        : 'Play Preview'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(item.id)}
                  aria-pressed={isInWatchlist}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-display font-semibold text-sm inline-flex items-center justify-center gap-2 border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C518] whitespace-nowrap cursor-pointer ${
                    isInWatchlist
                      ? 'bg-[#F5C518]/15 border-[#F5C518]/60 text-[#F5C518]'
                      : 'bg-[#161616] border-white/12 text-[#F5F3EE] hover:bg-[#202020]'
                  }`}
                >
                  {isInWatchlist ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Saved in Watchlist
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Add to Watchlist
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Full Desktop Header, Synopsis, Credits, Cast & Episodes */}
          <div className="lg:col-span-8 xl:col-span-9 min-w-0">
            {/* Desktop Title & Metadata */}
            <div className="hidden lg:block pb-6 border-b border-white/8">
              {item.status === 'Upcoming' && (
                <div className="mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-display font-bold tracking-wider uppercase bg-gradient-to-r from-[#C80000] to-[#9E0000] text-[#FFF8EB] border border-[#F5C518]/45">
                    UPCOMING
                  </span>
                  {item.releaseDate && (
                    <span className="text-xs font-medium text-[#F5C518]">
                      {item.releaseDate}
                    </span>
                  )}
                </div>
              )}
              <p className="text-base font-medium text-[#F5C518]">
                {item.bengaliTitle}
              </p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#F5F3EE] leading-tight mt-1 [text-wrap:balance]">
                {item.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#D6D1C7]">
                <span className="inline-flex items-center gap-1 tabular-nums text-[#F5C518] font-semibold">
                  <Star
                    className="w-4 h-4 fill-[#F5C518] text-[#F5C518]"
                    aria-hidden="true"
                  />
                  {item.rating.toFixed(1)}
                </span>
                <span aria-hidden="true" className="text-[#5C5852]">
                  ·
                </span>
                <span className="tabular-nums">{item.year}</span>
                <span aria-hidden="true" className="text-[#5C5852]">
                  ·
                </span>
                <span>{item.duration}</span>
                <span aria-hidden="true" className="text-[#5C5852]">
                  ·
                </span>
                <span>{item.ageRating}</span>
                <span aria-hidden="true" className="text-[#5C5852]">
                  ·
                </span>
                <span className="text-[#A8A39A]">{item.genres.join(' / ')}</span>
              </div>
            </div>

            {/* Synopsis */}
            <section className="pt-2 lg:pt-6" aria-labelledby="synopsis-heading">
              <h2
                id="synopsis-heading"
                className="font-display text-base font-bold text-[#F5F3EE]"
              >
                Synopsis
              </h2>
              <p className="mt-2 text-[15px] text-[#CFCAC0] leading-relaxed max-w-3xl">
                {item.synopsis}
              </p>

              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-white/8 text-sm">
                <div>
                  <dt className="text-xs text-[#8C877E]">Director</dt>
                  <dd className="text-[#F5F3EE] font-medium mt-0.5">
                    {item.director}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#8C877E]">Audio &amp; Subtitles</dt>
                  <dd className="text-[#F5F3EE] font-medium mt-0.5">
                    {item.audioLanguages}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Cast List */}
            <section className="mt-7" aria-labelledby="cast-heading">
              <h2
                id="cast-heading"
                className="font-display text-base font-bold text-[#F5F3EE] mb-3.5"
              >
                Cast
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {item.cast.map((member) => (
                  <div
                    key={`${member.name}-${member.role}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#161616] border border-white/8"
                  >
                    <div
                      className="w-10 h-10 rounded-full bg-[#242119] border border-[#F5C518]/30 text-[#F5C518] font-display font-bold text-xs flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F5F3EE] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#9C978E] truncate">
                        {member.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Episodes list for Web Series */}
            {item.episodes && item.episodes.length > 0 && (
              <section className="mt-8" aria-labelledby="episodes-heading">
                <div className="flex items-baseline justify-between mb-3.5">
                  <h2
                    id="episodes-heading"
                    className="font-display text-base font-bold text-[#F5F3EE]"
                  >
                    Episodes
                  </h2>
                  <span className="text-xs text-[#9C978E] tabular-nums">
                    Season 1 · {item.episodes.length} Previews
                  </span>
                </div>

                <div className="divide-y divide-white/8 border-y border-white/8">
                  {item.episodes.map((ep) => {
                    const isSelected = activeEpisode?.number === ep.number;
                    return (
                      <button
                        key={ep.number}
                        type="button"
                        onClick={() => handlePlayClick(ep)}
                        className={`w-full text-left py-4 px-3 -mx-3 rounded-xl flex items-start gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] ${
                          isSelected
                            ? 'bg-[#1A1812]'
                            : 'hover:bg-[#161616]'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                            isSelected
                              ? 'bg-[#F5C518] border-[#F5C518] text-[#0D0D0D]'
                              : 'bg-[#1D1D1D] border-white/10 text-[#F5F3EE]'
                          }`}
                        >
                          <Play
                            className="w-4 h-4 fill-current translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="font-display text-sm font-semibold text-[#F5F3EE] truncate">
                              {ep.number}. {ep.title}
                            </p>
                            <span className="text-xs text-[#9C978E] tabular-nums shrink-0">
                              {ep.duration}
                            </span>
                          </div>
                          <p className="text-xs text-[#F5C518]/85 mt-0.5">
                            {ep.bengaliTitle}
                          </p>
                          <p className="text-xs sm:text-sm text-[#A8A39A] mt-1 leading-relaxed">
                            {ep.summary}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* More Like This row */}
      {similarTitles.length > 0 && (
        <div className="mt-10 pt-6 border-t border-white/8">
          <CarouselRow
            title="More Like This"
            bengaliSubtitle="আপনার আরও ভালো লাগতে পারে"
            items={similarTitles}
            watchlistIds={watchlistIds}
            onSelect={onSelect}
            onToggleWatchlist={onToggleWatchlist}
          />
        </div>
      )}
    </div>
  );
}
