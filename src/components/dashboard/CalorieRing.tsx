"use client";

interface CalorieRingProps {
  consumed: number;
  target: number;
}

export function CalorieRing({ consumed, target }: CalorieRingProps) {
  const safeTarget = Math.max(1, target);
  const remaining = target - consumed;
  const isOver = remaining < 0;
  const pct = Math.min(100, Math.round((consumed / safeTarget) * 100));

  const size = 176;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const ringStrokeClass = isOver
    ? "stroke-rose-600 dark:stroke-rose-400"
    : pct >= 90
    ? "stroke-amber-500 dark:stroke-amber-400"
    : "stroke-emerald-600 dark:stroke-emerald-400";

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative h-44 w-44">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`${consumed} of ${target} calories consumed`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-zinc-200 dark:stroke-zinc-800"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={`${ringStrokeClass} transition-all duration-500 ease-out`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span
            className={`text-3xl font-bold tracking-tight tabular-nums ${
              isOver
                ? "text-rose-600 dark:text-rose-400"
                : "text-zinc-950 dark:text-zinc-50"
            }`}
          >
            {Math.abs(remaining).toLocaleString()}
          </span>
          <span className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {isOver ? "kcal over" : "kcal left"}
          </span>
        </div>
      </div>

      <div className="mt-4 grid w-full grid-cols-3 gap-2 border-t border-zinc-200 pt-3 text-center dark:border-zinc-800">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Target
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums">
            {target.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Eaten
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums">
            {consumed.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Progress
          </p>
          <p className="mt-0.5 text-sm font-bold tabular-nums">{pct}%</p>
        </div>
      </div>
    </div>
  );
}
