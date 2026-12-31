import { useState } from 'react';
import { CalendarPlus, X } from 'lucide-react';
import { DAYS_OF_WEEK } from '../data/recipes';
import type { DayOfWeek, MealType, Recipe } from '../types';

interface QuickPlanModalProps {
  recipe: Recipe;
  onConfirm: (day: DayOfWeek, mealType: MealType, servings: number) => void;
  onClose: () => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

export function QuickPlanModal({ recipe, onConfirm, onClose }: QuickPlanModalProps) {
  const [day, setDay] = useState<DayOfWeek>('Wed');
  const [mealType, setMealType] = useState<MealType>(recipe.mealTypes[0] ?? 'Dinner');
  const [servings, setServings] = useState(recipe.baseServings);

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Schedule ${recipe.title}`}
    >
      <div
        className="animate-slide-up w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="h-12 w-12 rounded-xl object-cover"
            />
            <div>
              <p className="text-[11px] font-semibold tracking-[0.08em] text-sage uppercase">
                Add to Plan
              </p>
              <h3 className="text-base font-semibold text-forest">{recipe.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-forest/65 hover:bg-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-forest">Day</p>
            <div className="grid grid-cols-7 gap-1">
              {DAYS_OF_WEEK.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    day === d
                      ? 'btn-emerald'
                      : 'bg-cream/75 text-forest/75 hover:bg-surface'
                  }`}
                >
                  {d.slice(0, 2)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-forest">Meal</p>
            <div className="grid grid-cols-3 gap-1.5">
              {MEAL_TYPES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMealType(m)}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    mealType === m
                      ? 'bg-sage text-white'
                      : 'bg-cream/75 text-forest/75 hover:bg-surface'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-cream/75 px-3 py-2">
            <span className="text-xs font-semibold text-forest">Servings</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className="h-6 w-6 rounded-full border border-border-warm bg-surface text-sm font-bold text-forest"
              >
                −
              </button>
              <span className="min-w-[18px] text-center text-sm font-semibold text-forest">
                {servings}
              </span>
              <button
                type="button"
                onClick={() => setServings((s) => Math.min(16, s + 1))}
                className="h-6 w-6 rounded-full border border-border-warm bg-surface text-sm font-bold text-forest"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onConfirm(day, mealType, servings);
            onClose();
          }}
          className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl btn-emerald py-2.5 text-sm font-semibold transition-colors hover:brightness-110"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>
            Schedule for {day} {mealType}
          </span>
        </button>
      </div>
    </div>
  );
}
