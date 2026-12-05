# GRAND-STADIUM: WORLD FOOTBALL

A zero-TypeScript Vue 3 + Three.js football game prototype with a live 3D pitch, keyboard/touch actions, match clock, scoring, offline shell caching and Capacitor Android packaging.

## Stack
- Vue 3.5, Vite, Pinia, pure ES2024 JavaScript
- Three.js WebGL renderer
- Capacitor 6 / Android Gradle release pipeline
- Vercel static SPA deployment

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Controls
- WASD: move the highlighted player
- J: pass
- K: shoot
- L: through pass
- Space: sprint
- Mobile: use the on-screen action buttons

## Scope and honest status
The current baseline implements the playable 3D match foundation and core scoring loop. Advanced referee/offside logic, complete 22-player AI, tournament progression, native sensor plugins, replay export, QR share codes and the full cloth-net simulation remain staged work and are not represented as completed features.

## Android
GitHub Actions creates an Android release APK and publishes it as the `grand-stadium-apk` workflow artifact. The current workflow uses the default Android debug signing configuration unless a release signing setup is added later.
