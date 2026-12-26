"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { ProfileView } from "@/components/profile/ProfileView";
import { ProgressView } from "@/components/progress/ProgressView";
import { WorkoutPlannerView } from "@/components/workouts/WorkoutPlannerView";
import { useFitnessStore } from "@/hooks/useFitnessStore";
import { getDayOfWeekKey, getTodayDateString } from "@/lib/dates";
import { calculateNutritionPlan } from "@/lib/nutrition";
import {
  computeSevenDayRollingAverage,
  computeSevenDayStrip,
  computeTrackerStreaks,
  getDaySummary,
} from "@/lib/progress";
import type { ActiveTab } from "@/types/fitness";

export default function HomePage() {
  const store = useFitnessStore();
  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [selectedDate, setSelectedDate] = useState<string>("");

  useEffect(() => {
    setSelectedDate(getTodayDateString());
  }, []);

  const plan = useMemo(
    () => calculateNutritionPlan(store.state.profile),
    [store.state.profile]
  );

  const effectiveDate = selectedDate || "2026-01-01";
  const mealsForDate = store.state.dailyLogs[effectiveDate] ?? [];

  const weekDays = useMemo(
    () =>
      computeSevenDayStrip(store.state, effectiveDate, plan.targetCalories),
    [store.state, effectiveDate, plan.targetCalories]
  );

  const daySummary = useMemo(
    () => getDaySummary(store.state, effectiveDate, plan.targetCalories),
    [store.state, effectiveDate, plan.targetCalories]
  );

  const streaks = useMemo(() => {
    const todayRef = selectedDate ? getTodayDateString() : effectiveDate;
    return computeTrackerStreaks(store.state, todayRef);
  }, [store.state, selectedDate, effectiveDate]);

  const latestRollingAvgKg = useMemo(() => {
    const trend = computeSevenDayRollingAverage(
      Object.values(store.state.weightEntries)
    );
    return trend.length > 0 ? trend[trend.length - 1].rollingAvg7d : null;
  }, [store.state.weightEntries]);

  const selectedDayExerciseIds = useMemo(() => {
    const dayKey = getDayOfWeekKey(effectiveDate);
    return store.state.workoutPlan[dayKey]?.exercises.map((ex) => ex.id) ?? [];
  }, [store.state.workoutPlan, effectiveDate]);

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      theme={store.state.theme}
      onToggleTheme={store.toggleTheme}
    >
      {!store.hydrated || !selectedDate ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-32 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
          <div className="h-64 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        </div>
      ) : (
        <>
          {activeTab === "today" && (
            <DashboardView
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              weekDays={weekDays}
              daySummary={daySummary}
              streaks={streaks}
              defaultWeightKg={store.state.profile.weightKg}
              latestRollingAvgKg={latestRollingAvgKg}
              plan={plan}
              goal={store.state.profile.goal}
              meals={mealsForDate}
              onAddMeal={store.addMeal}
              onUpdateMeal={store.updateMeal}
              onDeleteMeal={store.deleteMeal}
              onToggleWorkoutSession={() =>
                store.toggleSessionComplete(
                  selectedDate,
                  selectedDayExerciseIds
                )
              }
              onOpenWorkouts={() => setActiveTab("workouts")}
              onAdjustWater={(delta) => store.adjustWater(selectedDate, delta)}
              onSaveWeight={(weightKg) =>
                store.upsertWeightEntry(selectedDate, weightKg)
              }
            />
          )}

          {activeTab === "workouts" && (
            <WorkoutPlannerView
              workoutPlan={store.state.workoutPlan}
              workoutLogs={store.state.workoutLogs}
              onUpdateWorkoutDay={store.updateWorkoutDay}
              onResetWorkoutPlan={store.resetWorkoutPlan}
              onToggleExercise={store.toggleExerciseComplete}
              onToggleSessionComplete={store.toggleSessionComplete}
            />
          )}

          {activeTab === "progress" && (
            <ProgressView
              state={store.state}
              plan={plan}
              onUpsertWeight={store.upsertWeightEntry}
              onDeleteWeight={store.deleteWeightEntry}
              onExportJson={store.exportJson}
              onImportJson={store.importJson}
              onResetAllData={store.resetAllData}
            />
          )}

          {activeTab === "profile" && (
            <ProfileView
              profile={store.state.profile}
              onSaveProfile={store.updateProfile}
            />
          )}
        </>
      )}
    </AppShell>
  );
}
