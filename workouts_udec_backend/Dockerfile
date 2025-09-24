FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd -m appuser
USER appuser

EXPOSE 8000

USER root

RUN chown -R appuser alembic app
RUN chown -R appuser:appuser alembic app

RUN apt-get update && apt-get install -y curl dos2unix && rm -rf /var/lib/apt/lists/*

RUN chmod +x run.sh
RUN dos2unix run.sh

USER appuser

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD curl --fail http://localhost:8000/docs || exit 1

CMD ["./run.sh"]
