# LoveQuest — Memories of Us (V7)
V7 addresses the design-overhaul and local-product priorities from the December audit without rebuilding the RPG.

## Paths
- `index.html`: commercial presentation, actual game-art preview, three world cards, clear free local-edition status, FAQs, privacy information, support link.
- `player.html?mode=studio`: creator project library and six-stage editor. `world=0/1/2` preselects a campaign.
- `player.html?mode=demo`: game menu/demo campaigns.
- `player.html?mode=receive`: recipient file-opening flow and saved-gift library, with commercial creation actions hidden.
- The previous V4 files and all V5/V6 features remain. See Git history for previous releases.

## Changes
- Distinct storefront and player/creator modes, responsive pixel-art identity, original social preview image, local font, metadata, install manifest and public-static-asset service worker.
- Independent creator projects (40 on a device), migration of old draft, duplication, export, import, selective deletion, debounced autosave, last-save indicator; separate progress slots for received gifts (80), stable IDs, legacy campaign slots preserved. Preview never writes player progress.
- Optional encrypted gift files using Web Crypto AES-GCM 256, random salt and IV, PBKDF2-SHA256 with 250,000 iterations; no password recovery. Legacy plaintext exports remain compatible. An unlocked copy is stored as readable browser-local data; this is transport protection, not server authentication, access control or DRM. Backups contain private data. No provider or server receives funds/media.
- Twelve quiz question slots, visual hair/clothing catalog, stable mobile sprite preview, highlighted required fields, media usage indicator and 65 MiB encoded media limit (encrypted wrapper remains below 100 MiB import cap).
- Original pixel HUD icons with desktop shortcuts, introductory interactive movement practice, map labels/legend and explicit fast-travel unlock, left/right joystick placement, world-specific path tiles, decorations and cached static depth layers.
- PWA caches only known public assets; navigation is network-first and falls back to precached pages offline after a successful cache installation. Cached assets and IndexedDB are local; browser data may be cleared. Native installation support depends on browser.

## Validation
`node tests/game.test.cjs`: 30 mission handlers, 80 reachable points and doors, previous save migration, avatar and quiz/finale checks, preview persistence guard, projects/received-gift isolation, selective removal, encryption/decryption and wrong password/tamper rejection.
`node server/commerce.test.mjs`: existing payment adapter mock tests. No live checkout.
Mobile physical device testing, full playthrough, large-media limits across iOS/Android, and real offline installation require further QA.

## Remaining
The site's current product is a free, local edition. No testimonials, simulated checkout, active prices or mock share URLs are advertised. Server-side accounts, private storage, genuine link/QR issuance, revocation, scheduling, cross-device synchronization, Pix/card checkout and production policy/terms require deployed/tested backend and provider accounts. Existing server and database prep is retained; don't expose keys or user media in GitHub. The audit's commercial prices were suggestions, not implemented or approved prices.
V8+: more physical/avatar layers, pose/expressions, hand-authored tile assets and distinctive interiors; expanded maps and narrative editing, multi-photo envelopes and audio capture, originals audio, production privacy/legal review and performance profiling.
