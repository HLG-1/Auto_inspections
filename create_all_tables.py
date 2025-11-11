import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ajouter le répertoire racine au chemin Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Importer la configuration partagée
from shared.database import engine, Base

# Liste des modèles à importer
MODELS_TO_IMPORT = [
    ('inspection', 'Inspection'),
    ('appointment', 'Appointment'),
    ('vehicle', 'Vehicle'),
    ('user', 'User'),
    ('payment', 'Payment')
]

print("\n🔍 Importation des modèles...")

# Importer tous les modèles
for module_name, model_name in MODELS_TO_IMPORT:
    try:
        module = __import__(f'micro_service_{module_name}.models', fromlist=[model_name])
        model_class = getattr(module, model_name)
        print(f"✅ Modèle {model_name} importé depuis micro_service_{module_name}")
    except Exception as e:
        print(f"❌ Erreur lors de l'importation du modèle {model_name}: {e}")

def create_tables():
    """Crée toutes les tables dans la base de données"""
    print("\n🚀 Création des tables...")
    
    try:
        # Créer toutes les tables dans le bon ordre
        Base.metadata.create_all(bind=engine)
        print("✅ Toutes les tables ont été créées avec succès")
    except Exception as e:
        print(f"❌ Erreur lors de la création des tables: {e}")
    
    print("\n✨ Toutes les opérations sont terminées !")

if __name__ == "__main__":
    create_tables()
