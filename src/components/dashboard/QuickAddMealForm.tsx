"use client";

import { Calculator, Plus } from "lucide-react";
import { useState } from "react";
import { calculateCaloriesFromMacros } from "@/lib/nutrition";
import type { MealEntry, MealType } from "@/types/fitness";

interface QuickAddMealFormProps {
  onAddMeal: (meal: Omit<MealEntry, "id" | "createdAt">) => void;
}

const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

export function QuickAddMealForm({ onAddMeal }: QuickAddMealFormProps) {
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [error, setError] = useState<string | null>(null);

  const pNum = Number(protein) || 0;
  const cNum = Number(carbs) || 0;
  const fNum = Number(fat) || 0;
  const estimatedKcal = calculateCaloriesFromMacros(pNum, cNum, fNum);

  const handleAutoCalc = () => {
    setCalories(String(estimatedKcal));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Enter a meal name.");
      return;
    }

    const kcalNum =
      calories.trim() === "" ? estimatedKcal : Math.max(0, Math.round(Number(calories)));

    if (!Number.isFinite(kcalNum) || kcalNum < 0) {
      setError("Enter valid non-negative calorie and macro numbers.");
      return;
    }

    onAddMeal({
      name: trimmedName,
      mealType,
      calories: kcalNum,
      protein: Math.max(0, Math.round(pNum)),
      carbs: Math.max(0, Math.round(cNum)),
      fat: Math.max(0, Math.round(fNum)),
    });

    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setError(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-bold tracking-tight">Quick-Add Meal</h2>
        <button
          type="button"
          onClick={handleAutoCalc}
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          title="Calculate calories from macros using 4-4-9 rule"
        >
          <Calculator className="h-3.5 w-3.5" />
          <span>4-4-9: {estimatedKcal} kcal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="meal-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Meal Name
          </label>
          <input
            id="meal-name"
            type="text"
            placeholder="e.g., Egg & Avocado Toast"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />
        </div>

        <div>
          <label
            htmlFor="meal-type"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Meal Type
          </label>
          <select
            id="meal-type"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as MealType)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          >
            {MEAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label
            htmlFor="meal-calories"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Calories
          </label>
          <input
            id="meal-calories"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder={String(estimatedKcal || 450)}
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />
        </div>

        <div>
          <label
            htmlFor="meal-protein"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Protein (g)
          </label>
          <input
            id="meal-protein"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="30"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />
        </div>

        <div>
          <label
            htmlFor="meal-carbs"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Carbs (g)
          </label>
          <input
            id="meal-carbs"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="45"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />
        </div>

        <div>
          <label
            htmlFor="meal-fat"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Fat (g)
          </label>
          <input
            id="meal-fat"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="15"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200"
          />
        </div>
      </div>

      {error && (
        <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" />
          <span>Log Meal</span>
        </button>
      </div>
    </form>
  );
}
