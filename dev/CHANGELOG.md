# Hollowgate changelog

Newest first. Each daily update adds an entry here.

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
