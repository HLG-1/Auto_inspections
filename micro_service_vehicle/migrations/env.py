from models import Base
from database import engine
from sqlalchemy import engine_from_config
import sys
import os
from os.path import abspath, dirname
from alembic import context

# Ajoutez le répertoire parent au chemin
sys.path.insert(0, dirname(dirname(abspath(__file__))))
# Configuration de la base de données
from shared.database import DATABASE_URL
config.set_main_option('sqlalchemy.url', DATABASE_URL)

# Configuration des métadonnées
target_metadata = Base.metadata

def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        include_schemas=True  # Important pour les schémas multiples
    )
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    connectable = engine
    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            include_schemas=True  # Important pour les schémas multiples
        )
        with context.begin_transaction():
            context.run_migrations()