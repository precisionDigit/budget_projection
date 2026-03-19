from superset.models.core import Database
from superset.extensions import db as sadb
from sqlalchemy import text, create_engine, inspect as sqla_inspect

mysql = sadb.session.query(Database).first()
print(f"DB: {mysql.database_name} ID={mysql.id}")
uri = mysql.sqlalchemy_uri
print(f"URI: {uri}")

# Create direct engine
eng = create_engine(uri)
insp = sqla_inspect(eng)

# Get all datasets
result = sadb.session.execute(text("SELECT id, table_name FROM tables WHERE database_id = :did"), {"did": mysql.id})
rows = result.fetchall()
print(f"Datasets: {len(rows)}")

for tid, tname in rows:
    print(f"\n  [{tname}] (ID={tid})")
    try:
        cols = insp.get_columns(tname)
        for col in cols:
            cn = col['name']
            ct = str(col.get('type', 'VARCHAR'))
            # Insert column
            ex = sadb.session.execute(text("SELECT id FROM table_columns WHERE table_id=:tid AND column_name=:cn"), {"tid": tid, "cn": cn}).fetchone()
            if not ex:
                is_num = any(t in ct.upper() for t in ['INT','FLOAT','DOUBLE','DECIMAL','BIGINT','NUMERIC'])
                sadb.session.execute(text("INSERT INTO table_columns (table_id, column_name, type, is_dttm, groupby, filterable, is_active) VALUES (:tid,:cn,:ct,:dttm,:gb,:ft,1)"), {"tid": tid, "cn": cn, "ct": ct, "dttm": 0, "gb": 1, "ft": 1})
                print(f"    +col {cn} ({ct})")
                # Add metric for numeric columns
                if is_num:
                    me = sadb.session.execute(text("SELECT id FROM sql_metrics WHERE table_id=:tid AND metric_name=:mn"), {"tid": tid, "mn": cn}).fetchone()
                    if not me:
                        sadb.session.execute(text("INSERT INTO sql_metrics (table_id, metric_name, metric_type, expression, verbose_name) VALUES (:tid,:mn,'metric',:expr,:vn)"), {"tid": tid, "mn": cn, "expr": f"SUM({cn})", "vn": cn.replace('_',' ').title()})
                        print(f"    +metric {cn}")
            else:
                print(f"    =col {cn}")
        sadb.session.commit()
    except Exception as e:
        print(f"    ERR: {e}")
        sadb.session.rollback()

print("\nDONE!")
