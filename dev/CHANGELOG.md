# Hollowgate changelog

Newest first. Each daily update adds an entry here.

## v7.7 · 26 Dec 2026 · Flinch
- **Units flinch in 2D on the Defense map** (roadmap item, idea from v7.3). When a monster shot lands on a unit drawn in 2D, the unit jolts a few pixels away from the shot, tilts, squashes and flashes for `TDFL_T` = 0.34 s, with four drops of the shot's colour on it (`tdFlinch`/`tdFlinchAt`/`tdFlinchSplat`, tdui.js). Hexes and beams hit a little harder, globs a bit more than sparks.
  - Triggered by the 2D shot landing (the `ms` fx now carries its unit `tw` and a `hit` flag) and by `td3MonShot`'s `land` when the unit has no good 3D figure (over `TD3_MAXH`). A 2D shot (3D pool full) on a 3D unit kicks the 3D figure too.
  - **Display only:** the state lives in the WeakMap `tdFL` keyed by the unit, never on the unit or `T`; it ages with the drawn time (paused holds it, speed follows); no `Math.random` (drops spread by unit id and hit count). Reduced motion keeps the flash and drops without the jolt. Off with Battle effects off; a sold unit is skipped.
- **Bestiary: who fires on the Defense map** (idea from v7.3). Each stage monster or boss that walks a Defense map gets an "On the Defense map:" line (`bxDefShot`, bestiary.js): casters say which shot they fire (a hex, a wisp, a beam, a spark), the others that flying ones spit a glob. 20 entries; none for World Bosses, dungeon guardians or stages without a map.
- Patch notes v7.7, the button opens Defense (`PATCH_GO=['See it in Defense','defense']`). Code FLINCH77 gives 100 gems and 150 Defense tokens.
- **Save:** no changes.
- **Test fix:** `new_gear` "Auto-equip best fills all slots" failed in this run's baseline: the spare gear before it is random (about 13 pieces in random slots), so about 1.5% of runs had no spare piece in one slot and auto-equip rightly filled 2. The test now makes sure each slot has a spare piece first (auto-sell off for that).
- **Tests:** new `dev/tests/new_flinch.js` (about 45 checks: version and code; no `Math.random`; a real 2D spark and a flyer's glob make the unit flinch, then it ends; pixels move and the splash colour shows; display only (match unchanged, nothing written on the unit); paused holds it; effects off, a sold unit; reduced motion; duration; a 2D shot on a 3D unit kicks the figure; 3D shots still fly, frame time; the Bestiary line and page; save and reload; patch notes; iPhone 13 and 360 px fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline failed the gear check above (passed alone); the full run passed (75 test runs).
- Live: website and Claude link seq 64 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,094 KB.
- Ideas for later: a name-plate line in Recent fights (from v7.6); a small hit spark on the Defense base when a monster leaks.

## v7.6 · 25 Dec 2026 · Name Plates
- **Arena name plates** (roadmap item). Your Arena card now shows your Profile name, equipped title and your showcase hero in its frame (`arMyPlate`), with the rank line beside it. Every Arena ghost gets a plate too (`arGhostPlate`, arena.js): a title, the frame that comes with that title about 70% of the time (else Plain), and its rarest hero on show.
  - Ghost titles come from the ghost's seed (`o.s`) and heroes (`o.h`), never `Math.random`, so a ghost keeps the same plate every time and after a reload. The tier cap is `round(avg rarity/2.5)-1+difficulty` (0 to 3): Easy ghosts with low-rarity heroes carry Common titles; Hard ghosts with rare heroes can carry Legendary ones. Newcomer is never used.
  - Shown on the opponent cards (plate in the header, power line below), as a title pill in the fight bar, in the start banner ("vs Name · Title · Hard") and as a VS row (your plate and theirs) on the result screen. `B.ar.h` keeps the ghost's heroes for the result; a battle without it still shows the row.
  - Display only, nothing saved: `S.ar` and its opponents are unchanged (checked).
- Patch notes v7.6, the button opens the Arena (`PATCH_GO=['Open the Arena','battle','arena']`). Code PLATES76 gives 100 gems and a summon ticket.
- **Test fix (load-dependent, failed the first full run only):** `new_petwatch` "shows the seconds to the next trick" now accepts 4.0 to 4.3 s (the live game loop can tick the timer between setting it and the tap).
- **Tests:** new `dev/tests/new_nameplates.js` (about 40 checks: version and code; 300 seeded ghosts (stable, real titles, frame matches title or Plain, rarest hero, Easy-low and Hard-Legendary tiers); the saved opponents hold no plate data; the window (your plate follows the Profile, Plain and default name, every opponent's plate); a real fight (bar pill, banner), the result VS row, a battle with no stored heroes; reload; no new `S.ar` fields; patch notes; iPhone 13, 360 px and desktop fit with screenshots; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (73 runs); the first full run failed one load-flaky petwatch check (above); the second passed (74 test runs).
- Live: website and Claude link seq 63 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,090 KB.
- Ideas for later: a name-plate line in Recent fights; a Season or weekly Arena leaderboard of ghosts with plates.

## v7.5 · 24 Dec 2026 · Frame It
- **Profile frames** (roadmap item). 19 frames (`PF_FR`, profile.js, append-only ids stored in `S.prof.f`) to put around the showcase hero: Plain (the old rarity border, always yours) and 18 more, each tied to one title (`pt`) so it unlocks with that title: Bronze Band (Wayfarer), Silver Ring (Summoner), Friendship Knot, Wildwood, Tidecrest, Emberforge, Bastion Stone, Gilded Laurel, Scholar's Ink, Voidglass and Starlight (soft glow), Tower Granite, Riftborn and Shimmer (colours flow), Monarch Crown, Aurora, Champion's Blaze and Gatelord (corner gems). Old players' titles unlock their frames at once.
  - Shown on the Profile window (the framed art, a Frames grid above Titles: Equipped / Tap to equip / "Needs title X", locked ones disabled), on the Quests-tab Profile strip (static there, so no animation on the tab) and on the share card (gradient frame, glow and gems drawn on the canvas).
  - Two titles appended to `PT`: **Monster Scholar** (`bxm`, meet 40 Bestiary monsters, Rare) and **Shiny Hunter** (`shiny`, 10 Shiny stamps, Epic), each with its own frame. A new-title toast names the frame that comes with it.
  - Display only; a frame that is not unlocked shows as Plain (`profFrame`). No `Math.random`. Reduced motion stops the animations.
- Patch notes v7.5, the button opens the Profile (`PATCH_GO=['Choose a frame','quests','profile']`). Code FRAME75 gives 100 gems and 2 Stat Dice.
- **Save:** new field `S.prof.f` (default `'none'` in `profDefaults()`; `fixProf()` keeps any id matching `^[a-z0-9]{1,12}$`, so an id from a newer page survives, else `'none'`). The previous release keeps it through `merge` and its `fixProf` (checked both ways).
- **Tests:** new `dev/tests/new_frames.js` (about 45 checks: version and code; the frame table (ids, colours, one real title each), the first 27 titles unchanged and the two appended; fresh save Plain; unlock and equip, locked/unknown refused, not-unlocked shows Plain; the Quests strip framed and Plain unchanged; the window grid, counts, Needs title, tapping locked and unlocked frames, the toast, the strip following; Aurora's animation and gems, no animation on the strip; the new titles and the toast naming the frame; the share card pixels (frame colour, gem corner); save repair and reload; patch notes; iPhone 13, 360 px and desktop fit with screenshots; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (72 runs); the full run passed (73 test runs).
- Live: website and Claude link seq 62 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,086 KB.
- Ideas for later: show the frame and title on Arena ghosts; a frame for Elite sightings.

## v7.4 · 23 Dec 2026 · Shiny Hunts
- **Shiny hunts** (roadmap item). The first Shiny of each of the 30 stage monsters (Bestiary role `en`, the only ones that come as Shinies) that you defeat earns a gold stamp in the Bestiary and a one-time reward given at once (`bxShinyRw`: 20 gems + 500 gold per stage number; 600 gems and 82,500 gold over all 30). Works in every mode that defeats a Shiny (campaign battles through `hit()`, the Defense map through `tdHurt`, both via `bxKill`). A gold toast says "Shiny stamp: <name> · reward · N of 30".
  - **Bestiary:** a "Shiny stamps N of 30" line under the header; stamped tiles show the golden Shiny art with a ✦ and a gold border; each stage monster's page has a "Shiny stamp" box (Stamped, or "Defeat a Shiny one (about 1 in 300 stage monsters)").
  - The "A shiny … appeared!" toasts (battle and Defense) add "Defeat it for a new Bestiary stamp!" when it would be one (`bxShinyNew`).
  - New achievement **Shiny Stamps** (`bx4`, stamp 5: 200 gems, 1 Luck Potion), appended to `ACH`.
  - Old saves start with no stamps (nothing in a save says which monster a past Shiny was). No `Math.random`.
- Patch notes v7.4, the button opens the Bestiary (`PATCH_GO=['Open the Bestiary','battle','bestiary']`). Code SHINY74 gives 100 gems and a Luck Potion.
- **Save:** new field `bxs`, an append-only list of stamped `BX` ids (`bxsDefaults()` + `fixBxs()` in `fix()`, same rules as `bxb`). The previous release keeps it through `merge` (checked both ways, no double rewards).
- **Test fixes (load-dependent, failed in this run's baseline before any change):** `new_bounties` "survive a reload" now lets gems go up (the campaign battle behind keeps earning until the reload) and no longer pins bx3 as the last achievement; `new_dungeon` "a clear also gives Snowflakes" accepts at least 10 (the battle behind can add Snowflakes too). The first full run failed only that dungeon check (a wrong first fix); the second passed.
- **Tests:** new `dev/tests/new_shinyhunts.js` (about 40 checks: version and code; the 30 entries and modest rewards; `bx4` appended; fresh save; Shiny vs normal/Elite/boss/Arena ghost; stamp once; stage-scaled gold; a real Stage 2 battle with Shinies forced; a real Defense kill; the "appeared" toast; the achievement count; the window (line, gold tiles with Shiny art, stamp box, none for bosses); save repair and reload; patch notes; iPhone 13 fit with screenshots and the toast; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline failed two load-flaky checks (above); the full run passed (72 test runs).
- Live: website and Claude link seq 61 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,078 KB.
- Ideas for later: a Shiny-stamp title for the profile; stamps for Elite sightings.

## v7.3 · 23 Dec 2026 · Crossfire
- **Monster shots on the Defense map** (roadmap item). Flying monsters and the casters (`BX_CASTER`: ghosts, Star Eaters, sprites, the Hollow King) lob a harmless shot at the nearest unit (within 150 px) as they pass: casters their battle shot from v7.0 (`B3_ESHOT`: wisp, beam, spark, hex), other flyers a glob of spit, coloured by the monster's element (`b3EShotCol`). The first shot comes 0.25 to 0.85 s after a unit is in reach (staggered by monster id), then every 3.4 s (bosses 2.6 s). Hidden and stunned monsters hold their fire; nothing between waves or while paused; off with Battle effects off (`S.set.vfx`).
  - **Display only:** `tdMsTick`/`tdMsFire` (tdui.js) read the match and never write to it; the per-monster timers sit in a WeakMap (`tdMS`), not on the monsters, and there is no `Math.random`. Simulations, seeded checks and the Defense hint are unchanged.
  - **3D map:** real 3D shots through `td3MonShot` (td3d.js) from a separate small pool `td3.p3m` (`TDMS_MAX3` = 8 in flight), so the heroes' pool and its `TD3_MAXP` cap are untouched. Casters raise their cast pose (and leave out the model's own orb), the unit gives a little flinch when a shot lands, landing flashes as usual. A new shot kind `glob` in proj3d.js (a squashed blob with a short trail).
  - **2D:** `tdMsDraw` draws each kind on the map canvas (a halo, a core, a short trail; a beam for Star Eaters, a star for sprites, a dark heart for hexes) and a small puff where it lands; at most `TDMS_MAX` = 10 in the air. Also used on the 3D map when a monster has no 3D figure or the 3D pool is full.
- Patch notes v7.3, the button opens Defense (`PATCH_GO=['See them in Defense','defense']`). Code CROSS73 gives 100 gems and 150 Defense tokens.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_crossfire.js` (about 40 checks: version and code; the kinds for every caster, flyers and walkers; display only (the match unchanged by the shots), no `Math.random`; 2D shots from a sprite and a flying imp, the throttle, paused, effects off, hidden, stunned, out of reach, the 2D cap with 30 casters; every 2D kind and the puff draw pixels; 3D shots for every kind, their own capped pool, the heroes' pool untouched, the 2D fallback when full, landing flashes, frame time, cleared on a new match; a real Frost Reach match with Ice Wraiths firing; save unchanged and reload; patch notes; iPhone 13 fit with screenshots and 3D; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (70 runs); the full run passed (71 test runs).
- Live: website and Claude link seq 60 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,074 KB.
- Ideas for later: units flinch in 2D too; a Bestiary line saying which monsters fire on the Defense map.

## v7.2 · 23 Dec 2026 · Pet Watch
- **The companion in the Defense hint** (roadmap item). `tdPlan(units, map, diff, mods, cap, pet)` takes a companion (a `tdPetNew` object; the lobby passes `tdPlanPet()`, the active pet as `tdStartMatch` passes it). `tdBuyer(units, pet)` applies its passive aura the way `tdBuffs`/`tdStats` do in a match (damage, attack speed, crit chance, crit damage), and its wave-bonus cash joins the cash; boss damage, mends and tricks stay out (the safe side). With a companion three buyers spend side by side (aura + cash, aura only, none) and each wave takes the best, because the greedy buyer can come out slightly lower with more cash (seen: 0.989x at one wave for Coinbeak); so the companion never lowers the hint. Without a pet argument `tdPlan` is exactly as before.
  - Checked with the new `dev/sim/tdpet.js` (75 sweeps: maps 0-4, three loadouts, Sunwyrm Lv 3/10, Coinbeak 5, Ember Pup 10, Rune Owl 5, matches played with the companion's passive and trick): mean reach error -2.40 → -2.03 waves, over-predict share 0.06 → 0.07, so `REC_TDC` stays as fitted in v6.0.
  - The lobby's Companion line says what the hint counts (`tdPetHintNote`: "counts its help to your units and its wave cash; its boss damage, mends and tricks are extra", or "leaves it out" for a mend-only pet).
- **Pet Watch**: a tap on the 2D companion by the base (also on the 3D map, where the 2D canvas takes taps) shows a note with its trick timer ("Sun Breath in 4.3 s", or "... once monsters are on the map") and its tally this match (tricks, base HP mended, extra cash, HP warded), or its passive before anything happened; a ring flashes on it and it hops. Taps on units still select them; an armed slot still places. The match panel says "Tap it by your base for its trick timer."
- **Fix:** the ward's blocked leaks are now counted (`T.pet.soaked`, it stayed 0 in v6.9).
- Patch notes v7.2, the button opens Defense (`PATCH_GO=['Take your pet to Defense','defense']`). Code WATCH72 gives 100 gems and 150 Defense tokens.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_petwatch.js` (about 45 checks: version and code; the hint without a pet unchanged; Ember Pup scales fielded damage by exactly 1.015; a mend-only pet changes nothing; Coinbeak adds through cash; Sunwyrm never lowers and at most +25%; `tdPlanPet`; four seeded placement-AI matches with a companion against the hint; the lobby wording; the tap (waiting, seconds, ring, tally, units still selectable, armed placing); ward soaks; 3D map; no companion; save unchanged and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (69 runs); the full run passed (70 test runs).
- Live: website and Claude link seq 59 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,067 KB.

## v7.1 · 22 Dec 2026 · Bounty Board
- **Bestiary lore and bounties** (roadmap item). Every one of the 52 Bestiary monsters has a line of lore (`BX_LORE`, shown in italics under its name) and a one-time bounty (`bxBounty`, by role: monsters and helpers 10 gems + 250 gold per stage number, bosses 25 gems + 1,000 gold per stage number (the Hollow King 40 gems), World Bosses 30 gems + 5,000 gold, dungeon guardians 25 gems + 3,000 gold; 855 gems and 136,500 gold over the whole Bestiary).
  - A bounty is ready once the monster has been defeated (`S.bx[id]>0`) or the save's progress proves it (`bxBeatProof`: a later stage reached, an Ascension, the Hollow King beaten, a Defense win on the stage's map, a dungeon cleared; a World Boss counts once fought). Old saves can claim what they have already beaten straight away.
  - The Bestiary shows "N bounties ready" with **Claim all**, a gold dot on ready tiles, and a bounty box with **Claim** / "Claimed" / "Defeat one to claim" in the info panel. The Stages window's Bestiary button shows a gold count badge. A first real defeat toasts "Bounty ready" (batched; not for monsters the progress already proved).
  - New achievement **Bounty Hunter** (`bx3`, claim 30 bounties: 200 gems, 2 Stat Dice), appended to `ACH`.
- Patch notes v7.1, the button opens the Bestiary (`PATCH_GO=['Open the Bestiary','battle','bestiary']`). Code BOUNTY71 gives 100 gems and 2 Stat Dice.
- **Save:** new field `bxb`, an append-only list of claimed `BX` ids (`bxbDefaults()` + `fixBxb()` in `fix()`: strings matching the id pattern, unique, unknown ids kept, at most 400). The previous release keeps it through `merge` (checked both ways).
- **Tests:** new `dev/tests/new_bounties.js` (about 50 checks: version and code; lore for every entry; bounty totals and limits; `bx3` appended; a fresh save has none ready; progress proof (Stage 4, Ascension, the King, World Boss, dungeons); a real defeat readies one with a toast, none for proven ones; claim once only; the window (ready line, dots, lore, Claim, Claim all, "Defeat one to claim"); the Stages badge; save repair and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways with no double claims; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (68 runs); the full run passed (69 test runs).
- Live: website and Claude link seq 58 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,064 KB.

## v7.0 · 22 Dec 2026 · Return Fire
- **Monster shots** (roadmap item "Monster shots in 3D", done for 2D as well, since most players battle in 2D). The monsters the Bestiary calls casters (`BX_CASTER`: ghost, eye, sprite, king) now shoot at the hero they hit: ghosts a weaving wisp, Star Eaters a beam, sprites a spark, the Hollow King a dark hex (`B3_ESHOT`, battle3d.js). Bosses whose move hits the whole team send a volley, one shot at every hero (`B3_VOLLEY`: Nova orbs, Inferno fireballs, Hollow Nova hexes, Chain Lightning and Freeze bolts); Earthshatter stays a stomp. Colours from the monster's element (storm/freeze/inferno have their own). Display only: damage and timing are unchanged.
  - **3D battle:** real 3D shots through the `proj3d.js` pool and caps (`b3dEShot`, `b3dVolley`); two new shot kinds, `hex` (a dark heart in a coloured halo with a trail) and `wisp` (a soft wisp that weaves, the new `wob` option). A caster model leaves out its own short orb while real shots fly (`shotBy` on the `makeMonster3D` result). Throttled per monster like the heroes' shots; a hero the boss just shot is skipped in its volley. `b3Stats()` adds `es` and `vol`.
  - **2D:** `eShot`/`eVolley`/`eShot2D` (ui1.js) fly a 2D shot (`.vx.pj.e.hex|wisp|beam|spark|orb`) when 3D is off, paused, or over the 3D cap (same rule as the heroes' shots). Arena ghosts keep the claw mark in 2D, as before. Off with battle effects off.
- Patch notes v7.0, the button turns on a 3D battle (`PATCH_GO=['See them in a 3D battle','battle','b3d']`). Code FIRE70 gives 100 gems and 2 Stat Dice.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_returnfire.js` (about 45 checks: version and code; every Bestiary caster has a shot and every whole-team boss move in `bossMech` a volley (Earthshatter excepted); 2D shots in a real Void Gate fight, casters only, throttled, volleys one per hero, effects off; 3D shots in a real fight with no 2D ones; each caster's 3D kind; volleys per move and the skip; hex and wisp draw on the canvas; over the cap and paused fall back to 2D; frame time; save unchanged and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds). `new_sharpshots.js` now checks that a *melee* monster fires nothing (casters shoot since v7.0) and accepts wisps/hexes among the landing shots.
- Full runs: the baseline passed (67 runs). The first full run failed two checks unrelated to the shots: `new_gauntlet` "a save closed in the middle of a run" (a campaign battle behind the window dropped a Summon Ticket; the check now allows tickets to go up, like dice since v6.6) and `new_trickcharge` "the patch notes button goes to its tab" (it assumed any third `PATCH_GO` value opens a window; `b3d`, `newban` and `traits` open none). The second full run passed (68 test runs).
- Live: website and Claude link seq 57 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,053 KB.

## v6.9 · 22 Dec 2026 · Guard Duty
- **A Defense pet** (roadmap item). The companion now helps in Tower Defense. `tdNew(mi,units,{pet:{k,lv}})` puts it in the match as `T.pet` (`tdStartMatch` passes `petActive()`); without `opt.pet` it is null and every match, simulation and seeded test plays exactly as before. Session only, nothing saved.
  - **Passive** (half the battle bonus, `TD_PET_HALF`): damage, crit chance, crit damage, attack speed and boss damage join every hero unit's aura in `tdBuffs`; gold and gems (half) and item drop add that % to each wave-clear bonus (Coinbeak +9%); HP pets (fort or regen) mend the base 2 HP after every 4th wave held when it is hurt (`TD_PET_MEND`). Every pet helps somehow.
  - **Trick** (the same `PET_TRICK` table as battle, `tdPetTick`/`tdPetDo`): first 8 s into a wave's fighting, then every cd s, only while monsters are on the map. Blast hits every monster on the map for v% of the units' average hit; stun holds the monster nearest the base (bosses 40%); haste and crit for every unit for d s (read in `tdStats`); heal repairs the base ceil(v/2) HP at most once a wave; shield puts up a ward that soaks round(v) HP of leaks (refreshed, never stacked; a soaked leak still counts as a leak for star missions). Heal, ward and mend are off in Sudden Death. No `Math.random`.
  - The Defense hint (`tdPlan`) leaves the companion out on purpose (it stays on the safe side); the lobby line says so.
- **Display:** a Companion line in the Defense lobby (picture, bonus and trick in Defense words; "Hatch a Pet Egg" when you have none), a companion block in the match panel, the companion drawn by the crystal base on the 2D map (`tdPetDraw`, the same spot as the 3D one, `td3PetSpot`) with a charge ring and a "Ward N" ring on the base, trick labels and rings (`tdPetFx`), "+2 HP" mends, "Ward blocked N HP", the pet's share in the "Wave cleared" line, and the 3D companion cheers each trick.
- **Polish:** the hatch window clips any spill of the burst animation (`.pethatch{overflow-x:clip}`): this run's baseline failed `new_pets` "the hatch result fits (overflow 4px)" once under load (every pet's result fits when probed one by one; passes alone).
- Text: the Pets window footer, the den card and the code comments no longer say pets do nothing in Defense.
- Patch notes v6.9, the button opens Defense (`PATCH_GO=['Take your pet to Defense','defense']`). Code GUARD69 gives 100 gems and 150 Defense tokens.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_guardduty.js` (about 50 checks: version and code; the passive for all 18 pets; every trick effect on a match object; the timer; a seeded placement-AI check on Mossy Hollow: no companion plays exactly as before, `TD_EASE` unchanged, and over 72 seeded matches Ember Pup plays like +1.5% damage, Sunwyrm and Coinbeak hold better but less than +15% damage would; the hint unchanged; lobby, match panel, the pet drawn on the 2D map, the trick on 2D and the 3D cheer; no companion; save unchanged and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds). A single seed's need-to-win was too noisy (the final boss flips either way), so the check scores many.
- Full runs: the baseline failed only `new_pets` "the hatch result fits" (4 px, under load; fixed above); the full run passed (67 test runs).
- Live: website and Claude link seq 56 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,047 KB.
- Ideas for later: count the companion in the Defense hint; tap the 2D companion on the map for its trick timer.

## v6.8 · 21 Dec 2026 · Little Tricks
- **Tricks for Rare pets** (roadmap item). Every Rare pet now does a smaller trick in battle as the companion, every 24 s (first at 8 s, as before; one effect each, a different kind each, at most about 60% of the strongest Epic trick of the same kind at every level). Values at level 1 (+ per level), appended to `PET_TRICK`:
  - Sparkfinch, Spark Flutter: +8% attack speed for 3 s (+0.8).
  - Frostkit, Frost Nip: stuns the front monster 0.6 s (+0.03; bosses 40%).
  - Pebbleshell, Pebble Guard: shields the team for 4% HP (+0.4).
  - Coinbeak, Coin Toss: hits every monster for 30% of the team's average damage (+3).
  - Bramblehog, Bramble Mend: heals the team 3% HP (+0.3).
  - Epic and Legendary tricks are unchanged. The charge ring, the 3D glow, the trick label, the 3D cheer, the Pets window cards (locked ones by name), the den visit card and the tooltips all pick them up with no other code. The Pets window footer says Rare, Epic and Legendary companions do a trick.
- **Polish:** toasts are a flex row, so a bold word in a sentence ("New title unlocked: **Beastfriend**. Equip it...") split into three columns on phones. `toastBody()` (ui1.js) now puts the text after any leading icons in one `<span>`.
- **Fix (3D battle):** `b3Layout` hides a figure whose scale comes out not finite (a model with no width or height yet) instead of giving it a NaN scale; this made `new_trickcharge.js` read "widest NaNpx" once in this run's baseline. That test now only measures figures on show and counts any with no size.
- Patch notes v6.8, the button opens Pets (`PATCH_GO=['See the Rare tricks','battle','pets']`). Code LITTLE68 gives 100 gems and a Pet Egg.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_littletricks.js` (about 40 checks: version and code; every Rare pet has a trick, 24 s, one kind each, smaller than Epic at every level, grows, Epic/Legendary unchanged, no randomness; each effect on a battle object; the timer 8 s then 24 s; the charge maths; a real 2D battle with the ring and three Rare tricks; the 3D glow and cheer; the Pets window, footer and den visit; toasts; save unchanged and reload; patch notes; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds). `new_pettricks.js` now expects Rare tricks; `new_trickcharge.js` accepts a patch-notes button that opens a window.
- Full runs: the baseline failed `new_pettricks` (I edited that test while the baseline was running, so it checked the old build against the new rule: lesson, never edit `dev/tests` while the suite runs), `new_trickcharge` (the NaN shadow, fixed above) and `new_winter` (the festival shop checks; passed alone three times, load-related); the full run passed (66 test runs).
- Live: website and Claude link seq 55 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,036 KB.
- Ideas for later: a Defense pet (next up); a "next trick in N s" line in the companion tooltip; Common pets could get a tiny passive flourish instead of a trick.

## v6.7 · 21 Dec 2026 · Trick Charge
- **Trick charge ring** (roadmap item). An Epic or Legendary companion wears a small ring at the top corner of its picture on the battlefield (20 px, 15 px on phones) that fills in the trick's colour toward its next trick: the first 8 s, then the pet's cooldown; it pauses between waves like the timer. In the last 2 s it glows (`.ptchg.soon`, no animation with reduced motion). Common and Rare companions have no ring. The ring stays visible over the 3D field.
- **3D:** the companion stands in a glow ring at its feet (`b3.pet.glow`, one `RingGeometry` mesh in the trick colour, counted in `b3.meshes`) that brightens as the trick charges and pulses in the last 2 s.
- Code: `petCharge(B)` (pettrick.js) reads `B.ptT`/`B.ptN` and returns `{p,left,c,n}` or null; it never writes the timer, so tricks fire exactly as before. `petRingHTML(k)` is added to the companion in `petField()`; `petRingTick()` runs from `frameBody` on the Battle tab and writes the SVG only when the fill moves a 1/48 step. `b3Stats().pet.glow` for tests.
- **Fix (3D battle):** every figure's ground shadow (`b3Shadow`, heroes, monsters, cards and the pet) was sized in pixels inside a group already scaled by `F.s`, so each one was thousands of pixels wide and they spread a dark wash over the whole 3D field (since v4.6/v6.1). They are now sized in model units and sit under their figures; the 3D field is visibly brighter.
- Patch notes v6.7, the button goes to the Battle tab (`PATCH_GO=['Watch the charge ring','battle']`). Code CHARGE67 gives 100 gems and 2 Stat Dice.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_trickcharge.js` (about 45 checks: version and code; the charge maths, never touching the timer, null for Common pets or no companion; the 2D ring fills, glows near the trick, drains after it, in the trick colour, no rewrites while paused, gone for a Common pet; the 3D glow brightens; every 3D shadow under its figure and the glow about the pet's size; save unchanged and reload; patch notes; iPhone 13 fit with screenshot; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds). Deflaked `new_battle3d.js` "the next wave gets its own enemy figures": it now waits up to 4 s instead of sampling once at 600 ms (failed once in a related-tests run here, passed alone twice).
- Full runs: the baseline passed (64 runs); the full run passed (65 test runs).
- Live: website and Claude link seq 54 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,035 KB.
- Ideas for later: tricks for Rare pets; a Defense trick; a "next trick in N s" line in the companion tooltip.

## v6.6 · 21 Dec 2026 · Den Visits
- **Any pet in the den** (roadmap item). In the Pets window every owned pet's picture is now a View button (a small "View" pill on hover, always shown on touch screens): tapping it shows that pet turning in 3D in the den without making it the companion. The den card says "Visiting · <rarity>" (dashed border, the pet's rarity colour) with its bonus and trick at its level, "Visiting the den. <companion> is still your companion.", and the buttons Cheer, Show 2D, **Make companion** and **Back to <companion>**. The visited card is outlined. Tapping the companion's own card also goes back. The den scrolls into view on phones.
- **Smooth swaps:** the den keeps its renderer and only swaps the model (`v3.setPet`) and hops it in, so tapping through the whole collection never opens a new WebGL context (`new_denvisits.js` counts them). In 2D (setting off, no WebGL, CDN blocked) the picture swaps and hops.
- With no companion but pets owned, tapping a pet opens the den for it with Make companion.
- Code (new functions in `petden.js`): `petView(k)`, `petDenPet`, `petInfoHTML`, `petCurHTML`, `petCurWire`; `petDenWire(A,start)` wires the buttons each time and the den click once. `petViewK` (pets.js) is session only: training or buying keeps the visit (`openPets(1)`), opening the window from anywhere else shows the companion.
- **Fix (all 3D views):** `hasWebGL()` opened a new WebGL context on every call (every 3D view, every Pets window, now every visit) and never freed it; browsers keep about 16 and drop the oldest, which could be the live 3D view on a long session. It now probes once per page and frees the probe (`WEBGL_lose_context`).
- Patch notes v6.6, the button opens Pets (`PATCH_GO=['Visit the Pet Den','battle','pets']`). Code VISIT66 gives 100 gems and a Pet Egg.
- **Save:** no changes.
- **Tests:** new `dev/tests/new_denvisits.js` (about 45 checks: version and code; View buttons on owned cards only; a visit in 3D on the same renderer with no new WebGL context, draws, hops, the info, card marks, the companion and save unchanged; Cheer; every owned pet; frame time; Back and the companion's card; training keeps the visit, re-opening does not; Make companion from a visit and saved; Show 2D and back with a visitor; patch notes; iPhone 13 fit, buttons, scroll into view, screenshots; CDN blocked; no companion; the previous release both ways; Claude-link and CrazyGames builds). Deflaked two load-sensitive checks: `new_pettricks.js` "the label goes away again" now waits up to 5 s (or a newer trick) instead of a fixed 1.7 s after a screenshot (it failed in this run's baseline, passes alone); `new_devmode.js` waits 20 s instead of 8 s for the reload (failed once in the first full run, passes alone); `new_gauntlet.js`'s old-save checks allow more dice than the save had (the campaign battle running in the background can drop a die before the check on a slow machine; it failed once in the second full run).
- Live: website and Claude link seq 53 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,031 KB.
- Full runs: the baseline failed only the pettricks label timing (fixed above); the first full run failed only the devmode reload wait and the second only the gauntlet dice count (both fixed above); the third full run passed.
- Ideas for later: a charge ring on the companion for the next trick; tricks for Rare pets; a Defense trick.

## v6.5 · 20 Dec 2026 · Pet Tricks
- **Pet abilities** (roadmap item). Every Epic and Legendary pet, as the companion, does a small trick in battle: the first 8 s into a battle, then every 20 s (Epic) or 18 s (Legendary) of fighting; the countdown pauses between waves and carries over. Works in every mode that runs `step()` (campaign, World Boss, Trial Tower, Dungeons, Rift, Arena, Gauntlet); not Tower Defense.
- **Tricks** (new `dev/src/pettrick.js`, after pets.js in the build; `PET_TRICK` keyed by pet key, append-only), values at level 1 (+ per level):
  - Shade Lynx, Shadow Pounce: +12% crit chance for 4 s (+1.2) and a hit on every monster for 60% of the team's average damage (+6).
  - Gem Sprite, Prism Glow: heals the team 5% HP (+0.5).
  - Rune Owl, Rune Flash: stuns the front monster 1 s (+0.05; bosses 40%) and hits every monster for 50% (+5).
  - Ripple Otter, Splash Dash: +15% attack speed for 4 s (+1.5; a stronger hero haste is kept).
  - Bastion Beetle, Shell Up: shields the team for 8% HP (+0.7; the 80% shield cap).
  - Sunwyrm Hatchling, Sun Breath: hits every monster for 100% (+10).
  - Aurora Fox, Aurora Dance: +15% attack speed and +8% crit chance for 4 s.
  - Moonwhale Calf, Moon Song: heals 6% HP and shields 6% HP.
  - Storm Ray, Thunder Dive: stuns the front monster 1.2 s and +10% crit chance for 4 s.
- **Engine:** `step()` calls `petTrick(B,dt)` and `hit()` adds `petCrit(B)` to the crit chance, both behind `typeof` guards so the node simulations (`dev/sim/`) run unchanged. Tricks use no randomness, so seeded tests see the same random numbers. Blast damage is never a crit. The battle keeps `B.ptT`, `B.ptCr`, `B.ptN`; nothing is saved.
- **Display:** a `pet` battle event; the 2D companion leaps with a coloured ring and a label with the trick's name (below the pet on phones); heroes get the aura effect, monsters a burst or bolt; in the 3D battle the companion model cheers (`b3.pet.tricks` counts). The Pets window shows each Epic/Legendary pet's trick at its level (locked ones by name), the companion card and the field tooltip too.
- Patch notes v6.5, the button opens Pets (`PATCH_GO=['See the pet tricks','battle','pets']`). Code TRICK65 gives 100 gems and a Pet Egg.
- **Save:** no changes (checked both ways with the previous release).
- Tests: new `dev/tests/new_pettricks.js` (about 50 checks: version and code; the table and its caps at level 10; no randomness; each effect on a real battle object, boss stun, the crit flash through `hit()`; the timer (8 s, 20 s/18 s, paused between waves, carried over, none with a Common pet or no companion); a real 2D battle shows the trick by itself, the label goes away, a new companion's trick; the 3D companion cheers; the Pets window lines; the save unchanged and reload; patch notes and button; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (62 runs); the first full run passed (63 test runs).
- Live: website and Claude link seq 52 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,027 KB.
- Ideas for later: a charge ring on the companion showing when the next trick comes; tricks for Rare pets; a Defense trick.

## v6.4 · 20 Dec 2026 · Wild Friends
- **New pets batch** (roadmap item). Five pets appended to `PETS` (keys `hog`, `otter`, `beetle`, `whale`, `ray`; the first 13 unchanged), each a new species with 2D art in `petSVG` and a 3D builder in `makePet3D` (`PET3D_SP` lists them):
  - Bramblehog (Rare, nature): +0.3% HP regen a second (+0.05 a level). The first Rare with regen.
  - Ripple Otter (Epic, water): +4% attack speed and +0.2% regen (+0.6 / +0.04 a level). Holds a shell.
  - Bastion Beetle (Epic, fire): +7% HP and +6% damage to bosses (+1 / +1 a level). Horned ladybird-style shell that wiggles.
  - Moonwhale Calf (Legendary, water): +8% HP and +0.4% regen (+1.2 / +0.06 a level). Floats, with a crescent moon over its head.
  - Storm Ray (Legendary, storm): +4% crit chance and +0.15x crit damage (+0.5 / +0.025 a level). A manta that glides with a spark on its tail, tilted forward in 3D so its face shows.
  - Every mix is new for its rarity; at level 10 no bonus is more than twice the best older pet of that kind. Hatch odds per rarity are unchanged (the rarity is rolled first), so only the pick within a rarity spreads wider.
- **Grand Menagerie** achievement appended (`pt4`, collect 15 kinds: 400 gems and a Pet Egg).
- Patch notes v6.4, the button opens Pets (`PATCH_GO=['Meet the new pets','battle','pets']`). Code WILD64 gives 100 gems and a Pet Egg.
- **Save:** no new fields. Pet keys are stored in saves; the previous release keeps keys it doesn't know (`fixPet`), checked both ways in `new_wildfriends.js`.
- **Fix (3D battle):** the companion restarted its cheer on every cleared wave, so with a strong team it was cheering all the time and never hopped along with the heroes' attacks. A cheer now never restarts one in progress and rests 2.6 s (`b3PetPose`, battle3d.js); found because `new_sidebyside.js`'s hop check failed in this run (it also fails now and then on v6.3).
- **Tests:** new `dev/tests/new_wildfriends.js`. `new_pets.js`, `new_petden.js` no longer hard-code 13 pets (they check the first 13 keys stay in place); `new_bestiary.js` finds bx1/bx2 by id instead of "the last two". `new_td3d.js`: the "monster that cannot be built" check waits for monsters to be on the road (up to 8 s) instead of a fixed 2.5 s; it failed once in this run's baseline on timing alone and passed when rerun. `new_gauntlet.js`: the Boss Rush Round 2 check now holds the run in the page the moment wave 11 starts (it failed once when the strong test team raced on to Round 4 before the check).

## v6.3 · 20 Dec 2026 · Pet Den
- **Pet Den in 3D** (roadmap item). Display only: no bonus, odds or reward changes.
- **The den** (new `dev/src/petden.js`, after `pet3d.js` in the build): the companion card at the top of the Pets window shows the companion turning as its 3D model (`makePet3D`), 104 px (82 px on phones) on a soft disc in the rarity colour. Tap it to hop, Cheer to cheer, drag or the arrow keys to turn it; it turns slowly by itself when left alone. Show 2D / Show in 3D switches (remembered). Making another pet the companion or training rebuilds the den; one renderer (`buildPetDen`, the shared `v3` slot), stopped when the window closes or another 3D view opens. The 2D picture sits under the canvas (hidden with `:has(canvas)`), so a failure never leaves a hole; in 2D a tap makes the picture hop.
- **Hatching in 3D:** a Rare, Epic or Legendary egg reveals the pet in 3D after the egg wobble: it grows in while spinning three turns, lands, then cheers (three.js starts loading while the egg wobbles). Common eggs, reduced motion, no WebGL, the CDN blocked or the setting off: the 2D picture as before. "Hatch another" and "Pets" from the result replace the renderer cleanly (`stop3D` at the start of `openPets`, `petHatch` and `petHatchAll`).
- **Setting:** `S.set.p3d` ("3D pets" in Settings, default on, `fix()` keeps it a boolean, an old save gets it on). It covers the den and the hatch reveal.
- Patch notes v6.3, the button opens Pets (`PATCH_GO=['Visit your pets','battle','pets']`). Code DEN63 gives 100 gems and a Pet Egg.
- **Save:** one new setting only. Checked: a v6.2 pet save opens with pets, levels, companion, hatch count, pity and the Bestiary record kept, and the setting survives a trip through the previous release.
- Tests: `dev/tests/new_petden.js` (about 60 checks: version, code and setting with `fix()` repair; the den draws the companion (readPixels), hop on tap, Cheer, back to idle, drag, frame time; switching companion and training with one renderer; all 13 pets build in the den; Show 2D (remembered) and back; closing stops rendering; the Settings switch; Legendary and Rare eggs hatch in 3D (spin in, then cheer), "Hatch another", a Common egg and the setting off stay 2D; reload; patch notes and button; iPhone 13 fit with screenshots of the den and a hatch; CDN blocked for the den and the hatch; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (60 runs); the first full run passed (61 test runs).
- Live: website and Claude link seq 50 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,033 KB.
- Ideas for later: show any owned pet in the den by tapping its card; a pet "pose" button for share cards; the New pets batch (next on the roadmap).

## v6.2 · 19 Dec 2026 · Know Your Foes
- **3D Bestiary** (roadmap item). A new window, opened with the Bestiary button in the Stages window (and the patch-notes button), lists every monster in the game, grouped by where it lives, with the selected one turning as its real 3D model (`makeMonster3D`, the one the 3D battle uses). No battle or reward changes.
- **Entries** (new `dev/src/bestiary.js`, loaded before ui1.js because `fix()` uses `fixBx`): `BX` is built from the game's own tables: per stage its three monsters and its boss (Stage 10's is the Final Boss), the Repair Drone (Overseer Mk. IX), the four World Bosses and the Spiderling, and the six Daily Dungeon guardians: 52 entries. Ids (`s1e0`, `s1b`, `m1`, `wb0`, `dg0`, ...) are stored in saves: never rename or reuse one.
- **Met:** a monster counts as met when `S.bx` has it, or when the save's progress proves it (`bxProof`): stages reached on any Ascension (bosses once passed), any Ascension (every stage monster), the Hollow King killed, the World Boss week fought (`S.wb.week`), a dungeon cleared (`S.dg.best`), a Defense map played. So old saves fill in at once (a Stage 6 save met 24 at once in the test).
- **Recording:** `bxSee(e)` from `mkEnemy` (core.js) and `tdSpawn` (td.js) marks a monster met; `bxKill(e)` from the battle and Defense kill points counts defeats. `bxId` strips Shiny/Elite/Rift/Rift Lord and ignores Arena ghosts and anything not listed; both guard `typeof` so the node simulations are untouched. A monster met for the first time that progress did not already prove (World Bosses, dungeon guardians, helpers) gets one toast, batched.
- **Window:** "Monsters met: N of 52", groups per stage plus World Boss and Daily Dungeons with counts, tiles with the 2D art and the defeat count; unmet ones are dark silhouettes and can't be opened. The selected one: name, role, element, how it fights, its trick (boss mechanic or World Boss tip), where it appears (stage, Defense map, dungeon, Trial Tower/Gauntlet/Rift) and defeats; Normal/Elite/Shiny looks for regular monsters, Attack, Show 2D art. One renderer per window (`buildBx3D`, `v3.setMon` swaps the model), stops with `stop3D` on close, 2D art without WebGL or with the CDN blocked.
- 2 achievements appended: Monster Watcher (meet 20, 150 gems + 1 Stat Die) and Monster Scholar (meet 40, 300 gems + 2 Stat Dice); `achVal('bxMet')`.
- Patch notes v6.2, the button opens the Bestiary (`PATCH_GO=['Open the Bestiary','battle','bestiary']`). Code FOES62 gives 100 gems and 2 Stat Dice.
- **Save:** one new field `bx` (`bxDefaults()` = `{}`, `fixBx()` in `fix()`: keeps any well-formed id, unknown ones too, drops bad values, caps at 400 keys). Checked: a v6.1 save opens with everything kept, and a save with `bx` survives a trip through the previous release.
- Tests: `dev/tests/new_bestiary.js` (about 60 checks: version and code; the table (52 unique save-safe ids, every stage monster/boss, World Boss and guardian, a 3D builder for every kind); `bxId`; a fresh save meets Stage 1; every progress proof; a real battle records meetings and defeats, Elites count, the toast, Defense spawns and kills; the window from Stages: counts, silhouettes, the model draws (readPixels), picking swaps the model in the same renderer, trick and where, Elite/Shiny, Attack, locked tiles, drag, 2D and back, close stops rendering; all 52 build in 3D; achievements; `fixBx` repair; reload; patch notes and button; iPhone 13 fit with screenshots; CDN blocked; the previous release both ways; Claude-link and CrazyGames builds).
- Full runs: the baseline passed (59 runs); the first full run passed (60 test runs).
- Live: website and Claude link seq 49 (capabilities `db`, `user`, `downloads` carried over). Page size about 1,007 KB.
- Ideas for later: a Bestiary "lore" line per monster; first-defeat bounties; the Pet Den in 3D (next on the roadmap).

## v6.1 · 19 Dec 2026 · Side by Side
- **Pets on the 3D field** (roadmap item). Display only: no battle, reward or save changes.
- **3D pets** (new `dev/src/pet3d.js`, after `monster3d.js` in the build): `makePet3D(T3,p)` builds every pet as a small cel-shaded model in the hero/monster style (toon ramp, ink outlines on the main shapes), one builder per species `sp`: pup (floppy ears, curled tail, the Ember Pup's flame tuft), bun (long ears, pom tail, flower), moth (four flapping wings with eye spots, antennae, a soft glow, floats), newt (wide head, pink gills, long tail), bird (wings, crest, beak; Coinbeak's spinning coin, Sparkfinch's spark), cat (ears, tail; the Shade Lynx's ear tufts and stripes, Frostkit's snowflake), turtle (domed shell with plates, sprout), sprite (spinning crystal body and crown, see-through wings, glow, floats), owl (face discs, tufts, glowing rune), dragon (wings, horns, spade tail), fox (big tail with a white tip, muzzle). Coloured by each pet's `c`/`c2`; Epic pets get orbiting sparkles, Legendary ones a golden aura and stars. 19 to 36 meshes each; an unknown species gets a plain critter. Idle breathing, blinking, ear/tail wags, wing flaps; poses `hop` and `cheer`. Tails curl to the side that shows when the pet turns toward the enemies.
- **3D battle** (battle3d.js, `b3PetSync`/`b3PetPose`): the companion stands exactly where the 2D pet is (placed from the `#petf` picture in the layout step), the 2D picture is hidden with class `p3` (its level label and the tap to open Pets stay); it turns toward the enemies, hops along now and then when a hero attacks (40% per attack, at most once every 1.2 s) and cheers when a wave is cleared (not after a defeat). A new companion replaces the model; no companion, no model; meshes are counted on `b3.meshes`. 3D off or three.js blocked: the 2D pet as before.
- **3D Defense map** (td3d.js, `td3PetSpot`/`td3PetSync`/`td3PetTick`): the companion stands by the crystal base on a spot clear of the road, the portal and placed units (tried in rings 54-108 px around the base, front side first), scenery on that spot steps aside, and it moves if a unit is placed there. It turns to watch the nearest monster, hops when the base is hit and cheers each wave cleared. Pets still give no bonus in Defense (the patch notes say so).
- Patch notes v6.1, the button turns 3D battles on and opens the Battle tab (`PATCH_GO=['Watch a battle in 3D','battle','b3d']`). Code PALS61 gives 100 gems and a Pet Egg.
- **Save:** no changes at all (checked against the previous release with a v6.0 pet save: pets, levels, companion, eggs and hatch count kept).
- Tests: `dev/tests/new_sidebyside.js` (about 55 checks: version and code; every species has a builder; all 13 pets build with finite geometry, 12-80 meshes, a sensible size, hop and cheer back to idle; an unknown species; a gallery screenshot; in a real 3D battle the companion stands on the 2D pet's spot (0 px off), the 2D picture hidden and the label kept, it draws on the canvas (readPixels), the tap opens Pets, it hops with attacks and cheers a cleared wave, a switch of companion and no companion with exact mesh counts, nothing renders behind a window, 3D off brings the 2D pet back; on the 3D Defense map it stands by the base clear of the road with scenery stepping aside, moves when a unit is placed on its spot, turns to watch, hops when the base is hit, cheers a cleared wave, finds a spot on all 5 maps, no companion no model; the save unchanged and reload; patch notes and button; iPhone 13 battle and Defense fit with screenshots; CDN blocked; a v6.0 pet save on the previous release; Claude-link and CrazyGames builds).
- Test fix: `new_dungeon.js` clicks Leave inside the page (the stage bar re-renders often, so under load Playwright never saw a stable button; it failed the second full run, passed alone).
- Full runs: the baseline passed (58 runs); the first full run failed only the new test's hop check (the stage's victory window paused the battle; the test now closes it); the second only `new_dungeon`'s Leave click (fixed above); the third passed (59 test runs)
- Live: website and Claude link seq 48 (capabilities `db`, `user`, `downloads` carried over). Page size about 984 KB.
- Ideas for later: the companion in 3D in the Pets window and a 3D hatch reveal; pets reacting to their own element's synergy; a new pets batch with new species.

## v6.0 · 19 Dec 2026 · Ready to Defend
- **Recommended power for Defense** (roadmap item, the last of the recommended-power set). Display only: no match, reward or save changes.
- **Why its own measure:** in Tower Defense a hero's cost, placement limit and number of upgrades come from its rarity, and the match's cash decides what you can field, so `power()` fits badly (a Primordial can't even be placed with the starting cash). The new measure is the damage per second a loadout fields by a wave.
- **Model** (`recpower.js`, after td.js in the build):
  - `tdBuyer(units)` spends cash as it comes in the way the simulated player does: whenever it can afford one, the best damage per cash among placing another copy and upgrading the lowest copy (it never saves up, which is why mixed loadouts with one expensive hero now predict right; a lump-sum version over-rated them 2-5x). `tdUnitDps` is `tdDps`'s per-unit number (upgrades, crits, splash x1.6) without auras. `tdFieldDps(units, cash)` spends one budget at once.
  - `tdWaveCash` is what a wave pays (each kill in order, then the wave bonus; no Goldie, no early-start bonus); `tdCashTo` sums it.
  - `tdWaveHP(map, w, diff, mods)` is the wave's total enemy HP (difficulty, Thick Skin, Boss Rush, `TD_EASE`, shields x1.6, splitters' minis, armored /0.8; Ironclad /0.75, Swift x1.25, Regeneration x1.2).
  - Need of wave w = `REC_TDC[map][w]` x `REC_TDD[diff]` x `tdWaveHP`. `tdPlan(units, map, diff, mods)` walks the waves: per wave the loadout's damage, the need, the ratio, and `reach` = the last wave before the first one it falls short of. Waves whose need is tiny (`REC_TDC` < 0.002, waves 1-5 on every map) are warm-ups that always count as held: the simulated player got through them with almost nothing, since a few leaks cost little base HP.
- **Simulation** (new `dev/sim/td.js`, `tdfit.js`, `tdcheck.js`; see `dev/sim/README.md`): the v5.6 placement AI (no Goldie) played whole matches for 30 loadouts (grades B, level 1: every rarity Common to Mythic, two picks each, mixed loadouts like 7-6-3-2-1 and 9-5-3-2-1, and ten role-skewed ones with one rare hero per role) on every map and difficulty, damage swept in 1.15x steps: 350 sweeps, about 7 minutes. Per wave c = k x tdPlan damage / wave HP; `REC_TDC` is the median per map and wave. Difficulty factors came out 1.00 / 0.95 / 1.01, so `REC_TDD` is 1,1,1; role factors (`REC_TDR`) only cut the spread from 0.41 to 0.40 (log), so they stay 1. Check: the predicted reach is within 1 wave (median), 2 (75%), 6-8 (90%) of the simulated matches, and over-predicts in only about 21% of cases.
- **Where it shows:** the Defense lobby, under Bosses: "Your loadout should hold all 15 waves" / "should hold to about wave N of 20" / Void Gate "should last about N waves", with Ready/Close/Tough, the hardest (or first failing) wave's damage-a-second need against what the loadout fields by then, and a tip; plus warnings when flying or hidden enemies come on that map and difficulty and nobody in the loadout can deal with them, or when every hero costs more than the starting cash. In a match, between waves, the side panel says "Wave N needs about X damage a second" against what the units on the field deal now (`tdDps`), and updates by itself as you place and upgrade (`tdRecTick`); warm-up waves say so.
- Patch notes v6.0, the button opens Defense (`PATCH_GO=['Open Defense','defense']`). Code READY60 gives 100 gems and 150 Tokens.
- **Save:** no changes at all (checked against the previous release, with a v5.9 save that has Defense progress).
- Tests: `dev/tests/new_readydefend.js` (about 45 checks: version and code; tables complete; cash grows, Tight Budget halves it, more cash fields more damage, Secret/Primordial can't open with $600; Heroic/Mythic, Thick Skin and Swift ask more; boss waves; the plan's reach is consistent and Mythic never reaches further; six seeded matches played by the placement AI in the browser on four maps end within 3 waves of the hint (the six landed on 0-2); the lobby line on every map and difficulty without undefined/NaN, Void Gate, harder settings never look easier, the flying/hidden and starting-cash warnings, no loadout; the in-match warm-up note, wave 8 with no units (Tough), its live update to Ready after placing, hidden during a wave, back after it, the final wave; the save unchanged and reload; patch notes and button; iPhone 13 fit with screenshots; a v5.9 save; the previous release; Claude-link and CrazyGames builds).
- Test fix: `new_sharpshots.js` runs its v5.9 patch-notes checks only while v5.9 is current (the first full run failed only those three).
- Full runs: the baseline passed (57 runs); the first full run failed only the three v5.9-specific checks; the second passed (58 test runs).
- Live: website and Claude link seq 47 (capabilities `db`, `user`, `downloads` carried over). Page size about 985 KB.
- Ideas for later: count Goldie in the plan (cash per wave from the Banker); a "where to place" hint showing the road a spot covers; the same hint for the Daily Challenge card.

## v5.9 · 18 Dec 2026 · Sharp Shots
- **3D projectiles** (roadmap item) in the optional 3D battle view and on the 3D Defense map, in the new `dev/src/proj3d.js` (loaded after `monster3d.js`, before `battle3d.js`). Display only: no fight, reward or save changes.
  - Kinds: `arrow` (rangers: shaft, metal head, two element-coloured fletchings, flies nose first in a small arc), `orb` (mages: bright heart, element-coloured halo, fading trail), `spark` (supports: spinning star and core), `bolt` (strikers and vanguards on the Defense map; Chain casts in battle), `meteor` (Meteor casts in battle: a burning rock falling from above), and `imp`, a small flash where a shot lands.
  - Pooled and capped: shared geometry, one material per pooled piece so it can take any colour, at most `P3_MAX` (24) in flight in the battle and `TD3_MAXP` (32) on the map, at most `P3_KEEP` (10) spare per kind. A shot over the cap falls back to the usual 2D effect. `p3Clear`/`p3Dispose` free everything when the view is switched off or the map changes.
  - Battle (`b3dShot`, `b3dCast`, `b3dEShot` in battle3d.js): `shot()` in ui1.js asks for a 3D shot first and skips the 2D flying shot only when it flies (the 2D impacts stay); same 2D timing (real time). Chain throws a bolt at every enemy and Meteor drops a rock on each (the 2D bursts still show). Arena ghosts that are rangers, mages or supports shoot at your heroes in 3D (throttled per ghost). Nothing fires while paused (a window open) or with battle effects off.
  - Defense (`td3Shot` in td3d.js): every hero's shot flies from its chest to the monster's middle; `td3Ev` returns true for a 3D shot and `tdDrain` then skips the 2D shot line (splash rings stay). Match time, so shots freeze when the match is paused.
- Patch notes v5.9, the button turns 3D battles on and opens the Battle tab (`PATCH_GO=['Watch a battle in 3D','battle','b3d']`, new `b3d` case in `patchNotes`). Code SHOTS59 gives 100 gems and 2 Stat Dice.
- **Save:** no changes at all (checked against the previous release).
- Tests: `dev/tests/new_sharpshots.js` (about 50 checks: version, button and code; role mapping and caps; 2D shots unchanged with 3D off; arrows/orbs/sparks in a real 3D battle with the 2D flying shot skipped and impacts kept; a shot draws on the canvas (synchronous readPixels diff); Chain and Meteor; a monster fires nothing; an 80-shot flood holds the cap and falls back to 2D; the pool stays bounded; paused and effects off fire nothing; switching off frees everything; the 3D Defense map fires arrows and orbs in a real wave and one shot from every unit (sparks and bolts too), skips the 2D line, keeps its cap and freezes when paused; 2D lines back with the map off; save unchanged and reload; patch notes button; iPhone 13 battle and Defense fit with screenshots; CDN blocked; the previous release; Claude-link and CrazyGames builds).
- Test fixes (load-dependent, seen in the first full run): `new_season_boost.js` accepts Season XP at or above the save's (play adds a little before the check reads it); `new_quickhands.js` accepts levels and tomes at or above the ones before the reload (the battle keeps running), settings still exact.
- Full runs: the baseline passed (56 runs); the first full run failed only those two load-dependent checks and a counting slip in the new test; the second passed (57 test runs).
- Live: website and Claude link seq 46 (capabilities `db`, `user`, `downloads` carried over). Page size about 951 KB.
- Ideas for later: a 3D trail for crits; ghost monsters' own ranged attacks (spitters, casters) in 3D; a camera tilt/zoom option for the 3D map.

## v5.8 · 18 Dec 2026 · Measure Up
- **Recommended power for the Gauntlet and the Rift** (roadmap item; Defense left for later, it needs its own measure). Display only: no fight, reward or save changes.
- **Simulation** (new `dev/sim/`, see its README): the game's own `newGauntlet`/`gtSpawn`/`gtHeal`/`step` and `newRiftBattle` in plain node (`vm` context, stub `document`, seeded). 16 teams (rarities 0, 1, 3, 5, 7, 8, 9, 10, two picks each; grades B, level 1), damage and HP scaled by k.
  - Gauntlet: whole runs from wave 1 (health carries over), k in 1.15x steps, median of 3 seeds. Need normalised as `power / (g(rarity) x sqrt(eHP x eDMG))` (the v5.5 `REC_G`/`REC_GB`): Endless 1.36 (waves 1-10), 1.6 (11-20), 1.5 (21-50), 1.33 (51-75), 1.2 (76-125), 1.1 (126-150); boss waves the same as normal ones once `REC_GB` is used; the wave 50/100/150 final bosses (9x HP) about 1.6x on top. Boss Rush about 1.1 per boss, the Hollow King (every 10th) 2.4 / 2.1 / 1.8 / 1.55 by round.
  - Rift: per tier, the k at which a fresh team without relics beats the Rift Lord 2 of 3 (bisection). About 1.0 to 1.9 for tiers 1-14, then the Lord's timed tricks (summons, Sun Shield) pile up in long fights (tier 15 2.4, 16 3.4, 19 7.4, 24 1.4e5). Tiers 25+ (enemy level 3,700+) no team wins. The Rift's old tier suggestion (`riftRec`, kept) sits 1-2 tiers below the new "Ready" tier, which fits: it covers the whole run.
- **Model** (`recpower.js`): `REC_GTE` (by 25 waves), `REC_GTEF` (finals), `REC_GTB`/`REC_GTBF`, `REC_RIFT` (24 tiers). `recGtNeed(m, w)` is the highest need up to wave w (clearing w means clearing every wave before it); `recGt` adds `REC_MARGIN` and rounds; `gtReach(m, team)` is the last wave whose need the team meets; `recRift(t)` never drops from one tier to the next (tier 2 simulated a little easier than tier 1) and is Infinity past the table. Checked against all the runs: Endless reach within 2 waves (median; 4 for 90%), Boss Rush within 1 boss; the hint is at or above the need in about 70% of cases (median 1.25x).
- **Where it shows:** each Gauntlet card says "Your team: about wave N" / "about N bosses" and what the next milestone (or a new best) needs, with Ready/Close/Tough; the Gauntlet battle bar shows "Boss next" on wave 4 of each 5, "Boss" on boss waves and on every Boss Rush boss; the Rift window shows the Rift Lord's number for the chosen tier (updates with the tier; "beyond any team for now" past the table) with a note that relics and Springs help and the rooms wear the team down; the Rift Lord fight shows it on the battle bar. `recChip`/`recLine` take an optional label/heading; `recFmt` writes huge numbers as 2.5e18.
- **Fix:** the Rift Lord fight was titled "room 9 of 8 (boss)"; now "Rift Lord · the top of the rift".
- **Save:** no changes at all. The previous release keeps everything (checked).
- Patch notes v5.8, the button opens the Gauntlet (`PATCH_GO=['Open the Gauntlet','battle','gauntlet']`). Code MEASURE58 gives 100 gems and 1 Rift Key.
- Tests: `dev/tests/new_measureup.js` (about 50 checks: version and code, tables complete and the v5.5 tables unchanged, the need never drops, final bosses ask for more, rarer teams lower, reach consistent with the need, a stronger team reaches further, Rift monotonic and Infinity past the table, number format, seeded in-browser runs (Endless prediction within 6 waves at 1x/3x/12x/60x, Boss Rush within 2 bosses, the Rift Lord at tiers 3/7/11 won at the number and lost at 40%), both Gauntlet cards, past every milestone, weak team, no team, the battle-bar chips on waves 1/4/5/6 and in Boss Rush, the Rift window and tier change, tier 25, the Rift Lord chip and title, an ordinary Rift fight, the save unchanged, reload, patch notes and button, iPhone 13 fit with screenshots, a v5.7 save with Gauntlet and Rift progress, the previous release, Claude-link and CrazyGames builds).
- Test fixes: `new_tideember.js` no longer expects exactly 6 more heroes than the previous release (now the previous release is v5.7 itself) and runs its v5.7 patch-notes checks only while v5.7 is current; `new_pets.js` waits for the companion on the field instead of a fixed 300 ms (it failed the baseline run under load, passed alone twice).
- Full runs: the baseline failed `new_tideember` (version-specific) and `new_pets` (load flake); the first full run failed only the v5.7 patch-notes checks in `new_tideember`, the second only `new_arena`'s exact gem count (the campaign resumes after the fight and can drop gems first; now 8 to 15); the third passed (56 test runs).
- Live: website and Claude link seq 45 (capabilities `db`, `user`, `downloads` carried over). Page size about 939 KB.
- Ideas for later: a recommended-power measure for Defense (cost and placement limits by rarity); a whole-run Rift estimate (path, relics, Springs); the Gauntlet reach in the end-of-run window.

## v5.7 · 18 Dec 2026 · Tide & Ember
- **New heroes batch** (roadmap item). Six summonable heroes appended to `CH` (ids 96-101, no `ev`/`td`, so they are in the normal pools). Each fills a role its rarity was missing; the batch leans on fire and water, the thinnest elements at the top:
  - Divine: Coralind, Reef Paladin (water vanguard: Reefwall shield 45%, ironSkin, thorns; the first Divine vanguard) and Pyrrha, Cinder Oracle (fire mage: Ashfall meteor, dmgAura, critAura; the first Divine mage).
  - Celestial: Maelis, Tide of Mercy (water support: Mercy Tide heal 70%, dmgAura, regen, haste; the first Celestial support).
  - Transcendent: Solenne, Sunfall Archer (fire ranger: Sunfall barrage, crit, crit damage, bossSlayer; the first Transcendent ranger).
  - Secret: Abyssor, the Deep Bulwark (water vanguard: Crushing Depths quake, ironSkin, fortify, thorns, dmgAura; the first Secret vanguard).
  - Primordial: Ashara, the First Hearth (fire support: Rekindle revive 100%, dmgAura, haste, regen, phoenix; the first Primordial support).
  - Power (same grades, level 1) sits among the rarity peers: Coralind 979 and Pyrrha 861 (Divine 810-1116), Maelis 1472 (Celestial 1509-1958), Solenne 3455 (Transcendent 2594-3583), Abyssor 5888 (Secret 4711-4837; a Vanguard's HP lifts it, like Gaian among the Primordials), Ashara 9089 (Primordial 9350-12155).
- **New art value: `trident`** (weapon). 2D in `art.js` (shaft, crossbar, three prongs; pose, sway and glint like the spear) and 3D in `hero3d.js` (shaft, gold crossbar, three cones, a gem; about 8 meshes more than a spear). Coralind and Abyssor carry it. Models stay at 110-156 meshes.
- **New Heroes banner:** `NEW_BATCHES` (data.js, append only) keeps every batch; `NEW_BATCH` is the last one, so the banner, its tab, the collection row and the Index NEW tags now show Tide & Ember (Divine to Primordial, 50% of those pulls; odds and pity unchanged).
  - `achVal('newSeen')` still counts the Wildwood & Storm heroes (nw1/nw2 keep their progress); `newSeen<n>` counts batch n. Appended nw3 Making Waves (1 Tide & Ember hero, 200 gems) and nw4 Tide & Ember (4 of the 6, 800 gems + 2 tickets; 4 because the Secret and Primordial are so rare).
  - For the next batch: append `{n, ids}` to `NEW_BATCHES` and add achievements with key `newSeen3`.
- **Save:** no new fields. A save that owns a new hero opened by an older page loses that hero there (older `fix()` drops unknown hero indexes; same as every batch before); the new page keeps everything (checked with v5.6 saves).
- Patch notes v5.7, the button opens the New Heroes banner (`PATCH_GO=['See the new heroes','summon','newban']`). Code TIDE57 gives 100 gems and 1 Summon Ticket.
- Tests: `dev/tests/new_tideember.js` (about 30 checks: version and code, the hero list only grew against the previous release, the six heroes' data and pools, power among peers, every new ability cast, 10 real waves plus a long fight, Ashara's revive, 2D art for all four art variants without undefined/NaN, the 2D trident, 3D models under budget, the 3D trident, the 3D viewer drawing, achievements per batch, the banner and hero details, patch notes and button, iPhone 13 fit with screenshots, v5.6 saves, the previous release, Claude-link and CrazyGames builds). `new_newbanner.js` now follows whichever batch is latest instead of hard-coding the v4.0 batch.
- Test fixes (load-dependent flakes seen in full runs, all passed alone): `new_monsters3d.js`'s `lineup` starts the next wave first if the wave cleared between the wait and the swap (the phone "four monsters" check); `new_season.js` accepts more dice/tickets/eggs than the save had (battle loot keeps dropping while the page loads); `new_season_boost.js` waits for the previous release to load the save and prints details if that check ever fails again. The baseline run's only failure was `new_newbanner.js`, edited while it ran.
- Live: website and Claude link seq 44 (capabilities `db`, `user`, `downloads` carried over). Page size about 933 KB.
- Ideas for later: a Tide & Ember 3D showcase on the banner; let older pages keep unknown heroes aside instead of dropping them (needs a `fix()` change tested with old saves).


## v5.6 · 17 Dec 2026 · Hold the Line
- **Balance pass, part 3: Tower Defense waves** (roadmap item). A headless simulation in plain node (`errors.js data.js core.js gear.js td.js` in a `vm` context with a stub `document`, `Math.random` seeded) played every map and difficulty with a simple placement AI: every 0.5 s it buys the best value among placing a hero at the free spot whose range covers the most road (precomputed on a 15 px grid per range) and upgrading a placed hero (DPS gained per cash), plus up to 2 Goldies in the first 40% of waves. Teams: one hero per role (striker, ranger, mage, vanguard, support) of rarity 0, 1, 3, 5 and 7, grades B, level 1; their damage scaled by a multiplier swept in 1.1x steps, median of 3 seeds, giving the multiplier needed to clear each wave.
  - Waves grow smoothly (mostly 1.0 to 1.3x the wave before; waves 1 to 5 are free with the starting cash). Wave 10/20 bosses need 1.45 to 1.8x. Endless wave 10 jumps when hidden and armored enemies arrive (design, not HP; left alone). Rarity 7 loadouts can't place anything with the $600 start (one unit costs $1,550), so their early numbers are left out.
  - **The wall:** every map's final boss (24 → 52x HP, ends the match if it leaks, stuns units within 170 px for 2.5 s every 7 s and calls 3 guards): 2.1 to 3.2x the wave before on Mossy Hollow, 1.6 to 4.6x on Frost Reach, 2.85 to 4.6x on Sunken Crypt, 3.1 to 4.2x on Throne of the Hollow (rarity 1 to 5 teams, all difficulties). Lowering its HP alone helped little (25% HP still left 2x on the Throne), because the stuns and guards stack up.
- **Fix:** `TD_EASE` in td.js (index = map, easier only; `tdEase`, `tdStunS`, `tdGuards`): final boss HP 45% / 40% / 35% / 30% on maps 1 to 4, its stun 1.5 s instead of 2.5 s, and 2 guards instead of 3; the wave 10/20 bosses at 85% HP on maps 2 to 4 and 80% on Void Gate. Normal enemies, boss damage to the base, rewards and Void Gate's waves are unchanged. After: the final wave needs 1.5 to 1.8x the wave before on most maps and teams (up to 2.1x for rarity 1 teams on Frost Reach and Sunken Crypt).
- **Know what's coming:** a Bosses line in the Defense lobby for the chosen map (its boss waves, Boss Rush included, and what the final boss does), and a "Boss next" / "Final boss next" warning in the next-wave panel. Display only.
- **Save:** no changes at all. The previous release keeps everything (checked).
- Patch notes v5.6, the button opens Defense (`PATCH_GO=['Play Defense','defense']`). Code HOLD56 gives 100 gems and 150 Defense tokens.
- Tests: `dev/tests/new_holdline.js` (about 40 checks: version and code, the ease table (one entry per map, never above 1), boss/final boss/normal HP on every map and difficulty, Boss Rush, the final boss stun and guards, a seeded in-browser simulation with a placement AI (Mossy Hollow's final wave from 2.5x to 1.25x the wave before, waves 1 to 14 identical), the lobby line (normal, Boss Rush, endless), the next-wave warning, the save unchanged, reload, patch notes and button, iPhone 13 fit with screenshots, a v5.4 save with Defense progress, the previous release, Claude-link and CrazyGames builds).
- Live: website and Claude link seq 43 (capabilities `db`, `user`, `downloads` carried over). Page size about 928 KB.
- Ideas for later: a recommended-power line for Defense (power() fits Defense badly because placement cost and limits depend on rarity), the Gauntlet and the Rift.

## v5.5 · 17 Dec 2026 · Fair Climb
- **Balance pass, part 2** (roadmap item "Balance pass, part 2"), the Trial Tower half and the recommended-power hint. Tower Defense waves are split off as part 3 (they need a placement AI to simulate).
- **Trial Tower simulation.** The v5.3 method run headless in node (the game's own `newTrial`/`step` loaded with `vm`, seeded, binary search for the team multiplier that wins 2 of 3, fights capped at 2,000 s) on all 150 floors for 4-hero teams of rarity 0, 1, 3, 5, 7 and 8. Normal floors grow smoothly (floors ending in 5 are the 4-enemy floors, a little harder on purpose). Boss floors mostly need 0.9 to 1.6x the floor before, but five were walls (power needed vs. floor before, rarity 1 / 3 / 5 / 7 teams):
  - Floor 40 (The Tidewalker, summons): 2.2 / 2.05 / 1.43 / 1.02
  - Floor 80 (Overseer Mk. IX, drones): 2.41 / 2.33 / 1.5 / 1.39
  - Floor 100 (The Hollow King): 2.62 / 2.43 / 1.97 / 2.27
  - Floor 140 (The Tidewalker again): about 4.1 / 4.8 (rarity 1 / 3). Fights there last long (enemy HP grows 6.8% a level, damage 5.7%), so the timed summons and the Elite escort pile up.
  - Floor 150 (Sunscar Titan, sun shield worth 15% HP every 10 s): about 4.8 / 6.0 (rarity 1 / 3).
- **Fix:** `TRIAL_EASE` in core.js (row 0 = floors 10-100, row 1 = floors 110-150, index = stage - 1; `trialEase(f)`): boss HP `hp` and `min` for the Elite escort and anything the boss summons (via `minM`, like v5.3). Floor 40: 50% / 45%; 80: 45% / 60%; 100: 35% / 35%; 140: 30% / 30%; 150: 25% / 100%. Easier only; boss damage, normal floors and every other mode unchanged. After: 40 at 1.57 / 1.55 / 1.08 / 0.72, 80 at 1.62 / 1.49 / 1.04 / 0.93, 100 at 1.79 / 1.80 / 1.48 / 1.21, 140 at 1.63 / 1.69 / 1.11 / 0.79, 150 at 1.28 / 1.50 / 0.95 / 0.88.
- **Recommended power** (new `dev/src/recpower.js`, loaded before ui1.js). Needed team power ≈ C(fight) × g(team rarity) × sqrt(enemy HP × enemy damage), fitted to the simulations: `REC_CAMP` (campaign bosses by stage, after `BOSS_EASE`), `REC_TN` and `REC_TDRIFT` (Trial normal floors by stage, drifting down 27% per 100 floors), `REC_TB` (the 15 Trial boss floors), and `REC_G`/`REC_GB` by rarity (normal/boss; `power()` counts stats but not skills, so a Mythic team wins with about a third of the power a Common team needs; past Mythic extrapolated). g is weighted by each hero's power, so the hint fits the actual team. `REC_MARGIN` 1.2 puts it above the 2-of-3 line: the hint is at or above the simulated need in 87% of 1,080 cases (median 1.18x). States: Ready (green, at or above), Close (gold, within 25%), Tough (red).
  - Shown on the battle bar at waves 9 ("Boss next") and 10 ("Boss"), on every open stage of the Stages map, in the defeat toast at a campaign boss when the team is under the number, in the Trial Tower window (a line with the advice) and on its battle bar. Display only: nothing changes a fight or the save.
- **Save:** no changes at all. The previous release keeps everything (checked).
- Patch notes v5.5, the button opens the Trial Tower (`PATCH_GO=['Open the Trial Tower','battle','trial']`, new `'trial'` case). Code CLIMB55 gives 100 gems and 2 Stat Dice.
- Tests: `dev/tests/new_fairclimb.js` (about 55 checks: version and code, the ease table (two rows, never above 1, only floors 40/80/100/140/150, campaign table unchanged), boss/escort/summon HP on each eased floor, other floors unchanged, a seeded simulation (floor 140 from 5.4x to 1.9x floor 139, floor 139 identical), the hint's maths and tables, seeded fights at the recommended power win and at 40% lose for 3 bosses and 3 floors, the chip at waves 5/9/10 and its colours, the defeat line, the map, the Trial window and battle bar, no team, the save unchanged, reload, patch notes and button, iPhone 13 fit with screenshots, a v5.3 save, the previous release, Claude-link and CrazyGames builds).
- Note: the baseline run failed `new_monsters3d` and `new_quickhands` because the balance simulations ran at the same time (both pass alone). Run simulations only after the suite finishes.
- Test fix: `new_monsters3d.js` failed the second full run on "monsters play their attack": under load the team had already cleared the wave (heroes in victory) before the enemies were made unkillable, so no monster was left to attack. It now starts the next wave first when the wave is over; passed alone twice and in the full run.
- Live: website and Claude link seq 42 (capabilities `db`, `user`, `downloads` carried over). Page size about 925 KB.
- Ideas for later: Tower Defense waves (part 3), a "recommended power" line in the Gauntlet and Rift, showing the hint in the boss intro.

## v5.4 · 17 Dec 2026 · Defense in 3D
- **3D Tower Defense map** (roadmap item "3D Tower Defense map", 3D phase 4). New `dev/src/td3d.js` (loaded last, after `battle3d.js`). Off by default; the "3D" button on the match bar or Settings > "3D Tower Defense map" (`S.set.td3d`).
  - The map is a low-poly diorama built in code per map (`TD3_THEME`): a flat-shaded ground sheet, a raised road with kerbs, round joints and paving stones, a spinning spawn portal, a floating crystal base on a pedestal (flashes red on a leak), and up to 28 pieces of seeded scenery kept off the road (trees, bushes, mushrooms; snowy pines and ice; tombs, pillars and teal crystals; obsidian spikes, purple crystals and braziers; floating void crystals and orbs). Scenery hides where a unit stands.
  - Placed heroes stand on pedestals (rarity rim) as their 3D models (`makeHero3D`), turn toward their target and play their attack on `shot`/`cast` events; Goldie is a 3D treasure chest (golden glow for Golden). Enemies are the v5.2 3D monsters (`makeMonster3D`): they walk the road, turn at corners, fly higher when flying, flash on hits, and fall when beaten. Monster models are pooled by look (up to 30 spare).
  - Exact alignment: an orthographic camera tilted down 50° (`TD3_A`) with the ground stretched by 1/sin in depth, so every ground point lands on the same pixel as the 2D map (checked to 0 px). The 2D canvas stays on top, transparent, and still draws range circles, health bars, boss names, status marks, upgrade dots, damage numbers, effects and the base HP bar; taps and placement are unchanged. A selected unit gets a yellow ring.
  - Light by design: at most 18 hero and 28 monster models at once (extras are drawn in 2D), at most 2 new models per frame, pixel ratio 1.5, half rate when slow and back to 2D when far too slow. No WebGL or CDN blocked: stays 2D with one toast. A model that throws is recorded with `logErr` and that enemy is drawn in 2D.
- **Save:** only the setting `S.set.td3d` (default false, `fix()` keeps only `true`). No unit or index-table changes. The previous release keeps it (checked).
- Patch notes v5.4, the button opens Defense with the 3D map on (`PATCH_GO=['Play Defense in 3D','defense','td3d']`). Code TOWER54 gives 100 gems and 150 Defense tokens.
- Tests: `dev/tests/new_td3d.js` (about 50 checks: version and code, lazy three.js and off by default, a theme per map, 2D unchanged while off, the 3D button, canvas order and taps passing through, the transparent 2D layer, ground-to-pixel alignment, tap to place and select, Goldie's chest, scenery stepping aside, a wave (monsters walk, turn, flash, fall; heroes attack), a 46-enemy crowd within the cap, selling, all 5 maps render, a monster that cannot be built, switching off, the Settings switch, the save, reload, the patch button, iPhone 13 fit and button with screenshots, CDN blocked, three kinds of old or junk saves, the previous release, Claude-link and CrazyGames builds).
- Test fixes (load-dependent flakes seen in full runs, all passed alone): `new_smoother.js` checked v5.3's patch notes (now only while v5.3 is current); `new_monsters3d.js` flash check now picks a monster that is laid out; `new_dungeon.js` keeps the guardian alive until the defeat check and waits up to 25 s; `new_gauntlet.js` lets a late patch-notes window open first and allows Season XP earned while the page is open (`ss>=900`).
- Live: website and Claude link seq 41 (capabilities `db`, `user`, `downloads` carried over). Page size about 920 KB.
- Ideas for later: projectiles in 3D, a camera tilt or zoom option, pets on the 3D map.

## v5.3 · 16 Dec 2026 · Smoother Path
- **Balance pass** (roadmap item "Balance pass"). A headless simulation drove the game's own `newBattle`/`step` for every stage at waves 9 and 10, Ascensions 0 to 2, with 4-hero teams of rarity 1, 2, 3, 4, 5 and 7: binary search for the team multiplier (damage and HP) that wins 2 of 3 fights, normalised by the enemy level. Waves 1 to 9 grow smoothly across all stages and Ascensions (no walls between stages or Ascensions). Bosses mostly need 1.0 to 1.3x the wave 9 team, but three stood out:
  - The Tidewalker (stage 4, minion summons): 1.7 to 1.9x for rarity 1 to 3 teams.
  - Overseer Mk. IX (stage 8, `plated` mod plus drones: 0.6x damage taken and healing): 1.9 to 2.5x.
  - The Hollow King (stage 10, final boss, guards at 66% and 33%): 2.2 to 2.5x.
- **Fix:** `BOSS_EASE` in core.js (index = stage - 1, campaign bosses only, easier only): Tidewalker HP 70% and minions 70%, Overseer HP 62% and drones 70%, Hollow King HP 80% and guards 50%. Boss damage unchanged. The boss gets `minM` (minion HP factor) which the summon, drones and king mechanics multiply in; other modes never set it, so the World Boss, Trial Tower, Gauntlet Boss Rush, Rift and Dungeons are unchanged. After: Tidewalker about 1.3 to 1.6x, Overseer 1.4 to 1.8x (and under 1.0x for rarity 5+ teams), Hollow King about 2.0 to 2.2x (the King's nova and enrage dominate; Rally helps there). `new_balance_storage.js` (enemy curves unchanged up to level 100) still holds.
- **Rally** (ui1.js): each defeat in a row on the same campaign wave in Advance (progress) mode gives +8% damage and HP for the next try (`RALLY_STEP`), up to +40% (`RALLY_MAX`). `B.rally` is applied in `hit()` (core.js) and in max HP through `refreshAlly` (`setRally`). A green "Rally +N%" chip on the battle bar, a line in the defeat toast. Ends when the wave is cleared or on a stage change; never in Loop mode or special fights.
- **Save:** only the record `S.st.rallyWins` (missing means 0). No unit or index-table changes. The previous release keeps it (checked).
- Patch notes v5.3, the button goes back to the battle (`PATCH_GO=['Back to battle','battle']`). Code PATH53 gives 100 gems and 5 XP Tomes.
- Tests: `dev/tests/new_smoother.js` (about 40 checks: version and code, the ease table never above 1, eased boss and minion HP, other bosses, normal waves and the Trial Tower untouched, a seeded before/after simulation of the eased bosses and an unchanged one, Rally through the real defeat/retry/clear flow (chip, full-health retry, +8% HP and damage, the +40% cap, ends on a win, the stage advances, none in Loop mode or the Gauntlet), the save gaining only the record, reload, patch notes and button, iPhone 13 fit with screenshots, a v5.2 save at the stage 8 boss, the previous release, Claude-link and CrazyGames builds).
- Test fix: `new_monsters3d.js` failed the baseline run once ("monsters play their attack during the fight") because it watched for a fixed 5 s while the full suite loaded the machine; it passed alone twice. It now watches up to 15 s and stops as soon as an attack shows.
- Ideas for later: a "recommended power" hint before each boss, a gentler Hollow King nova for teams below the recommended power, checking Trial Tower floors and Tower Defense difficulty the same way.

## v5.2 · 16 Dec 2026 · Monsters in 3D
- **Real 3D monsters** in the 3D battle view (roadmap item "3D monsters"). New `dev/src/monster3d.js` (loaded after `hero3d.js`, before `battle3d.js`): `makeMonster3D(T3,e)` builds a cel-shaded low-poly model in code from the enemy's `kind`, `hue`, `boss`, `elite` and `shiny`, and returns the same shape as `makeHero3D` (`fig`, `ht`, `wd`, `update(t,dt,dead)`, `pose`, `stateName`, `flash`, `meshes`, `info`).
  - One builder per body type for all 19 kinds the 2D art draws (`MON3D_KINDS`): slime; beasts (wolf, hound with flames, ice hound); golem and mech (spinning gears); walkers (knight with sword and shield, skeleton, mummy, king with staff); flyers (bat, bird, imp, sprite); serpent; spider; mantis; ghost; eye (with tentacles and a blinking lid); treant. An unknown kind gets a simple blob.
  - Looks: Elite = red glow and horns, Shiny = gold with orbiting sparkles, boss = crown (the king already has one), Final and World bosses = violet aura and a ground ring.
  - Motion: idle per type (squash, breathing, floating, wing flaps, slithering, tentacles, tail wag), an attack per type (bite/pounce, slam, slash, dive, strike, or a cast ring and orb for ghost, eye, sprite and king), a hit flash (emissive), a victory hop. 12 to 52 meshes per monster.
- `battle3d.js`: enemies are now `kind:'mon'` figures (`b3Mon`), placed like heroes (fit to the 2D sprite box), cached in `b3.mons` by kind, hue, looks and position so a restarted stage reuses them, freed when they leave. If a model throws, `logErr` records it and that enemy falls back to the old painted card. Arena ghosts are still 3D heroes. `b3Stats()` adds `mons` and `monCached`.
- Settings text for the 3D battle view mentions monsters. 2D stays the default; nothing in the 2D battle changed.
- **Save:** no changes at all (the model only reads the battle).
- Patch notes v5.2, the button opens the battle in 3D (`PATCH_GO=['Watch in 3D','battle','b3d']`). Code MONSTER52 gives 100 gems and 2 Stat Dice.
- Tests: `dev/tests/new_monsters3d.js` (about 45 checks: version and code, three.js stays lazy, every 2D monster kind has a 3D body, all 19 kinds plus an unknown one in 5 looks build, animate, attack, flash and stay under 120 meshes, a gallery render, in battle every enemy is a 3D monster lined up with its sprite, attacks from the fight, hit flash, every kind on the field in line-ups, death, reuse and freeing, frame time, World Boss, Arena, the card fallback when a model fails, switching off, the save unchanged, the patch button, iPhone 13 fit, CDN blocked, a v5.1 save, the previous release, Claude-link and CrazyGames builds). `new_battle3d.js` now counts monsters with cards and ghosts.
- Test fix: `new_keepsafe.js` checked v5.1's patch-notes text; that check now runs only while v5.1 is current (the runbook rule).
- Live: website and Claude link seq 39 (capabilities `db`, `user`, `downloads` carried over).

## v5.1 · 16 Dec 2026 · Keep It Safe
- **Save picture on the Claude link** (roadmap item "Share card Save on the Claude link"). Plain download links do nothing on the Claude page, so the pull share card and the profile share card now save through the platform's `downloads` capability (`claude.use('downloads').save({filename, data})`; the viewer confirms). The capability was declared on the Claude link as `{db, user, downloads}` right before this publish (seq 37, same page as v5.0), so cloud save is kept; v5.1 is seq 38.
  - One helper for every platform in `platform.js`: `dlInit()` (asks once, early; `dlNS` is the namespace or null), `canSaveFile()`, `saveFile(name, data, mime)` (a download link on the website and CrazyGames, `downloads.save` on the Claude link) and `saveFileMsg()`.
  - On the Claude link the Save button appears as soon as the capability answers. Declined or busy keep the button with a note; an app that cannot save files (`host_unavailable`), a removed capability and other "unavailable" codes hide it and bring back the press-and-hold hint. With no capability or no runtime nothing changes from v5.0.
  - `shareSaveWire()` in `share.js` serves both share cards.
- **Save as a file** in the Move save window: saves the save code as `hollowgate-save-YYYY-MM-DD.txt` (pairs with the existing "Load from a file"). Works on all three platforms.
- **Last backup** line in the Move save window ("never", "today", "N days ago", with a nudge after 7 days). Copying the code or saving the file marks a backup.
- **Save:** only the records `S.st.saveFiles` and `S.st.backupAt` (ms), with defaults and cleaned in `fix()` (junk becomes 0). No unit or index-table changes. The previous release keeps them (checked).
- Patch notes v5.1 (the Claude-link-only line is left out with `ON_SITE`), the button opens Move save (`PATCH_GO=['Back up my save','battle','move']`). Code SAFE51 gives 100 gems and 1 Summon Ticket.
- Test fix: `new_pets.js` failed now and then because the first egg is random; when it hatched Sunwyrm, switching to Sunwyrm changed nothing. The test now switches to the fox first in that case (checked by forcing a Sunwyrm hatch).
- Tests: `dev/tests/new_keepsafe.js` (about 50 checks: version and code, website picture, profile picture and save file downloads, the file loading back through Load from a file, the backup line and reminder, Copy marking a backup, patch notes and button, the Claude link with a mocked downloads capability (saved, declined, busy, app cannot save, removed, missing, no runtime), phone and desktop fit with screenshots, three kinds of old or odd saves, the previous release, Claude-link and CrazyGames builds).

## v5.0 · 15 Dec 2026 · Quick Hands
- **Train team** (`dev/src/train.js`, roadmap item "Quality of life", the bulk-upgrade part; saved teams and hero search/sort already existed and were improved). A Train team button on the Heroes tab (and Train on the Battle tab's Team panel) opens a window that spends XP Tomes and Grand Tomes on the whole team in one tap:
  - `trPlan(units,{tm,gt,useG,cap})` simulates first, one tome at a time: the lowest level hero (then least XP) goes first, so the team evens out; a Grand Tome is used only when the hero still needs at least 6,000 XP to its cap (or no XP Tomes are left). Maxed heroes are skipped. The window shows each hero's "Lv 10 → 42" and the tomes it gets, and the Train button says the total levels.
  - `trApply` spends exactly what a fresh plan says (checked against the live tome counts), adds the XP with `addXp`, updates `bestLv`, the `levels` record and the battle allies (`syncAlly`). New record `S.st.trained` (tomes used).
  - Settings in the window: "Use Grand Tomes" (`S.set.trG`, default on) and a spend cap of all / 10 / 50 / 200 tomes (`S.set.trL`, default 0 = all). "Only this hero" on each row, and "Buy tomes" goes to the Shop.
- **Level up in one tap** on every hero's Level page: shows "Lv 8 → 44 (max) with ... tomes" and a "Level up +N" button using the same plan.
- **Smarter hero search:** the roster search matches name, hero name, role, element, rarity, trait and mutation (`heroMatch`). New sorts by awakening and by name (`HSORTS`); the chosen sort is remembered (`S.set.hs`, default power).
- **Battle tab Team panel:** Teams (saved teams) and Train buttons next to Manage.
- **Save:** only settings `S.set.trG`, `S.set.trL`, `S.set.hs` (defaults in `defaults()`, validated in `fix()`), and the record `S.st.trained`. No unit or index-table changes. The previous release keeps them (checked).
- Patch notes v5.0, the button opens Train team (`PATCH_GO=['Train my team','heroes','train']`). Code QUICK50 gives 100 gems and 10 XP Tomes.
- Tests: `dev/tests/new_quickhands.js` (about 30 checks: version and code, the plan (lowest first, nothing changed by planning, no tomes, the cap, Grand Tomes off and on, no wasted Grand Tome near max, maxed heroes, huge stacks), Train spending exactly the plan, the window, the cap and Grand Tome switches, Only this hero, no tomes, Buy tomes, the Level page button and maxed heroes, search by element/role/rarity/trait/name, the new sorts and remembered sort, the Battle tab buttons, patch notes button, reload, iPhone 13 fit of the Heroes tab, the window, the Level page and the Battle Team panel with screenshots, three kinds of old or odd saves, the previous release, Claude-link and CrazyGames builds). `new_profile.js` no longer hard-codes the v4.9 patch button.
- Ideas for later: bulk Stat Dice for the team, a "train to level N" target, gear bulk upgrade.

## v4.9 · 15 Dec 2026 · Make Your Name
- **Profile card and titles** (`dev/src/profile.js`, roadmap item "Profile card and titles"). A Profile strip now leads the Quests tab (showcase hero, name, equipped title, titles unlocked) with a Profile button that opens the window:
  - **Your card:** the showcase hero's animated art framed in its rarity colour, your name (Rename, inline, no prompt), the equipped title, and 10 numbers: team power, heroes found, achievements, furthest stage or Ascension, rarest pull, best Arena rank, Trial Tower floor, Gauntlet best wave, summons, time played.
  - **Showcase hero:** "Strongest hero (automatic)" by default, or pick from your 40 strongest. A hero that is sold falls back to automatic.
  - **Titles:** 27 titles in 4 tiers (`PT`, append-only by id), unlocked from numbers the game already keeps (summons, stages, Ascension, heroes found, bosses, enemies, Monarch traits, rarest pull, Trial Tower, Arena rank, both Gauntlet modes, the Rift, dungeons, pets, Defense waves, the Season Pass, friends, achievements, time played). Locked titles show their progress; tap an unlocked one to equip it. Cosmetic only.
  - **New-title toasts** once per title (`profCheck()`, run when the Quests badge refreshes and at start). Old saves mark the titles they already earned as seen quietly on first load, so nobody gets a flood of toasts.
  - **Share profile card:** a 1080x1350 picture (name, title, showcase hero, 6 numbers) with Share, Save picture (not on the Claude link) and Copy message, drawn with the share-card helpers. On CrazyGames the message uses the CrazyGames link.
- **Save:** new field `S.prof = {nm, t, hero, seen:[], ok}` (`profDefaults()` + `fixProf()` in `fix()`). Names keep only letters, digits, spaces and `- _ . '`, 16 at most. An equipped title that isn't earned shows as Newcomer but is kept. No unit or index-table changes. The previous release keeps `S.prof` untouched (checked).
- **Achievement** (appended): pf1 Making a Name (unlock 10 titles, 250 gems + 1 ticket). `achVal('titles')`.
- Patch notes v4.9, the button opens the profile (`PATCH_GO[2]='profile'`). Code NAME49 gives 100 gems and 2 Stat Dice.
- Tests: `dev/tests/new_profile.js` (about 45 checks: version and code, title data and the achievement's place, the Quests strip, the window on a new save, a title unlocking with one toast, locked titles, equipping, renaming with unsafe text and an empty name, the showcase hero and its fallback, the share card picture (size, not blank, message, Copy, Back), Making a Name, the patch notes button, reload, iPhone 13 fit of strip, window, rename row and share window with screenshots, four kinds of old or odd saves including no toast flood, the previous release opening a save with a profile, Claude-link and CrazyGames builds).
- Ideas for later: a profile frame or background unlocked by titles, friends' profile cards from a code, a title shown under your team in the Arena.

## v4.8 · 15 Dec 2026 · Season Boost (owner request)
- **Season Pass fix: Season XP from playing.** The owner reported that the pass gave players no levels. The code worked, but Season XP came only from *claimed* quests (at most 600 a day), so players who just played stayed at tier 0. Now `track()` also feeds `ssPlay()` for these stat keys (`SS_PLAY`): waves 4, bosses 15, summons 2 a hero, Defense waves 3, dungeon clears 30, Rift clears 30, World Boss runs 30, Arena wins 25, Gauntlet bosses 10. At most `SS_PLAY_CAP` = 300 a day; quests still add theirs on top (a full day is now about 900, so the 30 tiers take about 17 days). `ssAdd` and play XP share `ssGive`. The panel shows "Season XP from playing today x/300" and how XP is earned.
- **Instant mutation roll** on a hero's Stats page: pick a mutation (rarest first), "Roll until found" spends Mutagens until it appears. It also stops on Prismatic or Void (rarer and stronger); if Mutagens run out it keeps the rarest one rolled. The tip shows the average Mutagens needed. Remembered as `S.set.arM` (default Prismatic). Helpers `rollMut`, `mutScore`, `mutTarget` in core.js.
- **Undo for mutations:** a single Mutagen or an instant roll stores the old mutation in `u.pm` ('' for none); Undo puts it back.
- **Save:** new fields `S.ss.pd`/`S.ss.pdy` (play XP today, clamped 0..300 in `fixSeason`), `u.pm` (dropped in `fix()` unless '' or a known mutation), `S.set.arM`. No unit array changes. The previous release keeps them (checked).
- Patch notes v4.8, the button opens the Season Pass (`PATCH_GO[2]='season'`). Code MUTATE48 gives 100 gems and 1 Mutagen.
- Tests: `dev/tests/new_season_boost.js` (about 30 checks: play XP per source and none from others, the daily cap and reset, quests on top, a real battle filling the pass, the panel bar, mutation odds over 40,000 rolls, targets, single Mutagen and Undo, roll until found, already there, running out keeps the best, phone and desktop fit, three kinds of old or odd saves, the previous release, Claude-link and CrazyGames builds).

## v4.7 · 15 Dec 2026 · The Gauntlet
- **The Gauntlet** (`dev/src/gauntlet.js`, the new Gauntlet button on the Battle tab): endless-style runs with your current team, with best-run records. Roadmap item "Endless and Boss Rush mode".
  - **Endless Waves:** wave after wave with no rests. 3 enemies (4 on every 4th of 5), a stage boss plus an elite every 5th wave (a final-style boss every 50th), and the land, element and modifier change every 5 waves. Level `gtLE(w)=round(6+2.2w)` with the Trial Tower scaling (`eHP`/`eDMG` through `B.trialL`).
  - **Boss Rush:** the ten stage bosses one at a time, each with its mechanic, then again as Round 2, 3... Level `gtLB(n)=round(12+6.5n)`.
  - **Carry-over health:** living heroes heal 20% between waves (35% in Boss Rush); fallen heroes stand up at 30% after a boss (`gtHeal`).
  - **Start further in:** Endless can start at wave 1, or every 10th wave up to 60% of your best (11, 21, ...). Skipped waves pay nothing.
  - **Rewards paid as you go** (`gtWaveRw`), so nothing is lost if the page closes: gold every wave, 1 gem a wave and 4 on boss waves (5 a boss in Boss Rush), at most 80 Gauntlet gems a day (`GT_GEMCAP`). One-time milestone rewards for new bests (`GT_MS`, append-only): Endless waves 10 to 150 (10 steps), Boss Rush 3 to 30 bosses (6 steps), 50 to 200 gems each plus a few tickets, dice, orbs and shards.
  - **Records:** best per mode and the 5 best runs of each (wave or bosses, time, start wave, date and the team's heroes) in the window; Records panel on Quests shows both bests.
  - A run ends on defeat or Leave (results window: reached, cleared, time, best, rewards, milestones, Run again). If the campaign restarts (for example a team change) the run ends quietly and is kept. A run still going when the page closed is kept as a record on the next visit.
  - Guards: the other mode buttons (World Boss, Trial Tower, Dungeon, Rift, Arena, Stages) and team presets wait while a run is going; the Gauntlet waits while another special fight is going. The frame fail-safe never restarts a run.
- **Save:** new field `S.gt = {day, gm, best:{e,b}, ms:{e,b}, rec:{e:[],b:[]}, runs, cur, start}` (`gtDefaults()` + `fixGt()` in `fix()`). Records `S.st.gtE`, `S.st.gtB`, `S.st.gtRuns`, `S.st.gtBoss`, `S.st.gtSeen`. The previous release keeps `S.gt` untouched (checked).
- **Achievements** (appended): gt1 Unbroken (Endless wave 30, 300 gems + 1 ticket), gt2 Boss Rusher (all 10 bosses in one Boss Rush, 400 gems + 1 ticket).
- Patch notes v4.7, the button opens the Gauntlet (`PATCH_GO[2]='gauntlet'`). Code GAUNTLET47 gives 100 gems and 2 Stat Dice.
- Tests: `dev/tests/new_gauntlet.js` (about 50 checks: data and codes, the button and window, real Endless and Boss Rush runs, bosses and land changes, carry-over health, rewards and the gem cap, milestones, guards, Leave and results, defeat with nothing cleared, start waves, the campaign taking over, a reload mid-run, top-5 records, achievements, Records panel, patch notes, iPhone 13 fit with screenshots, five kinds of old or broken saves, the previous release opening a save with records, Claude-link and CrazyGames builds). `new_battle3d.js` no longer hard-codes the v4.6 patch.
- Ideas for later: a weekly Gauntlet modifier, a shared leaderboard (would need the shared data capability), 3D monsters in the Gauntlet once they exist.

## v4.6 · 14 Dec 2026 · Battle in 3D
- **Optional 3D battle view (3D phase 3)** (`dev/src/battle3d.js`). Off by default; the new **3D** button on the battlefield (next to Stages) or Settings > "3D battle view" switches it. Stored as `S.set.b3d` (default false in `defaults()`, `fix()` keeps only a real `true`).
  - Heroes fight as their real 3D models (`makeHero3D`), turned towards the enemy: attack poses from the battle's own attack and cast events, a knock-back and squash when hit, they fall over when knocked out and stand up when revived, and a Victory pose after every cleared wave (an attack cuts it short).
  - Enemies stand as 3D cut-out figures: their painted art on a card with a darker depth layer, a ground shadow, a sway and bob, a red flash and tilt on hits, a lunge when they attack, a wobble when stunned, and they topple backwards and fade when defeated. Arena ghosts are full 3D heroes facing your team.
  - One WebGL canvas sits behind the field's plates and bars (`.b3dc`, first child of `#field`, no pointer events). An orthographic camera in field pixels puts every figure exactly where its 2D sprite is (re-measured every 0.25 s and on resize), so names, health bars, damage numbers, effects, boss bars and the phone layout all work unchanged. The 2D sprites are only hidden (`visibility`).
  - Works in the campaign, World Boss, Trial Tower, Dungeons, the Rift and the Arena (every mode that uses `buildField`). Not Tower Defense (that is phase 4).
  - Performance: three.js loads only when switched on; pixel ratio 1.25 (1.6 on small phone fields); hero models are reused between battles and stages; monster art textures cached (60 at most). Rendering pauses on other tabs, in hidden pages and under any window or cutscene. If a render averages over 34 ms it drops to half rate, and if it stays far too slow it turns itself off with a message (`B3_SLOW`). About 450 meshes for a full field; about 11 to 16 ms per render on software rendering in the tests.
  - Fallbacks: no WebGL, a blocked CDN or an error in 3D all leave the battle in 2D with one message; the button shows it is off. Turning it off disposes the renderer and frees the canvas.
  - Hooks: `buildField` and `buildEnemies` call `b3dSync`/`b3dBuildEnemies`, `anim()` calls `b3dAnim`, `frameBody` calls `b3dFrame`. State uses `var` because `boot()` (ui2.js) runs before this file's top-level code.
- **Save:** only the new setting `S.set.b3d`. The previous release keeps it untouched (checked).
- Patch notes v4.6, the button opens the battle in 3D (`PATCH_GO[2]='b3d'`). Code BATTLE3D46 gives 100 gems and 1 Summon Ticket.
- **Test robustness:** `new_gear.js` no longer flakes. Two causes: the background battle could drop gear between two reads around the reload (now held with `B.phase='hold'`), and the auto-salvage check could keep its test drop when "keep drops that upgrade my team" happened to apply (now pinned off for that check).
- Tests: `dev/tests/new_battle3d.js` (about 50 checks: off by default and lazy three.js, the button and the Settings switch, canvas behind the plates and not blank, figures lined up with the 2D sprites, attack, hit, death, revive and victory, new waves, model reuse, mesh budget, frame time, pixel ratio, pausing on other tabs and under windows, Arena ghosts, the World Boss, switching off frees everything, the save unchanged, reload, patch notes button, the slow-device switch-off, CDN blocked, no WebGL, iPhone 13 fit, old and odd saves, a save with 3D on waiting for the patch notes, the previous release, Claude-link and CrazyGames builds).
- Ideas for later: real 3D monster models (a few procedural body types by `kind`), a camera that tilts for boss intros, 3D projectiles, pets in 3D on the field.

## v4.5 · 14 Dec 2026 · Season Pass
- **Free monthly Season Pass** (`dev/src/season.js`, a panel on the Quests tab after the Beginner's Path).
  - Each calendar month (local time) is a season with a theme from `SS_THEMES` (12, by month): Frostbound, Heartfire, Stormbreak, Bloomtide, Skyforge, Sunspire, Tidecaller, Emberfall, Harvest Moon, Hollow Night, Ironleaf, Starfall. The theme colours the panel.
  - **Season XP** (`SS_GAIN`, through `ssAdd(src)`): daily quest 100, daily bonus 150, daily login 50, dungeon quest 100, achievement 50, expedition 25. A full day of quests and the login is 600.
  - **30 tiers** at 500 XP each (15,000 for the whole pass, about 3 to 4 weeks of daily quests). `SS_RW` holds one free reward per tier; a full season is about 1,150 gems, 10 Summon Tickets, 4 Pet Eggs, orbs, dice, tomes, potions, 2 Grand Tomes, a Mutagen and 4 Awakening Shards. Every 5th tier is a bigger one.
  - **Bonus Chests** past tier 30: 50 gems for every 1,000 more XP, 5 a season at most.
  - Tap a ready tier to claim it, or Claim all. Ready tiers count on the Quests badge. A toast says when a new tier is reached.
  - **Season change:** on the first visit in a new month, every tier reached but not claimed (and any open Bonus Chest) is given automatically, a note on the panel lists it once, then the pass starts over. Nothing reached is ever lost.
  - 30 tiers show as a grid: 10 across on desktop, 5 on phones.
- **Save:** new field `S.ss = {id:'YYYY-MM', xp, cl:[claimed tiers], bx, fin, got}` (`ssDefaults()` + `fixSeason()` in `fix()`). Records: `S.st.ssXP` and `S.st.ssDone` (also on the Records panel). The previous release keeps `S.ss` untouched (checked).
- **Achievement** (appended): ss1 Season Finisher (reach tier 30 of a season, 400 gems + 1 ticket).
- Patch notes v4.5, the button opens the Quests tab at the pass (`PATCH_GO[2]='season'`). Code SEASON45 gives 100 gems and 2 Stat Dice.
- Tests: `dev/tests/new_season.js` (33 checks: data and codes, modest totals, earning XP through the real login, quest, bonus and achievement buttons, expedition and dungeon hooks, claiming one tier and Claim all, the badge, reload, finishing a season once, Bonus Chests and their cap, the month change giving unclaimed rewards once, patch notes, iPhone 13 fit with a new, part-claimed and finished pass, four kinds of old or broken saves, the previous release opening a save with a pass, Claude-link and CrazyGames builds).
- Note for later: `new_gear.js` occasionally fails (about 1 run in 8, on the old build too) because the battle it leaves running can drop gear or level a hero between two reads. A rerun passes. Worth making it stop the battle first.
- Ideas for later: a seasonal hero or pet skin as the tier 30 reward, weekly season challenges, a season leaderboard on the Arena.

## v4.4 · 13 Dec 2026 · Hatchlings
- **Pets and companions** (`dev/src/pets.js`, the Pets button on the Battle tab and on the Heroes tab next to Team in 3D).
  - 13 pets in `PETS` (append-only, stored by key): Common Ember Pup, Mossbun, Glowmoth, Puddle Newt; Rare Sparkfinch, Frostkit, Pebbleshell, Coinbeak; Epic Shade Lynx, Gem Sprite, Rune Owl; Legendary Sunwyrm Hatchling, Aurora Fox. Each has procedural SVG art (`petSVG`, 64x64 chibi, one shape per species).
  - **Companion:** one pet at a time adds its bonus to `teamAuras` (`petAuras`), so it works in the campaign, World Boss, Trial Tower, Dungeons, Rift and Arena (the Arena measures your team with it, so ghosts scale too). Not Tower Defense. Bonuses use existing aura keys: damage, HP (`fort`), crit, crit damage, attack speed, regen, gold, gems, boss damage, drop chance. Common Ember Pup +3% damage at level 1 up to the Legendary Sunwyrm +16% damage and +12.2% HP at level 10. Switching or levelling updates the running battle at once (`petLive`).
  - **Levels 1 to 10:** a duplicate adds a level; at level 10 it turns into 10/25/60/150 gems by rarity. Training with gold costs about (0.4 + 0.3 × rarity) × level hours of stage gold (`petTrainCost`).
  - **Hatching:** odds Common 58 / Rare 29 / Epic 11 / Legendary 2, pity: 15 eggs without Epic or better make the next one Epic or better. One egg with a wobble-and-pop animation (tap to skip, instant with reduced motion), or up to 10 at once with a results list.
  - **Eggs** (`S.items.egg`, a normal item, shown in the Bag with a Pets button): a free starter egg on first open, stage bosses 10% (final bosses 40%), the daily "finish all four" bonus, and the egg seller (2 a day, about 1.2 hours of stage gold each).
  - The companion follows the team on the battlefield (`petField`, bottom centre on desktop, small at the top centre on phones and hidden there during boss bars); tap it to open Pets. The Heroes tab team panel shows a companion chip.
- **Save:** new field `S.pet = {own:{key:level}, act, hatched, pity, day, bought, free}` (`petDefaults()` + `fixPet()` in `fix()`). `fixPet` keeps pet keys it doesn't know (from a newer version) and a newer companion choice, ignoring them for bonuses. `S.items.egg` is clamped to a whole number of 0 or more. The previous release keeps both untouched (checked).
- **Achievements** (appended): pt1 First Friend (hatch a pet, 150 gems), pt2 Menagerie (8 kinds, 500 gems + 1 ticket), pt3 Best Friends (a level 10 pet, 400 gems + 2 orbs).
- Patch notes v4.4, the button opens Pets (`PATCH_GO[2]='pets'`). Code HATCH44 gives 100 gems and 2 Pet Eggs.
- Tests: `dev/tests/new_pets.js` (46 checks: data and codes, art for every pet, free egg once, hatch and skip, companion bonus in `teamAuras` and a live battle, the field companion, 400-egg run with levels and gem refunds, rarity odds and pity over 20,000 rolls, training, egg seller limit and reset, boss drop rates, daily bonus egg, Bag and Heroes entries, Hatch 10, reload, patch notes, iPhone 13 fit for every screen, four kinds of old or broken saves, the previous release opening a save with pets, Claude-link and CrazyGames builds).
- Ideas for later: pets in 3D (the viewer and Team in 3D), a pet that joins Tower Defense, pet evolutions at level 10, seasonal pets.

## v4.3 · 12 Dec 2026 · Wildwood & Storm
- **New Heroes banner** (Summon tab, 4th tab; 5th during the Winter Festival). It features the latest batch of summonable heroes, `NEW_BATCH` in data.js (now the six v4.0 heroes, ids 90-95: Sylva, Zephyr, Verdantia, Raijin, Lyra, Gaia).
  - When a pull rolls Mythic, Divine, Celestial or Transcendent, there is a 50% chance it is one of the batch heroes of that rarity (`newFeat()` maps rarity to a list). Rarity odds and pity are unchanged. Measured: Mythic pulls 61% new heroes on the banner vs 22% without.
  - `rollUnit` now accepts a list per rarity in `featured` (one picked at random). A single id (Rate Up, Winter) works exactly as before.
  - The banner shows the six heroes as a collection row (silhouettes until discovered, tap a found one for details) and an "x / 6 found" counter. Green banner and tab styling.
  - For the next batch, point `NEW_BATCH.ids` at it (ids only; `CH` stays append-only).
- **Index:** the batch heroes carry a green NEW tag; tapping an undiscovered one points to the banner.
- **Achievements** (appended): nw1 Fresh Face (discover 1 batch hero, 200 gems), nw2 Wildwood & Storm (all 6, 800 gems + 2 tickets). Key `newSeen` in `achVal`.
- **Save:** no new fields. `S.banner` can now be `'new'`; older pages fall back to the Standard banner for it (checked against the previous release).
- Banner tabs: `.four` outside the festival, `.five` (3 + 2 layout) during it.
- Patch notes v4.3, the button opens the New Heroes banner (`PATCH_GO[2]='newban'`). Code WILDSTORM43 gives 150 gems and 1 Summon Ticket.
- Tests: `dev/tests/new_newbanner.js` (35 checks: data, rate maths, real summon, collection row, Index tags, achievements, 4 and 5 tabs, iPhone 13 with and without Winter, old saves, previous release with the new banner chosen, patch notes button, Claude-link and CrazyGames builds). `new_reveal3d.js` and `new_winter.js` no longer hard-code the v4.2 patch or the old number of banner tabs.

## v4.2 · 11 Dec 2026 · Summoned in 3D
- **3D summon reveal (3D phase 2).** Legendary and rarer cutscenes (summons, Winter and Tower banners, Tower Defense pulls), evolutions and the Monarch trait now show the hero's 3D model.
  - `playCut` (ui2.js) starts `loadThree()` when the cutscene opens. At the white flash (56% of the cutscene) the 2D art fades out (`.cart.gone`) and `build3D` mounts the model in `.c3d`. If three.js arrives later, it swaps in as soon as it is ready; if it never does, the 2D cutscene plays exactly as before.
  - `build3D(T3,u,wrap,o)` takes a new optional `o.intro` (seconds): the hero spins in from 2.5 turns behind, grows from 55% and rises into place, then strikes the Victory pose. 1.3 s for Legendary up to 2.6 s for Primordial. Without `o` the viewer is unchanged.
  - Drag turns the hero, a tap makes them attack; taps on the hero don't close the cutscene (Continue and Skip do). Closing the cutscene calls `stop3D()` and frees the WebGL context.
  - Evolution cutscenes show the evolved model (a copy of the unit; the save is not touched).
  - 2D fallback: Settings switch off, no WebGL (three.js isn't even loaded then), reduced motion, a blocked CDN, or any build error (logged with `logErr(e,'3D reveal')`).
- **Settings:** "3D summon reveal" switch. New save field `set.cut3d` (default true, `fix()` repairs anything that isn't `false`).
- **Fix:** the cutscene's Continue button lost its gold look (`.btn.on` overrode `.btn.gold` when `.cgo.on` was added), leaving dark text on dark purple. Now gold again.
- Patch notes v4.2, the button opens Summon. Code REVEAL42 gives 150 gems and 1 Summon Ticket.
- Tests: `dev/tests/new_reveal3d.js` (53 checks: desktop, iPhone 13, Claude-link build, real summon, evolution, Monarch, Skip, setting, old saves, blocked CDN, no WebGL, reduced motion, frame time, canvas not blank).

## v4.1 · 10 Dec 2026 · The Arena
- **New mode: Arena** (`dev/src/arena.js`, the Arena button on the Battle tab). Offline-friendly, no server: opponents are generated "ghost" teams.
  - **Opponents:** three at a time, Easy / Even / Hard (`AR_DIFF`, strength 0.8 / 1 / 1.17). Each is 4 normal summon heroes (no TD or event heroes) near your team's rarity, with a generated name. A beaten opponent is replaced with a new one of the same difficulty. New opponents: free once a day, then 20 gems.
  - **Matched strength:** at the start of each fight `arMeasure()` reads your team from a fresh battle (attack and ability damage with auras and crits; HP with iron skin, dodge, lifesteal, heals and shields). Ghost HP = `AR_KH`(16) x your DPS x difficulty, ghost DPS = `AR_KD`(0.051) x your effective HP x difficulty, shared out by role. So Hard means hard at any power.
  - **Ghosts** are drawn with their hero art (mirrored, ghostly tint), keep their element (elemental advantage works both ways) and use a role skill every 8 s (`arSkill`, called from `step`): Vanguard Guard (shield), Striker Strike (2x hit), Ranger Snipe (lowest HP hero), Mage Blast (all heroes), Support Mend (heals ghosts 12%).
  - **Calibration** (the game's own `newBattle`/`step`, 40 random teams per cell at levels 5/40/120 and rarities 1/4/7): Easy wins 83-100%, Even 40-98% (about 75% on average), Hard 25-48%; fights last about 20 s at 1x. High-rarity teams find it a little harder.
  - **Points and ranks:** start at 1000. Win +12 / +18 / +28 (shrinking to half as you climb), loss -8 / -5 / -3. 7 ranks (`AR_RANKS`, append-only): Bronze 0, Silver 1150, Gold 1300, Platinum 1500, Diamond 1700, Master 1900, Champion 2150. **Rank protection:** a loss never drops you below the floor of your best rank.
  - **Fights:** 5 a day, win or lose (Leave is free). Each win pays 8 / 12 / 18 gems, gold (25 / 35 / 50% of an hour of offline gold) and 8 Snowflakes during the festival.
  - **Weekly reward** by the highest rank reached in the World Boss week (needs one fight that week): 60 gems + 1 die (Bronze) up to 400 gems, 2 tickets, 2 shards (Champion). It waits as `pend` and is claimed in the Arena window; the button shows "!".
- **Save:** `S.ar` from `arDefaults()`, with `fixArena()` in `fix()` (clamps every number, drops opponents with unknown or event heroes, cleans the log). Old saves get a fresh Arena.
- **Achievements** (appended): ar1 Gladiator (`arWins` 1), ar2 Crowd Favourite (`arWins` 25), ar3 Arena Champion (`arRank` 6).
- Every other mode (World Boss, Trial Tower, Dungeon, Rift, Stages, saved teams) waits while an Arena fight runs, and the Arena waits for them.
- Patch notes v4.1, the button opens the Arena. Code ARENA41 gives 150 gems and 3 Stat Dice.
- Tests: `dev/tests/new_arena.js` (40 checks, desktop and iPhone, including a balance simulation).

## v4.0 · 10 Dec 2026 · New Heroes & Rift Expansion (overnight update)
- **6 new summonable heroes**, appended to `CH` (ids 90-95, no `ev`, so they are in the normal pools). They fill the thin high rarities (Mythic 7→9, Divine 5→7, Celestial 4→5, Transcendent 3→4) and the rarer elements and roles (nature, storm, light; ranger, vanguard).
  - Mythic: Thornwarden Sylva (nature vanguard: stun, ironSkin, thorns) and Zephyr, Gale Archer (storm ranger: barrage, crit, haste).
  - Divine: Verdantia, World Tree's Heart (nature support: heal, dmgAura, regen) and Raijin, Storm Herald (storm striker: chain, crit, antiAir).
  - Celestial: Lyra, Starlit Huntress (light ranger: barrage, crit, crit damage, haste).
  - Transcendent: Gaia, the First Garden (nature vanguard: quake, ironSkin, fortify, regen).
  - Numbers are set between their rarity peers. Art and 3D models build from their art settings.
- **Rift Merchant** (room `v`, the gold bag icon). Weight 7 from row 3 and 2 on the last row.
  - It offers 3 relics priced by rarity (25/45/70 + tier×2/3/4) and one heal of +40% for 30 + tier×2. You pay with the shards found on the run.
  - Stored as `run.shop`. Rooms wait until you press Move on.
- **Two new mysteries:**
  - Wishing fountain: 20 shards, then a 70% chance of a relic choice.
  - Hungry statue: one random hero falls for the rest of the run, in exchange for a relic choice; it needs at least 2 heroes standing.
- **Weekly Rift Omen** (`RIFT_OMENS`, picked by `wbWeek()`, stored on the run as `run.omen`):
  - Blood Moon: enemies +20% damage, +40% shards.
  - Gilded Rift: chests twice as common and 50% richer.
  - Relic Storm: shrines and elites offer 4 relics.
  - Iron Tide: enemies +30% HP, +40% shards.
  - It shows on the Rift intro and the map header.
- **Expeditions: Finish now** costs 1 gem per 3 minutes left (at least 5), with a live price.
- `fixRift` also repairs an unknown omen, a bad merchant shop or an unknown event on a saved run.
- Patch notes v4.0. The button opens Summon. Code OMEN39 gives 150 gems and 2 Rift Keys.
- Tests: `new_rift.js` +4 (36 in total), `new_exp.js` +1 (18). Also fixed a timing-sensitive check in `new_gear.js` ("Bag tab lists all gear" now draws and counts together).

## v3.8 · 10 Dec 2026 · Rift Heroes & Music (overnight update)
- **Three Rift-exclusive heroes**, appended to `CH` (ids 87-89) with `ev:'rift'`, so `byRarity` keeps them out of every summon pool (same as the Winter heroes):
  - Sable, Riftwalker: Legendary, shadow striker, dual daggers, execute.
  - Lumen, the Shardbound: Mythic, light support, warcry and regen.
  - Varkhul, Breaker of Gates: Divine, fire vanguard, quake, ironSkin, fortify, bossSlayer.
  - Their 2D portraits and 3D models build from their art settings, like every hero.
- **Rift Shop:** a "Rift heroes" section (500 / 1000 / 1800 shards, one of each a week), with View (opens the Index card) and "you own one".
  - Buying checks storage (it opens the storage window and spends nothing when full), marks the hero seen with the Index gem bonus, and adds them to the team if it has room.
- **Index:** undiscovered heroes now say where they come from (Rift Shop, Winter Festival, Tower banner, or summons).
- **5 achievements** (appended):
  - rf1 Rift Runner (`riftClears` 1), rf2 Riftbreaker (`riftTop` 10), rf3 Relic Hoarder (`riftRelics` 8, the most relics held in one run).
  - ex1 Far and Wide (`expDone` 10), ex2 Legend of the Road (`expMythic` 1).
- **NEW tag** on the Rift button until the Rift is first opened (`st.riftSeen`).
- **Music** (`dev/src/music.js`): background themes generated with Web Audio (no files), on the shared sound context.
  - Themes: home (A minor, 84 bpm), battle (D minor, 116 bpm), boss (E minor, 132 bpm; World Boss, bosses, Rift Lord) and rift (C# minor, 96 bpm, bells through an echo). `musWant()` picks one from the tab and battle state.
  - A look-ahead scheduler (`musTick` every 120 ms, queuing about 0.6 s ahead), with a crossfade between themes.
  - Silent when off, when the page is hidden or when CrazyGames mutes the game. It stays off if there is no Web Audio at all.
  - Settings: Music toggle and Music volume. Save: `S.set.music` (default on) and `S.set.mvol` (default 0.35, clamped 0-1 in `fix()`).
  - Tests: `dev/tests/new_music.js` (7 checks, including measuring real audio output).
- Patch notes v3.8. The button opens the Rift Shop. Code SHARDS38 gives 150 Rift Shards and 200 gems.
- Tests: `new_rift.js` (+3 checks, 32 in total).

## v3.7 · 10 Dec 2026 · Expeditions (overnight update)
- **New: Expeditions** (`dev/src/exp.js`), after AFK Arena's Bounty Board. A panel on the Quests tab, so the whole roster earns.
  - **The board:** 4 a day, or 5 once you own 30 heroes.
    - Rarity is weighted Common 40 / Rare 30 / Epic 18 / Legendary 9 / Mythic 3.
    - Each rarity sets the length (1, 2, 4, 6 or 8 h), the number of heroes (1, 2, 2, 3, 3) and the minimum rarity of one hero (`RAR` 0 to 4).
    - Every expedition has an element that gives +50% rewards.
  - **Rewards:** gold is 35% of the offline gold rate for its hours (`expGoldPerHour`, from `reach()` and `enemyLevel`). Items by rarity: Stat Dice, Tomes, Trait Orbs, gems, Grand Tome, Summon Tickets, Awakening Shard, Mutagen.
  - **Sending:** Send (auto-pick: the cheapest heroes that qualify, preferring an element match), Choose (a hero picker that greys out busy heroes), Send all, Claim all. A hero can be on one expedition at a time and still fights in the team.
  - **Timing:** real time on `Date.now`. The 1-second tick updates the countdowns and the Quests badge (finished expeditions count).
  - **Board refresh:** a new board each day; expeditions that are out stay on it. A claimed slot refills. Reroll swaps the unsent ones: free once a day, then 30 gems.
- **Save:** `S.exp` from `expDefaults()`, with `fixExp()` in `fix()`. It drops invalid entries, takes heroes no longer owned off expeditions (one expedition per hero), returns an expedition with no heroes left to the board, keeps rewards positive, and repairs `seq`.
- **Saved teams** (`openPresets`, `#teamPre` on the Heroes tab): 3 named presets, with Save current team, Use this team (waits while a special fight runs) and rename. Save: `S.presets` with `fixPresets()` (owned heroes only, at most 4, unique). It must not use `ui2.js` constants, because it runs while saves load. Tests: `new_presets.js`.
- **Search by name** (`#fName`) in the Heroes roster. Debounced, and keeps focus and caret after redrawing.
- Patch notes v3.7. Code EXPED37 gives 300 gems and a ticket.
- Tests: `dev/tests/new_exp.js` (17 checks, desktop and iPhone).

## v3.6 · 10 Dec 2026 · Hollow Rift (overnight update; the owner asked for new modes and research into other games)
- **New mode: Hollow Rift** (`dev/src/rift.js`). A roguelike run after AFK Arena's Arcane Labyrinth and the branching maps of roguelike deckbuilders.
  - **Starting a run:** Rift Keys come 2 a day and stack to 4 from daily refills (codes can go up to 9). A key opens a run on a chosen tier. The current team goes in for the whole run.
  - **The map** (`riftMap(seed)`): 8 rows of 3 lanes plus the Rift Lord.
    - The middle lane is always open, so every room leads on.
    - Row 1 is all fights, and there is always a shrine on row 4 or 5 and at least one elite.
    - The last row before the boss is a spring, a shrine or a chest.
  - **Rooms:**
    - Fight and Elite (Elite drops a relic choice).
    - Shrine (choose 1 of 3 relics; Lucky Coin makes it 4).
    - Spring (+50% HP, revives at 30%) and Chest (shards and gold).
    - Mystery: a cursed altar, a whispering shadow (25% HP for a rare-weighted relic), a stash, or a warm light.
    - Rift Lord: a 12x HP boss with 2 adds.
  - **HP carries over** between fights. Leaving a fight (or changing the team mid-fight) keeps the wounds and leaves the room open.
  - **26 relics** (`RIFT_RELICS`, append-only), common, rare, epic and cursed. Applied in `newRiftBattle` through the battle engine's own stats: dmg, hp, cr, cdm, sp, ls, iron, th, dodge, berserk, phx, ability cd, shield, the `au.boss` aura, after-fight heal and revive, prism, shard bonus, HP cap.
  - **Difficulty:** enemy level is `dgL(tier)` plus 1 per room (Trial-style `eHP`/`eDMG`).
    - `riftRec()` recommends a tier from the team's estimated DPS and HP: about 8-second rooms the team can survive.
    - Tiers open up to the best of: best clear+1, 80% of the best dungeon tier, or the recommended tier+2.
    - Calibrated with headless runs: the recommended tier is comfortable, +2 is a real fight (won with 3 of 4 standing), +3 is a wall.
  - **Rewards:** Rift Shards (`rshard`, a new item with an icon and a Bag button) from every room. On clearing the boss: gems, gold and a ticket for a first clear (3 every 5th tier).
  - **Rift Shop** (`RIFT_SHOP`), weekly stock: Trait Orb, Stat Dice, Summon Ticket, Grand Tome, Awakening Shard, Epic+ gear and Mutagen.
- **Battle-tab button** `#rfBtn`, which shows how many keys you have and a "!" during a run.
  - Stage bar: Rift label, Rift map and Leave.
  - Hooked into `startBattle`, `dgBusy`, the frame loop end check, the frame-error restart guard, and the dungeon/trial/map/World Boss guards.
- **Save:** `S.rift` via `riftDefaults()`, with `fixRift()` in `fix()`. It repairs keys, best and tier, drops a bad run, filters unknown relics and clamps HP.
  - New grant keys: `riftkey` (adds keys) and `rshard` (an item).
- Patch notes v3.6. The button opens the Rift. Code RIFT36 gives 300 gems and 2 Rift Keys.
- Tests: `dev/tests/new_rift.js` (29 checks), on desktop and iPhone.
- Fixed in the v3.5 suite: `new_quicksell.js` no longer hard-codes its own patch notes.

## v3.5 · 9 Dec 2026 · Heroes Reborn (owner request: "make the models a lot better")
- **New 3D models for every hero** (`dev/src/hero3d.js`, replacing the v2.6 low-poly builder in `view3d.js`). Built in code from `CH[i].art`, so no downloads beyond three.js r128.
  - Cel shading:
    - A 4-step toon ramp (`HG3.ramp`).
    - A rim light in the rarity colour, injected with `onBeforeCompile`.
    - Ink outlines from an inverted-hull ShaderMaterial that pushes vertices out along their normals.
  - Painted face (`hg3Face`):
    - A 512x352 canvas texture on a 120° x 83° sphere patch over the face.
    - Eyes follow the 2D portrait's style (normal/sharp/glow/cool/happy/cyclops), with brows, mouth types, nose and blush. Masks and visors hide the face parts they cover.
    - A second texture for blinking.
  - Hair:
    - Built from tapered, flattened locks (`hg3Strand`: a custom tube along a Catmull-Rom curve, oriented by an outward reference vector).
    - A cap plus a back piece, bangs and side locks, with style-specific locks for all 11 styles.
    - An anime "angel ring" shine, and swaying locks.
  - Body:
    - Lathe-turned torso and pelvis, capsule limbs with elbows and knees, boots.
    - All 7 outfits. Skirts get wavy hems via vertex displacement; the coat is an open lathe; plate takes the hero's colour with a metal sheen.
  - Weapons: all 22, with bevelled extruded blades, a recurve bow, staves with gems, a heater shield and more. Each hand has a grip group that cancels the resting elbow bend, so weapons stand upright and follow every pose.
  - All 25 headgear and 20 back items. Capes are a cloth plane rippled every frame. Wings come in layers. Tails, ninetails, serpent, and sigils (clock hands, gears, gate/void swirls, eyes, chains).
  - Poses: Idle (breathing, head and hair motion, blinking), and Attack by kind:
    - Melee: wind-up, swing arc and lunge.
    - Ranged: aim, then an arrow or muzzle flash.
    - Casters: lift, then a ring burst and orb.
  - Poses (continued): Victory is a jump with a spin and a star burst. `makeHero3D(T3,c,evo,seed)` returns `{fig, update(t,dt), pose(name,t), stateName(), meshes()}` for any scene.
- **Viewer** (`build3D` in `hero3d.js`):
  - Lighting re-balanced for toon shading.
  - Blob shadow, element disc and rarity rings.
  - Effect backdrops: sunrays, moon/eclipse, rainbow, a band of runes, a void swirl, wind arcs, orbiting orbs/foxfire, lightning bolts.
  - Particle sprites per effect.
  - New Attack / Victory buttons (`#v3Poses`). Tapping the hero attacks; Space/Enter attacks too.
- **Team in 3D** (`openTeam3D`/`buildTeam3D`, `#team3D` on the Heroes tab): the team on one stage. Drag to turn it, tap a hero to attack, and use All attack or Victory (staggered). Falls back to a 2D row if three.js or WebGL isn't available.
- **See in 3D** (`#v3Best`) on summon results when the best pull is Legendary+ and the hero was kept.
- Patch notes v3.5. The button opens Team in 3D. Code REBORN35 (300 gems, 3 tickets).
- Budgets:
  - 70 to 151 meshes per hero. About 2.5 to 4 ms a frame for the viewer and about 13 ms for a team of 4, on software rendering.
  - Checked in real WebKit 2.52: hero viewer and team, no errors.
- No save changes.
- Tests: `dev/tests/new_models.js` (22 checks). All 144 normal and evolved models build and pose. The v2.6 `new_3d.js` still passes unchanged.

## v3.4.1 · 9 Dec 2026 · Quick Sell (owner request)
- **Report:** players said selling gear took far too long and asked for auto-sell.
  - Causes: bulk salvage only covered Common/Uncommon. Every single sell redrew the whole bag, so the gear list jumped back to the top after each tap. Each sell also stacked its own toast. Auto-salvage stopped at Rare.
- **Sell spare gear box** (`gearSellBoxHTML`, `#gSellBox` in the Bag's gear panel):
  - Rarity picker `#gSellR` (Common only … Any rarity), saved as `S.set.gearSellR` (default 1, Uncommon or lower).
  - `#gJunk` shows the count and gold. The first tap arms it ("Tap again to sell N", with a warning when Legendary+ is included). The second tap sells. It disarms after 6 s.
  - It respects the slot filter (All/Weapon/Armor/Charm).
  - Never sells locked or worn gear. **Keep forged gear** (`#gKeepF`, `S.set.gearKeepF`, default on) also keeps upgraded pieces and ones with a reroll waiting (`gearForged`).
  - Helpers: `gearSellable(r,slot)` and `gearSell(list)`, which pays gold, counts `st.gearSalv` and saves.
- **Auto-sell drops** (`#gAutoS`, `S.set.gearAuto`):
  - Now goes up to Legendary (`GEAR_AUTO_MAX=4`). Mythic is never auto-sold.
  - **Keep drops that upgrade my team** (`#gKeepUp`, `S.set.gearKeepUp`, default on): `gearTeamUp(g)` keeps a drop that beats both what the weakest team hero wears in that slot and every spare piece of that slot.
  - Turning auto-sell on says how many matching spares are already in the bag and sets the bulk picker to match.
  - New stat `st.gearAutoSold`.
- **Single sells** remove just their card and update `#gCount` and the sell box, without a redraw. Quick sells add up in one toast (`gearSoldToast`).
  - `renderBag()` now keeps the gear list's scroll position (locking and other redraws no longer jump to the top).
- Player-facing "Salvage" is now "Sell" (bag, World Boss, Trial Tower, dungeons). Code names (`gearSalvage`, `salvaged`) are unchanged.
- **Save safety:**
  - The new settings come from `defaults()`. `fixGear()` validates `gearAuto` (-1..4), `gearSellR` (0..5), `gearKeepF` and `gearKeepUp`.
  - Older saves keep their auto-salvage level. An older version reading `gearAuto` 3 or 4 resets it to Off, which is harmless.
- Patch notes v3.4.1. Old IDs `#gJunk`, `#gAutoS` and `data-gsv` are kept, so the v2.9/v3.0 tests still drive the bag.
- Tests:
  - `dev/tests/new_quicksell.js` (iPad Mini and iPhone 13).
  - Also checked with real taps in real WebKit 2.52: single sell, bulk sell, auto-sell, then tab taps, with no page errors.

## v3.4 · 9 Dec 2026 · Living Heroes (2D model upgrade)
- **Breathing** (`art.js`, animated art only): everything from the body layer up (back items, hair, body, weapon, face, headgear) sits in a `g.breathe` group that scales from the feet (60,144), `1 1 -> 1.012 1.022`, eased, 2.8 to 3.6 s, each hero offset by a seeded start. Background and front FX stay still.
- **Blinking** (animated art only, eyes that are open: not `happy`, `cyclops`, `visor`, `mask`/`plaguemask`): a skin-coloured lid rect inside each eye clip (`eL`/`eR`) sweeps down with a lash line on its edge, every 3.6 to 5.8 s (seeded per hero, so a team doesn't blink together).
- **Pose per role** (all art, still too): the main weapon is held at a role angle around the hand (`POSE`): Striker 10 degrees forward, Vanguard 5, Mage 3, Ranger and Support 0; long weapons use a fraction (`LONG`: spear/staff 0.5, greatsword/lantern/pickaxe 0.6, scythe 0 so it stays inside the frame). Animated art adds a slow sway around the hand.
- **Weapon art:** blades (`TIP`: sword, greatsword, katana, dagger, spear, axe, scythe, hammer, pickaxe) catch a glint at the tip now and then; caster weapons (`MOTE`: staff, wand, orb, lantern, book) give off two rising motes in the accent colour. Animated art only.
- **Battle moves** (`ui1.js`): `KF.a_<role>` attack per role (Striker wind-up and lunge, Vanguard rise-and-slam, Ranger draw-back recoil, Mage and Support lift) with `ATK_MS` durations; heroes hit by enemies play `KF.ahit` (red flash, knock-back, squash); skills use `castKF(col)` with the hero's element colour. `anim()` accepts a keyframe array and logs errors through `logErr`.
- **Hero sheet** uses the animated art (`cardHTML(u,{live:1})`); cards in lists stay still (no extra cost in big grids).
- **Patch notes:** v3.4 "Living Heroes", button "See them fight" opens Battle. Code LIVELY34 (200 gems, 3 Stat Dice).
- **Save changes:** none.
- **Performance:** the new idle animation lives inside the existing sprite SVGs (no new CSS animation); median battle frame time measured the same as v3.3 here (16.7 ms desktop and iPhone 13).
- Tests: new `dev/tests/new_living.js` (28 checks): every hero picture (89 incl. the Bankers, normal and evolved, with and without background, still and animated, 712 in all) parses and draws, still art has no animation, blink and breath sampled on the SVG timeline, poses per role, glints and motes, each role's attack/hit/cast from battle events and from a real fight, frame time, Index, hero sheet and battle on desktop and iPhone 13, reload, an older v3.3 save, patch notes, CrazyGames build.
- Test fix: `new_dungeon.js` (and the new test) ignore `.vx`/`.pop` battle effects in the overflow check. They are clipped by the field (`overflow:hidden`) and never widen the page; a crit burst near the edge failed the baseline run once (1.28 px) and passed 3 of 3 reruns.
- Test fixes found by today's runs (both pre-existing flakes, not game bugs): `new_traits.js` NEW-tag check is now version-neutral (NEW only marks the current PATCH's traits); `new_gear.js` pins the test hero's trait to Sturdy, because a random Piercing/Dragonheart trait (v3.3) added 15% pierce and failed the Armor Pierce check once (ratio 1.25).
- Full suite: VERDICT PASS (32 test runs). Claude link Version 24.

## v3.3 · 8 Dec 2026 · Bloodlines (new traits batch)
- **8 new traits appended to `TR`** (stored by key, so order only matters for display): Thirsty (Common: +5% damage, 2% lifesteal), Elusive (Uncommon: +10% HP, 5% dodge), Piercing (Rare: +18% damage, 15% armor pierce), Spellweaver (Rare: +12% damage, 10% skill haste), Vampiric (Epic: +30% damage, +20% HP, 6% lifesteal), Phantom (Legendary: +50% damage, +30% HP, 6% faster attacks, 10% dodge), Archmage (Legendary: +55% damage, +30% HP, 20% skill haste) and **Dragonheart**, the third Mythic (+100% damage, +110% HP, +8% crit, +0.5x crit damage, 8% lifesteal, 15% armor pierce). Tiers now hold 4/4/5/4/4/3/1 traits.
- **New trait fields** `ls` (lifesteal %), `dg` (dodge %), `pc` (armor pierce %), `hs` (skill haste %), battle-only like the gear versions. `traitAlly()` (core.js) puts them on the ally as `tls`/`tdg` (own fields, reset on every `refreshAlly`, so a reroll mid-battle leaves nothing behind) and adds `pc` to `o.pierce` after `gearAlly`. `hit()` and `hurtA()` add `tls`/`tdg` (dodge still capped at 60%). `ability()` applies `hs` after gear haste. `power()` counts them like gear. `trDesc()` describes them; Instant roll's `trScore` weighs them.
- **Odds:** `TIERS` weights unchanged, so "tier or better" Instant rolls cost the same. Exact-trait targets in a tier with more traits now need proportionally more orbs (the tip shows the new estimate). No existing trait's numbers changed.
- **Traits & mutations page:** an intro line, and a NEW tag on traits whose `nw` equals the current `PATCH`.
- **Achievements** appended to `ACH`: Trait Scholar (`trKinds`, 12 different traits among your heroes: 400 gems, 2 orbs) and Heart of the Dragon (`trDragon`, a hero with Dragonheart: 2,500 gems, 3 orbs), both computed from heroes in `achVal`.
- **Patch notes:** `PATCH_GO[2]==='traits'` opens Heroes > Traits & mutations. Code BLOODLINE33 (200 gems, 3 Trait Orbs).
- **Save changes:** none. Heroes keep `u.t` as a key; new keys load fine. Known limit: a v3.2 page (or older) that loads a save with one of the new traits rerolls it, as `fix()` there rerolls unknown keys. That only happens if an old cached page opens a newer save; the same was already true for new heroes.
- Tests: new `dev/tests/new_traits.js` (34 checks): original 17 traits identical and in place, 8 appended, tier odds over 300,000 rolls, every new trait rolls, descriptions, battle wiring (mkAlly, mid-battle reroll, dodge in the real `hurtA`, lifesteal in the real `hit`, skill haste), power, Instant roll to Dragonheart, achievements, reload, an old v3.2 save, Traits page on desktop and iPhone 13, hero sheet and patch notes on the phone, patch-notes button, CrazyGames build. `new_dungeon.js` no longer assumes its achievements are the last three in `ACH`.
- v25test: gives 3,000 orbs before its Mythic-or-better Instant roll (with 400 it ran out by chance about 1 run in 55; it failed the first v3.3 run that way).
- Claude link Version 23.

## v3.2 · 7 Dec 2026 · Daily Dungeons
- **Daily Dungeons** (`dev/src/dungeon.js`, loaded after `event.js`): a new Dungeon button on the Battle tab (after Trial Tower). One element dungeon per weekday by local date (`DG_WEEK`): Mon Ember Forge (Fire), Tue Tide Sanctum (Water), Wed Verdant Grove (Nature), Thu Thunder Vault (Storm), Fri Sunlit Treasury (Light), Sat Umbral Archive (Shadow); on Sunday all six are open and the player picks one (`S.dg.sel`).
- **Rewards per clear** (`dgReward`): gems `15+5t`, gold `400t(1+0.25t)`, plus the dungeon's own loot: Fire a gear piece at the tier's level (`dgGear`, Uncommon+ from tier 1, Rare+ 4, Epic+ 8, Legendary+ 12), Water 1-3 Trait Orbs, Nature 1-3 Awakening Shards, Storm 2-7 Stat Dice, Light triple gold plus XP Tomes (and Grand Tomes from tier 8), Shadow an orb, dice and a shard from tier 5. First clear of a tier in each dungeon adds `30+10t` gems. 10 Snowflakes per clear during the festival.
- **15 tiers** with enemy level `dgL(t)=10x1.28^(t-1)` (10 to 317). The highest pickable tier is one above the best clear in any dungeon (`dgMaxTier`). Battles reuse the Trial Tower scaling (`B.trialL`, `eHP`/`eDMG`): a guardian boss with the stage's boss mechanic, two enemies and an elite, using the stage's modifier.
- **3 clears a day; a try is only used on a win.** Defeat and Leave cost nothing. A fight that ends after the 3rd clear pays nothing.
- **Dungeon quests** (`DG_Q`, in the Dungeon window): clear 1 today (30 gems), clear 3 today (50 gems + 1 die), clear 10 this week (1 ticket + 1 shard; week = World Boss week). The Dungeon button shows tries left, or "!" when a quest is ready.
- **Achievements** appended to `ACH`: Dungeon Delver (10 clears), Elemental Explorer (all 6 dungeons), Into the Depths (tier 10). New stats `dgClears`, `dgAll`, `dgTop`.
- **Guards:** World Boss, Trial Tower and Stages wait until the dungeon is finished or left; `startBattle` and the frame-error restart treat `B.dg` like `B.trial`.
- **Patch notes:** `PATCH_GO` now takes an optional 3rd entry; `'dungeon'` opens the Dungeon window after switching tab.
- **Save changes:** new field `S.dg = {day, used, q, wk, wkN, wq, best:{element:tier}, tier, sel}`, default in `defaults()` (`dgDefaults()`), validated in `fixDg()` (called from `fix()`): numbers clamped (used 0..3, tiers 0..15), unknown quest ids and elements dropped, bad `sel` becomes -1. Old saves get the defaults. `u.g` untouched; nothing removed or reordered.
- Patch notes v3.2 "Daily Dungeons" (button opens the Dungeon) and code DUNGEON32 (200 gems, 2 Trait Orbs).
- Tests: new `dev/tests/new_dungeon.js` (45 checks, clock shifted to Mon/Fri/Sun so it passes on any date): schedule, tiers, reward table, real wins in the Ember Forge and Verdant Grove, a real defeat (no try used), Leave, mode guards, the 3-a-day limit including a fight already running, quests daily and weekly with resets, reload, an old v3.1 save and broken dungeon data, iPhone 13 fit of the button, window and fight, patch-notes button, CrazyGames build. `new_winter.js` patch-notes check made version-neutral (it expected v3.1's button to open Quests).
- Claude link Version 22.

## v3.1 · 6 Dec 2026 · Winter Festival
- **Seasonal window** (`dev/src/event.js`, loaded before `ui1.js`): `winterOn()` is true from 1 December to 6 January (player's local date) every year and switches off by itself on 7 January. `winterSeason()` names the season (`w2026` covers Dec 2026 to Jan 2027), `winterEnds()` is 7 January 00:00.
- **Snow on the stages:** `.field.winter::after`, a CSS-only snow layer moved with `transform` (cheap on Chromebooks). Off when "Battle effects" is off, and with reduced motion it stands still. `winterTheme()` runs in `buildField()` and on the settings toggle.
- **Snowflakes** (`S.ev.flakes`): 3 per campaign wave, 15 for a boss wave (`evWave` in `onClear`), 25 per World Boss run, 10 per new Trial Tower floor, and 1 per 4 minutes away in the offline claim. Cap `WIN_CAP` 400 a day (`S.ev.day`/`today`). Shown in the loot feed as "Snowflakes". Unspent Snowflakes are kept for next winter.
- **Festive calendar** (`WIN_CAL`, 24 gifts): one gift per calendar day played (`S.ev.cal`, `calDay`), no streak. Gift 7 is Holly Frostbell (waits and opens the storage window if storage is full), gift 24 is 500 gems + 5 tickets; three gifts are Snowflakes. Counts in the Quests badge.
- **Festival shop** (`WIN_SHOP`, append-only ids, limits per season): Borealis 6,000 (1), Holly 1,500 (2), ticket 150 (10), shard 400 (5), orb 250 (5), 3 dice 120 (10), Grand Tome 300 (5), Luck Potion 200 (3), 100 gems 200 (5). Hero purchases check storage first.
- **Winter heroes**, appended to `CH` with `ev:'winter'` (ids 85 and 86): **Holly Frostbell** (Legendary support, Nature, heal 34 / regen 0.6 / gem find 10, evolves to "Holly, Spirit of Midwinter") and **Borealis, the Winter Queen** (Mythic mage, Water, quake 6.5 / damage aura 30 / haste 12, evolves to "Borealis, Eternal Polar Night"). `byRarity()` now skips `ev` heroes, so they never come from Standard, Rate Up, Spotlight, crates or the merchant. The Index shows them as "Winter Festival".
- **Winter banner** (4th tab in Summon while the festival is on; 2x2 on phones): a Legendary pull has a 50% chance to be Holly and a Mythic pull a 50% chance to be Borealis (same mechanism as Rate Up). Rarity odds and pity unchanged. `S.banner='win'` falls back to Standard when the festival is off. The banner timer counts down to the end of the festival.
- **New art:** a `santa` hat in the 2D art (with a bobbing pom) and in the 3D viewer, and a Snowflake item icon (`itemSVG('flake')`). The hat counts as headgear for evolved art (no extra crest).
- **Fixes:** the Standard banner tab no longer looks selected when another banner is; the Spotlight banner timer now counts to the Spotlight's daily rotation, not the 4-hour Rate Up one; the merchant's Hero Crates check storage before taking the gems (before, a full storage took the gems and gave nothing).
- **Save changes:** new field `S.ev` = `{id, flakes, day, today, cal, calDay, buy, earned}`, default in `defaults()` (`evDefaults()`), validated in `fixEv()` (called from `fix()`): bad numbers become 0, `cal` is clamped to 0..24, unknown shop ids are dropped and counts clamped to their limits. A new season resets `cal`, `calDay` and `buy` but keeps `flakes`. An old v3.0 tab keeps `S.ev` untouched (merge keeps unknown fields). `u.g` untouched.
- Patch notes v3.1 "Winter Festival" (button opens Quests) and code SNOWFALL31 (200 gems, 2 tickets).
- Tests: new `dev/tests/new_winter.js` (41 checks). It shifts the page clock (Date only) so it passes on any real date: on 10 Dec, 24 Dec, 6 Jan; off on 30 Nov and 7 Jan. Covers heroes appended and out of the pools, the calendar (incl. full storage and the 24 limit), the daily cap, Snowflakes from a real battle, World Boss and Trial Tower hooks, the banner rate (6,000 rolls) and a real x100, the shop and its limits, a new season, old and broken saves, reload, 2D/3D art, phone fit of the panel, banner and shop, and the CrazyGames build. `new_3d.js` built all 144 hero models including the two new ones.
- Claude link Version 21.

## v3.0 · 5 Dec 2026 · The Forge (Gear phase 2)
- **Forge** (hero Gear tab and the Bag: a Forge button on every piece). One panel shows the item, its upgrade bar, the next level's numbers, its bonus stats with Reroll buttons, and its set.
- **Upgrades:** spend gold to raise an item to +5 (Common), +7, +9, +11, +13 or +15 (Mythic) (`GEAR_UPMAX`). Each level adds 8% of the base main stat and 5% of each base substat (`gearM`/`gearX`); stat caps still apply.
  - Cost `(30 + 3 x iLv) x (1 + 0.6 x rarity) x (level + 1)^1.3` gold (an Epic iLv100 goes 924, 2,275, 3,854, 5,602 ...; a full Mythic iLv250 is about 0.8M in total).
  - Salvaging returns half the upgrade gold on top of the normal value. "Salvage spare Common/Uncommon" skips upgraded gear.
- **Substat reroll:** 1 Stat Die + gold equal to the item's salvage value. The new roll waits in `g.p` and shows "Take the new one" / "Keep"; nothing changes until the player chooses, and only one reroll can wait at a time. The new stat is any stat not already on the item (or the same one), rolled like a fresh drop.
- **Gear sets** (`GEAR_SETS`, append-only): Ember (+10% damage), Stoneheart (+12% HP), Bloodfang (Lifesteal +5%), Galeborn (Skill Haste +8%), Hunter's (Armor Pierce +12%), Gilded (Gold Find +20%). 2 pieces give the bonus, all 3 double it. Uncommon and better drops get a random set and its name as a prefix ("Ember Stormfang"). Existing gear has no set and keeps its exact stats. Active set bonuses show under "Gear bonuses".
- **Trial Tower gear** (`trialGear`): first clears only. Every 5th floor Rare+, every 10th Epic+, boss floors from 100 Legendary+, other floors 20% Uncommon+, at the floor's level (`trialL`). Shown in the result window and the auto-climb toast. Floors already cleared don't pay out again.
- New achievement **Master Smith** (a piece at +10: 300 gems, 5 Stat Dice), appended to `ACH`. Stats `gearUp`, `gearRr`, `gearTop`.
- **Save changes:** optional item fields `u` (upgrade), `t` (set), `p` (waiting reroll). `fixGear()` clamps `u` to the rarity max, drops an invalid `t`, and drops a `p` that doesn't match the item. Old items load as +0 with no set. The v2.9 `fixGear()` keeps these fields untouched, so an old tab can't strip them. `u.g` untouched.
- Patch notes v3.0 "The Forge" (button opens the Bag) and code FORGE30 (200 gems, 5 Stat Dice).
- Tests: new `dev/tests/new_forge.js` (upgrade maths, caps, costs, refusal without gold, salvage refund, reroll keep/take over 150 tries, set bonuses incl. caps, Trial Tower rates and the real floor-5 clear, v2.9 gear and broken fields, reload, Forge UI on desktop and iPhone 13, Trial Tower window on a phone, CrazyGames build).
  - Test fixes: `new_gear.js` pins its hand-made items to no set (a random set could add a bonus to its exact-stat check). `new_3d.js` waits up to 2 s for the next frame before reading the touch-drag rotation (it failed the baseline run once under load). `new_bulk_resilience.js` subtracts the exact Index bonus instead of a fixed allowance (a lucky pull of new rare heroes failed it once).
- Claude link Version 20.

## v2.9.2 · 4 Dec 2026 · Primordial evolution fix (player report)
- **Bug:** a Primordial hero's Evolve tab showed "Level 50 / undefined" and "relics 102 / NaN", and the Evolve button never became ready.
  - **Cause:** Primordial is rarity 10 (the 11th entry of `RAR`). The rarity-indexed tables in `data.js` (`EVO_LV`, and in `recipe()` the relic range `lo`/`hi` and amount `amt`) had only 10 entries, so every lookup for a Primordial gave `undefined`.
  - **Fix:** each table now has an 11th entry. A Primordial evolves at level 50 for 180,000 gold with relic7, relic8 and relic9 x9 and relic10 x5 (a step up from Secret's x8 and x4).
  - Nothing is stored in saves, so no player data changes.
- **Rule for future rarities:** any array indexed by rarity must get a new entry when `RAR` grows. `new_evolve_all.js` checks this.
- Patch notes v2.9.2.
- Tests: `dev/tests/new_evolve_all.js`. It checks every hero's recipe and evolves a real Primordial. It also sweeps every hero tab for every rarity (evolved and not) and every main screen for "undefined", "NaN" or "Infinity".

## v2.9.1 · 4 Dec 2026 · Bulk Summons and a safety net (owner request)
- **Report:** players on iPads (website) said the tabs stopped working (tapping Bag did nothing, and the same for others) while battles kept running. It started on the day of v2.9.
  - It could not be reproduced in Chromium (desktop, phone, iPad sizes, slow-CPU, huge saves, developer mode, upgrade from v2.8) or in real WebKit 2.52 (WebKitGTK MiniBrowser via WebKitWebDriver, installed with `apt-get install webkit2gtk-driver`).
  - So this release adds containment and diagnostics, and fixes one real race.
- **Safety net** (new file `dev/src/errors.js`, loaded first):
  - `logErr()` keeps the last 12 errors, with version, platform and tab, in localStorage `hollowgate-v3-errors`. Page errors and failed promises are logged too. The first error in a session shows one toast.
  - `showTab()` switches the views first and draws the screen inside try/catch. A screen that fails still opens, with a "This screen hit a problem" box (Try again, Problem report).
  - `frame()` wraps `frameBody()` in try/catch and always schedules the next frame. After 5 errors in a row it restarts the battle.
  - `summon()` runs the pull in `summonRun()` inside try/finally, so `summoning` is always released.
  - `uiWatchdog()` runs once a second. It removes a cutscene layer left on screen with nothing playing, and releases a summon stuck for over 20 seconds.
  - **Settings > Problem report** shows the device, version, a save summary and the errors, with Copy and Clear. Ask players to send it if anything still misbehaves.
  - `#tabs button` has `touch-action: manipulation`.
- **Cutscene race fixed:** a cutscene's fade-out timer could hide and wipe a newer cutscene that started within 380 ms. The newer one then never finished, and `summoning` stayed on. Fixed with a token (`cutTok`) per cutscene.
- **Summon x50 and x100** (owner request):
  - The price is the same per hero as x10: `summonCost(n)` gives 4,500 and 9,000 gems. Gems only, no tickets.
  - Every block of 10 includes a Rare or better.
  - Results for pulls over 10 are sorted best first, with a count per rarity. Cards flip every 40 ms, so 100 cards take about 4 s.
  - Card heights are read in one pass before they're set, to avoid 100 layouts.
- Patch notes v2.9.1. `new_gear.js`'s patch-notes check is now version-independent.
- Tests: `dev/tests/new_bulk_resilience.js`.

## v2.9 · 4 Dec 2026 · Armed and Ready (hero gear)
- **Hero gear.** Every hero has Weapon, Armor and Charm slots (new file `dev/src/gear.js`, built after `core.js`).
  - Main stat: weapons +% damage, armor +% HP, charms +% of both at 0.6x. Base by rarity Common 4, Uncommon 6, Rare 9, Epic 13, Legendary 18, Mythic 25, scaled up to x2 by item level (the enemy level it dropped at, capped at 250).
  - Substats (Uncommon 1, Rare 1, Epic 2, Legendary 3, Mythic 4, all different): **Lifesteal** (cap 30%), **Dodge** (cap 25% from gear, 60% overall as before), **Armor Pierce** (+% damage to bosses, elites, shielded enemies, plated stages and drone bosses; cap 60%), **Skill Haste** (ability cooldown / (1 + haste%), cap 40%, shown in the Skills tab), **Gold Find** (adds to the team's gold aura, cap 100% per hero).
  - Applied in `stats()` (after the Ascension Blessing), `ability()`, `mkAlly` (`gearAlly`: `gls`, `gdg`, `pierce`), `teamAuras` and `power()` (a small bonus for substats). `refreshAlly` updates them mid-battle.
- **Drops:** stage bosses 35% (times the fortune factor, capped x2), final bosses always (Rare or better, other bosses Uncommon or better), regular enemies 0.4% (elites 1.2%). Rarity weights 52/28/13/5.5/1.3/0.2, Epic and up boosted by +50% per Ascension. World Boss: tier 2+ gives 1 piece (Rare+), tier 6+ Epic+, tier 8+ 2 pieces, tier 10+ Legendary+.
- **Gear tab** in the hero sheet (3 slots, Change/Remove, picker sorted by score with better/weaker, Auto-equip best, Remove all). Auto-equip only uses spare gear and never takes it off another hero.
- **Gear bag** at the top of the Bag tab: slot filter, lock, salvage for gold (`(20 + 4 x iLv) x (1 + r²)`), "Salvage spare Common/Uncommon" with a second-tap confirm, Auto-equip team, and an auto-salvage setting (`S.set.gearAuto`: off, Common, Uncommon or lower, Rare or lower). The bag holds 200; drops beyond that are salvaged for gold, never lost.
- **Save changes:** new fields `S.gear` (list of `{id,s,r,L,m,x,on,lk}`), `S.gearId`, `S.set.gearAuto`, plus stats `gearFound`, `gearSalv`, `gearFull`. All have defaults; `fixGear()` (called from `fix()`) drops invalid items, makes ids unique, keeps one item per slot per hero, and returns gear on heroes that no longer exist to the bag. `u.g` is untouched. `GEAR_SLOTS`, `GEAR_RAR`, `GEAR_SUBK` are append-only index tables. Selling or feeding a hero just leaves its gear in the bag.
- New achievement **Well Armed** (fill all 3 slots on one hero: 200 gems, 3 Stat Dice), appended to `ACH`.
- Hero sheet tabs are a little tighter on phones so all six (Stats, Gear, Skills, Level, Awaken, Evolve) fit at 390px.
- Patch notes v2.9 and code GEARUP29 (200 gems, 3 Stat Dice).
- Tests: new `dev/tests/new_gear.js` (rolls, stat and battle effects, drop rates, World Boss gear, Gear tab, picker, reload, selling, bag, salvage, auto-salvage, full bag, old and broken saves, patch notes, code, iPhone 13 fit, CrazyGames build). `new_devmode.js` now waits for the game after a reload instead of a fixed 1.5 s (it failed the baseline run once under load). `new_friends.js` no longer pins the v2.8 patch.
- Claude link Version 17.

## v2.8 · 3 Dec 2026 · Better Together (friend codes)
- **Friend codes.** Every player has a code like `HG-1M8X6-17NEN`, shown in a new Friends panel on the Quests tab with Copy (and Share on phones that support it).
  - The code is the save-line id (`S.created`) in Crockford base32 (no I, L, O or U) plus a check letter. It works offline and across the website, the Claude link and CrazyGames: codes are only checked for format, never looked up.
  - Every single-character typo is caught by the check letter; O and I typed for 0 and 1 are accepted; spaces, dashes and lower case are ignored.
  - Adding a friend gives 150 gems + 1 summon ticket, once per friend, up to 10 friends (1,500 gems and 10 tickets at most). The friend gets the same when they add your code. Your own code and repeats give nothing.
  - Friend codes also work in the Settings "Redeem a code" box (normal codes and the developer code are checked first).
  - The copied message has the code and, outside CrazyGames, the share link (`shareURL()`), so CrazyGames never mentions other versions.
- New achievement **Better Together**: add 3 friends (300 gems, 1 Trait Orb). Appended to `ACH`.
- **Save changes:** new fields `S.fid` (own code) and `S.friends` (codes added), both with defaults. `fix()` regenerates `fid` from `created` when missing or invalid (random for very old saves with no `created`), and cleans `friends` (valid, unique, not your own). Nothing else in the save changes.
- Patch notes v2.8 and code FRIENDS28 (200 gems, 2 tickets).
- Tests: new `dev/tests/new_friends.js` (two players swap codes, Redeem box, typos, own code, repeats, the 10 limit, reopening, old and broken saves, patch notes button, iPhone 13 fit, CrazyGames build). Fixed `new_balance_storage.js`, which had hard-coded the v2.7 patch-notes text; it now checks `PATCH`/`PATCH_NAME`.
- Claude link Version 16.

## v2.7.1 · 2 Dec 2026 · Developer mode (owner request)
- The owner has a private developer code that goes in the normal "Redeem a code" box. It turns on developer mode, which keeps gold and gems topped up at 1T.
- Only the code's SHA-256 hash (`DEV_HASH` in `ui2.js`) is in the source, so the code isn't readable in the page or the repo. **Never write the code itself into any file, test, commit or doc.** To change it, generate a new code and replace the hash.
- While it's on:
  - `S.dev` keeps the balances from before (`fix()` validates it).
  - A red "DEV" tag shows beside the currencies.
  - Settings shows "Developer mode is on" with Turn off, which puts the old balances back. Heroes and items gained meanwhile stay.
- Players see no patch notes for it (`PATCH` stays v2.7).
- Test: `dev/tests/new_devmode.js`. Set `HG_DEV_CODE` to also test the real code.

## v2.7 · 2 Dec 2026 · Ascension Relief (owner request: players said Ascension 2 was too hard; asked for a storage item)
- **Gentler enemy growth above level 100, on campaign stages only.**
  - What changed: `sHP`/`sDMG` in `core.js` follow the old `eHP`/`eDMG` up to level 100, then grow +4.5% HP and +4.0% damage per level, instead of +6.8% and +5.7%.
  - Why: each Ascension adds 50 enemy levels, so Ascension 2's later stages needed about 20x the team power of Ascension 1's end.
  - Not affected: Normal mode (levels 1 to 100), the World Boss and the Trial Tower.
  - Result: level-150 enemies have about 3x less HP, and level-200 enemies about 9x less HP and 5x less damage.
- **Ascension Blessing:** all heroes get +15% damage and HP for each Ascension unlocked (`S.maxAsc`, capped at 10). It's applied in `stats()`, so the power shown everywhere goes up, and the battle bar shows "Blessing +X%".
- **Balance simulation** (game code, 4-hero teams, each wave won from full HP within 3 tries), showing the furthest Ascension 2 stage each team clears:
  - Mythic lv80: 2 before, 4 now.
  - Divine lv80 aw2: 4 before, 7 now.
  - Celestial lv80 aw3: 5 before, 7 now.
  - Transcendent lv80 aw4: 7 before, 10 now.
  - Normal mode results are unchanged.
- **Hero storage**, which already existed under Shop > Upgrades with gems only up to 1,000, is now easier to find and cheaper to reach:
  - It's the first panel in the Shop, with a fill bar, and can be bought with gems or gold.
  - Each buy adds +50. The gem price is 150 + 50 per buy, capped at 600. The gold price is a flat 750,000, set by the owner.
  - The cap is now 2,000.
  - The Heroes tab has a "Storage X/Y" button.
  - Summoning with full storage, including the TD crate, opens a storage window with buy buttons, "Sell heroes" and "Auto-sell settings", where it used to only show a toast.
- Patch notes v2.7 and code ASCEND27 (300 gems, 3 tickets).
- Tests: `dev/tests/new_balance_storage.js`.

## v2.6 · 2 Dec 2026 · Heroes in 3D
- **3D hero viewer (3D phase 1).** Every hero page has a 3D button (and a 3D badge on the portrait). It opens a low-poly 3D chibi of the hero, built in code from the same art parameters as the 2D portrait: skin, hair style and colour, eyes, mouth, outfit, headgear, weapons (25 kinds), wings, capes, tails, back sigils, effects and element. Evolved heroes get golden accents, energy wings and a crest, like their 2D art.
  - Drag (or arrow keys) to turn the hero; it eases into a slow spin when left alone. Idle bob, breathing, arm sway, blinking, flapping wings and swishing tails.
  - Rarity auras: a glowing ring for everyone, a light beam from Epic up, rising sparks from Mythic up, a glitch for Secret, and two drifting aurora ribbons for Primordial.
  - New file `dev/src/view3d.js`. three.js r128 loads from cdnjs only when the viewer opens. If it can't load, or WebGL is missing, the viewer shows the 2D art with a short explanation. "Show 2D art" is always one tap away.
  - Performance: about 70 to 150 meshes, pixel ratio capped at 1.5, rendering and the WebGL context are released the moment the window closes (by any route).
  - No save changes at all.
- Patch notes v2.6 and a new code, GO3D (200 gems, 5 Stat Dice).
- Tests: new `dev/tests/new_3d.js` (all 140 hero/evolved models build and render, canvas pixels not blank, frame time, drag and touch drag, 2D toggle, close stops rendering, lazy loading, CDN blocked, no WebGL, phone fit, save untouched, Claude link). The build sandbox can't reach cdnjs, so the test serves the identical three.js r128 file from `dev/tests/vendor/three-r128.min.js` (npm three@0.128.0) at the cdnjs URL. `new_share.js` and `new_crazygames.js` now check the current patch notes instead of the v2.5.3 text.

## v2.5.3 · 1 Dec 2026 · Share Your Pulls
- Fixed the Summon banner and Beginner's Path text, which still said "10 rarities, from Common to Secret". It now counts the rarities itself (11, up to Primordial).
- CrazyGames preview videos (`dev/dist/videos`, made with `dev/tests/promo_video.js` from real gameplay), plus a 1080x1620 portrait cover used as the video's first frame.
- **Share this pull** appears after any Legendary or better summon, and every hero's page has a Share button. They draw a 1080×1350 picture card: the hero art, rarity, name, element, role, power, trait, stars, and "Play free: klavsgs.github.io/HollowGate".
  - **Share** opens the phone's share sheet (on phones that support it).
  - **Save picture** works on the website and CrazyGames. Downloads are blocked on the Claude link, so it shows a press-and-hold hint instead.
  - **Copy message** copies a short message with the link.
- A new achievement, Show Off (+150 gems), and a share count `S.st.shares`.
- **CrazyGames version** (`dev/dist/crazygames/index.html`):
  - Uses the CrazyGames SDK v3: init, loading and gameplay events, mute, and a happytime celebration for Transcendent pulls and up.
  - Saves go to the CrazyGames Data module, so they follow the player's CrazyGames account, and to the browser.
  - No links to or mentions of other versions. The share link points to CrazyGames.
  - If the SDK is blocked or missing, the game still runs.
- Patch notes now take their name and button from `PATCH_NAME` and `PATCH_GO`.

## v2.5.2 · 1 Dec 2026 · Website launch
- Hollowgate is now a website: https://klavsgs.github.io/HollowGate/ on GitHub Pages. Anyone can play without a Claude account. It has icons and a web manifest, so it can be added to a phone's Home Screen.
- The Claude link shows a "Hollowgate is now a website!" bar with Open the website, Copy my save code and Hide. Settings has a "Play on the website" section. Neither shows on the website.
- The Settings save text no longer mentions the removed Export button.
- The repo now holds the full source (`dev/src`), the builds (`dev/build.py`) and the full test suite (`dev/run_tests.sh`), plus a new upgrade test and the daily update runbook.

## v2.5.1 · 26 Nov 2026 · Move saves between devices
- Added the "Move save" window, with compressed `HG2-` save codes and a preview with warnings before loading.
- An "I have a save code" button on the welcome screen, and a one-time notice for devices without cloud save.

## v2.5 · 26 Nov 2026 · The Primordial Update
- Instant roll for traits and stats.
- Goldie traits up to Golden (+125% cash, and a 4th Goldie).
- Primordial rarity, and 11 new heroes including 3 Primordials. Code INSTANT25.

## v2.0.1 · 26 Nov 2026 · Save safety
- Progress-aware cloud sync, automatic backups and restore prompts.

## v2.0 · 25 Nov 2026 · The Awakening Update
- World Boss, Trial Tower, elements and synergies, Awakening, Element Mastery, Spotlight banner, star missions and the Beginner's Path.
- 11 new heroes, plus effects and sound.

## v1.3 · Tower Defense patch
- Tower Defense mode, and a fix for the cash exploit.
