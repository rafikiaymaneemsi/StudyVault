# Stockage — StudyVault

## Statut
- Structure des dossiers : **IMPLEMENTED (code)**
- Service de stockage : **IN_PROGRESS** (import/hash/trash/cleanup implémentés, non testés sur macOS)
- Réconciliation complète : **PLANNED**

## Principe
- Les PDF sont stockés sur le système de fichiers (FileManager).
- SwiftData ne contient que les métadonnées.
- Le conteneur App Group est utilisé pour partager les fichiers entre l'app et la Share Extension.

## Arborescence (dans le conteneur)
```
<Container>/StudyVault/
  Documents/
    <documentUUID>.pdf
  Thumbnails/
    <documentUUID>.jpg
  Temporary/
    Imports/
      <uuid>.pdf
  Trash/
    <documentUUID>.pdf
  Database/
    StudyVault.store
```

## Décisions
- **Chemin physique stable par UUID** (pas de renommage fichier lors d'un rename). Le renommage modifie `displayName` en DB.
- **Stockage plat** pour les PDF (la hiérarchie module/sous-dossier est portée par la DB). Évite les moves fichiers risqués.
- Les fichiers temporaires sont nettoyés au démarrage (âge > 24h, politique initiale).

## Pipeline d'import (cible)
1. Obtenir l'accès security-scoped si nécessaire.
2. Copier la source vers `Temporary/Imports/<uuid>.pdf`.
3. Valider le fichier (signature `%PDF-`, taille > 0).
4. Calculer SHA-256 (streaming).
5. Détecter doublon (hash + taille) via DB.
6. Déplacer atomiquement vers `Documents/<documentID>.pdf`.
7. Appliquer la protection fichier.
8. Insérer/mettre à jour l'enregistrement SwiftData.
9. Nettoyer le staging en cas d'erreur.

## Suppression
- Soft delete : `isTrashed=true`, `trashedAt=now`, fichier déplacé vers `Trash/`.
- Restauration : `isTrashed=false`, fichier replacé dans `Documents/`.
- Purge définitive : suppression fichier (Trash/Documents) + suppression miniature + suppression DB.

## Cohérence & récupération
- Au lancement : `ensureBaseDirectoriesExist()` + nettoyage temp.
- À implémenter : réconciliation orphelins (DB sans fichier / fichier sans DB) avec stratégie sûre (mise en corbeille, jamais suppression silencieuse d'un PDF valide).

## Limites connues (Phase 1)
- Pas de détection de doublon branchée sur la DB (service fichier seulement).
- Pas de réconciliation complète.
- Pas de génération de miniature.

## Scanner / documents
- PDF scanné généré en temporaire puis copié vers `documentDirectory/StudyVault/Documents/<id>.pdf`.
- Insertion SQLite après copie réussie; nettoyage temp best-effort.
- SHA-256 non calculé pour l’instant (champ vide).
