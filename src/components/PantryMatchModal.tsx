import { useMemo, useState } from 'react';
import { Check, Refrigerator, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { Aisle, Ingredient, Recipe } from '../types';
import { normalizeIngredientName } from '../utils/grocery';
import { getPantryStaples, matchRecipesToPantry } from '../utils/pantry';

interface PantryMatchModalProps {
  recipes: Recipe[];
  onOpenRecipe: (recipe: Recipe) => void;
  onAddMissingToGrocery: (missing: Ingredient[]) => void;
  onClose: () => void;
}

export function PantryMatchModal({
  recipes,
  onOpenRecipe,
  onAddMissingToGrocery,
  onClose,
}: PantryMatchModalProps) {
  const [selected, setSelected] = useState<string[]>([
    'garlic',
    'olive oil',
    'eggs',
    'baby spinach',
    'lemons',
  ]);
  const [filterText, setFilterText] = useState('');

  const staples = useMemo(() => getPantryStaples(recipes), [recipes]);

  const visibleStaples = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return staples.slice(0, 26);
    return staples.filter((s) => s.label.toLowerCase().includes(q)).slice(0, 26);
  }, [staples, filterText]);

  const matches = useMemo(
    () => matchRecipesToPantry(recipes, selected),
    [recipes, selected]
  );

  const toggleStaple = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const addCustomIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = normalizeIngredientName(filterText);
    if (!norm) return;
    setSelected((prev) => (prev.includes(norm) ? prev : [norm, ...prev]));
    setFilterText('');
  };

  const handleAddMissing = (missing: Ingredient[]) => {
    const clean = missing.map((m) => ({
      ...m,
      aisle: m.aisle as Aisle,
    }));
    onAddMissingToGrocery(clean);
  };

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="What's in My Fridge Pantry Matcher"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="theme-modal animate-slide-up flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border-warm px-6 py-5">
          <div>
            <span className="theme-badge-grad inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold tracking-wider uppercase">
              <Refrigerator className="h-3 w-3" />
              Pantry Match Scanner
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-forest">
              What&apos;s in My Fridge?
            </h2>
            <p className="mt-1 text-sm text-forest/70">
              Tap what you have—get instant match % and add only the missing items to your list.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="glass-pill rounded-full p-2 text-forest/70 hover:text-forest"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 lg:grid-cols-[310px_1fr]">
          {/* Left: Ingredient Picker */}
          <div className="space-y-3">
            <form onSubmit={addCustomIngredient} className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-sage" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter or type ingredient..."
                className="theme-input w-full rounded-xl py-2 pr-3 pl-9 text-sm"
              />
            </form>

            <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-forest/60 uppercase">
              <span>{selected.length} selected</span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-terracotta hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {visibleStaples.map((s) => {
                const isOn = selected.includes(s.key);
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => toggleStaple(s.key)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 ${
                      isOn
                        ? 'btn-emerald'
                        : 'glass-pill text-forest/80 hover:border-sage/50'
                    }`}
                  >
                    {isOn && <Check className="h-3 w-3" strokeWidth={3} />}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Ranked Matches */}
          <div className="space-y-3">
            {matches.slice(0, 8).map((m) => {
              const barColor =
                m.matchPercent >= 75
                  ? 'from-[#10B981] to-[#7CE7C5]'
                  : m.matchPercent >= 40
                    ? 'from-[#F59E0B] to-[#FB923C]'
                    : 'from-[#FF6B8A] to-[#A855F7]';
              return (
                <div
                  key={m.recipe.id}
                  className="glass-card card-elevate flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenRecipe(m.recipe);
                    }}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
                  >
                    <img
                      src={m.recipe.image}
                      alt={m.recipe.title}
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenRecipe(m.recipe);
                        }}
                        className="truncate text-left text-[15px] font-bold text-forest hover:text-sage"
                      >
                        {m.recipe.title}
                      </button>
                      <span className="shrink-0 rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-bold text-sage">
                        {m.matchPercent}% match
                      </span>
                    </div>

                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border-warm">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barColor}`}
                        style={{ width: `${m.matchPercent}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px]">
                      {m.missing.length === 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-sage">
                          <Sparkles className="h-3 w-3" /> You have every ingredient!
                        </span>
                      ) : (
                        <>
                          <span className="font-semibold text-forest/55">Missing:</span>
                          {m.missing.slice(0, 4).map((ing) => (
                            <span
                              key={ing.id}
                              className="rounded-full bg-terracotta-soft px-2 py-0.5 font-semibold text-terracotta"
                            >
                              {ing.name}
                            </span>
                          ))}
                          {m.missing.length > 4 && (
                            <span className="text-forest/55">
                              +{m.missing.length - 4} more
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {m.missing.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleAddMissing(m.missing)}
                      title={`Add ${m.missing.length} missing ingredients to your grocery list`}
                      className="btn-emerald btn-shimmer inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[11.5px] font-semibold"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add {m.missing.length}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
