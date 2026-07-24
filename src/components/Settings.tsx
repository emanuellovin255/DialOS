import { useRef, useState } from "react";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type { AppData } from "../types";
import { exportBackup, isValidData, newId } from "../lib/storage";
import { todayKey } from "../lib/dates";

interface Props {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

export default function Settings({ data, setData }: Props) {
  const [newName, setNewName] = useState("");
  const [startValue, setStartValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function addKpi() {
    const name = newName.trim();
    if (!name) return;
    const id = newId();
    const start = parseInt(startValue, 10);
    setData((d) => {
      const entries = { ...d.entries };
      if (!Number.isNaN(start) && start > 0) {
        const key = todayKey();
        entries[key] = { ...(entries[key] ?? {}), [id]: start };
      }
      return { ...d, kpis: [...d.kpis, { id, name }], entries };
    });
    setNewName("");
    setStartValue("");
  }

  function renameKpi(id: string) {
    const name = editDraft.trim();
    if (name) {
      setData((d) => ({
        ...d,
        kpis: d.kpis.map((k) => (k.id === id ? { ...k, name } : k)),
      }));
    }
    setEditingId(null);
  }

  function deleteKpi(id: string, name: string) {
    if (!window.confirm(`Ștergi „${name}"? Istoricul lui se pierde definitiv.`)) return;
    setData((d) => {
      const entries: AppData["entries"] = {};
      for (const [day, counts] of Object.entries(d.entries)) {
        const { [id]: _removed, ...rest } = counts;
        if (Object.keys(rest).length > 0) entries[day] = rest;
      }
      return { ...d, kpis: d.kpis.filter((k) => k.id !== id), entries };
    });
  }

  function move(index: number, delta: number) {
    setData((d) => {
      const j = index + delta;
      if (j < 0 || j >= d.kpis.length) return d;
      const kpis = [...d.kpis];
      [kpis[index], kpis[j]] = [kpis[j], kpis[index]];
      return { ...d, kpis };
    });
  }

  function importBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        if (!isValidData(parsed)) {
          window.alert("Fișierul nu este un backup DialOS valid.");
          return;
        }
        if (window.confirm("Înlocuiești toate datele curente cu cele din backup?")) {
          setData(parsed);
        }
      } catch {
        window.alert("Fișierul nu a putut fi citit.");
      }
    };
    reader.readAsText(file);
  }

  const iconBtn =
    "flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-600 active:scale-95 disabled:opacity-30 dark:bg-gray-800 dark:text-gray-300";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Setări</h1>
      </header>

      {/* Lista KPI */}
      <section>
        <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          KPI-urile tale (ordinea funnel-ului)
        </h2>
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {data.kpis.length === 0 && (
            <p className="p-4 text-center text-sm text-gray-500">Niciun KPI încă.</p>
          )}
          {data.kpis.map((kpi, i) => (
            <div
              key={kpi.id}
              className={`flex items-center gap-2 px-3 py-2 ${
                i > 0 ? "border-t border-gray-100 dark:border-gray-800/60" : ""
              }`}
            >
              {editingId === kpi.id ? (
                <input
                  autoFocus
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  onBlur={() => renameKpi(kpi.id)}
                  onKeyDown={(e) => e.key === "Enter" && renameKpi(kpi.id)}
                  className="min-w-0 flex-1 rounded-lg border border-indigo-400 bg-transparent px-2 py-1 text-sm outline-none"
                />
              ) : (
                <button
                  onClick={() => {
                    setEditingId(kpi.id);
                    setEditDraft(kpi.name);
                  }}
                  className="min-w-0 flex-1 truncate text-left text-sm"
                  title="Apasă pentru a redenumi"
                >
                  <span className="mr-1.5 text-xs text-gray-400">{i + 1}.</span>
                  {kpi.name}
                </button>
              )}
              <button
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label="Mută mai sus"
                className={iconBtn}
              >
                ↑
              </button>
              <button
                onClick={() => move(i, 1)}
                disabled={i === data.kpis.length - 1}
                aria-label="Mută mai jos"
                className={iconBtn}
              >
                ↓
              </button>
              <button
                onClick={() => deleteKpi(kpi.id, kpi.name)}
                aria-label={`Șterge ${kpi.name}`}
                className={`${iconBtn} text-red-500`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <p className="mt-2 px-1 text-xs text-gray-400 dark:text-gray-500">
          Apasă pe nume ca să-l redenumești. Ordinea determină procentele din funnel.
        </p>
      </section>

      {/* Adaugă KPI */}
      <section>
        <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Adaugă KPI
        </h2>
        <div className="space-y-2 rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addKpi()}
            placeholder="Nume, ex: Câți sun azi"
            className="w-full rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-gray-700"
          />
          <div className="flex gap-2">
            <input
              value={startValue}
              onChange={(e) => setStartValue(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && addKpi()}
              inputMode="numeric"
              placeholder="Începe azi de la… (opțional)"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-400 dark:border-gray-700"
            />
            <button
              onClick={addKpi}
              disabled={!newName.trim()}
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white active:scale-95 disabled:opacity-40"
            >
              Adaugă
            </button>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            „Începe azi de la" setează contorul de azi la acel număr, ca să nu pornești de la 0.
          </p>
        </div>
      </section>

      {/* Backup */}
      <section>
        <h2 className="mb-2 px-1 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Backup date
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => exportBackup(data)}
            className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium active:scale-95 dark:border-gray-800 dark:bg-gray-900"
          >
            ⬇️ Descarcă backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium active:scale-95 dark:border-gray-800 dark:bg-gray-900"
          >
            ⬆️ Încarcă backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={importBackup}
            className="hidden"
          />
        </div>
        <p className="mt-2 px-1 text-xs text-gray-400 dark:text-gray-500">
          Datele stau doar pe acest dispozitiv (fără bază de date). Descarcă periodic un backup ca
          să nu pierzi istoricul, iar cu „Încarcă" îl poți muta pe alt dispozitiv.
        </p>
      </section>
    </div>
  );
}
