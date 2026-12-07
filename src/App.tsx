import { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff, X } from 'lucide-react';
import { CATALOG, CATEGORY_SECTIONS } from './data/catalog';
import type { MediaItem } from './types/media';
import { HeroBanner } from './components/HeroBanner';
import { CarouselRow } from './components/CarouselRow';
import { MovieDetailsView } from './components/MovieDetailsView';
import { SearchView } from './components/SearchView';
import { WatchlistView } from './components/WatchlistView';
import { BottomNav, type NavTab } from './components/BottomNav';
import { SheetSourceModal } from './components/SheetSourceModal';
import { SplashScreen } from './components/SplashScreen';
import {
  DEFAULT_GOOGLE_SHEET_CSV_URL,
  SHEET_URL_STORAGE_KEY,
  fetchGoogleSheetCatalog,
} from './utils/sheetCatalog';
import {
  downloadPlayStoreIcon512,
  initializeDynamicPwaIconsAndManifest,
} from './utils/appIcon';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

const WATCHLIST_STORAGE_KEY = 'chhobighor_watchlist_v1';
const DEFAULT_WATCHLIST = ['chhayabaji', 'shesh-tram'];

function loadWatchlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_WATCHLIST;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((entry): entry is string => typeof entry === 'string');
    }
    return DEFAULT_WATCHLIST;
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

function loadSavedSheetUrl(): string {
  try {
    const saved = window.localStorage.getItem(SHEET_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // Ignore storage read restrictions
  }
  return DEFAULT_GOOGLE_SHEET_CSV_URL;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [autoPlayPreview, setAutoPlayPreview] = useState(false);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => loadWatchlist());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showIOSInstallGuide, setShowIOSInstallGuide] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  // Google Sheet CSV catalog state (falls back seamlessly to sample CATALOG)
  const [sheetUrl, setSheetUrl] = useState<string>(() => loadSavedSheetUrl());
  const [sheetItems, setSheetItems] = useState<MediaItem[] | null>(null);
  const [isSheetLoading, setIsSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);

  const catalog = sheetItems && sheetItems.length > 0 ? sheetItems : CATALOG;
  const isUsingSheet = Boolean(sheetItems && sheetItems.length > 0);

  // Dynamically generate 192x192 & 512x512 Canvas PNG icons, favicon, PWA manifest, and register SW
  useEffect(() => {
    void initializeDynamicPwaIconsAndManifest();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker registration may be restricted in sandboxed preview iframes
      });
    }
  }, []);

  const loadFromGoogleSheet = useCallback(async (urlToLoad: string): Promise<boolean> => {
    setIsSheetLoading(true);
    setSheetError(null);
    try {
      const { normalizedUrl, items } = await fetchGoogleSheetCatalog(urlToLoad);
      setSheetItems(items);
      setSheetUrl(normalizedUrl);
      try {
        window.localStorage.setItem(SHEET_URL_STORAGE_KEY, normalizedUrl);
      } catch {
        // Ignore storage write errors
      }
      setToastMessage(`Loaded ${items.length} titles from Google Sheet`);
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load Google Sheet CSV. Showing sample movies instead.';
      setSheetError(message);
      return false;
    } finally {
      setIsSheetLoading(false);
    }
  }, []);

  // Auto-load configured Google Sheet CSV on startup if a link is set
  useEffect(() => {
    const initialUrl = loadSavedSheetUrl();
    if (initialUrl) {
      void loadFromGoogleSheet(initialUrl);
    }
  }, [loadFromGoogleSheet]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WATCHLIST_STORAGE_KEY,
        JSON.stringify(watchlistIds)
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [watchlistIds]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleDownloadAppIcon = useCallback(async () => {
    await downloadPlayStoreIcon512();
    setToastMessage('Downloaded 512×512 PNG Play Store app icon');
  }, []);

  const handleInstallApp = useCallback(async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setToastMessage('Installing chhobighor on your device');
      }
    } else if (isIOS) {
      setShowIOSInstallGuide(true);
    }
  }, [isInstallable, isIOS, install]);

  const selectedMedia: MediaItem | null = selectedMediaId
    ? catalog.find((item) => item.id === selectedMediaId) ?? null
    : null;

  const heroItems = useMemo(() => {
    const featured = catalog.filter((item) => item.featuredHero);
    return featured.length > 0 ? featured : catalog.slice(0, 3);
  }, [catalog]);

  const visibleSections = useMemo(() => {
    return CATEGORY_SECTIONS.map((section) => ({
      ...section,
      items: catalog.filter((item) => item.categories.includes(section.id)),
    })).filter((section) => section.items.length > 0);
  }, [catalog]);

  const activeWatchlistCount = useMemo(
    () => watchlistIds.filter((id) => catalog.some((item) => item.id === id)).length,
    [watchlistIds, catalog]
  );

  const handleSelectMedia = (item: MediaItem, shouldAutoPlay = false) => {
    setSelectedMediaId(item.id);
    setAutoPlayPreview(shouldAutoPlay);
  };

  const handleToggleWatchlist = (id: string) => {
    const target = catalog.find((item) => item.id === id);
    setWatchlistIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        if (target) setToastMessage(`Removed "${target.title}" from Watchlist`);
        return prev.filter((itemId) => itemId !== id);
      }
      if (target) setToastMessage(`Added "${target.title}" to Watchlist`);
      return [id, ...prev];
    });
  };

  const handleSelectTab = (tab: NavTab) => {
    setSelectedMediaId(null);
    setAutoPlayPreview(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToFallback = () => {
    setSheetItems(null);
    setSheetUrl('');
    setSheetError(null);
    setSelectedMediaId(null);
    try {
      window.localStorage.removeItem(SHEET_URL_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setToastMessage('Switched back to sample Bengali catalog');
  };

  const canInstallApp = !isInstalled && (isInstallable || isIOS);

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F3EE]">
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

      <main>
        {selectedMedia ? (
          <MovieDetailsView
            item={selectedMedia}
            catalog={catalog}
            autoPlayPreview={autoPlayPreview}
            watchlistIds={watchlistIds}
            onBack={() => {
              setSelectedMediaId(null);
              setAutoPlayPreview(false);
            }}
            onSelect={(item) => handleSelectMedia(item, false)}
            onToggleWatchlist={handleToggleWatchlist}
          />
        ) : activeTab === 'home' ? (
          <div className="pb-28">
            <HeroBanner
              items={heroItems}
              watchlistIds={watchlistIds}
              isUsingSheet={isUsingSheet}
              canInstallApp={canInstallApp}
              onPlay={(item) => handleSelectMedia(item, true)}
              onSelect={(item) => handleSelectMedia(item, false)}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenSheetSettings={() => setIsSheetModalOpen(true)}
              onDownloadAppIcon={() => void handleDownloadAppIcon()}
              onInstallApp={() => void handleInstallApp()}
            />

            <div className="mt-2 sm:mt-4 divide-y divide-white/[0.05]">
              {visibleSections.map((section) => (
                <CarouselRow
                  key={section.id}
                  title={section.title}
                  bengaliSubtitle={section.bengaliSubtitle}
                  items={section.items}
                  watchlistIds={watchlistIds}
                  onSelect={(item) => handleSelectMedia(item, false)}
                  onToggleWatchlist={handleToggleWatchlist}
                />
              ))}
            </div>

            <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-white/8 text-xs text-[#706C64] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <span className="font-display text-base font-extrabold tracking-tight text-[#B30000]">
                chhobighor
              </span>
              <span>Curated Bengali Cinema, Web Series &amp; Short Films</span>
            </footer>
          </div>
        ) : activeTab === 'search' ? (
          <SearchView
            catalog={catalog}
            watchlistIds={watchlistIds}
            onSelect={(item) => handleSelectMedia(item, false)}
            onToggleWatchlist={handleToggleWatchlist}
          />
        ) : (
          <WatchlistView
            catalog={catalog}
            watchlistIds={watchlistIds}
            onPlay={(item) => handleSelectMedia(item, true)}
            onSelect={(item) => handleSelectMedia(item, false)}
            onToggleWatchlist={handleToggleWatchlist}
            onExploreHome={() => handleSelectTab('home')}
          />
        )}
      </main>

      <SheetSourceModal
        isOpen={isSheetModalOpen}
        sheetUrl={sheetUrl}
        isLoading={isSheetLoading}
        isUsingSheet={isUsingSheet}
        loadedCount={catalog.length}
        errorMessage={sheetError}
        onClose={() => setIsSheetModalOpen(false)}
        onConnect={loadFromGoogleSheet}
        onRefresh={() => {
          if (sheetUrl) void loadFromGoogleSheet(sheetUrl);
        }}
        onResetToFallback={handleResetToFallback}
      />

      {/* iOS Safari Add to Home Screen guide */}
      {showIOSInstallGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSInstallGuide(false)}
        >
          <div
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-[#161616] border border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="ios-install-title"
                className="font-display text-lg font-bold text-[#F5F3EE]"
              >
                Install chhobighor
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSInstallGuide(false)}
                aria-label="Close install instructions"
                className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center text-[#9C978E] hover:text-[#F5F3EE] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#C8C3B9] leading-relaxed">
              1. Tap the <strong className="text-[#F5F3EE]">Share</strong> button in Safari.
              <br />
              2. Scroll down and select{' '}
              <strong className="text-[#F5F3EE]">Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSInstallGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#F5C518] hover:bg-[#FFD43B] text-[#0D0D0D] font-display font-bold text-sm cursor-pointer transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Offline state indicator */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 z-50 px-3.5 py-2 rounded-xl bg-[#1E1E1E] border border-[#F5C518]/40 text-xs font-medium text-[#F5F3EE] inline-flex items-center gap-2 shadow-xl"
        >
          <WifiOff className="w-3.5 h-3.5 text-[#F5C518]" aria-hidden="true" />
          <span>Offline mode — showing cached catalog</span>
        </div>
      )}

      {/* Non-blocking Watchlist / Sheet / Icon feedback toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1E1E1E]/95 border border-[#F5C518]/35 text-xs sm:text-sm font-medium text-[#F5F3EE] shadow-2xl backdrop-blur-md whitespace-nowrap max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}

      <BottomNav
        activeTab={activeTab}
        watchlistCount={activeWatchlistCount}
        onSelectTab={handleSelectTab}
      />
    </div>
  );
}
