import type { Ingredient, Recipe } from '../types';
import { normalizeIngredientName } from './grocery';

export interface PantryStaple {
  key: string;
  label: string;
  recipeCount: number;
}

export interface PantryMatch {
  recipe: Recipe;
  matchPercent: number;
  have: Ingredient[];
  missing: Ingredient[];
}

/**
 * Extracts all unique ingredients sorted by how many recipes use them.
 */
export function getPantryStaples(recipes: Recipe[]): PantryStaple[] {
  const map = new Map<string, { label: string; count: number }>();

  for (const r of recipes) {
    const seen = new Set<string>();
    for (const ing of r.ingredients) {
      const key = normalizeIngredientName(ing.name);
      if (seen.has(key)) continue;
      seen.add(key);
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { label: ing.name, count: 1 });
      }
    }
  }

  return Array.from(map.entries())
    .map(([key, v]) => ({ key, label: v.label, recipeCount: v.count }))
    .sort((a, b) => b.recipeCount - a.recipeCount || a.label.localeCompare(b.label));
}

/**
 * Ranks recipes by how well they match a user's available fridge/pantry ingredients.
 */
export function matchRecipesToPantry(
  recipes: Recipe[],
  selectedNormalizedKeys: string[]
): PantryMatch[] {
  const available = new Set(
    selectedNormalizedKeys.map((k) => normalizeIngredientName(k)).filter(Boolean)
  );

  return recipes
    .map((recipe) => {
      const have: Ingredient[] = [];
      const missing: Ingredient[] = [];

      for (const ing of recipe.ingredients) {
        const key = normalizeIngredientName(ing.name);
        if (available.has(key)) {
          have.push(ing);
        } else {
          missing.push(ing);
        }
      }

      const total = recipe.ingredients.length || 1;
      const matchPercent = Math.round((have.length / total) * 100);
      return { recipe, matchPercent, have, missing };
    })
    .sort(
      (a, b) =>
        b.matchPercent - a.matchPercent ||
        a.missing.length - b.missing.length ||
        a.recipe.title.localeCompare(b.recipe.title)
    );
}
