# Knight Castle Defense
A Heroes of Might and Magic II tower defense. One HTML file: `dist/knight-castle-defense.html`.
It contains no original game data. The player picks their own HoMM2 folder and the page reads HEROES2.AGG and the music from it.

- `src/assets.js` reads the original formats (AGG, ICN, TIL, 82M, FRM.BIN)
- `src/sim.js` is the whole game as plain data and commands, no browser code. All numbers live here
- `src/view.js` draws, plays sound and handles input
- `bash build.sh` builds the page
- `node test/tune4.js easy,normal,hard full,noelem 8` plays full games and prints win rates
- `test/HEROES2.AGG` is needed for the browser tests and is never committed

Tags: `v1` first playable, `v2` faster and harder, `v3` elements. To go back: `git checkout v2`.
File formats, original stats and road tile rules were taken from the fheroes2 project.
