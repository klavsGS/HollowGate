# Balance simulations (v5.8)

Headless runs of the game's own battle code (`errors.js data.js core.js gear.js dungeon.js gauntlet.js rift.js` in a node `vm`
context with a stub `document`, `Math.random` seeded). Plain node, no browser. Don't run these while `dev/run_tests.sh` is running.

- `node dev/sim/run.js gt-e <rarity> <variant>`: Endless Waves runs from wave 1 for one 4-hero team (grades B, level 1), the
  team's damage and HP scaled by k in 1.15x steps; prints the median wave reached of 3 seeds per k (JSON lines).
- `node dev/sim/run.js gt-b <rarity> <variant>`: the same for Boss Rush (bosses beaten).
- `node dev/sim/run.js rift <rarity> <variant>`: per tier, the k at which a fresh team beats the Rift Lord 2 of 3 times.

v5.8 ran rarities 0 1 3 5 7 8 9 10, variants 0 and 1 (about 2 minutes on 2 cores with `xargs -P2`), then fitted
`needed power / (g(rarity) x sqrt(eHP x eDMG))` per wave band / tier into `REC_GTE`, `REC_GTEF`, `REC_GTB`, `REC_GTBF` and
`REC_RIFT` in `dev/src/recpower.js`. `lib.js` exposes `load()` (the context), `team(H, r, v)`, `scale(B, k)` and `fight(H, B, cap)`
for new simulations.
