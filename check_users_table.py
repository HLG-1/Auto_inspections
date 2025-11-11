from shared.database import engine
from sqlalchemy import text

def check_users_table():
    with engine.connect() as connection:
        # 1. Vérifier le nombre total d'utilisateurs
        result = connection.execute(
            text("SELECT COUNT(*) as count FROM public.users")
        )
        count = result.scalar()
        print(f"\nNombre total d'utilisateurs dans public.users: {count}")
        
        # 2. Voir tous les utilisateurs
        print("\nListe complète des utilisateurs :")
        print("-" * 50)
        print(f"{'ID':<5} | {'Username':<20} | {'Role':<15}")
        print("-" * 50)
        
        result = connection.execute(
            text("""
            SELECT id, username, role
            FROM public.users 
            ORDER BY id
            """)
        )
        
        for row in result:
            print(f"{row.id:<5} | {row.username:<20} | {row.role:<15}")
        
        # 3. Vérifier la structure de la table
        print("\nStructure de la table users :")
        print("-" * 50)
        result = connection.execute(
            text("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = 'users'
            ORDER BY ordinal_position
            """)
        )
        
        for row in result:
            print(f"- {row.column_name}: {row.data_type} (Nullable: {row.is_nullable})")
        
        # 3. Vérifier les contraintes d'unicité
        print("\nVérification des doublons d'usernames :")
        result = connection.execute(
            text("""
            SELECT username, COUNT(*) as count 
            FROM public.users 
            GROUP BY username 
            HAVING COUNT(*) > 1
            """)
        )
        
        duplicates = list(result)
        if duplicates:
            print("ATTENTION : Doublons d'usernames trouvés :")
            for dup in duplicates:
                print(f"- {dup.username} : {dup.count} occurrences")
        else:
            print("Aucun doublon d'username trouvé.")
        
        print("-" * 60)

if __name__ == "__main__":
    check_users_table()
