import { useMemo, useState } from 'react';
import { Clock, Search, X } from 'lucide-react';
import type { DayOfWeek, MealType, Recipe } from '../types';

interface MealPickerModalProps {
  day: DayOfWeek;
  mealType: MealType;
  recipes: Recipe[];
  onSelect: (recipeId: string, servings: number) => void;
  onClose: () => void;
}

export function MealPickerModal({
  day,
  mealType,
  recipes,
  onSelect,
  onClose,
}: MealPickerModalProps) {
  const [query, setQuery] = useState('');
  const [onlyMatchingMeal, setOnlyMatchingMeal] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (onlyMatchingMeal && !r.mealTypes.includes(mealType)) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [recipes, query, onlyMatchingMeal, mealType]);

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Choose ${mealType} for ${day}`}
    >
      <div
        className="animate-slide-up flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border-warm px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.08em] text-sage uppercase">
              {day} • {mealType}
            </p>
            <h3 className="font-display text-2xl font-semibold text-forest">
              Pick a meal
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-forest/65 transition-colors hover:bg-surface hover:text-forest"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-border-warm bg-cream/75/55 px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest/50" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes, tags, or ingredients..."
              className="w-full rounded-xl border border-border-warm bg-surface py-2 pr-3 pl-9 text-sm text-forest placeholder:text-forest/50 focus:border-sage focus:outline-none"
            />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyMatchingMeal(true)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                onlyMatchingMeal
                  ? 'btn-emerald'
                  : 'border border-border-warm bg-surface text-forest/75'
              }`}
            >
              {mealType} ideas
            </button>
            <button
              type="button"
              onClick={() => setOnlyMatchingMeal(false)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                !onlyMatchingMeal
                  ? 'btn-emerald'
                  : 'border border-border-warm bg-surface text-forest/75'
              }`}
            >
              All recipes ({recipes.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-forest/65">
              No matching recipes. Try switching to “All recipes”.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filtered.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => onSelect(recipe.id, recipe.baseServings)}
                  className="flex items-center gap-3 rounded-xl border border-border-warm bg-surface p-2.5 text-left transition-all hover:border-sage hover:bg-sage-soft/50 hover:shadow-xs"
                >
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-forest">
                      {recipe.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-forest/65">
                      <Clock className="h-3 w-3" />
                      <span>{recipe.prepMinutes + recipe.cookMinutes} min</span>
                      <span>•</span>
                      <span>{recipe.nutrition.calories} kcal</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
