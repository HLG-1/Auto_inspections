#!/bin/bash
# Script d'entrée pour installer les dépendances au démarrage
# Nécessaire car le volume monté écrase les packages installés dans l'image

echo "📦 Installation des dépendances Python de base..."
pip install --no-cache-dir --retries 5 --timeout 120 \
  fastapi uvicorn sqlalchemy psycopg2-binary requests pillow pdf2image || true

echo "📦 Vérification de PyTorch..."
python -c "import torch" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📦 Installation de PyTorch (cela peut prendre plusieurs minutes)..."
    pip install --no-cache-dir --retries 5 --timeout 120 \
      --extra-index-url https://download.pytorch.org/whl/cpu \
      torch==2.4.1+cpu torchvision==0.19.1+cpu || true
else
    echo "✅ PyTorch déjà installé"
fi

echo "📦 Vérification d'EasyOCR..."
python -c "import easyocr" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📦 Installation d'EasyOCR..."
    pip install --no-cache-dir --retries 5 --timeout 120 \
      easyocr opencv-python-headless || true
else
    echo "✅ EasyOCR déjà installé"
fi

echo "🚀 Démarrage du serveur OCR..."
exec uvicorn main:app --host 0.0.0.0 --port 8008 --reload

