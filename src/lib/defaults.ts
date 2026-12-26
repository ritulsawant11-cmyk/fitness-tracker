import type {
  DayOfWeek,
  FitnessAppState,
  UserProfile,
  WorkoutDayPlan,
} from "@/types/fitness";

export const DEFAULT_PROFILE: UserProfile = {
  age: 29,
  sex: "male",
  heightCm: 178,
  weightKg: 78,
  activityLevel: "moderately_active",
  goal: "fat_loss",
};

export const DEFAULT_WORKOUT_PLAN: Record<DayOfWeek, WorkoutDayPlan> = {
  mon: {
    day: "mon",
    title: "Full Body A — Calisthenics Push & Pull",
    type: "training",
    exercises: [
      { id: "mon-pushups", name: "Push-Ups", sets: 4, reps: 12 },
      { id: "mon-rows", name: "Inverted Rows / Pull-Ups", sets: 4, reps: 8 },
      { id: "mon-squats", name: "Goblet / Bodyweight Squats", sets: 4, reps: 15, weightKg: 16 },
      { id: "mon-plank", name: "Forearm Plank", sets: 3, duration: "45s" },
    ],
  },
  tue: {
    day: "tue",
    title: "Active Recovery & Vinyasa Yoga",
    type: "recovery",
    exercises: [
      { id: "tue-yoga", name: "Vinyasa Mobility Flow", sets: 1, duration: "25 min" },
      { id: "tue-walk", name: "Brisk Outdoor Walk", sets: 1, duration: "30 min" },
    ],
  },
  wed: {
    day: "wed",
    title: "Full Body B — Overhead & Single-Leg",
    type: "training",
    exercises: [
      { id: "wed-pike", name: "Pike Push-Ups", sets: 3, reps: 10 },
      { id: "wed-lunges", name: "Reverse Lunges (per leg)", sets: 3, reps: 12, weightKg: 12 },
      { id: "wed-dips", name: "Parallel Bar / Chair Dips", sets: 3, reps: 10 },
      { id: "wed-hollow", name: "Hollow Body Hold", sets: 3, duration: "35s" },
    ],
  },
  thu: {
    day: "thu",
    title: "Mobility & Core Recovery",
    type: "recovery",
    exercises: [
      { id: "thu-hips", name: "Hip & Thoracic Opener Routine", sets: 1, duration: "15 min" },
      { id: "thu-stretch", name: "Hamstring & Shoulder Stretch", sets: 1, duration: "15 min" },
    ],
  },
  fri: {
    day: "fri",
    title: "Full Body C — Posterior Chain & Pull",
    type: "training",
    exercises: [
      { id: "fri-chinups", name: "Chin-Ups / Banded Pull-Ups", sets: 4, reps: 8 },
      { id: "fri-split-squat", name: "Bulgarian Split Squats", sets: 3, reps: 10, weightKg: 12 },
      { id: "fri-diamond", name: "Diamond Push-Ups", sets: 3, reps: 10 },
      { id: "fri-bridges", name: "Single-Leg Glute Bridges", sets: 3, reps: 12 },
    ],
  },
  sat: {
    day: "sat",
    title: "Restorative Yoga & Zone 2",
    type: "recovery",
    exercises: [
      { id: "sat-yoga", name: "Restorative Yoga Flow", sets: 1, duration: "30 min" },
      { id: "sat-cardio", name: "Easy Zone 2 Jog / Cycling", sets: 1, duration: "35 min" },
    ],
  },
  sun: {
    day: "sun",
    title: "Full Rest Day",
    type: "rest",
    exercises: [
      { id: "sun-walk", name: "Optional Leisurely Walk", sets: 1, duration: "20 min" },
    ],
  },
};

export function createDefaultState(): FitnessAppState {
  return {
    version: 1,
    profile: { ...DEFAULT_PROFILE },
    dailyLogs: {},
    workoutPlan: Object.fromEntries(
      Object.entries(DEFAULT_WORKOUT_PLAN).map(([day, plan]) => [
        day,
        {
          ...plan,
          exercises: plan.exercises.map((ex) => ({ ...ex })),
        },
      ])
    ) as Record<DayOfWeek, WorkoutDayPlan>,
    workoutLogs: {},
    weightEntries: {},
    waterLogs: {},
    theme: "light",
  };
}
