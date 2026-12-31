import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import type { ThemeId } from '../types';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
}

const THEMES: Array<{
  id: ThemeId;
  label: string;
  desc: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'royal',
    label: 'Royal Berry',
    desc: 'Dark plum, coral & mint',
    swatches: ['#161030', '#ff6b8a', '#7ce7c5'],
  },
  {
    id: 'obsidian',
    label: 'Warm Obsidian',
    desc: 'Espresso, gold & sage',
    swatches: ['#171411', '#e8b86d', '#4ade80'],
  },
  {
    id: 'matcha',
    label: 'Matcha Glass',
    desc: 'Airy sage, emerald & coral',
    swatches: ['#e7f2eb', '#137a56', '#ff6b57'],
  },
];

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [open]);

  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch color theme"
        title={`Theme: ${current.label}`}
        className="glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-forest transition-all duration-200 hover:scale-105 active:scale-95"
      >
        <Palette className="h-3.5 w-3.5 text-sage" />
        <span className="hidden lg:inline">{current.label}</span>
        <span className="flex items-center -space-x-1">
          {current.swatches.slice(1).map((c) => (
            <span
              key={c}
              className="h-2.5 w-2.5 rounded-full ring-1 ring-black/20"
              style={{ backgroundColor: c }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="theme-modal animate-slide-up absolute top-11 right-0 z-50 w-56 rounded-2xl p-2"
        >
          <p className="px-2.5 pt-1 pb-1.5 text-[10.5px] font-bold tracking-[0.09em] text-forest/55 uppercase">
            Color Theme
          </p>
          <div className="space-y-1">
            {THEMES.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all ${
                    active
                      ? 'bg-sage-soft text-forest'
                      : 'text-forest/80 hover:bg-surface'
                  }`}
                >
                  <span className="flex shrink-0 items-center -space-x-1">
                    {item.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-white/40 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold">{item.label}</p>
                    <p className="truncate text-[10.5px] text-forest/60">{item.desc}</p>
                  </div>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-sage" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
