#!/bin/sh

set -e

alembic upgrade head
python3 create_admin.py
uvicorn main:app --host 0.0.0.0 --port 8000
