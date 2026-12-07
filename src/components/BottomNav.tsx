import { Bookmark, Home, Search } from 'lucide-react';

export type NavTab = 'home' | 'search' | 'watchlist';

interface BottomNavProps {
  activeTab: NavTab;
  watchlistCount: number;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNav({
  activeTab,
  watchlistCount,
  onSelectTab,
}: BottomNavProps) {
  const tabs: {
    id: NavTab;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'watchlist', label: 'My Watchlist', icon: Bookmark },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0D0D0D]/92 backdrop-blur-lg border-t border-white/10 pb-safe"
    >
      <div className="max-w-lg mx-auto grid grid-cols-3 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F5C518] ${
                isActive
                  ? 'text-[#F5C518]'
                  : 'text-[#8C877E] hover:text-[#D6D1C7]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 w-9 h-0.5 rounded-full bg-[#F5C518]"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`w-[22px] h-[22px] ${
                  isActive && tab.id === 'watchlist' ? 'fill-[#F5C518]/20' : ''
                }`}
                aria-hidden="true"
              />
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                {tab.id === 'watchlist' && watchlistCount > 0
                  ? `${tab.label} (${watchlistCount})`
                  : tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
