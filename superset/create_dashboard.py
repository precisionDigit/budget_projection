import requests
import json
import sys

BASE = "http://localhost:8088"
s = requests.Session()

# Login
print("=== LOGIN ===")
r = s.post(f"{BASE}/api/v1/security/login", json={"username": "admin", "password": "admin123", "provider": "db"})
if r.status_code != 200:
    print(f"Login failed: {r.status_code}")
    sys.exit(1)
token = r.json()["access_token"]
s.headers.update({
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Referer": BASE,
})

# Get CSRF
csrf = s.get(f"{BASE}/api/v1/security/csrf_token/")
if csrf.status_code == 200:
    s.headers["X-CSRFToken"] = csrf.json().get("result", "")
    print("CSRF token OK")

# List databases
print("\n=== DATABASES ===")
dbs = s.get(f"{BASE}/api/v1/database/").json()
mysql_id = None
for db in dbs.get("result", []):
    name = db.get("database_name", "")
    dbid = db["id"]
    print(f"  ID={dbid}: {name}")
    mysql_id = dbid  # Use the last one (or only one)

if not mysql_id:
    print("No database found!")
    sys.exit(1)
print(f"Using database ID: {mysql_id}")

# Create datasets
print("\n=== DATASETS ===")
views = [
    "v_revenue_by_year", "v_revenue_by_agency", "v_projections_vs_history",
    "v_rubrique_stats", "v_factor_trends", "v_consolidation_status",
    "v_growth_analysis", "v_agency_performance"
]

ds_ids = {}
for v in views:
    r = s.post(f"{BASE}/api/v1/dataset/", json={"database": mysql_id, "table_name": v, "schema": ""})
    if r.status_code in (200, 201):
        ds_ids[v] = r.json().get("id")
        print(f"  + {v} -> {ds_ids[v]}")
    else:
        # Check if exists
        sr = s.get(f"{BASE}/api/v1/dataset/", params={"q": json.dumps({"filters": [{"col": "table_name", "opr": "eq", "value": v}]})})
        for d in sr.json().get("result", []):
            if d["table_name"] == v:
                ds_ids[v] = d["id"]
                print(f"  = {v} -> {ds_ids[v]} (exists)")
                break
        else:
            print(f"  X {v}: {r.status_code} {r.text[:150]}")

print(f"Total datasets: {len(ds_ids)}")

# Create charts
print("\n=== CHARTS ===")
charts = []
configs = [
    ("Total Revenue by Year", "v_revenue_by_year", "echarts_timeseries_bar", {"x_axis": "year", "metrics": ["total_revenue"], "groupby": [], "row_limit": 1000, "color_scheme": "supersetColors", "show_legend": True}),
    ("Revenue by Agency", "v_revenue_by_agency", "pie", {"groupby": ["agency_name"], "metrics": [{"label": "Revenue", "expressionType": "SIMPLE", "column": {"column_name": "total_revenue"}, "aggregate": "SUM"}], "row_limit": 100, "color_scheme": "supersetColors", "show_legend": True, "show_labels": True}),
    ("Consolidation Status", "v_consolidation_status", "pie", {"groupby": ["status_label"], "metrics": [{"label": "Count", "expressionType": "SQL", "sqlExpression": "COUNT(*)"}], "row_limit": 100, "color_scheme": "supersetColors", "show_legend": True}),
    ("Historical vs Projected", "v_projections_vs_history", "table", {"all_columns": ["budget_line_code", "budget_line_name", "data_type", "year", "amount"], "row_limit": 200, "page_length": 25, "include_search": True}),
    ("Budget Line Statistics", "v_rubrique_stats", "table", {"all_columns": ["budget_line_code", "budget_line_name", "agency_name", "history_count", "projection_count", "avg_reliability"], "row_limit": 200, "page_length": 25, "include_search": True}),
    ("Agency Performance", "v_agency_performance", "table", {"all_columns": ["agency_code", "agency_name", "total_budget_lines", "total_historical_revenue", "avg_reliability"], "row_limit": 50, "page_length": 25, "include_search": True}),
    ("Growth Analysis", "v_growth_analysis", "table", {"all_columns": ["budget_line_code", "budget_line_name", "current_year", "current_amount", "previous_amount", "growth_rate_pct"], "row_limit": 300, "page_length": 25, "include_search": True}),
    ("Factor Trends", "v_factor_trends", "table", {"all_columns": ["factor_name", "budget_line_name", "year", "value", "source"], "row_limit": 300, "page_length": 25, "include_search": True}),
]

for name, view, viz, params in configs:
    if view not in ds_ids:
        print(f"  SKIP {name}")
        continue
    did = ds_ids[view]
    params["datasource"] = f"{did}__table"
    params["viz_type"] = viz
    r = s.post(f"{BASE}/api/v1/chart/", json={"slice_name": name, "datasource_id": did, "datasource_type": "table", "viz_type": viz, "params": json.dumps(params)})
    if r.status_code in (200, 201):
        cid = r.json().get("id")
        charts.append(cid)
        print(f"  + {name} -> {cid}")
    else:
        print(f"  X {name}: {r.status_code} {r.text[:150]}")

print(f"Total charts: {len(charts)}")

# Create dashboard
print("\n=== DASHBOARD ===")
if charts:
    pos = {"DASHBOARD_VERSION_KEY": "v2", "ROOT_ID": {"type": "ROOT", "id": "ROOT_ID", "children": ["GRID_ID"]}, "GRID_ID": {"type": "GRID", "id": "GRID_ID", "children": [], "parents": ["ROOT_ID"]}, "HEADER_ID": {"type": "HEADER", "id": "HEADER_ID", "meta": {"text": "Budget Projections BI"}}}
    for i, cid in enumerate(charts):
        rid = f"ROW-r{i}"
        chid = f"CHART-c{i}"
        pos["GRID_ID"]["children"].append(rid)
        pos[rid] = {"type": "ROW", "id": rid, "children": [chid], "parents": ["ROOT_ID", "GRID_ID"], "meta": {"background": "BACKGROUND_TRANSPARENT"}}
        pos[chid] = {"type": "CHART", "id": chid, "children": [], "parents": ["ROOT_ID", "GRID_ID", rid], "meta": {"width": 12, "height": 50, "chartId": cid, "sliceName": f"c{cid}"}}
    
    r = s.post(f"{BASE}/api/v1/dashboard/", json={"dashboard_title": "Budget Projections BI", "published": True, "slug": "budget-projections", "position_json": json.dumps(pos)})
    if r.status_code in (200, 201):
        dash_id = r.json().get("id")
        print(f"  Dashboard ID: {dash_id}")
        print(f"  URL: {BASE}/superset/dashboard/{dash_id}/")
    else:
        print(f"  FAIL: {r.status_code} {r.text[:300]}")

print("\n=== DONE ===")
