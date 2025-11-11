from fastapi import APIRouter, UploadFile, File, Depends
from schemas import OCRUploadCreate, OCRUploadRead
from datetime import datetime
import json
import os
from ocr_processor import process_carte_grise
from models import OCRUpload
from database import get_ocr_db
from sqlalchemy.orm import Session

router = APIRouter()

@router.post("/", response_model=OCRUploadRead)
async def upload_ocr(data: OCRUploadCreate, db: Session = Depends(get_ocr_db)):
    """
    Traite un fichier de carte grise avec OCR
    Extrait les informations du véhicule en utilisant EasyOCR
    Sauvegarde les données dans la base de données
    """
    # Utiliser la date fournie ou la date actuelle
    uploaded_at = data.uploaded_at if data.uploaded_at else datetime.now()
    
    print(f"📨 [OCR] Traitement de la carte grise pour user_id={data.user_id}, file_url={data.file_url}")
    
    try:
        # Traiter la carte grise avec OCR réel
        parsed_data = process_carte_grise(data.file_url)
        
        # Convertir en JSON string pour stockage dans la base de données
        # Le champ parsed_data de la table OCRUpload est de type String
        # et stocke les données extraites sous forme de JSON
        parsed_data_str = json.dumps(parsed_data, ensure_ascii=False)
        
        print(f"✅ [OCR] Traitement terminé, {len([v for v in parsed_data.values() if v])} champs extraits")
        print(f"📊 [OCR] Données extraites: {list(parsed_data.keys())}")
        
        # Sauvegarder dans la base de données
        ocr_upload = OCRUpload(
            user_id=data.user_id,
            file_url=data.file_url,
            parsed_data=parsed_data_str,  # JSON string correspondant au champ de la table
            uploaded_at=uploaded_at
        )
        
        db.add(ocr_upload)
        db.commit()
        db.refresh(ocr_upload)
        
        print(f"💾 [OCR] Données sauvegardées dans la DB avec l'ID: {ocr_upload.id}")
        
        return OCRUploadRead(
            id=ocr_upload.id,
            user_id=ocr_upload.user_id,
            file_url=ocr_upload.file_url,
            parsed_data=ocr_upload.parsed_data,
            uploaded_at=ocr_upload.uploaded_at
        )
    except Exception as e:
        print(f"❌ [OCR] Erreur lors du traitement: {e}")
        import traceback
        traceback.print_exc()
        
        # En cas d'erreur, on peut quand même sauvegarder l'erreur
        try:
            error_data = {"error": str(e)}
            ocr_upload = OCRUpload(
                user_id=data.user_id,
                file_url=data.file_url,
                parsed_data=json.dumps(error_data, ensure_ascii=False),
                uploaded_at=uploaded_at
            )
            db.add(ocr_upload)
            db.commit()
            db.refresh(ocr_upload)
            
            return OCRUploadRead(
                id=ocr_upload.id,
                user_id=ocr_upload.user_id,
                file_url=ocr_upload.file_url,
                parsed_data=ocr_upload.parsed_data,
                uploaded_at=ocr_upload.uploaded_at
            )
        except:
            # Si même la sauvegarde d'erreur échoue, retourner un résultat minimal
            return OCRUploadRead(
                id=0,
                user_id=data.user_id,
                file_url=data.file_url,
                parsed_data=json.dumps({"error": str(e)}, ensure_ascii=False),
                uploaded_at=uploaded_at
            )
