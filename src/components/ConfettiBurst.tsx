import { useEffect, useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  onDone?: () => void;
}

const COLORS = [
  '#10B981', // emerald
  '#34D399', // mint
  '#F59E0B', // mango amber
  '#FF6B57', // coral
  '#EC4899', // berry pink
  '#FACC15', // sunshine gold
  '#14B8A6', // teal
];

/**
 * Lightweight zero-dependency CSS confetti particle celebration.
 */
export function ConfettiBurst({ active, onDone }: ConfettiBurstProps) {
  const pieces = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => {
      const left = 4 + ((i * 37) % 92);
      const delay = ((i * 19) % 45) / 100;
      const duration = 1.9 + ((i * 23) % 14) / 10;
      const drift = ((i % 2 === 0 ? 1 : -1) * (24 + ((i * 17) % 85)));
      const rotate = (i % 2 === 0 ? 1 : -1) * (240 + ((i * 41) % 480));
      const sizeW = 7 + (i % 6);
      const sizeH = i % 3 === 0 ? 7 + (i % 5) : 13 + (i % 7);
      const isCircle = i % 5 === 0;
      return {
        id: i,
        left,
        delay,
        duration,
        drift,
        rotate,
        sizeW,
        sizeH,
        isCircle,
        color: COLORS[i % COLORS.length],
      };
    });
  }, []);

  useEffect(() => {
    if (!active || !onDone) return;
    const t = window.setTimeout(onDone, 3400);
    return () => window.clearTimeout(t);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece absolute -top-6"
          style={{
            left: `${p.left}%`,
            width: `${p.sizeW}px`,
            height: `${p.sizeH}px`,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? '999px' : '3px',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ['--drift' as string]: `${p.drift}px`,
            ['--spin' as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
