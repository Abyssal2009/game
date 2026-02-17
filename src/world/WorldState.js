import { WORLD_SIZE, BIOMES, RESOURCES, TICKS_PER_DAY, DAYS_PER_SEASON, SEASONS } from '../utils/constants.js';

export class WorldState {
  constructor() {
    this.size = WORLD_SIZE;
    this.tiles = new Array(this.size * this.size);
    this.tick = 0;
    this.day = 1;
    this.season = 0;
    this.timeOfDay = 0; // 0-1, 0=dawn, 0.5=dusk
    this.isNight = false;
    this.simSpeed = 1;
    this.paused = false;

    this.agents = [];
    this.animals = [];
    this.buildings = [];
    this.factions = [];
    this.settlements = [];
    this.projectiles = [];
    this.effects = []; // visual effects
    this.events = []; // event ticker

    // Disaster state
    this.fires = [];
    this.floods = [];
    this.plagues = new Set();
    this.cursedTiles = new Set();

    // Global economy
    this.globalPrices = {
      [RESOURCES.WOOD]: 5,
      [RESOURCES.STONE]: 5,
      [RESOURCES.ORE]: 8,
      [RESOURCES.FOOD]: 3,
      [RESOURCES.GOLD]: 20,
      [RESOURCES.RARE_MINERAL]: 50,
    };
    this.priceHistory = Object.keys(this.globalPrices).reduce((acc, k) => {
      acc[k] = [this.globalPrices[k]];
      return acc;
    }, {});

    for (let i = 0; i < this.size * this.size; i++) {
      this.tiles[i] = {
        biome: BIOMES.GRASS,
        elevation: 0,
        resources: {},
        maxResources: {},
        fertility: 1,
        blessed: false,
        cursed: false,
        building: null,
        fire: false,
        flooded: false,
        corruption: 0,
      };
    }
  }

  getTile(x, z) {
    if (x < 0 || x >= this.size || z < 0 || z >= this.size) return null;
    return this.tiles[z * this.size + x];
  }

  setTile(x, z, props) {
    const t = this.getTile(x, z);
    if (t) Object.assign(t, props);
    return t;
  }

  getTileIndex(x, z) {
    return z * this.size + x;
  }

  isWater(x, z) {
    const t = this.getTile(x, z);
    return t && (t.biome === BIOMES.DEEP_OCEAN || t.biome === BIOMES.SHALLOW_WATER);
  }

  isPassable(x, z) {
    const t = this.getTile(x, z);
    if (!t) return false;
    if (t.biome === BIOMES.DEEP_OCEAN) return false;
    return true;
  }

  advanceTick() {
    if (this.paused) return;
    for (let s = 0; s < this.simSpeed; s++) {
      this.tick++;
      this.timeOfDay = (this.tick % TICKS_PER_DAY) / TICKS_PER_DAY;
      this.isNight = this.timeOfDay > 0.65 || this.timeOfDay < 0.15;

      if (this.tick % TICKS_PER_DAY === 0) {
        this.day++;
        if (this.day % DAYS_PER_SEASON === 0) {
          this.season = (this.season + 1) % 4;
        }
      }

      // Resource regeneration every 50 ticks
      if (this.tick % 50 === 0) {
        this.regenerateResources();
      }

      // Spread fires
      if (this.tick % 10 === 0) {
        this.spreadFires();
      }

      // Spread corruption
      if (this.tick % 100 === 0) {
        this.spreadCorruption();
      }
    }
  }

  regenerateResources() {
    const seasonMult = [1.2, 1.0, 0.8, 0.4][this.season];
    for (let i = 0; i < this.tiles.length; i++) {
      const t = this.tiles[i];
      if (t.cursed || t.fire) continue;
      const fertMult = t.blessed ? 2 : 1;
      for (const res in t.maxResources) {
        if (t.resources[res] < t.maxResources[res]) {
          t.resources[res] = Math.min(
            t.maxResources[res],
            t.resources[res] + t.fertility * fertMult * seasonMult * 0.1
          );
        }
      }
    }
  }

  spreadFires() {
    const newFires = [];
    for (let i = this.fires.length - 1; i >= 0; i--) {
      const f = this.fires[i];
      f.life--;
      if (f.life <= 0) {
        const t = this.getTile(f.x, f.z);
        if (t) {
          t.fire = false;
          t.biome = BIOMES.DIRT;
          t.resources = {};
        }
        this.fires.splice(i, 1);
        continue;
      }
      // Spread to adjacent forest/grass
      if (Math.random() < 0.15) {
        const dx = Math.floor(Math.random() * 3) - 1;
        const dz = Math.floor(Math.random() * 3) - 1;
        const nx = f.x + dx, nz = f.z + dz;
        const nt = this.getTile(nx, nz);
        if (nt && !nt.fire && (nt.biome === BIOMES.FOREST || nt.biome === BIOMES.GRASS)) {
          nt.fire = true;
          newFires.push({ x: nx, z: nz, life: 15 + Math.floor(Math.random() * 10) });
        }
      }
    }
    this.fires.push(...newFires);
  }

  spreadCorruption() {
    const newCursed = [];
    for (const key of this.cursedTiles) {
      const [x, z] = key.split(',').map(Number);
      if (Math.random() < 0.05) {
        const dx = Math.floor(Math.random() * 3) - 1;
        const dz = Math.floor(Math.random() * 3) - 1;
        const nx = x + dx, nz = z + dz;
        const nt = this.getTile(nx, nz);
        if (nt && !nt.cursed && nt.biome !== BIOMES.DEEP_OCEAN) {
          nt.cursed = true;
          nt.corruption = 1;
          nt.resources = {};
          newCursed.push(`${nx},${nz}`);
        }
      }
    }
    newCursed.forEach(k => this.cursedTiles.add(k));
  }

  getSeasonName() {
    return SEASONS[this.season];
  }

  addEvent(text) {
    this.events.unshift({ text, tick: this.tick });
    if (this.events.length > 50) this.events.length = 50;
  }

  getPopulation() {
    return this.agents.filter(a => a.alive).length;
  }
}
