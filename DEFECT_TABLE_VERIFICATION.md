# Vérification de la table Defect

## Champs de la table Defect (Prisma)

```prisma
model Defect {
  id                Int       @id @default(autoincrement())
  inspection_id    Int       // Relation avec Inspection
  category          String    // ✅ Catégorie du défaut
  severity          String    // ✅ Sévérité (minor, major, critical)
  description       String    // ✅ Description détaillée
  location         String     // ✅ Localisation du défaut
  image_url        String?    // ✅ URL de la photo (optionnel)
  created_at       DateTime   @default(now())
  updated_at       DateTime   @updatedAt
}
```

## Champs du formulaire frontend

1. ✅ **Catégorie** → `category` (String)
2. ✅ **Sévérité** → `severity` (String: "minor", "major", "critical")
3. ✅ **Localisation** → `location` (String)
4. ✅ **Description** → `description` (String)
5. ✅ **Photo** → `image_url` (String?, optionnel)

## Correspondance

| Champ Formulaire | Champ Table | Type | Requis |
|----------------|-------------|------|--------|
| Catégorie | `category` | String | ✅ Oui |
| Sévérité | `severity` | String | ✅ Oui |
| Localisation | `location` | String | ✅ Oui |
| Description | `description` | String | ✅ Oui |
| Photo | `image_url` | String? | ❌ Non (optionnel) |

## Conclusion

✅ **Tous les champs du formulaire correspondent aux champs de la table Defect**

La table contient bien tous les champs nécessaires pour stocker les informations saisies dans le formulaire.

