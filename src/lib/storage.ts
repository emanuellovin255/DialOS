import type { AppData } from "../types";

const STORAGE_KEY = "dialos-data";

const DEFAULT_KPI_NAMES = [
  "Câți sun",
  "Câți răspund",
  "Câți acceptă directory și mesaj",
  "Câți confirmă detaliile",
  "Câți vor video",
  "Câți văd video",
  "Câți convertesc",
];

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function defaultData(): AppData {
  return {
    version: 1,
    kpis: DEFAULT_KPI_NAMES.map((name) => ({ id: newId(), name })),
    entries: {},
  };
}

export function isValidData(value: unknown): value is AppData {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (v.version !== 1 || !Array.isArray(v.kpis)) return false;
  if (typeof v.entries !== "object" || v.entries === null) return false;
  return v.kpis.every(
    (k) =>
      typeof k === "object" &&
      k !== null &&
      typeof (k as Record<string, unknown>).id === "string" &&
      typeof (k as Record<string, unknown>).name === "string"
  );
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed: unknown = JSON.parse(raw);
    return isValidData(parsed) ? parsed : defaultData();
  } catch {
    return defaultData();
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportBackup(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `dialos-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
