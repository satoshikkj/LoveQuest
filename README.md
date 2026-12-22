# LoveQuest — Memories of Us / V6
The existing original three-campaign RPG is preserved. The V6 extends the V5.1 engine with a six-stage creation studio and a richer, original layered pixel character renderer. No external character art or proprietary game UI was copied.

## Main changes
- Studio: recipient and creator names, relationship date, special occasion and campaign, intended delivery date; independent character designer with real four-direction preview and animated walk; 10 ordered multimedia envelopes; up to five personalized multiple-choice questions; optional intro, original symbolic final challenge, personal letter and voluntary surprise question; review.
- Nine hairstyles, six outfits, seven accessory states, four face detail states, eyewear and nine independently configurable color channels. Avatar renderer is shared by all maps, scene, studio and finale.
- Imported gifts and old saves migrate through the additive V5 schema. Quiz answers are randomized on each question. Final challenge runs before the promise in chapter ten; the last envelope opens and the existing cinematic continues. New surprise answers are saved with the campaign.
- Preview is free and isolated from campaign saves; exit returns to the editor. Drafts remain local. Export creates a plain JSON gift which can be opened via the main menu by its recipient.
- Original LoveQuest display font with source in game/assets, improved palette, menu and editor, nuanced house details, soil, water movement and night lantern glows.
- No new paid dependencies, no network calls for creating or playing gifts. Audio remains the original synthesized ambient score.

## Run and tests
Serve index.html through a static HTTP server or GitHub Pages. Use WASD/arrows, E, I, M, Q, Esc, or mobile touch controls. Open “Criar minha aventura”.
`node tests/game.test.cjs` drives all thirty chapter handlers, 80 collision/door targets, migration, avatar normalization and direction rendering, new multiple-choice quiz, optional three-round challenge, promise, and preview save guard.
`node server/commerce.test.mjs` tests the existing server adapter with mock responses; no real charge.
Actual device-specific performance, mobile file import and video/audio format compatibility still need QA.

## Privacy and commerce
Do not publish exported gifts publicly. JSON contains readable private media, quiz answers and final messages. Envelopes are narrative locks, not cryptographic access control. The date of delivery is informational. Hosting links, authentication, private media, QR codes and real Pix/card payments remain backend work; V5 commercial adapter and schema stay intact. See README-v5.md for the planned secure order/redeem flow and remaining game work.
