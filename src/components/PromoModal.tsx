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
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-[#121212] border border-white/12 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 pt-4 pb-3 border-b border-white/8">
          <div className="min-w-0">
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
              className="mt-1.5 font-display text-lg sm:text-xl font-bold text-[#F5F3EE] truncate"
            >
              {item.title}
            </h2>
            {item.bengaliTitle && item.bengaliTitle !== item.title && (
              <p className="text-xs text-[#A8A39A] truncate">{item.bengaliTitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close promo player"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B1B1B] hover:bg-[#262626] border border-white/10 text-[#F5F3EE] flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Inline Promo Video Player */}
        <div className="p-3 sm:p-5 bg-[#0A0A0A]">
          <TrailerPlayer item={promoMedia} autoPlay={true} />
        </div>

        {/* Footer Info & Details CTA */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#121212] border-t border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#CFCAC0] line-clamp-2 flex-1">
            {item.synopsis}
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewDetails(item);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1E1E1E] hover:bg-[#282828] border border-white/12 text-[#F5F3EE] font-display font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            Full Details
            <ChevronRight className="w-4 h-4 text-[#F5C518]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
