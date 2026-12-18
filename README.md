# STRINGFALL: Every Card Climbs, Cuts, or Tangles One Shared Kite String — 36 Cards, 4 Wind Suits, 5 Rivals, Boon Drafts

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/dewikagura/stringfall-kite-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/dewikagura/stringfall-kite-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A monsoon kite-string duel card game for desktop Chrome. Every card is a
gust, climb, cut, or tangle on one shared string: spend wind, ride the
rotating gust suit, read the rival's telegraphed intent, chain combos
(Climb→Cut = SAW, Slack→Tangle = SNARE), and saw five rooftop rivals'
strings out of the dusk sky, drafting a boon after every win.

- 36 named cards across 4 wind suits (Gale ▲, Ember ◆, Dust ■, Monsoon ●)
  on a counter wheel, told apart by colour, shape, and icon.
- Complete loop: title screen with campaign ladder → duel table with both
  hands, string tension and altitude → win screen with boon draft →
  loss screen with rematch.
- Mouse and keyboard (1–5 to play, Enter to end turn, Esc for title),
  hint button, card deal/hover animations, zero network requests.

## Play locally

Serve `game/` with any static server and open it in Chrome, e.g.
`python3 -m http.server -d game 8080`, then visit http://localhost:8080.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via the vendored
make.fun library (`vendor/makefun-game.ts`, unchanged).

## Layout

- `game/index.html` — page shell and all styling
- `game/src/cards.js` — suits, 36-card catalogue, rivals, boons
- `game/src/duel.js` — duel rules, combos, rival AI, hint search
- `game/src/render.js` — table, title, win/boon and loss screens
- `game/src/main.js` — screens, input, campaign flow, demo states
- `main.ts` — deterministic hand-in program (Node 22, stdlib only)
- `screenshots/` — cover duel, title, win + boon draft, loss

MIT licensed; see `LICENSE`.
