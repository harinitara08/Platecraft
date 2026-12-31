import { useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  Download,
  Flame,
  GripVertical,
  Heart,
  Leaf,
  Link2,
  Minus,
  Plus,
  Redo2,
  Refrigerator,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Trash2,
  Undo2,
  Upload,
  Wand2,
} from 'lucide-react';
import { DAYS_OF_WEEK } from '../data/recipes';
import type {
  DayOfWeek,
  DietaryTag,
  MealType,
  Recipe,
  WeekPlan,
} from '../types';
import { getDayNutrition, getWeekNutritionAverage } from '../utils/nutrition';
import { RecipeMarquee } from './RecipeMarquee';
import { TiltCard } from './TiltCard';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];
type FilterOption = 'All' | DietaryTag | 'Saved';
const FILTER_PILLS: FilterOption[] = [
  'All',
  'High-Protein',
  'Vegetarian',
  'Under 30m',
  'Saved',
];

const GOAL_PRESETS = [1600, 1800, 2000, 2200, 2500];

const MEAL_THEME: Record<
  MealType,
  {
    badgeBg: string;
    iconColor: string;
    cardHover: string;
    kcalColor: string;
    dot: string;
    dropHover: string;
  }
> = {
  Breakfast: {
    badgeBg: 'from-[#F59E0B]/20 to-[#FB923C]/10 border-[#F59E0B]/35',
    iconColor: 'text-[#F59E0B]',
    cardHover: 'hover:border-[#F59E0B]/65 hover:shadow-[0_16px_30px_-14px_rgba(245,158,11,0.42)]',
    kcalColor: 'text-[#F59E0B]',
    dot: 'bg-gradient-to-br from-[#F59E0B] to-[#FB923C]',
    dropHover: 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]',
  },
  Lunch: {
    badgeBg: 'from-[#10B981]/20 to-[#14B8A6]/10 border-[#10B981]/35',
    iconColor: 'text-[#10B981]',
    cardHover: 'hover:border-[#10B981]/65 hover:shadow-[0_16px_30px_-14px_rgba(16,185,129,0.42)]',
    kcalColor: 'text-[#10B981]',
    dot: 'bg-gradient-to-br from-[#10B981] to-[#14B8A6]',
    dropHover: 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]',
  },
  Dinner: {
    badgeBg: 'from-[#FF6B8A]/22 to-[#A855F7]/12 border-[#FF6B8A]/35',
    iconColor: 'text-[#FF6B8A]',
    cardHover: 'hover:border-[#FF6B8A]/65 hover:shadow-[0_16px_30px_-14px_rgba(255,107,138,0.45)]',
    kcalColor: 'text-[#FF6B8A]',
    dot: 'bg-gradient-to-br from-[#FF6B8A] to-[#A855F7]',
    dropHover: 'border-[#FF6B8A] bg-[#FF6B8A]/15 text-[#FF6B8A]',
  },
};

type DragPayload =
  | { kind: 'recipe'; recipeId: string; servings: number }
  | { kind: 'slot'; fromDay: DayOfWeek; fromMeal: MealType };

interface MealPlannerViewProps {
  recipes: Recipe[];
  recipeMap: Map<string, Recipe>;
  savedIds: string[];
  weekPlan: WeekPlan;
  calorieGoal: number;
  onChangeCalorieGoal: (goal: number) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onToggleSave: (recipeId: string) => void;
  onAssignMeal: (day: DayOfWeek, meal: MealType, recipeId: string, servings?: number) => void;
  onMoveMeal: (fromDay: DayOfWeek, fromMeal: MealType, toDay: DayOfWeek, toMeal: MealType) => void;
  onRemoveMeal: (day: DayOfWeek, meal: MealType) => void;
  onOpenRecipe: (recipe: Recipe, slot?: { day: DayOfWeek; mealType: MealType; servings: number }) => void;
  onOpenSlotPicker: (day: DayOfWeek, meal: MealType) => void;
  onOpenAutoPlan: () => void;
  onOpenPantryMatch: () => void;
  onShareLink: () => Promise<string>;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetPlan: () => void;
}

export function MealPlannerView({
  recipes,
  recipeMap,
  savedIds,
  weekPlan,
  calorieGoal,
  onChangeCalorieGoal,
  onExportBackup,
  onImportBackup,
  onToggleSave,
  onAssignMeal,
  onMoveMeal,
  onRemoveMeal,
  onOpenRecipe,
  onOpenSlotPicker,
  onOpenAutoPlan,
  onOpenPantryMatch,
  onShareLink,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetPlan,
}: MealPlannerViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [showWeekend, setShowWeekend] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [highlightServings, setHighlightServings] = useState<Record<string, number>>({});
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [dragging, setDragging] = useState<DragPayload | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleDays = showWeekend ? DAYS_OF_WEEK : DAYS_OF_WEEK.slice(0, 5);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onImportBackup(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const highlightedRecipes = useMemo(() => {
    const filtered = recipes.filter((r) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Saved') return savedIds.includes(r.id);
      return r.tags.includes(activeFilter);
    });
    return filtered.slice(0, 4);
  }, [recipes, activeFilter, savedIds]);

  const weekAvg = useMemo(
    () => getWeekNutritionAverage(weekPlan, recipes, visibleDays),
    [weekPlan, recipes, visibleDays]
  );

  const getCardServings = (recipe: Recipe) =>
    highlightServings[recipe.id] ?? recipe.baseServings;

  const adjustCardServings = (recipe: Recipe, delta: number) => {
    setHighlightServings((prev) => ({
      ...prev,
      [recipe.id]: Math.max(1, Math.min(12, (prev[recipe.id] ?? recipe.baseServings) + delta)),
    }));
  };

  const handleDragStartRecipe = (e: React.DragEvent, recipe: Recipe) => {
    const payload: DragPayload = {
      kind: 'recipe',
      recipeId: recipe.id,
      servings: getCardServings(recipe),
    };
    setDragging(payload);
    e.dataTransfer.setData('application/platecraft', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartSlot = (
    e: React.DragEvent,
    fromDay: DayOfWeek,
    fromMeal: MealType
  ) => {
    const payload: DragPayload = { kind: 'slot', fromDay, fromMeal };
    setDragging(payload);
    e.dataTransfer.setData('application/platecraft', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnSlot = (
    e: React.DragEvent,
    toDay: DayOfWeek,
    toMeal: MealType
  ) => {
    e.preventDefault();
    setDragOverSlot(null);
    let payload: DragPayload | null = dragging;
    try {
      const raw = e.dataTransfer.getData('application/platecraft');
      if (raw) payload = JSON.parse(raw) as DragPayload;
    } catch {
      // Fallback
    }
    setDragging(null);
    if (!payload) return;
    if (payload.kind === 'recipe') {
      onAssignMeal(toDay, toMeal, payload.recipeId, payload.servings);
    } else {
      onMoveMeal(payload.fromDay, payload.fromMeal, toDay, toMeal);
    }
  };

  return (
    <div className="no-print flex min-w-0 flex-col overflow-x-clip px-4 py-6 sm:px-6 lg:px-7 lg:py-8">
      {/* Top Discovery Strip */}
      <section className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="animate-reveal-up min-w-0">
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.11em] text-sage uppercase">
            <Sparkles className="animate-float-gentle h-3.5 w-3.5 text-terracotta" />
            <span>Discover &amp; Drag to Plan</span>
          </span>
          <h1 className="font-display mt-3 text-[36px] leading-[1.08] font-semibold tracking-tight text-forest sm:text-[44px]">
            Your Week,{' '}
            <span className="theme-headline-grad italic">Planned Fresh.</span>
          </h1>

          {/* Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {FILTER_PILLS.map((pill) => {
              const active = activeFilter === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActiveFilter(pill)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all duration-300 active:scale-95 ${
                    active
                      ? 'btn-emerald'
                      : 'glass-pill text-forest/85 hover:-translate-y-0.5 hover:border-sage/50 hover:text-forest'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlight 3D Tilt Draggable Cards */}
        <div
          key={activeFilter}
          className="flex min-w-0 gap-3.5 overflow-x-auto py-2 pb-3 xl:max-w-[540px] xl:shrink-0"
        >
          {highlightedRecipes.length === 0 ? (
            <div className="glass-card animate-reveal-up flex h-[120px] min-w-[260px] items-center justify-center rounded-2xl px-6 text-sm text-forest/70">
              No saved recipes match yet.
            </div>
          ) : (
            highlightedRecipes.slice(0, 2).map((recipe, idx) => {
              const isSaved = savedIds.includes(recipe.id);
              const servings = getCardServings(recipe);
              return (
                <TiltCard
                  key={recipe.id}
                  maxTilt={9}
                  draggable
                  onDragStart={(e) => handleDragStartRecipe(e, recipe)}
                  onDragEnd={() => {
                    setDragging(null);
                    setDragOverSlot(null);
                  }}
                  title="Drag onto any day slot, or click to inspect & scale"
                  className={`animate-reveal-up stagger-${idx + 2} glass-card group flex w-[268px] shrink-0 cursor-grab items-center gap-3 rounded-2xl p-2.5 hover:border-sage/50 active:cursor-grabbing`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="h-[96px] w-[82px] shrink-0 overflow-hidden rounded-xl bg-surface shadow-sm focus:outline-none"
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(recipe)}
                        className="line-clamp-2 text-left text-[14.5px] leading-snug font-bold text-forest transition-colors hover:text-sage"
                      >
                        {recipe.title}
                      </button>
                      <GripVertical
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest/35 transition-all group-hover:translate-x-0.5 group-hover:text-sage"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-1 text-[11.5px] font-medium text-forest/65">
                      {recipe.prepMinutes + recipe.cookMinutes} min •{' '}
                      <span className="font-bold text-sage">
                        {recipe.nutrition.calories} kcal
                      </span>
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div
                        className="inline-flex items-center rounded-full border border-border-warm bg-surface/90 px-1 py-0.5 text-[12px] font-bold text-forest shadow-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => adjustCardServings(recipe, -1)}
                          aria-label="Decrease servings"
                          className="rounded-full p-0.5 text-forest/75 transition-all hover:bg-sage-soft hover:text-sage active:scale-90"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          key={servings}
                          className="animate-check-bounce min-w-[20px] text-center"
                        >
                          {servings}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustCardServings(recipe, 1)}
                          aria-label="Increase servings"
                          className="rounded-full p-0.5 text-forest/75 transition-all hover:bg-sage-soft hover:text-sage active:scale-90"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(recipe.id);
                        }}
                        aria-label={isSaved ? 'Remove from saved' : 'Save recipe'}
                        className={`rounded-full p-1 transition-all duration-200 hover:scale-110 active:scale-125 ${
                          isSaved
                            ? 'text-terracotta'
                            : 'text-forest/50 hover:bg-surface hover:text-terracotta'
                        }`}
                      >
                        <Heart
                          key={isSaved ? 'saved' : 'unsaved'}
                          className={`h-4 w-4 ${isSaved ? 'animate-check-bounce' : ''}`}
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                </TiltCard>
              );
            })
          )}
        </div>
      </section>

      {/* Infinite Scrolling Recipe Marquee */}
      <RecipeMarquee recipes={recipes} onSelectRecipe={(r) => onOpenRecipe(r)} />

      {/* Toolbar above glass calendar */}
      <div className="animate-reveal-up stagger-3 mt-4 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] text-forest/75">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CalendarDays className="h-4 w-4 text-sage" />
            <span>Drag to move or swap • Click any slot to scale</span>
          </span>
          {weekAvg.plannedDays > 0 && (
            <span className="glass-pill hidden rounded-full px-3 py-1 text-[11.5px] font-semibold text-forest sm:inline-block">
              Avg {weekAvg.calories.toLocaleString()} kcal/day •{' '}
              <span className="text-sage">{weekAvg.protein}g P</span> ·{' '}
              <span className="text-terracotta">{weekAvg.carbs}g C</span> · {weekAvg.fat}g F
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAutoPlan}
            className="btn-emerald btn-shimmer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>Auto-Plan</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo last change"
            className="glass-pill inline-flex h-[32px] w-[32px] items-center justify-center rounded-full text-forest/80 transition-all hover:text-sage disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo last change"
            className="glass-pill inline-flex h-[32px] w-[32px] items-center justify-center rounded-full text-forest/80 transition-all hover:text-sage disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenPantryMatch}
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-forest transition-all duration-200 hover:-translate-y-0.5 hover:border-sage/50 active:scale-95"
          >
            <Refrigerator className="h-3.5 w-3.5 text-sage" />
            <span className="hidden sm:inline">Fridge Match</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await onShareLink();
              setSharedCopied(true);
              window.setTimeout(() => setSharedCopied(false), 1800);
            }}
            title="Copy shareable URL containing your full week plan"
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-forest transition-all duration-200 hover:-translate-y-0.5 hover:border-terracotta/50 active:scale-95"
          >
            {sharedCopied ? (
              <Check className="animate-check-bounce h-3.5 w-3.5 text-sage" />
            ) : (
              <Link2 className="h-3.5 w-3.5 text-terracotta" />
            )}
            <span className="hidden sm:inline">{sharedCopied ? 'Copied!' : 'Share'}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              title="Customize daily calorie target"
              className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold text-forest transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <Target className="h-3.5 w-3.5 text-sage" />
              <span>Goal: {calorieGoal.toLocaleString()}</span>
            </button>
            {editingGoal && (
              <div className="theme-modal animate-slide-up absolute top-10 right-0 z-20 w-56 rounded-2xl p-3">
                <p className="text-[11px] font-bold tracking-wider text-forest/65 uppercase">
                  Daily Calorie Goal
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GOAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        onChangeCalorieGoal(preset);
                        setEditingGoal(false);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        calorieGoal === preset
                          ? 'btn-emerald'
                          : 'bg-surface text-forest hover:bg-sage-soft'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1200}
                  max={3500}
                  step={50}
                  value={calorieGoal}
                  onChange={(e) => onChangeCalorieGoal(Number(e.target.value))}
                  aria-label="Daily calorie goal slider"
                  className="mt-2.5 w-full accent-[#ff6b8a]"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExportBackup}
            title="Download JSON backup of your plan & custom recipes"
            aria-label="Export backup"
            className="glass-pill inline-flex h-[32px] w-[32px] items-center justify-center rounded-full text-forest/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-sage active:scale-95"
          >
            <Download className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Import JSON backup"
            aria-label="Import backup"
            className="glass-pill inline-flex h-[32px] w-[32px] items-center justify-center rounded-full text-forest/80 transition-all duration-200 hover:-translate-y-0.5 hover:text-sage active:scale-95"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowWeekend((v) => !v)}
            className="glass-pill rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-forest transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
          >
            {showWeekend ? 'Mon–Fri view' : '+ Show Sat–Sun'}
          </button>
          <button
            type="button"
            onClick={onResetPlan}
            title="Restore starter sample week"
            className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold text-forest/75 transition-all duration-200 hover:-translate-y-0.5 hover:text-terracotta active:scale-95"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Frosted Glass Weekly Calendar Surface */}
      <div className="glass-panel animate-reveal-up stagger-4 min-w-0 overflow-x-auto rounded-3xl p-4 sm:p-5">
        <div className={showWeekend ? 'min-w-[980px]' : 'min-w-[680px]'}>
          <div
            className="grid items-center border-b border-border-warm pb-3"
            style={{
              gridTemplateColumns: `104px repeat(${visibleDays.length}, minmax(0, 1fr))`,
            }}
          >
            <div />
            {visibleDays.map((day, dIdx) => (
              <div
                key={day}
                className={`animate-reveal-up stagger-${Math.min(dIdx + 1, 7)} px-2 text-center text-[13.5px] font-bold tracking-wide text-forest`}
              >
                {day}
              </div>
            ))}
          </div>

          {MEAL_TYPES.map((mealType, rowIdx) => {
            const theme = MEAL_THEME[mealType];
            const MealIcon =
              mealType === 'Breakfast' ? Sun : mealType === 'Lunch' ? Leaf : Flame;
            return (
              <div
                key={mealType}
                className={`animate-reveal-up stagger-${rowIdx + 3} grid items-stretch border-b border-border-warm/75 py-3.5`}
                style={{
                  gridTemplateColumns: `104px repeat(${visibleDays.length}, minmax(0, 1fr))`,
                }}
              >
                <div className="flex items-center pr-2">
                  <div
                    className={`flex w-full items-center gap-1.5 rounded-xl border bg-gradient-to-br px-2 py-2 ${theme.badgeBg}`}
                  >
                    <MealIcon className={`h-3.5 w-3.5 shrink-0 ${theme.iconColor}`} />
                    <span className="truncate text-[12px] font-bold text-forest">
                      {mealType}
                    </span>
                  </div>
                </div>

                {visibleDays.map((day) => {
                  const slot = weekPlan[day]?.[mealType];
                  const recipe = slot ? recipeMap.get(slot.recipeId) : undefined;
                  const slotKey = `${day}-${mealType}`;
                  const isOver = dragOverSlot === slotKey;

                  return (
                    <div
                      key={slotKey}
                      className="px-1.5"
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverSlot !== slotKey) setDragOverSlot(slotKey);
                      }}
                      onDragLeave={() => {
                        if (dragOverSlot === slotKey) setDragOverSlot(null);
                      }}
                      onDrop={(e) => handleDropOnSlot(e, day, mealType)}
                    >
                      {recipe && slot ? (
                        <div
                          key={`${recipe.id}-${slot.servings}`}
                          draggable
                          onDragStart={(e) => handleDragStartSlot(e, day, mealType)}
                          onDragEnd={() => {
                            setDragging(null);
                            setDragOverSlot(null);
                          }}
                          onClick={() =>
                            onOpenRecipe(recipe, {
                              day,
                              mealType,
                              servings: slot.servings,
                            })
                          }
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenRecipe(recipe, {
                                day,
                                mealType,
                                servings: slot.servings,
                              });
                            }
                          }}
                          className={`animate-slot-pop glass-card card-elevate group relative flex h-[88px] cursor-grab items-center gap-2.5 overflow-hidden rounded-2xl p-2 active:cursor-grabbing active:scale-95 ${
                            isOver
                              ? 'animate-drop-pulse scale-[1.04] border-sage ring-2 ring-sage/35'
                              : theme.cardHover
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-2 bottom-2 left-0 w-[3.5px] rounded-r-full ${theme.dot}`}
                          />
                          <div className="ml-1 h-[68px] w-[54px] shrink-0 overflow-hidden rounded-xl bg-surface shadow-xs">
                            <img
                              src={recipe.image}
                              alt={recipe.title}
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0 flex-1 pr-2">
                            <p className="line-clamp-2 text-[12px] leading-[1.26] font-bold text-forest transition-colors group-hover:text-sage">
                              {recipe.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <span className={`text-[10.5px] font-bold ${theme.kcalColor}`}>
                                {recipe.nutrition.calories} kcal
                              </span>
                              {slot.servings !== recipe.baseServings && (
                                <span className="rounded-full bg-terracotta-soft px-1.5 py-0.5 text-[9.5px] font-bold text-terracotta">
                                  {slot.servings} srv
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveMeal(day, mealType);
                            }}
                            aria-label={`Remove ${recipe.title} from ${day} ${mealType}`}
                            className="absolute top-1.5 right-1.5 rounded-lg bg-surface/95 p-1 text-forest/60 opacity-0 shadow-xs transition-all hover:scale-110 hover:text-terracotta group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenSlotPicker(day, mealType)}
                          className={`flex h-[88px] w-full items-center justify-center rounded-2xl border border-dashed text-[13px] font-semibold transition-all duration-300 ${
                            isOver
                              ? `animate-drop-pulse scale-[1.04] shadow-md ${theme.dropHover}`
                              : 'border-border-warm bg-surface/35 text-forest/55 hover:-translate-y-0.5 hover:border-sage hover:bg-surface/75 hover:text-forest hover:shadow-sm'
                          }`}
                        >
                          + Drop meal
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}

          <div
            className="grid items-center pt-4"
            style={{
              gridTemplateColumns: `104px repeat(${visibleDays.length}, minmax(0, 1fr))`,
            }}
          >
            <div className="pr-2 text-[11px] font-bold tracking-[0.07em] text-forest/55 uppercase">
              Daily
            </div>
            {visibleDays.map((day) => {
              const nutrition = getDayNutrition(weekPlan[day], recipes);
              const pct = Math.min(100, Math.round((nutrition.calories / calorieGoal) * 100));
              return (
                <div
                  key={day}
                  className="px-3 text-center"
                  title={
                    nutrition.calories > 0
                      ? `Protein ${nutrition.protein}g • Carbs ${nutrition.carbs}g • Fat ${nutrition.fat}g (${pct}% of ${calorieGoal.toLocaleString()} goal)`
                      : 'No meals planned yet'
                  }
                >
                  <p className="text-[13.5px] font-bold text-forest">
                    {nutrition.calories > 0
                      ? `${nutrition.calories.toLocaleString()} kcal`
                      : '—'}
                  </p>
                  <div className="mx-auto mt-1.5 h-1.5 w-full max-w-[96px] overflow-hidden rounded-full bg-border-warm">
                    <div
                      className={`animate-gradient-bar h-full rounded-full transition-all duration-500 ease-out ${
                        nutrition.calories > calorieGoal
                          ? 'bg-gradient-to-r from-[#FF6B8A] via-[#EC4899] to-[#F59E0B]'
                          : 'bg-gradient-to-r from-[#7CE7C5] via-[#10B981] to-[#A855F7]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {nutrition.calories > 0 && (
                    <p className="mt-1 text-[10.5px] font-medium text-forest/65">
                      {nutrition.protein}g P · {nutrition.carbs}g C
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
