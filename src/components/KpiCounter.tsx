import { useRef, useState } from "react";
import confetti from "canvas-confetti";
import type { Kpi } from "../types";

interface Props {
  kpi: Kpi;
  value: number;
  onSet: (value: number) => void;
  onDecrement: () => void;
}

export default function KpiCounter({ kpi, value, onSet, onDecrement }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const plusRef = useRef<HTMLButtonElement>(null);

  function handlePlus() {
    onSet(value + 1);
    const el = plusRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      confetti({
        particleCount: 30,
        spread: 55,
        startVelocity: 22,
        gravity: 1.2,
        ticks: 80,
        origin: {
          x: (r.left + r.width / 2) / window.innerWidth,
          y: (r.top + r.height / 2) / window.innerHeight,
        },
        colors: ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4"],
        disableForReducedMotion: true,
      });
    }
  }

  function commitDraft() {
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n) && n >= 0) onSet(n);
    setEditing(false);
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <p className="mb-2 truncate px-1 text-sm font-medium text-gray-700 dark:text-gray-300">
        {kpi.name}
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={onDecrement}
          disabled={value === 0}
          aria-label={`Scade ${kpi.name}`}
          className="h-12 flex-1 rounded-xl bg-gray-100 text-2xl font-bold text-gray-700 transition active:scale-95 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-200"
        >
          −
        </button>
        {editing ? (
          <input
            autoFocus
            inputMode="numeric"
            pattern="[0-9]*"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
            onBlur={commitDraft}
            onKeyDown={(e) => e.key === "Enter" && commitDraft()}
            className="w-20 rounded-xl border-2 border-indigo-500 bg-transparent py-2 text-center text-2xl font-bold tabular-nums outline-none"
          />
        ) : (
          <button
            onClick={() => {
              setDraft(String(value));
              setEditing(true);
            }}
            aria-label={`Editează valoarea pentru ${kpi.name}`}
            className="w-20 rounded-xl py-2 text-center text-2xl font-bold tabular-nums"
          >
            {value}
          </button>
        )}
        <button
          ref={plusRef}
          onClick={handlePlus}
          aria-label={`Crește ${kpi.name}`}
          className="h-12 flex-1 rounded-xl bg-indigo-600 text-2xl font-bold text-white shadow-sm transition active:scale-95"
        >
          +
        </button>
      </div>
    </div>
  );
}
