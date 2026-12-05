"""Descriptive analysis for THE STATIC BOARD's fictional discussion records.
Run: python analyze.py --input ../backend/data/discussions.json
"""
from __future__ import annotations
import argparse, json
from urllib.request import urlopen
from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt

BASE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--input', default='../backend/data/discussions.json')
parser.add_argument('--api-url', default=None, help='Optional running API URL, e.g. http://localhost:5000')
args = parser.parse_args()
if args.api_url:
    try:
        with urlopen(args.api_url.rstrip('/') + '/api/analytics/export', timeout=15) as response:
            records = json.loads(response.read().decode('utf-8'))
    except Exception as error:
        raise SystemExit(f'Could not retrieve records from API: {error}')
else:
    source = (BASE / args.input).resolve()
    if not source.exists():
        raise SystemExit(f'Input file not found: {source}. Use --api-url http://localhost:5000 to analyse MongoDB data.')
    records = json.loads(source.read_text(encoding='utf-8'))
df = pd.DataFrame(records)
if df.empty:
    raise SystemExit('No records available for analysis.')
df['reply_count'] = df.apply(lambda row: len(row.get('comments') or []) if isinstance(row.get('comments'), list) else int(row.get('replies') or 0), axis=1)
df['createdAt'] = pd.to_datetime(df.get('createdAt'), errors='coerce', utc=True)
summary = {
    'records': int(len(df)),
    'responses': int(df['reply_count'].sum()),
    'unresolved_records': int((df['status'] == 'unresolved').sum()),
    'status_distribution': df['status'].value_counts().to_dict(),
    'category_distribution': df['category'].value_counts().to_dict(),
    'mean_responses_per_record': round(float(df['reply_count'].mean()), 2),
}
(BASE / 'output').mkdir(exist_ok=True)
(BASE / 'output' / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
report = pd.DataFrame([{'metric': key, 'value': json.dumps(value) if isinstance(value, dict) else value} for key, value in summary.items()])
report.to_csv(BASE / 'output' / 'summary.csv', index=False)
category_counts = df['category'].value_counts()
ax = category_counts.plot(kind='bar', figsize=(8, 4), color='#91a9b8', edgecolor='#343b43')
ax.set_title('Records by category'); ax.set_xlabel('Category'); ax.set_ylabel('Record count')
ax.grid(axis='y', alpha=.2); plt.tight_layout(); plt.savefig(BASE / 'output' / 'records_by_category.png', dpi=160); plt.close()
print(json.dumps(summary, indent=2))
print(f'\nWrote outputs to {BASE / "output"}')
