from sqlalchemy.orm import sessionmaker
from shared.database import engine, Base, get_db

# Utilisation de la session partagée
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_user_db():
    """Fournit une session de base de données pour le microservice utilisateur"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()