import psycopg2
from psycopg2 import sql

def list_all_tables():
    # Paramètres de connexion
    conn_params = {
        'dbname': 'Auto_db',
        'user': 'auto_Admin',
        'password': 'AutoAdmin123',
        'host': 'localhost',
        'port': '5432'
    }
    
    try:
        # Établir une connexion
        conn = psycopg2.connect(**conn_params)
        conn.autocommit = True
        
        # Créer un curseur
        cur = conn.cursor()
        
        # Récupérer la liste des schémmas
        cur.execute("""
            SELECT schema_name 
            FROM information_schema.schemata 
            WHERE schema_name NOT IN ('pg_catalog', 'information_schema', 'pg_toast')
            ORDER BY schema_name;
        """)
        
        schemas = [row[0] for row in cur.fetchall()]
        
        print("📋 Schémas disponibles dans la base de données Auto_db :")
        for schema in schemas:
            print(f"\n📂 Schéma: {schema}")
            print("-" * (len(schema) + 10))
            
            # Récupérer les tables pour ce schéma
            cur.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = %s
                ORDER BY table_name;
            """, (schema,))
            
            tables = cur.fetchall()
            
            if tables:
                for table in tables:
                    print(f"  - {table[0]}")
            else:
                print("  (Aucune table trouvée)")
        
        print("\n✅ Vérification terminée")
        
    except Exception as e:
        print(f"❌ Erreur lors de la connexion à la base de données: {e}")
    finally:
        if 'cur' in locals():
            cur.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    list_all_tables()
