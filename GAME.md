# SkyWars

Open SkyWars.html directly in a desktop browser. The editable version starts at public/index.html and needs its adjacent scripts and assets. Both run offline. One human plays seven bots.

## Web service

Run `npm ci` and then `npm start` with Node.js 22 or later and open http://localhost:10000. The server uses ws for room connections. The server uses the PORT environment variable if set. Run `npm test` to check HTTP responses and game rules.

The Render Blueprint runs the Node web service on the free plan with `/healthz` as the readiness endpoint. Only files under `public/` are served. Choose Create, set 2–8 participants, select Host and share the six-digit code. Friends choose Join and enter the code. Two to eight players can play together. Everyone must press Ready. Empty slots are filled by bots. Disconnecting eliminates a player. Rooms live in memory on one server. Solo play stays local. The separate SkyWars.html file runs offline without Node.js.

## Play

- Choose a class by clicking or pressing 1–4. Click Ready or press Enter.
- Press G near the first chest. Click items or Take All. Press G or E to close. The match keeps running while you loot.
- Move with WASD. Space jumps forward across one tile. Hold the left mouse button on adjacent blocks to mine. Hold Shift to sprint at 1.6x speed, capped at 10. Left-click elsewhere in the world to attack with the selected sword or bare hands. The white corners mark the tile ahead. Use 1–0 to select a slot. Hold F with a sword or empty hand to attack. Select a shield in your hotbar and face incoming attacks. Switching slots stops defense. Each shield retains its own remaining charges.
- To reach the center from spawn, select blocks, hold F and walk north with W. Watch the stack count. The gap is six tiles wide. Moving over empty sky eliminates you immediately.
- If you need blocks, face a wooden floor tile and hold F with an empty slot or the pickaxe. Stay nearby to collect the drop. Any player on a removed tile falls.
- E opens your pack. Click armor to equip or click worn armor to remove. Click two slots to swap. Shift-click or right-click moves items between the pack and hotbar, or into an open chest. Select a potion and press F to heal.
- The map marks you in yellow and opponents in red. After elimination, spectate until the last survivor wins. Select Rematch in online results to play again in the same room. Everyone still connected must agree.

## Implementation choices

One speed unit is 2.65 tiles per second. Boots scale this rate. Helmet and chestplate reductions add. Melee reaches 1.58 tiles in the forward half-plane and hits the nearest target. A shield covers the forward half-plane only while selected. Thief transfers one randomly selected unequipped inventory stack. The center has four chests. The map spans 51 tiles with 14 mineable wood tiles per island. Ineligible chest rolls stay empty.

## Development

The standalone export uses node tools/pack.cjs. The source distribution includes local PixelFX sheets and their metadata, including a JavaScript copy for file URLs. To regenerate the main atlas, run node tools/build.mjs from this folder with the patch-gg/pixelfx checkout next to the repository. The pickup sheet is exported with the PixelFX render tool from pickups/collect-burst. See public/PixelFX-LICENSE and public/NOTICE.md.

Run node tests/rules.cjs and node tests/sim.cjs for rules and match checks. The optional tests/browser.cjs QA script uses Chrome and Playwright. Development tools are unnecessary for players.

