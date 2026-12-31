import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AddRecipeModal } from './components/AddRecipeModal';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AutoPlanModal } from './components/AutoPlanModal';
import { CommandPalette } from './components/CommandPalette';
import { CookingModeModal } from './components/CookingModeModal';
import { GroceryDrawer } from './components/GroceryDrawer';
import { InsightsView } from './components/InsightsView';
import { MealPickerModal } from './components/MealPickerModal';
import { MealPlannerView } from './components/MealPlannerView';
import { Navbar } from './components/Navbar';
import { PantryMatchModal } from './components/PantryMatchModal';
import { QuickPlanModal } from './components/QuickPlanModal';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { RecipesView } from './components/RecipesView';
import { usePlateCraft } from './hooks/usePlateCraft';
import type { DayOfWeek, MealType, Recipe } from './types';

export function App() {
  const pc = usePlateCraft();

  const [detailState, setDetailState] = useState<{
    recipe: Recipe;
    slot?: { day: DayOfWeek; mealType: MealType; servings: number };
  } | null>(null);
  const [slotPicker, setSlotPicker] = useState<{
    day: DayOfWeek;
    mealType: MealType;
  } | null>(null);
  const [quickPlanRecipe, setQuickPlanRecipe] = useState<Recipe | null>(null);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [showAutoPlan, setShowAutoPlan] = useState(false);
  const [showPantryMatch, setShowPantryMatch] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [cookModeRecipe, setCookModeRecipe] = useState<Recipe | null>(null);

  const remainingGroceryCount = pc.groceryData.items.filter(
    (item) => !pc.checkedKeys[item.key]
  ).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      // Global Command Palette: Ctrl+K / Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((v) => !v);
        return;
      }

      // Global Undo / Redo: Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y
      if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          if (pc.canRedo) {
            e.preventDefault();
            pc.redoPlan();
            pc.showToast('Redid plan change');
          }
        } else if (pc.canUndo) {
          e.preventDefault();
          pc.undoPlan();
          pc.showToast('Undid last plan change');
        }
        return;
      }
      if (!isTyping && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (pc.canRedo) {
          e.preventDefault();
          pc.redoPlan();
          pc.showToast('Redid plan change');
        }
        return;
      }

      if (e.key !== 'Escape') return;
      if (showCommandPalette) setShowCommandPalette(false);
      else if (cookModeRecipe) setCookModeRecipe(null);
      else if (detailState) setDetailState(null);
      else if (slotPicker) setSlotPicker(null);
      else if (quickPlanRecipe) setQuickPlanRecipe(null);
      else if (showAddRecipe) setShowAddRecipe(false);
      else if (showAutoPlan) setShowAutoPlan(false);
      else if (showPantryMatch) setShowPantryMatch(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    pc,
    showCommandPalette,
    cookModeRecipe,
    detailState,
    slotPicker,
    quickPlanRecipe,
    showAddRecipe,
    showAutoPlan,
    showPantryMatch,
  ]);

  return (
    <div className="relative flex min-h-screen flex-col text-forest">
      <AmbientBackdrop />
      <Navbar
        activeTab={pc.activeTab}
        onTabChange={pc.setActiveTab}
        theme={pc.theme}
        onThemeChange={pc.setTheme}
        savedCount={pc.savedIds.length}
        groceryRemainingCount={remainingGroceryCount}
        onOpenSearch={() => setShowCommandPalette(true)}
        onOpenAddRecipe={() => setShowAddRecipe(true)}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1">
        {pc.activeTab === 'planner' && (
          <div
            key="planner"
            className="animate-page-fade grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_336px]"
          >
            <MealPlannerView
              recipes={pc.allRecipes}
              recipeMap={pc.recipeMap}
              savedIds={pc.savedIds}
              weekPlan={pc.weekPlan}
              calorieGoal={pc.calorieGoal}
              onChangeCalorieGoal={pc.setCalorieGoal}
              onExportBackup={pc.exportBackup}
              onImportBackup={pc.importBackup}
              onToggleSave={pc.toggleSave}
              onAssignMeal={pc.assignMeal}
              onMoveMeal={pc.moveMeal}
              onRemoveMeal={pc.removeMeal}
              onOpenRecipe={(recipe, slot) => setDetailState({ recipe, slot })}
              onOpenSlotPicker={(day, mealType) => setSlotPicker({ day, mealType })}
              onOpenAutoPlan={() => setShowAutoPlan(true)}
              onOpenPantryMatch={() => setShowPantryMatch(true)}
              onShareLink={pc.sharePlanLink}
              canUndo={pc.canUndo}
              canRedo={pc.canRedo}
              onUndo={() => {
                pc.undoPlan();
                pc.showToast('Undid last plan change');
              }}
              onRedo={() => {
                pc.redoPlan();
                pc.showToast('Redid plan change');
              }}
              onResetPlan={pc.resetStarterPlan}
            />

            <GroceryDrawer
              items={pc.groceryData.items}
              grouped={pc.groceryData.grouped}
              mealCount={pc.groceryData.mealCount}
              mergedCount={pc.groceryData.mergedCount}
              checkedKeys={pc.checkedKeys}
              unitSystem={pc.unitSystem}
              onUnitChange={pc.setUnitSystem}
              onToggleChecked={pc.toggleGroceryChecked}
              onAddCustom={pc.addCustomGroceryItem}
              onRemoveCustom={pc.removeCustomGroceryItem}
              onClearChecked={pc.clearCheckedGrocery}
              onNotify={pc.showToast}
              mode="sidebar"
            />
          </div>
        )}

        {(pc.activeTab === 'recipes' || pc.activeTab === 'saved') && (
          <div key={pc.activeTab} className="animate-page-fade">
            <RecipesView
              recipes={pc.allRecipes}
              savedIds={pc.savedIds}
              mode={pc.activeTab === 'saved' ? 'saved' : 'all'}
              onToggleSave={pc.toggleSave}
              onOpenRecipe={(recipe) => setDetailState({ recipe })}
              onQuickPlan={(recipe) => setQuickPlanRecipe(recipe)}
              onDeleteCustom={pc.deleteCustomRecipe}
              onOpenAddRecipe={() => setShowAddRecipe(true)}
              onOpenPantryMatch={() => setShowPantryMatch(true)}
            />
          </div>
        )}

        {pc.activeTab === 'grocery' && (
          <div key="grocery" className="animate-page-fade px-4 py-8 sm:px-6 lg:px-8">
            <GroceryDrawer
              items={pc.groceryData.items}
              grouped={pc.groceryData.grouped}
              mealCount={pc.groceryData.mealCount}
              mergedCount={pc.groceryData.mergedCount}
              checkedKeys={pc.checkedKeys}
              unitSystem={pc.unitSystem}
              onUnitChange={pc.setUnitSystem}
              onToggleChecked={pc.toggleGroceryChecked}
              onAddCustom={pc.addCustomGroceryItem}
              onRemoveCustom={pc.removeCustomGroceryItem}
              onClearChecked={pc.clearCheckedGrocery}
              onNotify={pc.showToast}
              mode="page"
            />
          </div>
        )}

        {pc.activeTab === 'insights' && (
          <div key="insights" className="animate-page-fade">
            <InsightsView
              weekPlan={pc.weekPlan}
              recipes={pc.allRecipes}
              calorieGoal={pc.calorieGoal}
              onOpenAutoPlan={() => setShowAutoPlan(true)}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {showCommandPalette && (
        <CommandPalette
          recipes={pc.allRecipes}
          unitSystem={pc.unitSystem}
          canUndo={pc.canUndo}
          canRedo={pc.canRedo}
          onNavigate={pc.setActiveTab}
          onOpenRecipe={(recipe) => setDetailState({ recipe })}
          onOpenAutoPlan={() => setShowAutoPlan(true)}
          onOpenPantryMatch={() => setShowPantryMatch(true)}
          onOpenAddRecipe={() => setShowAddRecipe(true)}
          onShareLink={() => void pc.sharePlanLink()}
          onExportBackup={pc.exportBackup}
          onToggleUnits={() =>
            pc.setUnitSystem(pc.unitSystem === 'us' ? 'metric' : 'us')
          }
          onPrintList={() => {
            pc.setActiveTab('grocery');
            window.setTimeout(() => window.print(), 250);
          }}
          onUndo={() => {
            pc.undoPlan();
            pc.showToast('Undid last plan change');
          }}
          onRedo={() => {
            pc.redoPlan();
            pc.showToast('Redid plan change');
          }}
          onSetTheme={pc.setTheme}
          onClose={() => setShowCommandPalette(false)}
        />
      )}

      {detailState && (
        <RecipeDetailModal
          recipe={detailState.recipe}
          slotContext={detailState.slot}
          isSaved={pc.savedIds.includes(detailState.recipe.id)}
          unitSystem={pc.unitSystem}
          onUnitChange={pc.setUnitSystem}
          onToggleSave={() => pc.toggleSave(detailState.recipe.id)}
          onUpdateSlotServings={pc.updateSlotServings}
          onRemoveSlot={pc.removeMeal}
          onAssignToSlot={(day, meal, servings) =>
            pc.assignMeal(day, meal, detailState.recipe.id, servings)
          }
          onStartCookMode={() => {
            const r = detailState.recipe;
            setDetailState(null);
            setCookModeRecipe(r);
          }}
          onClose={() => setDetailState(null)}
        />
      )}

      {slotPicker && (
        <MealPickerModal
          day={slotPicker.day}
          mealType={slotPicker.mealType}
          recipes={pc.allRecipes}
          onSelect={(recipeId, servings) => {
            pc.assignMeal(slotPicker.day, slotPicker.mealType, recipeId, servings);
            setSlotPicker(null);
          }}
          onClose={() => setSlotPicker(null)}
        />
      )}

      {quickPlanRecipe && (
        <QuickPlanModal
          recipe={quickPlanRecipe}
          onConfirm={(day, meal, servings) =>
            pc.assignMeal(day, meal, quickPlanRecipe.id, servings)
          }
          onClose={() => setQuickPlanRecipe(null)}
        />
      )}

      {showAddRecipe && (
        <AddRecipeModal
          onCreate={pc.addCustomRecipe}
          onClose={() => setShowAddRecipe(false)}
        />
      )}

      {showAutoPlan && (
        <AutoPlanModal
          currentPlan={pc.weekPlan}
          recipes={pc.allRecipes}
          calorieGoal={pc.calorieGoal}
          onApply={(result) =>
            pc.applyWeekPlan(
              result.weekPlan,
              `Auto-planned ${result.mealsAdded} meals (~${result.avgCalories} kcal/day)!`
            )
          }
          onClose={() => setShowAutoPlan(false)}
        />
      )}

      {showPantryMatch && (
        <PantryMatchModal
          recipes={pc.allRecipes}
          onOpenRecipe={(recipe) => setDetailState({ recipe })}
          onAddMissingToGrocery={pc.addIngredientsToGrocery}
          onClose={() => setShowPantryMatch(false)}
        />
      )}

      {cookModeRecipe && (
        <CookingModeModal
          recipe={cookModeRecipe}
          onClose={() => setCookModeRecipe(null)}
        />
      )}

      {/* Toast Notification */}
      {pc.toast && (
        <div
          role="status"
          aria-live="polite"
          className="theme-modal animate-slide-up fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-forest shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-sage" />
          <span>{pc.toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
