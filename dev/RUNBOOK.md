# Hollowgate daily update runbook

This is the procedure for the scheduled daily update session. Read all of it before changing anything.

## What the owner asked for (1 Dec 2026)
- Update the game every day, improving and adding whatever the game needs most. That includes units, stats, traits, modes, character models and art, working towards 3D, and general polish.
- Releases go straight to live, but only after a full test run with no errors. Everything has to run smoothly.
- Never reset or lose any player's progress. This is the most important rule.

## Where everything lives
| What | Where |
|---|---|
| Source code | `dev/src/` in this repo, github.com/klavsGS/HollowGate |
| Website (live) | https://klavsgs.github.io/HollowGate/. GitHub Pages serves the repo root of `main`; `.nojekyll` means files are served as-is. Live 1 to 10 minutes after a push. |
| Claude link (live) | https://claude.ai/artifact/XeYCJ5j5TVpqap6NKQbC5r, shared "Anyone with the link". Capabilities `db` and `user` give cloud save. |
| CrazyGames version | `dev/dist/crazygames/index.html`, built every release. The owner drags that one file into the CrazyGames Developer Portal; it refuses zip files and there is no upload API. Mention in the report that a new version is ready. |
| Preview link (owner only) | https://claude.ai/artifact/Bkq8yeQkAQX9MbJTZVZpem. Private sandbox with its own save; optional. |
| Build | `python3 dev/build.py` builds three versions from the same code:<br>- `dev/out/hollowgate_v3.html`, the Claude version<br>- `index.html` and `site.webmanifest` at the repo root, the website<br>- `dev/dist/crazygames/index.html`, the CrazyGames version<br>The build sets `PLATFORM` (`'claude'`, `'web'` or `'crazygames'`), `ON_SITE` (true for anything except Claude) and `ON_CG`. |
| Tests | `bash dev/run_tests.sh` ends with `VERDICT: PASS` or `VERDICT: FAIL`. Any `dev/tests/new_*.js` runs automatically. |
| Docs | `dev/ROADMAP.md` (what to do next), `dev/CHANGELOG.md` (what shipped), `dev/NOTES.md` (save system and history) |
| Project doc | "Games" project, `claude/hollowgate-notes.md`. Update it if this session has the Projects tool. |

## Daily procedure
Since 14 Dec 2026 this runs 3 times a day (05:17, 13:17, 21:17 London). Each run is one complete release; always start from the latest `main`, because an earlier run today may already have shipped. Name a failed run's branch `wip/<date>-<HHMM>`.

1. **Set up.** Attach the repo with push access (`add_repo` owner `klavsGS`, repo `HollowGate`), clone it, and read this file plus `dev/NOTES.md`, `dev/ROADMAP.md` and the top of `dev/CHANGELOG.md`.
2. **Baseline.** Run `bash dev/run_tests.sh` before touching anything. It must say `VERDICT: PASS`. If it fails, fix the cause first, which may be the environment; it doesn't have to be the game. If it can't be fixed, release nothing and report.
3. **Pick today's update.** Take the first unchecked item in `dev/ROADMAP.md` "Next up". Size it so it's finished and fully tested today: split big items into phases, and add smaller polish or fixes alongside when there's room. Use judgement: if something else is clearly more important, such as a bug noticed while testing, do that and note it.
4. **Build it** in `dev/src/`, following the save-safety rules below. Match the existing style: the same UI components and CSS tokens, readable on phones (iPhone 13 width, 390px) and on school Chromebooks.
5. **Version it.**
   - Bump `PATCH` in `ui2.js`: v2.6, v2.7, and so on, with a .0 bump for a big update.
   - Set `PATCH_NAME` (the update's name) and `PATCH_GO`, which is the button label and the tab it opens.
   - Replace `NOTES` with this version's 3 to 5 player-facing bullets. They show once per version.
   - `CODES`, the redeem codes, sits right next to `NOTES`. Only ever add codes to it, never remove any. (On 1 Dec 2026 a careless edit deleted it, and the tests caught it.)
   - Keep website or Claude-link mentions out of the notes on CrazyGames with `ON_CG`.
   - A small redeem code in `CODES` is a nice touch, kept modest.
6. **Test it.**
   - Add `dev/tests/new_<feature>.js` that exercises the new feature in a real browser. Copy the patterns in `webtest.js` and `upgrade.js`. It must:
     - catch `pageerror`
     - check that nothing is wider than the screen on an iPhone 13
     - print `errors: none` at the end
   - Don't hard-code one version's patch-notes text in a test. Check `PATCH`, `PATCH_NAME` and `PATCH_GO` instead, because the next update replaces the notes.
   - Screenshot the new UI on phone and desktop, then look at the screenshots and fix anything ugly or broken.
7. **Run the full suite:** `bash dev/run_tests.sh`. Release only on `VERDICT: PASS`. The `upgrade` test plays the previous release (rebuilt from git HEAD), then opens the new one in three situations: website browser save, Claude-link cloud save, and a new device. Every hero and resource must survive.
8. **Release.** Only on PASS, and in this order:
   1. `git add -A && git commit -m "vX.Y: <title>"`, then `git push origin main` (use `-c push.negotiate=true`). This updates the website.
   2. Publish to the Claude link (slug `f82fe75a-a500-40ff-860e-811d8dedf565`, https://claude.ai/artifact/XeYCJ5j5TVpqap6NKQbC5r). It's shared publicly.
      - **With the artifacts server** (tools named `mcp__claude-artifacts__*`, the norm since 4 Dec 2026):
        - Call `get_artifact` for the live `version`, and `list_files`.
        - Then call `publish_files` with these arguments:
          - `slug`
          - `base_version`: the live version
          - `shared_live`: "public"
          - `artifact_title`: "Hollowgate"
          - `files`: `[{as: "index.html", path: "<repo>/dev/out/claude/index.html"}]`. This file is the complete-document Claude build.
        - Capabilities (`db`, `user`, and since v5.1 `downloads`) carry over. Never clear them. If one ever has to be added, call `read_declaration`, then `declare_capabilities` with the whole set (all existing ones plus the new one) before `publish_files`.
      - **With the older `Artifact` tool** (if that's what the session has): first `Artifact` read of the URL, then publish with that `url` and `file_path` set to `dev/out/hollowgate_v3.html`. **Leave out `capabilities`** so `db` and `user` carry forward. Never pass `capabilities: {}`, because that removes cloud save.
   3. Optionally publish the same file to the preview link.
   4. Add the `dev/CHANGELOG.md` entry and tick the roadmap item, then commit and push again. If the Projects tool is available, add the version line to the project doc.
9. **If it fails** and can't be fixed in this session, don't release anything. Push the work to a branch `wip/<date>` so tomorrow can continue it, keep `main` as it was, and say so in the report.
10. **Report.** End with a short message to the owner: the version and title, what's new in plain words, that the full test run passed, and both links. Mention anything they should know.

## Save-safety rules (never break these)
- Saves load through `merge(defaults(), saved)` and then `fix()`.
  - Every new save field gets a default in `defaults()` and validation in `fix()`.
  - Old saves won't have the new field, so code must work when it's missing.
- **`fix()` deletes any unit whose `g` (stat grades) isn't an array of exactly 5.** Never change the length of `u.g`.
  - Add new stats as new unit fields (for example `u.x = {...}`) or as gear stats, with defaults.
  - If one day the 5-stat check must change, change `fix()` in the same release and test it with old saves.
- **Heroes are stored by list position (`u.c` indexes `CH`).** Only ever append new heroes to the end of `CH`. Never reorder, remove or reuse entries.
  - Treat other index-based tables the same way: `RAR` and the 11-long rarity arrays in `td.js` (`TD_UPMAX`, `TD_LIMIT`, `TD_COST`, `TD_RATES`), plus `AW_SHARDS`, `GRADES` and `TR`. Append only.
- Never rename the storage keys (`hollowgate-v3`, `-best`, `-prev`, `-movetip`, `-webtip`) or the cloud doc paths (`data/users/<id>/hollowgate`, `-best`).
- Leave the sync rules alone (`prog`, `pickCloud`, `keepBest`, `offerRestore`, `forceAt`, `loadedSavedAt`) unless fixing a confirmed bug. The `incident`, `samelineage`, `recover` and `migreal` tests guard them.
- Don't make existing heroes, traits or rewards weaker, because players feel nerfs as losses. Buff, or add new options instead. Keep the economy steady: new rewards should be modest, with no huge gem gifts.
- Claude-link-only UI is gated with `!ON_SITE`. `ON_SITE` is set by the build.
- **CrazyGames rules**: their audience is 13+ (PEGI 12), and their rules apply to the CrazyGames build.
  - It must never link to or mention another playable version of the game, such as the website or the Claude link. Gate anything like that with `ON_CG`. The share card uses the CrazyGames invite link there.
  - No custom fullscreen button, and English text.
  - No external ads. Ads may only come through their SDK once the game reaches "Full Launch".
  - Saves go through `CG.data()`, which is wired into `lsRaw`/`lsPut` and keeps them under 1 MB.
  - Menus call `CG.play(false/true)` through `openModal`/`closeModal`.
  - `dev/tests/new_crazygames.js` checks all of this.

## Errors and the safety net (v2.9.1)
- `dev/src/errors.js` loads first, and `logErr(e, where)` records an error for Settings > Problem report. Use it in any new try/catch, so problems show up in reports instead of vanishing.
- Keep `showTab`, `frame` and `summon` fail-safe. A screen that throws must still open (with the problem box), the frame loop must always schedule the next frame, and `summoning` must always be released.
- If players report a bug you can't reproduce, ask the owner for a Problem report from the affected device.
- Test in real WebKit too (iPads are a big share of players): `apt-get install -y webkit2gtk-driver xvfb`, then drive `/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser --automation` through `WebKitWebDriver`, using the W3C WebDriver HTTP API.

## Test-run tips
- The full suite (`bash dev/run_tests.sh`) takes about 20 minutes now. Run it with a long timeout (in the background if needed) and wait for "VERDICT".
- Don't run other browser tests, simulations or anything CPU-heavy (or builds into `dev/out`) while the suite runs (the machine has 2 cores; v5.5's baseline failed two load-dependent checks because balance simulations ran alongside): the extra load makes timing-based checks flaky (v5.4 lost three full runs to this). Experiment in a copy of the repo in the scratchpad instead.
- Never edit files in `dev/tests/` while the suite runs: the tests are read live, so the run checks the old build against the new tests (v6.8's baseline lost a test this way). Draft test changes in the scratchpad until the baseline finishes.
- Tests must save screenshots under `dev/out/shots/`, never `dev/out/logs/`. `check.py` reads every file in `logs/` as text.

## 3D models (v3.5)
- `hero3d.js` builds the models. `makeHero3D` works for any scene; the viewer (`build3D`) and Team in 3D (`buildTeam3D`) use it. `view3d.js` keeps `open3D`, `loadThree` and `stop3D`.
- A new art value (hair style, outfit, weapon, headgear, back item, effect) needs a case in `makeHero3D`. Otherwise it falls back: weapons fall back to a sword; anything else is just skipped.
- Keep a hero under 400 meshes (`new_models.js` checks every hero). Test three.js comes from `dev/tests/vendor/three-r128.min.js`.

## Hollow Rift (v3.6)
- Relic ids, shop ids and room letters are stored in saves. Append new ones; never rename or remove them.
- New relic effects go through `newRiftBattle` (ally stats) or `riftEnd` (between fights).
- Difficulty uses `dgL`; if dungeon scaling changes, re-check `riftRec()` with a few headless runs.

## Adding a rarity
`RAR` is append-only. When a rarity is added, every rarity-indexed array must get an entry too: `EVO_LV`, the `lo`/`hi`/`amt` arrays in `recipe()`, and the sound table in `sfx.js`. A missing entry shows as "undefined" or "NaN" in the game; v2.9.2 fixed exactly that for Primordial evolution. `new_evolve_all.js` catches it.

## Balance notes
- Campaign enemies use `sHP`/`sDMG` (`core.js`), which slow down above level 100 since v2.7. The World Boss and Trial Tower use `eHP`/`eDMG`.
  - Each Ascension adds 50 enemy levels (`enemyLevel`), so growth rates above level 100 decide how hard Ascensions feel.
  - Before changing them, simulate with the game's own `newBattle`/`step` on a few teams. `dev/CHANGELOG.md` v2.7 has the method and the results.
- The Ascension Blessing (`ascBless()`, +15% per Ascension unlocked) is part of `stats()`.
- Players complained once already (Ascension 2 too hard). Never make the game harder for players who are already stuck.
- Campaign bosses can be eased per stage with `BOSS_EASE` (core.js, v5.3: boss HP and minion HP factors, never above 1); Rally (ui1.js) helps players stuck on one wave. The v5.3 changelog has the simulation method (team multiplier needed per wave, normalised by enemy level) and its results; `new_smoother.js` keeps a seeded before/after check.
- Trial Tower boss floors are eased with `TRIAL_EASE` (core.js, v5.5: two rows, floors 10-100 and 110-150; boss HP and the HP of the Elite escort and summons, never above 1). The recommended-power hint (`recpower.js`) is fitted to simulations: if enemy scaling, `BOSS_EASE`/`TRIAL_EASE` or `power()` change, re-fit its tables (the v5.5 changelog has the method; the simulations run in plain node by loading `errors.js data.js core.js gear.js` into a `vm` context with a stub `document`) and keep `new_fairclimb.js` passing.

- The Gauntlet and Rift hints (v5.8, `recpower.js`: `REC_GTE`/`REC_GTEF`/`REC_GTB`/`REC_GTBF`/`REC_RIFT`) are fitted with `dev/sim/` (plain node, see its README). If Gauntlet or Rift enemy scaling changes, rerun it and re-fit; `new_measureup.js` checks the predictions against seeded runs.
- Tower Defense bosses are eased per map with `TD_EASE` (td.js, v5.6: wave 10/20 boss HP `b`, final boss HP `fb`, its stun length `fs` and guards `fm`; never above 1, at most 3 guards). The v5.6 changelog has the placement-AI simulation method (it runs in plain node by loading `errors.js data.js core.js gear.js td.js` into a `vm` context); `new_holdline.js` keeps a seeded before/after check on Mossy Hollow. A new TD map needs a `TD_EASE` entry (a missing one means no ease).
- The Defense hint (v6.0, `recpower.js`: `REC_TDC` per map and wave, `tdPlan`) is fitted with `dev/sim/td.js` + `tdfit.js` (see `dev/sim/README.md`). If TD enemy HP, waves, cash, costs or `TD_EASE` change, rerun and re-fit; a new TD map needs a `REC_TDC` row; `new_readydefend.js` checks seeded matches against the hint.

## Technical limits
- Everything ships as one HTML file, with no extra files for the Claude link. Art is inline SVG or data URIs. Keep the page under about 1.5 MB (it's about 920 KB now).
- External scripts may only come from `https://cdnjs.cloudflare.com` with an exact pinned version (the Claude page's security policy blocks other hosts). For 3D, use three.js r128: `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`.
  - Load it only when the player opens something 3D.
  - Fall back to the 2D art if it fails to load, since school networks may block CDNs.
- No `alert`, `confirm` or `prompt`, because the Claude page blocks them. Build confirmations into the UI instead.
- It has to run smoothly on school Chromebooks and phones. Avoid heavy work every frame. 3D needs a low-poly budget, a capped pixel ratio, paused rendering when hidden, and a 2D option.
- The shell can't reach github.io, claude.ai or cdnjs over the network. Test locally with the builds (the tests mock `window.claude`). 3D tests serve `dev/tests/vendor/three-r128.min.js` (the same file) at the cdnjs URL; see `new_3d.js`.

## 3D plan (the owner asked for 3D models if possible)
Build the models in code (procedural low-poly chibi figures), not as downloaded model files, so they work in both places and stay small.
1. **3D hero viewer** (done in v2.6, `dev/src/view3d.js`): a "3D" button in the hero detail view.
   - Build the figure from the hero's existing art parameters: skin, hair style and colour, outfit colours, weapon, and element.
   - Drag to rotate, with an idle bob and blinking.
   - A rarity aura and particles, with Primordial as an aurora.
   - Falls back to the 2D art.
2. **3D summon reveal:** the summon animation shows the hero in 3D.
3. **Optional 3D battle view** (done in v4.6, `dev/src/battle3d.js`): the 3D button on the battlefield or Settings. 2D by default. Heroes are 3D models; since v5.2 enemies are real 3D monsters (`monster3d.js`, one builder per `kind`; a new monster kind needs a builder there or it gets a plain blob, and `new_monsters3d.js` checks every kind the 2D art draws). A monster that fails to build falls back to the painted card. Figures sit where the 2D sprites are, so all the 2D overlays keep working.
4. **3D Tower Defense map** (done in v5.4, `dev/src/td3d.js`): the 3D button on the Defense match bar or Settings, off by default. A tilted orthographic camera with the ground stretched by 1/sin(`TD3_A`) keeps every ground point on the same pixel as the 2D map, so the 2D canvas stays on top for taps and overlays (keep that mapping if the camera changes; `new_td3d.js` checks it). A new TD map key needs an entry in `TD3_THEME`. Caps: `TD3_MAXH` heroes, `TD3_MAXM` monsters in 3D, the rest drawn in 2D.

5. **3D projectiles** (done in v5.9, `dev/src/proj3d.js`): arrows, orbs, sparks, bolts and meteors in the 3D battle and on the 3D map, pooled and capped (`P3_MAX`, `TD3_MAXP`, `P3_KEEP`); a shot over the cap falls back to the 2D effect. A new shot kind needs a case in `p3Make`. `new_sharpshots.js` checks it.

6. **Pets in 3D** (done in v6.1, `dev/src/pet3d.js`): `makePet3D` builds every pet species (`sp` in `PETS`) as a small cel-shaded model. The companion stands where the 2D pet is in the 3D battle (`b3PetSync`, the 2D picture hidden with class `p3` on `#petf`) and by the base on the 3D Defense map (`td3PetSpot`/`td3PetTick`, a spot clear of the road and units). A new pet species needs a builder in `makePet3D` (or it gets a plain critter); `new_sidebyside.js` checks every pet.

7. **3D Bestiary** (done in v6.2, `dev/src/bestiary.js`): every monster in `BX` (built from `STAGES`, `WB_BOSSES`, `DG`) turning as its `makeMonster3D` model. A new stage, World Boss or dungeon appears by itself with new ids; a new monster name used elsewhere (a summon) needs an entry appended to `BX`. `new_bestiary.js` checks it.

8. **Pet Den** (done in v6.3, `dev/src/petden.js`): the companion turning in the Pets window and Rare+ eggs hatching in 3D, in the shared `v3` slot (call `stop3D` before re-rendering a window that holds it). Setting `S.set.p3d`. `new_petden.js` checks it.

9. **More pets** (v6.4): a new pet species needs 2D art (a case in `petSVG`, pets.js) and a builder in `makePet3D` plus its name in `PET3D_SP` (pet3d.js); tests must not hard-code the pet count (`new_pets.js` checks the first 13 keys stay in place). `new_wildfriends.js` checks the v6.4 batch.

10. **Pet tricks** (v6.5, `dev/src/pettrick.js`): a new Epic or Legendary pet needs a `PET_TRICK` entry (`new_pettricks.js` checks every Epic/Legendary pet has one and the level-10 caps). Tricks must not use `Math.random` (seeded tests). The 3D companion cheers through `petTrickFx`.

11. **Den visits** (v6.6, `petView` in `petden.js`): tapping an owned pet's card shows it in the den; swap models with `v3.setPet` on the live den, never rebuild the renderer per tap (`new_denvisits.js` counts WebGL contexts). `hasWebGL()` is cached; don't call `getContext('webgl')` elsewhere to probe.

12. **Trick charge** (v6.7, `petCharge` in `pettrick.js`): the 2D ring and the 3D glow only read the trick timer; never write `B.ptT` from display code. Anything added inside a 3D battle figure's group (`F.g`, scaled by `F.s`) is sized in model units, not pixels (v6.7 fixed the shadows; `new_trickcharge.js` checks them).

13. **Rare tricks** (v6.8): Rare pets have `PET_TRICK` entries too (every 24 s, at most about 60% of the strongest Epic trick of the same kind; `new_littletricks.js` checks it). A new Rare, Epic or Legendary pet needs a trick.

14. **Defense pet** (v6.9, td.js `tdPetNew`/`tdPetDo`): the companion joins a match as `T.pet` only through `opt.pet` (`tdStartMatch`); leave it out of simulations and seeded checks so they stay as before. A new pet needs nothing extra (its bonus kinds and `PET_TRICK` entry map over), but a new bonus kind needs a Defense mapping in `tdPetNew`, and a new trick kind a case in `tdPetDo`. The Defense hint leaves the companion out. `new_guardduty.js` checks it (its seeded check scores 72 matches, because one seed's final boss can flip either way).

15. **Monster shots** (v7.0, `B3_ESHOT`/`B3_VOLLEY` in battle3d.js, `eShot`/`eVolley` in ui1.js): caster monster kinds (`BX_CASTER`) shoot, and whole-team boss moves send a volley, in 3D through `proj3d.js` and in 2D otherwise. A new caster kind needs a `B3_ESHOT` entry, and a new boss move that hits the whole team a `B3_VOLLEY` entry (or it stays a stomp, like Earthshatter); `new_returnfire.js` checks both tables against `BX_CASTER` and `bossMech`. A new shot kind needs a case in `p3Make` and a 2D class in `ESHOT_2D`.

16. **Bestiary lore and bounties** (v7.1, bestiary.js): every `BX` entry needs a `BX_LORE` line (`new_bounties.js` checks it). Bounties come from `bxBounty` by role (gems and gold only, modest); claimed ids are stored in `S.bxb` (append-only list of `BX` ids, `fixBxb` in `fix()`), so never rename or reuse a `BX` id. `bxBeatProof` lets old saves claim what their progress proves.

17. **The companion in the Defense hint** (v7.2): `tdPlan`'s 6th argument is a `tdPetNew` object; leave it out in simulations and seeded checks that compare with the no-pet fit. A new pet bonus kind that should count needs a line in `tdBuyer`. `dev/sim/tdpet.js` compares the hint with matches played with a companion; `new_petwatch.js` checks it.

18. **Monster shots on the Defense map** (v7.3, tdui.js `tdMsTick`/`tdMsFire`, td3d.js `td3MonShot`): display only, never write to `T` or its monsters (timers live in `tdMS`, a WeakMap). Shooters are `B3_ESHOT` kinds (casters) and flyers (`glob`); a new caster kind needs a `B3_ESHOT` entry. 3D shots use their own pool `td3.p3m` (`TDMS_MAX3`), never the heroes' `td3.p3`. `new_crossfire.js` checks it.

19. **Shiny stamps** (v7.4, bestiary.js): only `en` entries can be stamped (the ones that come as Shinies); stamped ids live in `S.bxs` (append-only, `fixBxs` in `fix()`), so never rename or reuse a `BX` id. A new Shiny source needs nothing extra as long as its kill goes through `bxKill`. `new_shinyhunts.js` checks it.

20. **Profile frames** (v7.5, profile.js): `PF_FR` is append-only and stored by id in `S.prof.f`; each frame names one title id (`pt`). A new title can get a frame by appending one entry. Frames are display only. `new_frames.js` checks it (it pins the first 27 `PT` ids in order).

21. **Arena name plates** (v7.6, arena.js): ghost plates come from `arGhostPlate(o)` (seeded from `o.s` and `o.h`, never saved, never `Math.random`); a new title appended to `PT` can show up on ghosts by itself (tier `c` picks the pool). Your plate reads the Profile (`profTitle`, `profFrame`). `new_nameplates.js` checks it.

22. **Unit flinch on the Defense map** (v7.7, tdui.js): display only, state in the WeakMap `tdFL` (never on the unit or `T`), aged with the drawn time; any new monster shot that lands on a unit should call `tdFlinch(tw,dx,dy,col,kind)` (2D units) or set the 3D figure's `kick`. `new_flinch.js` checks it.

Each phase is its own release with its own tests. The tests check:
- the canvas isn't blank (read pixels)
- there are no errors
- the frame time is acceptable
- the fallback works when the script is blocked
