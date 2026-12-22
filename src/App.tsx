import { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { CATALOG, CATEGORY_SECTIONS } from './data/catalog';
import type { MediaItem } from './types/media';
import { HeroBanner } from './components/HeroBanner';
import { CarouselRow } from './components/CarouselRow';
import { UpcomingRow } from './components/UpcomingRow';
import { PromoModal } from './components/PromoModal';
import { MovieDetailsView } from './components/MovieDetailsView';
import { SearchView } from './components/SearchView';
import { WatchlistView } from './components/WatchlistView';
import { BottomNav, type NavTab } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { fetchProductionSheetCatalog } from './utils/sheetCatalog';
import { initializeDynamicPwaIconsAndManifest } from './utils/appIcon';
import { useOnlineStatus } from './hooks/usePWAInstall';

const WATCHLIST_STORAGE_KEY = 'chhobighor_watchlist_v1';

const HOME_CATEGORY_JUMP_LINKS = [
  { id: 'section-upcoming', label: 'Upcoming' },
  { id: 'section-short-films', label: 'Short Films' },
  { id: 'section-movies', label: 'Movies' },
  { id: 'section-podcasts', label: 'Podcasts' },
  { id: 'section-interviews', label: 'Interviews' },
];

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

function isUpcomingItem(item: MediaItem): boolean {
  return item.status === 'Upcoming' || item.categories.includes('upcoming');
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [autoPlayPreview, setAutoPlayPreview] = useState(false);
  const [promoItem, setPromoItem] = useState<MediaItem | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => loadWatchlist());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Automatic production Google Sheet CSV catalog (per-category fallback cleanly fills empty sections)
  const [sheetItems, setSheetItems] = useState<MediaItem[] | null>(null);
  const isOnline = useOnlineStatus();

  // Preserve static official icons & register service worker
  useEffect(() => {
    void initializeDynamicPwaIconsAndManifest();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker registration may be restricted in sandboxed preview iframes
      });
    }
  }, []);

  // Automatically fetch production Google Sheet catalog on mount and when tab/app regains focus
  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let lastFetchAt = 0;

    const loadCatalog = (force = false) => {
      const now = Date.now();
      if (inFlight) return;
      if (!force && now - lastFetchAt < 5000) return;
      inFlight = true;
      lastFetchAt = now;

      void fetchProductionSheetCatalog()
        .then((items) => {
          if (!cancelled && items && items.length > 0) {
            setSheetItems(items);
          }
        })
        .finally(() => {
          inFlight = false;
        });
    };

    loadCatalog(true);

    const handleFocus = () => loadCatalog(false);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadCatalog(false);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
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

  const fallbackUpcomingItems = useMemo(
    () => CATALOG.filter((item) => isUpcomingItem(item)),
    []
  );

  const fallbackReleasedItems = useMemo(
    () => CATALOG.filter((item) => !isUpcomingItem(item)),
    []
  );

  const { heroItems, upcomingItems, visibleSections, catalog } = useMemo(() => {
    const activeSheet = sheetItems && sheetItems.length > 0 ? sheetItems : null;
    const sheetReleased = activeSheet
      ? activeSheet.filter((item) => !isUpcomingItem(item))
      : [];
    const sheetUpcoming = activeSheet
      ? activeSheet.filter((item) => isUpcomingItem(item))
      : [];

    // Upcoming row: use Google Sheet upcoming rows when present; otherwise show curated fallback
    const resolvedUpcoming =
      sheetUpcoming.length > 0 ? sheetUpcoming : fallbackUpcomingItems;

    // Each main category row: prefer Google Sheet rows in that category, automatically fallback if none yet
    const resolvedSections = CATEGORY_SECTIONS.map((section) => {
      const sheetCategoryItems = sheetReleased.filter((item) =>
        item.categories.includes(section.id)
      );
      const sectionItems =
        sheetCategoryItems.length > 0
          ? sheetCategoryItems
          : fallbackReleasedItems.filter((item) =>
              item.categories.includes(section.id)
            );
      return {
        ...section,
        items: sectionItems,
      };
    }).filter((section) => section.items.length > 0);

    // Hero Banner leads with released Google Sheet items when loaded
    const heroSource =
      sheetReleased.length > 0 ? sheetReleased : fallbackReleasedItems;
    const featured = heroSource.filter((item) => item.featuredHero);
    const resolvedHero = featured.length > 0 ? featured : heroSource.slice(0, 3);

    // Unified catalog for MovieDetailsView, SearchView, and WatchlistView
    const uniqueMap = new Map<string, MediaItem>();
    for (const item of [
      ...resolvedHero,
      ...resolvedUpcoming,
      ...resolvedSections.flatMap((section) => section.items),
    ]) {
      if (!uniqueMap.has(item.id)) {
        uniqueMap.set(item.id, item);
      }
    }

    return {
      heroItems: resolvedHero,
      upcomingItems: resolvedUpcoming,
      visibleSections: resolvedSections,
      catalog: Array.from(uniqueMap.values()),
    };
  }, [sheetItems, fallbackUpcomingItems, fallbackReleasedItems]);

  const selectedMedia: MediaItem | null = selectedMediaId
    ? catalog.find((item) => item.id === selectedMediaId) ?? null
    : null;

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
    setPromoItem(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F3EE]">
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

      {/* Always mounted & pre-rendered behind the splash screen for zero exit stutter */}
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

            {/* Clean Category Jump Navigation Strip */}
            <nav
              aria-label="Browse categories"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1"
            >
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {HOME_CATEGORY_JUMP_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleJumpToSection(link.id)}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#161616] hover:bg-[#222222] border border-white/10 text-xs sm:text-sm font-display font-semibold text-[#E8E4DC] hover:text-[#F5C518] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </nav>

            <div className="divide-y divide-white/[0.05]">
              {/* Prominent Upcoming Section with Promo Playback */}
              <UpcomingRow
                items={upcomingItems}
                watchlistIds={watchlistIds}
                onSelect={(item) => handleSelectMedia(item, false)}
                onWatchPromo={(item) => setPromoItem(item)}
                onToggleWatchlist={handleToggleWatchlist}
              />

              {/* Main Category Rows: Short Films, Movies, Podcasts, Interviews */}
              {visibleSections.map((section) => (
                <CarouselRow
                  key={section.id}
                  sectionId={`section-${section.id}`}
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
              <span className="font-display text-base font-extrabold tracking-tight text-[#C80000]">
                Chhobighor
              </span>
              <span>
                Curated Bengali Movies, Short Films, Podcasts &amp; Interviews
              </span>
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

      {/* Upcoming Promo Video Player Modal */}
      {promoItem && (
        <PromoModal
          item={promoItem}
          onClose={() => setPromoItem(null)}
          onViewDetails={(item) => handleSelectMedia(item, false)}
        />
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
