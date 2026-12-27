# Windows Setup — StudyVault Mobile (Expo)

## Prérequis
- Windows 11
- Node.js
- npm
- Expo Go sur iPhone (App Store) — même réseau Wi-Fi que le PC

## Environnement vérifié
- Windows 11 Pro 10.0.26300
- Node.js `v26.15.0`
- npm `11.21.3`
- Expo CLI local `58.1.27`
- Expo SDK `58.1.5`

## Installation
```powershell
cd mobile
npm install
```

## Lancer Expo Go (LAN)
```powershell
cd mobile
npx expo start --lan
```

## URL LAN détectée lors du test
- Metro bundler: `http://localhost:8081` (packager running)
- IP LAN machine (Wi-Fi): `192.168.11.107`
- URL Expo Go (à ouvrir/scanner): `exp://192.168.11.107:8081`

> Si le QR code ne s'affiche pas correctement dans le terminal, ouvrir Expo Go sur iPhone et saisir/ouvrir l'URL `exp://192.168.11.107:8081` (ou scanner le QR si affiché).

## Instructions iPhone
1. Installer **Expo Go** depuis l'App Store.
2. Connecter l'iPhone au même Wi-Fi que le PC.
3. Scanner le QR code du terminal, ou ouvrir l'URL `exp://192.168.11.107:8081` dans Expo Go.
4. Ouvrir StudyVault.
5. Vérifier le Welcome Screen.
6. Appuyer sur **Commencer**.
7. Vérifier le Dashboard.
8. Naviguer dans les 5 onglets (Accueil, Modules, Recherche, Favoris, Paramètres).
9. Garder le terminal Expo ouvert pendant le test.

## Commandes utiles
```powershell
cd mobile
npx tsc --noEmit
npx expo-doctor
npm ls --depth=0
npx expo start --lan
npx expo start --tunnel   # si le LAN est bloqué
```

## Limitations Windows
- Pas de build iOS local (Xcode/macOS requis). Utiliser EAS Build cloud.
- Share Extension iOS / modules natifs avancés: nécessitent Development Build / EAS.
- Expo Go ne valide pas les modules natifs custom.
