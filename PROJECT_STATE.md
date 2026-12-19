# Estado del Proyecto: Núcleo Cero (VICO Alquimia Cuántica)

## 1. Stack y Librerías Instaladas
- **Core:** React 19.0.1, TypeScript 7.0.2, Vite 8.3.0 (SPA).
- **Estilos:** Tailwind CSS v4.3.3 (@tailwindcss/vite). Tipografías: Chakra Petch, Plus Jakarta Sans, JetBrains Mono.
- **Iconografía:** Lucide React (0.546.0).
- **PWA & Offline:** `vite-plugin-pwa` (v2.0.0) con Workbox, Web App Manifest y Service Worker autoupdate.
- **Audio y Voz:** Web Audio API procedural nativa (SFX videojuegos + banda sonora consola activable en Ajustes) + Web Speech API (`SpeechSynthesis`).
- **Multijugador Local P2P:** `RTCPeerConnection` + `RTCDataChannel` (WiFi/LAN con QR SVG procedural `qrSvg.ts`), Web Bluetooth GATT y `BroadcastChannel`.
- **Pruebas y Ejecución:** `node:test` y `node:assert/strict` ejecutados con `tsx` (v4.21.0).

## 2. Árbol de Archivos y Funciones
- `index.html` / `metadata.json` / `vite.config.ts`: Shell HTML, metadatos PWA y configuración Vite/Workbox.
- `src/main.tsx` / `src/App.tsx`: Punto de entrada, registro PWA y orquestador de estado/rutas/poderes/avatares/niveles secretos.
- `src/index.css`: Directivas Tailwind v4 (`@custom-variant dark`), bordes de reactor y animaciones.
- `src/types/game.ts`: Interfaces TypeScript (25 niveles + secretos, 5 `AvatarId`, `StageInteractiveItemDef`, `SideMissionDef`, `CoopPlayerState`, `CoopMessage`, `CameraViewMode`, `SectorEnvironment` con 5 nuevos entornos `env_*`, `h2sPpm`, `dustPct`).
- `src/data/`:
  - `levels.ts`: `LEVELS_DATA` (`1..15` subterráneos/orbitales + Pack 3 `16..20` ecosistemas al aire libre + Pack 4 `21..25` Expedición Extrema: Fosa Abisal, Cañón Marciano, Europa, Titán y Corona Solar/Dyson), `SECRET_LEVELS_DATA` (`101..103` `SEC-S1..S3`) y `getLevelById`.
  - `avatars.ts`: Catálogo `AVATARS_DATA` con 5 avatares jugables (`kael`, `lyra`, `orion`, `nova`, `soren`).
  - `elements.ts`: Catálogo científico completo (niveles 1–25 + secretos, incluye `FeS_TRAP`, `CaSO4`, `MOXIE_SOEC`, `HEPA_CYCLONE`, `B10_SHIELD`, `THERMAL_PROBE`, `CH4_CRYO`, `N2_CRYO_JET`, `DYSON_LATTICE`, `PLASMA_DIVERTOR`).
  - `i18n.ts`: Diccionario multilingüe (`es`/`en`/`zh`, niveles `1-25`, `coop`, `missions`, telemetría Pack 3/4, guía y manual actualizados a 25 niveles + 5 avatares + Co-Op + PWA).
  - `achievements.ts`: Catálogo de 8 logros científicos.
- `src/engine/`:
  - `simulation.ts` / `simulation.test.ts`: Motor de reacciones, severidad del reactor (`h2sPpm`, `dustPct`) y validación `SaveState` v1 (`1..25`, `selectedAvatarId`, `playerCallsign`).
  - `stageEngine.ts` / `stageEngine.test.ts`: Física 2.5D de avatar y LUX-7.
  - `rtsEngine.ts` / `rtsEngine.test.ts`: Niebla de Guerra `20x12`, nodos, Eras I–III, llaves/cofres/puertas, ítems interactivos de campo (`tryInspectFieldItem`) y misiones secundarias (`syncSideMissions`).
  - `firstPerson360.ts` / `firstPerson360.test.ts`: Proyección cilíndrica 360°, resolución ambiental (`eco_*` + `env_*` + espacial) y enfoque de pistas.
  - `ecosystemRenderer.ts`: Fondos panorámicos multicapa mejorados (5 `eco_*` + 5 `env_*`) + burbujas RPG flotantes tipo Final Fantasy.
  - `avatarRenderer.ts`: Sprite 3D articulado reutilizable para los 5 avatares y compañero `[P2]`.
  - `portholeRenderer.ts`: Ventanales circulares (incluye `env_*`) y pistas en foco.
  - `coopEngine.ts` / `coopEngine.test.ts`: Protocolo P2P `NCO1:` (WiFi WebRTC, Web Bluetooth BLE y `BroadcastChannel`).
  - `qrSvg.ts`: Generador QR Byte-mode sin dependencias externas.
  - `pbrTextures.ts`: Texturas PBR procedurales 256×256 con grano determinista, biseles AO, remaches, canalizaciones y desgaste.
- `src/audio/`:
  - `SoundEngine.ts` / `VoiceEngine.ts`: SFX HD, música consola y TTS multilingüe.
- `src/components/`:
  - `LabPlayView.tsx` / `LabStageCanvas.tsx`: Consola principal, biomas exteriores, telemetría `h2sPpm`/`dustPct`, misiones de campo, elecciones RPG y `CoopModal.tsx`.
  - `CinematicDialogue.tsx`: Ventana de diálogo RPG estilo Final Fantasy con cursor animado y botones de decisión.
  - `LevelsView.tsx` / `SettingsView.tsx` / `PeriodicTableView.tsx` / `GuideManualView.tsx` / `LuxAvatar.tsx` / `FloatingDock.tsx` / `FooterCredits.tsx`.

## 3. Esquema de Almacenamiento Local (localStorage)
- **Claves:** `nucleo_cero_vico_save_v1` (ahora incluye `gamification`).
- **Deploy GitHub Pages:** `.github/workflows/deploy.yml` (`npm install --legacy-peer-deps`, `.nojekyll`, `VITE_BASE_PATH: ./`), `esbuild@^0.28.0` en `package.json`, rutas relativas en `vite.config.ts`, `index.html`, `src/App.tsx` y SW seguro en `src/main.tsx`.
- **Mini-Juegos y Gamificación (`src/components/ArcadeHubView.tsx`, `src/components/TrophiesView.tsx`):**
  - `src/components/minigames/MemoryGameView.tsx`: 20 niveles con giro 3D, pares progresivos, luces suaves y estrellas.
  - `src/components/minigames/PyramidGameView.tsx`: Pirámide de 10 niveles × 5 categorías (50 preguntas ES/EN/ZH en `src/data/pyramidQuestions.ts`) con comodines.
  - `src/components/minigames/SequenceGameView.tsx`: Pulso Cuántico (secuencia armónica con Web Audio).
  - `src/components/minigames/IsotopeGameView.tsx`: Caza de Isótopos (reflejos y combos).
  - `src/data/minigamesData.ts` / `src/engine/minigamesEngine.ts` / `src/engine/minigamesEngine.test.ts`: Datos, rangos, 14 trofeos nuevos, 8 recompensas/auras y tests unitarios.
- **Campos (`SaveState`):** `version`, `language`, `theme`, `highestUnlockedLevel` (`1..25`), `completedLevels`, `achievements`, `trapTriggersCount`, `inspectedElementIds`, `unlockedSecretLevels` (`101..103`), `unlockedPowers`, `activePower`, `selectedAvatarId`, `playerCallsign`, `gamification`, `voice`.
