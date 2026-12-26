# Hollowgate: release and save-system notes

Live game: https://claude.ai/artifact/XeYCJ5j5TVpqap6NKQbC5r (shared "Anyone with the link")
Private preview for checking a release before it goes live: https://claude.ai/artifact/Bkq8yeQkAQX9MbJTZVZpem (has its own separate save)
Website (live 1 Dec 2026): https://klavsgs.github.io/HollowGate/ on GitHub Pages (repo `klavsgs/HollowGate`). Anyone can play without a Claude account. See "Website version" below.

## Daily updates (set up 1 Dec 2026)
- A scheduled task, "Hollowgate update (3 a day)", runs at 05:17, 13:17 and 21:17 London time in the cloud with automatic approval and sends a push notification when each run finishes. (Once a day until 14 Dec 2026; the owner then asked for as many updates as their weekly usage allows while staying under about 90%, and chose 3 a day. If usage runs too high or low, change the number of runs.)
- Each run clones github.com/klavsGS/HollowGate, follows `dev/RUNBOOK.md`, builds the next item from `dev/ROADMAP.md`, and runs the full test suite (`bash dev/run_tests.sh`, including the previous-release upgrade test).
- Only on PASS does it push to `main` (which updates the website) and publish to the live Claude link.
- The owner chose straight-to-live after full testing. The preview link is now an optional sandbox.
- The repo is the source of truth for code, tests, changelog and roadmap. Pending work goes to a `wip/<date>` branch if the tests fail.
- v2.5.2 shipped 1 Dec 2026: the website notice went live on the Claude link (Version 10), and the repo got the full source and tests.
- v2.5.3 "Share Your Pulls" shipped on 1 Dec 2026 (Claude link Version 11):
  - Share cards: after a Legendary or better pull, and on every hero.
  - Show Off achievement.
  - CrazyGames version built.
- v2.6 "Heroes in 3D" shipped on 2 Dec 2026 (Claude link Version 13): the 3D hero viewer, 3D phase 1 (`dev/src/view3d.js`). three.js r128 is lazy-loaded from cdnjs with a 2D fallback; no save changes. Next 3D step is the summon reveal (phase 2), which can reuse `build3D`.

## Versions
- v7.7 "Flinch" (live 26 Dec 2026, website and Claude link seq 64; capabilities `db`, `user` and `downloads` carried over): 2D flinch on the Defense map in tdui.js (`tdFlinch`, `tdFlinchAt`, `tdFlinchSplat`, state in the WeakMap `tdFL`), `bxDefShot` in bestiary.js. Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v7.6 "Name Plates" (live 25 Dec 2026, website and Claude link seq 63; capabilities `db`, `user` and `downloads` carried over): Arena name plates in arena.js (`arGhostPlate` from the ghost's seed and heroes, `arMyPlate`, `arPlateHTML`, `arVsHTML`). Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v7.5 "Frame It" (live 24 Dec 2026, website and Claude link seq 62; capabilities `db`, `user` and `downloads` carried over): profile frames in profile.js (`PF_FR` append-only and stored by id, `profFrame`, `pfrWrap`, `profSetFrame`). New save field `S.prof.f` (default `'none'`, `fixProf()` keeps valid-looking ids). 2 titles appended to `PT` (`bxm`, `shiny`). Details in `dev/CHANGELOG.md`.
- v7.4 "Shiny Hunts" (live 23 Dec 2026, website and Claude link seq 61; capabilities `db`, `user` and `downloads` carried over): Shiny stamps in bestiary.js (`bxShinyStamp` from `bxKill`, `bxShinyRw`, `bxShinyHTML`). New save field `bxs` (append-only list of stamped `BX` ids, `bxsDefaults()` + `fixBxs()` in `fix()`). 1 achievement appended (bx4). Details in `dev/CHANGELOG.md`.
- v7.3 "Crossfire" (live 23 Dec 2026, website and Claude link seq 60; capabilities `db`, `user` and `downloads` carried over): monster shots on the Defense map, `tdMsTick`/`tdMsFire`/`tdMsDraw` in tdui.js (timers in a WeakMap, display only), `td3MonShot` and the pool `td3.p3m` in td3d.js, shot kind `glob` in proj3d.js. No save changes. Details in `dev/CHANGELOG.md`.
- v7.2 "Pet Watch" (live 23 Dec 2026, website and Claude link seq 59; capabilities `db`, `user` and `downloads` carried over): `tdPlan(..., pet)`/`tdBuyer(units, pet)`/`tdPlanPet()` in recpower.js count the companion's passive and cash in the Defense hint; `tdPetTap`/`tdPetTimer`/`tdPetHintNote` in tdui.js. No save changes. Details in `dev/CHANGELOG.md`.
- v7.1 "Bounty Board" (live 22 Dec 2026, website and Claude link seq 58; capabilities `db`, `user` and `downloads` carried over): Bestiary lore (`BX_LORE`) and one-time bounties (`bxBounty`, `bxClaim`) in bestiary.js. New save field `bxb` (append-only list of claimed `BX` ids, `bxbDefaults()` + `fixBxb()` in `fix()`). 1 achievement appended (bx3). Details in `dev/CHANGELOG.md`.
- v6.9 "Guard Duty" (live 22 Dec 2026, website and Claude link seq 56; capabilities `db`, `user` and `downloads` carried over): the companion in Tower Defense, `tdPetNew`/`tdPetTick`/`tdPetDo`/`tdPetMend` in td.js (`T.pet`, null without `opt.pet`), display in tdui.js (`tdPetIntel`, `tdPetSide`, `tdPetDraw`, `tdPetFx`). No save changes. Details in `dev/CHANGELOG.md`.
- v6.7 "Trick Charge" (live 21 Dec 2026, website and Claude link seq 54; capabilities `db`, `user` and `downloads` carried over): `petCharge`/`petRingHTML`/`petRingTick` in pettrick.js (read-only on the trick timer), the 3D glow `b3.pet.glow`; 3D battle shadows now sized in model units. No save changes. Details in `dev/CHANGELOG.md`.
- v6.6 "Den Visits" (live 21 Dec 2026, website and Claude link seq 53; capabilities `db`, `user` and `downloads` carried over): any owned pet in the Pets window den (`petView` and helpers in `petden.js`, session-only `petViewK` in pets.js); `hasWebGL()` now probes once and frees the context. No save changes. Details in `dev/CHANGELOG.md`.
- v6.5 "Pet Tricks" (live 20 Dec 2026, website and Claude link seq 52; capabilities `db`, `user` and `downloads` carried over): `dev/src/pettrick.js` (after pets.js; `PET_TRICK` keyed by pet key, append-only) hooked into `step()` (`petTrick`) and `hit()` (`petCrit`) in core.js behind `typeof` guards. No save changes. Details in `dev/CHANGELOG.md`.
- v6.4 "Wild Friends" (live 20 Dec 2026, website and Claude link seq 51; capabilities `db`, `user` and `downloads` carried over): 5 pets appended to `PETS` (`hog`, `otter`, `beetle`, `whale`, `ray`, new species with `petSVG` art and `makePet3D` builders) and achievement `pt4`. No save changes. Details in `dev/CHANGELOG.md`.
- v6.3 "Pet Den" (live 20 Dec 2026, website and Claude link seq 50; capabilities `db`, `user` and `downloads` carried over): `dev/src/petden.js` (`buildPetDen`, `petDenStart`, `petDenWire`, after pet3d.js) shows the companion in 3D in the Pets window and the Rare+ hatch reveal in 3D. Only new setting `S.set.p3d` (default on, `fix()` keeps it boolean). Details in `dev/CHANGELOG.md`.
- v6.2 "Know Your Foes" (live 19 Dec 2026, website and Claude link seq 49; capabilities `db`, `user` and `downloads` carried over): the 3D Bestiary in `dev/src/bestiary.js` (loaded before ui1.js). New save field `bx` ({entry id: defeats}, `bxDefaults()` + `fixBx()` in `fix()`); entry ids in `BX` are stored in saves, never rename or reuse. `bxSee`/`bxKill` hooked into `mkEnemy`, the battle kill, `tdSpawn` and the Defense kill. 2 achievements appended (bx1, bx2). Details in `dev/CHANGELOG.md`.
- v6.1 "Side by Side" (live 19 Dec 2026, website and Claude link seq 48; capabilities `db`, `user` and `downloads` carried over): pets on the 3D field. `dev/src/pet3d.js` (`makePet3D`, one builder per pet species) used by battle3d.js (`b3PetSync`, the companion on the 2D pet's spot) and td3d.js (`td3PetSpot`/`td3PetTick`, by the base). Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v6.0 "Ready to Defend" (live 19 Dec 2026, website and Claude link seq 47; capabilities `db`, `user` and `downloads` carried over): recommended power for Defense in `recpower.js` (`tdPlan`, `tdBuyer`, `tdWaveHP`, `REC_TDC` fitted with `dev/sim/td.js`), shown by `tdRecIntel`/`tdRecNext` in tdui.js. Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v5.9 "Sharp Shots" (live 18 Dec 2026, website and Claude link seq 46; capabilities `db`, `user` and `downloads` carried over): 3D projectiles in `dev/src/proj3d.js` (`p3Fire`/`p3Update`, pooled, capped by `P3_MAX`/`TD3_MAXP`), used by battle3d.js and td3d.js. Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v5.8 "Measure Up" (live 18 Dec 2026, website and Claude link seq 45; capabilities `db`, `user` and `downloads` carried over): recommended power for the Gauntlet (`recGt`, `gtReach`) and the Rift Lord (`recRift`) in `recpower.js`, fitted with the new `dev/sim/` harness. Display only, no save changes. Details in `dev/CHANGELOG.md`.
- v5.7 "Tide & Ember" (live 18 Dec 2026, website and Claude link seq 44; capabilities `db`, `user` and `downloads` carried over): 6 heroes appended to `CH` (ids 96-101) and the `trident` weapon art value. `NEW_BATCHES` (data.js, append only) holds every hero batch, `NEW_BATCH` is the last; `achVal('newSeen')` = batch 1, `newSeen2` = batch 2. No save changes. Details in `dev/CHANGELOG.md`.
- v5.6 "Hold the Line" (live 17 Dec 2026, website and Claude link seq 43; capabilities `db`, `user` and `downloads` carried over): Balance pass part 3. `TD_EASE` (td.js) eases each Tower Defense map's final boss (HP, stun, guards) and the wave 10/20 bosses on maps 2 to 5; a Bosses line in the Defense lobby and a boss warning in the next-wave panel (display only). No save changes. Details in `dev/CHANGELOG.md`.
- v5.5 "Fair Climb" (live 17 Dec 2026, website and Claude link seq 42; capabilities `db`, `user` and `downloads` carried over): Balance pass part 2. `TRIAL_EASE`/`trialEase` (core.js) ease Trial Tower boss floors 40, 80, 100, 140, 150 (boss, Elite escort and summons); the recommended-power hint in `dev/src/recpower.js` (display only). No save changes. Details in `dev/CHANGELOG.md`.
- v5.4 "Defense in 3D" (live 17 Dec 2026, website and Claude link seq 41; capabilities `db`, `user` and `downloads` carried over): the optional 3D Tower Defense map, `dev/src/td3d.js` (3D phase 4, all phases done). Only new setting `S.set.td3d`. Details in `dev/CHANGELOG.md`.
- v5.3 "Smoother Path" (live 16 Dec 2026, website and Claude link seq 40; capabilities `db`, `user` and `downloads` carried over): the Balance pass. `BOSS_EASE` (core.js) eases the Tidewalker, Overseer Mk. IX and Hollow King guards in the campaign only; Rally (+8% per defeat in a row, up to +40%, session only) in ui1.js. Only new record `S.st.rallyWins`. Details in `dev/CHANGELOG.md`.
- v5.2 "Monsters in 3D" (live 16 Dec 2026, website and Claude link seq 39; capabilities `db`, `user` and `downloads` carried over): real 3D monsters in the 3D battle view, `dev/src/monster3d.js` (`makeMonster3D`, loaded before `battle3d.js`). No save changes. Details in `dev/CHANGELOG.md`.
- v5.1 "Keep It Safe" (live 16 Dec 2026, website and Claude link seq 38; seq 37 was the capability declaration, same page as v5.0): the Claude link now declares `db`, `user` **and `downloads`** (added with `declare_capabilities` before the publish). Share cards save through `claude.use('downloads')` there; Save as a file for save codes and a Last backup line in Move save. Only new records `S.st.saveFiles`, `S.st.backupAt`. Also fixed the random-hatch flake in `new_pets.js`. Details in `dev/CHANGELOG.md`.
- v5.0 "Quick Hands" (live 15 Dec 2026, website and Claude link Version 36, seq 36; capabilities `db` and `user` carried over): Train team and one-tap level up in `dev/src/train.js` (loaded before ui1.js), smarter hero search and sorts, Teams/Train on the Battle tab. Only new settings `S.set.trG`, `trL`, `hs` and the record `S.st.trained`. Two full runs failed on load-dependent checks before the passing one (`new_dungeon` defeat/Leave, `new_gear` auto-equip, both pass alone; and a drop timing check in the new test, now fixed). Details in `dev/CHANGELOG.md`.
- v4.9 "Make Your Name" (live 15 Dec 2026, website and Claude link Version 35, seq 35; capabilities `db` and `user` carried over): profile card and titles in `dev/src/profile.js` (loaded before ui1.js because `fix()` uses `PTM`). New save field `prof` (`profDefaults()` + `fixProf()` in `fix()`); `PT` titles are append-only and stored by id. 1 achievement appended (pf1). Details in `dev/CHANGELOG.md`.
- v4.8 "Season Boost" (live 15 Dec 2026, website and Claude link Version 34, seq 34; capabilities `db` and `user` carried over; owner request): Season XP from playing through `track()` (`SS_PLAY`, 300 a day, `S.ss.pd`/`pdy`), because quests alone left players on tier 0. Instant mutation roll with Undo (`u.pm`, `S.set.arM`). Details in `dev/CHANGELOG.md`.
- v4.7 "The Gauntlet" (live 15 Dec 2026, website and Claude link Version 33, seq 33; capabilities `db` and `user` carried over): Endless Waves and Boss Rush in `dev/src/gauntlet.js`. New save field `gt` (`gtDefaults()` + `fixGt()` in `fix()`); `GT_MS` milestones are append-only and stored as counts. Rewards are granted per wave, and a run open when the page closed is recorded on the next visit (`S.gt.cur`). 2 achievements appended (gt1, gt2). Details in `dev/CHANGELOG.md`.
- v4.5 "Season Pass" (live 14 Dec 2026, website and Claude link Version 31, seq 31; capabilities `db` and `user` carried over): free monthly pass in `dev/src/season.js`. New save field `ss` (`ssDefaults()` + `fixSeason()` in `fix()`); the season id is the local month, and a new month gives unclaimed rewards automatically before resetting. `SS_THEMES` (12) and `SS_RW` (30) are indexed by month and tier. 1 achievement appended (ss1). Details in `dev/CHANGELOG.md`.
- v4.6 "Battle in 3D" (live 14 Dec 2026, website and Claude link Version 32, seq 32; capabilities `db` and `user` carried over): optional 3D battle view in `dev/src/battle3d.js` (3D phase 3), off by default, 3D button on the battlefield and a Settings switch. Only new save field: `S.set.b3d`. Also fixed flaky reload/drop checks in `new_gear.js`, `new_forge.js`, `new_pets.js` and the v4.5-specific patch button check in `new_season.js`.
- v4.4 "Hatchlings" (live 13 Dec 2026, website and Claude link Version 30, seq 30; capabilities `db` and `user` carried over): pets and companions in `dev/src/pets.js`. New save field `pet` (`petDefaults()` + `fixPet()` in `fix()`), eggs are `S.items.egg`. `PETS` and `PET_RAR` are append-only and stored by key. The companion's bonus goes through `teamAuras`. 3 achievements appended (pt1-pt3). Details in `dev/CHANGELOG.md`.
- v4.3 "Wildwood & Storm" (live 12 Dec 2026, website and Claude link Version 29, seq 29; capabilities `db` and `user` carried over): New Heroes banner for the latest batch, `NEW_BATCH` in data.js (now ids 90-95). `S.banner` may be `'new'` (older pages fall back to Standard). 2 achievements appended (nw1, nw2). No new save fields. Details in `dev/CHANGELOG.md`.
- **Claude link status (11 Dec 2026):** back in step with the website. v4.2 was published with the artifacts server's `publish_files` (Claude link Version 28, seq 28); capabilities `db` and `user` carried over. The 10 Dec note (Claude link stuck on v3.5 because the old publish tool wanted the whole live source read first) no longer applies with the artifacts server tools.
- v4.2 "Summoned in 3D" (live 11 Dec 2026, website and Claude link Version 28): 3D phase 2, the 3D summon reveal in `playCut` (ui2.js) using `build3D(T3,u,wrap,{intro})`. New save field `set.cut3d` (default true, repaired in `fix()`). Details in `dev/CHANGELOG.md`.
- v4.1 "The Arena" (live on the website 10 Dec 2026): `dev/src/arena.js`. New save field `ar` (defaults + `fixArena()` in `fix()`); 3 achievements appended to `ACH`. Details in `dev/CHANGELOG.md`.
- v3.4 "Living Heroes" (live 9 Dec 2026, Claude link Version 24): 2D model upgrade in `art.js` (breathing, blinking, a weapon pose per role, glints and motes; animated art only except the pose) and role attack/hit/cast animations in `ui1.js`. No save changes. Details in `dev/CHANGELOG.md`.
- v3.3 "Bloodlines" (live 8 Dec 2026, Claude link Version 23): 8 traits appended to `TR` with new battle-only fields `ls`/`dg`/`pc`/`hs` (`traitAlly()` in core.js). No save changes. Older pages (v3.2 and before) reroll trait keys they don't know if they ever load a newer save. Details in `dev/CHANGELOG.md`.
- v3.2 "Daily Dungeons" (live 7 Dec 2026, Claude link Version 22): `dev/src/dungeon.js`. New save field `dg` (defaults + `fixDg()` in `fix()`); 3 achievements appended to `ACH`. Details in `dev/CHANGELOG.md`.
- v3.1 "Winter Festival" (live 6 Dec 2026, Claude link Version 21): seasonal event in `dev/src/event.js` (1 Dec to 6 Jan, off by itself). New save field `ev` (defaults + `fixEv()` in `fix()`); winter heroes appended to `CH` with `ev:'winter'` (kept out of `byRarity`). Details in `dev/CHANGELOG.md`.
- v3.0 "The Forge" (live 5 Dec 2026, Claude link Version 20): Gear phase 2 (upgrades, substat rerolls, gear sets, Trial Tower gear). New optional item fields `u`, `t`, `p`, validated in `fixGear()`. Details in `dev/CHANGELOG.md`.
- v2.9 "Armed and Ready" (live 4 Dec 2026, Claude link Version 17): hero gear (`dev/src/gear.js`). New save fields `gear`, `gearId`, `set.gearAuto` (defaults + `fixGear()` in `fix()`). Details in `dev/CHANGELOG.md`.
- v2.8 "Better Together" (live 3 Dec 2026, Claude link Version 16): friend codes on the Quests tab. New save fields `fid` and `friends` (defaults + `fix()`). Details in `dev/CHANGELOG.md`.
- v2.7 "Ascension Relief" (live 2 Dec 2026, owner request after players said Ascension 2 was too hard):
  - Campaign enemies grow more slowly above level 100.
  - Ascension Blessing: +15% damage and HP per Ascension unlocked.
  - Hero storage: buy with gems, or a flat 750,000 gold (the owner's price). +50 per buy, up to 2,000. It's the first panel in the Shop and the window that opens when storage is full.
  - Details are in `dev/CHANGELOG.md`.
- v2.6 "Heroes in 3D" (live 2 Dec 2026, made by the first daily update): a 3D hero viewer built with three.js r128.
- v1.3: Tower Defense patch, cash exploit fix.
- v2.0 (25 Nov 2026), the Awakening Update: World Boss, Trial Tower, elements and synergies, Awakening, Element Mastery, Spotlight banner, star missions, Beginner's Path, 11 new heroes, effects and sound.
- v2.0.1 (26 Nov 2026), save safety fix (below). No gameplay changes.
- v2.5 (live 26 Nov 2026, 15:30), the Primordial Update:
  - Instant roll for traits (target a tier or an exact trait, stop on a higher tier, keep the best if out of orbs) and for stats (one or all stats to a grade; only improvements count).
  - Goldie traits rolled with Trait Orbs: Thrifty 45%, Savvy 30%, Investor 16%, Tycoon 7%, Golden 2%. Golden gives +125% cash, 25% cheaper, and a 4th Goldie.
  - Primordial rarity (index 10, base 0.0008%, power 200 vs Secret 110).
  - 11 new heroes, including 3 Primordials.
  - Code INSTANT25.
- v2.5.1 (live), moving saves between devices:
  - "Move save" window, opened from the footer, Settings, or "I have a save code" on the welcome screen.
  - Compressed save codes (`HG2-` + deflate-raw + base64url, about 2.5k characters for 80 heroes). They survive line wrapping, and old export codes still load.
  - Before loading, a preview compares the code with the current save and warns if the code is older or smaller. The replaced save is kept as a backup.
  - A one-time inline notice on the Battle tab when the device has no cloud save.
  - Settings' old Export and Import buttons were replaced by "Move save to another device".
  - PATCH is still 'v2.5', so the patch notes don't pop up again.
- Source fix waiting for the next Claude-link release: the Settings save text no longer mentions the removed Export button. The website package already has it.
- v2.5.2 (live 1 Dec 2026), website notice:
  - On the Claude link only, a Battle-tab bar says "Hollowgate is now a website!" with three buttons: Open the website, Copy my save code (opens Move save) and Hide.
  - Hiding stores `hollowgate-v3-webtip`. The bar shows for everyone on the Claude link, cloud on or off, and replaces the move-save notice until hidden.
  - Settings gets a "Play on the website" row with the address, Open and Copy link.
  - The build flag `ON_SITE` keeps both off on the website: `build.py` sets it false and `build_site.py` sets it true.
  - The website build only gains inert code from this, so it doesn't need re-uploading for this change.
  - Tests: `webtest.js` plus the full regression suite passed.

## Release rule
- Until 1 Dec 2026, every feature update went to the private preview link first and went live only after the owner said go.
- From 1 Dec 2026, the owner chose daily updates that go straight to live, but only after the full test run passes with no errors.
- Every release goes to both the website (git push) and the Claude link (Artifact publish).

## Website version (1 Dec 2026)
- Why: the owner wanted Hollowgate as a website "like Ricochet". Ricochet is itself a Claude artifact link with a username leaderboard, not external hosting. On a Claude link, people outside the owner's account hold only `view` access: signed-in outsiders can read shared data but not write (no cloud save, no leaderboard posts), and signed-out visitors get no data at all. The owner chose a real website so anyone can play.
- Package: `hollowgate-website.zip`, which unzips to `index.html`, `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` and `site.webmanifest`. Built by `hg3/build_site.py` from the same sources as the artifact. It's a full HTML document with the same base CSS the artifact frame adds, a description, icons, and a web manifest for Add to Home Screen. It also calls `navigator.storage.persist()`.
- No Claude runtime on the website, so saves live in each browser (`hollowgate-v3` keys as above), and save codes move them. The website and the Claude link are separate addresses with separate saves. Players move over once: copy a code on the Claude link, then use "I have a save code" on the website.
- Host: GitHub Pages (free, public repo, no badge). Live address: https://klavsgs.github.io/HollowGate/ (the path is case-sensitive). `SITE_URL` in `ui1.js` holds it. Netlify Drop is the quicker alternative, but new free projects there start private and show a "Powered by Netlify" badge.
- Setup used: a public repo, the six files uploaded (not the folder) and committed. Then Settings > Pages > Build and deployment, with Source "Deploy from a branch", `main` and `/ (root)`, and Save.
- Updating: in the repo, Add file > Upload files, drop in the new files, then Commit changes. Live within about 10 minutes. Players' saves stay because the address doesn't change.
- If GitHub gets connected to Claude later, updates could be pushed straight to the repo.
- Safari on iPhone can clear a website's storage if the site isn't opened for about a week. Adding it to the Home Screen avoids that, and save codes are the backup.
- Tested on 1 Dec 2026 (`sitetest.js`): served over http with no Claude runtime.
  - Icons and manifest load.
  - Progress is kept after reopening.
  - A 90-hero save code from the Claude link loaded on an iPhone-sized website identically.
  - Nothing overflows on phones, and there were no errors.
- The live page was checked from here on 1 Dec 2026: the title and description match. The build environment can't load github.io directly, so it can't run browser tests against the live site.

## CrazyGames (prepared 1 Dec 2026)
- Each release builds `dev/dist/crazygames/index.html`. The owner drags that single file into the CrazyGames Developer Portal (developer.crazygames.com); the portal refuses zip files. Download link: https://github.com/klavsGS/HollowGate/raw/main/dev/dist/crazygames/index.html
- Cover images: `dev/dist/covers` (1920x1080, 800x1200, 800x800), made with `dev/tests/covers.js`.
- The build uses CrazyGames SDK v3:
  - Init, loading, gameplayStart/Stop on menus, mute, and happytime for Transcendent pulls and up.
  - Data module saves, which sync to the player's CrazyGames account. Tick "Progress Save" when submitting.
  - No links to or mentions of the website or Claude link, per their cross-promotion rule.
  - The game still runs if the SDK is blocked.
- How it works:
  - Basic Launch is about a 2-week test with no money.
  - If the numbers are good, they invite the game to Full Launch, where SDK ads earn a share.
  - Ads are on the roadmap under "Waiting on the owner".
- The owner may be under 18. Payouts need a parent or guardian.

## Who gets cloud save (why progress can stay on one device)
- Cloud save needs the platform's `db` and `user` capabilities, and writing needs `interact` (Contributor) access or above.
- `user` only identifies people signed in to Claude who are in the owner's organization or were invited to the artifact as guests.
- Per the platform's access rules, every signed-in visitor from outside the organization, by public link or email invitation, holds only `view` and can't write data. The one exception is someone invited as an Editor by email. Signed-out visitors get no data.
- So for friends, the game falls back to saving in that browser only. School and home are separate saves, and school computers may also wipe browser data on sign-out.
- Fix for them: the save code from v2.5.1. Copy it before leaving, then load it on the other device.
- An earlier note here said inviting a friend by email would give them cloud save. That's wrong unless they're invited as an Editor.

## How updates reach players
- A publish replaces the page. Players already in the game keep the old version until they refresh or reopen.
- The old version keeps autosaving (every few seconds locally, and to the cloud about every 45 seconds and whenever the tab is hidden).
- On the next open, the new version loads that save and adds the new fields. Nothing has to be moved by hand, and the owner can't trigger saves on players' devices.
- Players should close any extra tabs of the old version, because an old tab can still write its older copy.

## Where saves live
- Browser: localStorage key `hollowgate-v3`. Backups go in `hollowgate-v3-best` (biggest save this browser has seen) and `hollowgate-v3-prev` (the save that was replaced last). `hollowgate-v3-movetip` and `hollowgate-v3-webtip` mark that the one-time notices were seen.
- Cloud (signed-in players with access): `data/users/<id>/hollowgate`, plus the backup `data/users/<id>/hollowgate-best`. These are private to each player, so the owner can't read them.
- New heroes must always be appended to the hero list. Saves store heroes by list position.

## Sync rules (v2.0.1)
- Each save line is identified by its `created` time.
- Same save on two devices: the copy saved most recently before this visit wins.
- Different saves: the one with more progress wins (play time + 60 per summon + 30 per hero).
- A deliberate reset or import sets `forceAt`, so it wins and the old save isn't offered back.
- A restore prompt appears whenever a backup is a clearly bigger, different save. Settings has a "Save backups" list for manual restores.

## Incident, 26 Nov 2026
Players reported losing heroes and progress after v2.0. The v2.0 migration itself was verified with authentic v1.3 saves (browser-only, cloud, and new device) and kept everything.

The cause was the older sync rule: "the device opened last wins". The game saved on startup before checking the cloud, so whichever device opened last always overwrote the cloud. This caused two failures:
- A device that had started a fresh game while its cloud connection was down overwrote the real cloud save once the connection worked.
- A player using two devices lost progress made on one whenever they opened the other.

Fixed in v2.0.1. Progress already overwritten everywhere before the fix can't be recovered, because no backups existed before v2.0.1.

## Report, 26 Nov 2026 evening
Friends found their progress gone when switching between school and home. Cause: no cloud save for public-link players (see above), so each computer had its own save. Addressed in v2.5.1 with save codes.
