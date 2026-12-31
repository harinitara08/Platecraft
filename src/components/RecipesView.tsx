import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarPlus,
  Clock,
  Heart,
  Refrigerator,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { DietaryTag, MealType, Recipe } from '../types';
import { TiltCard } from './TiltCard';

interface RecipesViewProps {
  recipes: Recipe[];
  savedIds: string[];
  mode: 'all' | 'saved';
  initialQuery?: string;
  onToggleSave: (recipeId: string) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onQuickPlan: (recipe: Recipe) => void;
  onDeleteCustom: (recipeId: string) => void;
  onOpenAddRecipe: () => void;
  onOpenPantryMatch: () => void;
}

const MEAL_FILTERS: Array<'All' | MealType> = ['All', 'Breakfast', 'Lunch', 'Dinner'];
const DIETARY_FILTERS: DietaryTag[] = [
  'High-Protein',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Under 30m',
];
type SortBy = 'default' | 'fastest' | 'calories' | 'protein';

export function RecipesView({
  recipes,
  savedIds,
  mode,
  initialQuery = '',
  onToggleSave,
  onOpenRecipe,
  onQuickPlan,
  onDeleteCustom,
  onOpenAddRecipe,
  onOpenPantryMatch,
}: RecipesViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [mealFilter, setMealFilter] = useState<'All' | MealType>('All');
  const [selectedTags, setSelectedTags] = useState<DietaryTag[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>('default');

  const toggleTag = (tag: DietaryTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = recipes.filter((r) => {
      if (mode === 'saved' && !savedIds.includes(r.id)) return false;
      if (mealFilter !== 'All' && !r.mealTypes.includes(mealFilter)) return false;
      if (selectedTags.length > 0 && !selectedTags.every((t) => r.tags.includes(t))) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'fastest') {
      return [...list].sort(
        (a, b) => a.prepMinutes + a.cookMinutes - (b.prepMinutes + b.cookMinutes)
      );
    }
    if (sortBy === 'calories') {
      return [...list].sort((a, b) => a.nutrition.calories - b.nutrition.calories);
    }
    if (sortBy === 'protein') {
      return [...list].sort((a, b) => b.nutrition.protein - a.nutrition.protein);
    }
    return list;
  }, [recipes, savedIds, mode, query, mealFilter, selectedTags, sortBy]);

  const clearFilters = () => {
    setQuery('');
    setMealFilter('All');
    setSelectedTags([]);
    setSortBy('default');
  };

  const hasFilters = Boolean(query || mealFilter !== 'All' || selectedTags.length > 0);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="animate-reveal-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.11em] text-sage uppercase">
            <Sparkles className="animate-float-gentle h-3.5 w-3.5 text-terracotta" />
            <span>{mode === 'saved' ? 'Your Collection' : 'Recipe Library'}</span>
          </span>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-forest sm:text-[46px]">
            {mode === 'saved' ? (
              <>
                Saved{' '}
                <span className="theme-headline-grad italic">Favorites</span>
              </>
            ) : (
              <>
                Browse &amp;{' '}
                <span className="theme-headline-grad italic">Cook Fresh</span>
              </>
            )}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-forest/65">
            Search by dish or pantry ingredient (e.g. <em>salmon</em>, <em>avocado</em>,{' '}
            <em>spinach</em>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenPantryMatch}
            className="btn-emerald btn-shimmer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Refrigerator className="h-3.5 w-3.5" />
            <span>What&apos;s in My Fridge?</span>
          </button>
          <p className="glass-pill rounded-full px-4 py-1.5 text-xs font-semibold text-forest/75">
            Showing <span className="text-sage">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'recipe' : 'recipes'}
          </p>
        </div>
      </div>

      {/* Frosted Glass Search & Controls */}
      <div className="glass-panel animate-reveal-up stagger-1 mt-6 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sage" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes or ingredients you already have..."
              className="theme-input w-full rounded-2xl py-2.5 pr-9 pl-10 text-sm shadow-inner transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-forest/55 transition-transform hover:scale-110 hover:text-forest"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              aria-label="Sort recipes"
              className="theme-input rounded-2xl px-3.5 py-2.5 text-sm font-semibold shadow-xs"
            >
              <option value="default">Sort: Featured</option>
              <option value="fastest">Sort: Fastest first</option>
              <option value="calories">Sort: Lowest kcal</option>
              <option value="protein">Sort: Highest protein</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="glass-pill rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-forest/75 transition-all hover:text-terracotta"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5 border-r border-border-warm pr-3">
            {MEAL_FILTERS.map((meal) => {
              const active = mealFilter === meal;
              return (
                <button
                  key={meal}
                  type="button"
                  onClick={() => setMealFilter(meal)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'btn-emerald'
                      : 'bg-surface/80 text-forest/75 hover:bg-surface hover:text-forest'
                  }`}
                >
                  {meal}
                </button>
              );
            })}
          </div>

          {DIETARY_FILTERS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? 'bg-terracotta text-white shadow-[0_4px_12px_-4px_rgba(255,107,138,0.65)]'
                    : 'bg-surface/80 text-forest/75 hover:bg-surface hover:text-forest'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Tilt Glass Card Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel animate-reveal-up mt-10 rounded-3xl px-6 py-16 text-center">
          <Sparkles className="animate-float-gentle mx-auto h-7 w-7 text-terracotta" />
          <h3 className="font-display mt-3 text-2xl font-semibold text-forest">
            {mode === 'saved' && !hasFilters
              ? 'No saved recipes yet'
              : 'No recipes match those filters'}
          </h3>
          <p className="mt-1.5 text-sm text-forest/65">
            {mode === 'saved' && !hasFilters
              ? 'Tap the heart icon on any recipe to keep it handy here.'
              : 'Try broadening your search or clearing filters.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="glass-pill rounded-full px-4 py-2 text-sm font-semibold text-forest hover:bg-white"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddRecipe}
              className="btn-emerald btn-shimmer rounded-full px-5 py-2 text-sm font-semibold"
            >
              + Add Your Own Recipe
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((recipe, idx) => {
            const isSaved = savedIds.includes(recipe.id);
            const totalTime = recipe.prepMinutes + recipe.cookMinutes;

            return (
              <TiltCard
                key={recipe.id}
                maxTilt={8}
                style={{ animationDelay: `${Math.min(idx, 10) * 50}ms` }}
                className="animate-reveal-up glass-card group flex flex-col overflow-hidden rounded-3xl hover:border-sage/45 hover:shadow-[0_24px_48px_-20px_rgba(14,56,41,0.28)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="h-full w-full focus:outline-none"
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="pointer-events-none absolute bottom-3 left-3 inline-flex translate-y-2 items-center gap-1 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold text-forest opacity-0 shadow-md backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      View &amp; scale
                      <ArrowUpRight className="h-3.5 w-3.5 text-sage" />
                    </span>
                  </button>

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {recipe.isCustom && (
                      <span className="rounded-full bg-terracotta px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
                        Custom
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-0.5 text-[11px] font-semibold text-forest shadow-sm backdrop-blur-md">
                      <Clock className="h-3 w-3 text-sage" />
                      {totalTime} min
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSave(recipe.id)}
                    aria-label={isSaved ? 'Remove from saved' : 'Save recipe'}
                    className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-115 active:scale-125 ${
                      isSaved ? 'text-terracotta' : 'text-forest/70 hover:text-terracotta'
                    }`}
                  >
                    <Heart
                      key={isSaved ? 'saved' : 'unsaved'}
                      className={`h-4 w-4 ${isSaved ? 'animate-check-bounce' : ''}`}
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {recipe.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-sage-soft/90 px-2.5 py-0.5 text-[10.5px] font-bold text-sage"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="mt-2.5 text-left text-[17.5px] leading-snug font-bold text-forest transition-colors hover:text-sage"
                  >
                    {recipe.title}
                  </button>

                  <p className="mt-1 line-clamp-2 flex-1 text-[13px] leading-relaxed text-forest/68">
                    {recipe.description}
                  </p>

                  <div className="mt-3.5 flex items-center justify-between border-t border-border-warm pt-3 text-[12px] text-forest/70">
                    <span>
                      <strong className="text-forest">{recipe.nutrition.calories}</strong> kcal ·{' '}
                      <span className="font-semibold text-sage">{recipe.nutrition.protein}g P</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {recipe.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustom(recipe.id)}
                          aria-label={`Delete ${recipe.title}`}
                          className="rounded-lg p-1.5 text-forest/45 transition-colors hover:bg-terracotta-soft hover:text-terracotta"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onQuickPlan(recipe)}
                        className="btn-emerald btn-shimmer inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Plan</span>
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
