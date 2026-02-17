# Emergent Realms — Game Design & Technical Architecture

## Overview

**Emergent Realms** is a WorldBox-style god-game sandbox where the player acts as an omnipotent deity, shaping terrain, spawning creatures, triggering disasters, and watching civilisation emerge from autonomous agent behaviour. The simulation runs in real-time in the browser.

**Core concept:** Agents with personality traits, needs hierarchies, memory systems, and relationship graphs interact on a procedurally generated island. Factions form organically through trust. Settlements grow around population clusters. An economy tracks supply and demand. The player intervenes using a brush-based tool system — painting biomes, dropping resources, blessing or cursing tiles, summoning meteors.

**Tech stack:**
- **Rendering:** Three.js 0.182 (WebGL) — single PlaneGeometry terrain mesh, InstancedMesh for agents/animals
- **Build:** Vite 7.3
- **World generation:** simplex-noise 4.0 (FBM with 3–6 octaves)
- **Charts:** Chart.js 4.5 (economy price graph)
- **Storage:** idb-keyval 6.2 (IndexedDB save/load)
- **Declared but unused:** cannon-es 0.20 (physics engine)
- **Tests:** Vitest 4.0 (no tests written yet)

**World:** 128×128 tile grid, 9 biomes, 6 resource types, 8 building types, 6 animal species.
**Agents:** Up to 250, each with 5 personality traits, 4-tier needs hierarchy, episodic memory (80 slots), relationship graph, and combat/trade/reproduction systems.

---

## Current State

### Working
- Procedural island generation with FBM heightmap, moisture, temperature → biome assignment
- River carving (3–4 rivers per world, greedy downhill descent)
- Full terrain rendering with vertex colours and elevation
- Day/night cycle with sun orbit and ambient light modulation
- 74 god powers across 5 tabs (terrain, creatures, resources, disasters, time)
- Brush tool with 5 sizes and circular application area
- Agent AI: needs-based decision tree, memory system, personality-driven behaviour
- Agent combat with damage, XP, kill tracking, inventory drop on death
- Agent trading (resource matching between agents)
- Agent reproduction with personality mutation (±15%)
- Information sharing between nearby agents (memory propagation)
- Faction emergence through trust and sociability thresholds
- Settlement formation when 3+ faction members cluster
- Building placement (8 types with distinct visuals)
- Animal AI: predator hunting, prey fleeing, wandering
- Global economy: supply/demand pricing with smoothed updates
- 10 disaster types (lightning, meteor, earthquake, flood, plague, drought, wildfire, tornado, volcano, curse)
- Raider summoning with hostile faction creation
- Fire spread system (random diffusion to adjacent flammable tiles)
- Corruption spread from cursed tiles
- Save/load to IndexedDB
- World regeneration
- UI: top bar (clock, population, events), left sidebar (agent/settlement details with personality radar, memory log, relationship list), right sidebar (world stats, economy chart, market ticker)
- Thought bubbles (DOM overlay, pooled, culled by zoom distance)
- Procedural pixel art icons for all 74 powers (16×16 canvas rendering)

### Incomplete or Partial
- `toggle_daynight` power is defined in PowerDefinitions but has no case in the applyPower switch — clicking it does nothing
- Fish animal type is defined in constants but never spawned (no water-based movement)
- Faction territory tracking: `territory` Set exists on Faction but is never populated
- Trade routes: declared on Settlement but never implemented
- Building costs are defined in constants but never checked — buildings are free to place
- Settlement local economy (`prices`, `resources`) exists but doesn't connect to global economy or agent decisions
- Inter-faction diplomacy: relations exist (-1 to 1) but only raiders use them; no wars, alliances, or treaties
- Agent experience is tracked but has no effect (no skill progression)
- Agent `role` field (leader/farmer/miner) has minimal gameplay impact
- `cannon-es` physics engine is in dependencies but completely unused

### Not Implemented
- Pathfinding (agents use direct movement, get stuck on water/mountains)
- Sound / music
- Chunk-based terrain (single monolithic mesh)
- LOD for terrain or entities
- Minimap
- Tutorial or onboarding
- Mobile / touch input
- Tests (Vitest configured but no test files)

---

## Architecture

### File / Module Map

```
/c/Code/game/
├── index.html                          # Single page, canvas + UI overlay
├── package.json                        # Vite + Three.js + dependencies
├── src/
│   ├── main.js                         # Entry point, game loop, input, spawning, save/load
│   ├── styles.css                      # All CSS (dark theme, gold accents)
│   │
│   ├── world/
│   │   ├── WorldState.js               # Tile grid, time/season, disasters, events
│   │   ├── WorldGen.js                 # Simplex noise FBM, biome assignment, rivers
│   │   └── Renderer.js                 # Three.js scene, camera, terrain mesh, instanced entities
│   │
│   ├── agents/
│   │   ├── Agent.js                    # 984-line agent AI (personality, needs, memory, combat, trade)
│   │   ├── Animal.js                   # Simple predator/prey behaviour
│   │   ├── Faction.js                  # Group membership, relations, stats
│   │   └── Settlement.js               # Population hub, buildings, local pricing
│   │
│   ├── economy/
│   │   └── Economy.js                  # Global supply/demand price simulation
│   │
│   ├── powers/
│   │   ├── PowerDefinitions.js         # Tab structure and power metadata (74 powers)
│   │   └── PowerActions.js             # Power implementations (terrain, creatures, disasters, time)
│   │
│   ├── ui/
│   │   ├── PowerBar.js                 # Tab switching, tool selection, brush size, time control callback
│   │   ├── Sidebars.js                 # Agent details, world stats, economy chart, event ticker
│   │   └── PixelIcons.js               # Procedural 16×16 pixel art for all powers (1481 lines)
│   │
│   └── utils/
│       ├── constants.js                # Enums, colours, thresholds, names, config values
│       └── helpers.js                  # Math utilities, random, colour conversion
```

### Data Flow

```
Input (mouse/keyboard)
    │
    ├─ Camera control (WASD, middle-drag, scroll)
    ├─ Power selection (tab click → tool click)
    └─ Power application (left-click or drag on canvas)
           │
           ▼
    applyPower() ──► WorldState mutation (tiles, agents, buildings)
           │
           ▼
    Renderer.updateTerrainRegion() ──► GPU vertex buffer updates
           │
           ▼
    gameLoop (requestAnimationFrame @ 60fps)
        ├─ Simulation: world.advanceTick() → agent.tick() → animal.tick()
        │   ├─ Agent AI decision tree (needs → behaviour → actions)
        │   ├─ Plague/fire/corruption spread (periodic)
        │   ├─ Faction/settlement processing (periodic)
        │   └─ Economy update (every 100 ticks)
        │
        └─ Rendering: camera → cursor → agents → animals → buildings → day/night → fire → render
                                                                                          │
                                                                                          ▼
                                                                                    Three.js WebGL draw
```

### Entity System

Not a formal ECS. Agents are monolithic class instances (~50 fields each). The `Agent.tick()` method runs a hierarchical decision tree:

```
computeNeeds(world)
    │
    ├─ survival > 70 → trySurvival() → fight / flee / eat
    ├─ comfort  > 50 → tryComfort()  → stockpile food / gather materials / go home
    ├─ social   > 30 → trySocial()   → trade / share info / seek group
    ├─ ambition > 10 → tryAmbition() → steal / hoard / explore / reproduce
    └─ else          → wander randomly
```

Animals use a simpler branch: `predator ? hunt : flee-or-wander`.

### Rendering Pipeline

1. **Terrain:** Single `PlaneGeometry(128, 128, 127, 127)` — 16,384 vertices. Vertex positions encode elevation; vertex colours encode biome. Updated per-region via `updateTerrainRegion()` (batched normals recomputation).
2. **Agents:** `InstancedMesh` (ConeGeometry × 250 max). Matrix and colour attributes updated every frame from agent positions.
3. **Animals:** `InstancedMesh` (SphereGeometry × 100 max). Same per-frame update.
4. **Buildings:** Individual `Mesh` objects in a `Group`. Fully rebuilt on any building change (dispose + recreate all).
5. **Effects:** Fire cones with sine-wave animation. Cursor/brush rings.
6. **Thought bubbles:** DOM overlay. 30-element pool. World→screen projection via `Vector3.project()`. Culled at camera distance > 80.
7. **Shadows:** PCFSoftShadowMap, 2048×2048, single directional light.

### Map System

Flat 128×128 array (`world.tiles[]`, row-major: `tiles[z * 128 + x]`). No chunking, no spatial index. All spatial queries (agent proximity, resource search, danger avoidance) use brute-force iteration with distance checks.

---

## Game Systems

### Terrain & Biomes

**9 biomes:** Deep Ocean, Shallow Water, Sand, Grass, Forest, Stone, Snow, Desert, Dirt.

**Generation:** Simplex noise FBM → heightmap (6 octaves) + moisture map (4 octaves) + temperature map (3 octaves). Island falloff centres land mass. Biome thresholds based on elevation, moisture, and temperature. Rivers carved via greedy downhill descent from peaks.

**Vertex colour mapping:** Each biome has a fixed hex colour in `BIOME_COLORS`. Fire overrides to `0xff4400`, curse to `0x440066`, blessed tiles brighten by (+0.15R, +0.2G, +0.1B).

**Elevation:** 0–8 range, rendered at `elevation * 0.5` world units. Affects biome assignment, flood vulnerability (< 2), pathability (water tiles impassable).

### Creatures / Agent AI

**Personality (5 traits, 0–1):** Aggression, Curiosity, Sociability, Greed, Caution. Inherited from parent with ±0.15 mutation. Drives all decision-making.

**Needs (4 tiers, 0–100):**
- *Survival:* Based on HP ratio, nearby threats, hunger (food < 3 → +40)
- *Comfort:* Food stockpile, material reserves, distance from home
- *Social:* Nearby agents, faction membership, recent interactions
- *Ambition:* Greed, experience, personality-driven

**Memory (80 slots):** Types: resource, trade, kill, attacked, danger, birth. Each has strength (0–1) that decays over time at type-specific rates (traumatic: 0.00005, trivial: 0.001). Used for resource seeking (avoids danger-marked areas), relationship building, and information sharing.

**Relationships:** Per-agent trust values (-100 to +100). Modified by: trading (+10), combat (-20), faction membership (+15), information sharing (+5). Labels: Ally (≥60), Friend (≥25), Neutral, Rival, Enemy (≤-60).

**Combat:** `damage = max(1, attack + tacticsBonus - defense*0.5 + random(-2, 2))`. Tactics bonus (+3) applies if agent has losing streak vs opponent. XP: +1 per hit, +10 per kill. Full inventory dropped on death.

**Trading:** Agents with excess of one resource and need of another exchange up to 3 units. No price consideration. Mutual trust +10.

**Reproduction:** Requires age > 2000 ticks, food > 8, HP > 60%, population < 250. Costs 4 food. Child spawns at ±2 tiles with mutated personality.

**Exploration:** Picks 5 random directions, chooses one farthest from danger memories (weighted by caution).

### Animals

**6 species:** Deer (30 HP, prey), Rabbit (10 HP, prey), Fish (5 HP, unused), Wolf (60 HP, predator, 8 atk), Bear (120 HP, predator, 15 atk), Dragon (500 HP, predator, 40 atk).

**Predators:** Hunt agents/animals within 15 tiles. Attack at distance < 1.5.
**Prey:** Flee predators (8-tile radius) or agents (5-tile radius) at 5× speed. Wander otherwise.

No reproduction, no pack behaviour, no resource consumption.

### Factions

**Formation:** Two unaffiliated agents with mutual trust > 15 and sociability > 0.4/0.6 can form a faction. Single agents join existing factions if trust > 20 with a member and sociability > 0.3.

**Name generation:** Random prefix (Iron, Golden, Shadow, Storm, etc.) + suffix (Clan, Legion, Order, etc.).

**Stats computed per update:** Total wealth (gold only), military strength (sum of attack + defense).

**Relations:** -1 to 1 per faction pair. Only raiders set hostile relations. No war/alliance mechanics.

### Resources & Economy

**6 resource types:** Wood, Stone, Ore, Food, Gold, Rare Mineral.

**Tile resources:** Each tile has current and max amounts per resource. Regenerated every 50 ticks with seasonal multiplier (Spring 1.2×, Summer 1.0×, Autumn 0.8×, Winter 0.4×) and fertility/blessed modifiers.

**Global economy:** Updated every 100 ticks. Price formula: `price = basePrice * 0.95 + (demand+10)/(supply+10) * 5 * 0.05`. Supply aggregated from all agent inventories + settlement stockpiles. Demand based on population × resource multiplier (food 2×, others 0.5×). Price history stored (rolling 100 samples) and graphed.

**Settlement economy:** Local `updatePrices()` using `(demand/supply)*5`, but this is never connected to agent trading decisions or global prices.

### Disasters

| Disaster | Area | Effect |
|----------|------|--------|
| Lightning | Single tile | 80 damage to agents, starts fire on forest/grass |
| Meteor | Radius 4 | Crater (-2 elev center), rare minerals 30%, fire, 80/40 damage, destroys buildings |
| Earthquake | Radius 5+2×brush | Random elevation ±1.5, 40% building collapse |
| Flood | Radius 4+2×brush | Tiles with elevation < 2 become water for 200 ticks |
| Plague | Radius 5 | Infects agents (0.3 HP/tick), 5% spread within 3 tiles, 0.5% recovery |
| Drought | Radius 8+3×brush | Forest→Dirt, Grass→Desert, Water→Sand, zeroes food/wood/fertility |
| Wildfire | 3×3 | Starts fire, spreads via world.spreadFires() each tick |
| Tornado | 50-step path | Destroys buildings, 20 damage + displacement to agents |
| Volcano | 3×3 peak + 4 lava flows | Elevation 8, fire, ore deposits in lava paths, kills agents within 5 |
| Curse | Brush area | Cursed flag, corruption spreads 5%/100 ticks, removes resources |
| Raid | Point | 8 hostile agents targeting nearest settlement |

### Time & Seasons

**Tick rate:** 200 ticks per day. Sim speed: 1×–20× (ticks per frame iteration). Day counter increments at tick % 200 === 0.

**Seasons:** 30 days each. Cycle: Spring → Summer → Autumn → Winter. Affects resource regeneration rate (1.2×–0.4×).

**Time of day:** `timeOfDay = (tick % 200) / 200` (0–1). Night when > 0.65 or < 0.15.

### Day/Night Cycle

**Day:** Sun intensity 0.4–1.2 (sinusoidal), ambient 0.3–0.6 intensity with `0x404060` colour, sky blue background.

**Night:** Sun intensity 0.3, ambient 0.5 intensity with `0x4466aa` colour (blue-tinted twilight), dark blue background `0x1a2a4a`. Maintains ~45% visibility.

**Sun orbit:** Directional light position follows `cos/sin(timeOfDay * 2π) * 60` around world centre.

### Brush Tools

**Sizes:** 1–5 (radius = size - 1). Circular area: tiles where `dx² + dz² ≤ (radius + 0.5)²`.

**Continuous powers** (apply while dragging): All `paint_*`, `raise/lower_elevation`, `plant_forest`, `erode`, `place_river`, `spawn_berries`, `place_ore`, `place_crystal`, `fertile_soil`, `bless_tile`, `curse_tile`, `drop_*`.

**Discrete powers** (apply on click): `spawn_agent`, `spawn_tribe`, all animal spawns, `spawn_village`, all building placements, all disasters, `bless_agent`, `magic_well`, `legendary_item`.

**Time controls:** Execute immediately on button click (not on world click). Handled via `PowerBar.onTimeControl` callback.

**Throttle:** Time-based at 16ms minimum interval (was previously tick-gated, which blocked painting when paused).

**Terrain update:** After brush application, `updateTerrainRegion(cx, cz, radius + 2)` batches vertex position/colour writes and calls `computeVertexNormals()` once.

---

## Known Bugs

### Fixed (recent)
1. **Night too dark** — Ambient was 0.2 intensity with near-black colours. Now 0.5 intensity, `0x4466aa` blue tint, ~45% brightness.
2. **Time tab not functioning** — Time control buttons (pause, speed, save/load) only toggled selection state; required a world click to execute. Now execute immediately via callback.
3. **Brush painting lag** — `computeVertexNormals()` was called per-tile (hundreds of times per brush stroke). Batched to once per region. Throttle changed from tick-gated to 16ms time-based.

### Open
4. **`toggle_daynight` power does nothing** — Defined in PowerDefinitions (`id: 'toggle_daynight'`) but has no case in the `applyPower()` switch statement. Clicking it executes via the time control callback path but hits no handler.
5. **No pathfinding** — Agents use `moveToward()` with direct movement. They walk into water/mountain tiles that are impassable and get stuck. No A* or navigation mesh.
6. **Building mesh recreation is O(n)** — `updateBuildings()` disposes and recreates every building mesh when any building changes. With many buildings this causes frame drops.
7. **Fish animal type unused** — Defined in constants but never spawned. No water-based movement system exists.
8. **Building costs not enforced** — `BUILDING_COSTS` defined in constants but `placeBuilding()` never checks or deducts resources.
9. **Agent trade ignores prices** — Economy system computes prices but trading is pure barter (excess↔need matching).
10. **Faction territory never populated** — `Faction.territory` Set is declared but nothing adds to it.
11. **Settlement economy disconnected** — Settlement has `resources` and `prices` but these don't affect agent behaviour or connect to global economy.
12. **Save/load doesn't persist animals, factions, settlements, or buildings list** — Only agents, tiles, tick/day/season, and globalPrices are serialised. Loading a save loses all animals, factions, settlements, and buildings (though tile.building is preserved, world.buildings is not rebuilt from it).

---

## Roadmap

### Priority 1 — Critical Fixes
- [ ] Implement `toggle_daynight` in applyPower (toggle `world.isNight` or skip to next phase)
- [ ] Fix save/load to persist animals, factions, settlements, and buildings
- [ ] Implement basic pathfinding (flood-fill or BFS for passability checking; prevent agents from targeting impassable tiles)

### Priority 2 — Performance
- [ ] Batch building rendering with InstancedMesh (one per building type) instead of individual meshes
- [ ] Add spatial hash for agent proximity queries (faction formation, combat, plague spread all do O(n²) agent iteration)
- [ ] Reduce thought bubble DOM updates (currently projects all agents every frame even if nothing changed)

### Priority 3 — Gameplay Depth
- [ ] Enforce building costs (deduct from settlement/agent resources)
- [ ] Connect settlement economy to agent trade decisions (agents check local prices)
- [ ] Implement faction diplomacy (wars triggered by negative relations, alliances by positive)
- [ ] Add agent skill progression (experience → stat boosts)
- [ ] Implement agent roles with distinct behaviour (farmers farm, miners mine, soldiers patrol)
- [ ] Animal reproduction and population dynamics

### Priority 4 — Polish
- [ ] Minimap (canvas overlay showing terrain colours, agent dots, settlement markers)
- [ ] Keyboard shortcuts for power tabs and common tools (1–5 for tabs, Q/E for brush size)
- [ ] Sound effects (ambient, combat, disasters)
- [ ] Smooth day/night transitions (lerp between day/night values instead of hard switch)
- [ ] Seasonal visual changes (terrain colour shifts, snow in winter)
- [ ] Tutorial overlay for first-time players

### Priority 5 — Future Features
- [ ] A* pathfinding with navigation mesh
- [ ] Trade routes and caravans between settlements
- [ ] Family trees / dynasty tracking
- [ ] Tech tree for settlements (unlock building types through research)
- [ ] Custom scenario creation (preset maps, agent configurations)
- [ ] Chunk-based terrain for larger worlds (256×256+)
- [ ] Use cannon-es physics for ragdoll deaths, projectiles, or water simulation

---

## Technical Notes

### Performance Considerations

**Terrain geometry:** 128×128 = 16,384 vertices. Single mesh is fine at this scale. `computeVertexNormals()` on the full geometry costs ~2ms — acceptable once per brush stroke but not per-tile. The batched `updateTerrainRegion()` fixed this.

**Agent updates:** 250 agents × per-frame tick = 250 `Agent.tick()` calls. Each does: `computeNeeds()` (iterates nearby agents O(n)), `decide()` (may iterate tiles in 10-radius), movement. At 20× speed this runs 20 times per frame. Profile target: < 8ms total for simulation at 20×.

**InstancedMesh:** Agents (250) and animals (100) use instanced rendering — 1 draw call each. Matrix updates are O(n) per frame but cheap (just `setMatrixAt`). Colour updates via `InstancedBufferAttribute`.

**Buildings:** Currently individual meshes. At 50+ buildings, `updateBuildings()` disposal + recreation becomes noticeable. Should batch per building type using InstancedMesh.

**Economy update:** O(agents + settlements) every 100 ticks. Negligible.

**Plague/fire spread:** O(infected × agents) every 10 ticks for plague. O(fires) every 10 ticks for fire. Could become expensive with large outbreaks but typically fine.

### Architectural Debt

1. **No spatial indexing.** All proximity queries are brute-force O(n) or O(n²). A grid-based spatial hash (cell size 8–16) would make agent interaction checks O(1) amortised.

2. **Monolithic Agent class.** At 984 lines, Agent.js handles AI, combat, trading, reproduction, memory, and movement. Could be decomposed into behaviour modules but the tight coupling between needs and actions makes this non-trivial.

3. **Building system is naive.** Individual meshes with full rebuild on change. Should use InstancedMesh per building type with a dirty flag.

4. **No event system.** Components communicate through direct method calls and shared mutable state. A pub/sub event bus would decouple simulation from rendering and UI.

5. **Save/load is incomplete.** Only a subset of world state is serialised. Animals, factions, settlements, and buildings need to be added. Agent serialisation exists but doesn't restore all runtime state (memories with decay, relationships as Map).

6. **Day/night is a hard switch.** `isNight` is boolean. The transition from day to night is instant, not gradual. Should lerp lighting values over a transition period.

7. **CSS is monolithic.** 439 lines in a single file. Manageable at current size but will need splitting if UI grows.

### Rendering Pipeline Detail

```
Frame (requestAnimationFrame)
├── Simulation phase (try/catch isolated)
│   ├── world.advanceTick() × simSpeed
│   │   ├── Tick counter, timeOfDay, day/season updates
│   │   ├── Resource regeneration (every 50 ticks)
│   │   ├── Fire spread (every 10 ticks)
│   │   └── Corruption spread (every 100 ticks)
│   ├── Agent ticks (all alive agents)
│   ├── Animal ticks (all alive animals)
│   ├── Agent interactions (every 10 ticks)
│   ├── Faction processing (every 50 ticks)
│   └── Economy + settlements + floods (every 100 ticks)
│
├── Render phase (always runs)
│   ├── updateCamera(dt)           — WASD movement, orbit, zoom
│   ├── updateCursor(pos, size)    — brush indicator ring
│   ├── updateAgents()             — InstancedMesh matrices + colours
│   ├── updateThoughtBubbles()     — DOM overlay projection
│   ├── updateAnimals()            — InstancedMesh matrices + colours
│   ├── updateDayNight()           — sun position, ambient, sky colour
│   ├── updateFireEffects()        — fire cone animation
│   └── renderer.render()          — Three.js draw call
│
└── UI phase (throttled)
    ├── sidebars.update()          — every 30 frames
    └── sidebars.updateEconomyChart() — every 120 frames
```

### Key Constants

| Constant | Value | Notes |
|----------|-------|-------|
| WORLD_SIZE | 128 | Tile grid dimension |
| MAX_ELEVATION | 8 | Rendered at ×0.5 = 4 world units max |
| TICKS_PER_DAY | 200 | |
| DAYS_PER_SEASON | 30 | Full year = 120 days = 24,000 ticks |
| Max agents (rendered) | 250 | InstancedMesh limit |
| Max animals (rendered) | 100 | InstancedMesh limit |
| Max memories per agent | 80 | Weakest evicted on overflow |
| Agent speed | 0.02–0.035 | Tiles per tick |
| Repro min age | 2000 ticks | ~10 in-game days |
| Repro cooldown | 3000 ticks | ~15 in-game days |
| Shadow map | 2048×2048 | PCFSoftShadowMap |
| Thought bubble pool | 30 | DOM elements, reused |
