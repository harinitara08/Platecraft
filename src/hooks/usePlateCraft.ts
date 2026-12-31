import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_RECIPES,
  INITIAL_SAVED_IDS,
  INITIAL_WEEK_PLAN,
} from '../data/recipes';
import type {
  Aisle,
  CustomGroceryItem,
  DayOfWeek,
  Ingredient,
  MealType,
  NavTab,
  Recipe,
  ThemeId,
  UnitSystem,
  WeekPlan,
} from '../types';
import { buildGroceryList } from '../utils/grocery';
import { buildShareUrl, decodeSharePlan } from '../utils/share';
import { useLocalStorage } from './useLocalStorage';

export function usePlateCraft() {
  const [customRecipes, setCustomRecipes] = useLocalStorage<Recipe[]>(
    'platecraft_custom_recipes_v1',
    []
  );
  const [savedIds, setSavedIds] = useLocalStorage<string[]>(
    'platecraft_saved_ids_v1',
    INITIAL_SAVED_IDS
  );
  const [weekPlan, setWeekPlan] = useLocalStorage<WeekPlan>(
    'platecraft_week_plan_v1',
    INITIAL_WEEK_PLAN
  );
  const [checkedKeys, setCheckedKeys] = useLocalStorage<Record<string, boolean>>(
    'platecraft_checked_grocery_v1',
    {}
  );
  const [customGroceryItems, setCustomGroceryItems] = useLocalStorage<CustomGroceryItem[]>(
    'platecraft_custom_grocery_v1',
    []
  );
  const [unitSystem, setUnitSystem] = useLocalStorage<UnitSystem>(
    'platecraft_units_v1',
    'us'
  );
  const [calorieGoal, setCalorieGoal] = useLocalStorage<number>(
    'platecraft_calorie_goal_v1',
    2000
  );
  const [theme, setTheme] = useLocalStorage<ThemeId>(
    'platecraft_theme_v1',
    'royal'
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Load shared meal plan from URL hash (#plan=...) if present
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith('#plan=')) return;
    const token = hash.slice('#plan='.length);
    const decoded = decodeSharePlan(token);
    if (!decoded) return;
    setWeekPlan(decoded.weekPlan);
    setCalorieGoal(decoded.calorieGoal);
    if (decoded.theme) setTheme(decoded.theme);
    setCheckedKeys({});
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.setTimeout(() => {
      setToast('Loaded shared meal plan!');
      window.setTimeout(() => setToast(null), 2800);
    }, 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeTab, setActiveTab] = useState<NavTab>('planner');
  const [toast, setToast] = useState<string | null>(null);
  const [pastPlans, setPastPlans] = useState<WeekPlan[]>([]);
  const [futurePlans, setFuturePlans] = useState<WeekPlan[]>([]);

  const pushHistory = useCallback((snapshot: WeekPlan) => {
    setPastPlans((prev) => [...prev.slice(-24), snapshot]);
    setFuturePlans([]);
  }, []);

  const undoPlan = useCallback(() => {
    setPastPlans((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuturePlans((f) => [weekPlan, ...f.slice(0, 24)]);
      setWeekPlan(previous);
      return prev.slice(0, -1);
    });
  }, [weekPlan, setWeekPlan]);

  const redoPlan = useCallback(() => {
    setFuturePlans((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPastPlans((p) => [...p.slice(-24), weekPlan]);
      setWeekPlan(next);
      return prev.slice(1);
    });
  }, [weekPlan, setWeekPlan]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const allRecipes = useMemo(
    () => [...customRecipes, ...INITIAL_RECIPES],
    [customRecipes]
  );

  const recipeMap = useMemo(
    () => new Map(allRecipes.map((r) => [r.id, r])),
    [allRecipes]
  );

  const groceryData = useMemo(
    () => buildGroceryList(weekPlan, allRecipes, customGroceryItems),
    [weekPlan, allRecipes, customGroceryItems]
  );

  const toggleSave = useCallback(
    (recipeId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(recipeId);
        showToast(exists ? 'Removed from saved recipes' : 'Saved to your collection');
        return exists ? prev.filter((id) => id !== recipeId) : [...prev, recipeId];
      });
    },
    [setSavedIds, showToast]
  );

  const assignMeal = useCallback(
    (day: DayOfWeek, mealType: MealType, recipeId: string, servings?: number) => {
      const recipe = recipeMap.get(recipeId);
      if (!recipe) return;
      const targetServings = servings ?? recipe.baseServings;
      setWeekPlan((prev) => {
        pushHistory(prev);
        return {
          ...prev,
          [day]: {
            ...prev[day],
            [mealType]: { recipeId, servings: targetServings },
          },
        };
      });
      showToast(`Added ${recipe.title} to ${day} ${mealType}`);
    },
    [recipeMap, setWeekPlan, pushHistory, showToast]
  );

  const moveMeal = useCallback(
    (
      fromDay: DayOfWeek,
      fromMeal: MealType,
      toDay: DayOfWeek,
      toMeal: MealType
    ) => {
      if (fromDay === toDay && fromMeal === toMeal) return;
      setWeekPlan((prev) => {
        const sourceSlot = prev[fromDay]?.[fromMeal];
        if (!sourceSlot) return prev;
        pushHistory(prev);
        const destSlot = prev[toDay]?.[toMeal];

        const next: WeekPlan = {
          ...prev,
          [fromDay]: { ...prev[fromDay] },
          [toDay]: { ...prev[toDay] },
        };

        if (fromDay === toDay) {
          if (destSlot) {
            next[toDay][fromMeal] = destSlot;
          } else {
            delete next[toDay][fromMeal];
          }
          next[toDay][toMeal] = sourceSlot;
        } else {
          if (destSlot) {
            next[fromDay][fromMeal] = destSlot;
          } else {
            delete next[fromDay][fromMeal];
          }
          next[toDay][toMeal] = sourceSlot;
        }

        return next;
      });
      showToast(`Moved meal to ${toDay} ${toMeal}`);
    },
    [setWeekPlan, pushHistory, showToast]
  );

  const removeMeal = useCallback(
    (day: DayOfWeek, mealType: MealType) => {
      setWeekPlan((prev) => {
        if (!prev[day]?.[mealType]) return prev;
        pushHistory(prev);
        const nextDay = { ...prev[day] };
        delete nextDay[mealType];
        return { ...prev, [day]: nextDay };
      });
      showToast(`Cleared ${day} ${mealType}`);
    },
    [setWeekPlan, pushHistory, showToast]
  );

  const updateSlotServings = useCallback(
    (day: DayOfWeek, mealType: MealType, servings: number) => {
      const clamped = Math.max(1, Math.min(16, servings));
      setWeekPlan((prev) => {
        const current = prev[day]?.[mealType];
        if (!current) return prev;
        return {
          ...prev,
          [day]: {
            ...prev[day],
            [mealType]: { ...current, servings: clamped },
          },
        };
      });
    },
    [setWeekPlan]
  );

  const toggleGroceryChecked = useCallback(
    (key: string) => {
      setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    [setCheckedKeys]
  );

  const addCustomGroceryItem = useCallback(
    (name: string, quantity: number, unit: string, aisle: Aisle) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const item: CustomGroceryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmed,
        quantity: quantity > 0 ? quantity : 1,
        unit: unit.trim(),
        aisle,
      };
      setCustomGroceryItems((prev) => [...prev, item]);
      showToast(`Added "${trimmed}" to grocery list`);
    },
    [setCustomGroceryItems, showToast]
  );

  const removeCustomGroceryItem = useCallback(
    (key: string) => {
      const id = key.replace(/^custom__/, '');
      setCustomGroceryItems((prev) => prev.filter((item) => item.id !== id));
    },
    [setCustomGroceryItems]
  );

  const clearCheckedGrocery = useCallback(() => {
    const customIdsToRemove = new Set<string>();
    for (const item of groceryData.items) {
      if (item.isCustom && checkedKeys[item.key]) {
        customIdsToRemove.add(item.key.replace(/^custom__/, ''));
      }
    }
    if (customIdsToRemove.size > 0) {
      setCustomGroceryItems((prev) =>
        prev.filter((item) => !customIdsToRemove.has(item.id))
      );
    }
    setCheckedKeys({});
    showToast('Cleared checked items');
  }, [checkedKeys, groceryData.items, setCheckedKeys, setCustomGroceryItems, showToast]);

  const addCustomRecipe = useCallback(
    (recipe: Recipe) => {
      setCustomRecipes((prev) => [recipe, ...prev]);
      setSavedIds((prev) => [recipe.id, ...prev]);
      showToast(`Created "${recipe.title}"`);
    },
    [setCustomRecipes, setSavedIds, showToast]
  );

  const deleteCustomRecipe = useCallback(
    (recipeId: string) => {
      setCustomRecipes((prev) => prev.filter((r) => r.id !== recipeId));
      setSavedIds((prev) => prev.filter((id) => id !== recipeId));
      setWeekPlan((prev) => {
        const next: WeekPlan = { ...prev };
        for (const day of Object.keys(next) as DayOfWeek[]) {
          const d = { ...next[day] };
          if (d.Breakfast?.recipeId === recipeId) delete d.Breakfast;
          if (d.Lunch?.recipeId === recipeId) delete d.Lunch;
          if (d.Dinner?.recipeId === recipeId) delete d.Dinner;
          next[day] = d;
        }
        return next;
      });
      showToast('Deleted custom recipe');
    },
    [setCustomRecipes, setSavedIds, setWeekPlan, showToast]
  );

  const resetStarterPlan = useCallback(() => {
    pushHistory(weekPlan);
    setWeekPlan(INITIAL_WEEK_PLAN);
    setCheckedKeys({});
    setCustomGroceryItems([]);
    showToast('Restored starter meal plan');
  }, [weekPlan, pushHistory, setWeekPlan, setCheckedKeys, setCustomGroceryItems, showToast]);

  const applyWeekPlan = useCallback(
    (nextPlan: WeekPlan, message: string) => {
      pushHistory(weekPlan);
      setWeekPlan(nextPlan);
      setCheckedKeys({});
      showToast(message);
    },
    [weekPlan, pushHistory, setWeekPlan, setCheckedKeys, showToast]
  );

  const sharePlanLink = useCallback(async () => {
    const url = buildShareUrl(weekPlan, calorieGoal, theme);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable meal-plan link copied!');
    } catch {
      window.prompt('Copy your shareable meal-plan link:', url);
    }
    return url;
  }, [weekPlan, calorieGoal, theme, showToast]);

  const addIngredientsToGrocery = useCallback(
    (ingredients: Ingredient[]) => {
      if (ingredients.length === 0) return;
      const newItems: CustomGroceryItem[] = ingredients.map((ing, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        name: ing.name,
        quantity: ing.quantity > 0 ? ing.quantity : 1,
        unit: ing.unit,
        aisle: ing.aisle,
      }));
      setCustomGroceryItems((prev) => [...prev, ...newItems]);
      showToast(
        `Added ${ingredients.length} missing ${ingredients.length === 1 ? 'item' : 'items'} to grocery list`
      );
    },
    [setCustomGroceryItems, showToast]
  );

  const exportBackup = useCallback(() => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      calorieGoal,
      unitSystem,
      savedIds,
      customRecipes,
      weekPlan,
      customGroceryItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `platecraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded meal plan backup');
  }, [calorieGoal, unitSystem, savedIds, customRecipes, weekPlan, customGroceryItems, showToast]);

  const importBackup = useCallback(
    (rawJson: string) => {
      try {
        const data = JSON.parse(rawJson) as Record<string, unknown>;
        if (!data || typeof data !== 'object' || !data.weekPlan) {
          throw new Error('Invalid backup format');
        }
        if (Array.isArray(data.customRecipes)) setCustomRecipes(data.customRecipes as Recipe[]);
        if (Array.isArray(data.savedIds)) setSavedIds(data.savedIds as string[]);
        if (data.weekPlan && typeof data.weekPlan === 'object') {
          setWeekPlan(data.weekPlan as WeekPlan);
        }
        if (Array.isArray(data.customGroceryItems)) {
          setCustomGroceryItems(data.customGroceryItems as CustomGroceryItem[]);
        }
        if (typeof data.calorieGoal === 'number' && data.calorieGoal >= 1000 && data.calorieGoal <= 6000) {
          setCalorieGoal(Math.round(data.calorieGoal));
        }
        if (data.unitSystem === 'us' || data.unitSystem === 'metric') {
          setUnitSystem(data.unitSystem);
        }
        setCheckedKeys({});
        showToast('Imported meal plan backup!');
      } catch {
        showToast('Could not read that backup file');
      }
    },
    [
      setCustomRecipes,
      setSavedIds,
      setWeekPlan,
      setCustomGroceryItems,
      setCalorieGoal,
      setUnitSystem,
      setCheckedKeys,
      showToast,
    ]
  );

  return {
    allRecipes,
    recipeMap,
    savedIds,
    weekPlan,
    groceryData,
    checkedKeys,
    unitSystem,
    setUnitSystem,
    calorieGoal,
    setCalorieGoal,
    theme,
    setTheme,
    activeTab,
    setActiveTab,
    toast,
    showToast,
    toggleSave,
    assignMeal,
    moveMeal,
    removeMeal,
    updateSlotServings,
    toggleGroceryChecked,
    addCustomGroceryItem,
    removeCustomGroceryItem,
    clearCheckedGrocery,
    addCustomRecipe,
    deleteCustomRecipe,
    resetStarterPlan,
    applyWeekPlan,
    canUndo: pastPlans.length > 0,
    canRedo: futurePlans.length > 0,
    undoPlan,
    redoPlan,
    sharePlanLink,
    addIngredientsToGrocery,
    exportBackup,
    importBackup,
  };
}
