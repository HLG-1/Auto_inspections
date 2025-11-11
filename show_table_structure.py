import psycopg2
from psycopg2 import sql
from tabulate import tabulate

def get_table_structure():
    # Paramètres de connexion
    conn_params = {
        'dbname': 'Auto_db',
        'user': 'auto_Admin',
        'password': 'AutoAdmin123',
        'host': 'localhost',
        'port': '5432'
    }
    
    # Liste des tables à examiner
    tables = [
        'appointments',
        'inspection_defects',
        'inspections',
        'payments',
        'users',
        'vehicles'
    ]
    
    try:
        # Établir une connexion
        conn = psycopg2.connect(**conn_params)
        conn.autocommit = True
        
        # Créer un curseur
        cur = conn.cursor()
        
        # Pour chaque table, afficher sa structure
        for table in tables:
            try:
                # Récupérer les informations sur les colonnes
                cur.execute("""
                    SELECT 
                        column_name, 
                        data_type,
                        is_nullable,
                        column_default
                    FROM 
                        information_schema.columns 
                    WHERE 
                        table_name = %s
                    ORDER BY 
                        ordinal_position;
                """, (table,))
                
                columns = cur.fetchall()
                
                if columns:
                    print(f"\n📋 Structure de la table: {table.upper()}")
                    print("=" * (len(table) + 20))
                    
                    # Afficher les colonnes sous forme de tableau
                    headers = ["Colonne", "Type", "Nullable", "Valeur par défaut"]
                    print(tabulate(columns, headers=headers, tablefmt="grid"))
                    
                    # Récupérer les clés étrangères
                    cur.execute("""
                        SELECT
                            kcu.column_name,
                            ccu.table_name AS foreign_table_name,
                            ccu.column_name AS foreign_column_name
                        FROM
                            information_schema.table_constraints AS tc
                            JOIN information_schema.key_column_usage AS kcu
                                ON tc.constraint_name = kcu.constraint_name
                                AND tc.table_schema = kcu.table_schema
                            JOIN information_schema.constraint_column_usage AS ccu
                                ON ccu.constraint_name = tc.constraint_name
                                AND ccu.table_schema = tc.table_schema
                        WHERE
                            tc.constraint_type = 'FOREIGN KEY'
                            AND tc.table_name = %s;
                    """, (table,))
                    
                    foreign_keys = cur.fetchall()
                    if foreign_keys:
                        print("\n🔗 Clés étrangères:")
                        for fk in foreign_keys:
                            print(f"  - {fk[0]} → {fk[1]}({fk[2]})")
                    
                    # Afficher le nombre d'enregistrements
                    cur.execute(sql.SQL("SELECT COUNT(*) FROM {}").format(sql.Identifier(table)))
                    count = cur.fetchone()[0]
                    print(f"\n📊 Nombre d'enregistrements: {count}")
                    
                else:
                    print(f"\n⚠️ La table {table} n'existe pas ou n'a pas de colonnes.")
                
                print("\n" + "-"*50 + "\n")
                
            except Exception as e:
                print(f"❌ Erreur lors de l'analyse de la table {table}: {e}")
        
        print("✅ Analyse terminée avec succès")
        
    except Exception as e:
        print(f"❌ Erreur lors de la connexion à la base de données: {e}")
    finally:
        if 'cur' in locals():
            cur.close()
        if 'conn' in locals():
            conn.close()

if __name__ == "__main__":
    print("🔍 Analyse des tables de la base de données...\n")
    get_table_structure()
