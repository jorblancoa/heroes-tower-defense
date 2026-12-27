# Rules and design

Exact values are in `docs/numbers.md`. All of this lives in `src/sim.js`.

## The run
- 21 days, one wave a day. The creatures follow the levels of HoMM2 (`SCHEDULE`): level 1 on days 1 to 3, up to level 5 and dragons in week 3. Every seventh day is a boss. Most days pick from two creatures, and days 15 to 19 bring all five of level 5 in any order, so games differ. No creature comes twice. The escort of a boss has about the level of its day. Before, every week was one castle and started again with weak creatures, so a Goblin on day 15 was tougher than a Vampire in week 1.
- The clock never waits: `launch()` sends the wave of the day and calls `newDay()` at once. The first timer is 70 s. After that it is the time the wave needs to march out plus the difficulty gap (45 Easy, 32 Normal, 24 Hard), and the gap is cut to 65% up to day 8 except on Hard.
- Calling a wave early pays 8 gold and 0.3 spell points for each second left. It is refused while more than two groups are still marching out.
- Winning: the last wave is dead. Then "Fight on" starts the endless siege. Losing: castle health 0.

## Money
- 1500 gold at the start, so the first day is a choice (it was 2500 before 4.1.0). 1000 gold a day, +250 Statue, +2 for each Peasant, +Estates. The Marketplace also trades wood, ore and crystal (buy for 250 gold, sell for 50): all buildings need 75 wood, a game gave about 74, and players had 20000 gold they could not spend. Piles of wood are now more common than crystal. The Marketplace pays 10% of the unspent gold when a new day starts, at most 1000, and the side panel shows the amount all day. The owner asked for one clear moment, as in TFT, instead of a payment every 15 seconds as in Element TD. Days 8 to 16 have tougher enemies (`midHp`, 30% at day 12), because a player who keeps too much gold is weak then. With the bot on Normal, keeping 10000 gold until day 14 wins 16 of 20 and keeping 5000 wins 20 of 20, so moderate saving is the best plan. Toughening only the late days punished spenders instead. The owner could only beat the Red Dragons of day 20 with elements: 6 fully trained ranged posts without magic let through 266 castle damage, while Trolls did 0 to the same army. With double damage to flyers for all Archers and Rangers, and the dragons at 75% health, it is 27, and with 4 posts still 157. A killed stack pays 40 gold on day 1 and 12% more each day until day 10, then 8% more, because the owner had far too much gold at the end. Bosses pay 8 times that. This follows Element TD (Dota 2 version), where creeps get 16.8% more health and 9.3% more gold each wave, so gold grows at about 57% of the speed of health. Kingdom Rush pays 3 gold for a Goblin of 20 health and 200 for a Forest Troll of 4000. Before, a stack paid only about twice as much on day 20 as on day 1, while its health grew 200 times. Raised skeletons pay nothing.
- One building a day. Pickups appear daily (at most 6 on the map) so the hero has a reason to ride. Gold pickups are small: with the bot, kills bring 39% of the gold in week 1 and about 76% in week 3, pickups only 5 to 14%. Before 4.1.0 pickups paid more than kills in week 1, so luck mattered more than fighting.
- Dwellings give their weekly growth at once when built and at each new week, and a fifth of it on other days.

## Hero
- Everything needs him there: castle work at the gate, post work beside the post. Orders wait in `orders` in `view.js` until he arrives.
- His attack counts for all stacks, and 1.5 times within 160 pixels. Each defense point adds 2% damage.
- Level-ups offer two skills. The card does not stop the battle.

## Posts and stacks
- 14 posts. A post holds one stack, up to two elements and a training level (600, 1200, 2400 gold). Training and elements belong to the post, so they stay when the stack changes.
- Each training level: 25% faster attacks, 8% more reach, room for more creatures.
- Melee stacks walk once to a fixed spot on the road beside their post (`SPOT_D`) and fight from there. They used to chase enemies, which looked messy and hid what a post covers. Only the elemental guards at the gate still move.
- Only ranged stacks, hero spells, elemental guards and the castle hit flyers. Element effects of a melee post stay on the ground too. This gives ranged a job nobody else can do.
- The Knight has one ranged tower: Archers, which the Upg. Archery Range turns into Rangers (they shoot twice), as in Heroes II. In 4.0.0 they were two separate towers sharing the weekly growth, Archers against armor and Rangers against flyers. The owner did not like having to manage both.
- Swordsmen block: they hold 2 or 3 ground stacks for a moment, once per stack and post. Bosses and flyers pass.
- Archers and Rangers do double damage to flyers, and less than melee to the rest, so an army of only Archers stays weaker than a mixed one.
- A post holds a limited number of each creature (`cap`), and each training level adds half of that. Without a limit, one big stack beat many posts, because training and elements are paid per post.
- Moving a stack does not reset its attack timer (`st.until`), which closed a swap exploit.

## Elements
- Water beats Fire, Fire beats Air, Air beats Earth, Earth beats Water: x1.75 when strong, x0.6 when weak. With two elements the better one counts.
- Waves carry an element from day 4, and half of each wave a second one from day 9, so one element cannot answer everything.
- Mage Guild first, then challenge an elemental. One challenge at the start and one every 3 days. It rises 150 pixels along the road and walks to the castle. Lose and it costs 20 health but gives the challenge back.
- Beat it: element level +1 (up to 3), its spell, and a guard stack at the gate.
- Putting an element on a post costs 500, then 1000. Clearing gives half back.
- Armageddon needs all four elements.
- Castle, guards and hero spells must grow about as fast as enemy health (`CASTLE_G`, `GUARD_P`, `SPELL_POWER`), or they fade to nothing in week 3: the owner noticed it. In week 3 the bot now gets about 20% of its damage from spells, 15 to 20% from guards and 8% from the castle.
- Pikemen hit 3 or 4 stacks at once, so each hit is weak. Swordsmen and Cavalry hit one stack, so they hit hard. Each dearer creature must beat the cheaper one, for a full post and for its gold, up to the Crusader. Check it when changing `mul` or `cap`.
- Compare armies over 40 games or more: with 20, a gap of 5 wins can be luck. The Cathedral costs less than its rank suggests, because saving for it leaves you weak in week 2.

## Foes
- Health of a wave: `(6 + 1.6 x day) x HP0 x HPG^(day-1) x difficulty x p`. `p` comes from `toughOf`: flyers, fast creatures and those that heal get less health, so no wave is harder than its day.
- Bosses are slowed half as much, stunned about a third as long, and take half damage from hero spells. Black Dragons ignore hero spells.
- After a freeze a foe cannot be frozen for 4 seconds, or Blizzard locks everything.
- At the gate an enemy hits every 1.4 s, for less as it loses creatures.

## Ideas not built
- More castles, each with its own creatures and buildings. The Necromancer is the second one, see `docs/necromancer.md`.
- Co-op for two. The rules are already plain data plus commands, with fixed steps and a seed, so sending commands between two players is the natural way.
- A balance pass from real players, including sound volumes.
