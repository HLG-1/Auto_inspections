from shared.database import engine
from sqlalchemy import text

def find_users_tables():
    with engine.connect() as connection:
        # 1. Lister tous les schémas
        print("\nRecherche de tables 'users' dans tous les schémas...")
        print("-" * 70)
        
        # 2. Vérifier chaque schéma
        schemas = connection.execute(
            text("SELECT schema_name FROM information_schema.schemata")
        )
        
        for schema in schemas:
            schema_name = schema[0]
            try:
                # Vérifier si la table users existe dans ce schéma
                result = connection.execute(
                    text(f"""
                    SELECT EXISTS (
                        SELECT FROM information_schema.tables 
                        WHERE table_schema = :schema 
                        AND table_name = 'users'
                    )
                    """),
                    {"schema": schema_name}
                )
                
                if result.scalar():
                    # Compter les utilisateurs
                    count = connection.execute(
                        text(f'SELECT COUNT(*) FROM \"{schema_name}\".users')
                    ).scalar()
                    
                    # Afficher les premiers utilisateurs
                    print(f"\n🔍 Schéma: {schema_name} - {count} utilisateur(s) trouvé(s)")
                    print("-" * 50)
                    
                    users = connection.execute(
                        text(f'SELECT * FROM \"{schema_name}\".users LIMIT 5')
                    )
                    
                    for user in users:
                        print(f"ID: {user.id}, Username: {user.username}, Role: {user.role}")
                    
                    if count > 5:
                        print(f"... et {count - 5} utilisateur(s) supplémentaire(s)")
                    
            except Exception as e:
                # Ignorer les erreurs d'accès aux schémas système
                if "permission denied" not in str(e).lower():
                    print(f"⚠ Erreur lors de la vérification du schéma {schema_name}: {str(e)[:100]}...")

if __name__ == "__main__":
    find_users_tables()
