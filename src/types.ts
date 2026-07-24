export interface Kpi {
  id: string;
  name: string;
}

/** Toate datele aplicației — un singur obiect în localStorage. */
export interface AppData {
  version: 1;
  /** Ordinea din array = ordinea funnel-ului (procentele se calculează pe ea). */
  kpis: Kpi[];
  /** entries["2026-07-24"][kpiId] = contorul acelei zile */
  entries: Record<string, Record<string, number>>;
}
