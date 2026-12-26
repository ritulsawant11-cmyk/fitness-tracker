import { describe, expect, it } from "vitest";
import {
  calculateBMR,
  calculateCaloriesFromMacros,
  calculateMacros,
  calculateNutritionPlan,
  calculateTargetCalories,
  calculateTDEE,
  summarizeDailyMeals,
} from "./nutrition";
import type { MealEntry, UserProfile } from "@/types/fitness";

describe("Mifflin-St Jeor BMR calculation", () => {
  it("calculates male BMR accurately", () => {
    // 10 * 80 + 6.25 * 180 - 5 * 30 + 5 = 800 + 1125 - 150 + 5 = 1780
    expect(
      calculateBMR({ age: 30, sex: "male", heightCm: 180, weightKg: 80 })
    ).toBe(1780);
  });

  it("calculates female BMR accurately", () => {
    // 10 * 60 + 6.25 * 165 - 5 * 28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25
    expect(
      calculateBMR({ age: 28, sex: "female", heightCm: 165, weightKg: 60 })
    ).toBe(1330.25);
  });

  it("throws on non-positive biometric inputs", () => {
    expect(() =>
      calculateBMR({ age: 0, sex: "male", heightCm: 175, weightKg: 70 })
    ).toThrow();
    expect(() =>
      calculateBMR({ age: 25, sex: "female", heightCm: -160, weightKg: 55 })
    ).toThrow();
    expect(() =>
      calculateBMR({ age: 25, sex: "female", heightCm: 160, weightKg: 0 })
    ).toThrow();
  });
});

describe("TDEE calculation with standard activity multipliers", () => {
  const bmr = 1780;

  it("applies sedentary (1.2x) multiplier", () => {
    expect(calculateTDEE(bmr, "sedentary")).toBe(2136);
  });

  it("applies lightly active (1.375x) multiplier", () => {
    expect(calculateTDEE(bmr, "lightly_active")).toBe(2448);
  });

  it("applies moderately active (1.55x) multiplier", () => {
    expect(calculateTDEE(bmr, "moderately_active")).toBe(2759);
  });

  it("applies very active (1.725x) multiplier", () => {
    expect(calculateTDEE(bmr, "very_active")).toBe(3071);
  });
});

describe("Daily calorie target by goal", () => {
  it("applies -500 kcal deficit for fat loss above safety floor", () => {
    expect(calculateTargetCalories(2600, "fat_loss", "male")).toBe(2100);
    expect(calculateTargetCalories(2100, "fat_loss", "female")).toBe(1600);
  });

  it("enforces safe minimum calorie floors for fat loss", () => {
    expect(calculateTargetCalories(1700, "fat_loss", "male")).toBe(1500);
    expect(calculateTargetCalories(1500, "fat_loss", "female")).toBe(1200);
  });

  it("keeps TDEE unchanged for maintenance", () => {
    expect(calculateTargetCalories(2450, "maintenance", "male")).toBe(2450);
  });

  it("applies +300 kcal surplus for muscle gain", () => {
    expect(calculateTargetCalories(2450, "muscle_gain", "female")).toBe(2750);
  });
});

describe("Macro targets using the 4-4-9 rule", () => {
  it("computes fat loss macros (35/35/30) and reconciles calories", () => {
    const targetCalories = 2000;
    const macros = calculateMacros(targetCalories, "fat_loss");
    // Protein: 2000 * 0.35 / 4 = 175g (700 kcal)
    // Fat:     2000 * 0.30 / 9 = 67g  (603 kcal)
    // Carbs:   (2000 - 700 - 603) / 4 = 174g (696 kcal)
    expect(macros).toEqual({ protein: 175, carbs: 174, fat: 67 });
    const totalFromMacros = calculateCaloriesFromMacros(
      macros.protein,
      macros.carbs,
      macros.fat
    );
    expect(Math.abs(totalFromMacros - targetCalories)).toBeLessThanOrEqual(4);
  });

  it("computes maintenance macros (30/40/30) and reconciles calories", () => {
    const targetCalories = 2400;
    const macros = calculateMacros(targetCalories, "maintenance");
    expect(macros).toEqual({ protein: 180, carbs: 240, fat: 80 });
    expect(
      calculateCaloriesFromMacros(macros.protein, macros.carbs, macros.fat)
    ).toBe(2400);
  });

  it("computes muscle gain macros (30/45/25) and reconciles calories", () => {
    const targetCalories = 2800;
    const macros = calculateMacros(targetCalories, "muscle_gain");
    // Protein: 2800 * 0.30 / 4 = 210g (840 kcal)
    // Fat:     2800 * 0.25 / 9 = 78g  (702 kcal)
    // Carbs:   (2800 - 840 - 702) / 4 = 315g (1260 kcal)
    expect(macros).toEqual({ protein: 210, carbs: 315, fat: 78 });
    const totalFromMacros = calculateCaloriesFromMacros(
      macros.protein,
      macros.carbs,
      macros.fat
    );
    expect(Math.abs(totalFromMacros - targetCalories)).toBeLessThanOrEqual(4);
  });

  it("calculates calories from arbitrary macro grams via 4-4-9", () => {
    expect(calculateCaloriesFromMacros(40, 50, 15)).toBe(40 * 4 + 50 * 4 + 15 * 9);
  });
});

describe("End-to-end nutrition plan and meal summaries", () => {
  it("computes complete plan for a profile", () => {
    const profile: UserProfile = {
      age: 29,
      sex: "male",
      heightCm: 178,
      weightKg: 78,
      activityLevel: "moderately_active",
      goal: "fat_loss",
    };

    const plan = calculateNutritionPlan(profile);
    // BMR = 780 + 1112.5 - 145 + 5 = 1752.5
    // TDEE = round(1752.5 * 1.55) = round(2716.375) = 2716
    // Target = 2716 - 500 = 2216
    expect(plan.bmr).toBe(1752.5);
    expect(plan.tdee).toBe(2716);
    expect(plan.targetCalories).toBe(2216);
    expect(plan.macroCalories.protein).toBe(plan.macros.protein * 4);
    expect(plan.macroCalories.carbs).toBe(plan.macros.carbs * 4);
    expect(plan.macroCalories.fat).toBe(plan.macros.fat * 9);
  });

  it("sums logged daily meals accurately", () => {
    const meals: MealEntry[] = [
      {
        id: "1",
        name: "Oats",
        mealType: "breakfast",
        calories: 380,
        protein: 24,
        carbs: 52,
        fat: 8,
        createdAt: "2026-12-26T08:00:00Z",
      },
      {
        id: "2",
        name: "Chicken Bowl",
        mealType: "lunch",
        calories: 560,
        protein: 48,
        carbs: 58,
        fat: 14,
        createdAt: "2026-12-26T13:00:00Z",
      },
    ];

    expect(summarizeDailyMeals(meals)).toEqual({
      calories: 940,
      protein: 72,
      carbs: 110,
      fat: 22,
    });
  });
});
