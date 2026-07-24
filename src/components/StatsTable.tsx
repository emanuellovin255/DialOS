import type { KpiStat } from "../lib/stats";
import { averagePerDay, formatPct } from "../lib/stats";

interface Props {
  stats: KpiStat[];
  /** Dacă e dat (perioade agregate), afișează media pe zi sub total. */
  activeDays?: number;
  /** KPI-ul evidențiat ca bottleneck (cel mai mare drop). */
  bottleneckId?: string | null;
}

export default function StatsTable({ stats, activeDays, bottleneckId }: Props) {
  const showAvg = activeDays !== undefined && activeDays > 1;
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <th className="px-3 py-2 font-medium">KPI</th>
            <th className="px-2 py-2 text-right font-medium">Total</th>
            <th className="px-2 py-2 text-right font-medium">% pas ant.</th>
            <th className="px-3 py-2 text-right font-medium">% din primul</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s, i) => {
            const isBottleneck = bottleneckId != null && s.kpi.id === bottleneckId;
            return (
              <tr
                key={s.kpi.id}
                className={`${i > 0 ? "border-t border-gray-100 dark:border-gray-800/60" : ""} ${
                  isBottleneck ? "bg-red-50 dark:bg-red-950/30" : ""
                }`}
              >
                <td className="px-3 py-2">
                  <span
                    className={
                      isBottleneck
                        ? "border-l-2 border-red-500 pl-2 font-medium text-red-700 dark:text-red-300"
                        : ""
                    }
                  >
                    {s.kpi.name}
                  </span>
                  {isBottleneck && (
                    <span className="ml-1.5 whitespace-nowrap rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-900/50 dark:text-red-300">
                      ⬇ pierdere
                    </span>
                  )}
                </td>
                <td className="px-2 py-2 text-right align-top">
                  <div className="font-semibold tabular-nums">{s.total}</div>
                  {showAvg && (
                    <div className="text-[11px] font-normal tabular-nums text-gray-400 dark:text-gray-500">
                      ≈{Math.round(averagePerDay(s.total, activeDays))}/zi
                    </div>
                  )}
                </td>
                <td className="px-2 py-2 text-right align-top tabular-nums text-gray-600 dark:text-gray-300">
                  {i === 0 ? "–" : formatPct(s.pctOfPrev)}
                </td>
                <td className="px-3 py-2 text-right align-top tabular-nums text-gray-600 dark:text-gray-300">
                  {i === 0 ? (s.total > 0 ? "100%" : "–") : formatPct(s.pctOfFirst)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
