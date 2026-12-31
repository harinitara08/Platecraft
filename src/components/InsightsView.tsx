import { useMemo } from 'react';
import {
  Clock,
  DollarSign,
  Flame,
  Leaf,
  Recycle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { Recipe, WeekPlan } from '../types';
import { computeWeeklyInsights } from '../utils/analytics';

interface InsightsViewProps {
  weekPlan: WeekPlan;
  recipes: Recipe[];
  calorieGoal: number;
  onOpenAutoPlan: () => void;
}

export function InsightsView({
  weekPlan,
  recipes,
  calorieGoal,
  onOpenAutoPlan,
}: InsightsViewProps) {
  const stats = useMemo(
    () => computeWeeklyInsights(weekPlan, recipes),
    [weekPlan, recipes]
  );

  // SVG bar chart geometry
  const maxBarVal = Math.max(
    calorieGoal * 1.15,
    ...stats.days.map((d) => d.calories),
    1000
  );
  const goalY = 170 - (calorieGoal / maxBarVal) * 145;

  // SVG donut ring geometry
  const R = 52;
  const C = 2 * Math.PI * R;
  const pLen = (stats.macroShares.proteinPct / 100) * C;
  const cLen = (stats.macroShares.carbsPct / 100) * C;
  const fLen = (stats.macroShares.fatPct / 100) * C;

  // Zero-waste radial gauge
  const gR = 46;
  const gC = 2 * Math.PI * gR;
  const reuseOffset = gC - (stats.reuseScore / 100) * gC;

  const maxTagCount = Math.max(...stats.tagCounts.map((t) => t.count), 1);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="animate-reveal-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.11em] text-sage uppercase">
            <Sparkles className="animate-float-gentle h-3.5 w-3.5 text-terracotta" />
            <span>Live Analytics</span>
          </span>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-forest sm:text-[46px]">
            Nutrition &amp;{' '}
            <span className="theme-headline-grad italic">Zero-Waste Insights</span>
          </h1>
          <p className="mt-1.5 text-sm text-forest/68">
            Real-time metrics computed directly from your scheduled week—no external chart library required.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAutoPlan}
          className="btn-emerald btn-shimmer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <TrendingUp className="h-3.5 w-3.5" />
          Optimize Week Plan
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Avg Daily Calories',
            value: `${stats.avgCalories.toLocaleString()}`,
            sub: `Goal ${calorieGoal.toLocaleString()} kcal`,
            icon: <Flame className="h-4 w-4 text-terracotta" />,
          },
          {
            label: 'Waste-Reduction Score',
            value: `${stats.reuseScore}%`,
            sub: `${stats.reusedIngredients} of ${stats.uniqueIngredients} reused`,
            icon: <Recycle className="h-4 w-4 text-sage" />,
          },
          {
            label: 'Est. Weekly Grocery',
            value: `$${stats.estimatedWeeklyCost.toFixed(0)}`,
            sub: `~$${stats.estimatedSavingsFromReuse.toFixed(2)} saved via reuse`,
            icon: <DollarSign className="h-4 w-4 text-[#F59E0B]" />,
          },
          {
            label: 'Total Cook Time',
            value: `${Math.round((stats.estimatedMinutesTotal / 60) * 10) / 10} hrs`,
            sub: `Across ${stats.totalMeals} planned meals`,
            icon: <Clock className="h-4 w-4 text-[#A855F7]" />,
          },
        ].map((kpi, idx) => (
          <div
            key={kpi.label}
            className={`glass-card animate-reveal-up stagger-${idx + 1} rounded-3xl p-5`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-forest/60 uppercase">
                {kpi.label}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface">
                {kpi.icon}
              </span>
            </div>
            <p className="font-display mt-3 text-3xl font-bold text-forest">{kpi.value}</p>
            <p className="mt-1 text-xs font-medium text-forest/60">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* Weekly Calorie Trend SVG Bar Chart */}
        <section className="glass-panel animate-reveal-up stagger-2 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-forest">
                Daily Calories vs. Goal
              </h2>
              <p className="text-xs text-forest/60">
                Dashed line marks your {calorieGoal.toLocaleString()} kcal daily target
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 text-forest/75">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> On target
              </span>
              <span className="inline-flex items-center gap-1 text-forest/75">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B8A]" /> Over
              </span>
            </div>
          </div>

          <div className="mt-5 w-full overflow-x-auto">
            <svg
              viewBox="0 0 560 205"
              className="h-56 w-full min-w-[440px]"
              role="img"
              aria-label="Weekly calorie bar chart compared to daily goal"
            >
              {/* Subtle horizontal grid */}
              {[0.25, 0.5, 0.75, 1].map((t) => {
                const y = 170 - t * 145;
                return (
                  <line
                    key={t}
                    x1="28"
                    x2="544"
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Goal dashed line */}
              <line
                x1="28"
                x2="544"
                y1={goalY}
                y2={goalY}
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <text
                x="542"
                y={Math.max(14, goalY - 6)}
                textAnchor="end"
                fill="#F59E0B"
                fontSize="10"
                fontWeight="700"
              >
                Goal {calorieGoal.toLocaleString()}
              </text>

              {/* Bars */}
              {stats.days.map((d, idx) => {
                const x = 44 + idx * 72;
                const barH = d.calories > 0 ? Math.max(8, (d.calories / maxBarVal) * 145) : 4;
                const y = 170 - barH;
                const over = d.calories > calorieGoal;
                return (
                  <g key={d.day}>
                    <title>
                      {d.day}: {d.calories} kcal · {d.protein}g P · {d.carbs}g C · {d.fat}g F
                    </title>
                    <rect
                      x={x}
                      y={y}
                      width="42"
                      height={barH}
                      rx="10"
                      fill={
                        d.calories === 0
                          ? 'rgba(148,163,184,0.2)'
                          : over
                            ? 'url(#barOver)'
                            : 'url(#barOk)'
                      }
                      className="transition-all duration-500 ease-out"
                    />
                    {d.calories > 0 && (
                      <text
                        x={x + 21}
                        y={y - 7}
                        textAnchor="middle"
                        fill="currentColor"
                        fontSize="10"
                        fontWeight="700"
                        opacity="0.82"
                      >
                        {d.calories}
                      </text>
                    )}
                    <text
                      x={x + 21}
                      y="192"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="12"
                      fontWeight="700"
                      opacity="0.72"
                    >
                      {d.day}
                    </text>
                  </g>
                );
              })}

              <defs>
                <linearGradient id="barOk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7CE7C5" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
                <linearGradient id="barOver" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF6B8A" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </section>

        {/* Macro Donut Ring */}
        <section className="glass-panel animate-reveal-up stagger-3 rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-forest">
            Macro Balance
          </h2>
          <p className="text-xs text-forest/60">Daily average gram distribution</p>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <svg viewBox="0 0 140 140" className="h-40 w-40 shrink-0 -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="16"
              />
              {/* Protein */}
              <circle
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke="#10B981"
                strokeWidth="16"
                strokeDasharray={`${pLen} ${C}`}
                strokeDashoffset={0}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              {/* Carbs */}
              <circle
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="16"
                strokeDasharray={`${cLen} ${C}`}
                strokeDashoffset={-pLen}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              {/* Fat */}
              <circle
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke="#FF6B8A"
                strokeWidth="16"
                strokeDasharray={`${fLen} ${C}`}
                strokeDashoffset={-(pLen + cLen)}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              <g className="origin-center rotate-90">
                <text
                  x="70"
                  y="66"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="18"
                  fontWeight="800"
                >
                  {stats.avgCalories}
                </text>
                <text
                  x="70"
                  y="83"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="10"
                  opacity="0.6"
                >
                  kcal/day
                </text>
              </g>
            </svg>

            <div className="w-full space-y-3 text-sm">
              {[
                { label: 'Protein', grams: stats.avgProtein, pct: stats.macroShares.proteinPct, color: '#10B981' },
                { label: 'Carbs', grams: stats.avgCarbs, pct: stats.macroShares.carbsPct, color: '#F59E0B' },
                { label: 'Fat', grams: stats.avgFat, pct: stats.macroShares.fatPct, color: '#FF6B8A' },
              ].map((m) => (
                <div key={m.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-forest">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.color }} />
                    {m.label}
                  </span>
                  <span className="text-forest/75">
                    <strong className="text-forest">{m.grams}g</strong> · {m.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Zero-Waste Reuse + Dietary Diversity */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel animate-reveal-up stagger-4 rounded-3xl p-6">
          <div className="flex items-center gap-5">
            <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={gR}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="12"
              />
              <circle
                cx="60"
                cy="60"
                r={gR}
                fill="none"
                stroke="url(#wasteGrad)"
                strokeWidth="12"
                strokeDasharray={gC}
                strokeDashoffset={reuseOffset}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="wasteGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7CE7C5" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
              <g className="origin-center rotate-90">
                <text x="60" y="65" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="800">
                  {stats.reuseScore}%
                </text>
              </g>
            </svg>

            <div>
              <h2 className="font-display text-2xl font-semibold text-forest">
                Ingredient Reuse
              </h2>
              <p className="mt-1 text-xs text-forest/65">
                {stats.reusedIngredients} ingredients appear across multiple meals, saving roughly{' '}
                <strong className="text-sage">${stats.estimatedSavingsFromReuse.toFixed(2)}</strong> this week.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border-warm bg-surface/60 p-3">
              <p className="text-[10.5px] font-bold tracking-wider text-sage uppercase">
                Smart Reuse ({stats.reusedIngredients})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stats.reusedNames.map((n) => (
                  <span key={n} className="rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-semibold text-sage">
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-border-warm bg-surface/60 p-3">
              <p className="text-[10.5px] font-bold tracking-wider text-terracotta uppercase">
                Single-Use ({stats.singleUseIngredients})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stats.singleUseNames.map((n) => (
                  <span key={n} className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[11px] font-semibold text-terracotta">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel animate-reveal-up stagger-5 rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-sage" />
            <h2 className="font-display text-2xl font-semibold text-forest">
              Dietary Variety
            </h2>
          </div>
          <p className="mt-1 text-xs text-forest/65">
            Distribution of dietary tags across your {stats.totalMeals} planned meals
          </p>

          <div className="mt-5 space-y-3.5">
            {stats.tagCounts.length === 0 ? (
              <p className="text-sm text-forest/55">Add meals to see your weekly dietary profile.</p>
            ) : (
              stats.tagCounts.map((item) => {
                const pct = Math.round((item.count / maxTagCount) * 100);
                return (
                  <div key={item.tag}>
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                      <span className="text-forest">{item.tag}</span>
                      <span className="text-forest/60">
                        {item.count} {item.count === 1 ? 'meal' : 'meals'}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border-warm">
                      <div
                        className="animate-gradient-bar h-full rounded-full bg-gradient-to-r from-[#7CE7C5] via-[#A855F7] to-[#FF6B8A] transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
