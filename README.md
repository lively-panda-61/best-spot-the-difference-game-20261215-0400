# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lively-panda-61/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lively-panda-61/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game of four hand-drawn night scenes: a lantern harbor at dusk, a night market of paper moons, a clockwork garden, and an observatory above the clouds. Each scene shows two near-identical pictures side by side with 7–10 differences planted by design — a moon that changes phase, a TEA sign that reads PEA, a gear that loses a tooth, a planet ring that tilts the other way. Click either picture to ring a find (gold ring, check badge, particle burst, chime that climbs with your streak); a miss costs five seconds. Three hints per hunt ring one hiding difference in dashed cyan, the clock bar turns urgent under thirty seconds, and finishing a scene teaches every difference by name with a star rating. Play by mouse, or aim a keyboard reticle with the arrow keys and spot with Enter. All art is drawn in code on canvas, all sound is synthesized with WebAudio — no assets, no network requests, no build step.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Tests and the make.fun hand-in:

```sh
node --test tests/*.test.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

A staged link opens mid-hunt, e.g. `index.html#scene=2&found=4&time=102&hint=1`.

## Layout

- `game/index.html`, `game/styles.css` — page chrome and HUD
- `game/src/main.js` — rendering, input, markers, particles, overlays
- `game/src/game-state.js` — pure hunt logic (finds, misses, hints, clock, stars)
- `game/src/scene-catalog.js` — the four hunts and their planted differences
- `game/src/scene-harbor.js`, `scene-market.js`, `scene-garden.js`, `scene-observatory.js` — one painter per scene
- `game/src/drawing-helpers.js` — shared canvas helpers, seeded so both panels match
- `game/src/audio.js` — synthesized chimes, no audio files
- `tests/game-state.test.mjs` — logic and catalog tests
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=q85rcyn4&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
