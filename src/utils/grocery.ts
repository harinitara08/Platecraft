import type {
  Aisle,
  CustomGroceryItem,
  DayOfWeek,
  MealType,
  MergedGroceryItem,
  Recipe,
  WeekPlan,
} from '../types';
import { normalizeUnit, scaleQuantity } from './units';

export const AISLE_ORDER: Aisle[] = [
  'Produce',
  'Protein & Dairy',
  'Pantry',
  'Bakery',
  'Spices & Oils',
];

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

/**
 * Normalizes an ingredient name for smart duplicate detection.
 * e.g. "Fresh Garlic" -> "garlic", "Tomatoes" -> "tomato"
 */
export function normalizeIngredientName(raw: string): string {
  let name = raw.trim().toLowerCase();
  name = name.replace(/^(fresh|ripe|baby|chopped|diced|sliced|minced)\s+/, '');
  name = name.replace(/\s+/g, ' ');
  return name;
}

/**
 * Returns a base dimension and conversion factor so compatible units can be merged.
 */
function getUnitGroup(unit: string): { group: string; factor: number; canonical: string } {
  const u = normalizeUnit(unit);
  switch (u) {
    case 'tsp':
      return { group: 'volume_us', factor: 1, canonical: 'tsp' };
    case 'tbsp':
      return { group: 'volume_us', factor: 3, canonical: 'tsp' };
    case 'cup':
      return { group: 'volume_us', factor: 48, canonical: 'tsp' };
    case 'ml':
      return { group: 'volume_metric', factor: 1, canonical: 'ml' };
    case 'l':
      return { group: 'volume_metric', factor: 1000, canonical: 'ml' };
    case 'g':
      return { group: 'weight_metric', factor: 1, canonical: 'g' };
    case 'kg':
      return { group: 'weight_metric', factor: 1000, canonical: 'g' };
    case 'oz':
      return { group: 'weight_us', factor: 1, canonical: 'oz' };
    case 'lb':
      return { group: 'weight_us', factor: 16, canonical: 'oz' };
    default:
      return { group: `unit:${u}`, factor: 1, canonical: u };
  }
}

/**
 * Picks the most natural display unit after merging compatible volumes/weights.
 */
function pickBestUnit(group: string, totalBase: number): { quantity: number; unit: string } {
  if (group === 'volume_us') {
    if (totalBase >= 48) return { quantity: totalBase / 48, unit: 'cup' };
    if (totalBase >= 3) return { quantity: totalBase / 3, unit: 'tbsp' };
    return { quantity: totalBase, unit: 'tsp' };
  }
  if (group === 'volume_metric') {
    if (totalBase >= 1000) return { quantity: totalBase / 1000, unit: 'l' };
    return { quantity: totalBase, unit: 'ml' };
  }
  if (group === 'weight_metric') {
    if (totalBase >= 1000) return { quantity: totalBase / 1000, unit: 'kg' };
    return { quantity: totalBase, unit: 'g' };
  }
  if (group === 'weight_us') {
    if (totalBase >= 16) return { quantity: totalBase / 16, unit: 'lb' };
    return { quantity: totalBase, unit: 'oz' };
  }
  return { quantity: totalBase, unit: group.replace(/^unit:/, '') };
}

/**
 * Aggregates and smart-merges ingredients across all scheduled meals in a WeekPlan,
 * plus any custom manually-added grocery items.
 */
export function buildGroceryList(
  weekPlan: WeekPlan,
  recipes: Recipe[],
  customItems: CustomGroceryItem[] = []
): {
  items: MergedGroceryItem[];
  grouped: Record<Aisle, MergedGroceryItem[]>;
  mealCount: number;
  mergedCount: number;
} {
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));

  interface Accumulator {
    name: string;
    group: string;
    totalBase: number;
    aisle: Aisle;
    sources: Set<string>;
    occurrences: number;
  }

  const buckets = new Map<string, Accumulator>();
  let mealCount = 0;

  for (const day of DAYS) {
    for (const mealType of MEAL_TYPES) {
      const slot = weekPlan[day]?.[mealType];
      if (!slot) continue;
      const recipe = recipeMap.get(slot.recipeId);
      if (!recipe) continue;

      mealCount += 1;
      for (const ing of recipe.ingredients) {
        const normName = normalizeIngredientName(ing.name);
        const { group, factor } = getUnitGroup(ing.unit);
        const key = `${normName}__${group}`;
        const scaledQty = scaleQuantity(ing.quantity, recipe.baseServings, slot.servings);

        const existing = buckets.get(key);
        if (existing) {
          existing.totalBase += scaledQty * factor;
          existing.sources.add(recipe.title);
          existing.occurrences += 1;
        } else {
          buckets.set(key, {
            name: ing.name,
            group,
            totalBase: scaledQty * factor,
            aisle: ing.aisle,
            sources: new Set([recipe.title]),
            occurrences: 1,
          });
        }
      }
    }
  }

  const items: MergedGroceryItem[] = [];
  let mergedCount = 0;

  for (const [key, acc] of buckets.entries()) {
    const { quantity, unit } = pickBestUnit(acc.group, acc.totalBase);
    const merged = acc.occurrences > 1;
    if (merged) mergedCount += 1;

    items.push({
      key,
      name: acc.name,
      quantity,
      unit,
      aisle: acc.aisle,
      merged,
      sources: Array.from(acc.sources),
    });
  }

  for (const custom of customItems) {
    items.push({
      key: `custom__${custom.id}`,
      name: custom.name,
      quantity: custom.quantity,
      unit: custom.unit,
      aisle: custom.aisle,
      merged: false,
      sources: ['Custom item'],
      isCustom: true,
    });
  }

  items.sort((a, b) => a.name.localeCompare(b.name));

  const grouped: Record<Aisle, MergedGroceryItem[]> = {
    Produce: [],
    'Protein & Dairy': [],
    Pantry: [],
    Bakery: [],
    'Spices & Oils': [],
  };

  for (const item of items) {
    grouped[item.aisle].push(item);
  }

  return { items, grouped, mealCount, mergedCount };
}
