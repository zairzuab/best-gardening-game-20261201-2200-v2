# 🌻 Sunpetal Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zairzuab/best-gardening-game-20261201-2200-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zairzuab/best-gardening-game-20261201-2200-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A pocket garden game, built for the [best-gardening-game-20261201-2200 bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun. Tend 12 beds through a 40-day year — Spring, Summer, Autumn, Winter — planting, watering, harvesting and selling six crops. Static files, no build step, no network requests; all art is drawn on canvas and all sound is synthesised with WebAudio.

## How to play

- **Plant:** click a seed card (or press 1–6), then click an empty bed. Clicking the seed card you already hold buys one more seed of that crop.
- **Water:** press W (or the watering-can tool) and click a bed. Crops only grow on days they were watered; rain waters every bed for free.
- **Harvest:** press E and click a READY crop, then sell the basket with S or the green button. Crops pay a +4 bonus when sold in their favourite season.
- **End day:** press Enter (or the orange button) to grow the garden overnight. Weeds may sprout and steal a day of growth — watering washes them away.
- The year ends after day 40. Final score = coins + basket value + 2 points per crop harvested. Press R to garden a new year.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop browser, e.g. `python3 -m http.server` from inside `game/`, or `node serve.ts` if present.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Crops

| Crop | Cost | Sells | Days | Loves |
| --- | --- | --- | --- | --- |
| Star Carrot | 3c | 8c | 2 | Spring |
| Sunpetal | 5c | 14c | 3 | Spring |
| Moonberry | 6c | 18c | 4 | Summer |
| Dewmelon | 8c | 24c | 5 | Summer |
| Ember Pumpkin | 10c | 34c | 6 | Autumn |
| Cloudbean | 7c | 20c | 4 | Winter |

A crop planted in its favourite season needs one fewer watered day to ripen.
