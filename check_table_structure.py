import psycopg2
from psycopg2 import sql

def check_table_structure():
    try:
        # Connexion à la base de données
        conn = psycopg2.connect(
            dbname="Auto_db",
            user="auto_Admin",
            password="AutoAdmin123",
            host="localhost",
            port="5432"
        )
        
        print("✅ Connexion à la base de données réussie !")
        
        # Création d'un curseur
        cur = conn.cursor()
        
        # Vérification de l'existence de la table appointments dans le schéma appointments
        cur.execute("""
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_schema = 'appointments' 
            AND table_name = 'appointments';
        """)
        
        # Récupération des résultats
        columns = cur.fetchall()
        
        if not columns:
            print("❌ La table 'appointments.appointments' n'existe pas.")
            return
            
        print("\n📋 Structure de la table 'appointments.appointments':")
        print("-" * 80)
        print(f"{'Colonne':<20} {'Type':<20} {'Nullable':<10} {'Default'}")
        print("-" * 80)
        
        for col in columns:
            print(f"{col[0]:<20} {col[1]:<20} {col[2]:<10} {col[3] or 'NULL'}")
        
        # Vérification des contraintes de clé étrangère
        cur.execute("""
            SELECT
                tc.constraint_name, 
                tc.constraint_type,
                kcu.column_name, 
                ccu.table_schema AS foreign_table_schema,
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
            WHERE tc.table_name = 'appointments' 
            AND tc.table_schema = 'appointments';
        """)
        
        constraints = cur.fetchall()
        
        if constraints:
            print("\n🔑 Contraintes de la table:")
            print("-" * 80)
            for c in constraints:
                if c[1] == 'FOREIGN KEY':
                    print(f"Clé étrangère: {c[0]} sur {c[2]} référençant {c[3]}.{c[4]}({c[5]})")
                else:
                    print(f"Contrainte {c[1]}: {c[0]}")
        
        # Vérification des index
        cur.execute("""
            SELECT
                indexname,
                indexdef
            FROM
                pg_indexes
            WHERE
                schemaname = 'appointments'
                AND tablename = 'appointments';
        """)
        
        indexes = cur.fetchall()
        
        if indexes:
            print("\n📊 Index de la table:")
            print("-" * 80)
            for idx in indexes:
                print(f"{idx[0]}: {idx[1][:100]}...")
        
        # Vérification des séquences
        cur.execute("""
            SELECT 
                sequence_schema,
                sequence_name,
                start_value,
                minimum_value,
                maximum_value,
                increment,
                cycle_option
            FROM 
                information_schema.sequences
            WHERE 
                sequence_schema = 'appointments';
        """)
        
        sequences = cur.fetchall()
        
        if sequences:
            print("\n🔄 Séquences dans le schéma 'appointments':")
            print("-" * 80)
            for seq in sequences:
                print(f"{seq[0]}.{seq[1]}: Start={seq[2]}, Min={seq[3]}, Max={seq[4]}, Increment={seq[5]}, Cycle={seq[6]}")
        
        # Fermeture de la connexion
        cur.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Erreur lors de la vérification de la base de données: {e}")

if __name__ == "__main__":
    check_table_structure()
