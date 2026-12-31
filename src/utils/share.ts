import { DAYS_OF_WEEK } from '../data/recipes';
import type { DayOfWeek, MealType, ThemeId, WeekPlan } from '../types';

const MEALS: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];
const DAY_SHORT: Record<DayOfWeek, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};
const MEAL_SHORT: Record<MealType, number> = {
  Breakfast: 0,
  Lunch: 1,
  Dinner: 2,
};

interface SharePayload {
  v: 1;
  g: number; // calorie goal
  t?: ThemeId;
  s: Array<[number, number, string, number]>; // [dayIdx, mealIdx, recipeId, servings]
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a weekly meal plan + calorie goal + theme into a compact URL hash string.
 */
export function encodeSharePlan(
  weekPlan: WeekPlan,
  calorieGoal: number,
  theme?: ThemeId
): string {
  const slots: SharePayload['s'] = [];
  for (const day of DAYS_OF_WEEK) {
    for (const meal of MEALS) {
      const entry = weekPlan[day]?.[meal];
      if (!entry) continue;
      slots.push([DAY_SHORT[day], MEAL_SHORT[meal], entry.recipeId, entry.servings]);
    }
  }
  const payload: SharePayload = { v: 1, g: calorieGoal, t: theme, s: slots };
  return toBase64Url(JSON.stringify(payload));
}

/**
 * Decodes a shared URL hash string back into a validated WeekPlan, or null if invalid.
 */
export function decodeSharePlan(
  encoded: string
): { weekPlan: WeekPlan; calorieGoal: number; theme?: ThemeId } | null {
  try {
    const raw = fromBase64Url(encoded.trim());
    const parsed = JSON.parse(raw) as SharePayload;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.s)) return null;

    const weekPlan: WeekPlan = {
      Mon: {},
      Tue: {},
      Wed: {},
      Thu: {},
      Fri: {},
      Sat: {},
      Sun: {},
    };

    for (const tuple of parsed.s) {
      if (!Array.isArray(tuple) || tuple.length < 4) continue;
      const [dIdx, mIdx, recipeId, servings] = tuple;
      const day = DAYS_OF_WEEK[dIdx];
      const meal = MEALS[mIdx];
      if (!day || !meal || typeof recipeId !== 'string') continue;
      const safeServings =
        typeof servings === 'number' && servings >= 1 && servings <= 16
          ? Math.round(servings)
          : 2;
      weekPlan[day][meal] = { recipeId, servings: safeServings };
    }

    const calorieGoal =
      typeof parsed.g === 'number' && parsed.g >= 1000 && parsed.g <= 6000
        ? Math.round(parsed.g)
        : 2000;

    const theme =
      parsed.t === 'royal' || parsed.t === 'obsidian' || parsed.t === 'matcha'
        ? parsed.t
        : undefined;

    return { weekPlan, calorieGoal, theme };
  } catch {
    return null;
  }
}

export function buildShareUrl(
  weekPlan: WeekPlan,
  calorieGoal: number,
  theme?: ThemeId
): string {
  const token = encodeSharePlan(weekPlan, calorieGoal, theme);
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#plan=${token}`;
}
