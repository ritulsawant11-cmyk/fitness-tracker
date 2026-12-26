"use client";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Minus,
  Plus,
  Scale,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { DayTrackerSummary } from "@/lib/progress";

interface QuickCheckInTilesProps {
  daySummary: DayTrackerSummary;
  defaultWeightKg: number;
  latestRollingAvgKg: number | null;
  onToggleWorkoutSession: () => void;
  onOpenWorkouts: () => void;
  onAdjustWater: (delta: number) => void;
  onSaveWeight: (weightKg: number) => void;
}

export function QuickCheckInTiles({
  daySummary,
  defaultWeightKg,
  latestRollingAvgKg,
  onToggleWorkoutSession,
  onOpenWorkouts,
  onAdjustWater,
  onSaveWeight,
}: QuickCheckInTilesProps) {
  const [weightInput, setWeightInput] = useState(
    String(daySummary.weightKg ?? defaultWeightKg)
  );
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setWeightInput(String(daySummary.weightKg ?? defaultWeightKg));
    setSavedFlash(false);
  }, [daySummary.date, daySummary.weightKg, defaultWeightKg]);

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(weightInput);
    if (!Number.isFinite(numeric) || numeric < 20 || numeric > 350) return;
    onSaveWeight(numeric);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const segments = Array.from({ length: daySummary.waterTarget }, (_, i) => i);

  return (
    <section
      aria-label="Daily quick check-ins"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {/* Tile 1: Today's Workout Check-In */}
      <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Dumbbell className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Workout
            </span>
            <button
              type="button"
              onClick={onOpenWorkouts}
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span>Split</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <p className="mt-2 line-clamp-1 text-sm font-bold tracking-tight">
            {daySummary.workoutTitle}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {daySummary.completedExercises} / {daySummary.totalExercises}{" "}
            exercises done
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleWorkoutSession}
          className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            daySummary.workoutCompleted
              ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              : "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>
            {daySummary.workoutCompleted ? "Completed" : "Mark Session Done"}
          </span>
        </button>
      </div>

      {/* Tile 2: Hydration Quick Counter */}
      <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Droplets className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Hydration
            </span>
            <span className="text-xs font-bold tabular-nums">
              {daySummary.waterGlasses} / {daySummary.waterTarget}
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-8 gap-1"
            aria-label={`${daySummary.waterGlasses} of ${daySummary.waterTarget} glasses of water`}
          >
            {segments.map((idx) => (
              <span
                key={idx}
                className={`h-2.5 rounded-full transition-colors ${
                  idx < daySummary.waterGlasses
                    ? "bg-sky-500 dark:bg-sky-400"
                    : "bg-zinc-200 dark:bg-zinc-800"
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            {daySummary.waterGlasses >= daySummary.waterTarget
              ? "Daily hydration goal hit"
              : `${daySummary.waterTarget - daySummary.waterGlasses} glasses remaining`}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAdjustWater(-1)}
            disabled={daySummary.waterGlasses <= 0}
            aria-label="Remove one glass of water"
            className="flex h-8 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAdjustWater(1)}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-sky-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-zinc-950 dark:hover:bg-sky-400"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+1 Glass</span>
          </button>
        </div>
      </div>

      {/* Tile 3: Quick Daily Weight Check-In */}
      <form
        onSubmit={handleWeightSubmit}
        className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Scale className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
              Weight Check-In
            </span>
            {daySummary.weightKg !== null && (
              <span className="text-xs font-bold tabular-nums text-violet-700 dark:text-violet-400">
                {daySummary.weightKg.toFixed(1)} kg
              </span>
            )}
          </div>
          <p className="mt-2 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {latestRollingAvgKg !== null
              ? `7-day avg: ${latestRollingAvgKg.toFixed(1)} kg`
              : "Log daily to build 7-day trend"}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              step="0.1"
              min="20"
              max="350"
              aria-label="Daily weight in kg"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="h-8 w-full rounded-lg border border-zinc-300 bg-white pr-8 pl-2.5 text-xs font-semibold tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
            <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
              kg
            </span>
          </div>
          <button
            type="submit"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {savedFlash ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <span>Log</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
