#!/bin/bash
# Script pour démarrer le microservice OCR manuellement

cd micro_service_ocr
echo "🚀 Démarrage du microservice OCR..."

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 n'est pas installé"
    exit 1
fi

# Installer les dépendances si nécessaire
if [ ! -d "venv" ]; then
    echo "📦 Création de l'environnement virtuel..."
    python3 -m venv venv
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

echo "📦 Installation des dépendances..."
pip install -q fastapi uvicorn sqlalchemy psycopg2-binary requests pillow pdf2image

# Note: EasyOCR nécessite PyTorch qui est lourd à installer
# Pour le développement, on peut utiliser une version simplifiée
echo "⚠️  Note: EasyOCR nécessite PyTorch. Pour un démarrage rapide, utilisez Docker."

echo "🚀 Démarrage du serveur OCR sur le port 8008..."
uvicorn main:app --host 0.0.0.0 --port 8008 --reload

