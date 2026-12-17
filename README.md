# spot-difference-20261217

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chaphetnha752-lang/spot-difference-20261217/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/chaphetnha752-lang/spot-difference-20261217/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Lantern Alley — Spot the Difference.** Three hand-drawn scenes (a lantern-lit
old-town alley at dusk, a floating market at dawn, a temple garden in the
morning), each shown as two near-identical pictures side by side with 9–10
differences hiding in the details: a moon changing phase, a cat slipping away,
melons turning golden, a crane leaving the pond. Click a difference on either
picture and glowing markers ring it on both, the counter tracks how many
remain, and a message names what you found. A brass magnifier follows the
mouse, misses shake the panel and cost points, three hints pulse around a
hidden spot, and finishing a scene earns stars, a time bonus and confetti.
Score, combo, timer, level tabs, keyboard reticle (arrows + Enter), synthesized
WebAudio chimes and ambience — no images, no fonts, no network: every scene is
vector shapes drawn in code, animated identically on both panels so the only
differences are the intended ones.

## Run it

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to `/output` and writes
the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
