import { Clock } from 'lucide-react';
import type { Recipe } from '../types';

interface RecipeMarqueeProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
}

const MEAL_DOT: Record<string, string> = {
  Breakfast: 'bg-gradient-to-br from-[#F59E0B] to-[#FB923C]',
  Lunch: 'bg-gradient-to-br from-[#10B981] to-[#14B8A6]',
  Dinner: 'bg-gradient-to-br from-[#FF6B57] to-[#EC4899]',
};

/**
 * Seamless infinite scrolling recipe showcase strip that pauses on hover.
 */
export function RecipeMarquee({ recipes, onSelectRecipe }: RecipeMarqueeProps) {
  if (recipes.length === 0) return null;
  // Duplicate once for seamless 0% -> -50% infinite loop
  const track = [...recipes, ...recipes];

  return (
    <div
      className="no-print relative mt-5 w-full min-w-0 overflow-hidden py-1.5"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
      }}
      aria-label="Quick recipe showcase"
    >
      <div className="marquee-track flex w-max gap-3">
        {track.map((recipe, idx) => {
          const primaryMeal = recipe.mealTypes[0] ?? 'Dinner';
          const dotClass = MEAL_DOT[primaryMeal] ?? MEAL_DOT.Dinner;
          return (
            <button
              key={`${recipe.id}-${idx}`}
              type="button"
              onClick={() => onSelectRecipe(recipe)}
              className="group glass-pill flex shrink-0 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.04] hover:border-sage/50 hover:shadow-[0_12px_26px_-10px_var(--c-shadow)]"
            >
              <img
                src={recipe.image}
                alt=""
                className="h-9 w-9 rounded-full object-cover ring-2 ring-border-warm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
              />
              <div className="text-left">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold leading-tight text-forest transition-colors group-hover:text-sage">
                  <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                  {recipe.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[10.5px] font-medium text-forest/65">
                  <Clock className="h-2.5 w-2.5 text-sage" />
                  {recipe.prepMinutes + recipe.cookMinutes}m · {recipe.nutrition.calories} kcal
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
