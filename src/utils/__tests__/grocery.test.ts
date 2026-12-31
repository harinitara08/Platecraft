import { describe, expect, it } from 'vitest';
import type { Recipe, WeekPlan } from '../../types';
import { buildGroceryList, normalizeIngredientName } from '../grocery';

const sampleRecipes: Recipe[] = [
  {
    id: 'r1',
    title: 'Pasta One',
    description: '',
    image: '',
    mealTypes: ['Dinner'],
    tags: [],
    prepMinutes: 5,
    cookMinutes: 10,
    baseServings: 2,
    difficulty: 'Easy',
    nutrition: { calories: 400, protein: 15, carbs: 50, fat: 12 },
    ingredients: [
      { id: '1', name: 'Fresh Garlic', quantity: 2, unit: 'clove', aisle: 'Produce' },
      { id: '2', name: 'Olive Oil', quantity: 2, unit: 'tbsp', aisle: 'Spices & Oils' },
    ],
    steps: [],
  },
  {
    id: 'r2',
    title: 'Stir Fry Two',
    description: '',
    image: '',
    mealTypes: ['Dinner'],
    tags: [],
    prepMinutes: 5,
    cookMinutes: 10,
    baseServings: 4,
    difficulty: 'Easy',
    nutrition: { calories: 450, protein: 20, carbs: 55, fat: 14 },
    ingredients: [
      { id: '3', name: 'Garlic', quantity: 4, unit: 'cloves', aisle: 'Produce' },
      { id: '4', name: 'Olive Oil', quantity: 3, unit: 'tsp', aisle: 'Spices & Oils' },
    ],
    steps: [],
  },
];

const emptyWeek = (): WeekPlan => ({
  Mon: {},
  Tue: {},
  Wed: {},
  Thu: {},
  Fri: {},
  Sat: {},
  Sun: {},
});

describe('grocery aggregation algorithm', () => {
  it('normalizes ingredient prefixes and casing', () => {
    expect(normalizeIngredientName('Fresh Garlic')).toBe('garlic');
    expect(normalizeIngredientName('Baby Spinach')).toBe('spinach');
  });

  it('merges duplicate ingredients across meals and scales per slot servings', () => {
    const plan = emptyWeek();
    // Pasta One scaled 2 -> 4 (2x => 4 cloves garlic, 4 tbsp oil)
    plan.Mon.Dinner = { recipeId: 'r1', servings: 4 };
    // Stir Fry Two at base 4 (1x => 4 cloves garlic, 3 tsp = 1 tbsp oil)
    plan.Tue.Dinner = { recipeId: 'r2', servings: 4 };

    const result = buildGroceryList(plan, sampleRecipes, [
      { id: 'c1', name: 'Sparkling Water', quantity: 2, unit: 'can', aisle: 'Pantry' },
    ]);

    expect(result.mealCount).toBe(2);
    expect(result.mergedCount).toBe(2);

    const garlic = result.grouped.Produce.find((i) =>
      i.name.toLowerCase().includes('garlic')
    );
    expect(garlic?.quantity).toBe(8);
    expect(garlic?.unit).toBe('clove');
    expect(garlic?.merged).toBe(true);
    expect(garlic?.sources).toEqual(['Pasta One', 'Stir Fry Two']);

    const oil = result.grouped['Spices & Oils'].find((i) =>
      i.name.toLowerCase().includes('olive oil')
    );
    expect(oil?.quantity).toBe(5);
    expect(oil?.unit).toBe('tbsp');
    expect(oil?.merged).toBe(true);

    expect(result.grouped.Pantry.some((i) => i.name === 'Sparkling Water' && i.isCustom)).toBe(
      true
    );
  });
});
