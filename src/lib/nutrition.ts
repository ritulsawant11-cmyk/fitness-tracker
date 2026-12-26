import type {
  ActivityLevel,
  FitnessGoal,
  MacroTargets,
  MealEntry,
  NutritionPlan,
  Sex,
  UserProfile,
} from "@/types/fitness";

export const CALORIES_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const;

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

export const ACTIVITY_LABELS: Record<
  ActivityLevel,
  { label: string; description: string }
> = {
  sedentary: {
    label: "Sedentary",
    description: "Desk job, minimal deliberate exercise (1.2x)",
  },
  lightly_active: {
    label: "Lightly Active",
    description: "Light exercise or sports 1–3 days/week (1.375x)",
  },
  moderately_active: {
    label: "Moderately Active",
    description: "Moderate training 3–5 days/week (1.55x)",
  },
  very_active: {
    label: "Very Active",
    description: "Hard training or physical work 6–7 days/week (1.725x)",
  },
};

export const GOAL_LABELS: Record<
  FitnessGoal,
  { label: string; description: string; deltaText: string }
> = {
  fat_loss: {
    label: "Fat Loss",
    description: "Sustainable deficit with high protein to preserve lean mass",
    deltaText: "-500 kcal/day",
  },
  maintenance: {
    label: "Maintenance",
    description: "Hold current weight and fuel consistent training",
    deltaText: "0 kcal/day",
  },
  muscle_gain: {
    label: "Muscle Gain",
    description: "Controlled lean surplus with higher carbs for recovery",
    deltaText: "+300 kcal/day",
  },
};

export const GOAL_CALORIE_ADJUSTMENTS: Record<FitnessGoal, number> = {
  fat_loss: -500,
  maintenance: 0,
  muscle_gain: 300,
};

export const MINIMUM_SAFE_CALORIES: Record<Sex, number> = {
  male: 1500,
  female: 1200,
};

export const GOAL_MACRO_SPLITS: Record<
  FitnessGoal,
  { protein: number; carbs: number; fat: number }
> = {
  fat_loss: { protein: 0.35, carbs: 0.35, fat: 0.3 },
  maintenance: { protein: 0.3, carbs: 0.4, fat: 0.3 },
  muscle_gain: { protein: 0.3, carbs: 0.45, fat: 0.25 },
};

/**
 * Calculates Basal Metabolic Rate using the Mifflin-St Jeor equation.
 * Male:   10 * weight(kg) + 6.25 * height(cm) - 5 * age + 5
 * Female: 10 * weight(kg) + 6.25 * height(cm) - 5 * age - 161
 */
export function calculateBMR(
  profile: Pick<UserProfile, "age" | "sex" | "heightCm" | "weightKg">
): number {
  const { age, sex, heightCm, weightKg } = profile;
  if (age <= 0 || heightCm <= 0 || weightKg <= 0) {
    throw new Error("Age, height, and weight must be positive numbers.");
  }

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const sexOffset = sex === "male" ? 5 : -161;
  return Number((base + sexOffset).toFixed(2));
}

/**
 * Calculates Total Daily Energy Expenditure using standard activity multipliers.
 */
export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel
): number {
  if (bmr <= 0) {
    throw new Error("BMR must be a positive number.");
  }
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  return Math.round(bmr * multiplier);
}

/**
 * Computes daily calorie target from TDEE and goal, enforcing safe minimum floors for fat loss.
 */
export function calculateTargetCalories(
  tdee: number,
  goal: FitnessGoal,
  sex: Sex
): number {
  if (tdee <= 0) {
    throw new Error("TDEE must be a positive number.");
  }
  const adjusted = tdee + GOAL_CALORIE_ADJUSTMENTS[goal];
  if (goal === "fat_loss") {
    return Math.max(MINIMUM_SAFE_CALORIES[sex], adjusted);
  }
  return Math.max(MINIMUM_SAFE_CALORIES[sex], adjusted);
}

/**
 * Converts daily calorie target into protein, carbs, and fat grams using the 4-4-9 rule.
 * Carbs reconcile remaining calories after rounding protein and fat so macro calories closely match targetCalories.
 */
export function calculateMacros(
  targetCalories: number,
  goal: FitnessGoal
): MacroTargets {
  if (targetCalories <= 0) {
    throw new Error("Target calories must be a positive number.");
  }
  const split = GOAL_MACRO_SPLITS[goal];
  const protein = Math.round(
    (targetCalories * split.protein) / CALORIES_PER_GRAM.protein
  );
  const fat = Math.round((targetCalories * split.fat) / CALORIES_PER_GRAM.fat);
  const remainingCalories =
    targetCalories -
    protein * CALORIES_PER_GRAM.protein -
    fat * CALORIES_PER_GRAM.fat;
  const carbs = Math.max(
    0,
    Math.round(remainingCalories / CALORIES_PER_GRAM.carbs)
  );

  return { protein, carbs, fat };
}

/**
 * Computes total calories from macro grams using the 4-4-9 rule.
 */
export function calculateCaloriesFromMacros(
  protein: number,
  carbs: number,
  fat: number
): number {
  return Math.round(
    Math.max(0, protein) * CALORIES_PER_GRAM.protein +
      Math.max(0, carbs) * CALORIES_PER_GRAM.carbs +
      Math.max(0, fat) * CALORIES_PER_GRAM.fat
  );
}

/**
 * End-to-end daily nutrition calculation from user profile.
 */
export function calculateNutritionPlan(profile: UserProfile): NutritionPlan {
  const bmr = calculateBMR(profile);
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  const targetCalories = calculateTargetCalories(
    tdee,
    profile.goal,
    profile.sex
  );
  const macros = calculateMacros(targetCalories, profile.goal);

  return {
    bmr,
    tdee,
    targetCalories,
    macros,
    macroCalories: {
      protein: macros.protein * CALORIES_PER_GRAM.protein,
      carbs: macros.carbs * CALORIES_PER_GRAM.carbs,
      fat: macros.fat * CALORIES_PER_GRAM.fat,
    },
  };
}

export function summarizeDailyMeals(meals: MealEntry[]): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
} {
  return meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}
