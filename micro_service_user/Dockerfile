FROM python:3.11-slim

WORKDIR /app

# Installer les dépendances système
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copier les fichiers de dépendances
COPY requirements.txt .

# Installer les dépendances Python avec gestion des erreurs réseau
RUN pip install --no-cache-dir \
    --retries 10 \
    --timeout 100 \
    -i https://pypi.org/simple \
    -r requirements.txt \
    passlib[bcrypt] \
    python-jose[cryptography] \
    "bcrypt<4"

# Copier le code de l'application
COPY . .

# Définir les variables d'environnement
ENV PYTHONPATH="/app"

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]