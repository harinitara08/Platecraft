import type { DayPlan, Nutrition, Recipe, WeekPlan, DayOfWeek } from '../types';

const MEAL_ORDER = ['Breakfast', 'Lunch', 'Dinner'] as const;

export function getDayNutrition(dayPlan: DayPlan | undefined, recipes: Recipe[]): Nutrition {
  const totals: Nutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  if (!dayPlan) return totals;

  const map = new Map(recipes.map((r) => [r.id, r]));
  for (const mealType of MEAL_ORDER) {
    const slot = dayPlan[mealType];
    if (!slot) continue;
    const recipe = map.get(slot.recipeId);
    if (!recipe) continue;
    // Daily nutrition reflects 1 serving per planned meal on the personal calendar
    totals.calories += recipe.nutrition.calories;
    totals.protein += recipe.nutrition.protein;
    totals.carbs += recipe.nutrition.carbs;
    totals.fat += recipe.nutrition.fat;
  }

  return {
    calories: Math.round(totals.calories),
    protein: Math.round(totals.protein),
    carbs: Math.round(totals.carbs),
    fat: Math.round(totals.fat),
  };
}

export function getWeekNutritionAverage(
  weekPlan: WeekPlan,
  recipes: Recipe[],
  days: DayOfWeek[]
): Nutrition & { plannedDays: number } {
  const sum: Nutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  let plannedDays = 0;

  for (const day of days) {
    const dn = getDayNutrition(weekPlan[day], recipes);
    if (dn.calories > 0) {
      plannedDays += 1;
      sum.calories += dn.calories;
      sum.protein += dn.protein;
      sum.carbs += dn.carbs;
      sum.fat += dn.fat;
    }
  }

  if (plannedDays === 0) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0, plannedDays: 0 };
  }

  return {
    calories: Math.round(sum.calories / plannedDays),
    protein: Math.round(sum.protein / plannedDays),
    carbs: Math.round(sum.carbs / plannedDays),
    fat: Math.round(sum.fat / plannedDays),
    plannedDays,
  };
}
