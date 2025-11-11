-- Connexion à la base de données PostgreSQL
\c Auto_db

-- Vérification de l'existence de la table
SELECT table_schema, table_name 
FROM information_schema.tables 
WHERE table_schema = 'appointments' 
AND table_name = 'appointments';

-- Structure de la table
SELECT column_name, data_type, is_nullable, column_default, character_maximum_length
FROM information_schema.columns 
WHERE table_schema = 'appointments' 
AND table_name = 'appointments'
ORDER BY ordinal_position;

-- Contraintes de clé étrangère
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
