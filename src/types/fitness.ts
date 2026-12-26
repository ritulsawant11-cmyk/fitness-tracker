export type Sex = "male" | "female";

export type ActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active";

export type FitnessGoal = "fat_loss" | "maintenance" | "muscle_gain";

export interface UserProfile {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
}

export interface MacroTargets {
  protein: number;
  carbs: number;
  fat: number;
}

export interface NutritionPlan {
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: MacroTargets;
  macroCalories: MacroTargets;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealEntry {
  id: string;
  name: string;
  mealType: MealType;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string;
}

export type DayOfWeek = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type WorkoutDayType = "training" | "recovery" | "rest";

export interface ExerciseItem {
  id: string;
  name: string;
  sets: number;
  reps?: number;
  weightKg?: number;
  duration?: string;
}

export interface WorkoutDayPlan {
  day: DayOfWeek;
  title: string;
  type: WorkoutDayType;
  exercises: ExerciseItem[];
}

export interface WorkoutLogEntry {
  date: string;
  completedExerciseIds: string[];
  sessionCompleted: boolean;
}

export interface WeightEntry {
  date: string;
  weightKg: number;
}

export type ThemeMode = "light" | "dark";

export type ActiveTab = "today" | "workouts" | "progress" | "profile";

export interface FitnessAppState {
  version: 1;
  profile: UserProfile;
  dailyLogs: Record<string, MealEntry[]>;
  workoutPlan: Record<DayOfWeek, WorkoutDayPlan>;
  workoutLogs: Record<string, WorkoutLogEntry>;
  weightEntries: Record<string, WeightEntry>;
  waterLogs: Record<string, number>;
  theme: ThemeMode;
}

export interface ExportEnvelope {
  app: "fitness-tracker";
  version: 1;
  exportedAt: string;
  data: FitnessAppState;
}
