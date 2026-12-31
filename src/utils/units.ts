import type { UnitSystem } from '../types';

const FRACTION_MAP: Array<[number, string]> = [
  [0, ''],
  [0.125, '⅛'],
  [0.25, '¼'],
  [0.333, '⅓'],
  [0.5, '½'],
  [0.667, '⅔'],
  [0.75, '¾'],
];

/**
 * Formats a numeric quantity into clean human-friendly fractions (e.g. 1.5 -> "1½").
 * For metric units (g, ml, kg, l), rounds neatly without fractions.
 */
export function formatQuantity(value: number, unit: string): string {
  if (!Number.isFinite(value) || value <= 0) return '';

  const u = normalizeUnit(unit);
  const isMetricWeightOrVol = u === 'g' || u === 'ml';

  if (isMetricWeightOrVol) {
    if (value >= 100) return String(Math.round(value / 5) * 5);
    return String(Math.round(value));
  }

  if (u === 'kg' || u === 'l') {
    const rounded = Math.round(value * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
  }

  const whole = Math.floor(value);
  const rem = value - whole;

  let bestFrac = '';
  let bestDiff = Infinity;
  let roundUp = false;

  for (const [f, sym] of FRACTION_MAP) {
    const diff = Math.abs(rem - f);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestFrac = sym;
    }
  }

  if (Math.abs(rem - 1) < bestDiff) {
    roundUp = true;
    bestFrac = '';
  }

  const finalWhole = roundUp ? whole + 1 : whole;
  if (finalWhole === 0 && !bestFrac) return '⅛';
  if (finalWhole === 0) return bestFrac;
  return bestFrac ? `${finalWhole}${bestFrac}` : String(finalWhole);
}

/**
 * Canonicalizes unit spellings for comparison and display.
 */
export function normalizeUnit(unit: string): string {
  const cleaned = unit.trim().toLowerCase();
  const map: Record<string, string> = {
    '': '',
    g: 'g',
    gram: 'g',
    grams: 'g',
    kg: 'kg',
    kilogram: 'kg',
    kilograms: 'kg',
    ml: 'ml',
    milliliter: 'ml',
    milliliters: 'ml',
    l: 'l',
    liter: 'l',
    liters: 'l',
    oz: 'oz',
    ounce: 'oz',
    ounces: 'oz',
    lb: 'lb',
    lbs: 'lb',
    pound: 'lb',
    pounds: 'lb',
    cup: 'cup',
    cups: 'cup',
    tbsp: 'tbsp',
    tablespoon: 'tbsp',
    tablespoons: 'tbsp',
    tsp: 'tsp',
    teaspoon: 'tsp',
    teaspoons: 'tsp',
    clove: 'clove',
    cloves: 'clove',
    can: 'can',
    cans: 'can',
    bunch: 'bunch',
    bunches: 'bunch',
    slice: 'slice',
    slices: 'slice',
    fillet: 'fillet',
    fillets: 'fillet',
    egg: 'egg',
    eggs: 'egg',
    sprig: 'sprig',
    sprigs: 'sprig',
    pinch: 'pinch',
    pinches: 'pinch',
  };
  return map[cleaned] ?? cleaned;
}

/**
 * Formats singular/plural unit label based on numeric quantity.
 */
export function pluralizeUnit(unit: string, qty: number): string {
  if (!unit) return '';
  const u = normalizeUnit(unit);
  const invariable = ['g', 'kg', 'ml', 'l', 'oz', 'lb', 'tbsp', 'tsp'];
  if (invariable.includes(u)) return u;
  if (qty <= 1.01) return u;
  const plurals: Record<string, string> = {
    cup: 'cups',
    clove: 'cloves',
    can: 'cans',
    bunch: 'bunches',
    slice: 'slices',
    fillet: 'fillets',
    egg: 'eggs',
    sprig: 'sprigs',
    pinch: 'pinches',
  };
  return plurals[u] ?? `${u}s`;
}

/**
 * Converts a quantity & unit between US and Metric systems for display.
 */
export function convertUnit(
  quantity: number,
  unit: string,
  target: UnitSystem
): { quantity: number; unit: string } {
  const u = normalizeUnit(unit);

  if (target === 'metric') {
    switch (u) {
      case 'oz':
        return { quantity: quantity * 28.35, unit: 'g' };
      case 'lb':
        return { quantity: quantity * 453.6, unit: 'g' };
      case 'cup':
        return { quantity: quantity * 240, unit: 'ml' };
      case 'tbsp':
        return { quantity: quantity * 15, unit: 'ml' };
      case 'tsp':
        return { quantity: quantity * 5, unit: 'ml' };
      default:
        return { quantity, unit: u };
    }
  }

  // target === 'us'
  switch (u) {
    case 'g':
      if (quantity >= 450) {
        return { quantity: quantity / 453.6, unit: 'lb' };
      }
      return { quantity: quantity / 28.35, unit: 'oz' };
    case 'kg':
      return { quantity: quantity * 2.205, unit: 'lb' };
    case 'ml':
      if (quantity >= 60) {
        return { quantity: quantity / 240, unit: 'cup' };
      }
      if (quantity >= 15) {
        return { quantity: quantity / 15, unit: 'tbsp' };
      }
      return { quantity: quantity / 5, unit: 'tsp' };
    case 'l':
      return { quantity: quantity * 4.227, unit: 'cup' };
    default:
      return { quantity, unit: u };
  }
}

export function scaleQuantity(
  baseQuantity: number,
  baseServings: number,
  targetServings: number
): number {
  if (baseServings <= 0) return baseQuantity;
  return baseQuantity * (targetServings / baseServings);
}

export function formatIngredientLine(
  quantity: number,
  unit: string,
  targetSystem: UnitSystem
): string {
  const converted = convertUnit(quantity, unit, targetSystem);
  const qtyStr = formatQuantity(converted.quantity, converted.unit);
  const unitStr = pluralizeUnit(converted.unit, converted.quantity);
  return [qtyStr, unitStr].filter(Boolean).join(' ');
}
