"""
Sync dataset columns by calling Superset's refresh endpoint for each dataset.
Also update chart definitions to use SQL expressions instead of saved metrics.
"""
import requests
import json

BASE = "http://localhost:8088"
s = requests.Session()

# Login
r = s.post(f"{BASE}/api/v1/security/login", json={"username":"admin","password":"admin123","provider":"db"})
token = r.json()["access_token"]
s.headers.update({"Authorization": f"Bearer {token}", "Content-Type": "application/json", "Referer": BASE})

csrf = s.get(f"{BASE}/api/v1/security/csrf_token/")
s.headers["X-CSRFToken"] = csrf.json().get("result","")

# List all datasets
print("=== DATASETS ===")
datasets = s.get(f"{BASE}/api/v1/dataset/").json()
for ds in datasets.get("result", []):
    dsid = ds["id"]
    name = ds["table_name"]
    print(f"  ID={dsid} {name}")
    
    # Try to refresh columns via PUT (sync_columns)
    r = s.put(f"{BASE}/api/v1/dataset/{dsid}/refresh", json={})
    print(f"    Refresh: {r.status_code}")
    if r.status_code != 200:
        # Try alternative endpoint
        r2 = s.put(f"{BASE}/api/v1/dataset/{dsid}", json={"always_filter_main_dttm": False})
        print(f"    PUT update: {r2.status_code}")

# List charts and their details
print("\n=== CHARTS ===")
charts = s.get(f"{BASE}/api/v1/chart/").json()
for ch in charts.get("result", []):
    chid = ch["id"]
    name = ch.get("slice_name","")
    viz = ch.get("viz_type","")
    print(f"  ID={chid} {name} ({viz})")

# Now update charts to use SQL metric expressions  
print("\n=== UPDATING CHARTS ===")
chart_updates = {
    "Revenue by Year": {
        "viz_type": "echarts_timeseries_bar",
        "params": {
            "viz_type": "echarts_timeseries_bar",
            "x_axis": "year",
            "metrics": [{"label": "Total Revenue", "expressionType": "SQL", "sqlExpression": "SUM(total_revenue)"}],
            "groupby": [],
            "row_limit": 1000,
            "color_scheme": "supersetColors",
            "show_legend": True,
        }
    },
    "Revenue by Agency": {
        "viz_type": "pie",
        "params": {
            "viz_type": "pie",
            "groupby": ["agency_name"],
            "metrics": [{"label": "Total Revenue", "expressionType": "SQL", "sqlExpression": "SUM(total_revenue)"}],
            "row_limit": 100,
            "color_scheme": "supersetColors",
            "show_legend": True,
            "show_labels": True,
        }
    },
    "Consolidation Status": {
        "viz_type": "pie",
        "params": {
            "viz_type": "pie",
            "groupby": ["status_label"],
            "metrics": [{"label": "Count", "expressionType": "SQL", "sqlExpression": "COUNT(*)"}],
            "row_limit": 100,
            "color_scheme": "supersetColors",
            "show_legend": True,
            "show_labels": True,
        }
    },
}

for ch in charts.get("result", []):
    chid = ch["id"]
    name = ch.get("slice_name","")
    if name in chart_updates:
        upd = chart_updates[name]
        ds_id = ch.get("datasource_id")
        upd["params"]["datasource"] = f"{ds_id}__table"
        r = s.put(f"{BASE}/api/v1/chart/{chid}", json={
            "params": json.dumps(upd["params"]),
            "viz_type": upd["viz_type"],
        })
        print(f"  Updated {name}: {r.status_code}")
        if r.status_code != 200:
            print(f"    Error: {r.text[:200]}")
    
print("\n=== DONE ===")
