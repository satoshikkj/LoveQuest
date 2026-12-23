# LoveQuest — Memories of Us · V10.10 / Horizons of Us

Original romantic 2D pixel-art game and personalizable gift editor for the browser, developed for Richard Alerrandro. This release consolidates the V10.6–V10.10 artistic and gameplay iteration without starting the V11 cloud/commerce project.

## Play
Serve `index.html` through HTTP(S); no bundler, API key, paid assets, or server required for the local edition.
- Player: `player.html?mode=demo`
- Studio: `player.html?mode=studio`
- Receiver: `player.html?mode=receive`
- WASD/arrows: move; Shift: run; E/Space: interact; M: map; I: inventory; Q: quest journal; Esc: pause.
- Touch: joystick + action button; hold Correr to sprint. Audio is opt-in and toggleable directly in the footer.

## V10.10 — implemented
- Original raster art library in `game/atelier-art.js`: hand-composed irregular foliage and branching trunks, varied pine silhouettes, terrain-side props, textured flower pots, facade details, dormers, ancillary sheds, stone walls and painted inventory icons. Trees and houses are used in actual maps. The visual assets are rasterized from code (not professionally commissioned hand-painted PNGs).
- 3 new independent 640×480 explorable regions in `game/retreats.js`: Costa das Rosas (coast, terraced waterfall, gardens, cottage), Refúgio das Auroras (alpine ridge, ice lake, lodge), Baía da Meia-Noite (quay, illuminated skyline, two piers). Each has independent terrain, water collision, landmarks and original decorative details. The original 3 640×480 villages and all 12 interiors are retained.
- A gate in the south of each village unlocks after two envelopes. New environments have 9 total collectibles, three optional sequential minigames, 3 unique postal rewards, achievements, journal and map navigation. Progress, choices, items and the current region persist in schema 6 without changing old chapter IDs. No new mandatory missions, paywall, or loss of existing content. The user can revisit the postal and return after finishing the optional quest.
- Terrain and static object caches bounded to 3 original terrains, 4 village/room scenes and 2 extended regions. New maps re-use capped raster sprite cache, keep pixel-scale rendering, and preserve accessibility preferences.
- Camera easing, offscreen-quest compass, zoomed finale shots, controllable mobile sprint, animated birds and butterflies, falling stars, and local light effects. Original weather/graphics settings kept.
- More layered clothing details, hair highlights/ponytail movement, and four new Studio emotional poses (shy, laughter, sadness, leaning). Post-finale lean/laugh interactions reward only once. Existing custom skin, hair, eyewear, clothing and accessories retained.
- Interiors: tiled cafe and market floors, workshop/greenhouse surfaces, theme-specific paintings, pottery, pastry details and piano accents; collision layout unchanged.
- Expanded three original synthesized 64-note musical arrangements, separate instrumentation (piano/bell/bass/harmony), slower scenic/ending arrangements, ambient noise loops, surface-dependent step sounds, audio toggle with settings persistence. No external licensed tracks or recorded audio claimed.
- Storefront toggle for real preview PNGs of both village and extended region. Studio campaign cards use actual world PNGs rather than simplified mock scenes. Inventory cards show pixel icon art. New map and journal panels keep the original chapter system.
- PWA precache includes exact versioned public scripts, styles and 6 actual preview PNGs. No user media cached by service worker.

## Verification
- `node tests/game.test.cjs`: 30 original mission handlers, 80 legacy target/door reachability checks, 15 new scenic points, all three unlock gates, optional collection/sequence activities, single reward, preserved save and exit, previous secondary activities, avatar personalization, story, local projects, encryption, and legacy migrations.
- `node tests/art.test.cjs`: actual native Canvas through `@napi-rs/canvas`, renders 6 outdoor regions, 12 interiors, character combinations and 4 new expressions, seals, 3 finales, and bounded caches. Install optional native Canvas package when absent. `GENERATE_ART=1 node tests/art.test.cjs` rebuilds all six game preview images from the real renderer.
- `node server/commerce.test.mjs`: 13 mock assertions only; no live payment.
- `node tests/browser.test.cjs`: existing optional full browser test requires a real Playwright Chromium executable. Local launcher is not accompanied by its binary. Browser smoke testing in production and device testing are separate. No physical Android/iOS or measured FPS claims.

## Boundaries
This is a substantial artistic iteration, not a literal 10/10 or finalized professional art certification; custom characters and assets remain authored through raster-generating code and the three original base maps remain the same size. New maps are separately composed rather than expanding save coordinates. More bespoke artwork, maps, long-form story, adaptive musical production and animation frames could be developed later. V11 cloud/media/accounts, V12 real checkout/Pix/card and secure links remain reserved for later. No external service or payment contracted.

Previous release documents: README-v10.5.md, README-v10.md, README-v7.md, README-v6.md, README-v5.md.
