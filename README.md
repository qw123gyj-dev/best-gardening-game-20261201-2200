# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/qw123gyj-dev/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/qw123gyj-dev/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**VERDANT VALE** — an original gardening game: 4 seasons, 18 crops, 3 bosses, 12 upgrades, 6 recipes, 3 garden zones.

You are Mira, gardener of Verdant Vale. Plant seeds in the beds, water them with your can, squash the pests that creep in at night, and harvest before the year ends. Earn 2000 coins to become Verdant Master — but on day 7 of spring, summer and autumn, a boss arrives: the Aphid Swarm King, the Blight Behemoth and the Locust Lord, each with 3 phases. Click the boss to spray it down.

## How to play

- **Plant:** click a seed in the seed shop (left), then click an empty bed. Seeds cost coins; every crop has a best season where it grows a day faster and sells for +50%.
- **Water:** pick the watering can tool and click a bed. Crops only grow when the soil is wet (moisture above 20). Refill the can free at the well.
- **Harvest:** when a crop is RIPE, click it with the hand (or spray) tool. Harvests sell automatically; you can also sell single units from the harvest list, or cook 6 recipes for bigger payouts.
- **Pests:** aphids and slugs eat growth at night. Click them to squash (twice, once with Thorn Gloves).
- **End the day:** press Space or the END DAY button. Crops grow, weather rolls (rain waters everything), and the season calendar advances. Winter slows most crops — build the Greenhouse.
- **Expand:** spend coins to unlock the Herb Terrace (150) and Orchard Hollow (400) for richer soil, and buy 12 upgrades: bigger cans, compost, sprinklers, a scarecrow, a bee hive, a rain barrel and more.

## Controls

- Mouse: click seeds, beds, tools, upgrades, recipes, bosses, well, END DAY
- `1`–`9` select seeds · `Q`/`W` cycle seeds · `C` can · `H` hoe · `S` spray · `V` hand · `Tab` cycle tools
- `R` refill can · `Space`/`E` end day · `Esc`/`P` pause

## Content

- 4 seasons × 8 days with a season calendar, weather (sunny / cloudy / rain / storm) and a year-end tally
- 18 crops on different schedules (2–5 days), each with its own price, yield and water need
- 3 garden zones with soil multipliers, 18 beds in all
- 3 bosses with 3 phases each, pest waves at every phase break
- 12 upgrades, 6 kitchen recipes, pests, wilting, fertilizer and soil moisture that carries between days

## Run it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome — no network, no build step
```

Or open `game/index.html` directly from any static server. Screenshots are staged with `?shot=spring|summer|boss|harvest` (see `game/src/shots.js`).

## Files

- `game/index.html` + `game/style.css` — page and canvas
- `game/src/config.js` — crops, seasons, zones, upgrades, bosses, recipes
- `game/src/state.js` — fresh game state
- `game/src/world.js` — planting, growth, pests, bosses, shop rules
- `game/src/render.js` — canvas drawing: beds, HUD, calendar, boss bar
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized WebAudio bleeps
- `game/src/shots.js` — the four screenshot scenes
- `game/src/main.js` — boot and game loop
- `main.ts` — hand-in program (copies game/ + screenshots/ to /output, writes dossier.json)

<sub>Entered on [make.fun](https://make.fun/?ref=z3g1zh14&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
