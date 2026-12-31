import { DAYS_OF_WEEK } from '../data/recipes';
import type { Aisle, DayOfWeek, DietaryTag, Recipe, WeekPlan } from '../types';
import { buildGroceryList } from './grocery';
import { getDayNutrition } from './nutrition';

const AISLE_UNIT_COST: Record<Aisle, number> = {
  Produce: 2.1,
  'Protein & Dairy': 4.4,
  Pantry: 1.9,
  Bakery: 2.6,
  'Spices & Oils': 0.9,
};

export interface DayStat {
  day: DayOfWeek;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealsPlanned: number;
}

export interface WeeklyInsights {
  days: DayStat[];
  totalMeals: number;
  plannedDays: number;
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  macroShares: { proteinPct: number; carbsPct: number; fatPct: number };
  uniqueIngredients: number;
  reusedIngredients: number;
  singleUseIngredients: number;
  reuseScore: number; // 0-100
  estimatedWeeklyCost: number;
  estimatedSavingsFromReuse: number;
  estimatedMinutesTotal: number;
  tagCounts: Array<{ tag: DietaryTag; count: number }>;
  singleUseNames: string[];
  reusedNames: string[];
}

export function computeWeeklyInsights(
  weekPlan: WeekPlan,
  recipes: Recipe[]
): WeeklyInsights {
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));
  const days: DayStat[] = [];
  let totalMeals = 0;
  let plannedDays = 0;
  let sumCal = 0;
  let sumP = 0;
  let sumC = 0;
  let sumF = 0;
  let estimatedMinutesTotal = 0;
  const tagMap = new Map<DietaryTag, number>();

  for (const day of DAYS_OF_WEEK) {
    const plan = weekPlan[day];
    const dn = getDayNutrition(plan, recipes);
    const mealKeys = (['Breakfast', 'Lunch', 'Dinner'] as const).filter(
      (m) => Boolean(plan?.[m])
    );
    totalMeals += mealKeys.length;

    for (const m of mealKeys) {
      const slot = plan[m];
      if (!slot) continue;
      const r = recipeMap.get(slot.recipeId);
      if (!r) continue;
      estimatedMinutesTotal += r.prepMinutes + r.cookMinutes;
      for (const t of r.tags) {
        tagMap.set(t, (tagMap.get(t) ?? 0) + 1);
      }
    }

    if (dn.calories > 0) {
      plannedDays += 1;
      sumCal += dn.calories;
      sumP += dn.protein;
      sumC += dn.carbs;
      sumF += dn.fat;
    }

    days.push({
      day,
      calories: dn.calories,
      protein: dn.protein,
      carbs: dn.carbs,
      fat: dn.fat,
      mealsPlanned: mealKeys.length,
    });
  }

  const macroGrams = sumP + sumC + sumF;
  const proteinPct = macroGrams > 0 ? Math.round((sumP / macroGrams) * 100) : 0;
  const carbsPct = macroGrams > 0 ? Math.round((sumC / macroGrams) * 100) : 0;
  const fatPct = macroGrams > 0 ? Math.max(0, 100 - proteinPct - carbsPct) : 0;

  const grocery = buildGroceryList(weekPlan, recipes);
  const uniqueIngredients = grocery.items.length;
  const reusedItems = grocery.items.filter((i) => i.merged);
  const singleUseItems = grocery.items.filter((i) => !i.merged);
  const reuseScore =
    uniqueIngredients > 0
      ? Math.round((reusedItems.length / uniqueIngredients) * 100)
      : 0;

  let estimatedWeeklyCost = 0;
  let estimatedSavingsFromReuse = 0;
  for (const item of grocery.items) {
    const base = AISLE_UNIT_COST[item.aisle] ?? 2;
    estimatedWeeklyCost += base;
    if (item.merged && item.sources.length > 1) {
      // Buying one shared pack/bunch instead of separate ones saves ~45% per extra reuse
      estimatedSavingsFromReuse += base * 0.45 * (item.sources.length - 1);
    }
  }

  const tagCounts = Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  return {
    days,
    totalMeals,
    plannedDays,
    avgCalories: plannedDays > 0 ? Math.round(sumCal / plannedDays) : 0,
    avgProtein: plannedDays > 0 ? Math.round(sumP / plannedDays) : 0,
    avgCarbs: plannedDays > 0 ? Math.round(sumC / plannedDays) : 0,
    avgFat: plannedDays > 0 ? Math.round(sumF / plannedDays) : 0,
    macroShares: { proteinPct, carbsPct, fatPct },
    uniqueIngredients,
    reusedIngredients: reusedItems.length,
    singleUseIngredients: singleUseItems.length,
    reuseScore,
    estimatedWeeklyCost: Math.round(estimatedWeeklyCost * 100) / 100,
    estimatedSavingsFromReuse: Math.round(estimatedSavingsFromReuse * 100) / 100,
    estimatedMinutesTotal,
    tagCounts,
    singleUseNames: singleUseItems.slice(0, 6).map((i) => i.name),
    reusedNames: reusedItems.slice(0, 6).map((i) => i.name),
  };
}
