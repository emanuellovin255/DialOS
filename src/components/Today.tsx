import { useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { format } from "date-fns";
import { ro } from "date-fns/locale";
import type { AppData } from "../types";
import { todayKey } from "../lib/dates";
import { findBottleneck, funnelStats, hasActivity, totalsInRange } from "../lib/stats";
import KpiCounter from "./KpiCounter";
import StatsTable from "./StatsTable";

interface Props {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

interface Undo {
  kpiId: string;
  name: string;
  prev: number;
}

export default function Today({ data, setData }: Props) {
  const [undo, setUndo] = useState<Undo | null>(null);
  const undoTimer = useRef<number | undefined>(undefined);

  const key = todayKey();
  const counts = data.entries[key] ?? {};
  const now = new Date();
  const totals = totalsInRange(data, now, now);
  const stats = funnelStats(data, totals);
  const bottleneck = findBottleneck(stats);

  function setValue(kpiId: string, value: number) {
    setData((d) => ({
      ...d,
      entries: {
        ...d.entries,
        [key]: { ...(d.entries[key] ?? {}), [kpiId]: value },
      },
    }));
  }

  function decrement(kpiId: string) {
    const prev = counts[kpiId] ?? 0;
    if (prev === 0) return;
    setValue(kpiId, prev - 1);
    const kpi = data.kpis.find((k) => k.id === kpiId);
    setUndo({ kpiId, name: kpi?.name ?? "", prev });
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 5000);
  }

  function undoDecrement() {
    if (!undo) return;
    setValue(undo.kpiId, undo.prev);
    setUndo(null);
    window.clearTimeout(undoTimer.current);
  }

  return (
    <div className="space-y-3">
      <header className="mb-4">
        <h1 className="text-2xl font-bold">DialOS</h1>
        <p className="text-sm capitalize text-gray-500 dark:text-gray-400">
          {format(now, "EEEE, d MMMM yyyy", { locale: ro })}
        </p>
      </header>

      {data.kpis.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
          Nu ai niciun KPI. Adaugă unul din tabul „Setări".
        </p>
      ) : (
        data.kpis.map((kpi) => (
          <KpiCounter
            key={kpi.id}
            kpi={kpi}
            value={counts[kpi.id] ?? 0}
            onSet={(v) => setValue(kpi.id, v)}
            onDecrement={() => decrement(kpi.id)}
          />
        ))
      )}

      {data.kpis.length > 0 && (
        <section className="pt-4">
          <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Statisticile zilei
          </h2>
          {hasActivity(totals) ? (
            <>
              <StatsTable stats={stats} bottleneckId={bottleneck?.kpiId} />
              <p className="mt-2 px-1 text-xs text-gray-400 dark:text-gray-500">
                „% pas ant." = conversia față de pasul anterior din funnel · „% din primul" = față
                de primul KPI
              </p>
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
              Încă nicio activitate azi. Apasă + și pornește motoarele! 🚀
            </p>
          )}
        </section>
      )}

      {undo && (
        <div className="fixed inset-x-4 bottom-24 z-20 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-gray-100 dark:text-gray-900">
          <span className="truncate">−1 la „{undo.name}"</span>
          <button
            onClick={undoDecrement}
            className="shrink-0 font-semibold text-indigo-300 dark:text-indigo-600"
          >
            Anulează
          </button>
        </div>
      )}
    </div>
  );
}
