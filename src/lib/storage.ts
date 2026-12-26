import { DAYS_OF_WEEK } from "@/lib/dates";
import { createDefaultState } from "@/lib/defaults";
import type {
  ActivityLevel,
  DayOfWeek,
  ExerciseItem,
  ExportEnvelope,
  FitnessAppState,
  FitnessGoal,
  MealEntry,
  MealType,
  Sex,
  ThemeMode,
  UserProfile,
  WeightEntry,
  WorkoutDayPlan,
  WorkoutDayType,
  WorkoutLogEntry,
} from "@/types/fitness";

export const STORAGE_KEY = "fitness_tracker_state_v1";

const VALID_SEXES = new Set<Sex>(["male", "female"]);
const VALID_ACTIVITIES = new Set<ActivityLevel>([
  "sedentary",
  "lightly_active",
  "moderately_active",
  "very_active",
]);
const VALID_GOALS = new Set<FitnessGoal>([
  "fat_loss",
  "maintenance",
  "muscle_gain",
]);
const VALID_MEAL_TYPES = new Set<MealType>([
  "breakfast",
  "lunch",
  "dinner",
  "snack",
]);
const VALID_WORKOUT_TYPES = new Set<WorkoutDayType>([
  "training",
  "recovery",
  "rest",
]);
const VALID_THEMES = new Set<ThemeMode>(["light", "dark"]);

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toPositiveNumber(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function toNonNegativeNumber(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function sanitizeProfile(raw: unknown, fallback: UserProfile): UserProfile {
  if (!isObject(raw)) return { ...fallback };
  return {
    age: Math.round(toPositiveNumber(raw.age, fallback.age)),
    sex: VALID_SEXES.has(raw.sex as Sex) ? (raw.sex as Sex) : fallback.sex,
    heightCm: toPositiveNumber(raw.heightCm, fallback.heightCm),
    weightKg: toPositiveNumber(raw.weightKg, fallback.weightKg),
    activityLevel: VALID_ACTIVITIES.has(raw.activityLevel as ActivityLevel)
      ? (raw.activityLevel as ActivityLevel)
      : fallback.activityLevel,
    goal: VALID_GOALS.has(raw.goal as FitnessGoal)
      ? (raw.goal as FitnessGoal)
      : fallback.goal,
  };
}

function sanitizeMealEntry(raw: unknown): MealEntry | null {
  if (!isObject(raw) || typeof raw.name !== "string" || !raw.name.trim()) {
    return null;
  }
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : generateId("meal"),
    name: raw.name.trim(),
    mealType: VALID_MEAL_TYPES.has(raw.mealType as MealType)
      ? (raw.mealType as MealType)
      : "snack",
    calories: Math.round(toNonNegativeNumber(raw.calories)),
    protein: Math.round(toNonNegativeNumber(raw.protein)),
    carbs: Math.round(toNonNegativeNumber(raw.carbs)),
    fat: Math.round(toNonNegativeNumber(raw.fat)),
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date().toISOString(),
  };
}

function sanitizeExercise(raw: unknown): ExerciseItem | null {
  if (!isObject(raw) || typeof raw.name !== "string" || !raw.name.trim()) {
    return null;
  }
  const item: ExerciseItem = {
    id: typeof raw.id === "string" && raw.id ? raw.id : generateId("ex"),
    name: raw.name.trim(),
    sets: Math.max(1, Math.round(toPositiveNumber(raw.sets, 3))),
  };
  if (raw.reps !== undefined && raw.reps !== null && raw.reps !== "") {
    const reps = Math.round(toPositiveNumber(raw.reps, 0));
    if (reps > 0) item.reps = reps;
  }
  if (raw.weightKg !== undefined && raw.weightKg !== null && raw.weightKg !== "") {
    const w = toNonNegativeNumber(raw.weightKg, -1);
    if (w >= 0) item.weightKg = Number(w.toFixed(1));
  }
  if (typeof raw.duration === "string" && raw.duration.trim()) {
    item.duration = raw.duration.trim();
  }
  return item;
}

function sanitizeState(raw: unknown): FitnessAppState {
  const defaults = createDefaultState();
  if (!isObject(raw)) return defaults;

  const dailyLogs: Record<string, MealEntry[]> = {};
  if (isObject(raw.dailyLogs)) {
    for (const [dateKey, entries] of Object.entries(raw.dailyLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(entries)) {
        dailyLogs[dateKey] = entries
          .map(sanitizeMealEntry)
          .filter((item): item is MealEntry => item !== null);
      }
    }
  }

  const workoutPlan = { ...defaults.workoutPlan };
  if (isObject(raw.workoutPlan)) {
    for (const { key } of DAYS_OF_WEEK) {
      const candidate = raw.workoutPlan[key];
      if (isObject(candidate)) {
        const exercises = Array.isArray(candidate.exercises)
          ? candidate.exercises
              .map(sanitizeExercise)
              .filter((ex): ex is ExerciseItem => ex !== null)
          : defaults.workoutPlan[key].exercises;
        workoutPlan[key] = {
          day: key as DayOfWeek,
          title:
            typeof candidate.title === "string" && candidate.title.trim()
              ? candidate.title.trim()
              : defaults.workoutPlan[key].title,
          type: VALID_WORKOUT_TYPES.has(candidate.type as WorkoutDayType)
            ? (candidate.type as WorkoutDayType)
            : defaults.workoutPlan[key].type,
          exercises,
        };
      }
    }
  }

  const workoutLogs: Record<string, WorkoutLogEntry> = {};
  if (isObject(raw.workoutLogs)) {
    for (const [dateKey, entry] of Object.entries(raw.workoutLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && isObject(entry)) {
        workoutLogs[dateKey] = {
          date: dateKey,
          completedExerciseIds: Array.isArray(entry.completedExerciseIds)
            ? entry.completedExerciseIds.filter(
                (id): id is string => typeof id === "string"
              )
            : [],
          sessionCompleted: Boolean(entry.sessionCompleted),
        };
      }
    }
  }

  const weightEntries: Record<string, WeightEntry> = {};
  if (isObject(raw.weightEntries)) {
    for (const [dateKey, entry] of Object.entries(raw.weightEntries)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && isObject(entry)) {
        const weightKg = toPositiveNumber(entry.weightKg, 0);
        if (weightKg > 0) {
          weightEntries[dateKey] = {
            date: dateKey,
            weightKg: Number(weightKg.toFixed(1)),
          };
        }
      }
    }
  }

  const waterLogs: Record<string, number> = {};
  if (isObject(raw.waterLogs)) {
    for (const [dateKey, count] of Object.entries(raw.waterLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        const glasses = Math.round(toNonNegativeNumber(count, 0));
        if (glasses > 0) {
          waterLogs[dateKey] = Math.min(30, glasses);
        }
      }
    }
  }

  const theme: ThemeMode = VALID_THEMES.has(raw.theme as ThemeMode)
    ? (raw.theme as ThemeMode)
    : defaults.theme;

  return {
    version: 1,
    profile: sanitizeProfile(raw.profile, defaults.profile),
    dailyLogs,
    workoutPlan,
    workoutLogs,
    weightEntries,
    waterLogs,
    theme,
  };
}

export function loadState(): FitnessAppState {
  if (typeof window === "undefined") {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: FitnessAppState): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(): FitnessAppState {
  const defaults = createDefaultState();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }
  return defaults;
}

export function exportStateToJson(state: FitnessAppState): string {
  const envelope: ExportEnvelope = {
    app: "fitness-tracker",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseAndValidateImportJson(
  rawJson: string
): { ok: true; state: FitnessAppState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "Invalid JSON file. Please check the file format." };
  }

  if (!isObject(parsed)) {
    return { ok: false, error: "Backup file must contain a JSON object." };
  }

  const candidate =
    parsed.app === "fitness-tracker" && isObject(parsed.data)
      ? parsed.data
      : parsed;

  if (!isObject(candidate.profile)) {
    return {
      ok: false,
      error: "Missing valid profile section in imported backup.",
    };
  }

  if (candidate.version !== undefined && candidate.version !== 1) {
    return {
      ok: false,
      error: `Unsupported backup version: ${String(candidate.version)}.`,
    };
  }

  return { ok: true, state: sanitizeState(candidate) };
}
