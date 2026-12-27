# Sécurité — StudyVault

## Statut
- Principes de base : **IMPLEMENTED (partiel)**
- Verrouillage Face ID : **PLANNED** (Phase 3)
- Audit complet : **PLANNED** (Phase 4)

## Principes
- 100 % offline, aucune donnée envoyée vers un serveur.
- Aucun compte, aucune authentification distante.
- Données stockées localement dans le conteneur App Group de l'app.

## Mesures implémentées (Phase 1)
- Stockage dans conteneur App Group (sandbox iOS).
- Protection fichier appliquée aux PDF importés : `completeUntilFirstUserAuthentication`.
- Validation basique des imports PDF (signature `%PDF-`).
- Hash SHA-256 calculé en streaming (déduplication/intégrité), **pas de chiffrement**.
- Nettoyage des fichiers temporaires d'import (au démarrage, >24h).
- Share Extension : copie immédiate du fichier fourni par `NSItemProvider` avant traitement (pas de conservation d'URL temporaire externe).

## Mesures prévues
- Verrouillage Face ID / Touch ID optionnel (LocalAuthentication), désactivé par défaut.
- Vérification d'intégrité (re-hash à la demande / lors de la réconciliation).
- Réconciliation DB/fichiers sans suppression destructive automatique.
- Journalisation minimale sans contenu sensible.
- Gestion explicite des erreurs d'accès security-scoped.

## Risques suivis
| Risque | Sévérité | Statut |
|---|---:|---|
| Perte de fichier lors d'un import interrompu | Critique | Mitigation partielle (staging + cleanup) |
| Incohérence DB/fichier | Critique | Mitigation partielle (ordre d'opérations), réconciliation à faire |
| Suppression accidentelle | Critique | Soft delete prévu, UI de confirmation à faire |
| Fuite fichiers temporaires | Moyen | Nettoyage au démarrage |
| Accès concurrents app/extension | Moyen | Actor + conteneur partagé, à valider sur device |

## Scanner
- Permissions caméra/galerie demandées à l’usage.
- Pas d’upload réseau; traitement local.
- Pas de SHA-256 scan pour l’instant (à ajouter).
- Erreurs utilisateur affichées (permission/capture/génération/sauvegarde).
