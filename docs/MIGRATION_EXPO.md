# Migration Expo — StudyVault

## Statut
- Phase 0 (Audit) : IMPLEMENTED
- Phase 1 (Fondation Expo) : IMPLEMENTED (code + vérifications statiques) / Expo Go serveur démarré (LAN)

## Contexte
StudyVault existe en version native Swift/SwiftUI (Phases 1-2) dans le même dépôt.
La migration vers React Native + Expo + TypeScript est réalisée de manière **non destructive** dans `mobile/`.

## Décisions de migration
- Nouveau code Expo dans `mobile/` uniquement.
- Aucun fichier Swift supprimé/modifié par cette phase (les modifs Swift antérieures de validation restent présentes et non commitées).
- Aucune authentification, aucun backend, aucun cloud obligatoire.
- Stockage local/offline-first.
- Expo Router pour la navigation.
- SQLite (expo-sqlite) pour les métadonnées.
- Flag welcome persisté localement (table `app_settings` dans SQLite).

## Ressources réutilisées
- Logo officiel copié dans `mobile/assets/brand/studyvault-logo.png`.
- Références UI copiées dans `mobile/assets/brand/welcome-reference.png` et `mobile/assets/brand/dashboard-reference.png`.
- Originaux racine conservés.

## Environnement / versions réelles
- Windows 11 Pro (10.0.26300)
- Node.js v26.15.0
- npm 11.21.3
- Expo CLI (local): 58.1.27
- Expo SDK: 58.1.5 (template `default@sdk-58`)

## Avancement
| Étape | Statut | Notes |
|---|---|---|
| Audit projet Swift/docs | IMPLEMENTED | Projet Swift + docs + validation présents |
| Vérification environnement Windows/Node/npm | IMPLEMENTED | Node/npm/Expo CLI OK |
| Création `mobile/` + Expo init | IMPLEMENTED | create-expo-app default@sdk-58 |
| Design System RN | IMPLEMENTED | tokens + composants de base |
| Welcome Screen | IMPLEMENTED (code) | fidèle à la référence, persistance locale |
| Dashboard | IMPLEMENTED (code) | stats SQLite réelles, recherche locale, états vides |
| Navigation tabs | IMPLEMENTED (code) | 5 onglets + routes module/document |
| SQLite fondation | IMPLEMENTED (code) | DB + tables + repos + test manuel via code |
| Expo Go QR/LAN | IN_PROGRESS | serveur Metro démarré LAN (voir WINDOWS_SETUP) |

## Notes
- `src/app/index.tsx` et `src/app/explore.tsx` (template Expo) supprimés car conflit de routing avec la nouvelle structure.
- SQLite web (expo-sqlite WASM) non validé; cible principale = Expo Go iOS/Android.
