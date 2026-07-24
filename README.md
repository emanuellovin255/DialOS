# DialOS — Sales KPI Tracker

Aplicație super simplă pentru urmărirea KPI-urilor de vânzări (funnel de apeluri). Fără bază de date — totul salvat **local pe dispozitiv** (`localStorage`). Funcționează pe iPhone (instalabilă ca aplicație) și pe desktop.

## Ce face

- **Pagina „Azi":** fiecare KPI cu buton mare **−** / **+**, confetti 🎉 la +, editare directă a numărului, plus statisticile complete ale zilei cu procente între pașii funnel-ului.
- **Rapoarte:** Zi / Săptămână / Lună / Trimestru, cu navigare înainte-înapoi și sume + procente. Săptămânile lunii și lunile trimestrului se văd separat (apeși pe ele → intri în detaliu).
- **Setări:** adaugi KPI (cu valoare de start pentru azi, ca să nu pornești de la 0), redenumești, ștergi, reordonezi (ordinea = funnel-ul). Export / Import backup JSON.

## Rulare locală

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de producție în dist/
```

## Deploy pe Vercel

1. Intră pe [vercel.com](https://vercel.com) → **Add New → Project**.
2. Importă repo-ul GitHub `emanuellovin255/DialOS`.
3. Vercel detectează automat Vite (Framework Preset: **Vite**, Build: `npm run build`, Output: `dist`). Apasă **Deploy**.
4. Fiecare `git push` pe `main` redeployează automat.

## Instalare pe iPhone

1. Deschide link-ul Vercel în **Safari**.
2. Apasă butonul **Share** → **Add to Home Screen**.
3. Aplicația apare ca icon pe ecran și se deschide full-screen.

## ⚠️ Backup

Datele stau **doar pe acel dispozitiv** — telefonul și laptopul nu se sincronizează între ele. Din **Setări → Descarcă backup** salvezi un fișier JSON; cu **Încarcă backup** îl muți pe alt dispozitiv sau îl restaurezi. Fă-ți backup periodic ca să nu pierzi istoricul.
