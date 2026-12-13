# SkyWars

Open SkyWars.html directly in a desktop browser. The editable version starts at public/index.html and needs its adjacent scripts and assets. Both run offline. One human plays seven bots.

## Play

- Choose a class by clicking or pressing 1–4. Click Ready or press Enter.
- Press F facing the first chest. Click items or Take All. Press E to close. The match keeps running while you loot.
- Move with WASD. The white corners mark the tile ahead. Use 1–0 to select a slot. Hold F with a sword or empty hand to attack. Select a shield in your hotbar and face incoming attacks. Switching slots stops defense. Each shield retains its own remaining charges.
- To reach the center from spawn, select blocks, hold F and walk north with W. Watch the stack count. The gap is six tiles wide. Moving over empty sky eliminates you immediately.
- If you need blocks, face a wooden floor tile and hold F with an empty slot or the pickaxe. Stay nearby to collect the drop. Any player on a removed tile falls.
- E opens your pack. Click armor to equip or click worn armor to remove. Click two slots to swap. Shift-click or right-click moves items between the pack and hotbar, or into an open chest. Select a potion and press F to heal.
- The map marks you in yellow and opponents in red. After elimination, spectate until the last survivor wins. Return to the lobby for a fresh match.

## Implementation choices

One speed unit is 2.65 tiles per second. Boots scale this rate. Helmet and chestplate reductions add. Melee reaches 1.58 tiles in the forward half-plane and hits the nearest target. A shield covers the forward half-plane only while selected. Thief transfers one randomly selected unequipped inventory stack. The center has four chests. The map spans 51 tiles with 14 mineable wood tiles per island. Ineligible chest rolls stay empty.

## Development

The standalone export uses node tools/pack.cjs. The source distribution includes local PixelFX sheets and their metadata, including a JavaScript copy for file URLs. To regenerate the main atlas, run node tools/build.mjs from this folder with the patch-gg/pixelfx checkout next to the repository. The pickup sheet is exported with the PixelFX render tool from pickups/collect-burst. See public/PixelFX-LICENSE and public/NOTICE.md.

Run node tests/rules.cjs and node tests/sim.cjs for rules and match checks. The optional tests/browser.cjs QA script uses Chrome and Playwright. Development tools are unnecessary for players.

