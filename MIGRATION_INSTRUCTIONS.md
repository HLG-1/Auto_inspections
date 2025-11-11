# Instructions pour créer les tables Inspection et Certificate

## Problème
L'erreur "Cannot read properties of undefined (reading 'create')" indique que le modèle `Inspection` n'est pas disponible dans le client Prisma généré.

## Solution

### 1. Arrêter le serveur de développement
Si votre serveur Next.js est en cours d'exécution, arrêtez-le (Ctrl+C).

### 2. Régénérer le client Prisma
```bash
cd Auto_inspection
npx prisma generate
```

### 3. Créer et appliquer la migration
```bash
npx prisma migrate dev --name add_inspection_and_certificate_models
```

Cette commande va :
- Créer un fichier de migration avec les nouvelles tables `Inspection` et `Certificate`
- Appliquer la migration à votre base de données
- Régénérer automatiquement le client Prisma

### 4. Redémarrer le serveur
```bash
npm run dev
```

## Structure des données

### Table Inspection
Les défauts sont stockés dans le champ `defects` (type String/JSON) de la table `Inspection`, pas dans une table séparée.

Structure d'un défaut dans le JSON :
```json
{
  "id": "timestamp",
  "category": "Tires & Wheels",
  "severity": "minor|major|critical",
  "description": "Description du défaut",
  "location": "Localisation du défaut"
}
```

### Table Certificate
Les certificats sont stockés dans la table `Certificate` avec toutes les données d'inspection dans le champ `inspection_data` (JSON).

