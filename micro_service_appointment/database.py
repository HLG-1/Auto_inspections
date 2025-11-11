from shared.database import engine, SessionLocal, Base
from sqlalchemy import MetaData

# Spécifiez le schéma pour ce microservice
metadata = MetaData(schema="appointments")

# Créer une session locale pour ce microservice
SessionLocalAppointment = SessionLocal

def get_db():
    """Fournit une session de base de données pour ce microservice"""
    db = SessionLocalAppointment()
    try:
        yield db
    finally:
        db.close()
