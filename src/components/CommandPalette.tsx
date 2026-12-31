import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CornerDownLeft,
  Download,
  Heart,
  Link2,
  Palette,
  Plus,
  Printer,
  Redo2,
  Refrigerator,
  Scale,
  Search,
  ShoppingBasket,
  Undo2,
  Wand2,
} from 'lucide-react';
import type { NavTab, Recipe, ThemeId, UnitSystem } from '../types';

interface PaletteAction {
  id: string;
  label: string;
  group: 'Actions' | 'Navigate' | 'Themes' | 'Recipes';
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  recipes: Recipe[];
  unitSystem: UnitSystem;
  canUndo: boolean;
  canRedo: boolean;
  onNavigate: (tab: NavTab) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onOpenAutoPlan: () => void;
  onOpenPantryMatch: () => void;
  onOpenAddRecipe: () => void;
  onShareLink: () => void;
  onExportBackup: () => void;
  onToggleUnits: () => void;
  onPrintList: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSetTheme: (theme: ThemeId) => void;
  onClose: () => void;
}

export function CommandPalette({
  recipes,
  unitSystem,
  canUndo,
  canRedo,
  onNavigate,
  onOpenRecipe,
  onOpenAutoPlan,
  onOpenPantryMatch,
  onOpenAddRecipe,
  onShareLink,
  onExportBackup,
  onToggleUnits,
  onPrintList,
  onUndo,
  onRedo,
  onSetTheme,
  onClose,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const base: PaletteAction[] = [
      {
        id: 'act-auto-plan',
        label: 'Auto-Plan My Week',
        group: 'Actions',
        hint: 'Smart solver',
        icon: <Wand2 className="h-4 w-4 text-sage" />,
        run: onOpenAutoPlan,
      },
      {
        id: 'act-fridge',
        label: "What's in My Fridge?",
        group: 'Actions',
        hint: 'Pantry match',
        icon: <Refrigerator className="h-4 w-4 text-sage" />,
        run: onOpenPantryMatch,
      },
      {
        id: 'act-add',
        label: 'Add Custom Recipe',
        group: 'Actions',
        hint: 'Create',
        icon: <Plus className="h-4 w-4 text-terracotta" />,
        run: onOpenAddRecipe,
      },
      ...(canUndo
        ? [
            {
              id: 'act-undo',
              label: 'Undo Last Plan Change',
              group: 'Actions' as const,
              hint: 'Ctrl+Z',
              icon: <Undo2 className="h-4 w-4 text-forest/80" />,
              run: onUndo,
            },
          ]
        : []),
      ...(canRedo
        ? [
            {
              id: 'act-redo',
              label: 'Redo Plan Change',
              group: 'Actions' as const,
              hint: 'Ctrl+Shift+Z',
              icon: <Redo2 className="h-4 w-4 text-forest/80" />,
              run: onRedo,
            },
          ]
        : []),
      {
        id: 'act-share',
        label: 'Copy Shareable Plan Link',
        group: 'Actions',
        hint: '#plan URL',
        icon: <Link2 className="h-4 w-4 text-terracotta" />,
        run: onShareLink,
      },
      {
        id: 'act-units',
        label: `Switch Units to ${unitSystem === 'us' ? 'Metric' : 'US'}`,
        group: 'Actions',
        hint: unitSystem.toUpperCase(),
        icon: <Scale className="h-4 w-4 text-sage" />,
        run: onToggleUnits,
      },
      {
        id: 'act-print',
        label: 'Print / Save Grocery List as PDF',
        group: 'Actions',
        icon: <Printer className="h-4 w-4 text-forest/80" />,
        run: onPrintList,
      },
      {
        id: 'act-export',
        label: 'Export JSON Backup',
        group: 'Actions',
        icon: <Download className="h-4 w-4 text-forest/80" />,
        run: onExportBackup,
      },
      // Navigate
      {
        id: 'nav-planner',
        label: 'Go to Meal Planner',
        group: 'Navigate',
        icon: <CalendarDays className="h-4 w-4 text-sage" />,
        run: () => onNavigate('planner'),
      },
      {
        id: 'nav-recipes',
        label: 'Go to Recipes',
        group: 'Navigate',
        icon: <BookOpen className="h-4 w-4 text-sage" />,
        run: () => onNavigate('recipes'),
      },
      {
        id: 'nav-grocery',
        label: 'Go to Grocery List',
        group: 'Navigate',
        icon: <ShoppingBasket className="h-4 w-4 text-sage" />,
        run: () => onNavigate('grocery'),
      },
      {
        id: 'nav-saved',
        label: 'Go to Saved Favorites',
        group: 'Navigate',
        icon: <Heart className="h-4 w-4 text-terracotta" />,
        run: () => onNavigate('saved'),
      },
      {
        id: 'nav-insights',
        label: 'Go to Nutrition & Waste Insights',
        group: 'Navigate',
        hint: 'Charts',
        icon: <BarChart3 className="h-4 w-4 text-terracotta" />,
        run: () => onNavigate('insights'),
      },
      // Themes
      {
        id: 'thm-royal',
        label: 'Theme: Royal Berry & Plum',
        group: 'Themes',
        icon: <Palette className="h-4 w-4 text-[#ff6b8a]" />,
        run: () => onSetTheme('royal'),
      },
      {
        id: 'thm-obsidian',
        label: 'Theme: Warm Obsidian',
        group: 'Themes',
        icon: <Palette className="h-4 w-4 text-[#e8b86d]" />,
        run: () => onSetTheme('obsidian'),
      },
      {
        id: 'thm-matcha',
        label: 'Theme: Matcha Glass',
        group: 'Themes',
        icon: <Palette className="h-4 w-4 text-[#10b981]" />,
        run: () => onSetTheme('matcha'),
      },
    ];

    const recipeItems: PaletteAction[] = recipes.map((r) => ({
      id: `rec-${r.id}`,
      label: r.title,
      group: 'Recipes',
      hint: `${r.prepMinutes + r.cookMinutes}m · ${r.nutrition.calories} kcal`,
      icon: (
        <img src={r.image} alt="" className="h-5 w-5 rounded-md object-cover" />
      ),
      run: () => onOpenRecipe(r),
    }));

    return [...base, ...recipeItems];
  }, [
    recipes,
    unitSystem,
    canUndo,
    canRedo,
    onNavigate,
    onOpenRecipe,
    onOpenAutoPlan,
    onOpenPantryMatch,
    onOpenAddRecipe,
    onShareLink,
    onExportBackup,
    onToggleUnits,
    onPrintList,
    onUndo,
    onRedo,
    onSetTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 18);
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const execute = (item: PaletteAction | undefined) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(filtered[activeIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="animate-backdrop fixed inset-0 z-[80] flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="theme-modal animate-slide-up flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-border-warm px-5 py-4">
          <Search className="h-4.5 w-4.5 shrink-0 text-sage" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, theme, or recipe name…"
            className="w-full bg-transparent text-[15px] text-forest placeholder:text-forest/45 focus:outline-none"
          />
          <kbd className="rounded-md border border-border-warm bg-surface px-1.5 py-0.5 text-[10px] font-bold text-forest/60">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-forest/55">
              No matching commands or recipes.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const prev = filtered[idx - 1];
              const showGroup = !prev || prev.group !== item.group;
              const isActive = idx === activeIndex;
              return (
                <div key={item.id}>
                  {showGroup && (
                    <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold tracking-[0.1em] text-forest/50 uppercase">
                      {item.group}
                    </p>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => execute(item)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-sage-soft text-forest'
                        : 'text-forest/80 hover:bg-surface'
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {item.label}
                    </span>
                    {item.hint && (
                      <span className="shrink-0 text-[11px] font-medium text-forest/55">
                        {item.hint}
                      </span>
                    )}
                    {isActive && (
                      <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-sage" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border-warm bg-surface/40 px-5 py-2.5 text-[11px] text-forest/55">
          <span>↑↓ navigate · Enter select</span>
          <span className="font-semibold text-sage">PlateCraft Command</span>
        </div>
      </div>
    </div>
  );
}
