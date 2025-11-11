from sqlalchemy import MetaData, Table, Column, Integer, String, DateTime
from shared.database import engine

# Configuration des métadonnées avec le schéma
metadata = MetaData(schema='inspections')

# Définir la table des inspections
inspection_table = Table(
    'inspections',
    metadata,
    Column('id', Integer, primary_key=True, autoincrement=True),
    Column('appointment_id', Integer, nullable=False),
    Column('inspector_id', Integer, nullable=False),
    Column('result', String, nullable=True),
    Column('inspected_at', DateTime, nullable=False),
    schema='inspections'
)

def create_tables():
    try:
        # Créer toutes les tables définies dans les métadonnées
        metadata.create_all(engine)
        print("Les tables ont été créées avec succès dans le schéma 'inspections'.")
    except Exception as e:
        print(f"Une erreur s'est produite : {e}")

if __name__ == "__main__":
    create_tables()
