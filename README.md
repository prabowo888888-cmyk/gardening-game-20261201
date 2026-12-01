# Sunny Plot — a pocket garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/prabowo888888-cmyk/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/prabowo888888-cmyk/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunny Plot is a small gardening game that fits on one screen and plays in a desktop
browser with nothing to install. You look after twelve garden beds through the four
seasons: tuck seeds into the soil, keep them watered, watch them sprout and ripen, pick
them at just the right moment, and sell the harvest to buy more seeds. Every season
favours one crop, so the interesting decision is always the same — plant what pays
today, or plant what the season will reward tomorrow?

## How to play

- **Plant** — pick a seed from the seed inventory on the left (or press `1`, then click
  a seed), then click an empty plot. Seeds cost coins, and each crop takes a different
  number of days to ripen.
- **Water** — grab the watering can (`2`) and click a plot. A crop only grows overnight
  if its soil is wet, and wet soil carries over from one day to the next, drying a
  little each morning. Watering is the habit that makes a garden.
- **Harvest** — when a crop is ripe it glows gold and says READY. Pick it with the
  harvest basket (`3`). Ripe crops land in the harvest basket on the left.
- **Sell** — press *Sell all* under the basket to turn the harvest into coins. Crops
  that match the current season sell for half as much again.
- **End the day** — press *End Day* (or `Space`). Watered crops grow, the season's
  favourite grows an extra step, dry soil dries further, and a new day begins. Eight
  days make a season, and the year cycles Spring, Summer, Autumn, Winter.
- **Shop** — press `B` for the seed shop whenever the purse needs topping up.

The goal is to earn 500 coins by Day 24. There is no way to lose — a slow garden just
takes longer — so it is a calm game you can play for five minutes or an hour.

## The crops

| Crop | Days | Seed | Sells for | Loves |
| --- | --- | --- | --- | --- |
| Sproutbean | 2 | 3c | 8c | Spring |
| Rainleaf | 2 | 4c | 10c | Spring |
| Sunmelon | 3 | 6c | 18c | Summer |
| Frostcarrot | 3 | 5c | 15c | Winter |
| Moonberry | 4 | 8c | 26c | Autumn |
| Goldpumpkin | 5 | 12c | 40c | Autumn |

Fast crops pay quickly and keep the purse moving; slow ones are worth the wait, and
worth far more when their season comes around.

## Controls

- Mouse: click plots, tools, seeds, buttons and the shop.
- `1` / `2` / `3`: plant, water, harvest tools.
- `4`–`9`: choose a seed to plant.
- `B`: open or close the seed shop. `Space`: end the day. `M`: mute the sounds.

Sounds are tiny bleeps made by the WebAudio API in code — there are no audio files.

## Running it

Serve the `game/` folder with any static server and open `index.html` in a desktop
browser:

```sh
python3 -m http.server --directory game 8080
```

Then visit <http://localhost:8080>. The game loads no network resources at all, so it
also works straight from the files once the modules are served over HTTP.

Screenshots are real renders of the game, staged deterministically with
`?shot=cover|water|harvest|shop` (see `game/src/shots.js`).

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; everything else is a module under `game/src/`.
- `game/src/config.js` — canvas size, layout and tuning numbers.
- `game/src/crops.js` — the six crops, their schedules, and the season rules.
- `game/src/world.js` — the garden's state and rules: planting, watering, harvesting,
  the shop, and ending the day.
- `game/src/render.js` — everything drawn: beds, crops at every growth stage, the
  season calendar, the inventories, and the watering can in hand.
- `game/src/input.js` — mouse and keyboard handling.
- `game/src/audio.js` — WebAudio bleeps, synthesised in code.
- `game/src/shots.js` — the deterministic screenshot scenes behind `?shot=`.
- `game/src/main.js` — boot and the frame loop.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.

Everything here is original: the art is drawn in code, the names are invented, and no
commercial game was copied. Sunny Plot was built for the make.fun bounty
*Make the best gardening game*.

## License

MIT — see [LICENSE](LICENSE).
