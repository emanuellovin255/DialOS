import type { AppData, Kpi } from "../types";
import type { Period } from "./dates";
import { dateKey, periodRange, shiftAnchor } from "./dates";

export interface KpiStat {
  kpi: Kpi;
  total: number;
  /** % față de pasul anterior din funnel (null pentru primul KPI sau pas anterior 0). */
  pctOfPrev: number | null;
  /** % față de primul KPI din funnel — conversia totală. */
  pctOfFirst: number | null;
}

export function totalsInRange(data: AppData, start: Date, end: Date): Record<string, number> {
  const startKey = dateKey(start);
  const endKey = dateKey(end);
  const totals: Record<string, number> = {};
  for (const kpi of data.kpis) totals[kpi.id] = 0;
  for (const [day, counts] of Object.entries(data.entries)) {
    if (day < startKey || day > endKey) continue;
    for (const kpi of data.kpis) totals[kpi.id] += counts[kpi.id] ?? 0;
  }
  return totals;
}

/** Numărul de zile cu activitate (orice contor > 0) din interval. */
export function activeDaysInRange(data: AppData, start: Date, end: Date): number {
  const startKey = dateKey(start);
  const endKey = dateKey(end);
  let n = 0;
  for (const [day, counts] of Object.entries(data.entries)) {
    if (day < startKey || day > endKey) continue;
    if (Object.values(counts).some((v) => v > 0)) n++;
  }
  return n;
}

export function hasActivity(totals: Record<string, number>): boolean {
  return Object.values(totals).some((v) => v > 0);
}

/** Cea mai veche zi cu date (cheie sortabilă) sau null dacă nu există istoric. */
export function earliestEntryKey(data: AppData): string | null {
  const keys = Object.keys(data.entries);
  return keys.length > 0 ? keys.reduce((a, b) => (a < b ? a : b)) : null;
}

export function funnelStats(data: AppData, totals: Record<string, number>): KpiStat[] {
  const firstTotal = data.kpis.length > 0 ? (totals[data.kpis[0].id] ?? 0) : 0;
  return data.kpis.map((kpi, i) => {
    const total = totals[kpi.id] ?? 0;
    const prevTotal = i > 0 ? (totals[data.kpis[i - 1].id] ?? 0) : 0;
    return {
      kpi,
      total,
      pctOfPrev: i === 0 || prevTotal === 0 ? null : (total / prevTotal) * 100,
      pctOfFirst: i === 0 || firstTotal === 0 ? null : (total / firstTotal) * 100,
    };
  });
}

export function formatPct(p: number | null): string {
  if (p === null) return "–";
  return `${p.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}%`;
}

/** Media pe zi activă a unui KPI (0 dacă nu-s zile active). */
export function averagePerDay(total: number, activeDays: number): number {
  return activeDays > 0 ? total / activeDays : 0;
}

/** Pasul din funnel cu cea mai mare scădere față de pasul anterior. */
export interface Bottleneck {
  kpiId: string;
  /** Cât la sută s-au pierdut la acest pas (100 − pctOfPrev). */
  dropPct: number;
}

export function findBottleneck(stats: KpiStat[]): Bottleneck | null {
  let worst: Bottleneck | null = null;
  for (const s of stats) {
    if (s.pctOfPrev === null) continue;
    const drop = 100 - s.pctOfPrev;
    if (drop <= 0) continue;
    if (worst === null || drop > worst.dropPct) {
      worst = { kpiId: s.kpi.id, dropPct: drop };
    }
  }
  return worst;
}

/** Conversia totală a unei perioade = ultimul KPI / primul KPI (%). */
export function overallConversion(
  data: AppData,
  totals: Record<string, number>
): number | null {
  if (data.kpis.length < 2) return null;
  const first = totals[data.kpis[0].id] ?? 0;
  const last = totals[data.kpis[data.kpis.length - 1].id] ?? 0;
  if (first === 0) return null;
  return (last / first) * 100;
}

export interface PeriodComparison {
  volume: number; // volum primul KPI, perioada curentă
  volumePrev: number;
  conversion: number | null;
  conversionPrev: number | null;
  prevHasActivity: boolean;
}

export function comparePeriods(
  data: AppData,
  period: Period,
  anchor: Date
): PeriodComparison {
  const cur = periodRange(period, anchor);
  const prevAnchor = shiftAnchor(period, anchor, -1);
  const prev = periodRange(period, prevAnchor);
  const curTotals = totalsInRange(data, cur.start, cur.end);
  const prevTotals = totalsInRange(data, prev.start, prev.end);
  const firstId = data.kpis[0]?.id;
  return {
    volume: firstId ? (curTotals[firstId] ?? 0) : 0,
    volumePrev: firstId ? (prevTotals[firstId] ?? 0) : 0,
    conversion: overallConversion(data, curTotals),
    conversionPrev: overallConversion(data, prevTotals),
    prevHasActivity: hasActivity(prevTotals),
  };
}

/** Diferență în puncte procentuale, formatată cu semn. */
export function formatDeltaPp(curr: number | null, prev: number | null): string {
  if (curr === null || prev === null) return "–";
  const d = curr - prev;
  const sign = d > 0 ? "+" : d < 0 ? "−" : "±";
  return `${sign}${Math.abs(d).toLocaleString("ro-RO", { maximumFractionDigits: 1 })}pp`;
}
