import json
from sqlalchemy import text, create_engine, inspect as sqla_inspect
from superset.models.core import Database
from superset.models.slice import Slice
from superset.extensions import db as sadb

# 1. Sync columns for all datasets
print("1. SYNCING COLUMNS")
mysql = sadb.session.query(Database).first()
print(f"DB: {mysql.database_name}")

eng = create_engine(mysql.sqlalchemy_uri)
insp = sqla_inspect(eng)

result = sadb.session.execute(text("SELECT id, table_name FROM tables WHERE database_id = :did"), {"did": mysql.id})
datasets = result.fetchall()

for tid, tname in datasets:
    print(f"\n  [{tname}] (ID={tid})")
    try:
        cols = insp.get_columns(tname)
        for col in cols:
            cn = col['name']
            ct = str(col.get('type', 'VARCHAR'))
            is_num = any(t in ct.upper() for t in ['INT','FLOAT','DOUBLE','DECIMAL','BIGINT','NUMERIC'])
            # Check if column exists
            ex = sadb.session.execute(text("SELECT id FROM table_columns WHERE table_id = :tid AND column_name = :cn"), {"tid": tid, "cn": cn}).fetchone()
            if not ex:
                sadb.session.execute(text(
                    "INSERT INTO table_columns (table_id, column_name, type, is_dttm, groupby, filterable, is_active) "
                    "VALUES (:tid, :cn, :ct, 0, 1, 1, 1)"
                ), {"tid": tid, "cn": cn, "ct": ct})
                print(f"    +col: {cn}")
            # Add metric for numeric
            if is_num:
                me = sadb.session.execute(text("SELECT id FROM sql_metrics WHERE table_id = :tid AND metric_name = :mn"), {"tid": tid, "mn": cn}).fetchone()
                if not me:
                    sadb.session.execute(text(
                        "INSERT INTO sql_metrics (table_id, metric_name, metric_type, expression, verbose_name) "
                        "VALUES (:tid, :mn, 'metric', :expr, :vn)"
                    ), {"tid": tid, "mn": cn, "expr": f"SUM(`{cn}`)", "vn": cn.replace('_', ' ').title()})
                    print(f"    +metric: {cn}")
        sadb.session.commit()
    except Exception as e:
        print(f"    ERR: {e}")
        sadb.session.rollback()

# 2. Update chart params to use SQL expressions
print("\n2. UPDATING CHARTS")
charts = sadb.session.query(Slice).all()
for sl in charts:
    params = json.loads(sl.params) if sl.params else {}
    ds_id = sl.datasource_id
    updated = False
    
    # Fix metrics to use SQL expressions
    if "metrics" in params:
        new_metrics = []
        for m in params["metrics"]:
            if isinstance(m, str):
                # Convert string metric to SQL expression
                new_metrics.append({"label": m.replace('_', ' ').title(), "expressionType": "SQL", "sqlExpression": f"SUM(`{m}`)"})
                updated = True
            elif isinstance(m, dict) and m.get("expressionType") == "SIMPLE":
                col = m.get("column", {}).get("column_name", "")
                agg = m.get("aggregate", "SUM")
                new_metrics.append({"label": m.get("label", col), "expressionType": "SQL", "sqlExpression": f"{agg}(`{col}`)"})
                updated = True
            else:
                new_metrics.append(m)
        params["metrics"] = new_metrics
    
    if updated:
        params["datasource"] = f"{ds_id}__table"
        sl.params = json.dumps(params)
        sadb.session.commit()
        print(f"  Updated: {sl.slice_name}")
    else:
        print(f"  OK: {sl.slice_name}")

print("\nDONE!")
