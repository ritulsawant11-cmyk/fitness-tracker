"use client";

import { Check, Flame, Save } from "lucide-react";
import { useEffect, useState } from "react";
import {
  ACTIVITY_LABELS,
  calculateNutritionPlan,
  GOAL_LABELS,
} from "@/lib/nutrition";
import type {
  ActivityLevel,
  FitnessGoal,
  Sex,
  UserProfile,
} from "@/types/fitness";

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

export function ProfileView({ profile, onSaveProfile }: ProfileViewProps) {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const validDraft: UserProfile = {
    ...draft,
    age: Math.max(13, Math.min(110, Number(draft.age) || 29)),
    heightCm: Math.max(100, Math.min(250, Number(draft.heightCm) || 175)),
    weightKg: Math.max(30, Math.min(300, Number(draft.weightKg) || 75)),
  };

  const previewPlan = calculateNutritionPlan(validDraft);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(validDraft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Profile &amp; Calorie Calculator
        </p>
        <h1 className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl">
          Mifflin-St Jeor BMR, TDEE &amp; 4-4-9 Macro Targets
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5 lg:col-span-7"
        >
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Biometrics
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prof-age"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"
                >
                  Age (years)
                </label>
                <input
                  id="prof-age"
                  type="number"
                  min="13"
                  max="110"
                  value={draft.age}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, age: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                  Sex
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["male", "female"] as Sex[]).map((sex) => (
                    <button
                      key={sex}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, sex }))}
                      className={`rounded-lg border py-2 text-sm font-semibold capitalize transition-colors ${
                        draft.sex === sex
                          ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {sex}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="prof-height"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"
                >
                  Height (cm)
                </label>
                <input
                  id="prof-height"
                  type="number"
                  min="100"
                  max="250"
                  step="0.5"
                  value={draft.heightCm}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      heightCm: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-weight"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400"
                >
                  Weight (kg)
                </label>
                <input
                  id="prof-weight"
                  type="number"
                  min="30"
                  max="300"
                  step="0.1"
                  value={draft.weightKg}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      weightKg: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Activity Level
            </h2>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map(
                (level) => {
                  const selected = draft.activityLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, activityLevel: level }))
                      }
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                          : "border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
                      }`}
                    >
                      <p className="text-sm font-bold">
                        {ACTIVITY_LABELS[level].label}
                      </p>
                      <p
                        className={`mt-0.5 text-xs ${
                          selected
                            ? "text-zinc-300 dark:text-zinc-700"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {ACTIVITY_LABELS[level].description}
                      </p>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Goal */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Goal
            </h2>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(Object.keys(GOAL_LABELS) as FitnessGoal[]).map((goal) => {
                const selected = draft.goal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, goal }))}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                        : "border-zinc-200 bg-white hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
                    }`}
                  >
                    <p className="text-sm font-bold">
                      {GOAL_LABELS[goal].label}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-medium ${
                        selected
                          ? "text-emerald-300 dark:text-emerald-700"
                          : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {GOAL_LABELS[goal].deltaText}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                Profile &amp; daily targets saved locally
              </span>
            ) : (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Targets update your Dashboard ring &amp; macro bars immediately.
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Save className="h-4 w-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>

        {/* Live Calculation Preview */}
        <aside className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-bold tracking-tight">
              Calculated Daily Targets
            </h2>
          </div>

          <div className="rounded-xl bg-zinc-950 p-4 text-white dark:bg-zinc-100 dark:text-zinc-950">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
              Daily Calorie Target ({GOAL_LABELS[validDraft.goal].label})
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums">
              {previewPlan.targetCalories.toLocaleString()}{" "}
              <span className="text-base font-semibold opacity-75">kcal</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                BMR (Mifflin-St Jeor)
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {Math.round(previewPlan.bmr).toLocaleString()} kcal
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                TDEE (Maintenance)
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {previewPlan.tdee.toLocaleString()} kcal
              </p>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Macro Breakdown (4-4-9 Rule)
            </h3>

            <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-sm dark:border-zinc-800">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                Protein (4 kcal/g)
              </span>
              <span className="font-bold tabular-nums">
                {previewPlan.macros.protein}g{" "}
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                  ({previewPlan.macroCalories.protein} kcal)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-sm dark:border-zinc-800">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                Carbs (4 kcal/g)
              </span>
              <span className="font-bold tabular-nums">
                {previewPlan.macros.carbs}g{" "}
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                  ({previewPlan.macroCalories.carbs} kcal)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-sm dark:border-zinc-800">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-600 dark:bg-violet-400" />
                Fat (9 kcal/g)
              </span>
              <span className="font-bold tabular-nums">
                {previewPlan.macros.fat}g{" "}
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                  ({previewPlan.macroCalories.fat} kcal)
                </span>
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
