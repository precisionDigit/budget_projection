import json
from superset.connectors.sqla.models import SqlaTable, TableColumn
from superset.models.core import Database
from superset.models.slice import Slice
from superset.models.dashboard import Dashboard
from superset.extensions import db as sadb

print("=== REBUILD WITH ORM ===")

# Get database
mysql = sadb.session.query(Database).first()
print(f"DB: {mysql.database_name} ID={mysql.id}")

# Create datasets using SqlaTable ORM
print("\n1. DATASETS")
views = ["v_revenue_by_year","v_revenue_by_agency","v_projections_vs_history","v_rubrique_stats","v_factor_trends","v_consolidation_status","v_growth_analysis","v_agency_performance"]
ds = {}
for v in views:
    t = sadb.session.query(SqlaTable).filter_by(table_name=v, database_id=mysql.id).first()
    if not t:
        t = SqlaTable(table_name=v, database_id=mysql.id, schema="")
        sadb.session.add(t)
        sadb.session.commit()
        print(f"  + {v} ID={t.id}")
    else:
        print(f"  = {v} ID={t.id}")
    ds[v] = t
    # Sync metadata
    try:
        t.fetch_metadata()
        sadb.session.commit()
        cols = [c.column_name for c in t.columns]
        print(f"    cols: {cols}")
    except Exception as e:
        print(f"    meta err: {str(e)[:80]}")

print(f"  Total: {len(ds)}")

# Create charts
print("\n2. CHARTS")
cfgs = [
    ("Revenue by Year","v_revenue_by_year","echarts_timeseries_bar",{"x_axis":"year","metrics":[{"label":"Total Revenue","expressionType":"SQL","sqlExpression":"SUM(total_revenue)"}],"groupby":[],"row_limit":1000,"color_scheme":"supersetColors","show_legend":True,"rich_tooltip":True}),
    ("Revenue by Agency","v_revenue_by_agency","pie",{"groupby":["agency_name"],"metrics":[{"label":"Total Revenue","expressionType":"SQL","sqlExpression":"SUM(total_revenue)"}],"row_limit":100,"color_scheme":"supersetColors","show_legend":True,"show_labels":True}),
    ("Consolidation Status","v_consolidation_status","pie",{"groupby":["status_label"],"metrics":[{"label":"Count","expressionType":"SQL","sqlExpression":"COUNT(*)"}],"row_limit":100,"color_scheme":"supersetColors","show_legend":True,"show_labels":True}),
    ("Historical vs Projected","v_projections_vs_history","table",{"all_columns":["budget_line_code","budget_line_name","agency_name","data_type","year","amount"],"row_limit":200,"page_length":20,"include_search":True}),
    ("Budget Line Statistics","v_rubrique_stats","table",{"all_columns":["budget_line_code","budget_line_name","agency_name","budget_line_type","history_count","projection_count","avg_reliability"],"row_limit":200,"page_length":20,"include_search":True}),
    ("Agency Performance","v_agency_performance","table",{"all_columns":["agency_code","agency_name","total_budget_lines","lines_with_history","total_historical_revenue","avg_reliability"],"row_limit":50,"page_length":20,"include_search":True}),
    ("Growth Analysis","v_growth_analysis","table",{"all_columns":["budget_line_code","budget_line_name","agency_name","current_year","current_amount","previous_amount","growth_rate_pct"],"row_limit":300,"page_length":20,"include_search":True}),
    ("Factor Trends","v_factor_trends","table",{"all_columns":["factor_code","factor_name","unit","budget_line_name","year","value"],"row_limit":300,"page_length":20,"include_search":True}),
]

charts = []
for name, view, viz, params in cfgs:
    if view not in ds:
        print(f"  SKIP {name}")
        continue
    sl = sadb.session.query(Slice).filter_by(slice_name=name).first()
    if sl:
        sadb.session.delete(sl)
        sadb.session.commit()
    did = ds[view].id
    params["datasource"] = f"{did}__table"
    params["viz_type"] = viz
    sl = Slice(slice_name=name, datasource_id=did, datasource_type="table", viz_type=viz, params=json.dumps(params))
    sadb.session.add(sl)
    sadb.session.commit()
    charts.append(sl)
    print(f"  + {name} ID={sl.id}")

# Dashboard
print("\n3. DASHBOARD")
old = sadb.session.query(Dashboard).filter_by(slug="budget-bi").first()
if old:
    old.slices = []
    sadb.session.delete(old)
    sadb.session.commit()

pos = {"DASHBOARD_VERSION_KEY":"v2","ROOT_ID":{"type":"ROOT","id":"ROOT_ID","children":["GRID_ID"]},"GRID_ID":{"type":"GRID","id":"GRID_ID","children":[],"parents":["ROOT_ID"]},"HEADER_ID":{"type":"HEADER","id":"HEADER_ID","meta":{"text":"Budget Projections BI"}}}
for i, sl in enumerate(charts):
    r = f"ROW-{i}"; c = f"CHART-{i}"
    pos["GRID_ID"]["children"].append(r)
    pos[r] = {"type":"ROW","id":r,"children":[c],"parents":["ROOT_ID","GRID_ID"],"meta":{"background":"BACKGROUND_TRANSPARENT"}}
    pos[c] = {"type":"CHART","id":c,"children":[],"parents":["ROOT_ID","GRID_ID",r],"meta":{"width":12,"height":50,"chartId":sl.id,"sliceName":sl.slice_name}}

d = Dashboard(dashboard_title="Budget Projections BI", slug="budget-bi", position_json=json.dumps(pos), published=True)
d.slices = charts
sadb.session.add(d)
sadb.session.commit()
print(f"  + Dashboard ID={d.id}")

print(f"\n=== DONE: {len(ds)} datasets, {len(charts)} charts, Dashboard #{d.id} ===")
