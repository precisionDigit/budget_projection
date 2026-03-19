import os

# -------------------------------------------------------------------
# Superset Configuration for Budget Projection BI Integration
# -------------------------------------------------------------------

# Secret key (also set in docker-compose.yml)
SECRET_KEY = os.environ.get("SUPERSET_SECRET_KEY", "budget_projection_superset_secret_key_2026")

# Metadata database (PostgreSQL)
SQLALCHEMY_DATABASE_URI = "postgresql://superset:superset@superset-db:5432/superset"

# Redis for cache and Celery
CACHE_CONFIG = {
    "CACHE_TYPE": "RedisCache",
    "CACHE_DEFAULT_TIMEOUT": 300,
    "CACHE_KEY_PREFIX": "superset_",
    "CACHE_REDIS_HOST": "superset-redis",
    "CACHE_REDIS_PORT": 6379,
    "CACHE_REDIS_DB": 1,
}

# -------------------------------------------------------------------
# Embedding & CORS Configuration
# -------------------------------------------------------------------

# Enable iframe embedding
ENABLE_CORS = True
CORS_OPTIONS = {
    "supports_credentials": True,
    "allow_headers": ["*"],
    "resources": ["*"],
    "origins": [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
}

# Disable Talisman CSP to allow iframe embedding
TALISMAN_ENABLED = False

# Allow embedding in iframes
HTTP_HEADERS = {
    "X-Frame-Options": "ALLOWALL",
}

# Enable guest token for anonymous dashboard access
GUEST_ROLE_NAME = "Public"
GUEST_TOKEN_JWT_SECRET = SECRET_KEY
GUEST_TOKEN_JWT_ALGO = "HS256"
GUEST_TOKEN_HEADER_NAME = "X-GuestToken"

# Public role permissions (allow reading dashboards without login)
PUBLIC_ROLE_LIKE = "Gamma"

# Allow unauthenticated users to access dashboards (required for iframe embedding)
AUTH_ROLE_PUBLIC = "Public"
WTF_CSRF_ENABLED = False

# Feature flags
FEATURE_FLAGS = {
    "EMBEDDED_SUPERSET": True,
    "ENABLE_TEMPLATE_PROCESSING": True,
    "DASHBOARD_CROSS_FILTERS": True,
    "DASHBOARD_NATIVE_FILTERS": True,
    "ALERT_REPORTS": False,
}

# -------------------------------------------------------------------
# UI Customization
# -------------------------------------------------------------------
APP_NAME = "Budget Projections BI"
APP_ICON = "/static/assets/images/superset-logo-horiz.png"

# Default language
BABEL_DEFAULT_LOCALE = "en"

# Row limit for SQL queries
ROW_LIMIT = 50000
SQL_MAX_ROW = 100000
