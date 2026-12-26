"use client";

import {
  Check,
  Pencil,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import { useState } from "react";
import { CalorieRing } from "@/components/dashboard/CalorieRing";
import { MacroBars } from "@/components/dashboard/MacroBars";
import { QuickAddMealForm } from "@/components/dashboard/QuickAddMealForm";
import { QuickCheckInTiles } from "@/components/dashboard/QuickCheckInTiles";
import { WeeklyRingStrip } from "@/components/dashboard/WeeklyRingStrip";
import { GOAL_LABELS, summarizeDailyMeals } from "@/lib/nutrition";
import type {
  DayTrackerSummary,
  TrackerStreakStats,
} from "@/lib/progress";
import type {
  FitnessGoal,
  MealEntry,
  MealType,
  NutritionPlan,
} from "@/types/fitness";

interface DashboardViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  weekDays: DayTrackerSummary[];
  daySummary: DayTrackerSummary;
  streaks: TrackerStreakStats;
  defaultWeightKg: number;
  latestRollingAvgKg: number | null;
  plan: NutritionPlan;
  goal: FitnessGoal;
  meals: MealEntry[];
  onAddMeal: (
    date: string,
    meal: Omit<MealEntry, "id" | "createdAt">
  ) => void;
  onUpdateMeal: (date: string, meal: MealEntry) => void;
  onDeleteMeal: (date: string, mealId: string) => void;
  onToggleWorkoutSession: () => void;
  onOpenWorkouts: () => void;
  onAdjustWater: (delta: number) => void;
  onSaveWeight: (weightKg: number) => void;
}

const MEAL_TYPE_BADGE: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export function DashboardView({
  selectedDate,
  onSelectDate,
  weekDays,
  daySummary,
  streaks,
  defaultWeightKg,
  latestRollingAvgKg,
  plan,
  goal,
  meals,
  onAddMeal,
  onUpdateMeal,
  onDeleteMeal,
  onToggleWorkoutSession,
  onOpenWorkouts,
  onAdjustWater,
  onSaveWeight,
}: DashboardViewProps) {
  const totals = summarizeDailyMeals(meals);
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeal || !editingMeal.name.trim()) return;
    onUpdateMeal(selectedDate, {
      ...editingMeal,
      name: editingMeal.name.trim(),
      calories: Math.max(0, Math.round(editingMeal.calories)),
      protein: Math.max(0, Math.round(editingMeal.protein)),
      carbs: Math.max(0, Math.round(editingMeal.carbs)),
      fat: Math.max(0, Math.round(editingMeal.fat)),
    });
    setEditingMeal(null);
  };

  return (
    <div className="space-y-5">
      {/* Top 7-Day Mini Progress Ring Strip + Streaks + Date Switcher */}
      <WeeklyRingStrip
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        weekDays={weekDays}
        streaks={streaks}
        goalLabel={GOAL_LABELS[goal].label}
      />

      {/* Summary Ring + Macro Bars */}
      <section className="grid grid-cols-1 gap-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <CalorieRing
            consumed={totals.calories}
            target={plan.targetCalories}
          />
        </div>
        <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800 md:col-span-7 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="whitespace-nowrap text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Macronutrients (4-4-9)
            </h2>
            <span className="whitespace-nowrap text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
              BMR {Math.round(plan.bmr)} · TDEE {plan.tdee}
            </span>
          </div>
          <MacroBars
            consumed={{
              protein: totals.protein,
              carbs: totals.carbs,
              fat: totals.fat,
            }}
            targets={plan.macros}
          />
        </div>
      </section>

      {/* Quick Daily Check-In Tiles (Workout, Hydration, Weight) */}
      <QuickCheckInTiles
        daySummary={daySummary}
        defaultWeightKg={defaultWeightKg}
        latestRollingAvgKg={latestRollingAvgKg}
        onToggleWorkoutSession={onToggleWorkoutSession}
        onOpenWorkouts={onOpenWorkouts}
        onAdjustWater={onAdjustWater}
        onSaveWeight={onSaveWeight}
      />

      {/* Quick-Add Meal + Logged Meals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <QuickAddMealForm onAddMeal={(meal) => onAddMeal(selectedDate, meal)} />
        </div>

        {/* Logged Meals List */}
        <section className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
              <h2 className="text-base font-bold tracking-tight">
                Logged Meals ({meals.length})
              </h2>
            </div>
            <span className="text-xs font-semibold tabular-nums text-zinc-600 dark:text-zinc-400">
              {totals.calories.toLocaleString()} kcal total
            </span>
          </div>

          {meals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No meals logged for this day yet.
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Use Quick-Add Meal to log food for this date.
              </p>
            </div>
          ) : (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {meals.map((meal) => {
              const isEditing = editingMeal?.id === meal.id;

              if (isEditing && editingMeal) {
                return (
                  <li key={meal.id} className="py-3 first:pt-0 last:pb-0">
                    <form onSubmit={handleSaveEdit} className="space-y-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={editingMeal.name}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              name: e.target.value,
                            })
                          }
                          aria-label="Edit meal name"
                          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 sm:col-span-2"
                        />
                        <select
                          value={editingMeal.mealType}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              mealType: e.target.value as MealType,
                            })
                          }
                          aria-label="Edit meal type"
                          className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                        >
                          <option value="breakfast">Breakfast</option>
                          <option value="lunch">Lunch</option>
                          <option value="dinner">Dinner</option>
                          <option value="snack">Snack</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <input
                          type="number"
                          min="0"
                          value={editingMeal.calories}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              calories: Number(e.target.value),
                            })
                          }
                          aria-label="Edit calories"
                          placeholder="kcal"
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <input
                          type="number"
                          min="0"
                          value={editingMeal.protein}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              protein: Number(e.target.value),
                            })
                          }
                          aria-label="Edit protein grams"
                          placeholder="P (g)"
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <input
                          type="number"
                          min="0"
                          value={editingMeal.carbs}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              carbs: Number(e.target.value),
                            })
                          }
                          aria-label="Edit carbs grams"
                          placeholder="C (g)"
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <input
                          type="number"
                          min="0"
                          value={editingMeal.fat}
                          onChange={(e) =>
                            setEditingMeal({
                              ...editingMeal,
                              fat: Number(e.target.value),
                            })
                          }
                          aria-label="Edit fat grams"
                          placeholder="F (g)"
                          className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-zinc-700 dark:bg-zinc-950"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMeal(null)}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li
                  key={meal.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold">
                        {meal.name}
                      </span>
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {MEAL_TYPE_BADGE[meal.mealType]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                      Protein {meal.protein}g · Carbs {meal.carbs}g · Fat{" "}
                      {meal.fat}g
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <span className="mr-1 text-sm font-bold tabular-nums">
                      {meal.calories} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingMeal({ ...meal })}
                      aria-label={`Edit ${meal.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMeal(selectedDate, meal.id)}
                      aria-label={`Delete ${meal.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        </section>
      </div>
    </div>
  );
}
