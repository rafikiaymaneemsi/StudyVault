# Meemo Document Engine (C++ / OpenCV) — Audit & status

## Status: IN_PROGRESS (audit + scaffold only)

## Phase 0 — Audit (réel)
- Date audit: 2026-12-27 (local workspace)
- Stack: Expo `~58.1.5` (CLI `58.1.27`), React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`.
- Projet: managed Expo (pas de dossiers `android/` / `ios/` présents), pas de `eas.json`, EAS CLI non installé localement.
- New Architecture: Expo SDK 58 / RN 0.88 (new arch par défaut).
- Modules scanner existants: `expo-camera` (`scanDocumentAsync` disponible dans types), `react-native-document-scanner-plugin@2.0.4` (config plugin présent), `react-native-neuroscan@0.1.5` (TurboModule).
- Stockage/DB: expo-sqlite + expo-file-system + PDF export via expo-print.

## Décision architecture (proposée)
- Créer un Expo Module local `modules/meemo-document-engine` (C++ partagé + pont Android/iOS) exposant une API TS stable.
- Garder les scanners existants comme fallback.
- Ne pas supprimer `react-native-document-scanner-plugin` / `react-native-neuroscan`.
- OpenCV: à fournir par SDK natif par plateforme (Android .so/headers, iOS framework) dans le module; non téléchargé/compilé dans cet audit.

## Blocages réels
- BLOCKED: compilation Android/iOS, OpenCV binaries, EAS build, tests device (pas de NDK/Xcode/device/EAS auth sur cette machine).
- BLOCKED: vraie détection 4 coins / homography / auto-capture CV jusqu’à intégration OpenCV compilée.
- IN_PROGRESS: scaffold API + structure module.

## API cible (scaffold)
- `detectDocument(imageUri)`
- `detectCorners(imageUri)`
- `correctPerspective(imageUri, corners)`
- `enhanceDocument(imageUri, options)`
- `processDocument(imageUri, options)`
- `cancelProcessing(jobId)`

## Preuve
- `npx tsc --noEmit`: PASS (avant/après changements code scanner précédents).
- Aucune compilation native Android/iOS exécutée.

## Phase 0/1 prep (fait localement)
- `mobile/eas.json` ajouté (profils development/preview/production).
- `mobile/modules/meemo-document-engine` lié en dépendance locale (`file:./modules/meemo-document-engine`).

## Commandes next (à exécuter sur machine/dev cloud configuré)
```powershell
cd mobile
npm install
npx expo install expo-dev-client
npx eas login
npx eas build:configure
npx expo prebuild
npx eas build --profile development --platform ios
npx eas build --profile development --platform android
```

## Blocage restant
- Intégration OpenCV réelle (C++/JNI/ObjC++) + build natif + tests appareil = BLOCKED sur cet environnement (pas Xcode/NDK/device).

## Phase 1 (code source réel posé, NON compilé)
Fichiers C++/natifs créés:
- `cpp/meemo_document_engine.hpp/.cpp` (OpenCV: imread, cvtColor, GaussianBlur, Canny, dilate, findContours, approxPolyDP, isContourConvex, getPerspectiveTransform, warpPerspective, imwrite)
- `android/CMakeLists.txt`, `android/build.gradle`, `android/src/main/cpp/meemo_jni.cpp`, `android/src/main/java/.../MeemoDocumentEngineModule.kt`
- `ios/MeemoDocumentEngineBridge.h/.mm`, `ios/MeemoDocumentEngineModule.swift`, `MeemoDocumentEngine.podspec`
- TS: `src/index.ts`, `src/NativeMeemoDocumentEngine.ts`

Fonctions exposées (source): `detectDocument(imagePath)`, `correctPerspective(imagePath,corners,outputPath)`.
Compilations/tests natifs: AUCUNE (pas NDK/Xcode/OpenCV SDK/prebuild/EAS/device ici). `tsc --noEmit` PASS.
