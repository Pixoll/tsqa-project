#!/bin/sh
mkdir -p alembic/versions

alembic upgrade head || {
  echo "Alembic failed, creating tables with SQLAlchemy fallback..."
  python3 - <<'PY'
from app.db.session import engine
from app.db.base import create_tables
create_tables(engine)
print("create_all executed")
PY
}

python3 create_admin.py || true

exec uvicorn main:app --host 0.0.0.0 --port 8000