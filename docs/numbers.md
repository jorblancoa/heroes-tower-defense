# Numbers

Generated from `src/sim.js` by `node test/gen_numbers.js`. Do not edit by hand.

## Creatures
`cd` is seconds between attacks before pace and training. `reach` is arrow range from the post, or how far melee hits from its spot on the road. `most per post` is without training; each level adds half. `ap` arrows ignore armor.

| id | attack | defense | damage | gold | weekly growth | dwelling | reach | most per post | speed | cd | special |
|---|---|---|---|---|---|---|---|---|---|---|---|
| peasant | 1 | 1 | 1-1 | 20 | 12 | hut | 62 | 30 | 80 | 1.1 | mul 1.4, tax 2 |
| archer | 5 | 3 | 2-3 | 150 | 8 | archery | 175 (arrows) | 12 |  | 2.4 | mul 2.3, air 2 |
| ranger | 5 | 3 | 2-3 | 200 | 8 | archery | 180 (arrows) | 12 |  | 2.2 | mul 1.25, air 2, shots 2 |
| pikeman | 5 | 9 | 3-4 | 200 | 5 | smith | 80 | 10 | 95 | 1.2 | mul 1.73, pierce 3, slow 0.5 |
| vpikeman | 5 | 9 | 3-4 | 250 | 5 | smith | 86 | 10 | 115 | 1 | mul 1.73, pierce 4, slow 0.6 |
| swordsman | 7 | 9 | 4-6 | 250 | 4 | armory | 62 | 8 | 95 | 1.1 | mul 4.25, block 2, hold 2.5 |
| mswordsman | 7 | 9 | 4-6 | 300 | 4 | armory | 66 | 8 | 115 | 0.9 | mul 4.25, block 3, hold 3 |
| cavalry | 10 | 9 | 5-10 | 300 | 3 | joust | 92 | 7 | 190 | 1.4 | mul 4.48, charge 0.8 |
| champion | 10 | 9 | 5-10 | 375 | 3 | joust | 104 | 7 | 230 | 1.15 | mul 4.48, charge 1 |
| paladin | 11 | 12 | 10-20 | 600 | 2 | cathedral | 72 | 5 | 110 | 1.3 | mul 3.48, shots 2, aura 0.15 |
| skeleton | 4 | 3 | 2-3 | 75 | 8 | excavation | 62 | 30 | 95 | 1.1 | mul 0.7 |
| zombie | 5 | 2 | 2-3 | 150 | 6 | graveyard | 62 | 12 | 60 | 1.3 | mul 3.8, block 2, hold 2.5 |
| mzombie | 5 | 2 | 2-3 | 200 | 6 | graveyard | 66 | 12 | 80 | 1.1 | mul 3.8, block 3, hold 3 |
| mummy | 6 | 6 | 3-4 | 250 | 4 | pyramid | 80 | 10 | 95 | 1.2 | mul 3, pierce 3 |
| rmummy | 6 | 6 | 3-4 | 300 | 4 | pyramid | 86 | 10 | 115 | 1 | mul 3, pierce 4 |
| vamp | 8 | 6 | 5-7 | 500 | 3 | mansion | 96 | 7 | 190 | 1.2 | mul 7 |
| vlord | 8 | 6 | 5-7 | 650 | 3 | mansion | 104 | 7 | 230 | 1 | mul 7.6 |
| lich | 7 | 12 | 8-10 | 750 | 2 | mausoleum | 165 (arrows) | 5 |  | 2.2 | mul 7 |
| plich | 7 | 13 | 8-10 | 900 | 2 | mausoleum | 180 (arrows) | 5 |  | 1.9 | mul 7 |
| bone | 11 | 9 | 25-45 | 1500 | 1 | laboratory | 110 | 2 | 130 | 1.2 | mul 6, pierce 3 |
| felem | 8 | 6 | 4-6 | 0 | 0 |  | 140 |  | 85 | 1.1 | mul 1.5 |
| welem | 6 | 8 | 3-7 | 0 | 0 |  | 140 |  | 85 | 1.1 | mul 1.5 |
| eelem | 8 | 8 | 4-5 | 0 | 0 |  | 140 |  | 75 | 1.1 | mul 1.5 |
| aelem | 7 | 7 | 2-8 | 0 | 0 |  | 140 |  | 110 | 1 | mul 1.5 |
| crusader | 11 | 12 | 10-20 | 1000 | 2 | cathedral | 78 | 5 | 130 | 1.05 | mul 3.85, shots 2, aura 0.25 |

## Buildings
Cost is gold/wood/ore/crystal.

| id | name | cost | requires |
|---|---|---|---|
| hut | Thatched Hut | 200/0/0/0 |  |
| archery | Archery Range | 1000/0/0/0 | hut |
| archery2 | Upg. Archery Range | 1500/5/0/0 | archery |
| well | Well | 500/0/0/0 |  |
| smith | Blacksmith | 1000/0/5/0 | hut, well |
| smith2 | Upg. Blacksmith | 1500/0/5/0 | smith |
| tavern | Tavern | 500/5/0/0 |  |
| armory | Armory | 2000/10/10/0 | hut, tavern |
| armory2 | Upg. Armory | 2000/5/5/0 | armory, smith2 |
| joust | Jousting Arena | 2000/12/0/0 | smith, armory |
| joust2 | Upg. Jousting Arena | 2000/8/0/0 | joust, smith2 |
| cathedral | Cathedral | 2200/10/0/6 | smith, armory |
| cathedral2 | Upg. Cathedral | 2000/5/0/6 | cathedral |
| mage | Mage Guild | 1000/5/5/0 |  |
| market | Marketplace | 750/5/0/0 |  |
| farm | Farm | 1000/0/0/0 | hut |
| statue | Statue | 1250/0/5/0 |  |
| lturret | Left Turret | 1500/0/5/0 |  |
| rturret | Right Turret | 1500/0/5/0 |  |
| moat | Moat | 750/0/0/0 |  |
| fort | Fortifications | 1500/5/15/0 |  |
| excavation | Excavation | 400/0/0/0 |  |
| graveyard | Graveyard | 1000/0/0/0 | excavation |
| graveyard2 | Upg. Graveyard | 1000/0/0/0 | graveyard |
| pyramid | Pyramid | 1200/0/8/0 | excavation |
| pyramid2 | Upg. Pyramid | 1500/0/5/0 | pyramid |
| mansion | Mansion | 2000/10/0/0 | pyramid |
| mansion2 | Upg. Mansion | 1800/5/0/0 | mansion |
| mausoleum | Mausoleum | 2000/5/0/0 | graveyard, mage |
| mausoleum2 | Upg. Mausoleum | 1800/0/5/3 | mausoleum |
| laboratory | Laboratory | 3500/8/8/5 | mausoleum |
| skullpile | Skull Pile | 1000/0/0/0 | excavation |
| storm | Storm | 1000/0/8/0 |  |

## Element powers
At element level 1.

| elements | name | values | text |
|---|---|---|---|
| fire | Fire | splash 0.6, r 62 | Hits explode and burn everything close by. |
| water | Water | slow 0.35, slowT 2, bonus 0.1 | Hits chill the target and slow it down. |
| earth | Earth | vuln 0.2, vulnT 3, bonus 0.15 | Hits crack armor. The target takes more damage from everyone. |
| air | Air | chain 2, chainD 0.55 | Lightning jumps from the target to other enemies. |
| fire+water | Steam | dot 1.8, slow 0.3, slowT 2.5 | Scalds: heavy burning damage over time, and a slow. |
| fire+earth | Meteor | splash 0.3, r 60, nth 4, mega meteor, megaD 1.7, megaR 100 | Every 4th attack calls down a meteor. |
| fire+air | Firestorm | splash 0.4, r 72, chain 3, chainD 0.3 | Explosions and lightning. Clears crowds. |
| water+earth | Quagmire | slow 0.42, slowT 2.5, vuln 0.18, vulnT 3, r 78, area true, bonus 0.1 | Everything near the target sinks: slowed and exposed. |
| water+air | Blizzard | slow 0.3, slowT 2, nth 5, mega freeze, megaD 1.4, megaR 90, stun 1.3 | Every 5th attack freezes a whole group solid. |
| earth+air | Disruption | vuln 0.4, vulnT 4, strip true, chain 2, chainD 0.45 | Strips the target's element and exposes it badly. |

## Hero spells

| name | element | points | cooldown | radius | damage factor | hits |
|---|---|---|---|---|---|---|
| Fireball | fire | 9 | 5 | 80 | 0.5 | 1 |
| Cold Ring | water | 9 | 8 | 100 | 0.18 | 1 |
| Meteor Shower | earth | 15 | 8 | 110 | 0.22 | 4 |
| Chain Lightning | air | 12 | 5 | 40 | 0.75 | 1 |
| Armageddon | all four | 30 | 30 |  | 0.9 | 1 |

## Heroes

| name | start |
|---|---|
| Sir Gallant | Leadership. His stacks sometimes attack again at once. |
| Lord Kilburn | Estates. 100 more gold a day, and 1000 gold to start. |
| Ector | Archery. Starts with 8 Archers instead of 3. |
| Gwenneth | Luck. Starts with a second challenge. |
| Sandro | Necromancy. More of the enemies you kill rise. |
| Zam | Estates. 100 more gold a day, and 1000 gold to start. |
| Darlana | Luck. Starts with a second challenge. |
| Celia | Logistics. Rides faster. |

## Hero skills
Values at Basic, Advanced, Expert.

| skill | values |
|---|---|
| archery | 0.1 / 0.25 / 0.5 |
| logistics | 0.2 / 0.4 / 0.6 |
| leadership | 0.08 / 0.16 / 0.24 |
| luck | 0.08 / 0.16 / 0.24 |
| ballistics | 0.5 / 1 / 2 |
| estates | 100 / 250 / 500 |
| necromancy | 0.1 / 0.2 / 0.3 |

## Enemies
`n` stacks, `c` creatures per stack, `p` total toughness, all relative to the day. `p` follows from the traits (`toughOf`), except for bosses.

| id | n | c | p | speed | boss | trait |
|---|---|---|---|---|---|---|
| goblin | 1 | 1.2 | 1.1 | 1 |  |  |
| orc | 1 | 1 | 1.13 | 0.95 |  |  |
| wolf | 1.1 | 0.6 | 0.74 | 1.65 |  | Very fast |
| goblins | 1.9 | 0.8 | 0.54 | 1.12 |  | A swarm of small stacks |
| ogre | 0.7 | 0.5 | 1.73 | 0.85 |  | Slow and very tough |
| troll | 0.9 | 0.5 | 0.92 | 1 |  | Regenerates |
| cyclops |  | 0.15 | 7.5 | 0.72 | 1 | Boss |
| skeleton | 1.8 | 1 | 0.58 | 1.1 |  | A swarm of small stacks |
| zombie | 0.75 | 0.8 | 1.74 | 0.75 |  | Slow and very tough |
| ghost | 1.1 | 0.5 | 0.44 | 1.45 |  | Flies fast and cannot be slowed |
| mummy | 1 | 0.6 | 1.13 | 0.95 |  | Curses stacks that strike it: they attack slower |
| vampire | 0.95 | 0.4 | 0.47 | 1.12 |  | Flies and drains life back |
| lich | 0.85 | 0.35 | 0.87 | 0.95 |  | When it dies, skeletons rise in its place |
| bonedragon |  | 0.1 | 8 | 0.8 | 1 | Boss. Flies |
| centaur | 1.7 | 1 | 0.57 | 1.25 |  | A fast swarm |
| gargoyle | 1.1 | 0.7 | 0.43 | 1.5 |  | Flies fast |
| griffin | 1 | 0.5 | 0.57 | 1.1 |  | Flies |
| minotaur | 0.8 | 0.5 | 1.42 | 0.95 |  | Very tough |
| hydra | 0.7 | 0.25 | 1.23 | 0.8 |  | Tough, and regenerates quickly |
| reddragon | 0.5 | 0.12 | 0.75 | 1.05 |  | Flies. Few, but huge |
| blackdragon |  | 0.1 | 1.95 | 0.85 | 2 | Two bosses. They fly, and your hero's spells do nothing |
| sprite | 1.1 | 1.2 | 0.52 | 1.1 |  | Flies |
| dwarf | 0.95 | 0.9 | 1.28 | 0.85 |  | Stubborn: cannot be slowed |
| elf | 1.1 | 0.7 | 0.75 | 1.6 |  | Very fast |
| sprites | 1.8 | 0.9 | 0.55 | 1.2 |  | A flying swarm |
| druid | 0.95 | 0.5 | 0.81 | 1 |  | Heals enemies around it |
| unicorn | 0.75 | 0.4 | 1.47 | 1 |  | Very tough |
| phoenix |  | 0.1 | 4.3 | 0.92 | 1 | Boss. Flies fast and heals itself |
| halfling | 1.1 | 1.2 | 0.97 | 1.05 |  |  |
| boar | 1.1 | 0.7 | 0.74 | 1.65 |  | Very fast |
| halflings | 1.9 | 0.9 | 0.53 | 1.15 |  | A swarm of small stacks |
| golem | 0.75 | 0.6 | 1.74 | 0.75 |  | Slow, very tough, cannot be slowed further |
| roc | 1 | 0.5 | 0.54 | 1.2 |  | Flies |
| mage | 0.85 | 0.4 | 1.07 | 0.95 |  | Shields enemies around it: they take 30% less damage |
| titan |  | 0.08 | 9 | 0.72 | 1 | Boss. Enormous |

## Waves
One of these each day, never the same twice in a game.

| day | one of |
|---|---|
| 1 | goblin, halfling |
| 2 | skeleton, centaur |
| 3 | goblins, halflings |
| 4 | orc, boar |
| 5 | sprite, gargoyle |
| 6 | dwarf, zombie |
| 7 | cyclops |
| 8 | wolf, elf |
| 9 | mummy, golem |
| 10 | griffin, ghost |
| 11 | druid, ogre |
| 12 | vampire, roc |
| 13 | minotaur, ogre |
| 14 | phoenix, bonedragon |
| 15 | troll, lich, mage, unicorn, hydra |
| 16 | troll, lich, mage, unicorn, hydra |
| 17 | troll, lich, mage, unicorn, hydra |
| 18 | troll, lich, mage, unicorn, hydra |
| 19 | troll, lich, mage, unicorn, hydra |
| 20 | reddragon |
| 21 | titan, blackdragon |
