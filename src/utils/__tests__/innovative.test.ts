import { describe, expect, it } from 'vitest';
import { INITIAL_RECIPES, INITIAL_WEEK_PLAN } from '../../data/recipes';
import { generateAutoPlan } from '../autoPlanner';
import { getPantryStaples, matchRecipesToPantry } from '../pantry';
import { decodeSharePlan, encodeSharePlan } from '../share';

describe('innovative features utilities', () => {
  it('auto-plans empty slots and respects dietary goal filters', () => {
    const emptyWeek = {
      Mon: {},
      Tue: {},
      Wed: {},
      Thu: {},
      Fri: {},
      Sat: {},
      Sun: {},
    };

    const result = generateAutoPlan(emptyWeek, INITIAL_RECIPES, {
      dietaryTag: 'Vegetarian',
      calorieGoal: 1600,
      includeWeekend: false,
      onlyEmpty: false,
      zeroWasteBias: true,
    });

    expect(result.mealsAdded).toBe(15); // 5 days * 3 meals
    expect(result.avgCalories).toBeGreaterThan(0);
    expect(result.sharedIngredientsCount).toBeGreaterThan(0);

    // Every planned Mon-Fri meal should be Vegetarian
    const map = new Map(INITIAL_RECIPES.map((r) => [r.id, r]));
    for (const day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const) {
      for (const meal of ['Breakfast', 'Lunch', 'Dinner'] as const) {
        const slot = result.weekPlan[day][meal];
        expect(slot).toBeDefined();
        expect(map.get(slot!.recipeId)?.tags).toContain('Vegetarian');
      }
    }
  });

  it('ranks pantry matches and calculates missing ingredients accurately', () => {
    const staples = getPantryStaples(INITIAL_RECIPES);
    expect(staples.length).toBeGreaterThan(10);

    const matches = matchRecipesToPantry(INITIAL_RECIPES, [
      'sourdough bread',
      'avocado',
      'eggs',
      'lemons',
      'red pepper flakes',
      'sea salt',
    ]);

    const top = matches[0];
    expect(top.recipe.id).toBe('avocado-toast');
    expect(top.matchPercent).toBe(100);
    expect(top.missing).toHaveLength(0);
  });

  it('encodes and decodes shareable meal-plan URL tokens cleanly', () => {
    const token = encodeSharePlan(INITIAL_WEEK_PLAN, 2200, 'royal');
    expect(token.length).toBeGreaterThan(20);

    const decoded = decodeSharePlan(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.calorieGoal).toBe(2200);
    expect(decoded?.theme).toBe('royal');
    expect(decoded?.weekPlan.Mon.Dinner?.recipeId).toBe('lemon-herb-salmon');

    expect(decodeSharePlan('not-valid-base64!!!')).toBeNull();
  });
});
