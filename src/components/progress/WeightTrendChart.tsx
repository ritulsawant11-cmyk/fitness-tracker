"use client";

import { formatShortAxisDate } from "@/lib/dates";
import type { WeightTrendPoint } from "@/lib/progress";

interface WeightTrendChartProps {
  points: WeightTrendPoint[];
}

export function WeightTrendChart({ points }: WeightTrendChartProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-52 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 p-6 text-center dark:border-zinc-800">
        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          No weight check-ins yet
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Log your daily weight above to track your 7-day rolling trend.
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 240;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = points.flatMap((p) => [p.weightKg, p.rollingAvg7d]);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const span = Math.max(1, rawMax - rawMin);
  const yMin = rawMin - span * 0.2;
  const yMax = rawMax + span * 0.2;

  const xForIndex = (idx: number) => {
    if (points.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (points.length - 1)) * plotW;
  };

  const yForValue = (val: number) => {
    const ratio = (val - yMin) / Math.max(0.01, yMax - yMin);
    return padTop + plotH - ratio * plotH;
  };

  const dailyPath = points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${xForIndex(i).toFixed(1)} ${yForValue(
          p.weightKg
        ).toFixed(1)}`
    )
    .join(" ");

  const rollingPath = points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"} ${xForIndex(i).toFixed(1)} ${yForValue(
          p.rollingAvg7d
        ).toFixed(1)}`
    )
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));

  const maxXLabels = 5;
  const xStep = Math.max(1, Math.ceil((points.length - 1) / (maxXLabels - 1)));
  const xLabelIndices = new Set<number>([0, points.length - 1]);
  for (let i = 0; i < points.length; i += xStep) {
    xLabelIndices.add(i);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
          <span>Daily Check-In</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            7-Day Rolling Average
          </span>
        </span>
      </div>

      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Daily weight and 7-day rolling average chart"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick, idx) => {
            const y = yForValue(tick);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-zinc-500 text-[11px] tabular-nums dark:fill-zinc-400"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Daily weight subtle connecting line */}
          {points.length > 1 && (
            <path
              d={dailyPath}
              fill="none"
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          )}

          {/* 7-day rolling average prominent line */}
          {points.length > 1 && (
            <path
              d={rollingPath}
              fill="none"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Daily points */}
          {points.map((p, idx) => (
            <circle
              key={`daily-${p.date}`}
              cx={xForIndex(idx)}
              cy={yForValue(p.weightKg)}
              r={3.5}
              className="fill-zinc-400 dark:fill-zinc-500"
            >
              <title>{`${p.date}: ${p.weightKg.toFixed(1)} kg (7d avg: ${p.rollingAvg7d.toFixed(2)} kg)`}</title>
            </circle>
          ))}

          {/* Rolling average points */}
          {points.map((p, idx) => (
            <circle
              key={`avg-${p.date}`}
              cx={xForIndex(idx)}
              cy={yForValue(p.rollingAvg7d)}
              r={points.length <= 14 ? 4 : 2.5}
              className="fill-emerald-600 stroke-white dark:fill-emerald-400 dark:stroke-zinc-900"
              strokeWidth={1.5}
            >
              <title>{`${p.date} — 7-day avg: ${p.rollingAvg7d.toFixed(2)} kg`}</title>
            </circle>
          ))}

          {/* X-axis labels */}
          {points.map((p, idx) =>
            xLabelIndices.has(idx) ? (
              <text
                key={`x-${p.date}`}
                x={xForIndex(idx)}
                y={height - 10}
                textAnchor="middle"
                className="fill-zinc-500 text-[11px] dark:fill-zinc-400"
              >
                {formatShortAxisDate(p.date)}
              </text>
            ) : null
          )}
        </svg>
      </div>
    </div>
  );
}
