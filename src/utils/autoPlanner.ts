import { DAYS_OF_WEEK } from '../data/recipes';
import type { DayOfWeek, DietaryTag, MealType, Recipe, WeekPlan } from '../types';
import { normalizeIngredientName } from './grocery';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

export interface AutoPlanOptions {
  dietaryTag: 'Any' | DietaryTag;
  calorieGoal: number;
  includeWeekend: boolean;
  onlyEmpty: boolean;
  zeroWasteBias: boolean;
}

export interface AutoPlanResult {
  weekPlan: WeekPlan;
  mealsAdded: number;
  sharedIngredientsCount: number;
  avgCalories: number;
}

/**
 * Constraint-aware randomized meal-plan generator.
 * Scores candidates by calorie target fit, variety (avoiding repeats),
 * and shared-ingredient overlap (reducing grocery waste).
 */
export function generateAutoPlan(
  currentPlan: WeekPlan,
  recipes: Recipe[],
  options: AutoPlanOptions
): AutoPlanResult {
  const days: DayOfWeek[] = options.includeWeekend
    ? [...DAYS_OF_WEEK]
    : DAYS_OF_WEEK.slice(0, 5);

  const nextPlan: WeekPlan = {
    Mon: { ...currentPlan.Mon },
    Tue: { ...currentPlan.Tue },
    Wed: { ...currentPlan.Wed },
    Thu: { ...currentPlan.Thu },
    Fri: { ...currentPlan.Fri },
    Sat: { ...currentPlan.Sat },
    Sun: { ...currentPlan.Sun },
  };

  // Pre-filter pool by dietary tag (fallback to full catalog if too few matches)
  const matchingPool =
    options.dietaryTag === 'Any'
      ? recipes
      : recipes.filter((r) => r.tags.includes(options.dietaryTag as DietaryTag));
  const pool = matchingPool.length >= 3 ? matchingPool : recipes;

  // Track ingredient frequencies & recipe usage across the plan
  const ingredientCounts = new Map<string, number>();
  const recipeUsage = new Map<string, number>();

  const recordRecipe = (recipe: Recipe) => {
    recipeUsage.set(recipe.id, (recipeUsage.get(recipe.id) ?? 0) + 1);
    const seen = new Set<string>();
    for (const ing of recipe.ingredients) {
      const n = normalizeIngredientName(ing.name);
      if (!seen.has(n)) {
        seen.add(n);
        ingredientCounts.set(n, (ingredientCounts.get(n) ?? 0) + 1);
      }
    }
  };

  // Seed counts from preserved slots
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  if (options.onlyEmpty) {
    for (const d of days) {
      for (const m of MEAL_TYPES) {
        const slot = nextPlan[d][m];
        if (slot) {
          const r = recipeMap.get(slot.recipeId);
          if (r) recordRecipe(r);
        }
      }
    }
  } else {
    for (const d of days) {
      nextPlan[d] = {};
    }
  }

  let mealsAdded = 0;

  for (let dIdx = 0; dIdx < days.length; dIdx++) {
    const day = days[dIdx];
    const prevDay = dIdx > 0 ? days[dIdx - 1] : null;
    const targetPerMeal = options.calorieGoal / 3;

    let dayCalories = 0;
    for (const m of MEAL_TYPES) {
      const existing = nextPlan[day][m];
      if (existing) {
        dayCalories += recipeMap.get(existing.recipeId)?.nutrition.calories ?? 0;
      }
    }

    for (const mealType of MEAL_TYPES) {
      if (options.onlyEmpty && nextPlan[day][mealType]) continue;

      const mealCandidates = pool.filter((r) => r.mealTypes.includes(mealType));
      const candidates = mealCandidates.length > 0 ? mealCandidates : pool;

      const remainingEmpty = MEAL_TYPES.filter(
        (m) => m === mealType || !nextPlan[day][m]
      ).length;
      const idealCal =
        remainingEmpty > 0
          ? Math.max(250, (options.calorieGoal - dayCalories) / remainingEmpty)
          : targetPerMeal;

      // Score each candidate
      const scored = candidates.map((recipe) => {
        let score = 100;

        // 1. Variety penalty (avoid repeats & back-to-back days)
        const uses = recipeUsage.get(recipe.id) ?? 0;
        score -= uses * 28;
        if (prevDay && nextPlan[prevDay][mealType]?.recipeId === recipe.id) {
          score -= 40;
        }
        if (MEAL_TYPES.some((m) => nextPlan[day][m]?.recipeId === recipe.id)) {
          score -= 60;
        }

        // 2. Calorie fit
        const calDiff = Math.abs(recipe.nutrition.calories - idealCal);
        score -= calDiff * 0.08;

        // 3. Zero-waste ingredient overlap bonus
        if (options.zeroWasteBias) {
          let overlap = 0;
          for (const ing of recipe.ingredients) {
            const n = normalizeIngredientName(ing.name);
            if ((ingredientCounts.get(n) ?? 0) > 0) overlap += 1;
          }
          score += overlap * 9;
        }

        // 4. Gentle randomness so Regenerate yields fresh combos
        score += Math.random() * 18;

        return { recipe, score };
      });

      scored.sort((a, b) => b.score - a.score);
      const chosen = scored[0]?.recipe;
      if (!chosen) continue;

      nextPlan[day][mealType] = {
        recipeId: chosen.id,
        servings: chosen.baseServings,
      };
      dayCalories += chosen.nutrition.calories;
      mealsAdded += 1;
      recordRecipe(chosen);
    }
  }

  let sharedIngredientsCount = 0;
  for (const count of ingredientCounts.values()) {
    if (count > 1) sharedIngredientsCount += 1;
  }

  let totalCal = 0;
  let plannedDays = 0;
  for (const d of days) {
    let dc = 0;
    for (const m of MEAL_TYPES) {
      const s = nextPlan[d][m];
      if (s) dc += recipeMap.get(s.recipeId)?.nutrition.calories ?? 0;
    }
    if (dc > 0) {
      plannedDays += 1;
      totalCal += dc;
    }
  }

  return {
    weekPlan: nextPlan,
    mealsAdded,
    sharedIngredientsCount,
    avgCalories: plannedDays > 0 ? Math.round(totalCal / plannedDays) : 0,
  };
}
