import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Database, RefreshCw, RotateCcw, X } from 'lucide-react';
import {
  CSV_TEMPLATE_EXAMPLE,
  CSV_TEMPLATE_HEADER,
} from '../utils/sheetCatalog';

interface SheetSourceModalProps {
  isOpen: boolean;
  sheetUrl: string;
  isLoading: boolean;
  isUsingSheet: boolean;
  loadedCount: number;
  errorMessage: string | null;
  onClose: () => void;
  onConnect: (url: string) => Promise<boolean>;
  onRefresh: () => void;
  onResetToFallback: () => void;
}

export function SheetSourceModal({
  isOpen,
  sheetUrl,
  isLoading,
  isUsingSheet,
  loadedCount,
  errorMessage,
  onClose,
  onConnect,
  onRefresh,
  onResetToFallback,
}: SheetSourceModalProps) {
  const [inputUrl, setInputUrl] = useState(sheetUrl);
  const [copiedHeader, setCopiedHeader] = useState(false);

  useEffect(() => {
    setInputUrl(sheetUrl);
  }, [sheetUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    const ok = await onConnect(inputUrl.trim());
    if (ok) {
      onClose();
    }
  };

  const handleCopyTemplate = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(CSV_TEMPLATE_EXAMPLE);
      }
      setCopiedHeader(true);
      window.setTimeout(() => setCopiedHeader(false), 2000);
    } catch {
      setCopiedHeader(true);
      window.setTimeout(() => setCopiedHeader(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-source-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#161616] border border-white/10 p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag affordance on mobile */}
        <div
          className="sm:hidden w-10 h-1 rounded-full bg-white/20 mx-auto mb-4"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#242119] border border-[#F5C518]/30 text-[#F5C518] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="sheet-source-title"
                className="font-display text-lg font-bold text-[#F5F3EE]"
              >
                Google Sheet Catalog
              </h2>
              <p className="text-xs text-[#9C978E] mt-0.5">
                {isUsingSheet
                  ? `Connected · ${loadedCount} titles loaded from CSV`
                  : 'Using built-in sample Bengali catalog'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog settings"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#9C978E] hover:text-[#F5F3EE] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <label
            htmlFor="google-sheet-csv-url"
            className="block text-xs font-semibold text-[#D6D1C7] mb-1.5"
          >
            Public Google Sheet CSV URL
          </label>
          <input
            id="google-sheet-csv-url"
            type="url"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
            className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#0D0D0D] border border-white/12 text-sm text-[#F5F3EE] placeholder:text-[#66625B] focus:outline-none focus:border-[#F5C518] transition-colors"
          />
          <p className="mt-2 text-xs text-[#9C978E] leading-relaxed">
            In Google Sheets, choose{' '}
            <span className="text-[#D6D1C7]">
              File &rarr; Share &rarr; Publish to web &rarr; Comma-separated values (.csv)
            </span>
            , or paste a public sheet link. Supports public &amp; unlisted YouTube URLs in{' '}
            <span className="text-[#D6D1C7]">VideoURL</span>.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-3 p-3 rounded-xl bg-[#2A1212] border border-[#B30000]/60 text-xs text-[#F7C7C7] leading-relaxed"
            >
              {errorMessage}
            </div>
          )}

          {/* Expected columns reference */}
          <div className="mt-4 p-3.5 rounded-xl bg-[#0D0D0D] border border-white/8">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#D6D1C7]">
                Expected CSV Columns
              </span>
              <button
                type="button"
                onClick={handleCopyTemplate}
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#F5C518] hover:bg-[#1E1E1E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedHeader ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Copied Template
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy Sample CSV
                  </>
                )}
              </button>
            </div>
            <p className="mt-1.5 text-xs font-mono text-[#A8A39A] break-all leading-relaxed">
              {CSV_TEMPLATE_HEADER}
            </p>
          </div>

          {/* Primary actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={isLoading || !inputUrl.trim()}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] disabled:opacity-50 disabled:cursor-not-allowed text-[#0D0D0D] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isLoading ? 'Loading Sheet...' : 'Load Google Sheet'}
            </button>

            {isUsingSheet && (
              <>
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isLoading}
                  className="min-h-[48px] px-4 py-3 rounded-xl bg-[#1E1E1E] hover:bg-[#262626] border border-white/10 text-[#F5F3EE] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  Sync
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetToFallback();
                    setInputUrl('');
                    onClose();
                  }}
                  className="min-h-[48px] px-4 py-3 rounded-xl bg-[#1E1E1E] hover:bg-[#2A1717] border border-white/10 text-[#D6D1C7] hover:text-[#F5F3EE] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Use Sample Movies
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
