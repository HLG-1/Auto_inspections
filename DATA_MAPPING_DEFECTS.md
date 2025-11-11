# Correspondance des données Defect entre Frontend et Backend

## Structure Frontend (TypeScript)

```typescript
interface Defect {
  id: string                    // ID temporaire généré côté frontend
  category: string              // Catégorie du défaut
  severity: "minor" | "major" | "critical"  // Sévérité
  description: string           // Description détaillée
  location: string              // Localisation du défaut
  imageUrl?: string            // URL de l'image (optionnel, camelCase)
}
```

## Structure Backend (Prisma)

```prisma
model Defect {
  id                Int       @id @default(autoincrement())
  inspection_id     Int       // ID de l'inspection parente
  category          String    // Catégorie du défaut
  severity          String    // minor, major, critical
  description       String    // Description détaillée
  location         String     // Localisation du défaut
  image_url        String?    // URL de l'image (optionnel, snake_case)
  created_at       DateTime   @default(now())
  updated_at       DateTime   @updatedAt
}
```

## Mapping dans l'API

L'API `/api/inspections` fait le mapping suivant :

```typescript
defects: {
  create: parsedDefects.map((defect: any) => ({
    category: defect.category || '',
    severity: defect.severity || 'minor',
    description: defect.description || '',
    location: defect.location || '',
    // Accepter imageUrl (camelCase) ou image_url (snake_case)
    image_url: defect.imageUrl || defect.image_url || null,
  })),
}
```

## Correspondance des champs

| Frontend (Defect) | Backend (Defect) | Notes |
|-------------------|------------------|-------|
| `id` | `id` | Frontend: string temporaire, Backend: Int auto-incrémenté |
| `category` | `category` | ✅ Correspondance directe |
| `severity` | `severity` | ✅ Correspondance directe |
| `description` | `description` | ✅ Correspondance directe |
| `location` | `location` | ✅ Correspondance directe |
| `imageUrl` | `image_url` | ⚠️ Conversion camelCase → snake_case dans l'API |

## Champs non mappés

- `id` (frontend) : ID temporaire, non sauvegardé (généré automatiquement par la DB)
- `created_at` et `updated_at` : Générés automatiquement par Prisma

## Validation

✅ **Tous les champs requis correspondent** :
- `category` ✅
- `severity` ✅
- `description` ✅
- `location` ✅
- `imageUrl` / `image_url` ✅ (géré avec conversion)

## Notes importantes

1. **ID temporaire** : Le frontend génère un ID temporaire (`Date.now().toString()`) qui n'est pas sauvegardé. La base de données génère automatiquement un ID unique.

2. **Conversion imageUrl** : L'API accepte les deux formats (`imageUrl` et `image_url`) pour plus de flexibilité.

3. **Valeurs par défaut** : Si un champ est manquant, l'API utilise des valeurs par défaut :
   - `category`: '' (chaîne vide)
   - `severity`: 'minor'
   - `description`: '' (chaîne vide)
   - `location`: '' (chaîne vide)
   - `image_url`: null

