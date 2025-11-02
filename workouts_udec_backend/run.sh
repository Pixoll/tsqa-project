#!/bin/sh
set -e

mkdir -p alembic/versions

echo "Running alembic upgrade head (best-effort)..."

if alembic upgrade head; then
  echo "Alembic upgrade head succeeded."
else
  echo "Alembic upgrade failed, will try create_all fallback."
fi

echo "Running SQLAlchemy create_all fallback (safe for dev)..."
python3 - <<'PY'
try:
    from app.db.session import engine
    from app.db.base import create_tables
    create_tables(engine)
    print("create_all executed successfully.")
except Exception as e:
    import sys
    print("create_all failed:", e)
    sys.exit(0)  # no bloquear el arranque; dejar que la app arranque para más debugging
PY

echo "Ensure admin user exists (create_admin.py)..."

python3 create_admin.py || echo "create_admin.py failed or admin already exists."

echo "Starting uvicorn..."
exec uvicorn main:app --host 0.0.0.0 --port 8000