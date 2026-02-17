import { BIOMES, RESOURCES, BUILDING_TYPES, ANIMAL_TYPES } from '../utils/constants.js';
import { Agent } from '../agents/Agent.js';
import { Animal } from '../agents/Animal.js';
import { Faction } from '../agents/Faction.js';
import { Settlement } from '../agents/Settlement.js';
import { clamp, randFloat, randInt } from '../utils/helpers.js';

export function applyPower(powerId, world, tx, tz, brushSize, renderer) {
  const radius = brushSize - 1;

  function forBrush(fn) {
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dz * dz > (radius + 0.5) * (radius + 0.5)) continue;
        fn(tx + dx, tz + dz);
      }
    }
  }

  switch (powerId) {
    // Terrain painting
    case 'paint_grass': forBrush((x, z) => paintBiome(world, x, z, BIOMES.GRASS)); break;
    case 'paint_sand': forBrush((x, z) => paintBiome(world, x, z, BIOMES.SAND)); break;
    case 'paint_desert': forBrush((x, z) => paintBiome(world, x, z, BIOMES.DESERT)); break;
    case 'paint_snow': forBrush((x, z) => paintBiome(world, x, z, BIOMES.SNOW)); break;
    case 'paint_water_shallow': forBrush((x, z) => paintBiome(world, x, z, BIOMES.SHALLOW_WATER)); break;
    case 'paint_water_deep': forBrush((x, z) => paintBiome(world, x, z, BIOMES.DEEP_OCEAN)); break;
    case 'paint_stone': forBrush((x, z) => paintBiome(world, x, z, BIOMES.STONE)); break;
    case 'paint_dirt': forBrush((x, z) => paintBiome(world, x, z, BIOMES.DIRT)); break;

    case 'raise_elevation':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) t.elevation = clamp(t.elevation + 0.3, 0, 8);
      });
      break;

    case 'lower_elevation':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) t.elevation = clamp(t.elevation - 0.3, 0, 8);
      });
      break;

    case 'plant_forest':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t && !world.isWater(x, z)) {
          t.biome = BIOMES.FOREST;
          t.resources[RESOURCES.WOOD] = t.maxResources[RESOURCES.WOOD] = 15;
          t.resources[RESOURCES.FOOD] = t.maxResources[RESOURCES.FOOD] = 5;
        }
      });
      break;

    case 'spawn_berries':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t && !world.isWater(x, z)) {
          t.resources[RESOURCES.FOOD] = (t.resources[RESOURCES.FOOD] || 0) + 10;
          t.maxResources[RESOURCES.FOOD] = (t.maxResources[RESOURCES.FOOD] || 0) + 10;
        }
      });
      break;

    case 'place_river':
      forBrush((x, z) => paintBiome(world, x, z, BIOMES.SHALLOW_WATER));
      break;

    case 'place_ore':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          t.resources[RESOURCES.ORE] = (t.resources[RESOURCES.ORE] || 0) + 15;
          t.maxResources[RESOURCES.ORE] = (t.maxResources[RESOURCES.ORE] || 0) + 15;
        }
      });
      break;

    case 'place_crystal':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          t.resources[RESOURCES.RARE_MINERAL] = (t.resources[RESOURCES.RARE_MINERAL] || 0) + 5;
          t.maxResources[RESOURCES.RARE_MINERAL] = (t.maxResources[RESOURCES.RARE_MINERAL] || 0) + 5;
        }
      });
      break;

    case 'fertile_soil':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          t.fertility = 2;
          t.biome = BIOMES.GRASS;
          t.resources[RESOURCES.FOOD] = t.maxResources[RESOURCES.FOOD] = 20;
        }
      });
      break;

    case 'erode':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          if (t.biome === BIOMES.STONE) t.biome = BIOMES.SAND;
          else if (t.biome === BIOMES.FOREST) t.biome = BIOMES.GRASS;
          t.resources = {};
          t.maxResources = {};
          t.elevation = Math.max(0, t.elevation - 0.5);
        }
      });
      break;

    // Creatures
    case 'spawn_agent':
      if (world.isPassable(tx, tz)) {
        const agent = new Agent(tx + 0.5, tz + 0.5);
        world.agents.push(agent);
        world.addEvent(`${agent.name} appeared`);
      }
      break;

    case 'spawn_tribe': {
      const faction = new Faction(null);
      const count = 5 + randInt(0, 5);
      for (let i = 0; i < count; i++) {
        const ax = tx + randFloat(-3, 3);
        const az = tz + randFloat(-3, 3);
        if (world.isPassable(Math.floor(ax), Math.floor(az))) {
          const agent = new Agent(ax, az);
          if (i === 0) {
            faction.leaderId = agent.id;
            agent.role = 'leader';
            agent.attack += 5;
            agent.defense += 3;
            agent.charisma = 0.9;
          }
          faction.addMember(agent);
          world.agents.push(agent);
        }
      }
      world.factions.push(faction);
      world.addEvent(`The ${faction.name} appeared with ${count} members`);
      break;
    }

    case 'spawn_deer':
      spawnAnimal(world, tx, tz, ANIMAL_TYPES.DEER);
      break;
    case 'spawn_rabbit':
      spawnAnimal(world, tx, tz, ANIMAL_TYPES.RABBIT);
      break;
    case 'spawn_wolf':
      spawnAnimal(world, tx, tz, ANIMAL_TYPES.WOLF);
      break;
    case 'spawn_bear':
      spawnAnimal(world, tx, tz, ANIMAL_TYPES.BEAR);
      break;
    case 'spawn_dragon':
      spawnAnimal(world, tx, tz, ANIMAL_TYPES.DRAGON);
      world.addEvent('A dragon has been summoned!');
      break;

    case 'spawn_village':
      spawnVillage(world, tx, tz);
      break;

    case 'place_house': placeBuilding(world, tx, tz, BUILDING_TYPES.HOUSE); break;
    case 'place_market': placeBuilding(world, tx, tz, BUILDING_TYPES.MARKET); break;
    case 'place_mine': placeBuilding(world, tx, tz, BUILDING_TYPES.MINE); break;
    case 'place_barracks': placeBuilding(world, tx, tz, BUILDING_TYPES.BARRACKS); break;
    case 'place_wall': placeBuilding(world, tx, tz, BUILDING_TYPES.WALL); break;
    case 'place_tower': placeBuilding(world, tx, tz, BUILDING_TYPES.TOWER); break;
    case 'place_farm': placeBuilding(world, tx, tz, BUILDING_TYPES.FARM); break;

    case 'spawn_leader': {
      if (world.isPassable(tx, tz)) {
        const agent = new Agent(tx + 0.5, tz + 0.5, {
          aggression: randFloat(0.5, 0.9),
          curiosity: randFloat(0.6, 1),
          sociability: randFloat(0.7, 1),
          greed: randFloat(0.3, 0.7),
          hp: 200, maxHp: 200,
          attack: 15, defense: 10,
          charisma: 0.95,
        });
        agent.role = 'leader';
        agent.experience = 100;
        world.agents.push(agent);
        world.addEvent(`Leader ${agent.name} has arrived!`);
      }
      break;
    }

    // Resources
    case 'drop_food':
      forBrush((x, z) => dropResource(world, x, z, RESOURCES.FOOD, 20));
      break;
    case 'drop_gold':
      forBrush((x, z) => dropResource(world, x, z, RESOURCES.GOLD, 15));
      break;
    case 'drop_ore':
      forBrush((x, z) => dropResource(world, x, z, RESOURCES.ORE, 15));
      break;
    case 'drop_wood':
      forBrush((x, z) => dropResource(world, x, z, RESOURCES.WOOD, 20));
      break;
    case 'drop_rare':
      forBrush((x, z) => dropResource(world, x, z, RESOURCES.RARE_MINERAL, 5));
      break;

    case 'bless_tile':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          t.blessed = true;
          t.fertility = Math.min(3, t.fertility + 1);
        }
      });
      break;

    case 'bless_agent': {
      // Bless nearest agent to click
      let closest = null, closestD = Infinity;
      for (const a of world.agents) {
        if (!a.alive) continue;
        const d = (a.x - tx) ** 2 + (a.z - tz) ** 2;
        if (d < closestD && d < 9) {
          closestD = d;
          closest = a;
        }
      }
      if (closest) {
        closest.blessed = true;
        closest.blessedTicks = 2000;
        closest.maxHp += 50;
        closest.hp = closest.maxHp;
        closest.attack += 5;
        closest.charisma = Math.min(1, closest.charisma + 0.2);
        closest.maxAge += 3000;
        world.addEvent(`${closest.name} has been blessed!`);
      }
      break;
    }

    case 'magic_well': {
      const t = world.getTile(tx, tz);
      if (t) {
        t.blessed = true;
        t.fertility = 3;
        placeBuilding(world, tx, tz, 'workshop'); // Reuse workshop visual
        world.addEvent('A magic wellspring appeared!');
      }
      break;
    }

    case 'legendary_item': {
      const t = world.getTile(tx, tz);
      if (t) {
        t.resources[RESOURCES.RARE_MINERAL] = (t.resources[RESOURCES.RARE_MINERAL] || 0) + 50;
        t.maxResources[RESOURCES.RARE_MINERAL] = (t.maxResources[RESOURCES.RARE_MINERAL] || 0) + 50;
        world.addEvent('A legendary item has been dropped!');
      }
      break;
    }

    // Disasters
    case 'lightning':
      applyLightning(world, tx, tz);
      break;

    case 'meteor':
      applyMeteor(world, tx, tz);
      break;

    case 'earthquake':
      applyEarthquake(world, tx, tz, brushSize);
      break;

    case 'flood':
      applyFlood(world, tx, tz, brushSize);
      break;

    case 'plague':
      applyPlague(world, tx, tz);
      break;

    case 'drought':
      applyDrought(world, tx, tz, brushSize);
      break;

    case 'wildfire':
      applyWildfire(world, tx, tz);
      break;

    case 'tornado':
      applyTornado(world, tx, tz);
      break;

    case 'volcano':
      applyVolcano(world, tx, tz);
      break;

    case 'curse_tile':
      forBrush((x, z) => {
        const t = world.getTile(x, z);
        if (t) {
          t.cursed = true;
          t.corruption = 1;
          t.resources = {};
          t.maxResources = {};
          world.cursedTiles.add(`${x},${z}`);
        }
      });
      world.addEvent('The land has been cursed!');
      break;

    case 'summon_raid':
      summonRaid(world, tx, tz);
      break;

    // Time controls
    case 'pause': world.paused = !world.paused; break;
    case 'speed_1x': world.simSpeed = 1; world.paused = false; break;
    case 'speed_2x': world.simSpeed = 2; world.paused = false; break;
    case 'speed_5x': world.simSpeed = 5; world.paused = false; break;
    case 'speed_10x': world.simSpeed = 10; world.paused = false; break;
    case 'speed_20x': world.simSpeed = 20; world.paused = false; break;
    case 'advance_tick':
      world.paused = false;
      world.advanceTick();
      world.paused = true;
      break;
  }

  // Update terrain rendering for terrain tools
  if (renderer && (powerId.startsWith('paint_') || powerId.startsWith('raise') || powerId.startsWith('lower') ||
      powerId === 'plant_forest' || powerId === 'erode' || powerId === 'place_river' ||
      powerId === 'fertile_soil' || powerId === 'bless_tile' || powerId === 'curse_tile' ||
      powerId === 'spawn_berries' || powerId === 'place_ore' || powerId === 'place_crystal' ||
      powerId === 'meteor' || powerId === 'earthquake' || powerId === 'drought' ||
      powerId === 'volcano' || powerId === 'wildfire' || powerId === 'flood')) {
    renderer.updateTerrainRegion(tx, tz, radius + 2);
  }
}

function paintBiome(world, x, z, biome) {
  const t = world.getTile(x, z);
  if (!t) return;
  t.biome = biome;
  // Reset resources based on new biome
  t.resources = {};
  t.maxResources = {};
  if (biome === BIOMES.FOREST) {
    t.resources[RESOURCES.WOOD] = t.maxResources[RESOURCES.WOOD] = 15;
    t.resources[RESOURCES.FOOD] = t.maxResources[RESOURCES.FOOD] = 5;
  } else if (biome === BIOMES.GRASS) {
    t.resources[RESOURCES.FOOD] = t.maxResources[RESOURCES.FOOD] = 8;
  } else if (biome === BIOMES.STONE) {
    t.resources[RESOURCES.STONE] = t.maxResources[RESOURCES.STONE] = 12;
    t.resources[RESOURCES.ORE] = t.maxResources[RESOURCES.ORE] = 5;
  }
}

function spawnAnimal(world, tx, tz, type) {
  if (world.isPassable(tx, tz)) {
    world.animals.push(new Animal(tx + 0.5, tz + 0.5, type));
  }
}

function placeBuilding(world, x, z, type) {
  const t = world.getTile(x, z);
  if (!t || world.isWater(x, z)) return;
  if (t.building) return; // already occupied
  t.building = type;
  world.buildings.push({ type, x, z, hp: 100 });
}

function dropResource(world, x, z, resource, amount) {
  const t = world.getTile(x, z);
  if (t) {
    t.resources[resource] = (t.resources[resource] || 0) + amount;
    t.maxResources[resource] = (t.maxResources[resource] || 0) + amount;
  }
}

function spawnVillage(world, cx, cz) {
  // Place buildings
  const buildings = [
    { type: BUILDING_TYPES.HOUSE, dx: 0, dz: 0 },
    { type: BUILDING_TYPES.HOUSE, dx: 2, dz: 0 },
    { type: BUILDING_TYPES.HOUSE, dx: -2, dz: 0 },
    { type: BUILDING_TYPES.HOUSE, dx: 0, dz: 2 },
    { type: BUILDING_TYPES.MARKET, dx: 1, dz: 1 },
    { type: BUILDING_TYPES.FARM, dx: -2, dz: 2 },
    { type: BUILDING_TYPES.FARM, dx: 2, dz: 2 },
  ];

  for (const b of buildings) {
    placeBuilding(world, cx + b.dx, cz + b.dz, b.type);
  }

  // Spawn faction and agents
  const faction = new Faction(null);
  const settlement = new Settlement(cx, cz, faction.id);

  for (let i = 0; i < 8; i++) {
    const ax = cx + randFloat(-3, 3);
    const az = cz + randFloat(-3, 3);
    if (world.isPassable(Math.floor(ax), Math.floor(az))) {
      const agent = new Agent(ax, az);
      if (i === 0) {
        faction.leaderId = agent.id;
        agent.role = 'leader';
        agent.attack += 5;
        agent.charisma = 0.9;
      } else if (i < 3) {
        agent.role = 'farmer';
      } else if (i < 5) {
        agent.role = 'miner';
      }
      agent.homeSettlement = settlement.id;
      faction.addMember(agent);
      world.agents.push(agent);
    }
  }

  world.factions.push(faction);
  world.settlements.push(settlement);
  world.addEvent(`Village "${settlement.name}" was founded`);
}

// Disaster implementations
function applyLightning(world, tx, tz) {
  const t = world.getTile(tx, tz);
  if (!t) return;

  // Kill agents on tile
  for (const a of world.agents) {
    if (!a.alive) continue;
    if (Math.floor(a.x) === tx && Math.floor(a.z) === tz) {
      a.hp -= 80;
      if (a.hp <= 0) {
        a.alive = false;
        world.addEvent(`${a.name} was struck by lightning!`);
      }
    }
  }

  // Start fire
  if (t.biome === BIOMES.FOREST || t.biome === BIOMES.GRASS) {
    t.fire = true;
    world.fires.push({ x: tx, z: tz, life: 20 });
  }

  world.addEvent('Lightning struck!');
}

function applyMeteor(world, tx, tz) {
  const radius = 4;
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > radius) continue;
      const x = tx + dx, z = tz + dz;
      const t = world.getTile(x, z);
      if (!t) continue;

      // Crater: lower elevation in center, raise at edges
      if (d < 2) {
        t.elevation = Math.max(0, t.elevation - 2);
        t.biome = BIOMES.DIRT;
        t.resources = {};
        // Scatter rare ore
        if (Math.random() < 0.3) {
          t.resources[RESOURCES.RARE_MINERAL] = t.maxResources[RESOURCES.RARE_MINERAL] = 3 + randInt(0, 5);
        }
      } else if (d < 3) {
        t.elevation = Math.min(8, t.elevation + 0.5);
      }

      // Damage
      if (d < 3) {
        t.fire = true;
        world.fires.push({ x, z, life: 15 });
      }
    }
  }

  // Kill agents in area
  for (const a of world.agents) {
    if (!a.alive) continue;
    const d = Math.sqrt((a.x - tx) ** 2 + (a.z - tz) ** 2);
    if (d < 3) {
      a.alive = false;
      world.addEvent(`${a.name} was killed by the meteor!`);
    } else if (d < 5) {
      a.hp -= 40;
    }
  }

  // Destroy buildings
  for (let i = world.buildings.length - 1; i >= 0; i--) {
    const b = world.buildings[i];
    const d = Math.sqrt((b.x - tx) ** 2 + (b.z - tz) ** 2);
    if (d < 3) {
      const t = world.getTile(b.x, b.z);
      if (t) t.building = null;
      world.buildings.splice(i, 1);
    }
  }

  world.addEvent('A meteor struck the land!');
}

function applyEarthquake(world, tx, tz, brushSize) {
  const radius = 5 + brushSize * 2;
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > radius) continue;
      const x = tx + dx, z = tz + dz;
      const t = world.getTile(x, z);
      if (!t) continue;
      t.elevation += randFloat(-1.5, 1.5) * (1 - d / radius);
      t.elevation = clamp(t.elevation, 0, 8);
    }
  }

  // Collapse buildings
  for (let i = world.buildings.length - 1; i >= 0; i--) {
    const b = world.buildings[i];
    const d = Math.sqrt((b.x - tx) ** 2 + (b.z - tz) ** 2);
    if (d < radius && Math.random() < 0.4) {
      const t = world.getTile(b.x, b.z);
      if (t) t.building = null;
      world.buildings.splice(i, 1);
    }
  }

  world.addEvent('An earthquake shook the land!');
}

function applyFlood(world, tx, tz, brushSize) {
  const radius = 4 + brushSize * 2;
  const floodTiles = [];
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > radius) continue;
      const x = tx + dx, z = tz + dz;
      const t = world.getTile(x, z);
      if (!t) continue;
      if (t.elevation < 2) {
        t.flooded = true;
        t.biome = BIOMES.SHALLOW_WATER;
        floodTiles.push({ x, z });
      }
    }
  }
  world.floods.push({ tiles: floodTiles, life: 200 });
  world.addEvent('The waters are rising!');
}

function applyPlague(world, tx, tz) {
  for (const a of world.agents) {
    if (!a.alive) continue;
    const d = Math.sqrt((a.x - tx) ** 2 + (a.z - tz) ** 2);
    if (d < 5 && !a.immunities.has('plague')) {
      world.plagues.add(a.id);
      a.addMemory('plague', {}, world.tick, 0.9);
    }
  }
  world.addEvent('A plague has begun spreading!');
}

function applyDrought(world, tx, tz, brushSize) {
  const radius = 8 + brushSize * 3;
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > radius) continue;
      const x = tx + dx, z = tz + dz;
      const t = world.getTile(x, z);
      if (!t) continue;
      if (t.biome === BIOMES.FOREST) t.biome = BIOMES.DIRT;
      if (t.biome === BIOMES.GRASS) t.biome = BIOMES.DESERT;
      if (t.biome === BIOMES.SHALLOW_WATER) t.biome = BIOMES.SAND;
      t.resources[RESOURCES.FOOD] = 0;
      t.resources[RESOURCES.WOOD] = 0;
      t.fertility = 0;
    }
  }
  world.addEvent('A terrible drought has struck!');
}

function applyWildfire(world, tx, tz) {
  const t = world.getTile(tx, tz);
  if (!t) return;
  t.fire = true;
  world.fires.push({ x: tx, z: tz, life: 30 });
  // Also set neighbors
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nt = world.getTile(tx + dx, tz + dz);
      if (nt && (nt.biome === BIOMES.FOREST || nt.biome === BIOMES.GRASS)) {
        nt.fire = true;
        world.fires.push({ x: tx + dx, z: tz + dz, life: 25 + randInt(0, 10) });
      }
    }
  }
  world.addEvent('A wildfire has started!');
}

function applyTornado(world, tx, tz) {
  // Create a moving tornado effect
  const tornado = {
    x: tx, z: tz,
    dx: randFloat(-0.3, 0.3),
    dz: randFloat(-0.3, 0.3),
    life: 100,
  };

  // Process tornado path immediately in a simple way
  let cx = tx, cz = tz;
  for (let step = 0; step < 50; step++) {
    cx += tornado.dx + randFloat(-0.2, 0.2);
    cz += tornado.dz + randFloat(-0.2, 0.2);
    const ix = Math.floor(cx), iz = Math.floor(cz);

    // Destroy buildings
    for (let i = world.buildings.length - 1; i >= 0; i--) {
      if (world.buildings[i].x === ix && world.buildings[i].z === iz) {
        const t = world.getTile(ix, iz);
        if (t) t.building = null;
        world.buildings.splice(i, 1);
      }
    }

    // Damage agents
    for (const a of world.agents) {
      if (!a.alive) continue;
      if (Math.floor(a.x) === ix && Math.floor(a.z) === iz) {
        a.hp -= 20;
        a.x += randFloat(-3, 3);
        a.z += randFloat(-3, 3);
        if (a.hp <= 0) {
          a.alive = false;
          world.addEvent(`${a.name} was killed by the tornado!`);
        }
      }
    }
  }
  world.addEvent('A tornado tore across the land!');
}

function applyVolcano(world, tx, tz) {
  // Create volcano peak
  for (let dz = -3; dz <= 3; dz++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > 3) continue;
      const t = world.getTile(tx + dx, tz + dz);
      if (!t) continue;
      if (d < 1) {
        t.elevation = 8;
        t.biome = BIOMES.STONE;
        t.fire = true;
        world.fires.push({ x: tx + dx, z: tz + dz, life: 100 });
      } else {
        t.elevation = Math.max(t.elevation, 6 - d);
        t.biome = BIOMES.STONE;
      }
    }
  }

  // Lava flows
  for (let i = 0; i < 4; i++) {
    let lx = tx, lz = tz;
    const ldx = randFloat(-1, 1), ldz = randFloat(-1, 1);
    for (let step = 0; step < 15; step++) {
      lx += ldx * 0.7;
      lz += ldz * 0.7;
      const t = world.getTile(Math.floor(lx), Math.floor(lz));
      if (!t) break;
      t.biome = BIOMES.DIRT;
      t.fire = true;
      t.resources = {};
      if (Math.random() < 0.3) {
        t.resources[RESOURCES.ORE] = t.maxResources[RESOURCES.ORE] = 10;
      }
      world.fires.push({ x: Math.floor(lx), z: Math.floor(lz), life: 50 });
    }
  }

  // Kill nearby
  for (const a of world.agents) {
    if (!a.alive) continue;
    const d = Math.sqrt((a.x - tx) ** 2 + (a.z - tz) ** 2);
    if (d < 5) {
      a.alive = false;
      world.addEvent(`${a.name} was consumed by the eruption!`);
    }
  }

  world.addEvent('A volcano erupted!');
}

function summonRaid(world, tx, tz) {
  // Find nearest settlement
  let nearestSettlement = null, nearestDist = Infinity;
  for (const s of world.settlements) {
    const d = Math.sqrt((s.x - tx) ** 2 + (s.z - tz) ** 2);
    if (d < nearestDist) {
      nearestDist = d;
      nearestSettlement = s;
    }
  }

  // Spawn hostile raiders
  const raidFaction = new Faction(null, { name: 'Raiders' });
  raidFaction.color = { r: 0.9, g: 0.1, b: 0.1 };

  const target = nearestSettlement ? { x: nearestSettlement.x, z: nearestSettlement.z } : { x: tx, z: tz };

  for (let i = 0; i < 8; i++) {
    const ax = tx + randFloat(-2, 2);
    const az = tz + randFloat(-2, 2);
    const agent = new Agent(ax, az, {
      aggression: randFloat(0.8, 1),
      curiosity: 0.1,
      sociability: 0.2,
      greed: randFloat(0.7, 1),
      hp: 80, maxHp: 80,
      attack: 12, defense: 6,
    });
    agent.role = i === 0 ? 'leader' : 'soldier';
    raidFaction.addMember(agent);
    // Set target to settlement
    agent.target = target;
    world.agents.push(agent);
  }

  world.factions.push(raidFaction);

  // Set hostile relations with all factions
  for (const f of world.factions) {
    if (f.id !== raidFaction.id) {
      raidFaction.modifyRelation(f.id, -1);
      f.modifyRelation(raidFaction.id, -1);
    }
  }

  world.addEvent('A raid party has been summoned!');
}
