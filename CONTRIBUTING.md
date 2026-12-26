# Working on this together

Nobody pushes straight to `main`. Every change goes through a pull request.

1. Update and make a branch: `git switch main`, `git pull`, `git switch -c my-change`
2. Change the code in `src/`, never in `dist/`.
3. Run `bash build.sh`. If you changed numbers in `src/sim.js`, also run `node test/gen_numbers.js`.
4. Open `dist/heroes-tower-defense.html` and play a bit.
5. Commit, push the branch and open a pull request. Merge it when CI is green.

Ask for a review when you change the rules or the balance. `docs/design.md` has the reason behind each rule.

## What CI checks
- No game data or images in any commit
- `dist/` is built from the current `src/`
- `docs/numbers.md` is up to date
- A bot can play full games without a crash. It also prints win rates, which are noisy: for balance changes, run more seeds yourself, as in `node test/tune4.js normal,hard full,archer,noelem 12`

The browser tests need your own `HEROES2.AGG`, so they run only on your computer. See "Testing" in `CLAUDE.md`.

## Never commit game files
No `HEROES2.AGG`, music or screenshots of the game. This repository is public, and a file you delete later stays in the history.

## Conflicts in `dist/`
`dist/` is generated, so two branches often conflict there. Do not fix it by hand: solve the conflicts in `src/`, run `bash build.sh` and commit the result.
