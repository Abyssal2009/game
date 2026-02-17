import { WorldState } from './world/WorldState.js';
import { generateWorld } from './world/WorldGen.js';
import { Renderer } from './world/Renderer.js';
import { Agent } from './agents/Agent.js';
import { Animal } from './agents/Animal.js';
import { Faction } from './agents/Faction.js';
import { Settlement } from './agents/Settlement.js';
import { Economy } from './economy/Economy.js';
import { PowerBar } from './ui/PowerBar.js';
import { Sidebars } from './ui/Sidebars.js';
import { applyPower } from './powers/PowerActions.js';
import { ANIMAL_TYPES, BIOMES } from './utils/constants.js';
import { randFloat, randInt, clamp } from './utils/helpers.js';

// ---- Init ----
const canvas = document.getElementById('game-canvas');
const world = new WorldState();
const heightmap = generateWorld(world);
const renderer = new Renderer(canvas, world);
renderer.buildTerrain();

const economy = new Economy(world);
const powerBar = new PowerBar();
const sidebars = new Sidebars(world);

// Wire up time controls to execute immediately from the UI
powerBar.onTimeControl = (powerId) => {
  if (powerId === 'regen_world') {
    regenerateWorld();
  } else if (powerId === 'save_world') {
    saveWorld();
  } else if (powerId === 'load_world') {
    loadWorld();
  } else {
    applyPower(powerId, world, 0, 0, 1, renderer);
  }
};

// Spawn initial agents
spawnInitialPopulation();

// Spawn some animals
spawnInitialAnimals();

// ---- Input handling ----
let mouseDown = false;
let mouseWorldPos = null;
let lastApplyTime = 0;

canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    mouseDown = true;
    handleWorldClick(e);
  } else if (e.button === 1) {
    renderer.isDragging = true;
    renderer.lastMouse = { x: e.clientX, y: e.clientY };
    e.preventDefault();
  }
});

canvas.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
  if (e.button === 1) renderer.isDragging = false;
});

canvas.addEventListener('mousemove', (e) => {
  mouseWorldPos = renderer.raycast(e.clientX, e.clientY);

  if (renderer.isDragging) {
    const dx = e.clientX - renderer.lastMouse.x;
    const dy = e.clientY - renderer.lastMouse.y;
    renderer.cameraAngle += dx * 0.005;
    renderer.cameraPitch = clamp(renderer.cameraPitch + dy * 0.005, 0.1, Math.PI * 0.45);
    renderer.lastMouse = { x: e.clientX, y: e.clientY };
  }

  if (mouseDown && powerBar.selectedPower && powerBar.isContinuous(powerBar.selectedPower)) {
    const now = performance.now();
    if (mouseWorldPos && now - lastApplyTime >= 16) {
      const tx = Math.floor(mouseWorldPos.x);
      const tz = Math.floor(mouseWorldPos.z);
      applyPower(powerBar.selectedPower, world, tx, tz, powerBar.brushSize, renderer);
      lastApplyTime = now;
    }
  }
});

canvas.addEventListener('wheel', (e) => {
  renderer.cameraDistance = clamp(renderer.cameraDistance + e.deltaY * 0.05, 10, 150);
  e.preventDefault();
}, { passive: false });

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key in renderer.cameraKeys) renderer.cameraKeys[key] = true;
  if (key === ' ') { world.paused = !world.paused; e.preventDefault(); }
});

document.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (key in renderer.cameraKeys) renderer.cameraKeys[key] = false;
});

function handleWorldClick(e) {
  const pos = renderer.raycast(e.clientX, e.clientY);
  if (!pos) return;

  const tx = Math.floor(pos.x);
  const tz = Math.floor(pos.z);

  if (powerBar.selectedPower) {
    if (powerBar.isTimeControl(powerBar.selectedPower)) {
      if (powerBar.selectedPower === 'regen_world') {
        regenerateWorld();
      } else if (powerBar.selectedPower === 'save_world') {
        saveWorld();
      } else if (powerBar.selectedPower === 'load_world') {
        loadWorld();
      } else {
        applyPower(powerBar.selectedPower, world, tx, tz, powerBar.brushSize, renderer);
      }
    } else {
      applyPower(powerBar.selectedPower, world, tx, tz, powerBar.brushSize, renderer);
      if (powerBar.selectedPower.startsWith('place_') || powerBar.selectedPower === 'spawn_village') {
        renderer.updateBuildings();
      }
    }
  } else {
    const agent = renderer.raycastAgents(e.clientX, e.clientY);
    if (agent) {
      sidebars.showAgentDetails(agent);
    } else {
      for (const s of world.settlements) {
        if (Math.abs(s.x - tx) < 4 && Math.abs(s.z - tz) < 4) {
          sidebars.showSettlementDetails(s);
          break;
        }
      }
    }
  }
}

// ---- Plague processing ----
function processPlagueSpread() {
  if (world.plagues.size === 0) return;

  const newInfected = [];
  for (const infectedId of world.plagues) {
    const infected = world.agents.find(a => a.id === infectedId);
    if (!infected || !infected.alive) {
      world.plagues.delete(infectedId);
      continue;
    }

    infected.hp -= 0.3;
    if (infected.hp <= 0) {
      infected.alive = false;
      world.plagues.delete(infectedId);
      world.addEvent(`${infected.name} died from plague`);
      continue;
    }

    for (const a of world.agents) {
      if (!a.alive || world.plagues.has(a.id) || a.immunities.has('plague')) continue;
      const d = Math.sqrt((a.x - infected.x) ** 2 + (a.z - infected.z) ** 2);
      if (d < 3 && Math.random() < 0.05) {
        newInfected.push(a.id);
      }
    }

    if (Math.random() < 0.005) {
      world.plagues.delete(infectedId);
      infected.immunities.add('plague');
      world.addEvent(`${infected.name} recovered from plague`);
    }
  }

  for (const id of newInfected) world.plagues.add(id);
}

// ---- Flood processing ----
function processFloods() {
  for (let i = world.floods.length - 1; i >= 0; i--) {
    const flood = world.floods[i];
    flood.life--;
    if (flood.life <= 0) {
      for (const ft of flood.tiles) {
        const t = world.getTile(ft.x, ft.z);
        if (t && t.flooded) {
          t.flooded = false;
          t.biome = BIOMES.GRASS;
          renderer.updateTerrainTile(ft.x, ft.z);
        }
      }
      world.floods.splice(i, 1);
    }
  }
}

// ---- Faction emergence ----
function processFactions() {
  for (const a of world.agents) {
    if (!a.alive || a.factionId !== null) continue;

    for (const other of world.agents) {
      if (!other.alive || other === a || other.factionId === null) continue;
      const d = Math.sqrt((a.x - other.x) ** 2 + (a.z - other.z) ** 2);
      if (d < 5) {
        const rel = a.getRelationship(other.id);
        if (rel.trust > 20 && a.personality.sociability > 0.3) {
          const faction = world.factions.find(f => f.id === other.factionId);
          if (faction) {
            faction.addMember(a);
            a.modifyRelationship(other.id, 15);
            break;
          }
        }
      }
    }

    if (a.factionId === null && a.personality.sociability > 0.6 && a.personality.aggression < 0.7) {
      for (const other of world.agents) {
        if (!other.alive || other === a || other.factionId !== null) continue;
        const d = Math.sqrt((a.x - other.x) ** 2 + (a.z - other.z) ** 2);
        if (d < 4 && other.personality.sociability > 0.4) {
          const relA = a.getRelationship(other.id);
          const relB = other.getRelationship(a.id);
          if (relA.trust > 15 && relB.trust > 15) {
            const faction = new Faction(a.charisma > other.charisma ? a : other);
            faction.addMember(a);
            faction.addMember(other);
            world.factions.push(faction);
            a.modifyRelationship(other.id, 20);
            other.modifyRelationship(a.id, 20);
            world.addEvent(`${faction.name} was formed by ${a.name} and ${other.name}`);
            break;
          }
        }
      }
    }
  }

  for (const f of world.factions) {
    f.updateStats(world.agents);
    for (const mid of f.memberIds) {
      const agent = world.agents.find(a => a.id === mid);
      if (!agent || !agent.alive) f.memberIds.delete(mid);
    }
  }

  for (let i = world.factions.length - 1; i >= 0; i--) {
    if (world.factions[i].getMemberCount() === 0) {
      world.factions.splice(i, 1);
    }
  }
}

// ---- Settlement formation ----
function processSettlements() {
  for (const faction of world.factions) {
    if (faction.settlements.length > 0) continue;
    if (faction.getMemberCount() < 3) continue;

    let cx = 0, cz = 0, count = 0;
    for (const a of world.agents) {
      if (!a.alive || a.factionId !== faction.id) continue;
      cx += a.x; cz += a.z; count++;
    }
    if (count < 3) continue;
    cx /= count; cz /= count;

    let clustered = 0;
    for (const a of world.agents) {
      if (!a.alive || a.factionId !== faction.id) continue;
      if (Math.sqrt((a.x - cx) ** 2 + (a.z - cz) ** 2) < 8) clustered++;
    }

    if (clustered >= 3 && Math.random() < 0.01) {
      const sx = Math.floor(cx), sz = Math.floor(cz);
      if (world.isPassable(sx, sz)) {
        const settlement = new Settlement(sx, sz, faction.id);
        settlement.population = clustered;
        world.settlements.push(settlement);
        faction.settlements.push(settlement.id);

        world.buildings.push({ type: 'house', x: sx, z: sz, hp: 100 });
        world.buildings.push({ type: 'house', x: sx + 2, z: sz, hp: 100 });
        const t = world.getTile(sx, sz);
        if (t) t.building = 'house';
        const t2 = world.getTile(sx + 2, sz);
        if (t2) t2.building = 'house';

        for (const a of world.agents) {
          if (a.alive && a.factionId === faction.id) {
            a.homeSettlement = settlement.id;
          }
        }

        renderer.updateBuildings();
        world.addEvent(`${faction.name} founded ${settlement.name}`);
      }
    }
  }

  for (const s of world.settlements) {
    s.population = world.agents.filter(a => a.alive && a.homeSettlement === s.id).length;
    if (s.population > s.buildings.length * 2 && Math.random() < 0.005) {
      const bx = s.x + randInt(-3, 3);
      const bz = s.z + randInt(-3, 3);
      const t = world.getTile(bx, bz);
      if (t && !t.building && world.isPassable(bx, bz)) {
        const types = ['house', 'farm', 'workshop', 'market'];
        const type = types[randInt(0, types.length - 1)];
        t.building = type;
        world.buildings.push({ type, x: bx, z: bz, hp: 100 });
        s.addBuilding(type, bx, bz);
        renderer.updateBuildings();
      }
    }
  }
}

// ---- Agent aggression ----
function processAgentInteractions() {
  for (const a of world.agents) {
    if (!a.alive) continue;
    if (world.tick % 5 === (a.id % 5)) {
      a.checkAggression(world);
    }
  }
}

// ---- Main loop ----
let lastTime = performance.now();
let uiUpdateCounter = 0;

function gameLoop(time) {
  requestAnimationFrame(gameLoop);

  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  // Simulation — errors here must never block rendering
  try {
    world.advanceTick();

    if (!world.paused) {
      for (const a of world.agents) {
        try { a.tick(world); } catch (e) { console.error('Agent tick error:', a.name, e); }
      }
      for (const a of world.animals) {
        try { a.tick(world); } catch (e) { console.error('Animal tick error:', e); }
      }

      if (world.tick % 10 === 0) {
        processAgentInteractions();
        processPlagueSpread();
      }
      if (world.tick % 50 === 0) {
        processFactions();
      }
      if (world.tick % 100 === 0) {
        economy.update();
        processSettlements();
        processFloods();
      }
    }
  } catch (e) {
    console.error('Simulation error:', e);
  }

  // Rendering — always runs regardless of simulation errors
  renderer.updateCamera(dt);

  if (powerBar.selectedPower) {
    renderer.updateCursor(mouseWorldPos, powerBar.brushSize);
  } else {
    renderer.updateCursor(null, 1);
  }

  renderer.updateAgents();
  renderer.updateThoughtBubbles();
  renderer.updateAnimals();
  renderer.updateDayNight();
  renderer.updateFireEffects();
  renderer.render();

  uiUpdateCounter++;
  if (uiUpdateCounter % 30 === 0) sidebars.update();
  if (uiUpdateCounter % 120 === 0) sidebars.updateEconomyChart();
}

// ---- Initial population ----
function spawnInitialPopulation() {
  const count = 50;
  let spawned = 0, attempts = 0;
  while (spawned < count && attempts < 5000) {
    attempts++;
    const x = randInt(10, world.size - 10);
    const z = randInt(10, world.size - 10);
    if (world.isPassable(x, z) && !world.isWater(x, z)) {
      const tile = world.getTile(x, z);
      if (tile && tile.elevation > 0.5 && tile.elevation < 5) {
        world.agents.push(new Agent(x + 0.5, z + 0.5));
        spawned++;
      }
    }
  }
  world.addEvent(`${spawned} agents appeared in the world`);
}

function spawnInitialAnimals() {
  const types = [
    { type: ANIMAL_TYPES.DEER, count: 15 },
    { type: ANIMAL_TYPES.RABBIT, count: 20 },
    { type: ANIMAL_TYPES.WOLF, count: 5 },
    { type: ANIMAL_TYPES.BEAR, count: 3 },
  ];
  for (const { type, count } of types) {
    let spawned = 0;
    for (let attempt = 0; attempt < 500 && spawned < count; attempt++) {
      const x = randInt(5, world.size - 5);
      const z = randInt(5, world.size - 5);
      if (world.isPassable(x, z) && !world.isWater(x, z)) {
        world.animals.push(new Animal(x + 0.5, z + 0.5, type));
        spawned++;
      }
    }
  }
}

// ---- Save/Load ----
async function saveWorld() {
  const { set } = await import('idb-keyval');
  const state = {
    tick: world.tick, day: world.day, season: world.season,
    tiles: world.tiles.map(t => ({
      biome: t.biome, elevation: t.elevation,
      resources: { ...t.resources }, maxResources: { ...t.maxResources },
      fertility: t.fertility, blessed: t.blessed, cursed: t.cursed,
      building: t.building,
    })),
    agents: world.agents.map(a => a.serialize()),
    globalPrices: { ...world.globalPrices },
  };
  await set('emergent-realms-save', state);
  world.addEvent('World saved!');
}

async function loadWorld() {
  const { get } = await import('idb-keyval');
  const state = await get('emergent-realms-save');
  if (!state) { world.addEvent('No save found!'); return; }
  world.tick = state.tick;
  world.day = state.day;
  world.season = state.season;
  world.globalPrices = state.globalPrices;
  for (let i = 0; i < state.tiles.length; i++) {
    Object.assign(world.tiles[i], state.tiles[i]);
  }
  world.agents = state.agents.map(sa => {
    const a = new Agent(sa.x, sa.z, sa);
    Object.assign(a, sa);
    return a;
  });
  renderer.buildTerrain();
  renderer.updateBuildings();
  world.addEvent('World loaded!');
}

function regenerateWorld() {
  world.agents = [];
  world.animals = [];
  world.buildings = [];
  world.factions = [];
  world.settlements = [];
  world.fires = [];
  world.floods = [];
  world.plagues.clear();
  world.cursedTiles.clear();
  world.events = [];
  world.tick = 0;
  world.day = 1;
  world.season = 0;
  generateWorld(world);
  renderer.buildTerrain();
  renderer.updateBuildings();
  spawnInitialPopulation();
  spawnInitialAnimals();
  world.addEvent('A new world was born!');
}

// Start
requestAnimationFrame(gameLoop);
