from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import MetaData

# Configuration de la base de données partagée
# Utilisation de host.docker.internal pour accéder à l'hôte depuis un conteneur
DATABASE_URL = "postgresql+psycopg2://auto_Admin:AutoAdmin123@host.docker.internal:5432/Auto_db"

# Créer le moteur SQLAlchemy
engine = create_engine(DATABASE_URL)

# Session locale pour la base de données
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base pour les modèles
Base = declarative_base()

def get_db():
    """Fournit une session de base de données"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
