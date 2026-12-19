# Azul polish — notes (branch polish-v2)

Nothing was committed or pushed. Engine (`src/game/engine.ts`), room protocol and Firebase behaviour are functionally unchanged; all 13 original tests still pass.

## What changed

- **Tiles (`src/components/Tile.tsx`)** — each of the 5 colors is now an inline SVG with a distinct geometric pattern (blue diamond, yellow sun, red triangle, black cross, white star) plus gloss edge, so tiles are unmistakable without relying on hue. First-player token is a distinct gold "1" coin. Tile sizing now uses SVG `width`/`height` presentation attributes, not `style`.
- **CSP** — removed every inline `style` (Tile sizes, PlayerBoard `gridColumn`). No `style=` attributes, no inline `<script>`/`<style>` in the build; styles live in external CSS, tiles are SVG attributes. No CDNs, fonts or remote images.
- **Board/tabletop** — warm ceramic/wood theme: brown tabletop tray, factories as round ceramic plates, center pot, faint printed wall targets (ghost patterned tiles), pattern-line highlighting, floor line showing the −1,−1,−2,−2,−2,−3,−3 penalties under each slot, `prefers-reduced-motion` respected.
- **HUD** — full-width wide HUD (`#root.wide` up to 1560px): round, current player, step hint, live score chips for all players, plus a move log panel. Responsive at 1440×900, 820×1180 and 390×844 with zero horizontal overflow.
- **Rules modal (`src/components/RulesModal.tsx`)** — accessible dialog (Esc + Close button, backdrop click) covering drafting, pattern lines, wall scoring (1 + adjacent row/column), floor penalties and end-game bonuses (+2 row / +7 column / +10 color). Available from Home, local and online screens.
- **Sounds (`src/lib/sound.ts`)** — synthesized Web Audio clicks/chimes (pick, place, round end), no audio files, only after a user gesture. Mute/Unmute toggle persisted in `localStorage` (`azul-muted`).
- **Local play (`src/game/local.ts`, `src/screens/LocalScreen.tsx`)** — prominent "Play on this device" on Home. 2–4 player pass-and-play (with a "Pass to …" handover screen between human turns) or vs a simple computer opponent that picks legal moves via the existing engine helpers only. Runs entirely in the browser with no network, reusing FactoryDisplay / PlayerBoardView / ScoreSummary. Online create/join flow is untouched; if Firebase can't be reached the app now shows a friendly message pointing at local play instead of hanging.
- Lobby, game-over and score-breakdown screens restyled to match.

## How local play works

Home → "Play on this device" → choose 2–4 players (or tick "Play against the computer") → Start. Drafting works exactly like online: factory/center → color → pattern line, with the same engine resolving rounds and scoring. Between human turns a handover overlay hides the board until the next player taps Ready. The computer opponent auto-plays after a short delay. "Play again" / "Change players" / Leave are on the game-over and header bars.

## Verification (all run in this session)

- `npm run lint` — pass. `npm test` — 17 pass (13 original + 4 new local-play tests in `src/game/local.test.ts`). `npm run build` — pass; `dist/index.html` has only an external module script + stylesheet link, no inline `<style>`/`style=`, relative `./` asset paths.
- Headless Chrome (playwright-core) served the production `dist/` with the strict preview CSP header. Started a local game, played 6 logged draft moves across turns, opened/closed Rules with Esc, toggled Mute: zero console errors, zero `securitypolicyviolation`, zero external requests, zero horizontal overflow on desktop/tablet/phone. Screenshots saved in `screenshots/` (desktop, tablet, phone, rules).

## Compact laptop follow-up (2026-12-18, polish-v2)

- **Single-row top bar** — room header, round/turn label, step prompt, score chips and Rules/Sound/Leave are now one compact `.top-bar` in both local and online screens. Color choices and Back moved into a slim `.draft-strip` directly under it; the move log is a collapsed `<details>` in the boards column.
- **Side-by-side play area** — on ≥900px, factories + center pot sit in a 290–330px left column beside the boards (`.game-layout`); factory plates, center pot, board tiles (23px active / 19px opponents), padding and gaps all tightened. The `.azul-bar` preview-bar rules are now in source CSS (`src/App.css`), so the deploy script no longer needs to append them.
- **Game Over bug fixed** — at `gameOver` the top bar now shows `Game over — <winner> wins!` (or a tie list) plus "Final scores below." instead of "Step 1: choose a factory or the center.", in both `LocalScreen` and `RoomScreen`. No game rules, engine, protocol or Firebase code changed.
- **Compact screens** — home, local setup and pass-and-play handover tightened (smaller hero, panel padding and gaps).
- **Verification** — `npm run lint`, `npm test` (17 pass) and `npm run build` all pass. Headless Chrome served `dist/` under the strict CSP and played full local games vs the computer to Game Over at 1366×768, 1440×900, 820×1180 and 390×844: zero console errors, zero CSP violations, zero external requests, zero inline style/script, zero horizontal overflow. Content height with a simulated 100px preview bar above `#root`: worst case 4-player pick-color step needs 709px of 768 at 1366×768 (2-player: 554px) and 709px of 900 at 1440×900 — no vertical scroll to play. Screenshots: `screenshots/compact-1366.png`, `screenshots/compact-1440.png`, `screenshots/game-over-1366.png`.
- **Deploy** — `deploy-azul-v2.ps1` (repo root, not run by Muse) builds, stages `_app`, pushes `polish-v2`, backs up and uploads on `gluon`, then checks PHP syntax and the signed-out 302.

## Status / Next steps

- Status: compact follow-up complete on polish-v2, committed locally, not pushed and not deployed.
- Next steps: coordinator runs `deploy-azul-v2.ps1`, checks the preview, and merges to main only after Seth's yes.

Last worked by: Muse Code, 2026-12-18.
