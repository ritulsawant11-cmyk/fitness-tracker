import { getDayOfWeekKey, getWeekDates, shiftDate } from "@/lib/dates";
import { summarizeDailyMeals } from "@/lib/nutrition";
import type {
  DayOfWeek,
  FitnessAppState,
  WeightEntry,
  WorkoutDayType,
} from "@/types/fitness";

export const DEFAULT_WATER_TARGET = 8;

export interface WeightTrendPoint {
  date: string;
  weightKg: number;
  rollingAvg7d: number;
}

export interface DayTrackerSummary {
  day: DayOfWeek;
  shortLabel: string;
  date: string;
  dayNumber: string;
  calories: number;
  caloriePct: number;
  isOverCalories: boolean;
  mealsCount: number;
  workoutTitle: string;
  workoutType: WorkoutDayType;
  workoutCompleted: boolean;
  completedExercises: number;
  totalExercises: number;
  weightKg: number | null;
  waterGlasses: number;
  waterTarget: number;
  hasActivity: boolean;
}

export interface TrackerStreakStats {
  currentStreak: number;
  activeDaysThisWeek: number;
}

export function hasDailyTrackingActivity(
  state: FitnessAppState,
  dateStr: string
): boolean {
  const meals = state.dailyLogs[dateStr];
  if (meals && meals.length > 0) return true;
  if (state.workoutLogs[dateStr]?.sessionCompleted) return true;
  if ((state.workoutLogs[dateStr]?.completedExerciseIds.length ?? 0) > 0) {
    return true;
  }
  if (state.weightEntries[dateStr]) return true;
  if ((state.waterLogs[dateStr] ?? 0) > 0) return true;
  return false;
}

/**
 * Computes the user's active daily tracking streak ending at referenceDate
 * (or yesterday if referenceDate has no entries yet so morning streaks remain intact).
 */
export function computeTrackerStreaks(
  state: FitnessAppState,
  referenceDate: string
): TrackerStreakStats {
  let cursor = referenceDate;
  if (!hasDailyTrackingActivity(state, cursor)) {
    cursor = shiftDate(referenceDate, -1);
  }

  let currentStreak = 0;
  for (let i = 0; i < 365; i++) {
    if (!hasDailyTrackingActivity(state, cursor)) {
      break;
    }
    currentStreak += 1;
    cursor = shiftDate(cursor, -1);
  }

  const weekSlots = getWeekDates(referenceDate);
  const activeDaysThisWeek = weekSlots.filter((slot) =>
    hasDailyTrackingActivity(state, slot.date)
  ).length;

  return { currentStreak, activeDaysThisWeek };
}

export function computeSevenDayStrip(
  state: FitnessAppState,
  anchorDate: string,
  targetCalories: number
): DayTrackerSummary[] {
  const safeTarget = Math.max(1, targetCalories);
  const slots = getWeekDates(anchorDate);

  return slots.map((slot) => {
    const meals = state.dailyLogs[slot.date] ?? [];
    const totals = summarizeDailyMeals(meals);
    const plan = state.workoutPlan[slot.day];
    const log = state.workoutLogs[slot.date];
    const waterGlasses = state.waterLogs[slot.date] ?? 0;
    const weightKg = state.weightEntries[slot.date]?.weightKg ?? null;

    return {
      day: slot.day,
      shortLabel: slot.short,
      date: slot.date,
      dayNumber: slot.date.slice(8),
      calories: totals.calories,
      caloriePct: Math.min(100, Math.round((totals.calories / safeTarget) * 100)),
      isOverCalories: totals.calories > safeTarget,
      mealsCount: meals.length,
      workoutTitle: plan?.title ?? "Rest Day",
      workoutType: plan?.type ?? "rest",
      workoutCompleted: Boolean(log?.sessionCompleted),
      completedExercises: log?.completedExerciseIds.length ?? 0,
      totalExercises: plan?.exercises.length ?? 0,
      weightKg,
      waterGlasses,
      waterTarget: DEFAULT_WATER_TARGET,
      hasActivity: hasDailyTrackingActivity(state, slot.date),
    };
  });
}

export function getDaySummary(
  state: FitnessAppState,
  dateStr: string,
  targetCalories: number
): DayTrackerSummary {
  const strip = computeSevenDayStrip(state, dateStr, targetCalories);
  const match = strip.find((d) => d.date === dateStr);
  if (match) return match;

  const day = getDayOfWeekKey(dateStr);
  const plan = state.workoutPlan[day];
  const meals = state.dailyLogs[dateStr] ?? [];
  const totals = summarizeDailyMeals(meals);
  const log = state.workoutLogs[dateStr];
  const safeTarget = Math.max(1, targetCalories);

  return {
    day,
    shortLabel: day.slice(0, 3),
    date: dateStr,
    dayNumber: dateStr.slice(8),
    calories: totals.calories,
    caloriePct: Math.min(100, Math.round((totals.calories / safeTarget) * 100)),
    isOverCalories: totals.calories > safeTarget,
    mealsCount: meals.length,
    workoutTitle: plan?.title ?? "Rest Day",
    workoutType: plan?.type ?? "rest",
    workoutCompleted: Boolean(log?.sessionCompleted),
    completedExercises: log?.completedExerciseIds.length ?? 0,
    totalExercises: plan?.exercises.length ?? 0,
    weightKg: state.weightEntries[dateStr]?.weightKg ?? null,
    waterGlasses: state.waterLogs[dateStr] ?? 0,
    waterTarget: DEFAULT_WATER_TARGET,
    hasActivity: hasDailyTrackingActivity(state, dateStr),
  };
}

/**
 * Computes a trailing 7-day calendar rolling average for each recorded weight entry.
 * For entry at date D, averages all logged entries within [D - 6 days, D] inclusive.
 */
export function computeSevenDayRollingAverage(
  entries: WeightEntry[]
): WeightTrendPoint[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  return sorted.map((current, index) => {
    const windowStart = shiftDate(current.date, -6);
    let sum = 0;
    let count = 0;

    for (let i = index; i >= 0; i--) {
      const candidate = sorted[i];
      if (candidate.date < windowStart) {
        break;
      }
      sum += candidate.weightKg;
      count += 1;
    }

    return {
      date: current.date,
      weightKg: current.weightKg,
      rollingAvg7d: Number((sum / Math.max(1, count)).toFixed(2)),
    };
  });
}

export interface WeeklyReviewSummary {
  daysLogged: number;
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  workoutsCompletedThisWeek: number;
  plannedActiveSessionsThisWeek: number;
  latestWeightKg: number | null;
  latestRollingAvgKg: number | null;
  rollingWeightDeltaKg: number | null;
}

export function computeWeeklyReview(
  state: FitnessAppState,
  referenceDate: string
): WeeklyReviewSummary {
  let daysLogged = 0;
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  for (let offset = 0; offset < 7; offset++) {
    const dateKey = shiftDate(referenceDate, -offset);
    const meals = state.dailyLogs[dateKey] ?? [];
    if (meals.length > 0) {
      daysLogged += 1;
      const totals = summarizeDailyMeals(meals);
      totalCalories += totals.calories;
      totalProtein += totals.protein;
      totalCarbs += totals.carbs;
      totalFat += totals.fat;
    }
  }

  const weekSlots = getWeekDates(referenceDate);
  let workoutsCompletedThisWeek = 0;
  let plannedActiveSessionsThisWeek = 0;

  for (const slot of weekSlots) {
    const plan = state.workoutPlan[slot.day];
    if (plan && plan.type !== "rest") {
      plannedActiveSessionsThisWeek += 1;
    }
    const log = state.workoutLogs[slot.date];
    if (log?.sessionCompleted) {
      workoutsCompletedThisWeek += 1;
    }
  }

  const trend = computeSevenDayRollingAverage(
    Object.values(state.weightEntries)
  );
  const latest = trend.length > 0 ? trend[trend.length - 1] : null;

  let rollingWeightDeltaKg: number | null = null;
  if (latest) {
    const priorCutoff = shiftDate(latest.date, -7);
    const priorCandidates = trend.filter((p) => p.date <= priorCutoff);
    const prior =
      priorCandidates.length > 0
        ? priorCandidates[priorCandidates.length - 1]
        : trend.length > 1
        ? trend[0]
        : null;
    if (prior && prior.date !== latest.date) {
      rollingWeightDeltaKg = Number(
        (latest.rollingAvg7d - prior.rollingAvg7d).toFixed(2)
      );
    }
  }

  return {
    daysLogged,
    avgCalories: daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0,
    avgProtein: daysLogged > 0 ? Math.round(totalProtein / daysLogged) : 0,
    avgCarbs: daysLogged > 0 ? Math.round(totalCarbs / daysLogged) : 0,
    avgFat: daysLogged > 0 ? Math.round(totalFat / daysLogged) : 0,
    workoutsCompletedThisWeek,
    plannedActiveSessionsThisWeek,
    latestWeightKg: latest ? latest.weightKg : null,
    latestRollingAvgKg: latest ? latest.rollingAvg7d : null,
    rollingWeightDeltaKg,
  };
}
