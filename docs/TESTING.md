# Tests — StudyVault

## Statut
- Squelette XCTest : **IMPLEMENTED (code)**
- Exécution des tests : **BLOCKED** dans cet environnement (Windows, pas de Xcode/xcodebuild)
- Tests UI (captures Welcome/Dashboard) : **BLOCKED** (pas de simulateur iOS disponible)

## Tests présents
Fichier : `StudyVaultTests/StorageServiceTests.swift`
- `testComputeSHA256HexReturnsStableHash` — vérifie hash stable + longueur 64.
- `testValidatePDFAcceptsValidHeader` — accepte un en-tête `%PDF-`.
- `testValidatePDFRejectsInvalidHeader` — rejette un contenu non-PDF.
- `testFileSizeReturnsExpectedValue` — taille fichier correcte.

**Exécution :** non exécutée ici.

## Vérifications statiques réalisées (Phase 2, cet hôte)
- Inspection des sources Swift modifiées/créées (lecture manuelle des fichiers clés).
- Vérification d'équilibre des accolades sur tous les fichiers Swift app/share extension/tests : **OK** (script PowerShell).
- Vérification de la présence des nouveaux composants dans `project.pbxproj` : **OK**.
- Vérification Git des fichiers modifiés : **OK** (`git status` / `git diff --stat`).

## Vérifications NON réalisées (bloquées / à faire sur macOS)
- Compilation Xcode (`xcodebuild build`).
- Exécution XCTest (`xcodebuild test`).
- Lancement simulateur iOS.
- Captures d'écran Welcome/Dashboard.
- Validation visuelle pixel/référence sur device/simulateur.
- Audit VoiceOver complet.
- Audit Dynamic Type complet (tailles d'accessibilité).
- Profiling Instruments.

## Commandes à exécuter sur Mac
```bash
# Build
xcodebuild build -project StudyVault.xcodeproj -scheme StudyVault -destination 'platform=iOS Simulator,name=iPhone 15'

# Tests
xcodebuild test -project StudyVault.xcodeproj -scheme StudyVault -destination 'platform=iOS Simulator,name=iPhone 15'

# Lancer dans Xcode puis capturer Welcome + Dashboard (Light/Dark, petit/grand iPhone)
open StudyVault.xcodeproj
```

## Plan de tests (à implémenter)
### Unitaires
- [ ] CRUD modules (création/renommage/suppression/sortOrder/sous-dossiers)
- [ ] CRUD documents (renommage/déplacement/favori/tags)
- [ ] Import PDF (copie, hash, taille, validation, doublon)
- [ ] Déplacement vers corbeille / restauration / purge
- [ ] Réconciliation DB/fichiers (orphelins)

### Intégration
- [ ] fileImporter (flux complet)
- [ ] Share Extension (NSItemProvider -> fichier partagé -> DB)
- [ ] Scanner -> génération PDF -> enregistrement
- [ ] Ouverture PDF (PDFKit)
- [ ] Recherche/filtres

### Non-fonctionnels
- [ ] Gros fichiers (mémoire stable)
- [ ] Concurrence (imports simultanés)
- [ ] Offline complet
- [ ] Interruption import/récupération
- [ ] Cohérence stockage/base de données

## Règle
Un test non exécuté n'est jamais déclaré réussi.

---

## Mobile Expo — vérifications exécutées (Windows)
| Commande | Résultat |
|---|---|
| `npm ls --depth=0` (mobile) | OK (deps SDK 58 installées, expo-sqlite + vector-icons ajoutés) |
| `npx expo --version` | `58.1.27` |
| `npx tsc --noEmit` | PASS (après corrections TS) |
| `npx expo-doctor` | PASS (20/20 checks) |
| `npx expo start --lan` | Metro lancé (`http://localhost:8081`, packager running). LAN IP détectée `192.168.11.107` => `exp://192.168.11.107:8081` |

## Non exécuté / limitations
- Aucune compilation native iOS/Android (`eas build` / Xcode / Gradle) exécutée.
- Aucune validation sur iPhone réel par l'agent (QR/URL fournis pour test utilisateur).
- SQLite web (WASM worker) a montré une erreur en bundle web (top-level sync DB dans contexte web) — la cible de cette phase est Expo Go iOS/Android; la DB est lazy-init mais le support web SQLite reste à valider/adapter.
## Cycle UI fidélité (code) — suite
- `npx tsc --noEmit` (mobile): PASS
- `npx expo-doctor`: PASS (20/20)
- Serveur Expo: arrêté à la demande utilisateur (pas de capture device automatique dans cet environnement).
- Capture iPhone/Expo Go requise manuellement: `cd mobile; npx expo start --lan` puis ouvrir `exp://192.168.11.107:8081` dans Expo Go (même Wi-Fi).

## Dashboard redesign
- `npx tsc --noEmit` (mobile): PASS après refonte dashboard.
- Vérification manuelle code: routes `/scanner`, `/import`, `/documents` créées; création module SQLite câblée; `last_opened_at` enregistré à l'ouverture document.
- Non testé sur iPhone/Expo Go dans cette session (serveur non lancé). Scanner/import réels non implémentés (écrans de statut honnêtes).

## Native Tabs
- `npx tsc --noEmit`: PASS après migration NativeTabs.
- Validation iOS 26+ Liquid Glass / transparence réelle: NON testée ici (Windows, pas d'iPhone). À valider sur iPhone réel avec Expo Go/dev build selon support SDK 58.

## Modules page
- `npx tsc --noEmit` (mobile): PASS après refonte Modules.
- Vérifié en code: pas de BrandHeader/logo/settings sur la page Modules; création/suppression SQLite branchées.
- Non testé sur iPhone réel dans cette session.

## Scanner
- `npx tsc --noEmit`: PASS après intégration scanner.
- Packages installés (SDK 58): expo-camera, expo-image-picker, expo-image-manipulator, expo-print, expo-file-system.
- Non testé sur iPhone/Android réel: caméra, permissions, flash, capture, galerie, scanDocumentAsync, génération PDF, taille fichier. Validation web/native mobile requise.

## Scanner (mise à jour implémentation)
- Flux réel: capture caméra (expo-camera) + import galerie (expo-image-picker) + session multi-pages (store en mémoire) + aperçu (rotation/réordonnancement/suppression) + génération PDF (expo-print) + sauvegarde locale (expo-file-system) + insertion SQLite.
- Routes: `/scanner`, `/scan-preview`, `/scan-save`.
- Limites confirmées: pas de détection auto des contours/perspective, pas de recadrage manuel UI, pas de filtres luminosité/contraste/N&B (API image-manipulator limitée), SHA-256 non calculé, pas de test appareil réel.

## Refonte Expo-first
- `npm uninstall meemo-document-engine react-native-neuroscan react-native-document-scanner-plugin` : OK.
- `npx expo install expo-sharing` : OK.
- `npx tsc --noEmit` : PASS.
- `npx expo-doctor` : 20/20 PASS (avant cleanup final des refs code).
- Tests non exécutés: device iOS/Android, caméra réelle, scan natif réel, partage réel, offline complet sur appareil.
