import { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { CATALOG, CATEGORY_SECTIONS } from './data/catalog';
import type { MediaItem } from './types/media';
import { HeroBanner } from './components/HeroBanner';
import { CarouselRow } from './components/CarouselRow';
import { MovieDetailsView } from './components/MovieDetailsView';
import { SearchView } from './components/SearchView';
import { WatchlistView } from './components/WatchlistView';
import { BottomNav, type NavTab } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { fetchProductionSheetCatalog } from './utils/sheetCatalog';
import { initializeDynamicPwaIconsAndManifest } from './utils/appIcon';
import { useOnlineStatus } from './hooks/usePWAInstall';

const WATCHLIST_STORAGE_KEY = 'chhobighor_watchlist_v1';

function loadWatchlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((entry): entry is string => typeof entry === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [autoPlayPreview, setAutoPlayPreview] = useState(false);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => loadWatchlist());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Automatic production Google Sheet CSV catalog (falls back cleanly to CATALOG if unavailable)
  const [sheetItems, setSheetItems] = useState<MediaItem[] | null>(null);
  const isOnline = useOnlineStatus();

  const catalog = sheetItems && sheetItems.length > 0 ? sheetItems : CATALOG;

  // Dynamically generate 192x192 & 512x512 Canvas PNG icons, favicon, PWA manifest, and register SW
  useEffect(() => {
    void initializeDynamicPwaIconsAndManifest();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker registration may be restricted in sandboxed preview iframes
      });
    }
  }, []);

  // Automatically fetch production Google Sheet catalog on every device & APK install
  useEffect(() => {
    let cancelled = false;
    void fetchProductionSheetCatalog().then((items) => {
      if (!cancelled && items && items.length > 0) {
        setSheetItems(items);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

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
              onPlay={(item) => handleSelectMedia(item, true)}
              onSelect={(item) => handleSelectMedia(item, false)}
              onToggleWatchlist={handleToggleWatchlist}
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

      {/* Non-blocking Watchlist feedback toast */}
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
