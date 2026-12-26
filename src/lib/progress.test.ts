import { describe, expect, it } from "vitest";
import { createDefaultState } from "./defaults";
import {
  computeSevenDayRollingAverage,
  computeSevenDayStrip,
  computeTrackerStreaks,
} from "./progress";
import { exportStateToJson, parseAndValidateImportJson } from "./storage";

describe("7-day rolling weight average", () => {
  it("smooths daily fluctuations across a trailing 7-day calendar window", () => {
    const points = computeSevenDayRollingAverage([
      { date: "2026-12-01", weightKg: 80.0 },
      { date: "2026-12-02", weightKg: 79.4 },
      { date: "2026-12-03", weightKg: 79.8 },
      { date: "2026-12-07", weightKg: 78.8 },
      { date: "2026-12-08", weightKg: 78.5 },
    ]);

    expect(points).toHaveLength(5);
    // Dec 01: [80.0] -> 80
    expect(points[0].rollingAvg7d).toBe(80);
    // Dec 07 (window Dec 01..Dec 07): avg(80.0, 79.4, 79.8, 78.8) = 79.5
    expect(points[3].rollingAvg7d).toBe(79.5);
    // Dec 08 (window Dec 02..Dec 08): avg(79.4, 79.8, 78.8, 78.5) = 79.125 -> 79.13
    expect(points[4].rollingAvg7d).toBe(79.13);
  });
});

describe("Tracker streaks and 7-day activity strip", () => {
  it("calculates active daily streaks across meals, water, workouts, and weight", () => {
    const state = createDefaultState();
    state.waterLogs["2026-12-24"] = 6;
    state.weightEntries["2026-12-25"] = { date: "2026-12-25", weightKg: 77.8 };
    state.workoutLogs["2026-12-26"] = {
      date: "2026-12-26",
      completedExerciseIds: ["sat-yoga"],
      sessionCompleted: true,
    };

    expect(computeTrackerStreaks(state, "2026-12-26")).toEqual({
      currentStreak: 3,
      activeDaysThisWeek: 3,
    });
  });

  it("preserves streak through yesterday when today has no activity yet", () => {
    const state = createDefaultState();
    state.waterLogs["2026-12-24"] = 4;
    state.waterLogs["2026-12-25"] = 8;

    expect(computeTrackerStreaks(state, "2026-12-26").currentStreak).toBe(2);
  });

  it("computes 7-day strip calorie percentages and workout completion", () => {
    const state = createDefaultState();
    state.dailyLogs["2026-12-26"] = [
      {
        id: "m1",
        name: "Lunch",
        mealType: "lunch",
        calories: 1000,
        protein: 60,
        carbs: 100,
        fat: 30,
        createdAt: "2026-12-26T12:00:00Z",
      },
    ];
    state.workoutLogs["2026-12-26"] = {
      date: "2026-12-26",
      completedExerciseIds: ["sat-yoga", "sat-cardio"],
      sessionCompleted: true,
    };

    const strip = computeSevenDayStrip(state, "2026-12-26", 2000);
    expect(strip).toHaveLength(7);
    const sat = strip.find((d) => d.date === "2026-12-26");
    expect(sat?.caloriePct).toBe(50);
    expect(sat?.workoutCompleted).toBe(true);
    expect(sat?.hasActivity).toBe(true);
  });
});

describe("JSON export and import validation", () => {
  it("round-trips application state including water logs cleanly", () => {
    const state = createDefaultState();
    state.profile.weightKg = 74.5;
    state.weightEntries["2026-12-20"] = { date: "2026-12-20", weightKg: 74.5 };
    state.waterLogs["2026-12-20"] = 7;

    const json = exportStateToJson(state);
    const result = parseAndValidateImportJson(json);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.profile.weightKg).toBe(74.5);
      expect(result.state.weightEntries["2026-12-20"]?.weightKg).toBe(74.5);
      expect(result.state.waterLogs["2026-12-20"]).toBe(7);
    }
  });

  it("rejects malformed or invalid backup JSON", () => {
    expect(parseAndValidateImportJson("{not valid json").ok).toBe(false);
    expect(parseAndValidateImportJson('{"hello":"world"}').ok).toBe(false);
  });
});
