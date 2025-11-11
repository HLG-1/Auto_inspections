import psycopg2

def test_connection():
    try:
        # Paramètres de connexion avec le nouveau mot de passe
        conn_params = {
            'dbname': 'Auto_db',
            'user': 'auto_Admin',
            'password': 'AutoAdmin123',
            'host': 'localhost',
            'port': '5432'
        }
        
        # Tester la connexion
        conn = psycopg2.connect(**conn_params)
        print("✅ Connexion à la base de données réussie !")
        
        # Vérifier les schémas existants
        cur = conn.cursor()
        cur.execute("SELECT schema_name FROM information_schema.schemata;")
        schemas = cur.fetchall()
        
        print("\n📋 Schémas disponibles :")
        for schema in schemas:
            print(f"- {schema[0]}")
        
        # N'oubliez pas de fermer la connexion
        cur.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur de connexion à la base de données : {e}")

if __name__ == "__main__":
    test_connection()
