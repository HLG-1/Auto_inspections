from shared.database import engine
from sqlalchemy import text

def check_all_schemas():
    with engine.connect() as connection:
        # Vérifier dans quel schéma se trouve la table users
        result = connection.execute(
            text("""
            SELECT table_schema, table_name 
            FROM information_schema.tables 
            WHERE table_name = 'users';
            """)
        )
        
        print("\nEmplacements de la table 'users' :")
        print("-" * 50)
        for row in result:
            print(f"Schéma: {row.table_schema}, Table: {row.table_name}")
        print("-" * 50)

if __name__ == "__main__":
    check_all_schemas()
