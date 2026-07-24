# DialOS — Taskuri

Aplicație de tracking KPI pentru sales: contoare − / +, statistici zilnice / săptămânale / lunare / trimestriale, totul salvat local (fără bază de date). Deploy prin GitHub + Vercel. Planul complet aprobat: funnel de KPI-uri editabile, procente între pași, istoric, backup JSON.

## Faza 1 — Schelet proiect
- [ ] Inițializare proiect Vite + React + TypeScript
- [ ] Tailwind CSS v4 configurat
- [ ] PWA (vite-plugin-pwa): manifest, iconițe, instalabilă pe iPhone
- [ ] `git init` + primul commit

## Faza 2 — Model de date și persistență
- [ ] `src/types.ts` — tipurile Kpi și AppData
- [ ] `src/lib/storage.ts` — citire/scriere localStorage (cheia `dialos-data`), date implicite cu cele 7 KPI-uri, validare
- [ ] `src/lib/dates.ts` — chei de dată, săptămâni ISO (luni–duminică), luni, trimestre

## Faza 3 — Pagina „Azi"
- [ ] `KpiCounter` — card cu − / număr / + pentru fiecare KPI
- [ ] Confetti 🎉 la apăsarea pe +
- [ ] − nu scade sub 0; toast „Anulează" după −
- [ ] Apăsare pe număr → scrii direct valoarea
- [ ] `TodayStats` — statisticile complete ale zilei jos: total + % față de pasul anterior + % din primul KPI

## Faza 4 — Rapoarte
- [ ] `src/lib/stats.ts` — sume pe interval + procente funnel
- [ ] Selector perioadă: Zi / Săptămână / Lună / Trimestru
- [ ] Navigare ‹ › între perioade + buton revenire la perioada curentă
- [ ] Zilnic: istoric pe fiecare zi cu toate statisticile
- [ ] Săptămânal: suma zilelor + lista zilelor active din săptămână
- [ ] Lunar: suma lunii + săptămânile componente, vizibile separat (click → sari la săptămână)
- [ ] Trimestrial: suma trimestrului + lunile componente (click → sari la lună)

## Faza 5 — Setări KPI
- [ ] Adaugă KPI cu nume + valoare de start pentru azi (să nu pornească de la 0)
- [ ] Editează numele unui KPI
- [ ] Șterge KPI (cu confirmare)
- [ ] Reordonare ↑ / ↓ (ordinea funnel-ului pentru procente)
- [ ] Export backup JSON (descărcare fișier)
- [ ] Import backup JSON (cu validare și confirmare)

## Faza 6 — Polish
- [ ] Dark mode automat (după setarea sistemului)
- [ ] Responsive: mobil (375px) + desktop
- [ ] Safe-area pentru iPhone (notch / home bar)
- [ ] `npm run build` fără erori

## Faza 7 — Verificare
- [ ] Test în browser: +/−, confetti, editare directă, statistici live
- [ ] Test rapoarte cu date pe mai multe zile/săptămâni/luni
- [ ] Test export → ștergere date → import → datele revin
- [ ] Test pe viewport de telefon

## Faza 8 — Deploy
- [ ] Repo GitHub creat + push
- [ ] Import în Vercel + primul deploy
- [ ] Test pe iPhone: Safari → Share → „Add to Home Screen"
