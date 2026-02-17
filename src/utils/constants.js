export const WORLD_SIZE = 128;
export const TILE_SIZE = 1;
export const MAX_ELEVATION = 8;

export const BIOMES = {
  DEEP_OCEAN: 0,
  SHALLOW_WATER: 1,
  SAND: 2,
  GRASS: 3,
  FOREST: 4,
  STONE: 5,
  SNOW: 6,
  DESERT: 7,
  DIRT: 8,
};

export const BIOME_COLORS = {
  [BIOMES.DEEP_OCEAN]: 0x1a3a5c,
  [BIOMES.SHALLOW_WATER]: 0x2a6a9c,
  [BIOMES.SAND]: 0xc2b280,
  [BIOMES.GRASS]: 0x4a8c3f,
  [BIOMES.FOREST]: 0x2d5a27,
  [BIOMES.STONE]: 0x777777,
  [BIOMES.SNOW]: 0xe8e8f0,
  [BIOMES.DESERT]: 0xd4a846,
  [BIOMES.DIRT]: 0x8b6c42,
};

export const RESOURCES = {
  WOOD: 'wood',
  STONE: 'stone',
  ORE: 'ore',
  FOOD: 'food',
  GOLD: 'gold',
  RARE_MINERAL: 'raremineral',
};

export const RESOURCE_COLORS = {
  [RESOURCES.WOOD]: '#6b4226',
  [RESOURCES.STONE]: '#888',
  [RESOURCES.ORE]: '#a0522d',
  [RESOURCES.FOOD]: '#8bc34a',
  [RESOURCES.GOLD]: '#ffd700',
  [RESOURCES.RARE_MINERAL]: '#e040fb',
};

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TICKS_PER_DAY = 200;
export const DAYS_PER_SEASON = 30;

export const EMOTIONS = {
  CONTENT: 'content',
  HUNGRY: 'hungry',
  THREATENED: 'threatened',
  AMBITIOUS: 'ambitious',
  ANGRY: 'angry',
  FEARFUL: 'fearful',
  HAPPY: 'happy',
};

export const BUILDING_TYPES = {
  HOUSE: 'house',
  MARKET: 'market',
  MINE: 'mine',
  BARRACKS: 'barracks',
  WALL: 'wall',
  TOWER: 'tower',
  FARM: 'farm',
  WORKSHOP: 'workshop',
};

export const BUILDING_COSTS = {
  house: { wood: 10, stone: 5 },
  market: { wood: 20, stone: 15, gold: 10 },
  mine: { wood: 15, stone: 10 },
  barracks: { wood: 20, stone: 20, ore: 10 },
  wall: { stone: 15 },
  tower: { stone: 25, wood: 10 },
  farm: { wood: 5 },
  workshop: { wood: 15, stone: 10, ore: 5 },
};

export const ANIMAL_TYPES = {
  DEER: 'deer',
  RABBIT: 'rabbit',
  FISH: 'fish',
  WOLF: 'wolf',
  BEAR: 'bear',
  DRAGON: 'dragon',
};

export const HAIR_COLORS = [
  { r: 0.25, g: 0.15, b: 0.08 },  // dark brown
  { r: 0.55, g: 0.35, b: 0.18 },  // light brown
  { r: 0.85, g: 0.72, b: 0.40 },  // blonde
  { r: 0.10, g: 0.08, b: 0.08 },  // black
  { r: 0.70, g: 0.20, b: 0.15 },  // red
  { r: 0.25, g: 0.35, b: 0.70 },  // blue
  { r: 0.75, g: 0.40, b: 0.60 },  // pink
  { r: 0.72, g: 0.72, b: 0.78 },  // silver
];

export const NAMES_FIRST = [
  'Aldric','Beren','Cora','Dain','Elara','Finn','Gwen','Hale','Iris','Jorn',
  'Kael','Luna','Mira','Nyx','Orin','Pax','Quinn','Rhea','Soren','Thane',
  'Uma','Vale','Wren','Xara','Yara','Zeph','Astra','Bran','Cael','Dara',
  'Eira','Flint','Gaia','Hawk','Ivy','Jade','Knox','Lyra','Moss','Nova',
];

export const NAMES_LAST = [
  'Ashwood','Brightforge','Coldstream','Darkhollow','Eldergrove','Frostpeak',
  'Goldheart','Hawkridge','Ironveil','Jadecrest','Kindleflame','Longshore',
  'Moonrise','Nightbloom','Oakenshield','Pinewhisper','Quicksilver','Ravenclaw',
  'Stormbreak','Thornwall','Underhill','Valewind','Wildrun','Ashborne','Deepwell',
];

// Memory decay rates (per tick age unit)
export const MEMORY_DECAY = {
  TRAUMATIC: 0.00005,
  REWARDING: 0.0001,
  NORMAL: 0.0005,
  TRIVIAL: 0.001,
  COMMUNICATED: 0.0008,
};

export const MAX_MEMORIES = 80;

// Needs thresholds (0-100 scale)
export const NEEDS_THRESHOLDS = {
  CRITICAL: 70,
  HIGH: 50,
  MODERATE: 30,
  LOW: 10,
};

// Communication
export const COMM_RANGE = 5;
export const COMM_MAX_HOPS = 3;
export const COMM_COOLDOWN = 30;

// Reproduction
export const REPRO_MIN_AGE = 2000;
export const REPRO_MIN_FOOD = 8;
export const REPRO_MIN_HP_RATIO = 0.6;
export const REPRO_COOLDOWN = 3000;
export const PERSONALITY_MUTATION = 0.15;

// Thought strings for thought bubbles
export const THOUGHT_STRINGS = {
  fleeing: 'Fleeing!',
  fighting: 'Fighting!',
  eating: 'Eating...',
  seekingFood: 'Need food...',
  gathering: 'Gathering',
  trading: 'Trading',
  exploring: 'Exploring',
  wandering: '...',
  stockpiling: 'Stockpiling',
  building: 'Building',
  sharingInfo: 'Sharing info',
  seekingGroup: 'Seeking company',
  stealing: 'Stealing!',
  hoarding: 'Hoarding',
  reproducing: 'Starting family',
  returning: 'Heading home',
};
