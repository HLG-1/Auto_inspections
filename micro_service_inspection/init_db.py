from sqlalchemy import text
from shared.database import engine

def create_schemas():
    # Liste des schémas à créer
    schemas = ['inspections', 'appointments', 'vehicles', 'users', 'payments']
    
    with engine.connect() as connection:
        # Désactiver le mode de validation des transactions pour exécuter CREATE SCHEMA
        connection.execute(text("SET client_min_messages TO WARNING;"))
        
        # Créer chaque schéma s'il n'existe pas
        for schema in schemas:
            connection.execute(text(f"CREATE SCHEMA IF NOT EXISTS {schema}"))
        
        # Valider les changements
        connection.commit()
    
    print(f"Les schémas suivants ont été créés : {', '.join(schemas)}")

if __name__ == "__main__":
    create_schemas()
