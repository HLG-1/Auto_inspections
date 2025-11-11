@echo off
REM Script pour démarrer le microservice OCR manuellement sur Windows

cd micro_service_ocr
echo 🚀 Démarrage du microservice OCR...

REM Vérifier si Python est installé
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python n'est pas installé
    exit /b 1
)

REM Créer l'environnement virtuel si nécessaire
if not exist "venv" (
    echo 📦 Création de l'environnement virtuel...
    python -m venv venv
)

REM Activer l'environnement virtuel
call venv\Scripts\activate.bat

echo 📦 Installation des dépendances...
pip install -q fastapi uvicorn sqlalchemy psycopg2-binary requests pillow pdf2image

echo ⚠️  Note: EasyOCR nécessite PyTorch. Pour un démarrage rapide, utilisez Docker.
echo 🚀 Démarrage du serveur OCR sur le port 8008...
uvicorn main:app --host 0.0.0.0 --port 8008 --reload

