import { useEffect, useState } from "react";
import type { AppData } from "./types";
import { loadData, saveData } from "./lib/storage";
import Today from "./components/Today";
import Reports from "./components/Reports";
import Settings from "./components/Settings";

type Tab = "today" | "reports" | "settings";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "today", label: "Azi", icon: "🎯" },
  { id: "reports", label: "Rapoarte", icon: "📊" },
  { id: "settings", label: "Setări", icon: "⚙️" },
];

export default function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [tab, setTab] = useState<Tab>("today");

  useEffect(() => {
    saveData(data);
  }, [data]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <main className="mx-auto max-w-lg px-4 pb-32 pt-6">
        {tab === "today" && <Today data={data} setData={setData} />}
        {tab === "reports" && <Reports data={data} />}
        {tab === "settings" && <Settings data={data} setData={setData} />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-10 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-lg px-4 pb-3 pt-1">
          <div className="flex items-center gap-1 rounded-2xl border border-gray-200/70 bg-white/80 p-1.5 shadow-lg shadow-gray-900/5 backdrop-blur-xl dark:border-gray-700/50 dark:bg-gray-900/80 dark:shadow-black/30">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                  }`}
                >
                  <span className={`text-xl leading-none transition-transform ${active ? "scale-110" : ""}`}>
                    {t.icon}
                  </span>
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
