# LoveQuest — Memories of Us | V10
Release combining V8 Character Atelier, V9 Living Worlds and V10 Story Engine.
The existing V7 storefront, three original campaigns (30 main missions), controls,
project library, independent saves, optional encrypted gift files and local PWA remain.

## V8 — Character Atelier
- 15 hair styles, 13 upper-body outfits, 4 body proportions, 3 face and eye shapes,
  eyebrows, face details, makeup, separate lower garments and footwear.
- Multiple accessory layers: legacy accessory, independent headwear, jewelry,
  earrings, glasses, custom skin/hair/eye/garment colors.
- Organized visual catalog, independently customized couple, four directions,
  12 preview actions, undo/redo (30 steps per character) and 6 saved looks per character.
- New pixel layers are used in actual world, dialogs, preview and finale.
  Pose renderer supports walking/running, sitting, sleeping, waving, watering,
  carrying/delivering, dancing, hugging and happy face. Some poses are preview-only;
  no skeletal rig or separately hand-drawn frame-per-frame atlas is provided.

## V9 — Living Worlds
- Expanded details and new paths/stops on existing maps; no claim that the base
  640×480 world dimensions increased. District-specific original structures
  (flower arch, fountain, gardens, sleigh, snow figures, market, festival stage,
  clock, telescope, lanterns), seasonal house facades and shore textures.
- Twelve differently furnished explorable interiors (3 romance, 4 Christmas, 5 New Year).
- Nine optional district activities: three per campaign, using sequence, pair
  matching or written wishes. Local rewards, achievements and journal records.
- After the ending, meet the personalized partner again and choose hug, dance,
  or virtual gift; each provides a one-time record/reward.
- New original synthesized music arrangements (bass, chords, melody per campaign),
  footsteps, environmental particles and seasonal effects. Music is muted by default.
- All new art is original pixel-coordinate drawing; no third-party game assets.

## V10 — Story Engine
- Seven-stage Studio: identity, avatars, script, envelopes, quiz, ending, review.
- Choose 3–10 main chapters by activating/deactivating and reordering stable mission
  IDs. Quick presets 5/7/10. Finale ID 9 always last. Each built-in activity's actual
  objective stays visible; custom text provides narrative context, not arbitrary new code.
- Optional mission names, context, completion dialogue (partner or guide), two
  narrative choices and conditional replies; selected response is saved. Alternate
  final letter when choice B is selected in the final chapter.
- Up to four photos per envelope; cover selection, remove/reorder, actual photo
  navigation and graphical locked/unlocked album. Existing audio/video attachment
  support and total encoded media limit remain.
- Version 6 save schema reads versions 3/4/5. Old gifts default to the original
  order. V7 ID-less reimport checks existing legacy hash. Preview remains isolated.
- Static PWA cache upgraded to V10; no imported data are cached by service worker.

## Run
Host this directory over HTTP(S), open index.html. No build or API dependency.
- node tests/game.test.cjs — actual handler simulations with mocked DOM/canvas,
  collision reachability, older gift/save migration, V8 avatar normalization/poses,
  V9 new district points and minigames, V10 route order/dialogue/multi-photo/restore,
  project isolation, encryption and tamper rejection.
- node server/commerce.test.mjs — existing mock payment tests; no real payment.
- node tests/browser.test.cjs — optional real Chromium automated test; requires
  Playwright and installed browser binary (or set CHROMIUM_PATH). This environment
  lacks the browser executable; the script is provided but not reported as passed.
- Physical Android/iOS, FPS and offline installation require further tests.

## Next phase — intentionally not started
V11 cloud accounts/private media, V12 real Pix/card checkout/server confirmation/
revocable delivery links/QR and scheduling, V13 performance/security validation,
V14 release. Work with Richard on provider accounts, plan limits, prices, policies.
Current edition is free and offline/local. File encryption protects the file during
transport; does not implement remote permissions, secure publication, or recovery
of lost password. No financial credentials or media in public repo. No live billing.
