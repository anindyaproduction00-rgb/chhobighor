import { useEffect } from 'react';
import { Calendar, ChevronRight, X } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { TrailerPlayer } from './TrailerPlayer';

interface PromoModalProps {
  item: MediaItem;
  onClose: () => void;
  onViewDetails: (item: MediaItem) => void;
}

export function PromoModal({ item, onClose, onViewDetails }: PromoModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const promoMedia: MediaItem = {
    ...item,
    videoUrl: item.promoUrl || item.videoUrl,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-modal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-6 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto bg-[#080808] border border-white/12 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Separate #080808 header bar above the video frame (never overlaps the iframe) */}
        <div className="flex items-center justify-between gap-3 px-3.5 sm:px-5 py-3 bg-[#080808] border-b border-white/10 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-display font-bold tracking-wider uppercase bg-gradient-to-r from-[#C80000] to-[#9E0000] text-[#FFF8EB] border border-[#F5C518]/45">
                UPCOMING PROMO
              </span>
              {item.releaseDate && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F5C518]">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.releaseDate}
                </span>
              )}
              <span className="text-xs text-[#9C978E]">{item.format}</span>
            </div>
            <h2
              id="promo-modal-title"
              className="mt-1 font-display text-base sm:text-lg font-bold text-[#F5F3EE] truncate"
            >
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close promo player"
            className="min-w-[44px] min-h-[44px] px-3 rounded-lg bg-[#161616] hover:bg-[#242424] border border-white/12 text-[#F5F3EE] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>

        {/* Unobstructed inline #080808 video stage */}
        <div className="w-full bg-[#080808] py-2 sm:py-3 flex items-center justify-center shrink-0">
          <TrailerPlayer item={promoMedia} autoPlay={true} />
        </div>

        {/* Separate footer info & Details CTA below the video frame */}
        <div className="px-3.5 sm:px-5 py-3 bg-[#080808] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <p className="text-xs sm:text-sm text-[#CFCAC0] line-clamp-2 flex-1">
            {item.synopsis}
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewDetails(item);
            }}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#161616] hover:bg-[#242424] border border-white/12 text-[#F5F3EE] font-display font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            Full Details
            <ChevronRight className="w-4 h-4 text-[#F5C518]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
