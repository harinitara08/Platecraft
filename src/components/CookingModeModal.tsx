import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Recipe } from '../types';

interface CookingModeModalProps {
  recipe: Recipe;
  onClose: () => void;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CookingModeModal({ recipe, onClose }: CookingModeModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [readAloud, setReadAloud] = useState(true);
  const [listening, setListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    (recipe.steps[0]?.durationMinutes ?? 0) * 60
  );
  const [timerRunning, setTimerRunning] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const listeningRef = useRef(false);
  const totalSteps = recipe.steps.length;
  const currentStep = recipe.steps[stepIdx];

  const speechCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as Record<string, SpeechRecognitionCtor>).SpeechRecognition ||
          (window as unknown as Record<string, SpeechRecognitionCtor>).webkitSpeechRecognition)
      : undefined;

  const canUseTts = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speakStep = useCallback(
    (idx: number) => {
      if (!canUseTts || !recipe.steps[idx]) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        `Step ${idx + 1}. ${recipe.steps[idx].instruction}`
      );
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    },
    [canUseTts, recipe.steps]
  );

  // Sync timer & read aloud when changing steps
  useEffect(() => {
    const mins = recipe.steps[stepIdx]?.durationMinutes ?? 0;
    setTimerRunning(false);
    setSecondsLeft(mins * 60);
    if (readAloud) speakStep(stepIdx);
    return () => {
      if (canUseTts) window.speechSynthesis.cancel();
    };
  }, [stepIdx, readAloud, recipe.steps, speakStep, canUseTts]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (canUseTts) {
            window.speechSynthesis.speak(new SpeechSynthesisUtterance('Timer finished!'));
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, canUseTts]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [totalSteps, onClose]);

  const stopListening = useCallback(() => {
    listeningRef.current = false;
    setListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      if (canUseTts) window.speechSynthesis.cancel();
    };
  }, [stopListening, canUseTts]);

  const toggleVoice = () => {
    if (!speechCtor) return;
    if (listening) {
      stopListening();
      return;
    }

    const rec = new speechCtor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (event) => {
      const idx = event.results.length - 1;
      const transcript = event.results[idx][0].transcript.trim().toLowerCase();
      setLastCommand(`"${transcript}"`);
      window.setTimeout(() => setLastCommand(null), 2200);

      if (transcript.includes('next') || transcript.includes('continue')) {
        setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
      } else if (transcript.includes('back') || transcript.includes('previous')) {
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (transcript.includes('repeat') || transcript.includes('again')) {
        speakStep(stepIdx);
      } else if (transcript.includes('start timer') || transcript.includes('timer')) {
        setTimerRunning(true);
      } else if (transcript.includes('pause') || transcript.includes('stop timer')) {
        setTimerRunning(false);
      } else if (transcript.includes('exit') || transcript.includes('close')) {
        onClose();
      }
    };
    rec.onerror = () => stopListening();
    rec.onend = () => {
      if (listeningRef.current) {
        try {
          rec.start();
        } catch {
          stopListening();
        }
      }
    };

    recognitionRef.current = rec;
    listeningRef.current = true;
    setListening(true);
    try {
      rec.start();
    } catch {
      stopListening();
    }
  };

  const progress = Math.round(((stepIdx + 1) / Math.max(totalSteps, 1)) * 100);

  return (
    <div
      className="animate-backdrop fixed inset-0 z-[70] flex flex-col bg-[#0d091c]/95 text-[#f6f2ff] backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={`Hands-free cooking mode for ${recipe.title}`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-[#7CE7C5] uppercase">
            Hands-Free Cook Mode
          </p>
          <h2 className="font-display text-xl font-semibold sm:text-2xl">{recipe.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setReadAloud((v) => {
                if (v && canUseTts) window.speechSynthesis.cancel();
                return !v;
              });
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
              readAloud
                ? 'border-[#7CE7C5]/50 bg-[#7CE7C5]/15 text-[#7CE7C5]'
                : 'border-white/15 bg-white/5 text-white/70'
            }`}
          >
            {readAloud ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">{readAloud ? 'Read Aloud On' : 'Muted'}</span>
          </button>

          {speechCtor && (
            <button
              type="button"
              onClick={toggleVoice}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                listening
                  ? 'animate-timer-pulse border-[#FF6B8A] bg-[#FF6B8A]/20 text-[#FF6B8A]'
                  : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
              }`}
            >
              {listening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              <span className="hidden sm:inline">{listening ? 'Listening…' : 'Voice Control'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit cook mode"
            className="rounded-full border border-white/15 bg-white/5 p-2 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Animated Progress Bar */}
      <div className="h-1.5 w-full bg-white/10">
        <div
          className="animate-gradient-bar h-full bg-gradient-to-r from-[#7CE7C5] via-[#A855F7] to-[#FF6B8A] transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Step Showcase */}
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-bold tracking-[0.14em] text-[#C084FC] uppercase">
          Step {stepIdx + 1} of {totalSteps}
        </span>

        <p
          key={stepIdx}
          className="font-display animate-reveal-up mt-6 max-w-3xl text-2xl leading-snug font-medium text-white sm:text-4xl sm:leading-snug"
        >
          {currentStep?.instruction}
        </p>

        {/* Big Step Timer */}
        {currentStep?.durationMinutes && (
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(currentStep.durationMinutes! * 60);
                setTimerRunning((r) => !r);
              }}
              className={`inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-xl font-bold transition-all active:scale-95 ${
                timerRunning
                  ? 'animate-timer-pulse bg-gradient-to-r from-[#FF6B8A] to-[#A855F7] text-white'
                  : 'border border-[#7CE7C5]/45 bg-[#7CE7C5]/15 text-[#7CE7C5] hover:bg-[#7CE7C5]/25'
              }`}
            >
              {timerRunning ? (
                <Pause className="h-5 w-5" />
              ) : secondsLeft === 0 ? (
                <RotateCcw className="h-5 w-5" />
              ) : (
                <Timer className="h-5 w-5" />
              )}
              <span className="tabular-nums">{formatTimer(secondsLeft)}</span>
              {!timerRunning && secondsLeft > 0 && <Play className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(currentStep.durationMinutes! * 60);
              }}
              aria-label="Reset step timer"
              className="rounded-full border border-white/15 bg-white/5 p-3 text-white/70 hover:bg-white/15 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Voice Command Hint */}
        <p className="mt-7 text-xs text-white/45">
          {lastCommand ? (
            <span className="font-semibold text-[#7CE7C5]">Heard: {lastCommand}</span>
          ) : speechCtor ? (
            'Say "Next", "Back", "Repeat", "Start timer", "Pause", or use ← → keys'
          ) : (
            'Use ← → arrow keys or Space to move between steps'
          )}
        </p>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between border-t border-white/10 px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          disabled={stepIdx === 0}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/15 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={() => speakStep(stepIdx)}
          disabled={!canUseTts}
          className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/15 disabled:opacity-30 sm:inline-flex"
        >
          <Volume2 className="h-3.5 w-3.5 text-[#7CE7C5]" />
          Repeat Step
        </button>

        {stepIdx < totalSteps - 1 ? (
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.min(totalSteps - 1, i + 1))}
            className="btn-emerald btn-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
          >
            Next Step
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="btn-emerald btn-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
          >
            Finish Dish 🎉
          </button>
        )}
      </div>
    </div>
  );
}
