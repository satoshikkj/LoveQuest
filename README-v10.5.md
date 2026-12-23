# LoveQuest — Memories of Us · V10.5 / Artistic Renaissance

An original personalized romantic browser game for three occasions. V10.5 adds a substantial visual and presentation overhaul over V10.0.1 without changing gift schema 6, mission IDs, map dimensions or the existing creator workflow.

## V10.5
- Three distinct original terrain palettes with irregular path shoulders, clustered grass, snow banks, packed snow, paved festival stonework, shore banks and reflective water.
- New pixel-coordinate art for foliage (flowering, fruit and evergreen trees), wood and stone details, houses with different shop/home/greenhouse facades, glass roofs, lanterns, flowerbeds, stalls, gifts, bridge, and three finale landmarks. The original map footprint is still 640×480 per outdoor campaign; collision geometry and existing point locations are preserved.
- Interior enhancements across all twelve rooms: wood grain, window curtains, framed art, roof and furniture detail, room-centered camera, enlarged interior minimap.
- Layered avatar renderer retains all appearance options, with improved contours/face, 8 walk/run frames, articulated arms, blinking, expressive poses, new kiss, hand-holding and surprise previews. Post-finale kiss/hand-holding are interactable in the partner activity, with one-time recorded rewards. Animations are original procedural sprite frames, not a separately hand-drawn professional atlas.
- Bounded raster frame cache (192 frames), ground cache (3 worlds), static scene cache (4 areas). Static world preview PNG assets built from the actual renderer; the storefront loads them asynchronously and has a live rendering fallback.
- Ambient walking residents, wind-swaying plants, reflections, flicker and quality-aware ambient lighting. Reduced motion and low quality are respected; existing weather, shadows and settings remain.
- Redesigned game title, campaign selector, HUD frames, touch controls, portrait dialogue, transition screen, mobile Studio couple preview and memory album.
- Earned envelopes open via an animated wax seal and sound; unlocked memories can be revisited immediately from the album. Unlocked photos display on album cards; blocked content remains absent from cards. Reduced-motion mode reveals without animation.
- Refined finale: approach, embrace, holding hands, New Year countdown and pixel fireworks, skip control, personalized final letter, paged slideshow of all unlocked photos, credits and return to the world.
- The local file delivery, optional encryption and independent projects/saves are unchanged. No payment or online hosting of personal data is active.

## Verification
- `node tests/game.test.cjs` — 30 original main mission handlers, reachability, customization, gifts, inventory and saves, three campaign secondary activities, narrative and memory navigation, seal reveal, encryption and legacy migration.
- `node tests/art.test.cjs` — native Canvas via `@napi-rs/canvas`: 3 rendered maps, 12 interiors, 40 distinct-direction/action render paths, envelope frames and bounded caches. Install the optional package separately if absent. `GENERATE_ART=1 node tests/art.test.cjs` regenerates the three storefront artwork PNGs. Art is original, authored in `game/renaissance.js` and related renderer modules.
- `node server/commerce.test.mjs` — existing mock adapter tests only; no payment.
- `node tests/browser.test.cjs` — optional full browser E2E; requires Playwright + actual Chromium binary. The local environment has a Chromium wrapper but not the executable, so this full test was not run successfully. Physical Android/iOS testing and FPS benchmarks still needed.
- Static PWA version bumped; all newly referenced resources included in the public cache allowlist.

## Previous versions
See README-v10.md, README-v7.md, README-v6.md and README-v5.md for the previous release notes.
Run by serving index.html over HTTP(S), no build or API requirement.

## Next
V11 Cloud accounts and private media, V12 real payment/Pix/card and link delivery, V13 performance and security validation, V14 commercial launch are intentionally separate. No external service contracted or payment credentials included.
