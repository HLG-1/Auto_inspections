from shared.database import engine
from sqlalchemy import text

def check_database():
    with engine.connect() as connection:
        # Vérifier la base de données actuelle
        result = connection.execute(
            text("SELECT current_database(), current_schema(), current_user, inet_server_addr(), inet_server_port()")
        )
        db_info = result.fetchone()
        
        print("\nInformations de connexion à la base de données :")
        print("-" * 60)
        print(f"Base de données : {db_info[0]}")
        print(f"Schéma actuel   : {db_info[1]}")
        print(f"Utilisateur     : {db_info[2]}")
        print(f"Adresse serveur : {db_info[3]}")
        print(f"Port serveur    : {db_info[4]}")
        print("-" * 60)

if __name__ == "__main__":
    check_database()
