import { Plus, Search } from 'lucide-react';
import type { NavTab, ThemeId } from '../types';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  savedCount: number;
  groceryRemainingCount: number;
  onOpenSearch: () => void;
  onOpenAddRecipe: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'recipes', label: 'Recipes' },
  { id: 'planner', label: 'Meal Planner' },
  { id: 'grocery', label: 'Grocery List' },
  { id: 'insights', label: 'Insights' },
  { id: 'saved', label: 'Saved' },
];

export function Navbar({
  activeTab,
  onTabChange,
  theme,
  onThemeChange,
  savedCount,
  groceryRemainingCount,
  onOpenSearch,
  onOpenAddRecipe,
}: NavbarProps) {
  return (
    <header className="glass-header sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('planner')}
          className="group flex shrink-0 items-center gap-2.5 text-left transition-transform duration-300 hover:scale-[1.03]"
        >
          <span className="btn-emerald flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path
                d="M4 14.5C4 19.7467 8.25329 24 13.5 24H14.5C19.7467 24 24 19.7467 24 14.5H4Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M14 14.5V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path
                d="M14 11.5C10.5 11.5 8.5 9.2 8.5 6.5C11.5 6.5 14 8.2 14 11.5Z"
                fill="rgba(255,255,255,0.45)"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M14 10C17.5 10 19.5 7.7 19.5 5C16.5 5 14 6.7 14 10Z"
                fill="rgba(255,255,255,0.8)"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-display text-[20px] font-semibold tracking-[0.03em] text-forest">
            Plate<span className="text-sage">Craft</span>
          </span>
        </button>

        {/* Desktop Glass Pill Nav */}
        <nav
          className="glass-pill hidden items-center gap-1 rounded-full p-1 md:flex"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-all duration-300 active:scale-95 lg:px-4 ${
                  active
                    ? 'btn-emerald'
                    : 'text-forest/75 hover:bg-surface hover:text-forest'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {item.label}
                  {item.id === 'saved' && savedCount > 0 && (
                    <span
                      key={savedCount}
                      className={`animate-check-bounce rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none ${
                        active ? 'bg-black/20 text-current' : 'bg-sage-soft text-sage'
                      }`}
                    >
                      {savedCount}
                    </span>
                  )}
                  {item.id === 'grocery' && groceryRemainingCount > 0 && (
                    <span
                      key={groceryRemainingCount}
                      className={`animate-check-bounce rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none ${
                        active ? 'bg-black/20 text-current' : 'bg-terracotta-soft text-terracotta'
                      }`}
                    >
                      {groceryRemainingCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitcher theme={theme} onChange={onThemeChange} />

          <button
            type="button"
            onClick={onOpenSearch}
            title="Command Palette (Ctrl+K)"
            aria-label="Open command palette"
            className="glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-forest transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Search className="h-[15px] w-[15px]" strokeWidth={2} />
            <kbd className="hidden text-[10px] font-bold text-forest/55 xl:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenAddRecipe}
            className="btn-emerald btn-shimmer inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            <span className="hidden sm:inline">Add Recipe</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <nav
        className="flex items-center gap-1.5 overflow-x-auto border-t border-border-warm px-3 py-2 md:hidden"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active ? 'btn-emerald' : 'glass-pill text-forest/80'
              }`}
            >
              {item.label}
              {item.id === 'saved' && savedCount > 0 ? ` (${savedCount})` : ''}
              {item.id === 'grocery' && groceryRemainingCount > 0
                ? ` (${groceryRemainingCount})`
                : ''}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
