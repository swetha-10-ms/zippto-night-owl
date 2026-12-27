# Zippto Night Owl — Business Intelligence

**Problem:** Are Zippto's midnight–4 AM grocery orders profitable, and does free delivery improve customer economics?

This repository contains the reproducible cleaning pipeline, SQL checks, unit-economics analysis, user-level experiment readout, Streamlit dashboard, final report and CFO memo.

## Key findings (post-launch, 28 Sep 2026 onward)
- 29,343 night delivered orders (16.89% of post-launch orders).
- Night contribution margin: **−₹21.52/order** (approximately −₹6.32 lakh total).
- Day contribution margin: **+₹97.17/order**.
- Night repeat rate: **85.72%**.
- Free delivery increases night orders per assigned user by **14.86%**, but total variable margin per assigned user is ₹7.47 lower (95% CI −₹13.77 to −₹1.16; p=0.020).
- Night-order lift declines from 36.6% in the first experiment week to approximately zero in week 16.

## Repository contents
- `data/raw/`: supplied source files.
- `data/processed/orders_clean.csv.gz`: cleaned delivered orders.
- `src/`: data cleaning, answer calculations, unit economics and experiment analysis.
- `sql/analysis_queries.sql`: original raw-data SQL rebuild (requires the original `orders.csv`). `sql/analysis_queries_reproducible.sql`: runnable DuckDB queries against the included cleaned dataset and audit log.
- `outputs/`: answer table, data-quality audit, unit economics and experiment outputs.
- `dashboard/app.py`: interactive Streamlit dashboard.
- `reports/zippto_final_report.pdf`: complete analytical report.
- `reports/cfo_memo.pdf`: one-page decision memo.
- `reports/interview_walkthrough_qa.md`: walkthrough preparation.
- `notebooks/zippto_analysis.ipynb`: analysis notebook.

## Setup
Python 3.10+ recommended.

```bash
python -m venv .venv
# Windows
.venv\\Scripts\\activate
# macOS/Linux
source .venv/bin/activate
pip install -r requirements.txt
```

The Stage 1 archive supplied for this continuation does **not** contain the original `data/raw/orders.csv`; it does contain the cleaned delivered-order file and supporting dimension/cost files. The dashboard and reproducible cleaned-data SQL use the included processed file. The original cleaning pipeline can be rerun only after adding the official raw `orders.csv` to `data/raw/`. To regenerate cleaning from raw data and core outputs:

```bash
python src/analysis.py  # requires data/raw/orders.csv
python src/experiment_analysis.py  # requires data/raw/orders.csv
```

Run the dashboard:

```bash
streamlit run dashboard/app.py
```

## SQL validation
The original SQL file uses DuckDB and reads raw CSV files. The cleaned-data SQL file uses the included processed orders and audit output; it reproduces the 12 answer calculations without the omitted raw orders file.

```bash
python -m pytest -q tests/test_analysis.py
```

The Stage 1 author reported four passing SQL-vs-Pandas cross-checks. In the environment used to package this continuation, DuckDB was not installed, so those tests were not rerun here. Install the requirements before running them.

## Business definitions and methodology
- Night = 00:00–03:59 IST.
- Since launch = 28 September 2026 00:00 IST onward.
- Main order analyses use cleaned delivered orders.
- UTC timestamps ending in `Z` are converted to IST before launch/night classification.
- Refund rows are linked to their original order and reported separately.
- Net revenue = 22% × (GMV − discount) + delivery fee.
- Contribution = net revenue − rider cost − packaging − allocated night store cost.
- Night store cost = ₹2,300 per night-enabled store-night, allocated over orders for that store-night.
- Experiment analysis uses assigned-user intention-to-treat. Conversion is a proxy because app exposure/visit data is not present.

## Important limitations
No app visits/impressions are available, so true conversion cannot be measured. The fee-restoration scenario assumes control-group behaviour scales to all users. The analysis covers eight post-launch weeks and cannot establish long-term retention or daytime spillovers.

## Dashboard deployment
Deploy `dashboard/app.py` with Streamlit Community Cloud, selecting this repository and `dashboard/app.py` as the app file. Confirm the app opens in an incognito browser and test filters before submitting.

## AI use and verification
AI assisted with code scaffolding and documentation. Generated claims were checked against the data-quality outputs and reproducible calculations. An AI-generated summary said 917 test rows; the audit and executable cleaning pipeline report 900. The report uses 900 and documents the discrepancy.
