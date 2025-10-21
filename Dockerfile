FROM python:3.11-slim

WORKDIR /app
COPY . .

# Installer les dépendances système nécessaires à psycopg2 et SQLAlchemy
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Mettre à jour pip et installer les dépendances Python
RUN pip install --upgrade pip \
    && pip install fastapi uvicorn sqlalchemy psycopg2-binary

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
