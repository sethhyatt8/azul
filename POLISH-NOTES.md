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

## Status / Next steps

- Status: polish complete on polish-v2, uncommitted, awaiting coordinator review/commit.
- Next steps: coordinator commits and pushes polish-v2; preview on the private review site (expect online rooms blocked there by CSP — local play is the path); merge to main only after Seth's yes.

Last worked by: Muse Code, 2026-12-18.
