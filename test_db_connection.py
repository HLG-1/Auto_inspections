import psycopg2

try:
    # Connexion à la base de données PostgreSQL
    conn = psycopg2.connect(
        dbname="Auto_db",
        user="auto_Admin",
        password="AutoAdmin123",
        host="localhost",
        port="5432"
    )
    
    print("Connexion à la base de données réussie !")
    
    # Création d'un curseur pour exécuter des requêtes
    cur = conn.cursor()
    
    # Vérification de l'existence du schéma 'appointments'
    cur.execute("""
        SELECT schema_name 
        FROM information_schema.schemata 
        WHERE schema_name = 'appointments';
    """)
    
    schema_exists = cur.fetchone()
    
    if schema_exists:
        print("Le schéma 'appointments' existe.")
        
        # Vérification de l'existence de la table 'appointments'
        cur.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'appointments' 
            AND table_name = 'appointments';
        """)
        
        table_exists = cur.fetchone()
        
        if table_exists:
            print("La table 'appointments' existe dans le schéma 'appointments'.")
            
            # Afficher la structure de la table
            cur.execute("""
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_schema = 'appointments' 
                AND table_name = 'appointments';
            """)
            
            print("\nStructure de la table 'appointments':")
            print("-" * 50)
            for col in cur.fetchall():
                print(f"Colonne: {col[0]}, Type: {col[1]}, Nullable: {col[2]}")
            
        else:
            print("La table 'appointments' n'existe pas dans le schéma 'appointments'.")
    else:
        print("Le schéma 'appointments' n'existe pas.")
    
    # Fermeture du curseur et de la connexion
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"Erreur lors de la connexion à la base de données: {e}")
