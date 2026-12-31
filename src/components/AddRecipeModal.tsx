import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Aisle, DietaryTag, Ingredient, MealType, Recipe } from '../types';
import { AISLE_ORDER } from '../utils/grocery';

interface AddRecipeModalProps {
  onCreate: (recipe: Recipe) => void;
  onClose: () => void;
}

const MEAL_OPTIONS: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];
const TAG_OPTIONS: DietaryTag[] = [
  'High-Protein',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Under 30m',
];
const FALLBACK_IMAGES = [
  '/images/quinoa-harvest-bowl.jpg',
  '/images/tuscan-chickpea-pasta.jpg',
  '/images/lemon-herb-salmon.jpg',
  '/images/lentil-soup.jpg',
  '/images/thai-basil-stir-fry.jpg',
  '/images/berry-oat-bowl.jpg',
];

interface DraftIngredient {
  name: string;
  quantity: string;
  unit: string;
  aisle: Aisle;
}

interface DraftStep {
  instruction: string;
  durationMinutes: string;
}

export function AddRecipeModal({ onCreate, onClose }: AddRecipeModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mealTypes, setMealTypes] = useState<MealType[]>(['Dinner']);
  const [tags, setTags] = useState<DietaryTag[]>([]);
  const [prepMinutes, setPrepMinutes] = useState('10');
  const [cookMinutes, setCookMinutes] = useState('15');
  const [baseServings, setBaseServings] = useState('4');
  const [calories, setCalories] = useState('450');
  const [protein, setProtein] = useState('22');
  const [carbs, setCarbs] = useState('48');
  const [fat, setFat] = useState('16');
  const [selectedImage, setSelectedImage] = useState(FALLBACK_IMAGES[0]);
  const [ingredients, setIngredients] = useState<DraftIngredient[]>([
    { name: '', quantity: '1', unit: 'cup', aisle: 'Produce' },
    { name: '', quantity: '2', unit: 'tbsp', aisle: 'Spices & Oils' },
  ]);
  const [steps, setSteps] = useState<DraftStep[]>([
    { instruction: '', durationMinutes: '' },
  ]);

  const toggleMeal = (meal: MealType) => {
    setMealTypes((prev) =>
      prev.includes(meal)
        ? prev.length > 1
          ? prev.filter((m) => m !== meal)
          : prev
        : [...prev, meal]
    );
  };

  const toggleTag = (tag: DietaryTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const updateIngredient = (
    idx: number,
    field: keyof DraftIngredient,
    value: string
  ) => {
    setIngredients((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const updateStep = (idx: number, field: keyof DraftStep, value: string) => {
    setSteps((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const id = `custom-${cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;

    const builtIngredients: Ingredient[] = ingredients
      .filter((i) => i.name.trim())
      .map((i, idx) => ({
        id: `${id}-ing-${idx}`,
        name: i.name.trim(),
        quantity: parseFloat(i.quantity) || 1,
        unit: i.unit.trim(),
        aisle: i.aisle,
      }));

    const builtSteps = steps
      .filter((s) => s.instruction.trim())
      .map((s) => {
        const mins = parseInt(s.durationMinutes, 10);
        return {
          instruction: s.instruction.trim(),
          ...(Number.isFinite(mins) && mins > 0 ? { durationMinutes: mins } : {}),
        };
      });

    const total = (parseInt(prepMinutes, 10) || 10) + (parseInt(cookMinutes, 10) || 0);
    const finalTags: DietaryTag[] =
      total <= 30 && !tags.includes('Under 30m') ? [...tags, 'Under 30m'] : tags;

    const recipe: Recipe = {
      id,
      title: cleanTitle,
      description:
        description.trim() ||
        'A custom home-cooked favorite saved to your personal PlateCraft collection.',
      image: selectedImage,
      mealTypes,
      tags: finalTags,
      prepMinutes: parseInt(prepMinutes, 10) || 10,
      cookMinutes: parseInt(cookMinutes, 10) || 0,
      baseServings: Math.max(1, parseInt(baseServings, 10) || 2),
      difficulty: 'Easy',
      nutrition: {
        calories: parseInt(calories, 10) || 400,
        protein: parseInt(protein, 10) || 18,
        carbs: parseInt(carbs, 10) || 45,
        fat: parseInt(fat, 10) || 14,
      },
      ingredients:
        builtIngredients.length > 0
          ? builtIngredients
          : [{ id: `${id}-ing-0`, name: 'Olive Oil', quantity: 1, unit: 'tbsp', aisle: 'Spices & Oils' }],
      steps:
        builtSteps.length > 0
          ? builtSteps
          : [{ instruction: 'Prepare ingredients, cook until tender, season to taste, and serve warm.' }],
      isCustom: true,
    };

    onCreate(recipe);
    onClose();
  };

  return (
    <div
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add custom recipe"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border-warm bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border-warm px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.09em] text-sage uppercase">
              Custom Recipe
            </p>
            <h2 className="font-display text-2xl font-semibold text-forest">
              Add to PlateCraft
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-forest/65 hover:bg-surface hover:text-forest"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-forest">
                Recipe Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Garlic Butter Shrimp Pasta"
                className="w-full rounded-xl border border-border-warm bg-cream/75 px-3.5 py-2 text-sm text-forest focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-forest">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What makes this dish delicious?"
                className="w-full rounded-xl border border-border-warm bg-cream/75 px-3.5 py-2 text-sm text-forest focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          {/* Photo Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-forest">
              Cover Photo
            </label>
            <div className="flex flex-wrap gap-2">
              {FALLBACK_IMAGES.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedImage(src)}
                  className={`h-12 w-12 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === src
                      ? 'border-forest ring-2 ring-sage/30'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Meal Types & Dietary Tags */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-forest">
                Meal Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MEAL_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMeal(m)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      mealTypes.includes(m)
                        ? 'btn-emerald'
                        : 'border border-border-warm bg-cream/75 text-forest/75'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-forest">
                Dietary Tags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TAG_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      tags.includes(t)
                        ? 'bg-sage text-white'
                        : 'border border-border-warm bg-cream/75 text-forest/75'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Time & Macros */}
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-7">
            {[
              { label: 'Prep (m)', val: prepMinutes, set: setPrepMinutes },
              { label: 'Cook (m)', val: cookMinutes, set: setCookMinutes },
              { label: 'Servings', val: baseServings, set: setBaseServings },
              { label: 'kcal', val: calories, set: setCalories },
              { label: 'Protein g', val: protein, set: setProtein },
              { label: 'Carbs g', val: carbs, set: setCarbs },
              { label: 'Fat g', val: fat, set: setFat },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-[11px] font-medium text-forest/70">
                  {field.label}
                </label>
                <input
                  type="number"
                  min="0"
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  className="w-full rounded-lg border border-border-warm bg-cream/75 px-2.5 py-1.5 text-sm text-forest focus:border-sage focus:bg-surface focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* Ingredients Builder */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-forest">Ingredients</label>
              <button
                type="button"
                onClick={() =>
                  setIngredients((prev) => [
                    ...prev,
                    { name: '', quantity: '1', unit: '', aisle: 'Produce' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:text-forest"
              >
                <Plus className="h-3.5 w-3.5" /> Add ingredient
              </button>
            </div>
            <div className="space-y-2">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_64px_76px_118px_28px] items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Ingredient name"
                    value={ing.name}
                    onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                    className="min-w-0 rounded-lg border border-border-warm bg-cream/75 px-2.5 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  />
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="Qty"
                    value={ing.quantity}
                    onChange={(e) => updateIngredient(idx, 'quantity', e.target.value)}
                    className="rounded-lg border border-border-warm bg-cream/75 px-2 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Unit"
                    value={ing.unit}
                    onChange={(e) => updateIngredient(idx, 'unit', e.target.value)}
                    className="rounded-lg border border-border-warm bg-cream/75 px-2 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  />
                  <select
                    value={ing.aisle}
                    onChange={(e) =>
                      updateIngredient(idx, 'aisle', e.target.value as Aisle)
                    }
                    className="rounded-lg border border-border-warm bg-cream/75 px-2 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  >
                    {AISLE_ORDER.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={ingredients.length <= 1}
                    onClick={() =>
                      setIngredients((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove ingredient"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-forest/45 hover:text-terracotta disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps Builder */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-forest">
                Steps (optional timer in minutes)
              </label>
              <button
                type="button"
                onClick={() =>
                  setSteps((prev) => [...prev, { instruction: '', durationMinutes: '' }])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:text-forest"
              >
                <Plus className="h-3.5 w-3.5" /> Add step
              </button>
            </div>
            <div className="space-y-2">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-semibold text-forest">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="Describe this step..."
                    value={step.instruction}
                    onChange={(e) => updateStep(idx, 'instruction', e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-border-warm bg-cream/75 px-2.5 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="min"
                    value={step.durationMinutes}
                    onChange={(e) =>
                      updateStep(idx, 'durationMinutes', e.target.value)
                    }
                    className="w-16 rounded-lg border border-border-warm bg-cream/75 px-2 py-1.5 text-xs text-forest focus:border-sage focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={steps.length <= 1}
                    onClick={() =>
                      setSteps((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove step"
                    className="mt-1 flex h-6 w-6 items-center justify-center rounded text-forest/45 hover:text-terracotta disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-border-warm bg-cream/75/55 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border-warm bg-surface px-5 py-2 text-sm font-medium text-forest hover:border-forest"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full btn-emerald px-6 py-2 text-sm font-semibold transition-colors hover:brightness-110"
          >
            Save Recipe
          </button>
        </div>
      </form>
    </div>
  );
}
