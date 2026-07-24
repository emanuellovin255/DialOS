import type { KpiStat } from "../lib/stats";
import { formatPct } from "../lib/stats";

export default function StatsTable({ stats }: { stats: KpiStat[] }) {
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
          {stats.map((s, i) => (
            <tr
              key={s.kpi.id}
              className={i > 0 ? "border-t border-gray-100 dark:border-gray-800/60" : ""}
            >
              <td className="px-3 py-2">{s.kpi.name}</td>
              <td className="px-2 py-2 text-right font-semibold tabular-nums">{s.total}</td>
              <td className="px-2 py-2 text-right tabular-nums text-gray-600 dark:text-gray-300">
                {i === 0 ? "–" : formatPct(s.pctOfPrev)}
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-gray-600 dark:text-gray-300">
                {i === 0 ? (s.total > 0 ? "100%" : "–") : formatPct(s.pctOfFirst)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
