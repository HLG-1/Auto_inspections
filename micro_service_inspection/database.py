from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from .models import Base

DATABASE_URL = "postgresql+psycopg2://auto_Admin:AutoAdmin123@localhost:5432/Auto_db"

# Créer le moteur SQLAlchemy
engine = create_engine(DATABASE_URL)

# Créer une session locale pour la base de données
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    # Créer toutes les tables dans la base de données
    Base.metadata.create_all(bind=engine)

def get_db():
    """
    Fournit une session de base de données qui sera automatiquement fermée après utilisation.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
