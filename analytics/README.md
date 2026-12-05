# Static Board analytics

This reproducible Python analysis reads the fictional discussion records exported by the API. It uses pandas for tabular preparation and descriptive statistics, and Matplotlib for a chart.

```bash
cd analytics
python -m pip install -r requirements.txt
python analyze.py
```

The script writes `output/summary.json`, `output/summary.csv`, and `output/records_by_category.png`. Results describe only the demonstration dataset; they are not predictive or representative of real-world events.
