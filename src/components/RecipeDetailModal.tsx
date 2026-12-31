import { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Clock,
  Flame,
  Heart,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { DAYS_OF_WEEK } from '../data/recipes';
import type { DayOfWeek, MealType, Recipe, UnitSystem } from '../types';
import { formatIngredientLine, scaleQuantity } from '../utils/units';

interface SlotContext {
  day: DayOfWeek;
  mealType: MealType;
  servings: number;
}

interface RecipeDetailModalProps {
  recipe: Recipe;
  slotContext?: SlotContext;
  isSaved: boolean;
  unitSystem: UnitSystem;
  onUnitChange: (system: UnitSystem) => void;
  onToggleSave: () => void;
  onUpdateSlotServings: (day: DayOfWeek, meal: MealType, servings: number) => void;
  onRemoveSlot: (day: DayOfWeek, meal: MealType) => void;
  onAssignToSlot: (day: DayOfWeek, meal: MealType, servings: number) => void;
  onStartCookMode: () => void;
  onClose: () => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RecipeDetailModal({
  recipe,
  slotContext,
  isSaved,
  unitSystem,
  onUnitChange,
  onToggleSave,
  onUpdateSlotServings,
  onRemoveSlot,
  onAssignToSlot,
  onStartCookMode,
  onClose,
}: RecipeDetailModalProps) {
  const [servings, setServings] = useState(slotContext?.servings ?? recipe.baseServings);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [targetDay, setTargetDay] = useState<DayOfWeek>(slotContext?.day ?? 'Sat');
  const [targetMeal, setTargetMeal] = useState<MealType>(
    slotContext?.mealType ?? recipe.mealTypes[0] ?? 'Dinner'
  );

  // Built-in step timer state
  const [timerStepIdx, setTimerStepIdx] = useState<number | null>(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const startStepTimer = (idx: number, minutes: number) => {
    if (timerStepIdx === idx) {
      if (timerSecondsLeft === 0) {
        setTimerSecondsLeft(minutes * 60);
        setTimerRunning(true);
      } else {
        setTimerRunning((r) => !r);
      }
      return;
    }
    setTimerStepIdx(idx);
    setTimerSecondsLeft(minutes * 60);
    setTimerRunning(true);
  };

  const resetStepTimer = (minutes: number) => {
    setTimerRunning(false);
    setTimerSecondsLeft(minutes * 60);
  };

  const handleServingsChange = (delta: number) => {
    const next = Math.max(1, Math.min(16, servings + delta));
    setServings(next);
    if (slotContext) {
      onUpdateSlotServings(slotContext.day, slotContext.mealType, next);
    }
  };

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedSteps = Object.values(checkedSteps).filter(Boolean).length;
  const stepProgress =
    recipe.steps.length > 0 ? Math.round((completedSteps / recipe.steps.length) * 100) : 0;

  const totalTime = recipe.prepMinutes + recipe.cookMinutes;
  const macroTotal =
    recipe.nutrition.protein + recipe.nutrition.carbs + recipe.nutrition.fat || 1;

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
    >
      <div
        className="animate-slide-up flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border-warm theme-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Hero */}
        <div className="relative grid grid-cols-1 border-b border-border-warm bg-surface md:grid-cols-[290px_1fr]">
          <div className="relative h-52 w-full bg-surface md:h-full">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
            {slotContext && (
              <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs">
                Planned: {slotContext.day} {slotContext.mealType}
              </span>
            )}
          </div>

          <div className="flex flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {recipe.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-semibold text-sage"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleSave}
                    aria-label={isSaved ? 'Remove from saved' : 'Save recipe'}
                    className={`rounded-full border border-border-warm p-2 transition-colors ${
                      isSaved
                        ? 'bg-terracotta-soft text-terracotta border-terracotta/30'
                        : 'bg-surface text-forest/70 hover:text-terracotta'
                    }`}
                  >
                    <Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close recipe"
                    className="rounded-full border border-border-warm bg-surface p-2 text-forest/70 transition-colors hover:bg-surface hover:text-forest"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h2 className="font-display mt-3 text-3xl leading-tight font-semibold text-forest">
                {recipe.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-forest/75">
                {recipe.description}
              </p>
            </div>

            {/* Stats & Macro Bar */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-forest">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-sage" />
                  {totalTime} min total
                  <span className="font-normal text-forest/55">
                    ({recipe.prepMinutes}m prep · {recipe.cookMinutes}m cook)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-terracotta" />
                  {recipe.nutrition.calories} kcal / serving
                </span>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11.5px] text-forest/75">
                  {recipe.difficulty}
                </span>
              </div>

              <div className="mt-3">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className="bg-sage"
                    style={{ width: `${(recipe.nutrition.protein / macroTotal) * 100}%` }}
                  />
                  <div
                    className="bg-[#D9A05B]"
                    style={{ width: `${(recipe.nutrition.carbs / macroTotal) * 100}%` }}
                  />
                  <div
                    className="bg-terracotta"
                    style={{ width: `${(recipe.nutrition.fat / macroTotal) * 100}%` }}
                  />
                </div>
                <div className="mt-1.5 flex gap-4 text-[11.5px] text-forest/70">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-sage" />
                    Protein <strong className="text-forest">{recipe.nutrition.protein}g</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D9A05B]" />
                    Carbs <strong className="text-forest">{recipe.nutrition.carbs}g</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-terracotta" />
                    Fat <strong className="text-forest">{recipe.nutrition.fat}g</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 sm:p-6 md:grid-cols-[310px_1fr]">
          {/* Ingredients Column */}
          <div>
            <div className="rounded-2xl border border-border-warm bg-surface p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-forest">Ingredients</h3>
                <div
                  className="inline-flex rounded-full border border-border-warm bg-cream/75 p-0.5 text-[10.5px] font-semibold"
                  role="group"
                  aria-label="Unit system"
                >
                  <button
                    type="button"
                    onClick={() => onUnitChange('us')}
                    className={`rounded-full px-2 py-0.5 ${
                      unitSystem === 'us' ? 'btn-emerald' : 'text-forest/70'
                    }`}
                  >
                    US
                  </button>
                  <button
                    type="button"
                    onClick={() => onUnitChange('metric')}
                    className={`rounded-full px-2 py-0.5 ${
                      unitSystem === 'metric' ? 'btn-emerald' : 'text-forest/70'
                    }`}
                  >
                    Metric
                  </button>
                </div>
              </div>

              {/* Serving Size Scaler */}
              <div className="mt-3 flex items-center justify-between rounded-xl bg-cream/75 px-3 py-2">
                <div>
                  <p className="text-[12px] font-semibold text-forest">Servings</p>
                  <p className="text-[10.5px] text-forest/55">
                    {servings === recipe.baseServings
                      ? 'Original recipe'
                      : `Scaled from ${recipe.baseServings}`}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => handleServingsChange(-1)}
                    aria-label="Decrease servings"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-forest transition-colors hover:bg-surface"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    key={servings}
                    className="animate-check-bounce min-w-[24px] text-center text-sm font-semibold text-forest"
                  >
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleServingsChange(1)}
                    aria-label="Increase servings"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-forest transition-colors hover:bg-surface"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-border-warm/70">
                {recipe.ingredients.map((ing) => {
                  const scaled = scaleQuantity(ing.quantity, recipe.baseServings, servings);
                  const amount = formatIngredientLine(scaled, ing.unit, unitSystem);
                  return (
                    <li
                      key={ing.id}
                      className="flex items-baseline justify-between gap-2 py-2 text-[13.5px]"
                    >
                      <span className="text-forest">{ing.name}</span>
                      <span className="shrink-0 font-semibold text-sage">
                        {amount || 'to taste'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Steps Column */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-forest">Instructions</h3>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onStartCookMode}
                  className="btn-emerald btn-shimmer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold"
                >
                  <Mic className="h-3.5 w-3.5" />
                  Hands-Free Cook Mode
                </button>
                <span className="text-xs font-medium text-forest/70">
                  {completedSteps}/{recipe.steps.length} done
                </span>
              </div>
            </div>

            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-border-warm">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${stepProgress}%` }}
              />
            </div>

            <ol className="space-y-3">
              {recipe.steps.map((step, idx) => {
                const done = Boolean(checkedSteps[idx]);
                const isActiveTimer = timerStepIdx === idx;
                return (
                  <li
                    key={idx}
                    className={`rounded-2xl border p-4 transition-colors ${
                      done
                        ? 'border-sage/30 bg-sage-soft/50'
                        : 'border-border-warm bg-surface'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleStep(idx)}
                        aria-label={`Mark step ${idx + 1} complete`}
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                          done
                            ? 'border-sage bg-sage text-white'
                            : 'border-border-warm bg-surface text-forest hover:border-sage'
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : idx + 1}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[14px] leading-relaxed ${
                            done ? 'text-forest/55 line-through' : 'text-forest'
                          }`}
                        >
                          {step.instruction}
                        </p>

                        {step.durationMinutes && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startStepTimer(idx, step.durationMinutes!)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                isActiveTimer && timerRunning
                                  ? 'animate-timer-pulse bg-terracotta text-white'
                                  : isActiveTimer && timerSecondsLeft === 0
                                    ? 'animate-check-bounce bg-sage text-white'
                                    : 'border border-border-warm bg-cream/75 text-forest hover:border-sage hover:shadow-xs'
                              }`}
                            >
                              {isActiveTimer && timerRunning ? (
                                <Pause className="h-3 w-3" />
                              ) : isActiveTimer ? (
                                <Play className="h-3 w-3" />
                              ) : (
                                <Timer className="h-3 w-3" />
                              )}
                              <span>
                                {isActiveTimer
                                  ? timerSecondsLeft === 0
                                    ? 'Done! Restart'
                                    : formatTimer(timerSecondsLeft)
                                  : `${step.durationMinutes} min timer`}
                              </span>
                            </button>

                            {isActiveTimer && (
                              <button
                                type="button"
                                onClick={() => resetStepTimer(step.durationMinutes!)}
                                aria-label="Reset timer"
                                className="rounded-full p-1 text-forest/55 hover:bg-surface hover:text-forest"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm bg-surface px-5 py-3.5 sm:px-6">
          {slotContext ? (
            <>
              <p className="text-[12.5px] text-forest/75">
                Scaling updates <strong className="text-forest">{slotContext.day} {slotContext.mealType}</strong> &amp; your Grocery List automatically.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRemoveSlot(slotContext.day, slotContext.mealType);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-warm px-4 py-2 text-[13px] font-medium text-terracotta transition-colors hover:bg-terracotta-soft"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove from plan
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full btn-emerald px-5 py-2 text-[13px] font-semibold transition-colors hover:brightness-110"
                >
                  Done
                </button>
              </div>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-forest/70">Add to plan:</span>
                <select
                  value={targetDay}
                  onChange={(e) => setTargetDay(e.target.value as DayOfWeek)}
                  className="rounded-full border border-border-warm bg-cream/75 px-3 py-1.5 text-xs font-semibold text-forest focus:border-sage focus:outline-none"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  value={targetMeal}
                  onChange={(e) => setTargetMeal(e.target.value as MealType)}
                  className="rounded-full border border-border-warm bg-cream/75 px-3 py-1.5 text-xs font-semibold text-forest focus:border-sage focus:outline-none"
                >
                  {MEAL_TYPES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAssignToSlot(targetDay, targetMeal, servings);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full btn-emerald px-5 py-2 text-[13px] font-semibold transition-colors hover:brightness-110"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>
                  Add ({servings} {servings === 1 ? 'srv' : 'srvs'})
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
