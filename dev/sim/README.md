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

## Tower Defense (v6.0)
`td.js` loads `errors.js data.js core.js gear.js td.js recpower.js` instead (its own `load()`), and plays whole Defense matches
with the v5.6 placement AI (no Goldie):
- `node dev/sim/td.js <map> <diff> <spec> [kmin]`: one 5-hero loadout (grades B, level 1; spec = rarities by role
  striker-ranger-mage-vanguard-support, e.g. `3-3-3-3-3`, `7-1-1-1-1`, `:1` for other heroes), damage scaled by k in 1.15x
  steps from kmin; prints the waves survived per k (JSON lines). About 0.5 s per sweep.
- `node dev/sim/tdfit.js <jsonl...>`: the need per wave (`REC_TDC`), difficulty factors and role factors (`NOROLE=1` keeps the
  roles at 1, as shipped).
- `node dev/sim/tdcheck.js <jsonl...>`: how far `tdPlan`'s reach is from the simulated matches.
v6.0 ran 30 loadouts (20 on every map and difficulty, 10 role-skewed ones on Standard and Mythic): 350 sweeps, about 7 minutes on 2 cores with `xargs -P2`.

## The companion in the Defense hint (v7.2)
`node dev/sim/tdpet.js <map> <spec> <pet> <lv> [kmin]` plays the same sweeps with a companion in the match (passive and
trick, as `tdStartMatch` passes it) and prints the hint's reach with the companion counted (`pred`) and without (`pred0`);
`node dev/sim/tdpet.js --sum <jsonl...>` summarises. v7.2 ran 75 sweeps (maps 0-4; loadouts 3-3-3-3-3, 7-1-1-1-1,
5-5-5-5-5:1; Sunwyrm Lv 3 and 10, Coinbeak 5, Ember Pup 10, Rune Owl 5), 1.5 minutes on 2 cores: counting the passive moved
the mean error from -2.40 to -2.03 waves (closer, still on the safe side) and the over-predict share from 0.06 to 0.07, so
`REC_TDC` was kept as fitted in v6.0.
