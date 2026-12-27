# Architecture — StudyVault

## Statut
- Phase 0 (Audit) : **IMPLEMENTED**
- Phase 1 (Fondation projet) : **IMPLEMENTED (code, non compilé sur cet hôte Windows)**
- Phase 2 (Design System + UI) : **IMPLEMENTED (code, validation visuelle/simulateur à faire sur macOS)**
- Phases 3-4 : **PLANNED**

## Vue d'ensemble
StudyVault est une application iOS native (SwiftUI + SwiftData) de gestion documentaire universitaire, 100 % offline, sans compte ni backend.

## Stack
- Swift 5 (mode langage) + `SWIFT_STRICT_CONCURRENCY=complete` (cible Swift 6-ready)
- SwiftUI (UI)
- SwiftData (métadonnées)
- FileManager (stockage fichiers PDF)
- CryptoKit (SHA-256, empreinte/déduplication)
- PDFKit (lecture/rendu PDF, Phase 3)
- VisionKit (scan documentaire, Phase 3)
- Core Image (filtres scan, Phase 3)
- UniformTypeIdentifiers
- LocalAuthentication (Face ID optionnel, Phase 3)

## Cibles Xcode
| Cible | Type | Rôle |
|---|---|---|
| `StudyVault` | Application iOS | App principale |
| `ShareExtension` | App Extension (Share) | Import depuis la feuille de partage iOS |
| `StudyVaultTests` | Unit Test Bundle | Tests unitaires |

## Identifiants (placeholders à confirmer)
- Bundle app : `com.youssef.StudyVault`
- Bundle extension : `com.youssef.StudyVault.ShareExtension`
- App Group : `group.com.youssef.StudyVault`

## Structure des dossiers (réelle)
```
StudyVault/
├── StudyVault.xcodeproj/
├── project.yml                      # XcodeGen (régénération)
├── StudyVaultApp/
│   ├── App/                         # @main, AppRootView, navigation racine
│   ├── Core/
│   │   ├── Database/                # SwiftData models + container provider
│   │   ├── Storage/                 # File paths + StorageService (actor)
│   │   ├── Security/                # File protection
│   │   ├── PDF/                     # (Phase 3)
│   │   ├── Scanner/                 # (Phase 3)
│   │   └── Utilities/
│   ├── Features/
│   │   ├── Welcome/
│   │   ├── Dashboard/
│   │   ├── Modules/
│   │   ├── Documents/
│   │   ├── Scanner/
│   │   ├── PDFViewer/
│   │   ├── Search/
│   │   ├── Favorites/
│   │   └── Settings/
│   ├── DesignSystem/
│   │   ├── Components/              # BrandHeader, SearchBarView, Cards, Rows, Nav...
│   │   └── Theme/                   # Colors, Fonts, Spacing, Radius, Shadows
│   └── Resources/
│       ├── Assets.xcassets/
│       ├── Brand/                   # Logo officiel (source)
│       └── DesignReferences/        # Références visuelles (non UI)
├── ShareExtension/
├── StudyVaultTests/
└── docs/
```

## Principes d'architecture
- MVVM pragmatique : SwiftUI + `@Query`/`@Environment(\.modelContext)` pour le CRUD local simple ; services (`StorageService`) pour la logique fichier.
- Source de vérité : métadonnées en SwiftData, bytes PDF sur disque.
- Stockage partagé app/extension via App Group.
- I/O fichier et hash sur `StorageService` (actor) — jamais sur le MainActor.
- Identifiants de fichiers stables (UUID) ; renommage = métadonnée uniquement.
- Navigation principale custom (`BottomNavigationBar`) pour fidélité visuelle ; pas de double barre native.

## Flux principaux
- **Import Files (Phase 3)** : picker → copie staging (temp) → validation PDF → SHA-256 → move atomique vers Documents → insert SwiftData.
- **Share Extension (Phase 1 squelette / Phase 3 complète)** : NSItemProvider → copie immédiate temp → import via StorageService → insert SwiftData partagé → complète la requête.
- **Scan (Phase 3)** : VisionKit → traitement image → export PDF → même pipeline d'import.
- **Suppression (Phase 2 partielle)** : soft-delete DB (`isTrashed`) + déplacement fichier vers Trash via StorageService (tâche async). Purge définitive Phase 3.

## État de build (honnêteté)
- Code créé/modifié sur Windows sans Xcode/Swift toolchain installé.
- **Non compilé / non testé** dans cet environnement.
- Vérification requise sur macOS + Xcode (simulateur + appareil réel).
