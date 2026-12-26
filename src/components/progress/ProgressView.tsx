"use client";

import {
  Download,
  RotateCcw,
  Scale,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { WeightTrendChart } from "@/components/progress/WeightTrendChart";
import { getTodayDateString } from "@/lib/dates";
import {
  computeSevenDayRollingAverage,
  computeWeeklyReview,
} from "@/lib/progress";
import type { FitnessAppState, NutritionPlan } from "@/types/fitness";

interface ProgressViewProps {
  state: FitnessAppState;
  plan: NutritionPlan;
  onUpsertWeight: (date: string, weightKg: number) => void;
  onDeleteWeight: (date: string) => void;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => { ok: true } | { ok: false; error: string };
  onResetAllData: () => void;
}

export function ProgressView({
  state,
  plan,
  onUpsertWeight,
  onDeleteWeight,
  onExportJson,
  onImportJson,
  onResetAllData,
}: ProgressViewProps) {
  const today = getTodayDateString();
  const [dateInput, setDateInput] = useState(today);
  const [weightInput, setWeightInput] = useState(
    () =>
      String(
        state.weightEntries[today]?.weightKg ?? state.profile.weightKg
      )
  );
  const [weightError, setWeightError] = useState<string | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const trendPoints = computeSevenDayRollingAverage(
    Object.values(state.weightEntries)
  );
  const review = computeWeeklyReview(state, today);
  const recentEntries = [...trendPoints].reverse();

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(weightInput);
    if (!dateInput) {
      setWeightError("Pick a valid date.");
      return;
    }
    if (!Number.isFinite(numeric) || numeric < 20 || numeric > 350) {
      setWeightError("Enter a valid weight between 20 and 350 kg.");
      return;
    }
    onUpsertWeight(dateInput, numeric);
    setWeightError(null);
  };

  const handleDownloadJson = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pulselog-backup-${today}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupFeedback({
      type: "success",
      text: `Exported backup to pulselog-backup-${today}.json.`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (result.ok) {
        setBackupFeedback({
          type: "success",
          text: `Imported data from ${file.name} successfully.`,
        });
      } else {
        setBackupFeedback({ type: "error", text: result.error });
      }
    } catch {
      setBackupFeedback({
        type: "error",
        text: "Failed to read the selected JSON file.",
      });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Progress &amp; Weekly Review
        </p>
        <h1 className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl">
          Trends, Check-Ins &amp; Local Backup
        </h1>
      </div>

      {/* Weekly Review Summary Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            7-Day Avg Intake
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">
            {review.daysLogged > 0
              ? `${review.avgCalories.toLocaleString()}`
              : "—"}
          </p>
          <p className="mt-1 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            Target {plan.targetCalories.toLocaleString()} kcal ·{" "}
            {review.daysLogged}/7d logged
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            7-Day Avg Macros
          </p>
          <p className="mt-1.5 text-lg font-bold tabular-nums sm:text-xl">
            {review.daysLogged > 0
              ? `${review.avgProtein}P · ${review.avgCarbs}C · ${review.avgFat}F`
              : "—"}
          </p>
          <p className="mt-1 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            Goal {plan.macros.protein}P · {plan.macros.carbs}C ·{" "}
            {plan.macros.fat}F
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Workouts This Week
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">
            {review.workoutsCompletedThisWeek}
            <span className="text-base font-normal text-zinc-500 dark:text-zinc-400">
              {" "}
              / {review.plannedActiveSessionsThisWeek}
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Active split sessions completed
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            7-Day Rolling Weight
          </p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums">
            {review.latestRollingAvgKg !== null
              ? `${review.latestRollingAvgKg.toFixed(1)} kg`
              : "—"}
          </p>
          <p className="mt-1 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {review.rollingWeightDeltaKg !== null
              ? `${review.rollingWeightDeltaKg > 0 ? "+" : ""}${review.rollingWeightDeltaKg.toFixed(2)} kg vs prior`
              : review.latestWeightKg !== null
              ? `Latest check-in: ${review.latestWeightKg.toFixed(1)} kg`
              : "Log weights to see trend"}
          </p>
        </div>
      </div>

      {/* Daily Weight Check-in + Rolling Chart */}
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
              <h2 className="text-base font-bold tracking-tight">
                Daily Weight &amp; 7-Day Rolling Average
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              The 7-day rolling average smooths daily water and sodium swings.
            </p>
          </div>

          <form
            onSubmit={handleWeightSubmit}
            className="flex flex-wrap items-end gap-2"
          >
            <div>
              <label
                htmlFor="weight-date"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Date
              </label>
              <input
                id="weight-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="h-9 rounded-lg border border-zinc-300 bg-white px-2.5 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div>
              <label
                htmlFor="weight-kg"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Weight (kg)
              </label>
              <input
                id="weight-kg"
                type="number"
                step="0.1"
                min="20"
                max="350"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="h-9 w-24 rounded-lg border border-zinc-300 bg-white px-2.5 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <button
              type="submit"
              className="h-9 rounded-lg bg-zinc-950 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Log Weight
            </button>
          </form>
        </div>

        {weightError && (
          <p className="mb-3 text-xs font-medium text-rose-600 dark:text-rose-400">
            {weightError}
          </p>
        )}

        <WeightTrendChart points={trendPoints} />

        {/* Recent Check-in Log */}
        {recentEntries.length > 0 && (
          <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Recent Check-Ins ({recentEntries.length})
            </h3>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {recentEntries.slice(0, 10).map((entry) => (
                <li
                  key={entry.date}
                  className="flex items-center justify-between gap-2 py-2 text-sm"
                >
                  <span className="font-medium tabular-nums">{entry.date}</span>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="font-bold">
                      {entry.weightKg.toFixed(1)} kg
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      7d: {entry.rollingAvg7d.toFixed(1)} kg
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteWeight(entry.date)}
                      aria-label={`Delete weight entry for ${entry.date}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* JSON Backup Export & Import */}
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight">
              Data Export &amp; Import (JSON)
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              All data lives strictly in your browser&apos;s{" "}
              <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px] dark:bg-zinc-800">
                localStorage
              </code>
              . Export a single JSON snapshot to back up or move devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                    setBackupFeedback({
                      type: "success",
                      text: "All local data has been reset to defaults.",
                    });
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {backupFeedback && (
          <p
            className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
              backupFeedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
            }`}
          >
            {backupFeedback.text}
          </p>
        )}
      </section>
    </div>
  );
}
