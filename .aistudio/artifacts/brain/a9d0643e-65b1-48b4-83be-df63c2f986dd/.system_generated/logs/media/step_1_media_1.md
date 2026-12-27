# Public GitHub + Streamlit deployment

1. Create a **new public GitHub repository** after the brief unlock date, as required by Accio.
2. Upload the contents of this project folder to the repository root. Do not rename `dashboard/app.py`.
3. Confirm `requirements.txt`, `data/processed/orders_clean.csv.gz`, `data/raw/cost_sheet.json`, `data/raw/cost_rider_by_hour.csv`, `data/raw/experiment_assignment.csv`, `data/raw/stores.csv` and `outputs/` are present.
4. Open Streamlit Community Cloud and choose **New app**.
5. Select the public repository, branch, and `dashboard/app.py` as the main file.
6. Deploy. Wait for the build to finish.
7. Open the generated URL in a private/incognito browser window.
8. Test each tab and each sidebar filter (city, hour band, week, experiment group).
9. Add the public dashboard URL, GitHub URL and public PDF report URL to the Accio submission form.
10. Before submitting, check the links again. Accio says links lock after submission.

The original `data/raw/orders.csv` is not present in the Stage 1 ZIP supplied for this continuation. The dashboard works from the included cleaned file. The original raw cleaning pipeline can be rerun only if the official raw `orders.csv` is added to `data/raw/`. The cleaned-data SQL file and notebook are included for reproducible downstream calculations.
