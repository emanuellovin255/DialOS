import type { AppData, Kpi } from "../types";
import { dateKey } from "./dates";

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
