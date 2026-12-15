# Hollowgate roadmap

The daily update takes the first unchecked item in "Next up". Reorder it when something matters more, such as bugs, player feedback from the owner, or a seasonal event. Tick items off with the version that shipped them.

## Next up
- [ ] **Profile card and titles.** Shows your best hero, achievements and stats.
- [ ] **Quality of life.** Team presets, bulk upgrade, and search and sort in Heroes. (Gear bulk sell and auto-sell up to Legendary shipped in v3.4.1.)
- [ ] **Share card Save on the Claude link.** The artifact platform says plain download links do nothing for viewers there; the share card's Save would need the `downloads` capability (`window.claude.downloads.save`). Add it carefully: a publish must keep `db` and `user`. Website and CrazyGames are unaffected.
- [ ] **3D monsters.** Replace the 3D battle's cut-out enemy figures with real low-poly models built in code, a few body types by `kind` (slime, beast, golem, knight/skeleton, flyer, serpent), coloured by `hue`, with elite and shiny looks and bigger bosses.
- [ ] **Balance pass.** Simulate progress speed per stage and smooth any walls.
- [ ] **3D Tower Defense map (3D phase 4).**

## Waiting on the owner
- [ ] **CrazyGames Full Launch prep** (only after the owner says CrazyGames moved the game to Full Launch): rewarded ads through the SDK (watch an ad to get a free summon ticket, a few times a day), a midgame ad between stages at most every 3 minutes, and `reportGameCompletedPercentage` from stage progress.

## Done
- [x] v4.8 (15 Dec 2026, owner request): Season Boost. Season XP from playing (300 a day) after the owner reported the pass gave no levels; instant mutation roll with Undo.
- [x] v4.7 (15 Dec 2026): The Gauntlet. Endless Waves and Boss Rush on the Battle tab with carry-over health, rewards paid as you go (80 gems a day), milestones for new bests, top-5 records per mode, start further in, 2 achievements. Ideas for later: weekly modifiers, a shared leaderboard.
- [x] v4.6 (14 Dec 2026): Battle in 3D (3D phase 3). An optional 3D battle view: heroes fight as their 3D models (attack, hit, fall, victory), enemies as 3D cut-out figures, Arena ghosts as 3D heroes; the 3D button and a Settings switch, off by default, lazy three.js, pauses when hidden, half rate and then off on slow devices, full 2D fallback. Also fixed the flaky `new_gear.js` test (two causes). Ideas for later: real 3D monsters (now in Next up), 3D projectiles, pets on the 3D field.
- [x] v4.5 (14 Dec 2026): Season Pass. A free monthly pass on the Quests tab with a theme per month, 30 reward tiers and Bonus Chests, filled by Season XP from daily quests, the daily bonus, the login, dungeon quests, achievements and expeditions; unclaimed rewards are given automatically when the month ends; 1 achievement. Ideas for later: a seasonal skin as the top reward, weekly season challenges.
- [x] v4.4 (13 Dec 2026): Hatchlings, pets and companions. 13 pets in 4 rarities from Pet Eggs (bosses, daily bonus, gold seller, a free first egg), one companion boosts the whole team in every battle except Tower Defense, levels to 10 from duplicates or gold, follows the team on the field, 3 achievements. Ideas for later: pets in 3D, a Tower Defense pet, pet evolutions, seasonal pets.
- [x] v4.3 (12 Dec 2026): Wildwood & Storm, the New Heroes banner for the v4.0 heroes (50% rate up at Mythic to Transcendent, collection row, Index NEW tags, 2 achievements). `NEW_BATCH` makes the next batch a one-line change. Idea for later: a new batch of heroes (Secret/Primordial or the thin roles) to rotate onto the banner.
- [x] v4.2 (11 Dec 2026): Summoned in 3D (3D phase 2). Legendary+ cutscenes, evolutions and Monarch show the 3D model spinning in with a Victory pose; drag and tap; Settings switch; full 2D fallback. Also fixed the dark Continue button. Ideas for later: a 3D reveal for the 3 best heroes of a x10, and a 3D intro for Arena opponents.
- [x] v4.1 (10 Dec 2026): The Arena. Ghost teams matched to your strength (Easy/Even/Hard), 7 ranks with rank protection, 5 fights a day, weekly rank rewards, 3 achievements. Ideas for later: an Arena shop, a seasonal title for Champions, ghosts with their real abilities.
- [x] v3.4 (9 Dec 2026): Living Heroes, the 2D model upgrade. Breathing and blinking in the animated art, a weapon pose per role, blade glints and caster motes, attack moves per role, hit reactions and element-coloured casts in battle; every hero checked. Ideas for later: enemy idle/attack variety, a death animation, and evolved-only weapon effects.
- [x] v4.0 (10 Dec 2026, overnight): 6 new heroes (Mythic to Transcendent) and Rift Expansion (Merchant room, weekly omens, 2 mysteries), Expeditions Finish now.
- [x] v3.8 (10 Dec 2026, overnight): Rift heroes (3 Rift Shop exclusives), Index says where undiscovered heroes come from.
- [x] v3.7 (10 Dec 2026, overnight): Expeditions (timed missions for spare heroes on the Quests tab).
- [x] v3.6 (10 Dec 2026, overnight): Hollow Rift roguelike mode (branching map, carry-over HP, 26 relics, Rift Shop, keys).
- [x] v3.5 (9 Dec 2026, owner request): Heroes Reborn. Every hero's 3D model rebuilt (cel shading, outlines, painted blinking faces, real hair, outfits, detailed weapons, cloth capes, poses), Team in 3D, See in 3D after Legendary+ pulls.
- [x] v3.4.1 (9 Dec 2026, owner request): Quick Sell. Bulk sell spare gear by rarity (two-tap confirm, keeps locked, worn and forged gear), auto-sell up to Legendary with "keep drops that upgrade my team", single sells that keep the list's scroll position.
- [x] v3.3 (8 Dec 2026): Bloodlines, the new traits batch. 8 traits appended (Thirsty, Elusive, Piercing, Spellweaver, Vampiric, Phantom, Archmage, Mythic Dragonheart) bringing lifesteal, dodge, armor pierce and skill haste to traits; tier odds unchanged; Traits page marks new ones; 2 achievements. Idea for later: a "Trait Lock" item or a trait-transfer between duplicates.
- [x] v3.2 (7 Dec 2026): Daily Dungeons. Six element dungeons by weekday (all on Sunday), each with its own loot (gear, orbs, shards, dice, gold and tomes, mixed), 15 tiers that open as you clear, 3 clears a day (only wins use a try), daily and weekly dungeon quests, 3 achievements. Idea for later: a dungeon-only hero or a weekly "Dungeon Master" leaderboard of best tiers.
- [x] v3.1 (6 Dec 2026): Winter Festival. Snow on the stages, Snowflakes from battles (400 a day), a 24-gift festive calendar, the festival shop, and the Winter banner with Holly Frostbell (Legendary) and Borealis (Mythic). On 1 Dec to 6 Jan every year, off by itself after. Idea for a later year: new winter heroes appended for each season.
- [x] v3.0 (5 Dec 2026): Gear phase 2, "The Forge". Upgrades to +5..+15, substat reroll with keep/take, 6 gear sets (2-piece bonus, doubled at 3), Trial Tower gear, Master Smith achievement.
- [x] v2.9 (4 Dec 2026): Hero Gear and new stats. Weapon/Armor/Charm slots, Lifesteal, Dodge, Armor Pierce, Skill Haste and Gold Find, drops from stages and the World Boss, Gear tab with auto-equip, gear bag with salvage. Follow-up added to Next up as "Gear phase 2".
- [x] v2.8 (3 Dec 2026): Friend codes. Friends panel on Quests, codes from the save-line id with a check letter, 150 gems + 1 ticket per friend up to 10, Redeem box accepts them, Better Together achievement.
- [x] v2.7 (2 Dec 2026, owner request): Ascension Relief. Gentler enemy growth above level 100, Ascension Blessing (+15% per Ascension), hero storage with gold or gems up to 2,000, and a full-storage window. Part of the "Balance pass" item: still check Trial Tower floors and Tower Defense difficulty later.
- [x] v2.6 (2 Dec 2026): 3D hero viewer (3D phase 1): procedural low-poly chibi of every hero, drag to rotate, idle animation, blinking, rarity auras, 2D fallback.
- [x] v2.5.3 (1 Dec 2026): Share your pulls (picture card, Share, Save, Copy), the Show Off achievement, and the CrazyGames version (SDK, cloud saves, gameplay events, mute, no outside links).
- [x] v2.5.2 (1 Dec 2026): the website launched, the Claude link points players to it, and the daily update system was set up.
