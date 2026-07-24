import type { ReactNode } from "react";
import type { KpiStat } from "../lib/stats";
import { formatPct } from "../lib/stats";

interface Props {
  stats: KpiStat[];
  /** Conversia totală (ultimul KPI / primul), null dacă nu e calculabilă. */
  conversion: number | null;
  /** KPI-ul evidențiat ca bottleneck (cel mai mare drop). */
  bottleneckId?: string | null;
}

function Ring({
  pct,
  size,
  strokeWidth,
  colorClass,
  children,
}: {
  pct: number | null;
  size: number;
  strokeWidth: number;
  colorClass: string;
  children: ReactNode;
}) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  // Vizual plafonăm la 100%; textul din centru arată valoarea reală.
  const filled = pct === null ? 0 : Math.min(Math.max(pct, 0), 100) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-current text-gray-200 dark:text-gray-800"
        />
        {filled > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - filled)}
            className={`stroke-current ${colorClass}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export default function ConversionRings({ stats, conversion, bottleneckId }: Props) {
  const steps = stats.slice(1);
  if (stats.length < 2) return null;
  if (conversion === null && steps.every((s) => s.pctOfPrev === null)) return null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-4 overflow-x-auto">
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <Ring pct={conversion} size={76} strokeWidth={7} colorClass="text-indigo-500">
            <span className="text-sm font-bold tabular-nums">{formatPct(conversion)}</span>
          </Ring>
          <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
            Conversie totală
          </span>
        </div>

        <div className="h-14 w-px shrink-0 bg-gray-100 dark:bg-gray-800" />

        {steps.map((s) => {
          const isBottleneck = bottleneckId != null && s.kpi.id === bottleneckId;
          return (
            <div key={s.kpi.id} className="flex shrink-0 flex-col items-center gap-1.5">
              <Ring
                pct={s.pctOfPrev}
                size={54}
                strokeWidth={5}
                colorClass={isBottleneck ? "text-red-500" : "text-indigo-400"}
              >
                <span
                  className={`text-[10px] font-semibold tabular-nums ${
                    isBottleneck ? "text-red-600 dark:text-red-400" : ""
                  }`}
                >
                  {formatPct(s.pctOfPrev)}
                </span>
              </Ring>
              <span
                className={`max-w-16 truncate text-[10px] ${
                  isBottleneck
                    ? "font-medium text-red-600 dark:text-red-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {s.kpi.name}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500">
        Inelele mici arată % față de pasul anterior din funnel.
      </p>
    </div>
  );
}
