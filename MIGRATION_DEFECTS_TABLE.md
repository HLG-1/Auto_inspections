# Migration pour créer la table Defect

## Changements apportés

1. **Nouveau modèle Defect dans Prisma** :
   - Table séparée pour stocker les défauts
   - Relation avec la table Inspection (one-to-many)
   - Champs : category, severity, description, location, image_url

2. **Modification du modèle Inspection** :
   - Suppression du champ `defects` (JSON)
   - Ajout de la relation `defects Defect[]`

3. **Nouvelle API** :
   - `/api/defects` : GET (récupérer les défauts d'une inspection) et POST (créer un défaut)

## Instructions de migration

### 1. Arrêter le serveur de développement
```bash
# Appuyez sur Ctrl+C dans le terminal où le serveur tourne
```

### 2. Régénérer le client Prisma
```bash
cd Auto_inspection
npx prisma generate
```

### 3. Créer et appliquer la migration
```bash
npx prisma migrate dev --name add_defect_table
```

Cette commande va :
- Créer la table `Defect` dans la base de données
- Supprimer le champ `defects` (JSON) de la table `Inspection`
- Créer la relation entre `Inspection` et `Defect`

### 4. Redémarrer le serveur
```bash
npm run dev
```

## Structure de la table Defect

```sql
CREATE TABLE "Defect" (
  id SERIAL PRIMARY KEY,
  inspection_id INTEGER NOT NULL,
  category VARCHAR NOT NULL,
  severity VARCHAR NOT NULL,  -- 'minor', 'major', 'critical'
  description VARCHAR NOT NULL,
  location VARCHAR NOT NULL,
  image_url VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (inspection_id) REFERENCES "Inspection"(id) ON DELETE CASCADE
);
```

## Migration des données existantes

Si vous avez déjà des inspections avec des défauts en JSON, vous devrez les migrer :

```sql
-- Exemple de migration des données existantes (à adapter selon vos besoins)
INSERT INTO "Defect" (inspection_id, category, severity, description, location, created_at, updated_at)
SELECT 
  id as inspection_id,
  (defects::json->0->>'category')::text as category,
  (defects::json->0->>'severity')::text as severity,
  (defects::json->0->>'description')::text as description,
  (defects::json->0->>'location')::text as location,
  created_at,
  updated_at
FROM "Inspection"
WHERE defects IS NOT NULL AND defects != '[]';
```

