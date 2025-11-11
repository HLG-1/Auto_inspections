FROM python:3.11-slim
WORKDIR /app

# Installer les dépendances système nécessaires
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*

# Installer pip et les dépendances Python de base
RUN python -m pip install --upgrade pip

# Copier d'abord les fichiers de configuration
COPY requirements.txt* ./

# Installer les dépendances Python de base (sans PyTorch/EasyOCR pour accélérer le build)
RUN pip install --no-cache-dir --retries 5 --timeout 120 \
      fastapi uvicorn sqlalchemy psycopg2-binary requests pillow pdf2image || true

# Copier le reste des fichiers
COPY . .

# Rendre le script d'entrée exécutable
RUN chmod +x entrypoint.sh

EXPOSE 8008

# Utiliser le script d'entrée qui installera PyTorch/EasyOCR si nécessaire
ENTRYPOINT ["/bin/bash", "/app/entrypoint.sh"]