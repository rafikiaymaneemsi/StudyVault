# Base de données — StudyVault (SwiftData)

## Statut
- Schéma v1 : **IMPLEMENTED (code, non compilé)**
- Migrations : **PLANNED** (aucune migration nécessaire en v1)

## Principe
SwiftData stocke **uniquement les métadonnées**. Les PDF sont stockés sur le système de fichiers (voir `STORAGE.md`).

## Modèles

### `ModuleEntity`
| Champ | Type | Notes |
|---|---|---|
| `id` | `UUID` (@unique) | Identifiant stable |
| `name` | `String` | Nom affiché |
| `iconName` | `String` | SF Symbol |
| `colorHex` | `String` | Couleur accent |
| `createdAt` | `Date` |  |
| `updatedAt` | `Date` |  |
| `sortOrder` | `Int` | Tri manuel |
| `parent` | `ModuleEntity?` | Sous-dossier (relation récursive) |
| `children` | `[ModuleEntity]` | Cascade delete |
| `documents` | `[DocumentEntity]` | Nullify on delete |

### `DocumentEntity`
| Champ | Type | Notes |
|---|---|---|
| `id` | `UUID` (@unique) | Identifiant stable = nom de fichier |
| `displayName` | `String` | Nom modifiable |
| `originalFilename` | `String` | Nom source |
| `fileExtension` | `String` | `pdf` |
| `fileSizeBytes` | `Int64` | Taille |
| `pageCount` | `Int` | Nombre de pages |
| `sha256Hex` | `String` | Empreinte SHA-256 |
| `importedAt` | `Date` |  |
| `updatedAt` | `Date` |  |
| `lastOpenedAt` | `Date?` |  |
| `isFavorite` | `Bool` |  |
| `isTrashed` | `Bool` | Soft delete |
| `trashedAt` | `Date?` |  |
| `sourceRawValue` | `String` | `scanner/files/shareExtension/unknown` |
| `thumbnailRelativePath` | `String?` | Cache miniature |
| `module` | `ModuleEntity?` | Module associé |
| `tags` | `[TagEntity]` | Tags |

### `TagEntity`
| Champ | Type | Notes |
|---|---|---|
| `id` | `UUID` (@unique) |  |
| `name` | `String` |  |
| `isSystem` | `Bool` | Tags par défaut (Cours/TD/TP/Examens/Résumés) |
| `colorHex` | `String?` |  |
| `sortOrder` | `Int` |  |
| `createdAt` | `Date` |  |
| `documents` | `[DocumentEntity]` |  |

## Règles d'intégrité
- Les statistiques (Modules/Documents/PDF/Favoris) sont calculées par requête, jamais stockées.
- La suppression d'un module ne doit pas supprimer physiquement les PDFs par cascade implicite : la couche service gère la suppression sûre.
- Les opérations fichier+DB doivent être orchestrées pour éviter les orphelins (voir `STORAGE.md`).

## Configuration du store
- Store SQLite SwiftData placé dans le conteneur App Group (`Database/StudyVault.store`).
- Fallback local `Application Support/StudyVaultFallback/...` si App Group indisponible (dev/tests).
