from shared.database import engine
from sqlalchemy import text

def check_connections():
    with engine.connect() as connection:
        # Vérifier les connexions actives
        result = connection.execute(
            text("""
            SELECT 
                pid, 
                usename, 
                application_name, 
                client_addr,
                state,
                query_start,
                query
            FROM pg_stat_activity 
            WHERE datname = 'Auto_db';
            """)
        )
        
        print("\nConnexions actives à la base de données Auto_db :")
        print("-" * 100)
        print(f"{'PID':<8} | {'Utilisateur':<15} | {'Application':<20} | {'Adresse IP':<15} | {'État':<10} | {'Début requête'}")
        print("-" * 100)
        for row in result:
            print(f"{row.pid:<8} | {row.usename:<15} | {row.application_name or 'N/A':<20} | {row.client_addr or 'local':<15} | {row.state or 'N/A':<10} | {row.query_start}")
        print("-" * 100)

if __name__ == "__main__":
    check_connections()
