"use client";

import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  getDayOfWeekKey,
  getTodayDateString,
  getWeekDates,
  shiftDate,
} from "@/lib/dates";
import { generateId } from "@/lib/storage";
import type {
  DayOfWeek,
  ExerciseItem,
  WorkoutDayPlan,
  WorkoutDayType,
  WorkoutLogEntry,
} from "@/types/fitness";

interface WorkoutPlannerViewProps {
  workoutPlan: Record<DayOfWeek, WorkoutDayPlan>;
  workoutLogs: Record<string, WorkoutLogEntry>;
  onUpdateWorkoutDay: (day: DayOfWeek, plan: WorkoutDayPlan) => void;
  onResetWorkoutPlan: () => void;
  onToggleExercise: (
    date: string,
    exerciseId: string,
    allExerciseIds: string[]
  ) => void;
  onToggleSessionComplete: (date: string, allExerciseIds: string[]) => void;
}

const DAY_TYPE_STYLES: Record<
  WorkoutDayType,
  { label: string; badgeClass: string }
> = {
  training: {
    label: "Training",
    badgeClass:
      "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  recovery: {
    label: "Recovery / Yoga",
    badgeClass:
      "bg-sky-100 text-sky-900 dark:bg-sky-950/70 dark:text-sky-300",
  },
  rest: {
    label: "Rest",
    badgeClass:
      "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export function WorkoutPlannerView({
  workoutPlan,
  workoutLogs,
  onUpdateWorkoutDay,
  onResetWorkoutPlan,
  onToggleExercise,
  onToggleSessionComplete,
}: WorkoutPlannerViewProps) {
  const today = getTodayDateString();
  const [anchorDate, setAnchorDate] = useState(today);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(() =>
    getDayOfWeekKey(today)
  );

  // Day header edit state
  const [editingDayMeta, setEditingDayMeta] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftType, setDraftType] = useState<WorkoutDayType>("training");

  // Add / Edit exercise form state
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(
    null
  );
  const [exName, setExName] = useState("");
  const [exSets, setExSets] = useState("3");
  const [exReps, setExReps] = useState("10");
  const [exWeight, setExWeight] = useState("");
  const [exDuration, setExDuration] = useState("");
  const [exError, setExError] = useState<string | null>(null);

  const weekSlots = getWeekDates(anchorDate);
  const activeSlot =
    weekSlots.find((s) => s.day === selectedDay) ?? weekSlots[0];
  const activePlan = workoutPlan[activeSlot.day];
  const activeLog = workoutLogs[activeSlot.date] ?? {
    date: activeSlot.date,
    completedExerciseIds: [],
    sessionCompleted: false,
  };

  const allExerciseIds = activePlan.exercises.map((e) => e.id);
  const completedCountThisWeek = weekSlots.filter(
    (slot) => workoutLogs[slot.date]?.sessionCompleted
  ).length;
  const plannedNonRestCount = weekSlots.filter(
    (slot) => workoutPlan[slot.day].type !== "rest"
  ).length;

  const startEditDayMeta = () => {
    setDraftTitle(activePlan.title);
    setDraftType(activePlan.type);
    setEditingDayMeta(true);
  };

  const saveDayMeta = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateWorkoutDay(activeSlot.day, {
      ...activePlan,
      title: draftTitle.trim() || activePlan.title,
      type: draftType,
    });
    setEditingDayMeta(false);
  };

  const resetExerciseForm = () => {
    setEditingExerciseId(null);
    setExName("");
    setExSets("3");
    setExReps("10");
    setExWeight("");
    setExDuration("");
    setExError(null);
  };

  const startEditExercise = (exercise: ExerciseItem) => {
    setEditingExerciseId(exercise.id);
    setExName(exercise.name);
    setExSets(String(exercise.sets));
    setExReps(exercise.reps !== undefined ? String(exercise.reps) : "");
    setExWeight(
      exercise.weightKg !== undefined ? String(exercise.weightKg) : ""
    );
    setExDuration(exercise.duration ?? "");
    setExError(null);
  };

  const handleExerciseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = exName.trim();
    const setsNum = Math.round(Number(exSets));
    if (!trimmed) {
      setExError("Enter an exercise name.");
      return;
    }
    if (!Number.isFinite(setsNum) || setsNum < 1) {
      setExError("Sets must be at least 1.");
      return;
    }

    const nextItem: ExerciseItem = {
      id: editingExerciseId ?? generateId("ex"),
      name: trimmed,
      sets: setsNum,
    };

    if (exReps.trim() !== "") {
      const r = Math.round(Number(exReps));
      if (Number.isFinite(r) && r > 0) nextItem.reps = r;
    }
    if (exWeight.trim() !== "") {
      const w = Number(exWeight);
      if (Number.isFinite(w) && w >= 0) nextItem.weightKg = Number(w.toFixed(1));
    }
    if (exDuration.trim() !== "") {
      nextItem.duration = exDuration.trim();
    }

    const nextExercises = editingExerciseId
      ? activePlan.exercises.map((item) =>
          item.id === editingExerciseId ? nextItem : item
        )
      : [...activePlan.exercises, nextItem];

    onUpdateWorkoutDay(activeSlot.day, {
      ...activePlan,
      exercises: nextExercises,
    });
    resetExerciseForm();
  };

  const handleDeleteExercise = (exerciseId: string) => {
    onUpdateWorkoutDay(activeSlot.day, {
      ...activePlan,
      exercises: activePlan.exercises.filter((ex) => ex.id !== exerciseId),
    });
    if (editingExerciseId === exerciseId) {
      resetExerciseForm();
    }
  };

  return (
    <div className="space-y-5">
      {/* Week Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Weekly Workout Planner · {completedCountThisWeek} /{" "}
            {plannedNonRestCount} sessions done
          </p>
          <h1 className="mt-0.5 text-lg font-bold tracking-tight sm:text-xl">
            {weekSlots[0].shortDate} – {weekSlots[6].shortDate}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAnchorDate(shiftDate(anchorDate, -7))}
            aria-label="Previous week"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setAnchorDate(today);
              setSelectedDay(getDayOfWeekKey(today));
            }}
            className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => setAnchorDate(shiftDate(anchorDate, 7))}
            aria-label="Next week"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onResetWorkoutPlan}
            title="Restore default 3-day full-body + yoga/recovery split"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Split</span>
          </button>
        </div>
      </div>

      {/* 7-Day Schedule Selector */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {weekSlots.map((slot) => {
          const plan = workoutPlan[slot.day];
          const log = workoutLogs[slot.date];
          const isSelected = slot.day === activeSlot.day;
          const isTodaySlot = slot.date === today;
          const isDone = Boolean(log?.sessionCompleted);

          return (
            <button
              key={slot.day}
              type="button"
              onClick={() => {
                setSelectedDay(slot.day);
                setEditingDayMeta(false);
                resetExerciseForm();
              }}
              className={`flex flex-col items-center justify-between rounded-xl border px-1 py-2.5 text-center transition-colors sm:px-2 sm:py-3 ${
                isSelected
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600"
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-wide">
                {slot.short}
              </span>
              <span
                className={`mt-1 text-[10px] tabular-nums ${
                  isSelected
                    ? "text-zinc-300 dark:text-zinc-600"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                {slot.date.slice(8)}
              </span>

              <div className="mt-1.5 flex items-center justify-center">
                {isDone ? (
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full ${
                      isSelected
                        ? "bg-emerald-400 text-zinc-950 dark:bg-emerald-600 dark:text-white"
                        : "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                ) : (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      plan.type === "training"
                        ? "bg-emerald-500"
                        : plan.type === "recovery"
                        ? "bg-sky-500"
                        : "bg-zinc-400"
                    } ${isTodaySlot ? "ring-2 ring-amber-500 ring-offset-1" : ""}`}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Day Detail Card */}
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        {editingDayMeta ? (
          <form onSubmit={saveDayMeta} className="space-y-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Session Title ({activeSlot.label})
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Day Category
                </label>
                <select
                  value={draftType}
                  onChange={(e) => setDraftType(e.target.value as WorkoutDayType)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  <option value="training">Training</option>
                  <option value="recovery">Recovery / Yoga</option>
                  <option value="rest">Rest</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950"
              >
                Save Day
              </button>
              <button
                type="button"
                onClick={() => setEditingDayMeta(false)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {activeSlot.label} · {activeSlot.shortDate}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    DAY_TYPE_STYLES[activePlan.type].badgeClass
                  }`}
                >
                  {DAY_TYPE_STYLES[activePlan.type].label}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <h2 className="truncate text-base font-bold tracking-tight sm:text-lg">
                  {activePlan.title}
                </h2>
                <button
                  type="button"
                  onClick={startEditDayMeta}
                  aria-label="Edit session title and category"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onToggleSessionComplete(activeSlot.date, allExerciseIds)
              }
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeLog.sessionCompleted
                  ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  : "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {activeLog.sessionCompleted
                  ? "Session Completed"
                  : "Mark Session Complete"}
              </span>
            </button>
          </div>
        )}

        {/* Exercises List */}
        <div className="mt-4">
          {activePlan.exercises.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 p-5 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              No exercises scheduled for {activeSlot.label}. Add an exercise
              below.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {activePlan.exercises.map((exercise) => {
                const isChecked = activeLog.completedExerciseIds.includes(
                  exercise.id
                );
                const detailParts: string[] = [
                  `${exercise.sets} ${exercise.sets === 1 ? "set" : "sets"}`,
                ];
                if (exercise.reps !== undefined) {
                  detailParts.push(`${exercise.reps} reps`);
                }
                if (exercise.weightKg !== undefined) {
                  detailParts.push(`${exercise.weightKg} kg`);
                }
                if (exercise.duration) {
                  detailParts.push(exercise.duration);
                }

                return (
                  <li
                    key={exercise.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onToggleExercise(
                          activeSlot.date,
                          exercise.id,
                          allExerciseIds
                        )
                      }
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-zinc-400 dark:text-zinc-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-semibold ${
                            isChecked
                              ? "line-through text-zinc-400 dark:text-zinc-500"
                              : ""
                          }`}
                        >
                          {exercise.name}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                          {detailParts.join(" · ")}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditExercise(exercise)}
                        aria-label={`Edit ${exercise.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExercise(exercise.id)}
                        aria-label={`Delete ${exercise.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Add / Edit Exercise Form */}
      <form
        onSubmit={handleExerciseSubmit}
        className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            {editingExerciseId
              ? `Edit Exercise (${activeSlot.label})`
              : `Add Exercise to ${activeSlot.label}`}
          </h3>
          {editingExerciseId && (
            <button
              type="button"
              onClick={resetExerciseForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel edit</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label
              htmlFor="ex-name"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Exercise
            </label>
            <input
              id="ex-name"
              type="text"
              placeholder="e.g., Pull-Ups or Yoga Flow"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-4">
            <div>
              <label
                htmlFor="ex-sets"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Sets
              </label>
              <input
                id="ex-sets"
                type="number"
                min="1"
                value={exSets}
                onChange={(e) => setExSets(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div>
              <label
                htmlFor="ex-reps"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Reps
              </label>
              <input
                id="ex-reps"
                type="number"
                min="1"
                placeholder="opt."
                value={exReps}
                onChange={(e) => setExReps(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:col-span-4">
            <div>
              <label
                htmlFor="ex-weight"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Weight (kg)
              </label>
              <input
                id="ex-weight"
                type="number"
                step="0.5"
                min="0"
                placeholder="opt."
                value={exWeight}
                onChange={(e) => setExWeight(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div>
              <label
                htmlFor="ex-duration"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                Duration
              </label>
              <input
                id="ex-duration"
                type="text"
                placeholder="e.g. 45s"
                value={exDuration}
                onChange={(e) => setExDuration(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>
        </div>

        {exError && (
          <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            {exError}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-4 w-4" />
            <span>{editingExerciseId ? "Update Exercise" : "Add Exercise"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
