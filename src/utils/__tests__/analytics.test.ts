import { describe, expect, it } from 'vitest';
import { INITIAL_RECIPES, INITIAL_WEEK_PLAN } from '../../data/recipes';
import { computeWeeklyInsights } from '../analytics';

describe('weekly insights analytics', () => {
  it('computes macro shares, reuse score, and cost savings accurately', () => {
    const stats = computeWeeklyInsights(INITIAL_WEEK_PLAN, INITIAL_RECIPES);

    expect(stats.totalMeals).toBe(14);
    expect(stats.plannedDays).toBe(5);
    expect(stats.avgCalories).toBeGreaterThan(1000);
    expect(
      stats.macroShares.proteinPct + stats.macroShares.carbsPct + stats.macroShares.fatPct
    ).toBe(100);
    expect(stats.reusedIngredients).toBeGreaterThan(0);
    expect(stats.reuseScore).toBeGreaterThan(0);
    expect(stats.estimatedSavingsFromReuse).toBeGreaterThan(0);
    expect(stats.tagCounts.length).toBeGreaterThan(0);
  });
});
