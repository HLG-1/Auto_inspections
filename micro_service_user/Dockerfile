FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
  && rm -rf /var/lib/apt/lists/*
RUN python -m pip install --upgrade pip && \
    pip install --no-cache-dir --retries 5 --timeout 180 \
      fastapi uvicorn sqlalchemy psycopg2-binary "passlib[bcrypt]"
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

RUN python -m pip install --upgrade pip && \
    pip install --no-cache-dir --retries 5 --timeout 180 \
      fastapi uvicorn sqlalchemy psycopg2-binary "passlib[bcrypt]" "python-jose[cryptography]" "bcrypt<4"