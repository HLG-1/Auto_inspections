import psycopg2
from psycopg2 import sql

def create_schemas():
    # Paramètres de connexion
    conn_params = {
        'dbname': 'Auto_db',
        'user': 'auto_Admin',
        'password': 'MMDATAN1',
        'host': 'localhost',
        'port': '5432'
    }
    
    # Liste des schémas à créer
    schemas = ['inspections', 'appointments', 'vehicles', 'users', 'payments']
    
    try:
        # Établir une connexion à la base de données
        conn = psycopg2.connect(**conn_params)
        conn.autocommit = True  # Important pour les commandes CREATE SCHEMA
        
        # Créer un curseur
        cur = conn.cursor()
        
        # Créer chaque schéma s'il n'existe pas
        for schema in schemas:
            cur.execute(sql.SQL("CREATE SCHEMA IF NOT EXISTS {}").format(
                sql.Identifier(schema)))
            print(f"Schéma créé : {schema}")
        
        # Valider les changements
        conn.commit()
        print("Tous les schémas ont été créés avec succès.")
        
    except Exception as e:
        print(f"Une erreur s'est produite : {e}")
    finally:
        # Fermer la connexion
        if 'cur' in locals():
            cur.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    create_schemas()
