# Monsoon Kites 🪁

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sura19/cardgame-entry-v3/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sura19/cardgame-entry-v3/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A kite-duel card game over a monsoon harbour (*duel layang-layang di pelabuhan
muson*). You and Captain Sari fly kite cards into three sky lanes — Harbour
Breeze, Trade Wind and Storm Sky. Each round the lane margins cut the loser's
string: damage to life (shield first), and a margin of 4+ tears their weakest
kite away. Bring Sari's life to 0, or lead after round 8, before she does the
same to you.

## How it plays

- **Read her intent.** Sari's next kite is always face-up, with the lane she
  means to fly it into. Counter it, weaken that lane, or concede it and win
  the other two — her AI picks the play that would cut you deepest.
- **Combine cards more than one way.** Four suits (Wind spiral, Rain drop,
  Sun, Bamboo leaf — told apart by shape and colour): a same-suit pair in a
  lane is +2, costs 1-2-3 in one lane is a Tailwind Sequence +4, boost kites
  give neighbours +2, and cards also shield, draw, mend, weaken the enemy
  lane, or surge +3 while losing their lane.
- **Wind energy** refills bigger every round (3 → 7), hands refill to five,
  and the table always previews the round's damage before you end your turn.
- **Controls:** click a card then a lane, or keys `1`–`9` pick a card,
  `Q`/`W`/`E` (or ←/→) fly it into a lane, `Space` ends the turn,
  `R` restarts, `M` mutes the synthesised WebAudio kite sounds.
- **Deterministic:** `?seed=7` replays the same duel card for card.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Any static file server pointed at `game/` works too; the game makes no
network requests and loads nothing outside `game/`. Hand-in (what the grader
runs, Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` there with `buildDossier` from the kit's
`vendor/makefun-game.ts` (copied unchanged).

## Screenshots

`screenshots/` holds four real renders of this game's own code in headless
Chromium at 1280×800, taken from the deterministic scenes the game itself
provides: `?shot=cover&seed=7` (mid-duel table), `?seed=7` (title),
`?shot=win&seed=7`, `?shot=loss&seed=7` — see `shots.json`. Nothing is
composited or edited.

## Structure

| File | Job |
| --- | --- |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Tiny local static server for `game/` |
| `game/index.html` | Page shell |
| `game/src/cards.js` | The 20-kite pool: suits, costs, powers, effects, suit icons |
| `game/src/state.js` | Match state and rules: lanes, combos, resolution, win/loss |
| `game/src/ai.js` | Captain Sari: telegraphed intent + lane-choosing AI |
| `game/src/render.js` | DOM table: life rail, intent, lanes, hand, overlays |
| `game/src/audio.js` | Synthesised WebAudio sounds, no audio files |
| `game/src/main.js` | Boot, mouse/keyboard input, turn flow, `?shot=` scenes |
| `game/src/style.css` | Harbour-dawn look, card deal/lift/snap animation |

MIT licensed — see `LICENSE`.
