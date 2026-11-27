# ApexGunTracker

An Apex-themed weapon mastery companion by **sha6a6 / Shabab Hussain Siam**. Track all **29 weapons and 145 trials** without digging through the in-game trial carousel. Inspired by ApexCraft and Legend Ledger: dark cards, coral accents, gold rewards, and no motion effects.

**Website:** https://latenitekode.github.io/ApexGunTracker/

## What it does

- Seven weapon categories, search, favorites, and a dedicated record for each gun.
- **+1 / +5 / +10** on the right of every trial, with **−1 / −5 / −10** directly below.
- Direct numeric entry for existing counters and large damage totals. Valid edits save immediately; values stay between zero and the target.
- Trial conditions, distance requirements, reward labels, remaining counts, completion status, and an optional completed-trial filter.
- Separate manual weapon-level tracking and the level-100/all-trials global mastery goal.
- Per-trial matches/hours estimates using your own average progress and match duration.
- Automatic browser-local saving, 50-step session undo, JSON export/import, validated restore, and cross-tab updates.
- Responsive phone, portrait-monitor, and desktop layouts. No dependencies, login, analytics, or external fonts.
- Optional **Load screenshot values** button on a fresh Spitfire record: 30,000 damage complete, 14 hipfire kills, 123 ADS kills, 5 long-range kills, and 137 total kills. Weapon level is unknown and is left blank. Other weapons start empty.

## Current trials, not the retired challenges

Reviewed **27 November 2026**. [EA's Takeover patch notes](https://www.ea.com/games/apex-legends/apex-legends/news/takeover-patch-notes) redesigned trials and removed their weapon-level restrictions. The old level-20/40/60/80/100 challenge gates are intentionally not implemented.

Each weapon's exact source is recorded in `data.js` and accessible under **Data & sources**. Requirements were checked against the Apex Legends Wiki's mastery tables. The supplied Spitfire screenshots independently confirm its targets and reward order. Community sources can lag patches; the in-game screen remains authoritative.

| Class | Damage | Style kills | ADS kills | Distance kills | Total kills |
| --- | ---: | --- | ---: | --- | ---: |
| Assault rifles / LMGs | 30,000 | 100 hipfire | 200 | 250 at 50+ m | 700 |
| SMGs | 30,000 | 100 hipfire | 150 | 200 within 10 m | 600 |
| Marksman (G7 / 30-30) | 25,000 | 100 headshot | 200 | 250 at 60+ m | 600 |
| Triple Take | 25,000 | 100 hipfire | 200 | 250 at 60+ m | 600 |
| Bocek | 25,000 | 100 headshot | 75 | 100 at 60+ m | 600 |
| Snipers (except Kraber) | 25,000 | 100 headshot | 150 | 200 at 80+ m | 500 |
| Kraber | 10,000 | 50 headshot | 100 | 150 at 80+ m | 300 |
| Shotguns | 20,000 | 100 hipfire | 150 | 200 within 10 m | 500 |
| Pistols | 25,000 | 100 hipfire | 150 | 200 within 10 m | 500 |

### Rewards and levels

Trial order: weapon badge tier 1 → kills tracker → badge tier 2 → damage tracker → Legendary weapon Apex Pack. All five trials complete the weapon's mastery-banner objective. The **Weapons Master** goal additionally requires level 100 on every weapon, as shown in the supplied in-game screenshot.

**This is a manual companion, not an EA account integration.** A kill can count toward several in-game trials. The website keeps counters independent so corrections, overlapping objectives, and historical progress do not get double-counted. Update each applicable counter to match the game.

Weapon levels are entered separately. Current per-level XP thresholds were not reliably established, so the app does **not** invent a kills-to-level conversion or an exact XP curve. Its planner estimates the selected trial only.

## Storage and recovery

Progress is stored under `apexguntracker.v1` in localStorage on the current origin. It does not sync between browsers/devices. Clearing browser data removes it; private browsing can remove it on exit. Export/import a backup to transfer progress. A local preview and the live GitHub Pages site have separate saves.

If storage fails, a persistent warning appears. If an existing record cannot be parsed, it is protected from overwrite until you explicitly choose **Save this session instead**. Backup offers a raw recovery download. Restore validates the entire backup before offering replacement; undo can reverse a restore during the session.

## Development

Plain HTML, CSS and JavaScript ES modules. Node 22+ is used only for checks/tests.

```sh
npm run check
npm test
python -m http.server 8000
```

Visit `http://localhost:8000`. Opening `index.html` directly using a `file:` URL is not supported because of ES module browser restrictions.

- `data.js`: sourced roster, permanent weapon/trial IDs, class templates and explicit exceptions.
- `core.js`: progress, level, forecast and strict backup-validation functions.
- `app.js`: accessible controls, browser persistence and modal flows.
- `style.css`: responsive, animation-free theme.
- `tests/core.test.js`: roster integrity, unusual targets, bounds, independent counters, mastery eligibility, backup round trips/rejection and forecast math.

When updating a requirement, keep IDs stable, verify each affected weapon in-game/current sources, and update the review date and tests. Targets are intentionally reviewed data, not silently overwritten by an unverified scrape.

## Deployment

The included GitHub Actions workflow validates the application, packages only the six website assets, and deploys to GitHub Pages on pushes to `main`. Pages must use **GitHub Actions** as its source in repository settings.

## Attribution

Unofficial fan project; not affiliated with EA or Respawn. Weapon names belong to their respective owners. Requirement data is adapted from **Apex Legends Wiki contributors**, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); wording is condensed, with each source linked in the app. Original code is MIT-licensed; the requirement dataset retains its source attribution/license.
