from shared.database import engine
from sqlalchemy import text

def list_users():
    with engine.connect() as connection:
        # Vérifier si la table users existe
        result = connection.execute(
            text("""
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'users'
            );
            """)
        )
        table_exists = result.scalar()
        
        if not table_exists:
            print("La table 'users' n'existe pas dans le schéma 'public'.")
            return
        
        # Lister les utilisateurs
        result = connection.execute(
            text("SELECT * FROM public.users")
        )
        
        print("\nUtilisateurs dans la table 'public.users':")
        print("-" * 50)
        for row in result:
            print(f"ID: {row.id}, Username: {row.username}, Role: {row.role}")
        print("-" * 50)

if __name__ == "__main__":
    list_users()
