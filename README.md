# LoveQuest — Memories of Us · V10.16 / Living Memories

Original romantic 2D pixel-art game and personalizable gift editor for the browser, developed for Richard Alerrandro. This release consolidates the V10.11–V10.16 artistic and gameplay iteration without starting the V11 cloud/commerce project.

## Play
Serve `index.html` through HTTP(S); no bundler, API key, paid assets, or server required for the local edition.
- Player: `player.html?mode=demo`
- Studio: `player.html?mode=studio`
- Receiver: `player.html?mode=receive`
- WASD/arrows: move; Shift: run; E/Space: interact; M: map; I: inventory; Q: quest journal; Esc: pause.
- Touch: joystick + action button; hold Correr to sprint. Audio is opt-in and toggleable directly in the footer.

## V10.11–10.16 — Living Memories
- **10.11–10.12 / art & animation:** two original AI-assisted sprite atlases (12 distinct raster assets) imported using nearest-neighbor sprite extraction, transparency and fixed depth anchors. Detailed cottages, greenhouse, workshop, waterfront cafe, townhouse, blossom/oak/linden/willow and two snowy pines now render in the actual worlds. Existing furniture and some buildings retain the earlier original procedural art. Character poses gain frame-specific embrace, handhold, lean, run and breathing movement. Layered appearance remains fully customizable.
- **10.13 / world composition:** role-specific building sprites, scenic cottages, tree varieties, shadows, signs and different plaza ornaments. World geometry, interiors, mission targets and existing collision anchors remain unchanged so previous saves still work.
- **10.14 / activities:** illustrated cooking/festival preparation with changed ingredients; casting, moving bobber/timing fish game with non-precision alternative; real image puzzle from an unlocked photo (original illustrated fallback); dance scene with optional beat timing. Three replayable scenic activities after each existing postcard: garden planting/watering/harvesting; guided ice skating route; choosing and launching three lanterns. The old scenic collectible and sequence activities remain. Each new activity grants a unique one-time reward and saves completion.
- **10.15 / emotional presentation:** opening cover and final cover render the actual map with the customized couple, animated pose, particles and name/date. Existing personalized dialogue, letters, photo slides and final surprise remain. Finale features an animated embrace, handhold and celebratory pose.
- **10.16 / optimization:** 2 compact transparent PNG atlases (~300 KB total); static raster bounds allow offscreen draw culling. Atlas loading is optional and falls back to earlier original artwork. Activity timers are stopped when panels close, and reduced-motion and precision alternatives remain. Updated previews and PWA precache. No new save schema needed (V6 saves gain a validated optional completion flag).

Asset pipeline: `tools/build-atlas.cjs` imports the original generated 1536×1024 magenta-backed source grids into transparent 384×224 PNG atlases. Runtime uses the processed PNGs, not the original source sheets. No external game assets, trademarks or borrowed sprites. Main game assets are generated specifically for LoveQuest and prior original procedural art remains in use.

## V10.10 — features preserved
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
- `node tests/game.test.cjs`: 30 original mission handlers, three new replayable workshops with single reward and save checks, 80 legacy target/door reachability checks, 15 new scenic points, all three unlock gates, optional collection/sequence activities, single reward, preserved save and exit, previous secondary activities, avatar personalization, story, local projects, encryption, and legacy migrations.
- `node tests/art.test.cjs`: actual native Canvas through `@napi-rs/canvas`, renders both new sprite atlases, illustrated minigames and opening scenes, 6 outdoor regions, 12 interiors, character combinations and 4 new expressions, seals, 3 finales, and bounded caches. Install optional native Canvas package when absent. `GENERATE_ART=1 node tests/art.test.cjs` rebuilds all six game preview images from the real renderer.
- `node server/commerce.test.mjs`: 13 mock assertions only; no live payment.
- `node tests/browser.test.cjs`: existing optional full browser test requires a real Playwright Chromium executable. Local launcher is not accompanied by its binary. Browser smoke testing in production and device testing are separate. No physical Android/iOS or measured FPS claims.

## Boundaries
This is a substantial artistic iteration, not a literal 10/10 or finalized professional art certification; custom characters and some props remain authored through raster-generating code; environment art now includes 12 imported raster sprites. The three original base maps remain the same size. New maps are separately composed rather than expanding save coordinates. More bespoke artwork, maps, long-form story, adaptive musical production and animation frames could be developed later. V11 cloud/media/accounts, V12 real checkout/Pix/card and secure links remain reserved for later. No external service or payment contracted.

Previous release documents: README-v10.10.md, README-v10.5.md, README-v10.md, README-v7.md, README-v6.md, README-v5.md.
