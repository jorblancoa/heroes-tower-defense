# Heroes Tower Defense

A tower defense set in Heroes of Might and Magic II. Ride your hero around, build up the Knight castle, post stacks of creatures along the road, challenge the elementals and hold out for three weeks.

**You need your own copy of Heroes of Might and Magic II** (the GOG version works). This repository contains no graphics, sounds or music from the game: the page reads them from your copy, and they stay on your computer.

## Play
**Online:** open https://jorblancoa.github.io/heroes-tower-defense/ in Chrome or Edge and choose your HoMM2 folder, or only the file `HEROES2.AGG` from its `DATA` folder (no music). The file is not uploaded anywhere, and the browser normally remembers it.

On a Mac you do not need to install HoMM2: copy `HEROES2.AGG` from a computer where you have the game installed.

**Offline:**
1. Download `heroes-tower-defense.html` from the latest [release](../../releases), or `dist/` in this repository.
2. Open it in Chrome or Edge.
3. Click **Choose HoMM2 folder** and pick the folder where the game is installed, for example `C:\GOG Games\HoMM 2 Gold`.

| Key | Action |
|---|---|
| C | Castle: build and recruit |
| M | Elements |
| 1-5 | Spells |
| E | Call the next wave early |
| Space | Pause |
| S | Game speed |
| L | Level up |

Tip: get archers first, then the Mage Guild.

## Code
- `src/assets.js` reads the original file formats
- `src/sim.js` holds all the rules and numbers, with no browser code
- `src/view.js` draws, plays sound and handles input
- `bash build.sh` builds the single HTML file into `dist/`
- `node test/tune4.js easy,normal,hard full,noelem 8` plays full games and prints win rates

The browser tests need your own `HEROES2.AGG` in `test/`. Git ignores it: never commit game files.

Versions are listed in [CHANGELOG.md](CHANGELOG.md).

Working on it with Claude Code? `CLAUDE.md` has the project notes.

## Credits and license
File formats, original unit stats and the road tile rules come from the [fheroes2](https://github.com/ihhub/fheroes2) project, which is GPL-2.0, so this code is released under GPL-2.0 too. See `LICENSE`.

This is an unofficial fan project, not affiliated with Ubisoft. Heroes of Might and Magic and its art belong to their owners.
