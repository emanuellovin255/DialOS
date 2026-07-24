import {
  addDays,
  addMonths,
  addQuarters,
  addWeeks,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  endOfQuarter,
  endOfWeek,
  format,
  startOfMonth,
  startOfQuarter,
  startOfWeek,
} from "date-fns";
import { ro } from "date-fns/locale";

export type Period = "day" | "week" | "month" | "quarter";

/** Săptămâna începe duminica. */
const WEEK_OPTS = { weekStartsOn: 0 } as const;

/** Începutul săptămânii (duminică). */
export function startWeek(d: Date): Date {
  return startOfWeek(d, WEEK_OPTS);
}

/** Sfârșitul săptămânii (sâmbătă). */
export function endWeek(d: Date): Date {
  return endOfWeek(d, WEEK_OPTS);
}

/** Cheia de zi folosită în entries: "2026-07-24" (sortabilă ca text). */
export function dateKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function periodRange(period: Period, anchor: Date): { start: Date; end: Date } {
  switch (period) {
    case "day":
      return { start: anchor, end: anchor };
    case "week":
      return { start: startWeek(anchor), end: endWeek(anchor) };
    case "month":
      return { start: startOfMonth(anchor), end: endOfMonth(anchor) };
    case "quarter":
      return { start: startOfQuarter(anchor), end: endOfQuarter(anchor) };
  }
}

export function shiftAnchor(period: Period, anchor: Date, delta: number): Date {
  switch (period) {
    case "day":
      return addDays(anchor, delta);
    case "week":
      return addWeeks(anchor, delta);
    case "month":
      return addMonths(anchor, delta);
    case "quarter":
      return addQuarters(anchor, delta);
  }
}

export function periodLabel(period: Period, anchor: Date): string {
  const { start, end } = periodRange(period, anchor);
  switch (period) {
    case "day":
      return format(anchor, "EEEE, d MMMM yyyy", { locale: ro });
    case "week":
      return `${format(start, "d MMM", { locale: ro })} – ${format(end, "d MMM yyyy", { locale: ro })}`;
    case "month":
      return format(anchor, "MMMM yyyy", { locale: ro });
    case "quarter":
      return `Trimestrul ${Math.floor(anchor.getMonth() / 3) + 1}, ${anchor.getFullYear()}`;
  }
}

export function dayLabel(d: Date): string {
  return format(d, "EEEE, d MMM", { locale: ro });
}

export function daysOfWeek(anchor: Date): Date[] {
  return eachDayOfInterval({ start: startWeek(anchor), end: endWeek(anchor) });
}

/** Săptămânile ISO care ating luna (returnează startul fiecărei săptămâni). */
export function weeksInMonth(anchor: Date): Date[] {
  const weeks: Date[] = [];
  const end = endOfMonth(anchor);
  for (let w = startWeek(startOfMonth(anchor)); w <= end; w = addWeeks(w, 1)) {
    weeks.push(w);
  }
  return weeks;
}

export function monthsInQuarter(anchor: Date): Date[] {
  return eachMonthOfInterval({ start: startOfQuarter(anchor), end: endOfQuarter(anchor) });
}

/** Intersecția [start,end] cu [min,max]. Null dacă nu se suprapun. */
export function clampRange(
  start: Date,
  end: Date,
  min: Date,
  max: Date
): { start: Date; end: Date } | null {
  const s = start < min ? min : start;
  const e = end > max ? max : end;
  return s > e ? null : { start: s, end: e };
}
