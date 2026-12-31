import { useMemo, useState } from 'react';
import { Check, RefreshCw, Sparkles, Wand2, X } from 'lucide-react';
import type { DietaryTag, Recipe, WeekPlan } from '../types';
import { generateAutoPlan, type AutoPlanResult } from '../utils/autoPlanner';

interface AutoPlanModalProps {
  currentPlan: WeekPlan;
  recipes: Recipe[];
  calorieGoal: number;
  onApply: (result: AutoPlanResult) => void;
  onClose: () => void;
}

const DIET_OPTIONS: Array<'Any' | DietaryTag> = [
  'Any',
  'High-Protein',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Under 30m',
];

export function AutoPlanModal({
  currentPlan,
  recipes,
  calorieGoal,
  onApply,
  onClose,
}: AutoPlanModalProps) {
  const [dietaryTag, setDietaryTag] = useState<'Any' | DietaryTag>('Any');
  const [targetCalories, setTargetCalories] = useState(calorieGoal);
  const [includeWeekend, setIncludeWeekend] = useState(true);
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [zeroWasteBias, setZeroWasteBias] = useState(true);
  const [seed, setSeed] = useState(0);

  const preview = useMemo(() => {
    void seed; // triggers fresh randomized menu on Regenerate
    return generateAutoPlan(currentPlan, recipes, {
      dietaryTag,
      calorieGoal: targetCalories,
      includeWeekend,
      onlyEmpty,
      zeroWasteBias,
    });
  }, [currentPlan, recipes, dietaryTag, targetCalories, includeWeekend, onlyEmpty, zeroWasteBias, seed]);

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const previewDays = includeWeekend
    ? (['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const)
    : (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const);

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Smart Auto-Plan My Week"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="theme-modal animate-slide-up flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border-warm px-6 py-5">
          <div>
            <span className="theme-badge-grad inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold tracking-wider uppercase">
              <Wand2 className="h-3 w-3" />
              Smart Constraint Solver
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-forest">
              Auto-Plan My Week
            </h2>
            <p className="mt-1 text-sm text-forest/70">
              Balances your calorie target, avoids repeats, and reuses ingredients to cut waste.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="glass-pill rounded-full p-2 text-forest/70 hover:text-forest"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Diet Pills */}
          <div>
            <p className="mb-2 text-xs font-bold tracking-wider text-forest/65 uppercase">
              Dietary Goal
            </p>
            <div className="flex flex-wrap gap-2">
              {DIET_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietaryTag(opt)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                    dietaryTag === opt
                      ? 'btn-emerald'
                      : 'glass-pill text-forest/80 hover:border-sage/50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Calorie Target + Toggles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-forest/70 uppercase tracking-wider">Daily Target</span>
                <span className="text-base text-sage">{targetCalories.toLocaleString()} kcal</span>
              </div>
              <input
                type="range"
                min={1200}
                max={3200}
                step={50}
                value={targetCalories}
                onChange={(e) => setTargetCalories(Number(e.target.value))}
                className="mt-3 w-full accent-[#ff6b8a]"
              />
            </div>

            <div className="glass-card flex flex-col justify-center gap-2.5 rounded-2xl p-4">
              {[
                { label: 'Include weekend (Sat–Sun)', checked: includeWeekend, toggle: () => setIncludeWeekend((v) => !v) },
                { label: 'Only fill empty slots', checked: onlyEmpty, toggle: () => setOnlyEmpty((v) => !v) },
                { label: 'Maximize shared ingredients (zero-waste)', checked: zeroWasteBias, toggle: () => setZeroWasteBias((v) => !v) },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.toggle}
                  className="flex items-center gap-2.5 text-left text-xs font-semibold text-forest"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                      item.checked
                        ? 'border-sage bg-sage text-[#0f0b1f]'
                        : 'border-border-warm bg-surface'
                    }`}
                  >
                    {item.checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Generated Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-card rounded-2xl p-3 text-center">
              <p className="text-[11px] font-semibold text-forest/60">Meals Planned</p>
              <p className="font-display mt-0.5 text-2xl font-bold text-forest">
                {preview.mealsAdded}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-3 text-center">
              <p className="text-[11px] font-semibold text-forest/60">Avg / Day</p>
              <p className="font-display mt-0.5 text-2xl font-bold text-sage">
                {preview.avgCalories.toLocaleString()}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-3 text-center">
              <p className="text-[11px] font-semibold text-forest/60">Shared Ingredients</p>
              <p className="font-display mt-0.5 text-2xl font-bold text-terracotta">
                {preview.sharedIngredientsCount}
              </p>
            </div>
          </div>

          {/* Compact Preview Grid */}
          <div className="glass-card overflow-x-auto rounded-2xl p-3">
            <div className="grid min-w-[540px] gap-2" style={{ gridTemplateColumns: `repeat(${previewDays.length}, minmax(0, 1fr))` }}>
              {previewDays.map((day) => (
                <div key={day} className="space-y-1.5">
                  <p className="text-center text-[11px] font-bold tracking-wider text-forest/65 uppercase">
                    {day}
                  </p>
                  {(['Breakfast', 'Lunch', 'Dinner'] as const).map((meal) => {
                    const slot = preview.weekPlan[day][meal];
                    const r = slot ? recipeMap.get(slot.recipeId) : undefined;
                    return (
                      <div
                        key={meal}
                        className="rounded-lg border border-border-warm bg-surface/75 px-2 py-1.5 text-[10.5px] font-semibold text-forest"
                        title={r ? `${meal}: ${r.title} (${r.nutrition.calories} kcal)` : meal}
                      >
                        <p className="truncate">{r?.title ?? '—'}</p>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border-warm bg-surface/40 px-6 py-4">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-forest transition-all hover:border-sage active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Shuffle Again
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="glass-pill rounded-full px-4 py-2 text-xs font-semibold text-forest/75 hover:text-forest"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(preview);
                onClose();
              }}
              className="btn-emerald btn-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4" />
              Apply Week Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
