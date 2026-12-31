import { useEffect, useRef, useState } from 'react';
import { Check, Copy, PartyPopper, Plus, Printer, Trash2, X } from 'lucide-react';
import type { Aisle, MergedGroceryItem, UnitSystem } from '../types';
import { AISLE_ORDER } from '../utils/grocery';
import { formatIngredientLine } from '../utils/units';
import { ConfettiBurst } from './ConfettiBurst';

interface GroceryDrawerProps {
  items: MergedGroceryItem[];
  grouped: Record<Aisle, MergedGroceryItem[]>;
  mealCount: number;
  mergedCount: number;
  checkedKeys: Record<string, boolean>;
  unitSystem: UnitSystem;
  onUnitChange: (system: UnitSystem) => void;
  onToggleChecked: (key: string) => void;
  onAddCustom: (name: string, quantity: number, unit: string, aisle: Aisle) => void;
  onRemoveCustom: (key: string) => void;
  onClearChecked: () => void;
  onNotify: (msg: string) => void;
  mode?: 'sidebar' | 'page';
}

export function GroceryDrawer({
  items,
  grouped,
  mealCount,
  mergedCount,
  checkedKeys,
  unitSystem,
  onUnitChange,
  onToggleChecked,
  onAddCustom,
  onRemoveCustom,
  onClearChecked,
  onNotify,
  mode = 'sidebar',
}: GroceryDrawerProps) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newUnit, setNewUnit] = useState('');
  const [newAisle, setNewAisle] = useState<Aisle>('Produce');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const prevDoneRef = useRef(false);

  const checkedCount = items.filter((item) => checkedKeys[item.key]).length;
  const remainingCount = items.length - checkedCount;
  const progressPct = items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0;
  const allDone = items.length > 0 && remainingCount === 0;

  useEffect(() => {
    if (allDone && !prevDoneRef.current) {
      setShowConfetti(true);
      onNotify('All groceries checked off — ready to shop!');
    }
    prevDoneRef.current = allDone;
  }, [allDone, onNotify]);

  const handleCopy = async () => {
    const lines: string[] = [`PlateCraft Grocery List (${remainingCount} items remaining)`, ''];
    for (const aisle of AISLE_ORDER) {
      const aisleItems = grouped[aisle].filter((i) => !checkedKeys[i.key]);
      if (aisleItems.length === 0) continue;
      lines.push(`${aisle.toUpperCase()}`);
      for (const item of aisleItems) {
        const amt = formatIngredientLine(item.quantity, item.unit, unitSystem);
        lines.push(`- [ ] ${amt ? `${amt} ` : ''}${item.name}${item.merged ? ' (merged)' : ''}`);
      }
      lines.push('');
    }
    const text = lines.join('\n').trim();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Grocery list copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Could not access clipboard');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCustom(newName, parseFloat(newQty) || 1, newUnit, newAisle);
    setNewName('');
    setNewQty('1');
    setNewUnit('');
    setAdding(false);
  };

  const isPage = mode === 'page';

  return (
    <aside
      className={
        isPage
          ? 'glass-panel print-grocery animate-reveal-up mx-auto max-w-4xl overflow-hidden rounded-3xl'
          : 'theme-sidebar print-grocery animate-reveal-up stagger-2 flex h-full min-w-0 flex-col border-t lg:border-t-0 lg:border-l'
      }
    >
      <ConfettiBurst active={showConfetti} onDone={() => setShowConfetti(false)} />
      {/* Header */}
      <div className={isPage ? 'border-b border-border-warm p-6 sm:p-8' : 'px-5 pt-6 pb-4'}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              className={`font-display font-semibold tracking-tight text-forest ${
                isPage ? 'text-3xl' : 'text-[26px] leading-tight'
              }`}
            >
              Grocery List
            </h2>
            <p className="mt-1 text-[13.5px] text-[#646E66]">
              From {mealCount} planned {mealCount === 1 ? 'meal' : 'meals'}
              {items.length > 0 && (
                <span className="ml-1.5 text-[#879189]">
                  • {remainingCount}/{items.length} left
                </span>
              )}
            </p>
          </div>

          {/* Unit Toggle */}
          <div
            className="glass-pill inline-flex rounded-full p-0.5 text-[11px] font-semibold"
            role="group"
            aria-label="Unit system"
          >
            <button
              type="button"
              onClick={() => onUnitChange('us')}
              className={`rounded-full px-2.5 py-1 transition-all duration-200 ${
                unitSystem === 'us'
                  ? 'btn-emerald'
                  : 'text-forest/70 hover:text-forest'
              }`}
            >
              US
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('metric')}
              className={`rounded-full px-2.5 py-1 transition-all duration-200 ${
                unitSystem === 'metric'
                  ? 'btn-emerald'
                  : 'text-forest/70 hover:text-forest'
              }`}
            >
              Metric
            </button>
          </div>
        </div>

        {/* Shopping Progress Bar */}
        {items.length > 0 && (
          <div className="mt-3.5">
            <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
              <span className={allDone ? 'flex items-center gap-1 font-bold text-sage' : 'text-forest/70'}>
                {allDone ? (
                  <button
                    type="button"
                    onClick={() => setShowConfetti(true)}
                    className="inline-flex items-center gap-1 hover:underline"
                    title="Replay celebration confetti!"
                  >
                    <PartyPopper className="h-3.5 w-3.5 text-[#F59E0B]" />
                    All set to shop! 🎉
                  </button>
                ) : (
                  `${checkedCount} checked off`
                )}
              </span>
              <span className="font-bold text-forest">{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-border-warm">
              <div
                className="animate-gradient-bar h-full rounded-full bg-gradient-to-r from-[#7CE7C5] via-[#F59E0B] to-[#FF6B8A] transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="theme-badge-grad inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            Auto-merged
          </span>
          {mergedCount > 0 && (
            <span className="text-[12px] text-forest/65">
              {mergedCount} shared {mergedCount === 1 ? 'item' : 'items'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="glass-pill ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold text-forest transition-all hover:border-sage/60 hover:text-sage"
          >
            {adding ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            <span>{adding ? 'Cancel' : 'Add item'}</span>
          </button>
        </div>

        {adding && (
          <form
            onSubmit={handleAddSubmit}
            className="glass-card animate-slide-up mt-3 rounded-2xl p-3"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Item name (e.g. Sparkling water)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="theme-input col-span-full rounded-lg px-2.5 py-1.5 text-[13px]"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  step="any"
                  min="0.1"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  placeholder="Qty"
                  className="theme-input w-16 rounded-lg px-2 py-1.5 text-[13px]"
                />
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder="Unit"
                  className="theme-input min-w-0 flex-1 rounded-lg px-2 py-1.5 text-[13px]"
                />
              </div>
              <select
                value={newAisle}
                onChange={(e) => setNewAisle(e.target.value as Aisle)}
                className="theme-input rounded-lg px-2 py-1.5 text-[13px]"
              >
                {AISLE_ORDER.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="btn-emerald btn-shimmer mt-2.5 w-full rounded-xl py-1.5 text-[12.5px] font-semibold"
            >
              Add to List
            </button>
          </form>
        )}
      </div>

      {/* Scrollable Aisle Groups */}
      <div
        className={
          isPage
            ? 'grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 sm:p-8'
            : 'flex-1 overflow-y-auto px-5 pb-4'
        }
      >
        {items.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border-warm bg-white/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-forest">Your list is empty</p>
            <p className="mt-1 text-xs text-[#6E7770]">
              Add meals to your weekly plan to auto-generate ingredients.
            </p>
          </div>
        ) : (
          AISLE_ORDER.map((aisle, aisleIdx) => {
            const list = grouped[aisle];
            if (list.length === 0) return null;
            return (
              <div
                key={aisle}
                className={`animate-reveal-up stagger-${Math.min(aisleIdx + 1, 6)} ${
                  isPage ? 'rounded-2xl border border-border-warm bg-surface/55 p-4' : 'mb-5'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[11px] font-bold tracking-[0.09em] text-forest/60 uppercase">
                    {aisle}
                  </h3>
                  <span className="text-[10.5px] font-semibold text-forest/45">
                    {list.length}
                  </span>
                </div>
                <ul className="space-y-1">
                  {list.map((item) => {
                    const checked = Boolean(checkedKeys[item.key]);
                    const amount = formatIngredientLine(item.quantity, item.unit, unitSystem);
                    const isExpanded = expandedKey === item.key;

                    return (
                      <li
                        key={item.key}
                        className="group rounded-lg px-1.5 py-1 transition-colors hover:bg-surface/75"
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => onToggleChecked(item.key)}
                            aria-label={`Mark ${item.name} as ${checked ? 'unchecked' : 'checked'}`}
                            className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-all duration-200 ${
                              checked
                                ? 'animate-check-bounce border-sage bg-sage text-[#0f0b1f] shadow-xs'
                                : 'border-border-warm bg-surface hover:scale-105 hover:border-sage'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-1.5 text-[13.5px] leading-snug">
                              <button
                                type="button"
                                onClick={() => onToggleChecked(item.key)}
                                className={`text-left transition-all duration-200 ${
                                  checked
                                    ? 'text-forest/40 line-through'
                                    : 'text-forest'
                                }`}
                              >
                                {amount && (
                                  <span className="font-semibold">{amount} </span>
                                )}
                                <span>{item.name}</span>
                              </button>

                              {item.merged && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedKey(isExpanded ? null : item.key)
                                  }
                                  title={`Combined from: ${item.sources.join(', ')}`}
                                  className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold transition-all ${
                                    isExpanded
                                      ? 'bg-terracotta-soft text-terracotta'
                                      : 'text-forest/55 hover:bg-terracotta-soft hover:text-terracotta'
                                  }`}
                                >
                                  merged
                                </button>
                              )}
                            </div>

                            {isExpanded && item.merged && (
                              <p className="animate-slide-up mt-1.5 rounded-lg border border-border-warm bg-surface px-2.5 py-1.5 text-[11px] text-forest/75 shadow-xs">
                                Combined from: <strong className="text-forest">{item.sources.join(' · ')}</strong>
                              </p>
                            )}
                          </div>

                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => onRemoveCustom(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="mt-0.5 rounded p-0.5 text-[#9AA29C] opacity-0 transition-all hover:text-terracotta group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Buttons */}
      <div
        className={`no-print flex items-center gap-2 border-t border-border-warm ${
          isPage ? 'bg-surface/45 px-6 py-4 sm:px-8' : 'bg-surface/35 px-5 py-4'
        }`}
      >
        <button
          type="button"
          onClick={handleCopy}
          disabled={items.length === 0}
          className="btn-emerald btn-shimmer inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? (
            <Check className="animate-check-bounce h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={items.length === 0}
          title="Print or save grocery list as PDF"
          aria-label="Print grocery list"
          className="glass-pill inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl text-forest transition-all duration-200 hover:-translate-y-0.5 hover:border-sage hover:text-sage disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Printer className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onClearChecked}
          disabled={checkedCount === 0}
          className="glass-pill inline-flex flex-1 items-center justify-center rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-forest transition-all duration-200 hover:-translate-y-0.5 hover:border-terracotta/50 hover:text-terracotta active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Clear
        </button>
      </div>
    </aside>
  );
}
