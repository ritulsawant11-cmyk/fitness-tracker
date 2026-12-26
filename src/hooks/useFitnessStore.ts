"use client";

import { useCallback, useEffect, useState } from "react";
import { createDefaultState, DEFAULT_WORKOUT_PLAN } from "@/lib/defaults";
import {
  clearState,
  exportStateToJson,
  generateId,
  loadState,
  parseAndValidateImportJson,
  saveState,
} from "@/lib/storage";
import type {
  DayOfWeek,
  FitnessAppState,
  MealEntry,
  UserProfile,
  WorkoutDayPlan,
} from "@/types/fitness";

export function useFitnessStore() {
  const [state, setState] = useState<FitnessAppState>(() => createDefaultState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme, hydrated]);

  const updateProfile = useCallback((profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const addMeal = useCallback(
    (date: string, mealInput: Omit<MealEntry, "id" | "createdAt">) => {
      const entry: MealEntry = {
        ...mealInput,
        id: generateId("meal"),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const existing = prev.dailyLogs[date] ?? [];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [date]: [entry, ...existing],
          },
        };
      });
    },
    []
  );

  const updateMeal = useCallback((date: string, updated: MealEntry) => {
    setState((prev) => {
      const existing = prev.dailyLogs[date] ?? [];
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: existing.map((m) => (m.id === updated.id ? updated : m)),
        },
      };
    });
  }, []);

  const deleteMeal = useCallback((date: string, mealId: string) => {
    setState((prev) => {
      const existing = prev.dailyLogs[date] ?? [];
      const filtered = existing.filter((m) => m.id !== mealId);
      const nextDailyLogs = { ...prev.dailyLogs };
      if (filtered.length === 0) {
        delete nextDailyLogs[date];
      } else {
        nextDailyLogs[date] = filtered;
      }
      return {
        ...prev,
        dailyLogs: nextDailyLogs,
      };
    });
  }, []);

  const updateWorkoutDay = useCallback((day: DayOfWeek, plan: WorkoutDayPlan) => {
    setState((prev) => ({
      ...prev,
      workoutPlan: {
        ...prev.workoutPlan,
        [day]: plan,
      },
    }));
  }, []);

  const resetWorkoutPlan = useCallback(() => {
    const cloned = Object.fromEntries(
      Object.entries(DEFAULT_WORKOUT_PLAN).map(([day, plan]) => [
        day,
        {
          ...plan,
          exercises: plan.exercises.map((ex) => ({ ...ex })),
        },
      ])
    ) as Record<DayOfWeek, WorkoutDayPlan>;
    setState((prev) => ({
      ...prev,
      workoutPlan: cloned,
    }));
  }, []);

  const toggleExerciseComplete = useCallback(
    (date: string, exerciseId: string, allExerciseIds: string[]) => {
      setState((prev) => {
        const current = prev.workoutLogs[date] ?? {
          date,
          completedExerciseIds: [],
          sessionCompleted: false,
        };
        const exists = current.completedExerciseIds.includes(exerciseId);
        const nextIds = exists
          ? current.completedExerciseIds.filter((id) => id !== exerciseId)
          : [...current.completedExerciseIds, exerciseId];
        const allDone =
          allExerciseIds.length > 0 &&
          allExerciseIds.every((id) => nextIds.includes(id));

        return {
          ...prev,
          workoutLogs: {
            ...prev.workoutLogs,
            [date]: {
              date,
              completedExerciseIds: nextIds,
              sessionCompleted: allDone
                ? true
                : exists
                ? false
                : current.sessionCompleted,
            },
          },
        };
      });
    },
    []
  );

  const toggleSessionComplete = useCallback(
    (date: string, allExerciseIds: string[]) => {
      setState((prev) => {
        const current = prev.workoutLogs[date] ?? {
          date,
          completedExerciseIds: [],
          sessionCompleted: false,
        };
        const nextComplete = !current.sessionCompleted;
        return {
          ...prev,
          workoutLogs: {
            ...prev.workoutLogs,
            [date]: {
              date,
              completedExerciseIds: nextComplete ? [...allExerciseIds] : [],
              sessionCompleted: nextComplete,
            },
          },
        };
      });
    },
    []
  );

  const upsertWeightEntry = useCallback((date: string, weightKg: number) => {
    const cleanWeight = Number(weightKg.toFixed(1));
    if (!Number.isFinite(cleanWeight) || cleanWeight <= 0) return;

    setState((prev) => ({
      ...prev,
      weightEntries: {
        ...prev.weightEntries,
        [date]: { date, weightKg: cleanWeight },
      },
    }));
  }, []);

  const deleteWeightEntry = useCallback((date: string) => {
    setState((prev) => {
      const nextEntries = { ...prev.weightEntries };
      delete nextEntries[date];
      return {
        ...prev,
        weightEntries: nextEntries,
      };
    });
  }, []);

  const adjustWater = useCallback((date: string, delta: number) => {
    setState((prev) => {
      const current = prev.waterLogs[date] ?? 0;
      const nextCount = Math.max(0, Math.min(30, current + delta));
      const nextWaterLogs = { ...prev.waterLogs };
      if (nextCount === 0) {
        delete nextWaterLogs[date];
      } else {
        nextWaterLogs[date] = nextCount;
      }
      return {
        ...prev,
        waterLogs: nextWaterLogs,
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  const exportJson = useCallback(() => {
    return exportStateToJson(state);
  }, [state]);

  const importJson = useCallback((rawJson: string) => {
    const result = parseAndValidateImportJson(rawJson);
    if (!result.ok) {
      return result;
    }
    setState(result.state);
    return { ok: true as const };
  }, []);

  const resetAllData = useCallback(() => {
    const defaults = clearState();
    setState(defaults);
  }, []);

  return {
    state,
    hydrated,
    updateProfile,
    addMeal,
    updateMeal,
    deleteMeal,
    updateWorkoutDay,
    resetWorkoutPlan,
    toggleExerciseComplete,
    toggleSessionComplete,
    upsertWeightEntry,
    deleteWeightEntry,
    adjustWater,
    toggleTheme,
    exportJson,
    importJson,
    resetAllData,
  };
}
