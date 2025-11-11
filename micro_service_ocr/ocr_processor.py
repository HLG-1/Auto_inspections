"""
Module de traitement OCR pour les cartes grises françaises
Utilise EasyOCR pour extraire le texte et parse les données
"""
import easyocr
import cv2
import numpy as np
import re
from typing import Dict, Optional
import requests
from io import BytesIO
from PIL import Image
import pdf2image

# Initialiser EasyOCR une seule fois (coûteux en mémoire)
reader = None

def get_reader():
    """Initialise et retourne le lecteur EasyOCR (singleton)"""
    global reader
    if reader is None:
        # Support français et anglais
        reader = easyocr.Reader(['fr', 'en'], gpu=False)
    return reader

def download_image(url: str) -> Optional[np.ndarray]:
    """
    Télécharge une image depuis une URL
    Retourne un array numpy pour OpenCV
    """
    try:
        # Si c'est une URL locale (commence par /)
        if url.startswith('/'):
            # Construire le chemin complet
            import os
            from pathlib import Path
            # Supposons que le fichier est dans public/uploads
            base_path = Path(__file__).parent.parent.parent / 'public'
            file_path = base_path / url.lstrip('/')
            
            if not file_path.exists():
                # Essayer depuis le répertoire de travail
                file_path = Path('public') / url.lstrip('/')
            
            if file_path.exists():
                img = cv2.imread(str(file_path))
                if img is not None:
                    return img
                else:
                    print(f"⚠️ Impossible de lire l'image: {file_path}")
            else:
                print(f"⚠️ Fichier non trouvé: {file_path}")
            return None
        
        # URL HTTP/HTTPS
        print(f"📥 [OCR] Téléchargement depuis: {url}")
        response = requests.get(url, timeout=60, stream=True)
        response.raise_for_status()
        
        content = response.content
        content_type = response.headers.get('content-type', '').lower()
        
        # Détecter si c'est un PDF
        if url.lower().endswith('.pdf') or 'application/pdf' in content_type:
            print("📄 [OCR] Détection PDF, conversion en image...")
            try:
                images = pdf2image.convert_from_bytes(content, dpi=300)
                if images:
                    # Prendre la première page
                    img_array = np.array(images[0])
                    img = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)
                    print("✅ [OCR] PDF converti en image")
                    return img
            except Exception as e:
                print(f"⚠️ [OCR] Erreur lors de la conversion PDF: {e}")
                return None
        
        # Image normale
        print("🖼️ [OCR] Traitement de l'image...")
        try:
            img_pil = Image.open(BytesIO(content))
            # Convertir en RGB si nécessaire
            if img_pil.mode != 'RGB':
                img_pil = img_pil.convert('RGB')
            img_array = np.array(img_pil)
            
            if len(img_array.shape) == 2:  # Grayscale
                img = cv2.cvtColor(img_array, cv2.COLOR_GRAY2BGR)
            else:
                img = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)
            print(f"✅ [OCR] Image chargée: {img.shape}")
            return img
        except Exception as e:
            print(f"⚠️ [OCR] Erreur lors du traitement de l'image: {e}")
            return None
    except Exception as e:
        print(f"❌ [OCR] Erreur lors du téléchargement: {e}")
        import traceback
        traceback.print_exc()
        return None

def preprocess_image(img: np.ndarray) -> np.ndarray:
    """
    Prétraite l'image pour améliorer la qualité OCR
    """
    # Convertir en niveaux de gris
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Améliorer le contraste
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
    enhanced = clahe.apply(gray)
    
    # Réduire le bruit
    denoised = cv2.fastNlMeansDenoising(enhanced, h=10)
    
    # Binarisation adaptative
    binary = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY, 11, 2
    )
    
    return binary

def extract_text_with_ocr(img: np.ndarray) -> str:
    """
    Extrait tout le texte de l'image avec EasyOCR
    """
    try:
        reader = get_reader()
        results = reader.readtext(img)
        
        # Combiner tous les textes détectés
        full_text = '\n'.join([result[1] for result in results])
        return full_text
    except Exception as e:
        print(f"❌ Erreur lors de l'extraction OCR: {e}")
        return ""

def parse_carte_grise(text: str) -> Dict[str, Optional[str]]:
    """
    Parse le texte extrait pour identifier les champs de la carte grise française
    
    Format de la carte grise française:
    - A: Numéro d'immatriculation
    - B: Date de première immatriculation
    - C: Nom et prénom ou raison sociale du titulaire
    - D: Nom et prénom ou raison sociale du propriétaire
    - E: Numéro d'identification (VIN)
    - F: Masse en charge maximale techniquement admissible
    - G: Masse du véhicule en service
    - H: Durée de validité
    - I: Date de mise en circulation
    - J: Catégorie du véhicule
    - K: Numéro de réception
    - P: Energie
    - Q: Rapport puissance/masse
    - S: Nombre de places assises
    - U: Niveau sonore
    - V: Emissions CO2
    - X: Date de visite technique
    - Y: Montant de la taxe
    - Z: Mentions spéciales
    """
    parsed = {
        "vehicleName": None,
        "registrationNumber": None,
        "brand": None,
        "model": None,
        "year": None,
        "vin": None,
        "color": None,
        "fuelType": None,
        "power": None,
        "firstRegistrationDate": None,
        "ownerName": None,
        "address": None,
    }
    
    text_upper = text.upper()
    lines = text.split('\n')
    
    # Recherche du numéro d'immatriculation (format: AB-123-CD ou AB123CD)
    registration_pattern = r'([A-Z]{2}[- ]?[0-9]{3}[- ]?[A-Z]{2})|([0-9]{1,4}[A-Z]{2}[0-9]{2,3})'
    registration_match = re.search(registration_pattern, text)
    if registration_match:
        parsed["registrationNumber"] = registration_match.group(0).replace(' ', '-')
    
    # Recherche du VIN (17 caractères alphanumériques)
    vin_pattern = r'\b([A-HJ-NPR-Z0-9]{17})\b'
    vin_match = re.search(vin_pattern, text)
    if vin_match:
        parsed["vin"] = vin_match.group(1)
    
    # Recherche de l'année (4 chiffres entre 1900 et 2100)
    year_pattern = r'\b(19[0-9]{2}|20[0-9]{2})\b'
    year_matches = re.findall(year_pattern, text)
    if year_matches:
        # Prendre la plus récente
        parsed["year"] = max(year_matches)
    
    # Recherche de la date (format DD/MM/YYYY ou DD-MM-YYYY)
    date_pattern = r'\b([0-9]{1,2}[-/][0-9]{1,2}[-/](19|20)[0-9]{2})\b'
    date_matches = re.findall(date_pattern, text)
    if date_matches:
        parsed["firstRegistrationDate"] = date_matches[0][0].replace('-', '/')
    
    # Recherche de la puissance (CV, kW, ch)
    power_patterns = [
        r'(\d+)\s*(CV|CH|kW|KW)',
        r'PUISSANCE[:\s]*(\d+)',
        r'P\.\s*NETTE[:\s]*(\d+)',
    ]
    for pattern in power_patterns:
        power_match = re.search(pattern, text_upper, re.IGNORECASE)
        if power_match:
            parsed["power"] = power_match.group(1) + " CV"
            break
    
    # Recherche du type de carburant
    fuel_keywords = {
        'essence': ['ESSENCE', 'PETROL', 'BENZINE', 'SP95', 'SP98', 'E10', 'E85'],
        'diesel': ['DIESEL', 'GAZOLE', 'GASOIL', 'B7', 'B10'],
        'electrique': ['ELECTRIQUE', 'ELECTRIC', 'ELECTRICITE'],
        'hybride': ['HYBRIDE', 'HYBRID'],
        'gpl': ['GPL', 'LPG'],
    }
    for fuel_type, keywords in fuel_keywords.items():
        if any(keyword in text_upper for keyword in keywords):
            parsed["fuelType"] = fuel_type.capitalize()
            break
    
    # Recherche de la marque (mots communs de marques automobiles)
    brands = [
        'TOYOTA', 'RENAULT', 'PEUGEOT', 'CITROEN', 'VOLKSWAGEN', 'VW',
        'BMW', 'MERCEDES', 'AUDI', 'FORD', 'OPEL', 'FIAT', 'SEAT',
        'SKODA', 'HYUNDAI', 'KIA', 'NISSAN', 'MAZDA', 'HONDA', 'SUZUKI',
        'VOLVO', 'MINI', 'DS', 'DACIA', 'ALFA ROMEO', 'JEEP', 'LAND ROVER',
        'JAGUAR', 'PORSCHE', 'FERRARI', 'LAMBORGHINI', 'MASERATI', 'BENTLEY',
        'ASTON MARTIN', 'ROLLS ROYCE', 'TESLA', 'SMART', 'LADA', 'LANCIA'
    ]
    for brand in brands:
        if brand in text_upper:
            parsed["brand"] = brand.title()
            break
    
    # Recherche de la couleur (mots de couleur communs)
    colors = [
        'BLANC', 'BLANCHE', 'NOIR', 'NOIRE', 'ROUGE', 'BLEU', 'BLEUE',
        'VERT', 'VERTE', 'JAUNE', 'GRIS', 'GRISE', 'ORANGE', 'VIOLET',
        'VIOLETTE', 'ROSE', 'MARRON', 'BEIGE', 'ARGENT', 'OR'
    ]
    for color in colors:
        if color in text_upper:
            parsed["color"] = color.capitalize()
            break
    
    # Recherche du nom du propriétaire (lignes contenant des mots en majuscules)
    # Généralement après "TITULAIRE" ou "PROPRIETAIRE"
    owner_patterns = [
        r'TITULAIRE[:\s]*(.+?)(?:\n|ADRESSE)',
        r'PROPRIETAIRE[:\s]*(.+?)(?:\n|ADRESSE)',
        r'C\.\s*(.+?)(?:\n|D\.)',
    ]
    for pattern in owner_patterns:
        owner_match = re.search(pattern, text_upper, re.IGNORECASE | re.DOTALL)
        if owner_match:
            owner_text = owner_match.group(1).strip()
            # Nettoyer le texte
            owner_text = re.sub(r'\s+', ' ', owner_text)
            if len(owner_text) > 3 and len(owner_text) < 100:
                parsed["ownerName"] = owner_text.title()
                break
    
    # Construire le nom du véhicule si on a la marque
    if parsed["brand"] and parsed["registrationNumber"]:
        parsed["vehicleName"] = f"{parsed['brand']} - {parsed['registrationNumber']}"
    elif parsed["registrationNumber"]:
        parsed["vehicleName"] = parsed["registrationNumber"]
    
    return parsed

def process_carte_grise(file_url: str) -> Dict[str, Optional[str]]:
    """
    Traite une carte grise complète:
    1. Télécharge l'image
    2. Prétraite l'image
    3. Extrait le texte avec OCR
    4. Parse les données
    """
    print(f"📸 [OCR] Traitement de la carte grise: {file_url}")
    
    # Télécharger l'image
    img = download_image(file_url)
    if img is None:
        print("❌ [OCR] Impossible de télécharger l'image")
        return {}
    
    print("✅ [OCR] Image téléchargée")
    
    # Prétraiter l'image
    processed_img = preprocess_image(img)
    print("✅ [OCR] Image prétraitée")
    
    # Extraire le texte
    text = extract_text_with_ocr(processed_img)
    print(f"✅ [OCR] Texte extrait ({len(text)} caractères)")
    
    if not text or len(text) < 10:
        print("⚠️ [OCR] Peu ou pas de texte extrait, tentative avec l'image originale")
        text = extract_text_with_ocr(img)
    
    # Parser les données
    parsed_data = parse_carte_grise(text)
    print(f"✅ [OCR] Données parsées: {len([v for v in parsed_data.values() if v])} champs trouvés")
    
    return parsed_data

