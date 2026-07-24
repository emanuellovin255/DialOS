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
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
        <div className="mx-auto flex max-w-lg pb-[env(safe-area-inset-bottom)]">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
                tab === t.id
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <span className="text-xl leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
