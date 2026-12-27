# Expo Architecture — StudyVault Mobile

## Statut
- IMPLEMENTED (fondation Phase 1)

## Stack réelle
- Expo SDK: `~58.1.5` (CLI `58.1.27`)
- React Native: `0.88.2`
- React: `19.3.0`
- TypeScript: `~6.0.3`
- Expo Router: `~58.1.2`
- expo-sqlite: installé (SDK 58 compatible)

## Structure réelle
```text
mobile/
  app.json
  package.json
  tsconfig.json
  assets/
    brand/ (logo + références copiées)
  src/
    app/
      _layout.tsx
      index.tsx (redirect welcome/tabs)
      welcome.tsx
      (tabs)/_layout.tsx
      (tabs)/index.tsx
      (tabs)/modules.tsx
      (tabs)/search.tsx
      (tabs)/favorites.tsx
      (tabs)/settings.tsx
      module/[id].tsx
      document/[id].tsx
    database/
      database.ts
      schema.ts
      migrations/001_initial.sql
      repositories/ModuleRepository.ts
      repositories/DocumentRepository.ts
    design-system/
      colors.ts typography.ts spacing.ts radius.ts shadows.ts theme.ts
      components/...
```

## Principes
- Offline-first, local-only.
- DB init lazy/sync natif (Expo SQLite).
- UI séparée des repos DB.
- Pas de backend/auth.

## Limites connues
- Web SQLite non validé (erreur worker WASM observée lors d'un bundle web).
- Cible validée prévue: Expo Go iOS/Android.
