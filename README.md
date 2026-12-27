# Zippto Night Owl — Late-Night Unit Economics Dashboard

**Question:** Are Zippto's midnight–4 AM grocery orders making or losing money, and does blanket free delivery pay back on unit economics?

Zippto Night Owl is an interactive business intelligence dashboard built with React, TypeScript, Tailwind CSS, and Recharts. It combines a distinctive **Midnight Editorial 2.0** dual-theme design (Dark aubergine-charcoal & Light warm-linen editorial palettes) with subtle CSS 3D depth, interactive cross-filtering, drill-down panels, and client-side CSV import/export.

---

## 1. Problem Statement

Quick-commerce players increasingly extend dark-store operations past midnight to capture late-night demand. Fixed store-night operating costs (`₹2,300` per night-enabled store-night), higher rider payouts, and free-delivery promotions can quietly erode contribution margin even when order volume grows. This dashboard quantifies post-launch unit economics (28 Sep – 22 Nov 2026) and evaluates a randomized free-delivery experiment.

## 2. Key Features

- **Six integrated BI pages** covering executive synthesis, P&L unit economics, experiment readouts, city strategy, delivery operations, and data-quality audit logs.
- **Midnight Editorial 2.0 Dark & Light themes** with a persistent Sun/Moon toggle (`localStorage` + OS preference fallback) that dynamically updates surfaces, tables, filters, modals, and Recharts axes, grids, legends, and tooltips.
- **Subtle 3D surface polish** using pure CSS perspective hover tilt, layered shadows, ambient radial lighting, and micro-grain texture (zero WebGL/Three.js overhead; respects `prefers-reduced-motion`).
- **True global cross-filtering** by City, Hour Band (IST), Post-Launch Week (W9–W16), and Experiment Group across every relevant KPI card, chart, and table.
- **Interactive drill-downs** on city bars, bubbles, hourly bars, and table rows.
- **Searchable, sortable data tables** with tabular monospace financial numerals.
- **Client-side CSV import & export** allowing you to drop in an exported `orders_clean.csv` to recompute every metric locally in the browser.

## 3. Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS v4 with semantic CSS custom properties (`@custom-variant dark`)
- **Visualizations:** Recharts 3
- **Icons:** Lucide React
- **Typography:** Plus Jakarta Sans (headings), DM Sans (UI/body), JetBrains Mono (tabular numbers)

## 4. Dashboard Pages

1. **Executive Overview** — Hero question, business verdict, 8 KPI cards, Day vs Night distribution, weekly volume & share trends, city profitability, CM comparison, hourly demand, and strategic narrative.
2. **Unit Economics** — Night / Day / All toggle, 9 P&L metrics (GMV, Discounts, Net GMV, Net Revenue, Rider, Packaging, Night Store Cost, Total CM, CM/Order), 6 charts, and sortable ledger table.
3. **Free Delivery Test** — Intention-to-treat comparison, 95% confidence interval forest plot, weekly lift decay chart (`+36.6%` → `~0%`), statistical interpretation, and proxy-metric disclosure.
4. **City Performance** — Bengaluru, Mumbai, Gurugram, and Hyderabad volume-vs-margin scatter plot, fee-regime scenario chart, comparison table, and action matrix.
5. **Operations & Customers** — Hourly on-time delivery & refund curves, Night vs Day comparison, weekly repeat ordering trends, and sortable hourly SLA table.
6. **Data Quality & Methodology** — Cleaning audit log (including the resolved 900 vs 917 test-row discrepancy), contribution margin formulas, repository file inventory, and source limitations.

## 5. Analytical Highlights (Verified from Attached `README.md`)

- **Post-launch Night Delivered Orders:** `29,343` (`16.89%` share of `~173,730` derived total delivered orders)
- **Night Contribution Margin:** `−₹21.52 / order` (~`−₹6.31L` to `−₹6.32L` total)
- **Day Contribution Margin:** `+₹97.17 / order`
- **Night Repeat Rate:** `85.72%`
- **Free Delivery Experiment Lift:** `+14.86%` night orders per assigned user
- **Variable CM Difference / User:** `−₹7.47` (95% CI: `−₹13.77` to `−₹1.16`, `p = 0.020`)
- **Weekly Lift Decay:** `+36.6%` in first experiment week → `~0%` by Week 16
- **Audited Test Rows Removed:** `900` (flagged vs an earlier AI summary claiming `917`)

**Core formulas**
- `Net Revenue = 22% × (GMV − Discount) + Delivery Fee`
- `Contribution Margin = Net Revenue − Rider Cost − Packaging Cost − Allocated Night Store Cost`
- `Night Store Cost = ₹2,300 per night-enabled store-night`, allocated over orders in that store-night.

## 6. Project Structure

```text
├── index.html                      # Entry point, fonts, SVG favicon, pre-paint theme script
├── metadata.json                   # App metadata
├── package.json                    # Scripts and dependencies
├── src/
│   ├── context/ThemeContext.tsx    # Dark/light state, localStorage, reactive Recharts tokens
│   ├── data/verifiedSnapshot.ts    # README-verified anchors + reconciled cohort breakdowns
│   ├── types/analytics.ts          # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── calculations.ts         # Cross-filtering & rollup engine
│   │   ├── csvParser.ts            # Client-side orders_clean.csv parser
│   │   └── formatters.ts           # INR, lakhs, percentages, and CSV export helpers
│   ├── components/                 # Layout, KpiCard (3D tilt), ChartCard, DataTable, Modals
│   ├── pages/                      # All 6 dashboard views
│   ├── App.tsx                     # Root state and page routing
│   ├── index.css                   # Midnight Editorial 2.0 tokens & 3D surface utilities
│   └── main.tsx                    # React mount wrapped in ThemeProvider
```

## 7. Local Installation & Development

Prerequisites: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default port `3000`).

## 8. Type-Check & Production Build

```bash
npm run lint
npm run build
npm run preview
```

## 9. Deployment

Deploy the built static bundle (`dist/`) to any modern static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages):
- **Build command:** `npm run build`
- **Output directory:** `dist`
- No server-side secrets or API keys are required to run this dashboard.

## 10. Data Limitations & Transparency

- **Missing raw `orders.csv`:** As documented in the Stage 1 project README, `data/raw/orders.csv` is absent from the source archive, so the original raw cleaning pipeline cannot be rerun without placing that file in `data/raw/`.
- **Snapshot vs row-level CSV:** In this web dashboard package, headline KPIs and experiment metrics match the attached `README.md` exactly. Granular city, hour-band, and week slices are **reconciled illustrative breakdowns** that sum precisely to the verified totals (zero accounting drift) until you upload an exported `orders_clean.csv` via **Load CSV**.
- **Conversion proxy:** App visits/impressions are unavailable in the underlying study, so experiment conversion is a proxy metric.
- **Horizon:** Analysis covers eight post-launch weeks and cannot establish long-term retention or daytime spillover effects.

## 11. AI Assistance Disclosure

AI assisted with UI/UX redesign, React component scaffolding, CSS theme architecture, and documentation. All displayed headline metrics and discrepancy notes (including resolving `917` vs `900` audited test rows) were cross-checked directly against the supplied `README.md` and executable calculation checks.
