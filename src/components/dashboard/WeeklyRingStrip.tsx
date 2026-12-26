"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
} from "lucide-react";
import { formatDisplayDate, getTodayDateString, shiftDate } from "@/lib/dates";
import type {
  DayTrackerSummary,
  TrackerStreakStats,
} from "@/lib/progress";

interface WeeklyRingStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  weekDays: DayTrackerSummary[];
  streaks: TrackerStreakStats;
  goalLabel: string;
}

export function WeeklyRingStrip({
  selectedDate,
  onSelectDate,
  weekDays,
  streaks,
  goalLabel,
}: WeeklyRingStripProps) {
  const today = getTodayDateString();
  const isToday = selectedDate === today;

  const ringSize = 36;
  const strokeWidth = 3.5;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
      {/* Top Row: Date + Streaks + Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums dark:bg-amber-950/70 dark:text-amber-300">
              <Flame className="h-3 w-3" />
              {streaks.currentStreak}{" "}
              {streaks.currentStreak === 1 ? "day streak" : "day streak"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
              <Sparkles className="h-3 w-3" />
              {streaks.activeDaysThisWeek}/7 this week
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {goalLabel}
            </span>
          </div>
          <h1 className="mt-1.5 truncate text-lg font-bold tracking-tight sm:text-xl">
            {isToday ? "Today — " : ""}
            {formatDisplayDate(selectedDate)}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectDate(shiftDate(selectedDate, -1))}
            aria-label="Previous day"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <input
            type="date"
            aria-label="Select log date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs font-semibold tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />

          <button
            type="button"
            onClick={() => onSelectDate(shiftDate(selectedDate, 1))}
            aria-label="Next day"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {!isToday && (
            <button
              type="button"
              onClick={() => onSelectDate(today)}
              className="h-8 rounded-lg bg-zinc-950 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* 7-Day Mini Progress Ring Strip */}
      <div
        role="tablist"
        aria-label="7-day activity tracker strip"
        className="mt-4 grid grid-cols-7 gap-1 sm:gap-2"
      >
        {weekDays.map((day) => {
          const isSelected = day.date === selectedDate;
          const isTodaySlot = day.date === today;
          const dashOffset =
            circumference - (day.caloriePct / 100) * circumference;

          const strokeColor = day.isOverCalories
            ? "stroke-rose-500 dark:stroke-rose-400"
            : day.caloriePct >= 90
            ? "stroke-amber-500 dark:stroke-amber-400"
            : day.caloriePct > 0
            ? "stroke-emerald-500 dark:stroke-emerald-400"
            : "stroke-transparent";

          return (
            <button
              key={day.date}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`${day.shortLabel} ${day.date}: ${day.calories} calories logged${
                day.workoutCompleted ? ", workout completed" : ""
              }`}
              onClick={() => onSelectDate(day.date)}
              className={`flex flex-col items-center rounded-xl border px-0.5 py-2 transition-colors sm:px-2 sm:py-2.5 ${
                isSelected
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : isTodaySlot
                  ? "border-zinc-400 bg-zinc-50 text-zinc-950 hover:border-zinc-600 dark:border-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-50"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:border-zinc-600"
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {day.shortLabel}
              </span>

              <div className="relative mt-1.5 flex h-9 w-9 items-center justify-center">
                <svg
                  viewBox={`0 0 ${ringSize} ${ringSize}`}
                  className="h-9 w-9 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    className={
                      isSelected
                        ? "stroke-zinc-700 dark:stroke-zinc-300"
                        : "stroke-zinc-200 dark:stroke-zinc-800"
                    }
                  />
                  {day.caloriePct > 0 && (
                    <circle
                      cx={ringSize / 2}
                      cy={ringSize / 2}
                      r={radius}
                      fill="none"
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className={strokeColor}
                    />
                  )}
                </svg>

                <span className="absolute text-[11px] font-bold tabular-nums">
                  {day.dayNumber}
                </span>

                {day.workoutCompleted && (
                  <span
                    title="Workout completed"
                    className="absolute -right-0.5 -bottom-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-zinc-900"
                  >
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-center gap-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    day.waterGlasses >= day.waterTarget
                      ? "bg-sky-500"
                      : day.waterGlasses > 0
                      ? "bg-sky-400/60"
                      : isSelected
                      ? "bg-zinc-700 dark:bg-zinc-300"
                      : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                />
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    day.weightKg !== null
                      ? "bg-violet-500"
                      : isSelected
                      ? "bg-zinc-700 dark:bg-zinc-300"
                      : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span>Tap any day to inspect or edit</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Calories / Workout
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            Water
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            Weight
          </span>
        </div>
      </div>
    </section>
  );
}
