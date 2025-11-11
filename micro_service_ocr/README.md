# Microservice OCR

Ce microservice traite les cartes grises avec OCR pour extraire automatiquement les informations des véhicules.

## Démarrage

### Option 1: Avec Docker (Recommandé)

```bash
# Depuis le répertoire racine
docker-compose up ocr_service
```

### Option 2: Manuellement

#### Windows:
```bash
start_ocr_service.bat
```

#### Linux/Mac:
```bash
chmod +x start_ocr_service.sh
./start_ocr_service.sh
```

### Option 3: Directement avec Python

```bash
cd micro_service_ocr
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy psycopg2-binary requests pillow pdf2image
# Note: EasyOCR nécessite PyTorch (installation longue)
pip install torch torchvision easyocr opencv-python-headless
uvicorn main:app --host 0.0.0.0 --port 8008 --reload
```

## Vérification

Une fois démarré, le service est accessible sur:
- API: http://localhost:8008
- Health check: http://localhost:8008/health
- Documentation: http://localhost:8008/docs

## Configuration

Le service utilise la base de données partagée définie dans `shared/database.py`.

## Note importante

EasyOCR télécharge les modèles au premier lancement (peut prendre plusieurs minutes).
Le traitement OCR peut prendre 10-30 secondes par image.

