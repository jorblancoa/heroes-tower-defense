# How it got here

## Feedback that shaped it
1. The start: a tower defense that is really HoMM2, with exact sprites and sounds, castle to protect, buildings unlock towers, hero does the building.
2. After 1.0.0: "way too easy". Enemies should be faster and tougher, stacks should attack faster, more like a TD. This gave 2.0.0: trained posts and difficulty choice.
3. Then: take inspiration from Element TD, add a timer between waves, fix visual bugs, have it tested. This gave 3.0.0: elements, hordes, bosses, spells, clock, heroes, saves.
4. After 3.0.0: it was not clear what the elemental did, and summoning seemed to do nothing. Also wanted the level-up in the middle without stopping the game, and proper version numbers.
5. "Shouldn't the elemental appear from the base, instead of being the enemy?" This gave the 3.1.0 answer: you challenge it, and once beaten it comes out of the castle and guards you.
6. After 3.3.0: ranged creatures should feel better and have waves only they can hit, creatures should not run around, and stacking everything on one post should not be the best plan. Then: spells, elementals and the castle did almost nothing late, late creatures were not the strongest, and Vampires in week 1 were harder than stronger creatures later. This gave 4.0.0.

## Bugs worth remembering
- The summon button did nothing without a Mage Guild and gave no reason. Every refused action must say why.
- Rangers were drawn as Archers in one frame: sprite cache keys collided.
- Melee stacks piled into one blob and jittered. Fixed with sides, slots and a follow distance.
- Enemies teleported when reaching the gate. They now walk to a slot.
- Orders were lost, or hit the wrong army slot, when the army changed before the hero arrived.
- Two clicks in one frame crashed, because the clickable areas had already changed.
- Broken saved data in browser storage stopped the game from starting.
- Tall sprites such as dragons were cut off at the top of the map.
- A paused game looked frozen: it pauses by itself when the browser tab is hidden, orders were still accepted, and only small text said so. Now there is a large message.
- The wrong music played until 3.3.0: GOG numbers its files one lower than the CD tracks. The lengths gave it away, as the map looped a 22 second tune.
- Dying Halflings jumped 121 pixels to the side: their standing frame has one stray pixel far away, so they were measured as a large creature.
- Guards first made Normal a sure win. They were weakened and `HPG` went up.

## Choices and why
- One HTML file in plain JavaScript, no engine and no build tools: a friend can double-click it.
- The player picks their own HoMM2 folder. The files stay in their browser (IndexedDB `h2td`), so nothing owned by others is shipped.
- Saves are in localStorage: `h2td-save`, `h2td-best`, `h2td-diff`.
