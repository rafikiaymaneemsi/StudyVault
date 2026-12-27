# UI/UX — StudyVault

## Statut
- Design tokens (couleurs/typo/espacements/rayons/ombres) : **IMPLEMENTED (code)**
- Welcome screen : **IMPLEMENTED (code, fidèle à la référence ; non validé visuellement sur simulateur)**
- Dashboard : **IMPLEMENTED (code, fidèle à la référence ; non validé visuellement sur simulateur)**
- Navigation (bottom bar custom) : **IMPLEMENTED (code)**
- Composants Design System dédiés : **IMPLEMENTED (code)**
- États vides : **IMPLEMENTED (code)**
- Dark Mode : **IN_PROGRESS** (tokens dynamiques prêts, validation visuelle requise sur Xcode)
- Dynamic Type / VoiceOver : **IN_PROGRESS** (bases posées : styles système, labels/accessibility, tailles adaptatives ; audit complet à faire)
- Tests UI / captures simulateur : **BLOCKED** (pas de Xcode sur cet hôte Windows)

## Références visuelles (sources de vérité)
- `StudyVault_ Votre bibliothèque universitaire.png` — Welcome Screen (conservée à la racine + copie `Resources/DesignReferences/`)
- `StudyVault Dashboard en français.png` — Dashboard (conservée à la racine + copie `Resources/DesignReferences/`)
- `StudyVault Gold Learning Icon.png` — Logo officiel (conservé à la racine + copie `Resources/Brand/` + `Assets.xcassets`)

Les références ne sont jamais utilisées comme fond d'interface. Le logo officiel est utilisé comme ressource graphique.

## Tokens

### Couleurs
| Token | Light | Dark (prévu) |
|---|---|---|
| `svBackground` | `#FFFDF9` | `#111111` |
| `svSurface` | `#FFFFFF` | `#1C1C1E` |
| `svSurfaceAlt` | `#F4F3F1` | `#2A2A2A` |
| `svPrimary` / texte principal | `#171717` | `#F5F5F5` |
| `svAccent` (or) | `#DDAA39` | `#DDAA39` |
| `svTextSecondary` | `#777777` | `#A0A0A0` |
| `svBorder` | `#EAE8E4` | blanc 10% |
| `svPDF` | `#E54848` | `#E54848` |
| `svSuccess` | `#4A9B6D` | `#4A9B6D` |
| `svWarning` | `#E7A23C` | `#E7A23C` |

### Typographie
- SF Pro (système), styles SwiftUI / Dynamic Type.
- Hiérarchie : large title bold (salutation), title2 bold (sections), headline semibold, body, subheadline, caption, button semibold.

### Espacements
- Échelle : 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 (`SVSpacing`).

### Rayons
- `SVRadius` : 10 / 14 / 18 / 24 / pill.

### Ombres
- `SVShadow` : `card`, `floating`, `soft` (discrètes).

## Composants (DesignSystem/Components)
| Composant | Rôle |
|---|---|
| `BrandHeader` (+ `BrandLogoMark`, `BrandWordmark`) | Identité StudyVault (logo officiel + wordmark) |
| `SearchBarView` | Recherche avec loupe, champ, clear, bouton filtres |
| `StatisticsCard` | Carte statistique (icône/badge, valeur, label) |
| `ModuleCard` | Carte module (icône, nom, nb documents, accent, chevron) |
| `DocumentRow` | Ligne document PDF (badge PDF, nom, date/module, menu) |
| `DocumentActionsMenu` | Actions document (ouvrir/renommer/déplacer/favori/partager/supprimer) |
| `SectionHeader` | Titre de section + action "Tout voir" |
| `PrimaryButton` | Bouton principal noir |
| `FloatingScannerButton` | Bouton flottant scanner (action Phase 3) |
| `BottomNavigationBar` | Navigation 5 onglets, actif doré + indicateur |
| `EmptyStateView` | État vide avec icône, message, action optionnelle |

## Écrans

### Welcome (`Features/Welcome/WelcomeView.swift`)
- Fond crème + décor doré doux en arrière-plan.
- Logo officiel centré + wordmark "Study / Vault" (Vault doré, soulignement discret).
- Tagline exacte.
- Illustration SwiftUI (smartphone + scan + cartes Scanner/Importer/Organiser + dossier PDF + accents dorés), sans capture écran.
- CTA "Commencer" (bouton noir) -> Dashboard.
- Mention "100 % hors ligne · Vos documents restent sur votre appareil".
- Affiché uniquement au premier lancement (`@AppStorage hasCompletedWelcome`).

### Dashboard (`Features/Dashboard/DashboardView.swift`)
- Header : logo + StudyVault à gauche, réglages à droite (bascule onglet Paramètres).
- "Bonjour 👋" + sous-titre.
- Barre de recherche fonctionnelle (filtre local modules/documents dans la limite Phase 2).
- 4 cartes stats réelles SwiftData : Modules / Documents / PDF / Favoris.
- Section "Vos modules" (grille 2 colonnes, max 4 sur dashboard) + "Tout voir".
- Section "Récents" (5 derniers documents non supprimés) + "Tout voir".
- FAB scanner présent (action scanner Phase 3).
- États vides : aucun module, aucun document, aucun résultat de recherche.

### Modules / Recherche / Favoris / Paramètres
- Vues cohérentes avec le Design System.
- Modules : liste/grille des modules réels + état vide.
- Recherche : recherche locale par nom document/module + état vide / aucun résultat.
- Favoris : liste des favoris réels + état vide avec explication.
- Paramètres : informations application/confidentialité (sobre, sans fausses fonctionnalités).

## Navigation
- `AppRootView` : Welcome puis conteneur principal.
- Navigation principale : barre custom `BottomNavigationBar` (Accueil, Modules, Recherche, Favoris, Paramètres), actif doré + indicateur.
- Pas de `TabView` natif pour éviter la double barre.
- Les écrans internes utilisent `NavigationStack` quand pertinent.

## Accessibilité / responsive (bases)
- Labels/accessibility sur logo, boutons, barre de recherche, stats, cartes modules, actions.
- Dynamic Type via styles système / fonts SwiftUI.
- `ScrollView` sur Welcome et écrans de contenu.
- Layout flexible (grilles adaptatives, `fixedSize` vertical, pas de largeurs fixes bloquantes).

## Limites connues (Phase 2)
- Validation visuelle réelle (simulateur/device), Dark Mode et VoiceOver complet : non exécutées ici.
- Actions document Ouvrir/Renommer/Déplacer/Partager : visibles mais désactivées (Phase 3).
- Scanner : bouton présent, flux non implémenté (Phase 3).
- Filtres avancés recherche : non implémentés (Phase 3).

---

## Mobile Expo (Phase 1) — ajouté
- Welcome Screen Expo (`mobile/src/app/welcome.tsx`) : logo officiel, Study/Vault + soulignement, tagline, illustration RN, CTA Commencer, mention offline, persistance locale.
- Dashboard Expo (`mobile/src/app/(tabs)/index.tsx`) : header, salutation, recherche locale, 4 stats SQLite réelles, modules, récents, FAB (placeholder explicite), états vides.
- Navigation Expo Router : welcome + tabs (5 onglets) + routes `module/[id]`, `document/[id]`.
- Design System RN : tokens + composants (`BrandHeader/Wordmark`, `PrimaryButton`, `SearchBar`, `StatisticsCard`, `ModuleCard`, `DocumentRow`, `SectionHeader`, `FloatingScannerButton`, `BottomNavigationBar`, `EmptyState`).
- Statut: IMPLEMENTED (code). Validation visuelle sur iPhone Expo Go: serveur LAN démarré, test utilisateur requis.
## Audit visuel (cycle UI fidélité) — comparaison code/références

| Élément | Référence | Implémentation actuelle | Correction |
|---|---|---|---|
| Logo (Welcome/Dashboard) | Logo officiel centré (Welcome) / gauche (Dashboard) | `BrandLogoMark` utilise l'asset officiel copié | Conservé |
| Wordmark | `Study` noir + `Vault` doré, soulignement doré fin (Welcome) | `BrandWordmark` split noir/doré + underline | Conservé/ajusté taille |
| Header Dashboard | Logo + wordmark gauche, réglages droite | `BrandHeader` avec settings icon à droite | Conservé |
| Search | Fond gris clair, loupe, placeholder, filtre droite | `SearchBar` fond `#F3F2F0`, icônes gauche/droite | Ajusté couleurs/taille |
| Statistiques | 4 cartes horizontales compactes | 4 `StatisticsCard` en row, valeurs SQLite réelles | Ajusté style/badge PDF |
| Modules | Grille 2 colonnes, carte teintée, icône sombre, quart de cercle | `ModuleCard` tint + dark icon box + corner accent + chevron | Refondu pour matcher |
| Documents | Ligne blanche, PDF rouge, titre gras, sous-texte, menu 3 points | `DocumentRow` badge PDF rouge/blanc + meta + ellipsis | Ajusté |
| Scanner FAB | Bouton noir circulaire au-dessus nav | `FloatingScannerButton` noir, icône scan blanche, position absolue | Conservé |
| Navigation | Barre flottante arrondie/translucide, actif doré + indicateur | `BottomNavigationBar` flottante + `GlassView` iOS dispo + fallback | Refondu |
| Welcome déco/illustration | Blobs haut-gauche, vagues bas noir/or, phone+scan+actions+dossier PDF+anneau doré | Composition RN (views) approximant la référence | Ajusté (anneau unique, rotation phone) |

---

## Dashboard Redesign (productivité) — implémenté
- Ancien dashboard remplacé (suppression de la grille stats et de la grille modules de l'accueil).
- Nouvelle structure: Header, Greeting, Global Search, Scanner Hero Card, Quick Actions (Importer PDF / Nouveau module), Reprendre (dernier document consulté), Documents récents (max 4), Bottom Navigation.
- Actions réelles: recherche locale documents/modules, création de module en SQLite (modal), ouverture document, enregistrement `last_opened_at` à l'ouverture du document, liste "Tous les documents".
- Actions non implémentées (honnêtes, sans simulation): scanner caméra multipage, import DocumentPicker/copie fichier/métadonnées PDF. Routes dédiées `/scanner` et `/import` avec statut explicite.
- Migration DB additive: `documents.last_opened_at` (+ index).

## Navigation (Native Tabs iOS) — implémenté
- `src/app/(tabs)/_layout.tsx` migré de `Tabs` + `BottomNavigationBar` custom vers `NativeTabs` (`expo-router/native-tabs`, SDK 58).
- 5 onglets conservés: Accueil, Modules, Recherche, Favoris, Paramètres.
- Icônes iOS SF Symbols: `house/house.fill`, `folder/folder.fill`, `magnifyingglass`, `star/star.fill`, `gearshape/gearshape.fill`.
- Icônes Android Material: home/folder/search/star/settings.
- Couleur active: `#DDAA39` (tint). Pas de barre custom, pas de GlassView/BlurView custom.
- `src/features/dashboard/screens/DashboardScreen.tsx`: padding bottom réduit pour laisser le contenu passer derrière la barre système native.

## Page Modules (Mes modules) — refonte
- Header supprimé (pas de logo/wordmark/settings en haut).
- Structure: titre "Mes modules" + sous-titre, recherche "Rechercher un module..." + filtre, grande carte noire "Créer un nouveau module", grille 2 colonnes de modules, navigation native en bas.
- Recherche temps réel locale + tri (nom, nb documents, date création, récemment modifié).
- Création module réelle en SQLite (modal nom/icône/couleur, validation nom vide, gestion doublon nom).
- Actions module réelles/partielles: ouvrir détail module; suppression avec confirmation (réelle). Renommage/déplacement avancé non implémentés.
- États vides: aucun module / aucun résultat recherche.
