import json

# Try different import paths for SqlaTable
try:
    from superset.connectors.sqla.models import SqlaTable
    print("Import A: OK")
except:
    try:
        from superset.datasets.models import Dataset as SqlaTable
        print("Import B: OK")
    except:
        try:
            from superset.models.helpers import QueryResult
            from superset.connectors.base.models import BaseDatasource
            print("Import C: BaseDatasource found")
            SqlaTable = None
        except:
            SqlaTable = None
            print("All imports failed, will skip datasets")

from superset.models.core import Database
from superset.models.dashboard import Dashboard
from superset.models.slice import Slice
from superset.extensions import db as sadb

# Step 1: Check/fix database
print("\n1. DATABASE")
mysql = sadb.session.query(Database).first()
if mysql:
    print(f"   Found: {mysql.database_name} (ID={mysql.id})")
    if "pymysql" not in str(mysql.sqlalchemy_uri):
        mysql.sqlalchemy_uri = "mysql+pymysql://root:12345@host.docker.internal:3307/budget_projection"
        sadb.session.commit()
        print("   Updated URI")
else:
    mysql = Database(database_name="Budget MySQL", sqlalchemy_uri="mysql+pymysql://root:12345@host.docker.internal:3307/budget_projection", expose_in_sqllab=True)
    sadb.session.add(mysql)
    sadb.session.commit()
    print(f"   Created: ID={mysql.id}")

# Step 2: Create datasets using raw SQL insert if SqlaTable is None
print("\n2. DATASETS")
views = ["v_revenue_by_year","v_revenue_by_agency","v_projections_vs_history","v_rubrique_stats","v_factor_trends","v_consolidation_status","v_growth_analysis","v_agency_performance"]
ds_ids = {}

if SqlaTable:
    for v in views:
        t = sadb.session.query(SqlaTable).filter_by(table_name=v).first()
        if not t:
            t = SqlaTable(table_name=v, database_id=mysql.id, schema="")
            sadb.session.add(t)
            sadb.session.commit()
            print(f"   + {v} ID={t.id}")
        else:
            print(f"   = {v} ID={t.id}")
        ds_ids[v] = t.id
else:
    # Use raw SQL to check tables table
    from sqlalchemy import text
    result = sadb.session.execute(text("SELECT id, table_name FROM tables WHERE database_id=:did"), {"did": mysql.id})
    for row in result:
        if row[1] in views:
            ds_ids[row[1]] = row[0]
            print(f"   = {row[1]} ID={row[0]}")
    
    for v in views:
        if v not in ds_ids:
            sadb.session.execute(text("INSERT INTO tables (table_name, database_id, schema_perm, perm) VALUES (:name, :did, :perm, :perm2)"), {"name": v, "did": mysql.id, "perm": f"[Budget MySQL].[{v}](id:0)", "perm2": f"[Budget MySQL].[{v}](id:0)"})
            sadb.session.commit()
            result = sadb.session.execute(text("SELECT id FROM tables WHERE table_name=:name AND database_id=:did"), {"name": v, "did": mysql.id})
            row = result.fetchone()
            if row:
                ds_ids[v] = row[0]
                print(f"   + {v} ID={ds_ids[v]}")

print(f"   Total: {len(ds_ids)}")

# Step 3: Charts
print("\n3. CHARTS")
clist = []
cfgs = [
    ("Revenue by Year","v_revenue_by_year","echarts_timeseries_bar",{"x_axis":"year","metrics":["total_revenue"],"groupby":[],"row_limit":1000,"color_scheme":"supersetColors"}),
    ("Revenue by Agency","v_revenue_by_agency","pie",{"groupby":["agency_name"],"metrics":[{"label":"Revenue","expressionType":"SIMPLE","column":{"column_name":"total_revenue"},"aggregate":"SUM"}],"row_limit":100,"color_scheme":"supersetColors"}),
    ("Consolidation Status","v_consolidation_status","pie",{"groupby":["status_label"],"metrics":[{"label":"Count","expressionType":"SQL","sqlExpression":"COUNT(*)"}],"row_limit":100,"color_scheme":"supersetColors"}),
    ("Projections vs History","v_projections_vs_history","table",{"all_columns":["budget_line_code","budget_line_name","data_type","year","amount"],"row_limit":200}),
    ("Budget Line Stats","v_rubrique_stats","table",{"all_columns":["budget_line_code","budget_line_name","agency_name","history_count","avg_reliability"],"row_limit":200}),
    ("Agency Performance","v_agency_performance","table",{"all_columns":["agency_code","agency_name","total_budget_lines","total_historical_revenue","avg_reliability"],"row_limit":50}),
    ("Growth Analysis","v_growth_analysis","table",{"all_columns":["budget_line_code","current_year","current_amount","growth_rate_pct"],"row_limit":300}),
    ("Factor Trends","v_factor_trends","table",{"all_columns":["factor_name","budget_line_name","year","value"],"row_limit":300}),
]

for name,view,viz,params in cfgs:
    if view not in ds_ids:
        continue
    sl = sadb.session.query(Slice).filter_by(slice_name=name).first()
    if not sl:
        params["datasource"] = f"{ds_ids[view]}__table"
        params["viz_type"] = viz
        sl = Slice(slice_name=name, datasource_id=ds_ids[view], datasource_type="table", viz_type=viz, params=json.dumps(params))
        sadb.session.add(sl)
        sadb.session.commit()
        print(f"   + {name} ID={sl.id}")
    else:
        print(f"   = {name} ID={sl.id}")
    clist.append(sl)

# Step 4: Dashboard
print("\n4. DASHBOARD")
dash = sadb.session.query(Dashboard).filter_by(slug="budget-projections").first()
if not dash and clist:
    pos = {"DASHBOARD_VERSION_KEY":"v2","ROOT_ID":{"type":"ROOT","id":"ROOT_ID","children":["GRID_ID"]},"GRID_ID":{"type":"GRID","id":"GRID_ID","children":[],"parents":["ROOT_ID"]},"HEADER_ID":{"type":"HEADER","id":"HEADER_ID","meta":{"text":"Budget Projections BI"}}}
    for i, sl in enumerate(clist):
        r = f"ROW-{i}"; c = f"CHART-{i}"
        pos["GRID_ID"]["children"].append(r)
        pos[r] = {"type":"ROW","id":r,"children":[c],"parents":["ROOT_ID","GRID_ID"],"meta":{"background":"BACKGROUND_TRANSPARENT"}}
        pos[c] = {"type":"CHART","id":c,"children":[],"parents":["ROOT_ID","GRID_ID",r],"meta":{"width":12,"height":50,"chartId":sl.id,"sliceName":sl.slice_name}}
    dash = Dashboard(dashboard_title="Budget Projections BI",slug="budget-projections",position_json=json.dumps(pos),published=True)
    dash.slices = clist
    sadb.session.add(dash)
    sadb.session.commit()
    print(f"   + Dashboard ID={dash.id}")
elif dash:
    print(f"   = Dashboard exists ID={dash.id}")

if dash:
    print(f"\nDONE! URL: /superset/dashboard/{dash.id}/")
