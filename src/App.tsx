import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw, Table2, WifiOff } from 'lucide-react';
import { CATEGORY_SECTIONS } from './data/catalog';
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
import { ChhobighorHeaderLockup } from './components/ChhobighorLogo';
import {
  EXPECTED_SHEET_HEADERS,
  fetchProductionSheetCatalogDetailed,
  type SheetCatalogLoadResult,
} from './utils/sheetCatalog';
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

function isUpcomingItem(item: MediaItem): boolean {
  return item.status === 'Upcoming' || item.categories.includes('upcoming');
}

function normalizeHeaderForCompare(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [autoPlayPreview, setAutoPlayPreview] = useState(false);
  const [promoItem, setPromoItem] = useState<MediaItem | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => loadWatchlist());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Google Sheet catalog state (no silent fallback to demo/sample videos)
  const [sheetResult, setSheetResult] = useState<SheetCatalogLoadResult | null>(
    null
  );
  const [isLoadingSheet, setIsLoadingSheet] = useState(true);
  const isOnline = useOnlineStatus();
  const inFlightRef = useRef(false);
  const lastFetchAtRef = useRef(0);
  const mountedRef = useRef(true);

  const loadSheetCatalog = useCallback((force = false) => {
    const now = Date.now();
    if (inFlightRef.current) return;
    if (!force && now - lastFetchAtRef.current < 5000) return;

    inFlightRef.current = true;
    lastFetchAtRef.current = now;
    if (force) {
      setIsLoadingSheet(true);
    }

    void fetchProductionSheetCatalogDetailed()
      .then((result) => {
        if (!mountedRef.current) return;
        setSheetResult(result);
      })
      .finally(() => {
        inFlightRef.current = false;
        if (mountedRef.current) {
          setIsLoadingSheet(false);
        }
      });
  }, []);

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
    mountedRef.current = true;
    loadSheetCatalog(true);

    const handleFocus = () => loadSheetCatalog(false);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadSheetCatalog(false);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadSheetCatalog]);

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

  const { heroItems, upcomingItems, visibleSections, catalog, jumpLinks } =
    useMemo(() => {
      const sheetItems =
        sheetResult && sheetResult.status === 'loaded' ? sheetResult.items : [];

      const sheetReleased = sheetItems.filter((item) => !isUpcomingItem(item));
      const sheetUpcoming = sheetItems.filter((item) => isUpcomingItem(item));

      // Render strictly from the Google Sheet — never inject demo/sample items
      const resolvedSections = CATEGORY_SECTIONS.map((section) => ({
        ...section,
        items: sheetReleased.filter((item) =>
          item.categories.includes(section.id)
        ),
      })).filter((section) => section.items.length > 0);

      const heroSource =
        sheetReleased.length > 0 ? sheetReleased : sheetUpcoming;
      const featured = heroSource.filter((item) => item.featuredHero);
      const resolvedHero =
        featured.length > 0 ? featured : heroSource.slice(0, 3);

      const links: { id: string; label: string }[] = [];
      if (sheetUpcoming.length > 0) {
        links.push({ id: 'section-upcoming', label: 'Upcoming' });
      }
      for (const section of resolvedSections) {
        links.push({ id: `section-${section.id}`, label: section.title });
      }

      const uniqueMap = new Map<string, MediaItem>();
      for (const item of [
        ...resolvedHero,
        ...sheetUpcoming,
        ...resolvedSections.flatMap((section) => section.items),
      ]) {
        if (!uniqueMap.has(item.id)) {
          uniqueMap.set(item.id, item);
        }
      }

      return {
        heroItems: resolvedHero,
        upcomingItems: sheetUpcoming,
        visibleSections: resolvedSections,
        catalog: Array.from(uniqueMap.values()),
        jumpLinks: links,
      };
    }, [sheetResult]);

  const selectedMedia: MediaItem | null = selectedMediaId
    ? catalog.find((item) => item.id === selectedMediaId) ?? null
    : null;

  const activeWatchlistCount = useMemo(
    () =>
      watchlistIds.filter((id) => catalog.some((item) => item.id === id))
        .length,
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

  const detectedHeaders = sheetResult?.detectedHeaders ?? [];
  const normalizedDetectedSet = new Set(
    detectedHeaders.map((h) => normalizeHeaderForCompare(h))
  );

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
            {catalog.length > 0 ? (
              <>
                <HeroBanner
                  items={heroItems}
                  watchlistIds={watchlistIds}
                  onPlay={(item) => handleSelectMedia(item, true)}
                  onSelect={(item) => handleSelectMedia(item, false)}
                  onToggleWatchlist={handleToggleWatchlist}
                />

                {jumpLinks.length > 0 && (
                  <nav
                    aria-label="Browse categories"
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1"
                  >
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                      {jumpLinks.map((link) => (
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
                )}

                <div className="divide-y divide-white/[0.05]">
                  {upcomingItems.length > 0 && (
                    <UpcomingRow
                      items={upcomingItems}
                      watchlistIds={watchlistIds}
                      onSelect={(item) => handleSelectMedia(item, false)}
                      onWatchPromo={(item) => setPromoItem(item)}
                      onToggleWatchlist={handleToggleWatchlist}
                    />
                  )}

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
              </>
            ) : (
              /* Clean minimal header + clear Sheet status & detected Row 1 headings (no demo/sample fallback) */
              <div className="min-h-[75vh] bg-[#0D0D0D]">
                <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4">
                  <ChhobighorHeaderLockup />
                </header>

                <section
                  aria-live="polite"
                  className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-10"
                >
                  <div className="rounded-2xl bg-[#141414] border border-white/10 p-5 sm:p-7 shadow-2xl">
                    {isLoadingSheet && !sheetResult ? (
                      <div className="flex items-center gap-3 text-sm sm:text-base text-[#D6D1C7]">
                        <RefreshCw
                          className="w-5 h-5 text-[#F5C518] animate-spin shrink-0"
                          aria-hidden="true"
                        />
                        <span>Loading latest catalog from your Google Sheet...</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start gap-3">
                          {sheetResult?.status === 'error' ? (
                            <AlertCircle
                              className="w-6 h-6 text-[#C80000] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Table2
                              className="w-6 h-6 text-[#F5C518] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <h1 className="font-display text-lg sm:text-xl font-bold text-[#F5F3EE]">
                              {sheetResult?.status === 'error'
                                ? 'Unable to Load Google Sheet Rows'
                                : 'Google Sheet Connected — 0 Titles Found'}
                            </h1>
                            <p className="mt-1.5 text-sm text-[#CFCAC0] leading-relaxed">
                              {sheetResult?.message ||
                                'No rows were returned from your Google Sheet yet. Demo/sample videos are disabled so you see live sheet status directly.'}
                            </p>
                          </div>
                        </div>

                        {/* Detected Row 1 Headings */}
                        <div className="mt-6 pt-5 border-t border-white/8">
                          <h2 className="text-xs font-display font-semibold uppercase tracking-wider text-[#9C978E]">
                            Detected Row 1 Headings ({detectedHeaders.length})
                          </h2>
                          {detectedHeaders.length > 0 ? (
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {detectedHeaders.map((header, idx) => (
                                <span
                                  key={`${header}-${idx}`}
                                  className="px-2.5 py-1 rounded-lg bg-[#1E1E1E] border border-white/12 text-xs font-medium text-[#F5F3EE]"
                                >
                                  {header}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-2 text-xs text-[#8C877E]">
                              No Row 1 header names were detected in the CSV response.
                            </p>
                          )}
                        </div>

                        {/* Expected headings checklist */}
                        <div className="mt-5 pt-4 border-t border-white/8">
                          <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-[#9C978E]">
                            Expected Headings Match
                          </h3>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {EXPECTED_SHEET_HEADERS.map((expected) => {
                              const matched = normalizedDetectedSet.has(
                                normalizeHeaderForCompare(expected)
                              );
                              return (
                                <span
                                  key={expected}
                                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${
                                    matched
                                      ? 'bg-[#132215] border-emerald-500/40 text-emerald-300'
                                      : 'bg-[#221414] border-[#C80000]/45 text-[#FF9B9B]'
                                  }`}
                                >
                                  {expected}
                                  {matched ? ' ✓' : ' (missing)'}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => loadSheetCatalog(true)}
                            disabled={isLoadingSheet}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C80000] hover:bg-[#DC0A0A] disabled:opacity-60 text-[#FFF8EB] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
                          >
                            <RefreshCw
                              className={`w-4 h-4 ${isLoadingSheet ? 'animate-spin' : ''}`}
                              aria-hidden="true"
                            />
                            {isLoadingSheet ? 'Refreshing...' : 'Retry Sync'}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </section>
              </div>
            )}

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
          <span>Offline mode</span>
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
