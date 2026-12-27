# Roadmap — StudyVault

## Statuts
- PLANNED / IN_PROGRESS / BLOCKED / IMPLEMENTED / TESTED / VERIFIED

## Phase 0 — Audit du projet
| Tâche | Statut | Notes |
|---|---|---|
| Inventaire fichiers existants | IMPLEMENTED | 3 PNG de référence uniquement |
| Analyse références visuelles | IMPLEMENTED | Welcome, Dashboard, Logo examinés |
| Vérification environnement | IMPLEMENTED | Windows, pas de Xcode/Swift/swiftlint/xcodegen |
| Vérification Git | IMPLEMENTED | Repo initialisé en Phase 1 |
| Rapport + architecture + roadmap | IMPLEMENTED | Validé par demande de démarrage Phase 1 |

## Phase 1 — Fondation
| Tâche | Statut | Notes |
|---|---|---|
| Initialisation Git + .gitignore | IMPLEMENTED |  |
| Arborescence projet | IMPLEMENTED |  |
| Projet Xcode (app + share extension + tests) | IMPLEMENTED (non vérifié build) | `project.pbxproj` généré + `project.yml` |
| App Group / entitlements | IMPLEMENTED (non vérifié) | `group.com.youssef.StudyVault` placeholder |
| Intégration assets/logo | IMPLEMENTED | Logo copié dans Brand + Asset Catalog; AppIcon 1024 généré |
| Modèles SwiftData | IMPLEMENTED (code) | Module/Document/Tag |
| ModelContainer partagé | IMPLEMENTED (code) | Store dans conteneur App Group |
| StoragePaths + StorageService (actor) | IMPLEMENTED (code) | Import/hash/trash/cleanup; pas de réconciliation complète |
| Squelette Share Extension | IMPLEMENTED (code) | Import PDF basique vers store partagé |
| Docs architecture/DB/storage/security/decisions | IMPLEMENTED |  |

## Phase 2 — Design System & écrans
| Tâche | Statut | Notes |
|---|---|---|
| Audit code/références Phase 2 | IMPLEMENTED | Code + docs + assets relus avant modifications |
| Tokens couleurs/typo/spacing/radius/shadows | IMPLEMENTED (code) | Palette Phase 2 alignée (#EAE8E4 border, #E54848 PDF) |
| Composants DS réutilisables | IMPLEMENTED (code) | BrandHeader, SearchBarView, StatisticsCard, ModuleCard, DocumentRow, DocumentActionsMenu, SectionHeader, PrimaryButton, FloatingScannerButton, BottomNavigationBar, EmptyStateView |
| Welcome Screen fidèle à la référence | IMPLEMENTED (code) | Illustration SwiftUI, logo officiel, CTA, mention offline, premier lancement |
| Dashboard fidèle à la référence | IMPLEMENTED (code) | Header, stats SwiftData réelles, modules, récents, FAB, recherche locale |
| Navigation bottom bar custom | IMPLEMENTED (code) | 5 onglets, actif doré, indicateur, pas de double barre |
| États vides + interactions de base | IMPLEMENTED (code) | Aucun module/document/favori/résultat + toggle favori + suppression soft-delete |
| Validation visuelle simulateur/device | BLOCKED | Pas de Xcode/macOS sur cet hôte |
| Dark Mode / VoiceOver audit complet | IN_PROGRESS | Bases posées, validation manuelle requise |

## Phase 3 — Fonctionnalités
| Tâche | Statut |
|---|---|
| Navigation complète (détails modules/documents) | PLANNED |
| Modules CRUD + sous-dossiers | PLANNED |
| Stockage local robuste + réconciliation | PLANNED |
| Documents CRUD complet (ouvrir/renommer/déplacer/partager) | PLANNED |
| Import Files (fileImporter) | PLANNED |
| Share Extension complète (choix module) | PLANNED |
| Scanner VisionKit | PLANNED |
| PDF Viewer (PDFKit) | PLANNED |
| Recherche globale + filtres avancés | PLANNED |
| Favoris + tags | PLANNED |
| Paramètres (Face ID, stockage, corbeille) | PLANNED |

## Phase 4 — Audit & optimisation
| Tâche | Statut |
|---|---|
| Tests XCTest | PLANNED (squelette existant) |
| Audit sécurité | PLANNED |
| Profiling Instruments | BLOCKED (pas de macOS/Xcode ici) |
| Vérification offline | PLANNED |
| Tests récupération | PLANNED |
| Vérification erreurs/états limites | PLANNED |

---

## Mobile Expo (Phase 1)
| Étape | Statut | Notes |
|---|---|---|
| Audit + env Windows/Node/npm | IMPLEMENTED | Node v26.15.0, npm 11.21.3 |
| Init Expo SDK 58 (`mobile/`) | IMPLEMENTED | default@sdk-58, Expo CLI 58.1.27 |
| Design System RN | IMPLEMENTED | tokens + composants |
| Welcome + Dashboard + Tabs | IMPLEMENTED (code) | fidèles aux références, données SQLite |
| SQLite fondation | IMPLEMENTED (code) | `app_settings`, `modules`, `documents`, `tags`, `document_tags` |
| TypeScript | TESTED (PASS) | `npx tsc --noEmit` |
| Expo Doctor | TESTED (PASS) | 20/20 checks |
| Expo Go LAN server | TESTED (démarré) | `exp://192.168.11.107:8081` / Metro running |
| Validation visuelle iPhone réel | BLOCKED/EN ATTENTE | nécessite scan utilisateur Expo Go |

## Dashboard redesign (productivité)
- [x] Remplacer ancien dashboard (stats/modules grid retirés de l'accueil)
- [x] Scanner Hero Card + actions rapides + reprise + récents
- [x] Recherche globale locale (docs/modules)
- [x] Création module en SQLite (réel)
- [x] `last_opened_at` migration additive
- [ ] Scanner caméra réel (phase suivante)
- [ ] Import PDF réel DocumentPicker + copie locale (phase suivante)
- [ ] Lecteur PDF réel + mise à jour page/lastOpenedAt avancée (phase suivante)

## Scanner documentaire (Phase 1-4 fondation)
- Écran scanner réel (`/scanner`) : permission caméra, preview CameraView, flash, switch caméra, capture, import galerie, mode Photo/Multi-pages/Galerie, session pages, aperçu/réordonner/supprimer/rotation, génération PDF (expo-print), sauvegarde locale (expo-file-system) + métadonnées SQLite.
- Scanner natif système (`scanDocumentAsync`) tenté uniquement si API disponible; fallback capture/galerie.
- Limitations: pas de détection contours automatique custom, pas de recadrage manuel UI complet, pas de filtres image UI, SHA-256 non calculé, non validé sur appareil réel.

## Refonte Expo-first (sans C++/OpenCV/modules natifs custom)
- Phase 1 Audit: IMPLEMENTED (rapport livré).
- Phase 2 Nettoyage dépendances: IMPLEMENTED (retiré meemo-document-engine/react-native-neuroscan/react-native-document-scanner-plugin; ajouté expo-sharing).
- Phase 3 UI/navigation: IMPLEMENTED (existant conservé).
- Phase 4 Scanner: IMPLEMENTED (caméra/galerie + scanDocumentAsync si dispo, multipage, sans fake detection).
- Phase 5 Éditeur: PARTIAL (rotation/miroir/recadrage/reset réels; filtres avancés non supportés par expo-image-manipulator).
- Phase 6 Multipage: IMPLEMENTED.
- Phase 7 PDF/partage: IMPLEMENTED (export PDF local, sauvegarde, partage).
- Phase 8 Stockage/gestion docs: PARTIAL (SQLite+fichiers locaux, rename/share/delete/last opened; dossiers=modules existants).
- Phase 9 Tests: PARTIAL (`tsc --noEmit` PASS; expo-doctor PASS avant cleanup final; tests device/offline non exécutés ici).
