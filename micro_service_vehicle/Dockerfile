FROM python:3.11-slim
WORKDIR /app
COPY . .
# Install system dependencies required for psycopg2
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
  && rm -rf /var/lib/apt/lists/*
# Upgrade pip and install Python deps with retries/timeout and no cache
RUN python -m pip install --upgrade pip && \
    pip install --no-cache-dir --retries 5 --timeout 180 \
      fastapi uvicorn sqlalchemy psycopg2-binary
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
