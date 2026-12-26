"use client";

import type { MacroTargets } from "@/types/fitness";

interface MacroBarsProps {
  consumed: MacroTargets;
  targets: MacroTargets;
}

const MACRO_CONFIG: {
  key: keyof MacroTargets;
  label: string;
  barClass: string;
  dotClass: string;
}[] = [
  {
    key: "protein",
    label: "Protein",
    barClass: "bg-sky-600 dark:bg-sky-400",
    dotClass: "bg-sky-600 dark:bg-sky-400",
  },
  {
    key: "carbs",
    label: "Carbs",
    barClass: "bg-amber-500 dark:bg-amber-400",
    dotClass: "bg-amber-500 dark:bg-amber-400",
  },
  {
    key: "fat",
    label: "Fat",
    barClass: "bg-violet-600 dark:bg-violet-400",
    dotClass: "bg-violet-600 dark:bg-violet-400",
  },
];

export function MacroBars({ consumed, targets }: MacroBarsProps) {
  return (
    <div className="flex flex-col justify-center gap-4">
      {MACRO_CONFIG.map(({ key, label, barClass, dotClass }) => {
        const current = consumed[key];
        const goal = Math.max(1, targets[key]);
        const pct = Math.min(100, Math.round((current / goal) * 100));
        const delta = goal - current;
        const isOver = delta < 0;

        return (
          <div key={key} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
                <span>{label}</span>
              </div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-bold">
                  {current}g{" "}
                  <span className="font-normal text-zinc-500 dark:text-zinc-400">
                    / {goal}g
                  </span>
                </span>
                <span
                  className={`text-xs font-medium ${
                    isOver
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {isOver ? `+${Math.abs(delta)}g` : `${delta}g left`}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isOver ? "bg-rose-600 dark:bg-rose-400" : barClass
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
