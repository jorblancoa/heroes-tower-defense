# Necromancer castle: design

Added in 5.0.0. The exact values are in `docs/numbers.md`.

## The idea
You play the undead. Enemies that die near your army can get up again and fight for you, right there on the road.

| | Knight | Necromancer |
|---|---|---|
| Killed enemies | pay gold | pay gold, and some rise as Skeletons |
| Hits flyers | Archers and Rangers, from day 1 | the castle at first (3 times the damage to flyers), then Vampires or Liches, later Bone Dragons |
| Creatures | cheap, many shooters early | dearer, slow start, strong late |
| Extra income | Peasants pay tax | none |
| Morale | Tavern and Leadership | none: the undead have no morale in Heroes II |
| Weak moment | week 3 without enough shooters | the Cyclops on day 7, before the Vampires come |

Waves, map, posts, training, elements and the 21 days stay the same.

## Special rule: the dead rise
- When an enemy stack dies, there is a 20% chance that a Skeleton stack rises on that spot. The skill Necromancy adds 10, 20 or 30%, as in Heroes II.
- It fights for 6 seconds: it hits the nearest ground stack once a second and slows it, then falls apart.
- Its strength follows the day, so it still matters in week 3.
- It needs no orders and holds no post. Bosses, elementals and Skeletons raised by an enemy Lich do not rise.

I first tried the rule from Heroes II, where killed enemies become Skeletons in your army. It did nothing: the test bot won 16 of 40 games with it, and 16 of 40 without it. Skeletons are too weak late, and there are only 14 posts.

## Creatures
Attack, defense, damage, health, price and weekly growth are the original values. The most per post is without training.

| Creature | Att | Def | Damage | Health | Gold | Weekly | Most per post | Job |
|---|---|---|---|---|---|---|---|---|
| Skeleton | 4 | 3 | 2-3 | 4 | 75 | 8 | 30 | Cheap start. No upgrade |
| Zombie | 5 | 2 | 2-3 | 15 | 150 | 6 | 12 | Holds 2 stacks on the road for a moment |
| Mutant Zombie | 5 | 2 | 2-3 | 20 | 200 | 6 | 12 | Holds 3 |
| Mummy | 6 | 6 | 3-4 | 25 | 250 | 4 | 10 | Hits 3 stacks and curses them: they take 15% more damage from everyone |
| Royal Mummy | 6 | 6 | 3-4 | 30 | 300 | 4 | 10 | Hits 4, curse 20% |
| Vampire | 8 | 6 | 5-7 | 30 | 500 | 3 | 7 | The star. Flies, so it also hits flyers. Each kill feeds it: 50% faster for 4 seconds |
| Vampire Lord | 8 | 6 | 5-7 | 40 | 650 | 3 | 7 | Feeds too (60% faster). Each kill repairs the castle by 1, and every 5th adds a Vampire Lord, up to the room of the post |
| Lich | 7 | 12 | 8-10 | 25 | 750 | 2 | 5 | Shoots. The death cloud hurts everything close to the target |
| Power Lich | 7 | 13 | 8-10 | 35 | 900 | 2 | 5 | Shoots further, bigger cloud |
| Bone Dragon | 11 | 9 | 25-45 | 150 | 1500 | 1 | 2 | Flies, hits 3 stacks. No upgrade |

This needs one new rule: a melee creature that flies can hit flyers. Until now only ranged creatures could. The Knight does not change, because none of his creatures fly.

## Buildings
Prices are lowered from Heroes II, as they are for the Knight. The original Mansion also needs a Thieves' Guild and the Upg. Mausoleum a second Mage Guild level. The game has neither.

| Building | Gold | Wood | Ore | Crystal | Needs | Gives |
|---|---|---|---|---|---|---|
| Excavation | 400 | | | | | Skeletons |
| Graveyard | 1000 | | | | Excavation | Zombies |
| Upg. Graveyard | 1000 | | | | Graveyard | Mutant Zombies |
| Pyramid | 1200 | | 8 | | Excavation | Mummies |
| Upg. Pyramid | 1500 | | 5 | | Pyramid | Royal Mummies |
| Mansion | 2000 | 10 | | | Pyramid | Vampires |
| Upg. Mansion | 1800 | 5 | | | Mansion | Vampire Lords |
| Mausoleum | 2000 | 5 | | | Graveyard, Mage Guild | Liches |
| Upg. Mausoleum | 1800 | | 5 | 3 | Mausoleum | Power Liches |
| Laboratory | 3500 | 8 | 8 | 5 | Mausoleum | Bone Dragons |
| Skull Pile | 1000 | | | | Excavation | 8 more Skeletons a week |
| Storm | 1000 | | 8 | | | Lightning hits the first flyer on the road every 1.5 seconds |

- Mage Guild, Marketplace, Well, Statue, turrets and Moat are the same as the Knight's.
- There is no Tavern. In Heroes II this castle has a Shrine instead, but only with the expansion, and its art is not in our files.
- Storm takes the place of Fortifications. In Heroes II it makes spells stronger for the defender.

## Heroes
| Hero | Portrait | Starts with |
|---|---|---|
| Sandro | `PORT0052` | Necromancy. More enemies rise |
| Zam | `PORT0047` | Estates. 100 more gold a day, and 1000 gold to start |
| Darlana | `PORT0046` | Luck. Starts with a second challenge |
| Celia | `PORT0053` | Logistics. Rides faster |

They start with 12 Skeletons and 4 Zombies. On level-up, Necromancy takes the place of Leadership, and Archery counts for Liches.

## Balance so far
Bot games (`test/bot3.js`). The target is about 60% on Normal and 30% on Hard.

| Plan | Normal | Hard |
|---|---|---|
| `vamps`: Vampires as early as possible | 25 of 40 | not measured |
| `lichrush`: Liches as early as possible | 23 of 40 | not measured |
| `necr`: a bit of everything | 14 of 40 | 10 of 40 |

- Easy: 20 of 20 with `necr`, measured before Vampire Lords could multiply.
- Choosing Vampires or Liches early is better than a bit of everything.
- The Mausoleum needs no crystal, and the starting wood pays for it and the Mage Guild, so a Lich rush is possible in week 1.
- Without a Mage Guild the bot loses, as it does with the Knight. In that test (20 games) the castle still had 66 of 100 health on average after the first flying wave.
- The Titan on day 21 is much harder than the Black Dragons: with `necr` on Hard he won all 16 times.
- Vampires alone ran out of recruits (3 a week), so Vampire Lords now add their own. That made the early Vampire plan go from 10 to 25 of 40, together with a better building order for the bot.
- Rising Skeletons do about 14% as much damage as the posts.
## Art, sound and music
All of it was checked in `HEROES2.AGG`, and by our notes the free demo has the same files.
- Town: `TOWNBKG5`, `TWNN*` and the building pictures in `CSTLNECR`, which use the same numbers as the Knight's.
- Creatures: `SKELETON`, `ZOMBIE`, `ZOMBIE2`, `MUMMYW`, `MUMMY2`, `VAMPIRE`, `VAMPIRE2`, `LICH`, `LICH2`, `DRAGBONE`, with their sounds. Some of them are already in the game as enemies.
- Lich shot and cloud: `LICH_MSL` and `LICHCLOD`.
- Town music: CD track 7, which is `homm2_06.ogg`. Players who added music before must choose their music folder once more. Until then the Knight's tune plays.
- Your Vampires can meet enemy Vampires. Enemies move along the road and yours stand at a post, with a purple number instead of a red one.

## Where it is in the code
- `src/sim.js`: `CASTLES` says what belongs to a castle, and the hero decides the castle (`castleOf(G)`), so old saves still work. `rise`, `stepRisen` and `cloud` are the new rules.
- `src/view.js`: `TOWNS` has the pictures and music of each castle.
- A new castle needs an entry in both, its creatures, buildings, heroes, and sprites in `SPR` and `SND`.
- Flying creatures on a post have their own ids (`vamp`, `vlord`, `bone`), because the enemies `vampire` and `bonedragon` are drawn in the air.
- The Knight plays exactly as in 4.1.0: 12 bot games gave the same result to the last number.
