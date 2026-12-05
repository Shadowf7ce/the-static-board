# THE STATIC BOARD — data analysis

The notebook-free analysis script produces descriptive summaries and a category chart from the project's discussion records.

## Setup

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
```

## Analyse MongoDB-backed records

Start the backend, then run from the `analytics` directory:

```powershell
py analyze.py --api-url http://localhost:5000
```

The script retrieves records from the backend export endpoint. It writes `output/summary.json`, `output/summary.csv`, and `output/records_by_category.png`.

## Analyse a local JSON snapshot instead

```powershell
py analyze.py --input ../backend/data/discussions.json
```

The outputs are descriptive, not inferential. The dataset is small and fictional; do not generalise its patterns to real populations.
