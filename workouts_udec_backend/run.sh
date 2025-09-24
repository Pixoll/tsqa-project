#!/bin/sh

mkdir -p alembic/versions

if [ -z "$( ls -A 'alembic/versions' )" ]; then
  alembic revision --autogenerate -m "Initial migration"
  alembic upgrade head
  python3 create_admin.py
fi

uvicorn main:app --host 0.0.0.0 --port 8000
