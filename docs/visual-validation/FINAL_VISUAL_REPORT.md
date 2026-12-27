# Final Visual Validation Report (Web preview)

## Scope
- Visual validation performed in browser (React Native Web via Expo) on Windows.
- Native iOS rendering / Liquid Glass iOS 26+ was **not** validated on a real iPhone in this session.

## References
- `docs/visual-validation/references/welcome-reference.png`
- `docs/visual-validation/references/dashboard-reference.png`
- `docs/visual-validation/references/studyvault-logo.png`

## Iterations
- **Iteration 1 (completed):** web preview setup + real screenshots + comparison artifact + code fixes.
- Further iterations on real iPhone screenshots are still required for pixel-level iOS fidelity.

## What was actually done
- Started Expo web preview (`npx expo start --web --port 8082`) and confirmed server responded (HTTP 200).
- Created browser preview page: `mobile/public/preview.html` (iPhone-style mockup frame for visual inspection).
- Captured real web screenshots with Playwright (Edge channel):
  - `docs/visual-validation/iteration-01/welcome-screen.png`
  - `docs/visual-validation/iteration-01/dashboard-screen.png`
  - `docs/visual-validation/iteration-01/welcome-mockup.png`
  - `docs/visual-validation/iteration-01/dashboard-mockup.png`
  - `docs/visual-validation/iteration-01/comparison.png`
- Added web-safe DB shim for preview (`mobile/src/database/database.web.ts`) so Expo web can render UI without SQLite WASM worker crash; native DB remains `mobile/src/database/database.ts`.
- Kept dashboard preview fixtures **web-only** behind `?preview=1` (no production/user data mutation).

## Visual comparison (code + captured web render vs references)
- **Welcome:** logo/wordmark/underline/tagline/CTA/offline/decor/illustration composition present. Main remaining gaps: exact illustration proportions/curve/phone angle/details vs reference (RN approximation), typography rendering differences on web.
- **Dashboard:** header, greeting, search, 4 stats, modules grid, recents list, FAB, floating bottom nav present. Preview-data screenshot matches reference structure closely; real-data mode shows empty state (expected).
- **Bottom nav:** floating rounded bar with active gold indicator implemented. Web uses translucent fallback; native iOS uses `GlassView` when `isLiquidGlassAvailable()` is true.

## Metrics
- Automated pixel-diff/SSIM: **not run** (no image-diff tool installed in environment; Playwright screenshots captured). Visual side-by-side comparison artifact created.

## Tests executed
- `npx tsc --noEmit` (mobile): PASS
- `npx expo-doctor`: PASS (20/20) *(previous run in this session)*
- Expo web server: started and responded on `http://localhost:8082/`

## Remaining limitations / differences
- Web preview is not an iOS-native certification (font rendering, layout engine, blur/glass behavior differ).
- `expo-glass-effect` native Liquid Glass cannot be visually validated in browser; code path is guarded for iOS availability.
- Welcome illustration is a RN component approximation (not original vector source) and still needs fine tuning from real iPhone screenshots.
- No real-device iPhone screenshots were captured by the agent in this session.

## Files added/updated for validation
- `mobile/public/preview.html`
- `mobile/src/database/database.web.ts`
- `mobile/src/database/database.ts` (native kept)
- `mobile/src/app/(tabs)/index.tsx` (web-only preview fixtures behind `preview=1`)
- `mobile/src/design-system/components/BottomNavigationBar.tsx` (native GlassView guard + web fallback)
- `docs/visual-validation/*` (references, iteration-01 captures, comparison, this report)
- **Erreur web transitoire observée pendant hot reload**: `DocumentRow` (ancienne version avec Pressables imbriqués) a produit une erreur web; corrigé dans le code (structure Pressable interne + bouton menu séparé). Captures web prises après correction.
