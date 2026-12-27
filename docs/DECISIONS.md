# Décisions — StudyVault

## D-001 — Cible iOS 17.0 minimum
- **Statut :** ACCEPTÉ (par défaut Phase 1)
- **Contexte :** SwiftData est utilisé pour les métadonnées.
- **Décision :** iOS 17.0 minimum.
- **Conséquence :** simplifie la persistance ; exclut iOS 16.

## D-002 — Swift 5 + strict concurrency complete
- **Statut :** ACCEPTÉ (par défaut Phase 1)
- **Contexte :** l'environnement de build réel n'est pas connu (Xcode non disponible sur cet hôte).
- **Décision :** `SWIFT_VERSION=5.0` + `SWIFT_STRICT_CONCURRENCY=complete` pour compatibilité Xcode 15+ tout en gardant le code concurrency-safe.
- **Conséquence :** migration Swift 6 facilitée.

## D-003 — Stockage PDF plat par UUID
- **Statut :** ACCEPTÉ (par défaut Phase 1)
- **Contexte :** le spec donne `Documents/module-id/document-id.pdf` comme exemple indicatif mais exige aussi des identifiants stables et un renommage cohérent.
- **Décision :** stocker les PDFs sous `Documents/<documentUUID>.pdf` (chemin stable). La hiérarchie module/sous-dossier est portée par la DB.
- **Conséquence :** pas de move fichier lors d'un renommage/déplacement de module ; réduction forte du risque de perte.

## D-004 — SHA-256 = empreinte, pas chiffrement
- **Statut :** ACCEPTÉ
- **Décision :** utiliser CryptoKit SHA-256 pour l'intégrité/déduplication uniquement.
- **Conséquence :** pas de promesse de chiffrement des fichiers.

## D-005 — Sous-dossiers via ModuleEntity récursif
- **Statut :** ACCEPTÉ (par défaut Phase 1)
- **Décision :** `ModuleEntity.parent` / `children` (relation récursive) plutôt qu'une entité Folder séparée.
- **Conséquence :** structure flexible, compatible "Cours/TD/TP/Examens" sans structure imposée.

## D-006 — Tags en entité SwiftData
- **Statut :** ACCEPTÉ (par défaut Phase 1)
- **Décision :** `TagEntity` avec tags système seedés + tags personnalisés.
- **Conséquence :** filtrage/renommage/évolution plus propres qu'un tableau de strings.

## D-007 — App Group partagé
- **Statut :** ACCEPTÉ (placeholder)
- **Décision :** `group.com.youssef.StudyVault` pour partager store SwiftData et fichiers entre app et Share Extension.
- **Conséquence :** nécessite configuration d'équipe/provisioning sur Mac/Xcode.

## D-008 — Identifiants bundle placeholders
- **Statut :** PROVISOIRE
- **Décision :** `com.youssef.StudyVault` et `com.youssef.StudyVault.ShareExtension`.
- **À confirmer :** identifiants/team Apple réels.

## D-009 — Logo officiel conservé comme source
- **Statut :** ACCEPTÉ
- **Décision :** conserver `StudyVault Gold Learning Icon.png` comme ressource officielle ; générer l'AppIcon à partir de ce logo sans changer l'identité.
- **Conséquence :** les écrans SwiftUI recomposent le layout de référence ; l'asset officiel reste dans le projet.

## D-010 — Pas de suppression destructive automatique des orphelins
- **Statut :** ACCEPTÉ
- **Décision :** la réconciliation ne supprimera jamais silencieusement un PDF valide. Mise en quarantaine/corbeille ou signalement.
- **Conséquence :** sécurité des données prioritaire.

## D-011 — Build non vérifié sur cet hôte
- **Statut :** CONSTATÉ
- **Contexte :** machine Windows, aucun Xcode/Swift/xcodebuild.
- **Décision :** tout code produit en Phase 1 est marqué non compilé/non testé ici.
- **Conséquence :** validation build/tests/profiling requise sur macOS + Xcode.
