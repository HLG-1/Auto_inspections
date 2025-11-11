from sqlalchemy import create_engine, text

def check_and_create_schema():
    # Connexion à la base de données
    DATABASE_URL = "postgresql+psycopg2://auto_Admin:AutoAdmin123@localhost:5432/Auto_db"
    engine = create_engine(DATABASE_URL)
    
    try:
        with engine.connect() as conn:
            # Vérifier si le schéma existe
            result = conn.execute(
                text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'appointments'")
            )
            schema_exists = result.scalar() is not None
            
            if not schema_exists:
                print("Le schéma 'appointments' n'existe pas. Création en cours...")
                conn.execute(text("CREATE SCHEMA appointments"))
                conn.commit()
                print("Schéma 'appointments' créé avec succès.")
            else:
                print("Le schéma 'appointments' existe déjà.")
                
            # Vérifier si la table existe
            result = conn.execute(
                text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE  table_schema = 'appointments' 
                    AND    table_name   = 'appointments'
                );
                """)
            )
            table_exists = result.scalar()
            
            if not table_exists:
                print("La table 'appointments' n'existe pas. Veuillez exécuter les migrations.")
            else:
                print("La table 'appointments' existe.")
                
    except Exception as e:
        print(f"Erreur lors de la vérification/création du schéma: {e}")
    finally:
        engine.dispose()

if __name__ == "__main__":
    check_and_create_schema()
