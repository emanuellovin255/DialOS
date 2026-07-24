import type { KpiStat } from "../lib/stats";

interface Props {
  stats: KpiStat[];
  /** KPI-ul evidențiat ca bottleneck (cel mai mare drop). */
  bottleneckId?: string | null;
}

export default function FunnelBars({ stats, bottleneckId }: Props) {
  if (stats.length < 2) return null;
  const maxTotal = Math.max(...stats.map((s) => s.total), 1);

  return (
    <div className="space-y-2 rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
      {stats.map((s, i) => {
        const isBottleneck = bottleneckId != null && s.kpi.id === bottleneckId;
        const drop = s.pctOfPrev !== null ? 100 - s.pctOfPrev : null;
        // Minim vizual ca barele foarte mici să rămână vizibile.
        const width = Math.max((s.total / maxTotal) * 100, 4);
        return (
          <div key={s.kpi.id}>
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span
                  className={`truncate ${
                    isBottleneck
                      ? "font-medium text-red-600 dark:text-red-400"
                      : "font-medium text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {s.kpi.name}
                  {drop !== null && drop > 0 && (
                    <span
                      className={`ml-1.5 tabular-nums ${
                        isBottleneck
                          ? "font-semibold text-red-500 dark:text-red-400"
                          : "font-normal text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      ↓ −{drop.toLocaleString("ro-RO", { maximumFractionDigits: 0 })}%
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{s.total}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                  className={`h-full rounded-full ${isBottleneck ? "bg-red-500" : "bg-indigo-500"}`}
                  style={{ width: `${width}%`, opacity: Math.max(1 - i * 0.13, 0.45) }}
                />
              </div>
          </div>
        );
      })}
    </div>
  );
}
