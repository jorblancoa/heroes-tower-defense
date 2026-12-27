# Heroes Tower Defense

A tower defense set in Heroes of Might and Magic II. Ride your hero around, build up a Knight or Necromancer castle, post stacks of creatures along the road, challenge the elementals and hold out for three weeks.

The graphics and sounds come from Heroes of Might and Magic II itself: from its free demo when you play online, or from your own copy (the GOG version works). This repository contains no files from the game, and the files you choose stay on your computer.

## Play
**Online:** open https://jorblancoa.github.io/heroes-tower-defense/ in Chrome or Edge and click **Play now**. It downloads the free Heroes II demo once (22 MB), which has everything except music.

For music, click **Add music** and choose the `MUSIC` folder of your own GOG copy. To play with your own copy of the game, click **Open your Heroes II folder**. The files are not uploaded anywhere, and the browser normally remembers them.

**Offline**, with your own copy of the game:
1. Download `heroes-tower-defense.html` from the latest [release](../../releases), or `dist/` in this repository.
2. Open it in Chrome or Edge.
3. Click **Open your Heroes II folder** and pick the folder where the game is installed, for example `C:\GOG Games\HoMM 2 Gold`.

| Key | Action |
|---|---|
| C | Castle: build and recruit |
| M | Elements |
| 1-5 | Spells |
| E | Call the next wave early |
| Space | Pause |
| S | Game speed |
| L | Level up |

Tips:
- Knight: get Archers first, then the Mage Guild. Always keep some Archers or Rangers, because the other creatures cannot hit flyers.
- Necromancer: go for Vampires or Liches early. They are the first creatures that can hit flyers.
- A post holds a limited number of creatures. Train it to make room for more.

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
