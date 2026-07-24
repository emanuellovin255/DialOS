import { useState } from "react";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import type { AppData } from "../types";
import type { Period } from "../lib/dates";
import {
  clampRange,
  dateKey,
  dayLabel,
  daysOfWeek,
  endWeek,
  monthsInQuarter,
  periodLabel,
  periodRange,
  shiftAnchor,
  todayKey,
  weeksInMonth,
} from "../lib/dates";
import {
  activeDaysInRange,
  comparePeriods,
  earliestEntryKey,
  findBottleneck,
  formatDeltaPp,
  formatPct,
  funnelStats,
  hasActivity,
  totalsInRange,
} from "../lib/stats";
import StatsTable from "./StatsTable";
import ConversionRings from "./ConversionRings";
import FunnelBars from "./FunnelBars";

const PERIODS: { id: Period; label: string }[] = [
  { id: "day", label: "Zi" },
  { id: "week", label: "Săpt." },
  { id: "month", label: "Lună" },
  { id: "quarter", label: "Trim." },
];

interface Row {
  key: string;
  label: string;
  summary: string;
  active: boolean;
  onClick: () => void;
}

export default function Reports({ data }: { data: AppData }) {
  const [period, setPeriod] = useState<Period>("day");
  const [anchor, setAnchor] = useState<Date>(new Date());

  const { start, end } = periodRange(period, anchor);
  const totals = totalsInRange(data, start, end);
  const stats = funnelStats(data, totals);
  const activeDays = activeDaysInRange(data, start, end);
  const bottleneck = findBottleneck(stats);
  const cmp = comparePeriods(data, period, anchor);
  const bottleneckKpi = bottleneck
    ? data.kpis.find((k) => k.id === bottleneck.kpiId)
    : undefined;

  const nextStart = periodRange(period, shiftAnchor(period, anchor, 1)).start;
  const nextDisabled = dateKey(nextStart) > todayKey();
  const isCurrentPeriod = dateKey(periodRange(period, new Date()).start) === dateKey(start);

  // Nu lăsăm navigarea în trecut înainte de primul istoric (nu există date acolo).
  const earliestKey = earliestEntryKey(data);
  const prevEnd = periodRange(period, shiftAnchor(period, anchor, -1)).end;
  const prevDisabled = earliestKey === null || dateKey(prevEnd) < earliestKey;

  function jump(p: Period, d: Date) {
    setPeriod(p);
    setAnchor(d);
  }

  function valuesSummary(s: Date, e: Date): string {
    const t = totalsInRange(data, s, e);
    return data.kpis.map((k) => t[k.id] ?? 0).join(" · ");
  }

  let breakdownTitle = "";
  let rows: Row[] = [];

  if (period === "week") {
    breakdownTitle = "Zilele săptămânii";
    rows = daysOfWeek(anchor)
      .filter((d) => dateKey(d) <= todayKey())
      .map((d) => ({
        key: dateKey(d),
        label: dayLabel(d),
        summary: valuesSummary(d, d),
        active: hasActivity(totalsInRange(data, d, d)),
        onClick: () => jump("day", d),
      }));
  } else if (period === "month") {
    breakdownTitle = "Săptămânile lunii (separat)";
    // Tăiem fiecare săptămână la limita lunii, ca suma rândurilor să dea exact totalul lunii.
    rows = weeksInMonth(anchor)
      .map((w) => {
        const clipped = clampRange(w, endWeek(w), start, end);
        if (!clipped) return null;
        const { start: cs, end: ce } = clipped;
        return {
          key: dateKey(w),
          label: `${format(cs, "d MMM", { locale: ro })} – ${format(ce, "d MMM", { locale: ro })}`,
          summary: valuesSummary(cs, ce),
          active: hasActivity(totalsInRange(data, cs, ce)),
          onClick: () => jump("week", w),
        };
      })
      .filter((r): r is Row => r !== null);
  } else if (period === "quarter") {
    breakdownTitle = "Lunile trimestrului";
    rows = monthsInQuarter(anchor).map((m) => {
      const { start: ms, end: me } = periodRange("month", m);
      return {
        key: dateKey(m),
        label: format(m, "MMMM", { locale: ro }),
        summary: valuesSummary(ms, me),
        active: hasActivity(totalsInRange(data, ms, me)),
        onClick: () => jump("month", m),
      };
    });
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Rapoarte</h1>
      </header>

      {/* Selector perioadă */}
      <div className="flex rounded-xl bg-gray-200 p-1 dark:bg-gray-800">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition ${
              period === p.id
                ? "bg-white text-gray-900 shadow-sm dark:bg-gray-600 dark:text-white"
                : "text-gray-600 dark:text-gray-300"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Navigare */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setAnchor(shiftAnchor(period, anchor, -1))}
          disabled={prevDisabled}
          aria-label="Perioada anterioară"
          className="h-10 w-10 shrink-0 rounded-xl bg-gray-100 text-lg font-bold text-gray-700 active:scale-95 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-200"
        >
          ‹
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-sm font-semibold capitalize">{periodLabel(period, anchor)}</p>
          {!isCurrentPeriod && (
            <button
              onClick={() => setAnchor(new Date())}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400"
            >
              ↩ Înapoi la perioada curentă
            </button>
          )}
        </div>
        <button
          onClick={() => setAnchor(shiftAnchor(period, anchor, 1))}
          disabled={nextDisabled}
          aria-label="Perioada următoare"
          className="h-10 w-10 shrink-0 rounded-xl bg-gray-100 text-lg font-bold text-gray-700 active:scale-95 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-200"
        >
          ›
        </button>
      </div>

      {/* Statistici perioadă */}
      {hasActivity(totals) ? (
        <>
          {period !== "day" && (
            <p className="px-1 text-sm text-gray-500 dark:text-gray-400">
              Zile de activitate: <span className="font-semibold">{activeDays}</span>
            </p>
          )}

          {/* Comparație cu perioada anterioară */}
          <ComparisonCard cmp={cmp} period={period} />

          {/* Inele de conversie */}
          <ConversionRings
            stats={stats}
            conversion={cmp.conversion}
            bottleneckId={bottleneck?.kpiId}
          />

          {/* Funnel vizual */}
          <FunnelBars stats={stats} bottleneckId={bottleneck?.kpiId} />

          {/* Insight bottleneck */}
          {bottleneck && bottleneckKpi && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
              ⬇ Cel mai mare drop: la <span className="font-semibold">{bottleneckKpi.name}</span> (−
              {bottleneck.dropPct.toLocaleString("ro-RO", { maximumFractionDigits: 0 })}% față de
              pasul anterior)
            </p>
          )}

          <StatsTable
            stats={stats}
            activeDays={period === "day" ? undefined : activeDays}
            bottleneckId={bottleneck?.kpiId}
          />
        </>
      ) : (
        <p className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
          Fără activitate în această perioadă.
        </p>
      )}

      {/* Detaliere pe sub-perioade */}
      {rows.length > 0 && (
        <section>
          <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {breakdownTitle}
          </h2>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            {rows.map((r, i) => (
              <button
                key={r.key}
                onClick={r.onClick}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm active:bg-gray-50 dark:active:bg-gray-800 ${
                  i > 0 ? "border-t border-gray-100 dark:border-gray-800/60" : ""
                } ${r.active ? "" : "opacity-45"}`}
              >
                <span className="capitalize">{r.label}</span>
                <span className="shrink-0 tabular-nums text-xs text-gray-500 dark:text-gray-400">
                  {r.active ? r.summary : "–"}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 px-1 text-xs text-gray-400 dark:text-gray-500">
            Valorile sunt în ordinea funnel-ului. Apasă pe un rând pentru detalii.
          </p>
        </section>
      )}
    </div>
  );
}

const PREV_LABEL: Record<Period, string> = {
  day: "ziua anterioară",
  week: "săptămâna anterioară",
  month: "luna anterioară",
  quarter: "trimestrul anterior",
};

function ComparisonCard({
  cmp,
  period,
}: {
  cmp: ReturnType<typeof comparePeriods>;
  period: Period;
}) {
  if (!cmp.prevHasActivity) {
    return (
      <p className="rounded-xl border border-dashed border-gray-200 px-3 py-2 text-xs text-gray-400 dark:border-gray-800 dark:text-gray-500">
        Fără date pentru {PREV_LABEL[period]} — nimic de comparat încă.
      </p>
    );
  }

  const volDelta = cmp.volume - cmp.volumePrev;
  const volSign = volDelta > 0 ? "+" : volDelta < 0 ? "−" : "±";
  const convDelta =
    cmp.conversion !== null && cmp.conversionPrev !== null
      ? cmp.conversion - cmp.conversionPrev
      : null;

  function tone(up: boolean | null) {
    if (up === null) return "text-gray-500 dark:text-gray-400";
    return up
      ? "text-green-600 dark:text-green-400"
      : "text-red-600 dark:text-red-400";
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
        <p className="text-xs text-gray-500 dark:text-gray-400">Volum (primul KPI)</p>
        <p className="text-lg font-bold tabular-nums">{cmp.volume}</p>
        <p className={`text-xs font-medium tabular-nums ${tone(volDelta === 0 ? null : volDelta > 0)}`}>
          {volDelta > 0 ? "▲" : volDelta < 0 ? "▼" : "±"} {volSign}
          {Math.abs(volDelta)} vs {PREV_LABEL[period]}
        </p>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
        <p className="text-xs text-gray-500 dark:text-gray-400">Conversie totală</p>
        <p className="text-lg font-bold tabular-nums">{formatPct(cmp.conversion)}</p>
        <p
          className={`text-xs font-medium tabular-nums ${tone(
            convDelta === null || convDelta === 0 ? null : convDelta > 0
          )}`}
        >
          {convDelta === null ? (
            "–"
          ) : (
            <>
              {convDelta > 0 ? "▲" : convDelta < 0 ? "▼" : "±"}{" "}
              {formatDeltaPp(cmp.conversion, cmp.conversionPrev)}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
