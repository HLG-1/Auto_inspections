from models import Base
from shared.database import engine

def create_tables():
    # Créer le schéma si nécessaire
    with engine.connect() as connection:
        connection.execute("CREATE SCHEMA IF NOT EXISTS inspections")
        connection.commit()
    
    # Créer toutes les tables dans le schéma approprié
    Base.metadata.create_all(bind=engine)
    
    print("Les tables ont été créées avec succès dans le schéma 'public'.")

if __name__ == "__main__":
    create_tables()
