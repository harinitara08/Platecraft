export type MealType = 'Breakfast' | 'Lunch' | 'Dinner';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type DietaryTag =
  | 'High-Protein'
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Under 30m';

export type Aisle =
  | 'Produce'
  | 'Pantry'
  | 'Protein & Dairy'
  | 'Spices & Oils'
  | 'Bakery';

export type UnitSystem = 'us' | 'metric';

export type NavTab = 'planner' | 'recipes' | 'grocery' | 'saved' | 'insights';

export type ThemeId = 'royal' | 'obsidian' | 'matcha';

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: Aisle;
  notes?: string;
}

export interface RecipeStep {
  instruction: string;
  durationMinutes?: number;
}

export interface Nutrition {
  calories: number;
  protein: number; // grams per serving
  carbs: number;   // grams per serving
  fat: number;     // grams per serving
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  mealTypes: MealType[];
  tags: DietaryTag[];
  prepMinutes: number;
  cookMinutes: number;
  baseServings: number;
  difficulty: 'Easy' | 'Medium' | 'Elevated';
  nutrition: Nutrition;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  isCustom?: boolean;
}

export interface PlannedMeal {
  recipeId: string;
  servings: number;
}

export type DayPlan = Partial<Record<MealType, PlannedMeal>>;

export type WeekPlan = Record<DayOfWeek, DayPlan>;

export interface MergedGroceryItem {
  key: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: Aisle;
  merged: boolean;
  sources: string[];
  isCustom?: boolean;
}

export interface CustomGroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  aisle: Aisle;
}
