#!/bin/bash
set -e

echo "================================================"
echo "  Budget Projections - Superset Bootstrap"
echo "================================================"

# Wait for PostgreSQL to be ready (using python since nc is not available)
echo "Waiting for PostgreSQL..."
until python3 -c "import socket; s = socket.socket(); s.settimeout(2); s.connect(('superset-db', 5432)); s.close(); print('OK')" 2>/dev/null; do
  echo "  PostgreSQL not ready, waiting..."
  sleep 2
done
echo "PostgreSQL is ready!"

# Wait for Redis
echo "Waiting for Redis..."
until python3 -c "import socket; s = socket.socket(); s.settimeout(2); s.connect(('superset-redis', 6379)); s.close(); print('OK')" 2>/dev/null; do
  echo "  Redis not ready, waiting..."
  sleep 2
done
echo "Redis is ready!"

# Initialize the database (migrate)
echo "Initializing Superset database..."
superset db upgrade

# Create admin user if not exists
echo "Creating admin user..."
superset fab create-admin \
  --username admin \
  --firstname Admin \
  --lastname Budget \
  --email admin@budget.ci \
  --password admin123 \
  2>/dev/null || echo "Admin user already exists"

# Initialize default roles and permissions
echo "Setting up roles..."
superset init

# Import the MySQL database connection via Python
echo "Setting up MySQL database connection..."
python3 -c "
from superset.app import create_app
from superset.models.core import Database
from superset.extensions import db as sadb

app = create_app()
with app.app_context():
    existing = sadb.session.query(Database).filter_by(database_name='Budget Projection MySQL').first()
    if not existing:
        database = Database(
            database_name='Budget Projection MySQL',
            sqlalchemy_uri='mysql://root:12345@host.docker.internal:3307/budget_projection',
            expose_in_sqllab=True,
            allow_run_async=True,
            allow_ctas=False,
            allow_cvas=False,
        )
        sadb.session.add(database)
        sadb.session.commit()
        print('MySQL database connection created successfully!')
    else:
        print('MySQL database connection already exists.')
" 2>/dev/null || echo "Database setup completed (may already exist)"

echo "================================================"
echo "  Superset is starting on port 8088"
echo "  Login: admin / admin123"
echo "================================================"

# Start Superset
superset run -h 0.0.0.0 -p 8088 --with-threads --reload
