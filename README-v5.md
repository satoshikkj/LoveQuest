# LOVEQUEST — Memories of Us (V5)

Original, local, browser-based pixel RPG. Three independent campaigns and ten main chapters per campaign. Production runtime uses HTML/CSS/Canvas and native browser APIs without paid dependencies.

## Launch
Open index.html via a static HTTP server or GitHub Pages. Main menu selects each campaign. Desktop: WASD/arrows, Shift running, E interaction, I inventory, M map, Q journal, Escape pause. Mobile: joystick, interaction, map, journal, inventory, pause. Sound starts muted; enable in settings.

## Modules
- game/art.js: original procedural pixel art, sprites, palettes and map composition.
- game/campaigns.js: 30 chapter definitions, room names and rewards.
- game/storage.js: versioned IndexedDB persistence with localStorage fallback; legacy migration and media validation.
- game/engine.js: movement, depth sort, collision, interior transitions, weather, missions, audio, progression and finale.
- game/ui.js: menu, settings, dialogue, minigames, inventory, map, album and gift editor.
- game/game.css: responsive game UI.
- legacy-v4.html and old scripts: preserved previous edition (launching V4 can still change legacy save data).
- supabase/schema.sql and supabase/v5-commerce.sql: proposed private database foundation, not applied.
- server/commerce.mjs: server-only Mercado Pago Orders adapter, server prices, token hashes and provider reconciliation, not connected to the game.

## Implemented and tested
Three campaigns with ten chapters each, doors and interiors, map/fast travel, player and partner styling, dialogue with choices/history/typewriter, collection/gardening/decorating, recipes, fishing with assist, ordering photo tiles, dance sequence, written promise, side activities, inventory and combination, achievements, local save/load and import/export, ten multimedia envelopes, settings, and final scene.
Node tests (no browser dependency): `node tests/game.test.cjs` checks 80 collision/door targets, drives the actual handlers in 30 chapters including minigames, and checks V4 migration. `node server/commerce.test.mjs` verifies adapter rules with synthetic responses. Actual browsers still require device-specific QA including touch controls, large media and IndexedDB quotas.

## Compatibility and privacy
Legacy V4 gift JSON with 3 or 5 envelopes is supported. Existing five chapters stay in the same order; new chapters receive default content. V4 progress migrates when loaded; V3 stage is mapped to the nearest chapter and the current task restarts. V4 files and saves are preserved. Save and publish actions are not interchangeable. Gift files include readable personal media. No customer data is sent to a server; no public image bucket. Release date is informational locally. Exported files do not provide cryptographic access controls.

## Commercial next step
Do not use GitHub Pages to hold customer media, keys or payment tokens. Provision Supabase Auth and private Storage, run schema migrations in a test project, create server routes with ownership verification, per-user quotas, rate limiting, HTTPS, size/MIME validation, and deletion. The adapter creates a payment order using server-defined prices, idempotency, and validates provider state, BRL amount, merchant ID and internal reference. No real checkout runs until test credentials and a server are configured. Only after verifying an order should server code generate the share token, store its hash, and issue a private recipient link. SQL redemption function is service-role-only and rejects revoked, expired, unpaid or not-yet-released publications. Implement signed webhook verification, transactional event handling, coupon quota, password verification, signed media URLs, QR and live sandbox tests before accepting payments. The commerce adapter has no public routes and cannot charge customers by itself.

Mercado Pago documentation: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/create-order and https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/payment-management/status/order-status

## Remaining production work
Dedicated larger maps/unique interior designs for every named location, more elaborate sprite sheets, independent pose animations (sleep/sit/hug/dance), expanded cinematic photo sequence and true rhythmic minigame, advanced audio and environmental effects, individual item categories and richer optional quests, release/publish/authentication and real commercial system. The V5 has actual playable mechanics but is not a finished commercial-grade game.
