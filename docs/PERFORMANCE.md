# Performance — StudyVault

## Statut
- Principes de base : **IMPLEMENTED (partiel)**
- Mesures Instruments : **PLANNED** (requiert macOS/Xcode)

## Contraintes
- Pas de chargement massif de PDF en mémoire.
- I/O et hash hors MainActor.
- UI fluide (scrolling listes/grilles).
- Génération miniatures/PDF en arrière-plan.

## Mesures en place (Phase 1)
- `StorageService` est un `actor` : import/copie/hash/cleanup sérialisés hors MainActor.
- Hash SHA-256 en streaming (`FileHandle`, chunks 1 Mo).
- Validation PDF par lecture d'en-tête (5 octets), pas de chargement complet.
- Dashboard utilise `@Query` SwiftData et rend des listes simples (`LazyVGrid` / `VStack` limité aux éléments récents).
- Pas de logique lourde dans les `body` SwiftUI.

## Mesures prévues
- Miniatures PDF générées à la demande + cache disque (`Thumbnails/`).
- Ouverture PDF via PDFKit (rendu paresseux natif).
- Scanner : traitement image/export PDF en tâche de fond.
- Pagination/limitation des requêtes pour gros volumes.
- Profiling Instruments : Time Profiler, Allocations, Leaks, File Activity.

## Mesures réelles
Aucune mesure réelle disponible dans cet environnement (Windows, pas de Xcode/Instruments).
Les résultats seront consignés ici après exécution sur macOS/Xcode.
