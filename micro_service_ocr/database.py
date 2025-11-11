from sqlalchemy.orm import sessionmaker
import sys
import os

# Ajouter le répertoire parent au path pour importer shared
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

try:
    from shared.database import engine, Base, get_db
except ImportError:
    # Fallback si shared n'est pas disponible
    from sqlalchemy import create_engine, declarative_base
    DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://auto_Admin:AutoAdmin123@localhost:5432/Auto_db")
    engine = create_engine(DATABASE_URL)
    Base = declarative_base()

# Utilisation de la session partagée
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_ocr_db():
    """Fournit une session de base de données pour le microservice OCR"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

