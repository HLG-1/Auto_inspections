import psycopg2
from psycopg2 import sql

try:
    # Connexion à la base de données
    conn = psycopg2.connect(
        dbname="Auto_db",
        user="auto_Admin",
        password="AutoAdmin123",
        host="localhost",
        port="5432"
    )
    
    # Création d'un curseur
    cur = conn.cursor()
    
    # Vérification des tables existantes
    cur.execute("""
        SELECT table_schema, table_name 
        FROM information_schema.tables 
        WHERE table_schema IN ('public', 'users', 'vehicles', 'inspections')
        ORDER BY table_schema, table_name;
    """)
    
    print("Tables trouvées dans la base de données:")
    for table in cur.fetchall():
        print(f"- {table[0]}.{table[1]}")
    
    # Vérification de la table users
    print("\nRecherche d'utilisateurs...")
    
    # Essayer de trouver la table users dans différents schémas
    for schema in ['public', 'users', 'user_management']:
        try:
            cur.execute(sql.SQL("SELECT * FROM {}.users LIMIT 10").format(sql.Identifier(schema)))
            users = cur.fetchall()
            if users:
                print(f"\nUtilisateurs trouvés dans le schéma '{schema}':")
                for user in users:
                    print(f"- ID: {user[0]}, Username: {user[1]}, Role: {user[3] if len(user) > 3 else 'N/A'}")
                break
        except:
            continue
    else:
        print("\nAucun utilisateur trouvé dans les schémas courants.")
    
    # Vérification des connexions actives
    cur.execute("""
        SELECT datname, usename, application_name, client_addr, state 
        FROM pg_stat_activity 
        WHERE datname = 'Auto_db';
    """)
    
    print("\nConnexions actives à la base de données:")
    for conn_info in cur.fetchall():
        print(f"- Base: {conn_info[0]}, Utilisateur: {conn_info[1]}, Application: {conn_info[2]}, IP: {conn_info[3]}, État: {conn_info[4]}")
    
    # Fermeture de la connexion
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"Erreur lors de la connexion à la base de données: {e}")
    
input("\nAppuyez sur Entrée pour quitter...")
