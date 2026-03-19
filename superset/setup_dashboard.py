import json
from superset.app import create_app
from superset.connectors.sqla.models import SqlaTable
from superset.models.core import Database
from superset.models.dashboard import Dashboard
from superset.models.slice import Slice
from superset.extensions import db as sadb

app = create_app()

with app.app_context():
    # 1. Create/get MySQL database connection
    print("1. Setting up MySQL connection...")
    mysql_db = sadb.session.query(Database).filter_by(database_name="Budget Projection MySQL").first()
    if not mysql_db:
        mysql_db = Database(
            database_name="Budget Projection MySQL",
            sqlalchemy_uri="mysql+pymysql://root:12345@host.docker.internal:3307/budget_projection",
            expose_in_sqllab=True,
        )
        sadb.session.add(mysql_db)
        sadb.session.commit()
        print(f"   Created MySQL connection (ID: {mysql_db.id})")
    else:
        print(f"   MySQL connection exists (ID: {mysql_db.id})")

    # 2. Create datasets from views
    print("2. Creating datasets...")
    views = [
        "v_revenue_by_year",
        "v_revenue_by_agency", 
        "v_projections_vs_history",
        "v_rubrique_stats",
        "v_factor_trends",
        "v_consolidation_status",
        "v_growth_analysis",
        "v_agency_performance",
    ]
    
    datasets = {}
    for view_name in views:
        ds = sadb.session.query(SqlaTable).filter_by(table_name=view_name, database_id=mysql_db.id).first()
        if not ds:
            ds = SqlaTable(
                table_name=view_name,
                database_id=mysql_db.id,
                schema="budget_projection",
            )
            sadb.session.add(ds)
            sadb.session.commit()
            # Fetch metadata
            try:
                ds.fetch_metadata()
                sadb.session.commit()
            except Exception as e:
                print(f"   Warning fetching metadata for {view_name}: {e}")
            print(f"   Created dataset: {view_name} (ID: {ds.id})")
        else:
            print(f"   Dataset exists: {view_name} (ID: {ds.id})")
        datasets[view_name] = ds

    # 3. Create charts
    print("3. Creating charts...")
    charts = []
    
    chart_configs = [
        {
            "name": "Total Revenue by Year",
            "view": "v_revenue_by_year",
            "viz_type": "echarts_timeseries_bar",
            "params": {
                "viz_type": "echarts_timeseries_bar",
                "x_axis": "year",
                "time_grain_sqla": "P1Y",
                "metrics": ["total_revenue"],
                "groupby": [],
                "row_limit": 1000,
                "color_scheme": "supersetColors",
                "show_legend": True,
            }
        },
        {
            "name": "Revenue by Agency",
            "view": "v_revenue_by_agency",
            "viz_type": "pie",
            "params": {
                "viz_type": "pie",
                "groupby": ["agency_name"],
                "metrics": ["total_revenue"],
                "row_limit": 100,
                "color_scheme": "supersetColors",
                "show_legend": True,
                "show_labels": True,
            }
        },
        {
            "name": "Projections vs Historical",
            "view": "v_projections_vs_history",
            "viz_type": "table",
            "params": {
                "viz_type": "table",
                "all_columns": ["budget_line_code", "budget_line_name", "agency_name", "data_type", "year", "amount", "reliability", "status"],
                "row_limit": 500,
                "page_length": 25,
                "include_search": True,
            }
        },
        {
            "name": "Budget Line Statistics",
            "view": "v_rubrique_stats",
            "viz_type": "table",
            "params": {
                "viz_type": "table",
                "all_columns": ["budget_line_code", "budget_line_name", "agency_name", "budget_line_type", "history_count", "projection_count", "avg_reliability", "max_historical_revenue"],
                "row_limit": 200,
                "page_length": 25,
                "include_search": True,
            }
        },
        {
            "name": "Agency Performance",
            "view": "v_agency_performance",
            "viz_type": "table",
            "params": {
                "viz_type": "table",
                "all_columns": ["agency_code", "agency_name", "total_budget_lines", "lines_with_history", "lines_with_projections", "total_historical_revenue", "avg_reliability"],
                "row_limit": 50,
                "page_length": 25,
                "include_search": True,
            }
        },
        {
            "name": "Revenue Growth Analysis",
            "view": "v_growth_analysis",
            "viz_type": "table",
            "params": {
                "viz_type": "table",
                "all_columns": ["budget_line_code", "budget_line_name", "agency_name", "current_year", "current_amount", "previous_amount", "growth_rate_pct"],
                "row_limit": 500,
                "page_length": 25,
                "include_search": True,
            }
        },
        {
            "name": "Consolidation Status",
            "view": "v_consolidation_status",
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
        {
            "name": "Factor Value Trends",
            "view": "v_factor_trends",
            "viz_type": "table",
            "params": {
                "viz_type": "table",
                "all_columns": ["factor_code", "factor_name", "unit", "budget_line_name", "year", "value", "source"],
                "row_limit": 500,
                "page_length": 25,
                "include_search": True,
            }
        },
    ]

    for cfg in chart_configs:
        view_name = cfg["view"]
        if view_name not in datasets:
            print(f"   Skipping {cfg['name']} - no dataset")
            continue
        
        ds = datasets[view_name]
        existing = sadb.session.query(Slice).filter_by(slice_name=cfg["name"]).first()
        if existing:
            print(f"   Chart exists: {cfg['name']} (ID: {existing.id})")
            charts.append(existing)
            continue
        
        params = cfg["params"]
        params["datasource"] = f"{ds.id}__table"
        
        slc = Slice(
            slice_name=cfg["name"],
            datasource_id=ds.id,
            datasource_type="table",
            viz_type=cfg["viz_type"],
            params=json.dumps(params),
        )
        sadb.session.add(slc)
        sadb.session.commit()
        charts.append(slc)
        print(f"   Created chart: {cfg['name']} (ID: {slc.id})")

    # 4. Create Dashboard
    print("4. Creating dashboard...")
    existing_dash = sadb.session.query(Dashboard).filter_by(slug="budget-projections").first()
    if existing_dash:
        print(f"   Dashboard exists: {existing_dash.dashboard_title} (ID: {existing_dash.id})")
    else:
        positions = {
            "DASHBOARD_VERSION_KEY": "v2",
            "ROOT_ID": {"type": "ROOT", "id": "ROOT_ID", "children": ["GRID_ID"]},
            "GRID_ID": {"type": "GRID", "id": "GRID_ID", "children": [], "parents": ["ROOT_ID"]},
            "HEADER_ID": {"type": "HEADER", "id": "HEADER_ID", "meta": {"text": "Budget Projections BI"}}
        }
        
        for i, slc in enumerate(charts):
            row_id = f"ROW-row-{i}"
            chart_id = f"CHART-chart-{i}"
            positions["GRID_ID"]["children"].append(row_id)
            positions[row_id] = {
                "type": "ROW", "id": row_id,
                "children": [chart_id],
                "parents": ["ROOT_ID", "GRID_ID"],
                "meta": {"background": "BACKGROUND_TRANSPARENT"}
            }
            positions[chart_id] = {
                "type": "CHART", "id": chart_id,
                "children": [],
                "parents": ["ROOT_ID", "GRID_ID", row_id],
                "meta": {
                    "width": 12, "height": 50,
                    "chartId": slc.id,
                    "sliceName": slc.slice_name
                }
            }

        dash = Dashboard(
            dashboard_title="Budget Projections BI",
            slug="budget-projections",
            position_json=json.dumps(positions),
            published=True,
        )
        dash.slices = charts
        sadb.session.add(dash)
        sadb.session.commit()
        print(f"   Created dashboard: {dash.dashboard_title} (ID: {dash.id})")

    print("\n=== DONE ===")
    print(f"Total charts: {len(charts)}")
