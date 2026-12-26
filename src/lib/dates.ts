import type { DayOfWeek } from "@/types/fitness";

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string }[] = [
  { key: "mon", label: "Monday", short: "Mon" },
  { key: "tue", label: "Tuesday", short: "Tue" },
  { key: "wed", label: "Wednesday", short: "Wed" },
  { key: "thu", label: "Thursday", short: "Thu" },
  { key: "fri", label: "Friday", short: "Fri" },
  { key: "sat", label: "Saturday", short: "Sat" },
  { key: "sun", label: "Sunday", short: "Sun" },
];

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function shiftDate(dateStr: string, deltaDays: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + deltaDays);
  return formatLocalDate(date);
}

export function getDayOfWeekKey(dateStr: string): DayOfWeek {
  const jsDay = parseLocalDate(dateStr).getDay(); // 0 = Sun, 1 = Mon ...
  const map: DayOfWeek[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return map[jsDay] ?? "mon";
}

export function getMondayOfWeek(anchorDateStr: string): string {
  const date = parseLocalDate(anchorDateStr);
  const jsDay = date.getDay();
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  date.setDate(date.getDate() + diffToMonday);
  return formatLocalDate(date);
}

export interface WeekDateSlot {
  day: DayOfWeek;
  label: string;
  short: string;
  date: string;
  shortDate: string;
}

export function getWeekDates(anchorDateStr: string): WeekDateSlot[] {
  const monday = getMondayOfWeek(anchorDateStr);
  return DAYS_OF_WEEK.map((d, idx) => {
    const dateStr = shiftDate(monday, idx);
    const parsed = parseLocalDate(dateStr);
    const shortDate = parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return {
      day: d.key,
      label: d.label,
      short: d.short,
      date: dateStr,
      shortDate,
    };
  });
}

export function formatDisplayDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortAxisDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
