import { createNoise2D } from 'simplex-noise';
import { WORLD_SIZE, BIOMES, RESOURCES } from '../utils/constants.js';
import { clamp, randFloat } from '../utils/helpers.js';

export function generateWorld(world) {
  const size = world.size;
  const heightNoise = createNoise2D();
  const moistureNoise = createNoise2D();
  const tempNoise = createNoise2D();
  const resourceNoise = createNoise2D();

  // Generate heightmap with multiple octaves
  function fbm(noiseFn, x, z, octaves, lacunarity, gain) {
    let sum = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      sum += noiseFn(x * freq, z * freq) * amp;
      max += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / max;
  }

  const heightmap = new Float32Array(size * size);
  const moisture = new Float32Array(size * size);
  const temperature = new Float32Array(size * size);

  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size, nz = z / size;

      // Island shape - higher in center, lower at edges
      const cx = nx - 0.5, cz = nz - 0.5;
      const distFromCenter = Math.sqrt(cx * cx + cz * cz) * 2;
      const islandFalloff = 1 - clamp(distFromCenter * 1.3, 0, 1);

      let h = fbm(heightNoise, nx * 4, nz * 4, 6, 2.0, 0.5);
      h = (h + 1) * 0.5; // normalize to 0-1
      h *= islandFalloff;
      h = Math.pow(h, 1.3); // sharpen mountains

      heightmap[z * size + x] = h;
      moisture[z * size + x] = (fbm(moistureNoise, nx * 3, nz * 3, 4, 2.0, 0.5) + 1) * 0.5;
      temperature[z * size + x] = clamp(
        (fbm(tempNoise, nx * 2, nz * 2, 3, 2.0, 0.5) + 1) * 0.5 - h * 0.3 + 0.3,
        0, 1
      );
    }
  }

  // Assign biomes and resources
  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      const idx = z * size + x;
      const h = heightmap[idx];
      const m = moisture[idx];
      const t = temperature[idx];
      const tile = world.tiles[idx];

      // Elevation (0-8 scale)
      tile.elevation = h * 8;

      // Biome assignment
      if (h < 0.12) {
        tile.biome = BIOMES.DEEP_OCEAN;
      } else if (h < 0.18) {
        tile.biome = BIOMES.SHALLOW_WATER;
      } else if (h < 0.22) {
        tile.biome = BIOMES.SAND;
      } else if (h > 0.7) {
        tile.biome = BIOMES.SNOW;
      } else if (h > 0.55) {
        tile.biome = BIOMES.STONE;
      } else if (t > 0.65 && m < 0.35) {
        tile.biome = BIOMES.DESERT;
      } else if (m > 0.55 && h > 0.22) {
        tile.biome = BIOMES.FOREST;
      } else {
        tile.biome = BIOMES.GRASS;
      }

      // Resources based on biome
      const rv = (resourceNoise(x * 0.1, z * 0.1) + 1) * 0.5;
      tile.resources = {};
      tile.maxResources = {};

      switch (tile.biome) {
        case BIOMES.FOREST:
          tile.resources[RESOURCES.WOOD] = tile.maxResources[RESOURCES.WOOD] = 8 + rv * 12;
          tile.resources[RESOURCES.FOOD] = tile.maxResources[RESOURCES.FOOD] = 3 + rv * 5;
          break;
        case BIOMES.GRASS:
          tile.resources[RESOURCES.FOOD] = tile.maxResources[RESOURCES.FOOD] = 5 + rv * 8;
          if (rv > 0.7) {
            tile.resources[RESOURCES.WOOD] = tile.maxResources[RESOURCES.WOOD] = 2 + rv * 3;
          }
          break;
        case BIOMES.STONE:
          tile.resources[RESOURCES.STONE] = tile.maxResources[RESOURCES.STONE] = 10 + rv * 15;
          if (rv > 0.6) {
            tile.resources[RESOURCES.ORE] = tile.maxResources[RESOURCES.ORE] = 5 + rv * 10;
          }
          if (rv > 0.85) {
            tile.resources[RESOURCES.RARE_MINERAL] = tile.maxResources[RESOURCES.RARE_MINERAL] = 1 + rv * 3;
          }
          break;
        case BIOMES.SAND:
          if (rv > 0.7) {
            tile.resources[RESOURCES.FOOD] = tile.maxResources[RESOURCES.FOOD] = 2 + rv * 3;
          }
          break;
        case BIOMES.DESERT:
          if (rv > 0.85) {
            tile.resources[RESOURCES.GOLD] = tile.maxResources[RESOURCES.GOLD] = 2 + rv * 4;
          }
          break;
        case BIOMES.SNOW:
          if (rv > 0.8) {
            tile.resources[RESOURCES.ORE] = tile.maxResources[RESOURCES.ORE] = 3 + rv * 5;
          }
          break;
      }
      tile.fertility = m * (1 - Math.abs(h - 0.35));
    }
  }

  // Carve rivers
  carveRivers(world, heightmap);

  return heightmap;
}

function carveRivers(world, heightmap) {
  const size = world.size;
  const numRivers = 3 + Math.floor(Math.random() * 4);

  for (let r = 0; r < numRivers; r++) {
    // Start from high elevation
    let bestH = 0, sx = 0, sz = 0;
    for (let attempt = 0; attempt < 20; attempt++) {
      const rx = Math.floor(Math.random() * size);
      const rz = Math.floor(Math.random() * size);
      const h = heightmap[rz * size + rx];
      if (h > 0.45 && h > bestH) {
        bestH = h;
        sx = rx;
        sz = rz;
      }
    }

    // Flow downhill
    let cx = sx, cz = sz;
    const visited = new Set();
    for (let step = 0; step < 200; step++) {
      const key = `${cx},${cz}`;
      if (visited.has(key)) break;
      visited.add(key);

      const tile = world.getTile(cx, cz);
      if (!tile) break;
      if (tile.biome === BIOMES.DEEP_OCEAN || tile.biome === BIOMES.SHALLOW_WATER) break;

      tile.biome = BIOMES.SHALLOW_WATER;
      tile.elevation = Math.max(tile.elevation - 0.5, 0);
      tile.resources = {};
      tile.resources[RESOURCES.FOOD] = tile.maxResources[RESOURCES.FOOD] = 3;

      // Find lowest neighbor
      let lowestH = heightmap[cz * size + cx];
      let nx = cx, nz = cz;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dz === 0) continue;
          const tx = cx + dx, tz = cz + dz;
          if (tx < 0 || tx >= size || tz < 0 || tz >= size) continue;
          const nh = heightmap[tz * size + tx];
          if (nh < lowestH) {
            lowestH = nh;
            nx = tx;
            nz = tz;
          }
        }
      }

      // If stuck, add some randomness
      if (nx === cx && nz === cz) {
        nx = cx + Math.floor(Math.random() * 3) - 1;
        nz = cz + Math.floor(Math.random() * 3) - 1;
        nx = clamp(nx, 0, size - 1);
        nz = clamp(nz, 0, size - 1);
      }
      cx = nx;
      cz = nz;
    }
  }
}
