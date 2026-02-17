// Pixel Art Icon Generator for Emergent Realms Powers
// Each icon is drawn on a 16x16 canvas using procedural pixel art

const S = 16; // icon size

function r(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w || 1, h || 1, c);
}

function line(ctx, x1, y1, x2, y2, c) {
  ctx.fillStyle = c;
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
  let err = dx - dy, x = x1, y = y1;
  while (true) {
    ctx.fillRect(x, y, 1, 1);
    if (x === x2 && y === y2) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}

// Color constants
const BLK = '#111111';
const WHT = '#eeeeee';
const GRY = '#888888';
const LGRY = '#bbbbbb';
const DGRY = '#555555';

const GRN = '#44bb55';
const DGRN = '#227733';
const LIME = '#88ee44';

const BLU = '#4488ff';
const DBLU = '#224488';
const LBLU = '#88ccff';
const WBLU = '#5599cc';

const RED = '#ee3333';
const DRED = '#882222';
const ORG = '#ff8822';
const LORG = '#ffaa44';

const YEL = '#ffcc22';
const GOLD = '#ddaa22';
const DGOLD = '#aa7711';

const BRN = '#996633';
const DBRN = '#664422';
const LBRN = '#bb8844';

const SND = '#ddbb88';
const LSND = '#eedd99';

const PRP = '#9944ee';
const DPRP = '#662299';
const LPRP = '#bb77ff';

const PNK = '#ff66aa';
const CYN = '#44ddee';
const ICE = '#bbddff';

const SKN = '#ffbb99';

const DRAW = {
  // ===== TERRAIN & NATURE =====
  paint_grass(ctx) {
    // Green grass blades on brown soil
    const g = GRN, d = DGRN, s = DBRN;
    // Blades of varying height
    r(ctx, 3, 3, 2, 8, g); r(ctx, 2, 5, 1, 6, d);
    r(ctx, 7, 2, 2, 9, g); r(ctx, 6, 4, 1, 7, d);
    r(ctx, 11, 4, 2, 7, g); r(ctx, 10, 6, 1, 5, d);
    r(ctx, 5, 6, 1, 5, LIME);
    r(ctx, 9, 5, 1, 6, LIME);
    r(ctx, 13, 7, 1, 4, g);
    // Soil
    r(ctx, 1, 11, 14, 2, s);
    r(ctx, 2, 13, 12, 1, BRN);
  },

  paint_sand(ctx) {
    // Sandy dune
    r(ctx, 3, 9, 10, 1, SND);
    r(ctx, 2, 10, 12, 1, SND);
    r(ctx, 1, 11, 14, 1, LSND);
    r(ctx, 1, 12, 14, 2, SND);
    r(ctx, 2, 14, 12, 1, LBRN);
    // Dune peak
    r(ctx, 5, 7, 6, 2, LSND);
    r(ctx, 6, 6, 4, 1, SND);
    r(ctx, 7, 5, 2, 1, LSND);
    // Dots for texture
    r(ctx, 4, 11, 1, 1, LBRN);
    r(ctx, 8, 12, 1, 1, LBRN);
    r(ctx, 11, 11, 1, 1, LBRN);
  },

  paint_desert(ctx) {
    // Cactus on sand
    const c = DGRN, l = GRN;
    // Cactus body
    r(ctx, 7, 2, 2, 10, c);
    r(ctx, 6, 3, 1, 2, l);
    // Left arm
    r(ctx, 4, 5, 3, 2, c);
    r(ctx, 4, 4, 2, 1, c);
    // Right arm
    r(ctx, 9, 7, 3, 2, c);
    r(ctx, 10, 6, 2, 1, c);
    // Highlights
    r(ctx, 8, 3, 1, 8, l);
    // Sand
    r(ctx, 1, 12, 14, 2, SND);
    r(ctx, 2, 14, 12, 1, LBRN);
  },

  paint_snow(ctx) {
    // Snowflake
    const w = WHT, l = LBLU;
    // Vertical bar
    r(ctx, 7, 1, 2, 14, w);
    // Horizontal bar
    r(ctx, 1, 7, 14, 2, w);
    // Diagonals
    for (let i = 0; i < 5; i++) {
      r(ctx, 3 + i, 3 + i, 1, 1, l);
      r(ctx, 12 - i, 3 + i, 1, 1, l);
      r(ctx, 3 + i, 12 - i, 1, 1, l);
      r(ctx, 12 - i, 12 - i, 1, 1, l);
    }
    // Tips
    r(ctx, 7, 0, 2, 1, l);
    r(ctx, 7, 15, 2, 1, l);
    r(ctx, 0, 7, 1, 2, l);
    r(ctx, 15, 7, 1, 2, l);
    // Center
    r(ctx, 6, 6, 4, 4, w);
    r(ctx, 7, 7, 2, 2, LBLU);
  },

  paint_water_shallow(ctx) {
    // Water droplet
    const b = LBLU, d = BLU;
    // Drop shape (top to bottom, widening then rounding)
    r(ctx, 7, 2, 2, 1, b);
    r(ctx, 6, 3, 4, 1, b);
    r(ctx, 5, 4, 6, 1, b);
    r(ctx, 4, 5, 8, 1, d);
    r(ctx, 4, 6, 8, 1, d);
    r(ctx, 3, 7, 10, 1, d);
    r(ctx, 3, 8, 10, 1, d);
    r(ctx, 3, 9, 10, 1, d);
    r(ctx, 3, 10, 10, 1, WBLU);
    r(ctx, 4, 11, 8, 1, WBLU);
    r(ctx, 5, 12, 6, 1, WBLU);
    r(ctx, 6, 13, 4, 1, BLU);
    // Highlight
    r(ctx, 5, 6, 2, 2, LBLU);
    r(ctx, 6, 5, 1, 1, WHT);
  },

  paint_water_deep(ctx) {
    // Ocean wave
    const d = DBLU, b = BLU, l = LBLU;
    // Wave crests
    r(ctx, 1, 5, 3, 2, l); r(ctx, 0, 6, 1, 1, b);
    r(ctx, 5, 4, 4, 2, l); r(ctx, 4, 5, 1, 1, b);
    r(ctx, 10, 5, 4, 2, l); r(ctx, 9, 6, 1, 1, b);
    // Foam
    r(ctx, 2, 4, 2, 1, WHT); r(ctx, 6, 3, 2, 1, WHT);
    r(ctx, 11, 4, 2, 1, WHT);
    // Body
    r(ctx, 0, 7, 16, 2, b);
    r(ctx, 0, 9, 16, 2, d);
    r(ctx, 0, 11, 16, 2, DBLU);
    r(ctx, 0, 13, 16, 2, '#1a3366');
    // Sub waves
    r(ctx, 2, 9, 3, 1, b); r(ctx, 9, 10, 3, 1, b);
  },

  paint_stone(ctx) {
    // Gray boulder
    const g = GRY, d = DGRY, l = LGRY;
    r(ctx, 5, 4, 6, 1, l);
    r(ctx, 3, 5, 10, 1, l);
    r(ctx, 2, 6, 12, 2, g);
    r(ctx, 2, 8, 12, 2, g);
    r(ctx, 3, 10, 10, 2, d);
    r(ctx, 4, 12, 8, 1, DGRY);
    // Highlights
    r(ctx, 4, 5, 3, 2, WHT);
    r(ctx, 5, 4, 2, 1, LGRY);
    // Cracks
    r(ctx, 8, 7, 1, 3, d);
    r(ctx, 6, 9, 1, 2, d);
  },

  paint_dirt(ctx) {
    // Dirt mound
    const b = BRN, d = DBRN, l = LBRN;
    r(ctx, 6, 5, 4, 1, l);
    r(ctx, 4, 6, 8, 1, l);
    r(ctx, 3, 7, 10, 1, b);
    r(ctx, 2, 8, 12, 1, b);
    r(ctx, 2, 9, 12, 1, b);
    r(ctx, 1, 10, 14, 2, d);
    r(ctx, 1, 12, 14, 2, DBRN);
    // Texture dots
    r(ctx, 5, 8, 1, 1, l); r(ctx, 9, 9, 1, 1, l);
    r(ctx, 3, 11, 1, 1, BRN); r(ctx, 7, 12, 1, 1, BRN);
    r(ctx, 11, 11, 1, 1, BRN);
  },

  raise_elevation(ctx) {
    // Up arrow
    const c = LIME, d = GRN;
    // Arrow head
    r(ctx, 7, 2, 2, 1, c);
    r(ctx, 6, 3, 4, 1, c);
    r(ctx, 5, 4, 6, 1, c);
    r(ctx, 4, 5, 8, 1, c);
    r(ctx, 3, 6, 10, 1, d);
    r(ctx, 2, 7, 12, 1, d);
    // Shaft
    r(ctx, 6, 8, 4, 6, d);
    r(ctx, 7, 8, 2, 6, c);
  },

  lower_elevation(ctx) {
    // Down arrow
    const c = RED, d = DRED;
    // Shaft
    r(ctx, 6, 2, 4, 6, d);
    r(ctx, 7, 2, 2, 6, c);
    // Arrow head
    r(ctx, 2, 8, 12, 1, d);
    r(ctx, 3, 9, 10, 1, c);
    r(ctx, 4, 10, 8, 1, c);
    r(ctx, 5, 11, 6, 1, c);
    r(ctx, 6, 12, 4, 1, c);
    r(ctx, 7, 13, 2, 1, d);
  },

  plant_forest(ctx) {
    // Pine tree
    const g = GRN, d = DGRN, t = DBRN;
    // Foliage layers
    r(ctx, 7, 1, 2, 1, d);
    r(ctx, 6, 2, 4, 1, g);
    r(ctx, 5, 3, 6, 1, g);
    r(ctx, 4, 4, 8, 1, d);
    r(ctx, 5, 5, 6, 1, g);
    r(ctx, 4, 6, 8, 1, g);
    r(ctx, 3, 7, 10, 1, d);
    r(ctx, 4, 8, 8, 1, g);
    r(ctx, 3, 9, 10, 1, g);
    r(ctx, 2, 10, 12, 1, d);
    // Trunk
    r(ctx, 7, 11, 2, 3, t);
    r(ctx, 6, 11, 4, 1, BRN);
    // Highlight
    r(ctx, 6, 3, 2, 1, LIME);
    r(ctx, 5, 6, 2, 1, LIME);
    r(ctx, 4, 9, 2, 1, LIME);
  },

  spawn_berries(ctx) {
    // Berry bush
    const g = GRN, b = '#8833cc', lb = '#aa55ee';
    // Bush shape
    r(ctx, 4, 4, 8, 2, DGRN);
    r(ctx, 3, 6, 10, 3, g);
    r(ctx, 4, 9, 8, 2, DGRN);
    r(ctx, 5, 11, 6, 1, DGRN);
    // Berries
    r(ctx, 5, 5, 2, 2, b); r(ctx, 9, 5, 2, 2, lb);
    r(ctx, 7, 7, 2, 2, b); r(ctx, 4, 7, 2, 2, lb);
    r(ctx, 10, 7, 2, 2, b);
    r(ctx, 6, 9, 2, 2, lb); r(ctx, 9, 9, 1, 1, b);
    // Stem
    r(ctx, 7, 12, 2, 2, DBRN);
  },

  place_river(ctx) {
    // Wavy river
    const b = BLU, l = LBLU, d = DBLU;
    // S-curve river
    r(ctx, 5, 0, 4, 2, l);
    r(ctx, 6, 2, 4, 2, b);
    r(ctx, 7, 4, 4, 2, l);
    r(ctx, 8, 6, 3, 2, b);
    r(ctx, 7, 8, 3, 2, l);
    r(ctx, 5, 10, 4, 2, b);
    r(ctx, 4, 12, 4, 2, l);
    r(ctx, 3, 14, 4, 2, b);
    // Highlights
    r(ctx, 5, 0, 1, 2, WHT);
    r(ctx, 7, 4, 1, 2, WHT);
    r(ctx, 5, 10, 1, 2, WHT);
  },

  place_ore(ctx) {
    // Rock with ore veins
    const g = DGRY, o = ORG, y = YEL;
    // Rock body
    r(ctx, 5, 4, 7, 1, GRY);
    r(ctx, 3, 5, 10, 2, GRY);
    r(ctx, 2, 7, 12, 3, g);
    r(ctx, 3, 10, 10, 2, DGRY);
    r(ctx, 4, 12, 8, 1, DGRY);
    // Ore veins/sparkles
    r(ctx, 5, 6, 2, 2, o); r(ctx, 6, 7, 1, 1, y);
    r(ctx, 9, 8, 2, 2, o); r(ctx, 10, 8, 1, 1, y);
    r(ctx, 7, 10, 2, 1, o);
    // Top sparkle
    r(ctx, 8, 3, 1, 1, y);
    r(ctx, 7, 2, 1, 1, YEL);
  },

  place_crystal(ctx) {
    // Diamond/crystal shape
    const c = CYN, l = '#88ffff', d = '#228888';
    // Diamond facets
    r(ctx, 7, 1, 2, 1, l);
    r(ctx, 6, 2, 4, 1, l);
    r(ctx, 5, 3, 6, 1, c);
    r(ctx, 4, 4, 8, 1, c);
    r(ctx, 3, 5, 10, 1, c);
    r(ctx, 4, 6, 8, 1, c);
    r(ctx, 4, 7, 8, 1, d);
    r(ctx, 5, 8, 6, 1, d);
    r(ctx, 5, 9, 6, 1, d);
    r(ctx, 6, 10, 4, 1, d);
    r(ctx, 6, 11, 4, 1, '#115555');
    r(ctx, 7, 12, 2, 1, '#115555');
    // Highlights
    r(ctx, 5, 3, 2, 2, WHT);
    r(ctx, 7, 2, 1, 1, WHT);
    // Sparkle
    r(ctx, 11, 2, 1, 1, WHT);
    r(ctx, 10, 3, 1, 1, l);
    r(ctx, 12, 3, 1, 1, l);
    r(ctx, 11, 4, 1, 1, WHT);
  },

  fertile_soil(ctx) {
    // Plant sprout
    const g = GRN, l = LIME, b = DBRN;
    // Sprout
    r(ctx, 7, 2, 2, 1, l);
    r(ctx, 6, 3, 2, 1, g); r(ctx, 8, 3, 2, 1, g);
    r(ctx, 5, 4, 2, 1, g); r(ctx, 9, 4, 2, 1, g);
    // Stem
    r(ctx, 7, 4, 2, 5, DGRN);
    r(ctx, 8, 5, 1, 4, g);
    // Leaves
    r(ctx, 4, 5, 3, 2, g);
    r(ctx, 9, 6, 3, 2, g);
    // Soil mound
    r(ctx, 4, 9, 8, 1, BRN);
    r(ctx, 3, 10, 10, 1, BRN);
    r(ctx, 2, 11, 12, 2, b);
    r(ctx, 3, 13, 10, 1, b);
    // Soil texture
    r(ctx, 5, 11, 1, 1, BRN);
    r(ctx, 8, 12, 1, 1, BRN);
    r(ctx, 11, 11, 1, 1, BRN);
  },

  erode(ctx) {
    // Wind erosion lines
    const w = LGRY, g = GRY;
    // Horizontal wind streaks
    r(ctx, 2, 3, 8, 1, w); r(ctx, 11, 3, 2, 1, g);
    r(ctx, 1, 5, 6, 1, g); r(ctx, 8, 5, 5, 1, w);
    r(ctx, 3, 7, 10, 1, w); r(ctx, 1, 7, 1, 1, g);
    r(ctx, 0, 9, 7, 1, w); r(ctx, 9, 9, 4, 1, g);
    r(ctx, 4, 11, 9, 1, w); r(ctx, 2, 11, 1, 1, g);
    // Arrow-like tips
    r(ctx, 13, 2, 1, 1, w); r(ctx, 14, 3, 1, 1, w);
    r(ctx, 14, 5, 1, 1, w); r(ctx, 15, 4, 1, 1, g);
    r(ctx, 14, 7, 1, 1, w);
    // Dust particles
    r(ctx, 12, 6, 1, 1, SND);
    r(ctx, 10, 8, 1, 1, SND);
    r(ctx, 14, 10, 1, 1, SND);
  },

  // ===== CREATURES & CIVILISATION =====
  spawn_agent(ctx) {
    // Human figure
    const s = SKN, c = BLU, d = DBLU;
    // Head
    r(ctx, 6, 2, 4, 3, s);
    r(ctx, 7, 1, 2, 1, s);
    // Body
    r(ctx, 6, 5, 4, 4, c);
    r(ctx, 5, 6, 6, 3, c);
    r(ctx, 7, 5, 2, 1, d);
    // Arms
    r(ctx, 3, 6, 2, 4, c);
    r(ctx, 11, 6, 2, 4, c);
    r(ctx, 3, 10, 2, 1, s);
    r(ctx, 11, 10, 2, 1, s);
    // Legs
    r(ctx, 6, 9, 2, 4, d);
    r(ctx, 8, 9, 2, 4, d);
    r(ctx, 5, 13, 2, 1, DBRN);
    r(ctx, 9, 13, 2, 1, DBRN);
    // Eyes
    r(ctx, 7, 3, 1, 1, BLK);
    r(ctx, 9, 3, 1, 1, BLK);
  },

  spawn_tribe(ctx) {
    // Group of 3 figures
    const s = SKN, c = GRN, d = DGRN;
    // Left figure (smaller, behind)
    r(ctx, 2, 5, 3, 2, s);
    r(ctx, 1, 7, 5, 4, c);
    r(ctx, 2, 11, 2, 3, d);
    // Right figure (smaller, behind)
    r(ctx, 11, 5, 3, 2, s);
    r(ctx, 10, 7, 5, 4, c);
    r(ctx, 12, 11, 2, 3, d);
    // Center figure (main)
    r(ctx, 6, 2, 4, 3, s);
    r(ctx, 5, 5, 6, 5, BLU);
    r(ctx, 6, 10, 2, 4, DBLU);
    r(ctx, 8, 10, 2, 4, DBLU);
    // Eyes on center
    r(ctx, 7, 3, 1, 1, BLK);
    r(ctx, 9, 3, 1, 1, BLK);
  },

  spawn_deer(ctx) {
    // Deer profile
    const b = LBRN, d = BRN;
    // Antlers
    r(ctx, 4, 1, 1, 3, d); r(ctx, 3, 1, 1, 1, d);
    r(ctx, 8, 1, 1, 3, d); r(ctx, 9, 1, 1, 1, d);
    r(ctx, 2, 2, 1, 1, d); r(ctx, 10, 2, 1, 1, d);
    // Head
    r(ctx, 5, 3, 4, 3, b);
    r(ctx, 4, 4, 1, 2, b);
    // Body
    r(ctx, 3, 6, 10, 3, b);
    r(ctx, 2, 7, 1, 2, d);
    r(ctx, 13, 7, 1, 1, b);
    // Legs
    r(ctx, 4, 9, 2, 4, d);
    r(ctx, 10, 9, 2, 4, d);
    // Tail
    r(ctx, 13, 6, 1, 2, WHT);
    // Eye
    r(ctx, 5, 4, 1, 1, BLK);
  },

  spawn_rabbit(ctx) {
    // Small rabbit
    const w = WHT, l = LGRY, p = PNK;
    // Ears
    r(ctx, 5, 1, 2, 4, w);
    r(ctx, 9, 1, 2, 4, w);
    r(ctx, 6, 2, 1, 2, p);
    r(ctx, 9, 2, 1, 2, p);
    // Head
    r(ctx, 4, 5, 8, 3, w);
    r(ctx, 5, 4, 6, 1, w);
    // Eye + nose
    r(ctx, 6, 6, 1, 1, BLK);
    r(ctx, 9, 6, 1, 1, BLK);
    r(ctx, 7, 7, 2, 1, p);
    // Body
    r(ctx, 4, 8, 9, 3, l);
    r(ctx, 5, 11, 7, 2, w);
    // Feet
    r(ctx, 4, 13, 3, 1, l);
    r(ctx, 10, 13, 3, 1, l);
    // Tail
    r(ctx, 13, 9, 2, 2, WHT);
  },

  spawn_wolf(ctx) {
    // Wolf head/profile
    const g = GRY, d = DGRY, w = LGRY;
    // Ears
    r(ctx, 3, 1, 3, 2, g);
    r(ctx, 10, 1, 3, 2, g);
    r(ctx, 4, 2, 1, 1, d);
    r(ctx, 11, 2, 1, 1, d);
    // Head
    r(ctx, 3, 3, 10, 4, g);
    r(ctx, 4, 2, 8, 1, g);
    r(ctx, 4, 7, 8, 2, d);
    // Muzzle
    r(ctx, 5, 7, 6, 3, w);
    r(ctx, 6, 9, 4, 1, g);
    // Nose
    r(ctx, 7, 7, 2, 1, BLK);
    // Eyes - yellow
    r(ctx, 5, 4, 2, 2, YEL);
    r(ctx, 9, 4, 2, 2, YEL);
    r(ctx, 5, 4, 1, 1, BLK);
    r(ctx, 10, 4, 1, 1, BLK);
    // Body
    r(ctx, 2, 9, 12, 2, d);
    r(ctx, 3, 11, 10, 2, g);
    r(ctx, 4, 13, 3, 1, d);
    r(ctx, 9, 13, 3, 1, d);
  },

  spawn_bear(ctx) {
    // Bear face
    const b = BRN, d = DBRN, l = LBRN;
    // Ears
    r(ctx, 2, 2, 3, 3, b);
    r(ctx, 11, 2, 3, 3, b);
    r(ctx, 3, 3, 1, 1, l);
    r(ctx, 12, 3, 1, 1, l);
    // Face
    r(ctx, 3, 4, 10, 8, b);
    r(ctx, 4, 3, 8, 1, b);
    r(ctx, 4, 12, 8, 1, d);
    // Muzzle
    r(ctx, 5, 8, 6, 3, l);
    r(ctx, 7, 8, 2, 1, d);
    // Eyes
    r(ctx, 5, 6, 2, 2, BLK);
    r(ctx, 9, 6, 2, 2, BLK);
    r(ctx, 5, 6, 1, 1, WHT);
    r(ctx, 9, 6, 1, 1, WHT);
    // Nose
    r(ctx, 7, 9, 2, 1, BLK);
  },

  spawn_dragon(ctx) {
    // Dragon profile
    const g = DGRN, l = GRN, y = YEL, o = ORG;
    // Head horns
    r(ctx, 3, 1, 1, 2, g); r(ctx, 6, 0, 1, 2, g);
    // Head
    r(ctx, 1, 3, 7, 3, g);
    r(ctx, 2, 2, 5, 1, g);
    // Eye
    r(ctx, 3, 3, 2, 2, y);
    r(ctx, 3, 3, 1, 1, RED);
    // Jaw
    r(ctx, 0, 5, 3, 2, l);
    r(ctx, 0, 6, 1, 1, o); // fire
    // Neck/body
    r(ctx, 5, 6, 7, 3, g);
    r(ctx, 8, 4, 4, 2, g);
    // Wing
    r(ctx, 8, 1, 6, 3, l);
    r(ctx, 10, 1, 1, 5, g);
    r(ctx, 12, 2, 2, 4, l);
    r(ctx, 14, 3, 1, 3, g);
    // Body
    r(ctx, 5, 9, 8, 2, g);
    // Legs
    r(ctx, 6, 11, 2, 3, g);
    r(ctx, 10, 11, 2, 3, g);
    // Tail
    r(ctx, 13, 9, 2, 1, l);
    r(ctx, 14, 10, 2, 1, l);
    // Belly
    r(ctx, 6, 8, 5, 2, l);
  },

  spawn_village(ctx) {
    // Cluster of houses
    const w = SND, r2 = RED, d = DRED, b = DBRN;
    // House 1 (left)
    r(ctx, 1, 6, 5, 1, r2);
    r(ctx, 2, 5, 3, 1, r2);
    r(ctx, 3, 4, 1, 1, d);
    r(ctx, 1, 7, 5, 4, w);
    r(ctx, 2, 8, 2, 2, DBRN);
    // House 2 (right)
    r(ctx, 8, 5, 6, 1, r2);
    r(ctx, 9, 4, 4, 1, r2);
    r(ctx, 10, 3, 2, 1, d);
    r(ctx, 8, 6, 6, 5, w);
    r(ctx, 10, 7, 2, 3, DBRN);
    // House 3 (front center)
    r(ctx, 4, 10, 5, 1, r2);
    r(ctx, 5, 9, 3, 1, d);
    r(ctx, 4, 11, 5, 3, w);
    r(ctx, 5, 12, 2, 2, b);
    // Ground
    r(ctx, 0, 14, 16, 2, DGRN);
  },

  place_house(ctx) {
    // Simple house
    const w = SND, ro = RED, d = DRED, b = DBRN;
    // Roof
    r(ctx, 7, 2, 2, 1, d);
    r(ctx, 6, 3, 4, 1, ro);
    r(ctx, 5, 4, 6, 1, ro);
    r(ctx, 4, 5, 8, 1, ro);
    r(ctx, 3, 6, 10, 1, d);
    // Walls
    r(ctx, 4, 7, 8, 6, w);
    r(ctx, 3, 7, 1, 6, LBRN);
    r(ctx, 12, 7, 1, 6, LBRN);
    // Door
    r(ctx, 7, 9, 2, 4, b);
    r(ctx, 9, 11, 1, 1, YEL); // knob
    // Window
    r(ctx, 5, 8, 2, 2, LBLU);
    r(ctx, 10, 8, 1, 2, LBLU);
    // Ground
    r(ctx, 1, 13, 14, 1, DGRN);
  },

  place_market(ctx) {
    // Market stall with awning
    const a1 = RED, a2 = WHT, w = LBRN;
    // Awning stripes
    r(ctx, 2, 3, 12, 2, a1);
    r(ctx, 2, 3, 3, 2, a2); r(ctx, 8, 3, 3, 2, a2);
    r(ctx, 1, 5, 14, 1, DRED);
    // Posts
    r(ctx, 3, 5, 1, 8, w);
    r(ctx, 12, 5, 1, 8, w);
    // Counter
    r(ctx, 3, 9, 10, 2, BRN);
    r(ctx, 3, 11, 10, 2, DBRN);
    // Goods on counter
    r(ctx, 5, 8, 2, 1, YEL);
    r(ctx, 8, 8, 2, 1, GRN);
    r(ctx, 10, 8, 1, 1, ORG);
    // Ground
    r(ctx, 1, 13, 14, 1, DGRY);
  },

  place_mine(ctx) {
    // Mine entrance
    const s = GRY, d = DGRY, b = DBRN;
    // Mountain/hill
    r(ctx, 6, 2, 4, 1, s);
    r(ctx, 4, 3, 8, 1, s);
    r(ctx, 3, 4, 10, 1, d);
    r(ctx, 2, 5, 12, 1, d);
    r(ctx, 1, 6, 14, 2, GRY);
    // Entrance arch
    r(ctx, 4, 6, 8, 1, b);
    r(ctx, 5, 7, 6, 6, BLK);
    r(ctx, 4, 7, 1, 6, b);
    r(ctx, 11, 7, 1, 6, b);
    // Supports
    r(ctx, 4, 6, 8, 1, BRN);
    // Rails
    r(ctx, 5, 12, 6, 1, GRY);
    // Ore sparkle inside
    r(ctx, 7, 9, 1, 1, YEL);
    r(ctx, 9, 10, 1, 1, ORG);
    // Ground
    r(ctx, 1, 13, 14, 1, DBRN);
  },

  place_barracks(ctx) {
    // Castle/fort
    const s = GRY, d = DGRY, l = LGRY;
    // Battlements
    r(ctx, 2, 2, 2, 3, s); r(ctx, 5, 4, 2, 1, s);
    r(ctx, 8, 2, 2, 3, s); r(ctx, 11, 4, 2, 1, s);
    r(ctx, 12, 2, 2, 3, s);
    // Wall
    r(ctx, 2, 5, 12, 6, s);
    r(ctx, 3, 5, 10, 1, l);
    // Gate
    r(ctx, 6, 7, 4, 4, DBRN);
    r(ctx, 7, 7, 2, 1, BRN);
    // Windows
    r(ctx, 3, 7, 2, 2, DBLU);
    r(ctx, 11, 7, 2, 2, DBLU);
    // Flag
    r(ctx, 4, 0, 1, 3, BRN);
    r(ctx, 5, 0, 3, 2, RED);
    // Ground
    r(ctx, 1, 11, 14, 2, d);
  },

  place_wall(ctx) {
    // Brick wall
    const b = BRN, l = LBRN, d = DBRN, m = '#aa8866';
    // Brick pattern
    for (let row = 2; row < 14; row += 3) {
      const offset = ((row / 3) | 0) % 2 ? 0 : 3;
      r(ctx, 2, row, 12, 2, b);
      r(ctx, 2, row, 12, 1, l);
      // Mortar lines (horizontal)
      r(ctx, 2, row + 2, 12, 1, m);
      // Mortar lines (vertical)
      for (let x = 2 + offset; x < 14; x += 6) {
        r(ctx, x, row, 1, 2, m);
      }
    }
    // Top/bottom
    r(ctx, 2, 1, 12, 1, d);
    r(ctx, 2, 14, 12, 1, d);
  },

  place_tower(ctx) {
    // Watchtower
    const s = GRY, d = DGRY, l = LGRY;
    // Pointed roof
    r(ctx, 7, 0, 2, 1, DRED);
    r(ctx, 6, 1, 4, 1, RED);
    r(ctx, 5, 2, 6, 1, RED);
    // Top platform
    r(ctx, 4, 3, 8, 1, d);
    r(ctx, 5, 4, 6, 1, l);
    // Tower body
    r(ctx, 5, 5, 6, 8, s);
    r(ctx, 6, 5, 4, 1, l);
    // Windows
    r(ctx, 7, 6, 2, 2, DBLU);
    r(ctx, 7, 10, 2, 2, DBLU);
    // Stone detail
    r(ctx, 5, 9, 6, 1, d);
    // Base
    r(ctx, 4, 13, 8, 1, d);
    r(ctx, 3, 14, 10, 1, DGRY);
  },

  place_farm(ctx) {
    // Wheat field
    const w = YEL, g = GOLD, s = DGRN;
    // Wheat stalks
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 3;
      // Grain head
      r(ctx, x, 2 + (i % 2), 2, 2, w);
      r(ctx, x, 4 + (i % 2), 1, 1, g);
      // Stalk
      r(ctx, x, 4 + (i % 2), 1, 8 - (i % 2), s);
      r(ctx, x + 1, 4 + (i % 2), 1, 8 - (i % 2), GRN);
    }
    // Ground/soil
    r(ctx, 0, 12, 16, 2, DBRN);
    r(ctx, 0, 14, 16, 1, BRN);
    // Soil rows
    r(ctx, 1, 12, 2, 1, BRN); r(ctx, 5, 13, 2, 1, BRN);
    r(ctx, 10, 12, 2, 1, BRN);
  },

  spawn_leader(ctx) {
    // Figure with crown
    const s = SKN, c = '#6644cc', d = '#442288';
    // Crown
    r(ctx, 5, 0, 6, 1, YEL);
    r(ctx, 5, 0, 1, 2, GOLD);
    r(ctx, 7, 0, 2, 1, GOLD);
    r(ctx, 10, 0, 1, 2, GOLD);
    r(ctx, 6, 1, 4, 1, YEL);
    // Head
    r(ctx, 6, 2, 4, 3, s);
    // Eyes
    r(ctx, 7, 3, 1, 1, BLK);
    r(ctx, 9, 3, 1, 1, BLK);
    // Body (royal robes)
    r(ctx, 5, 5, 6, 5, c);
    r(ctx, 4, 6, 8, 4, c);
    r(ctx, 7, 5, 2, 1, d);
    // Cape/trim
    r(ctx, 4, 6, 1, 4, GOLD);
    r(ctx, 11, 6, 1, 4, GOLD);
    r(ctx, 5, 10, 6, 1, GOLD);
    // Arms
    r(ctx, 3, 6, 1, 4, c);
    r(ctx, 12, 6, 1, 4, c);
    // Legs
    r(ctx, 6, 10, 2, 3, d);
    r(ctx, 8, 10, 2, 3, d);
    r(ctx, 5, 13, 2, 1, DBRN);
    r(ctx, 9, 13, 2, 1, DBRN);
  },

  // ===== RESOURCES & BLESSINGS =====
  drop_food(ctx) {
    // Meat drumstick
    const m = '#dd8866', d = '#aa5533', b = LBRN;
    // Meat part
    r(ctx, 3, 3, 7, 3, m);
    r(ctx, 2, 4, 9, 4, m);
    r(ctx, 3, 8, 7, 2, d);
    // Highlight
    r(ctx, 4, 4, 3, 2, '#ffaa88');
    // Bone
    r(ctx, 10, 6, 4, 2, WHT);
    r(ctx, 11, 5, 2, 1, LGRY);
    r(ctx, 13, 5, 2, 2, WHT);
    r(ctx, 13, 8, 2, 2, WHT);
    r(ctx, 12, 8, 2, 1, LGRY);
    // Bone knobs
    r(ctx, 14, 4, 1, 1, LGRY);
    r(ctx, 14, 9, 1, 1, LGRY);
  },

  drop_gold(ctx) {
    // Gold coin stack
    const g = GOLD, y = YEL, d = DGOLD;
    // Bottom coin
    r(ctx, 3, 10, 8, 2, d);
    r(ctx, 4, 9, 6, 1, g);
    r(ctx, 4, 12, 6, 1, '#886600');
    // Middle coin
    r(ctx, 4, 7, 8, 2, d);
    r(ctx, 5, 6, 6, 1, g);
    r(ctx, 5, 9, 6, 1, d);
    // Top coin
    r(ctx, 5, 4, 7, 2, g);
    r(ctx, 6, 3, 5, 1, y);
    r(ctx, 6, 6, 5, 1, d);
    // Coin detail
    r(ctx, 8, 4, 2, 1, y);
    // Sparkle
    r(ctx, 3, 2, 1, 1, WHT);
    r(ctx, 2, 3, 1, 1, y);
    r(ctx, 4, 3, 1, 1, y);
    r(ctx, 3, 4, 1, 1, WHT);
  },

  drop_ore(ctx) {
    // Metal ingot
    const g = GRY, l = LGRY, d = DGRY;
    // Top face
    r(ctx, 5, 4, 6, 2, l);
    r(ctx, 4, 5, 1, 1, g);
    r(ctx, 11, 5, 1, 1, g);
    // Front face
    r(ctx, 4, 6, 8, 4, g);
    r(ctx, 3, 7, 1, 3, d);
    r(ctx, 12, 6, 1, 4, d);
    // Bottom
    r(ctx, 3, 10, 10, 1, d);
    // Highlight
    r(ctx, 6, 5, 2, 1, WHT);
    r(ctx, 5, 7, 1, 2, l);
    // Shading
    r(ctx, 9, 7, 2, 3, d);
  },

  drop_wood(ctx) {
    // Log
    const b = BRN, l = LBRN, d = DBRN, r2 = '#cc9966';
    // Log body
    r(ctx, 2, 6, 10, 4, b);
    r(ctx, 2, 6, 10, 1, l);
    r(ctx, 2, 7, 10, 1, r2);
    r(ctx, 2, 9, 10, 1, d);
    // Log end (circle cross-section)
    r(ctx, 11, 5, 4, 6, l);
    r(ctx, 12, 4, 2, 1, l);
    r(ctx, 12, 11, 2, 1, l);
    // Rings
    r(ctx, 12, 6, 2, 4, r2);
    r(ctx, 13, 7, 1, 2, d);
    // Center dot
    r(ctx, 13, 8, 1, 1, DBRN);
    // Bark lines
    r(ctx, 3, 8, 1, 1, d);
    r(ctx, 6, 7, 1, 1, d);
    r(ctx, 9, 8, 1, 1, d);
  },

  drop_rare(ctx) {
    // Purple gem
    const p = PRP, l = LPRP, d = DPRP;
    // Gem facets
    r(ctx, 7, 2, 2, 1, l);
    r(ctx, 6, 3, 4, 1, l);
    r(ctx, 5, 4, 6, 1, p);
    r(ctx, 4, 5, 8, 2, p);
    r(ctx, 3, 7, 10, 1, p);
    r(ctx, 4, 8, 8, 1, d);
    r(ctx, 5, 9, 6, 1, d);
    r(ctx, 6, 10, 4, 1, d);
    r(ctx, 7, 11, 2, 1, DPRP);
    // Highlight
    r(ctx, 5, 4, 2, 2, WHT);
    r(ctx, 7, 3, 1, 1, WHT);
    // Sparkles
    r(ctx, 11, 2, 1, 1, WHT);
    r(ctx, 3, 3, 1, 1, LPRP);
    r(ctx, 12, 5, 1, 1, WHT);
  },

  bless_tile(ctx) {
    // Sparkle/4-point star
    const y = YEL, w = WHT, g = GOLD;
    // Vertical beam
    r(ctx, 7, 1, 2, 14, g);
    r(ctx, 7, 0, 2, 1, y);
    r(ctx, 7, 15, 2, 1, y);
    // Horizontal beam
    r(ctx, 1, 7, 14, 2, g);
    r(ctx, 0, 7, 1, 2, y);
    r(ctx, 15, 7, 1, 2, y);
    // Center bright
    r(ctx, 6, 6, 4, 4, y);
    r(ctx, 7, 7, 2, 2, w);
    // Taper beams
    r(ctx, 6, 3, 4, 2, y);
    r(ctx, 6, 11, 4, 2, y);
    r(ctx, 3, 6, 2, 4, y);
    r(ctx, 11, 6, 2, 4, y);
    // Small sparkles
    r(ctx, 3, 3, 1, 1, w);
    r(ctx, 12, 3, 1, 1, w);
    r(ctx, 3, 12, 1, 1, w);
    r(ctx, 12, 12, 1, 1, w);
  },

  bless_agent(ctx) {
    // 8-point star / blessing
    const y = YEL, w = WHT, g = GOLD;
    // Main star shape
    r(ctx, 7, 1, 2, 14, g);
    r(ctx, 1, 7, 14, 2, g);
    // Diagonals
    for (let i = 0; i < 6; i++) {
      r(ctx, 5 + i, 5 + i, 2, 2, g);
      r(ctx, 11 - i, 5 + i, 2, 2, g);
    }
    // Center
    r(ctx, 5, 5, 6, 6, y);
    r(ctx, 6, 6, 4, 4, w);
    r(ctx, 7, 7, 2, 2, y);
    // Tips
    r(ctx, 7, 0, 2, 2, y);
    r(ctx, 7, 14, 2, 2, y);
    r(ctx, 0, 7, 2, 2, y);
    r(ctx, 14, 7, 2, 2, y);
  },

  magic_well(ctx) {
    // Crystal ball on stand
    const p = PRP, l = LPRP, d = DPRP;
    // Glow
    r(ctx, 5, 1, 6, 1, l);
    // Ball outline
    r(ctx, 5, 2, 6, 1, p);
    r(ctx, 4, 3, 8, 2, p);
    r(ctx, 3, 5, 10, 3, p);
    r(ctx, 4, 8, 8, 1, p);
    r(ctx, 5, 9, 6, 1, d);
    // Ball highlights
    r(ctx, 5, 3, 3, 2, l);
    r(ctx, 6, 2, 2, 1, WHT);
    // Swirl inside
    r(ctx, 7, 6, 3, 1, CYN);
    r(ctx, 6, 7, 2, 1, CYN);
    // Stand
    r(ctx, 6, 10, 4, 1, GRY);
    r(ctx, 7, 11, 2, 1, GRY);
    r(ctx, 7, 12, 2, 1, DGRY);
    r(ctx, 5, 13, 6, 1, GRY);
    r(ctx, 4, 14, 8, 1, DGRY);
  },

  legendary_item(ctx) {
    // Sword
    const s = LGRY, h = GRY, g = GOLD, d = DGRY;
    // Blade
    r(ctx, 7, 1, 2, 1, WHT);
    r(ctx, 7, 2, 2, 7, s);
    r(ctx, 8, 2, 1, 7, h);
    // Blade edge highlight
    r(ctx, 7, 2, 1, 5, WHT);
    // Guard
    r(ctx, 4, 9, 8, 1, g);
    r(ctx, 3, 10, 10, 1, GOLD);
    r(ctx, 4, 10, 8, 1, DGOLD);
    // Grip
    r(ctx, 7, 11, 2, 3, BRN);
    r(ctx, 7, 11, 2, 1, LBRN);
    // Pommel
    r(ctx, 6, 14, 4, 1, g);
    r(ctx, 7, 14, 2, 1, GOLD);
    // Sparkle
    r(ctx, 5, 3, 1, 1, WHT);
    r(ctx, 10, 1, 1, 1, YEL);
    r(ctx, 11, 2, 1, 1, WHT);
  },

  // ===== DISASTERS & DESTRUCTION =====
  lightning(ctx) {
    // Lightning bolt
    const y = YEL, w = WHT, o = ORG;
    // Bolt shape (zigzag)
    r(ctx, 7, 0, 3, 2, y);
    r(ctx, 6, 2, 3, 2, w);
    r(ctx, 5, 4, 3, 1, y);
    r(ctx, 4, 5, 6, 2, y);
    r(ctx, 7, 5, 2, 2, w);
    r(ctx, 6, 7, 3, 2, y);
    r(ctx, 5, 9, 3, 1, w);
    r(ctx, 4, 10, 3, 2, y);
    r(ctx, 3, 12, 3, 1, o);
    r(ctx, 4, 13, 2, 1, o);
    r(ctx, 5, 14, 1, 1, ORG);
    // Glow edges
    r(ctx, 9, 1, 1, 2, o);
    r(ctx, 3, 6, 1, 1, o);
    r(ctx, 10, 6, 1, 1, o);
  },

  meteor(ctx) {
    // Fireball with trail
    const o = ORG, y = YEL, r2 = RED, d = DRED;
    // Meteor body
    r(ctx, 7, 7, 5, 4, o);
    r(ctx, 8, 6, 4, 1, o);
    r(ctx, 8, 11, 3, 1, d);
    r(ctx, 8, 8, 3, 2, y);
    r(ctx, 9, 7, 2, 1, WHT);
    // Trail
    r(ctx, 5, 5, 3, 2, r2);
    r(ctx, 3, 3, 3, 2, r2);
    r(ctx, 1, 1, 3, 2, d);
    // Sparks
    r(ctx, 4, 2, 1, 1, o);
    r(ctx, 2, 4, 1, 1, o);
    r(ctx, 6, 4, 1, 1, y);
    r(ctx, 0, 0, 1, 1, o);
    // Glow
    r(ctx, 12, 7, 1, 3, y);
    r(ctx, 7, 11, 1, 1, r2);
  },

  earthquake(ctx) {
    // Cracked ground
    const g = GRY, d = DGRY, b = BRN;
    // Ground surface
    r(ctx, 0, 6, 16, 4, g);
    r(ctx, 0, 10, 16, 6, d);
    r(ctx, 0, 6, 16, 1, LGRY);
    // Zigzag crack
    r(ctx, 7, 3, 2, 3, BLK);
    r(ctx, 6, 6, 2, 2, BLK);
    r(ctx, 7, 8, 2, 2, BLK);
    r(ctx, 8, 10, 2, 2, BLK);
    r(ctx, 7, 12, 2, 2, BLK);
    r(ctx, 6, 14, 2, 2, BLK);
    // Crack branches
    r(ctx, 5, 7, 1, 2, BLK);
    r(ctx, 10, 9, 1, 2, BLK);
    // Debris
    r(ctx, 3, 4, 2, 2, g);
    r(ctx, 11, 3, 2, 2, d);
    r(ctx, 4, 5, 1, 1, LGRY);
    r(ctx, 12, 5, 1, 1, GRY);
  },

  flood(ctx) {
    // Rising water
    const b = BLU, l = LBLU, d = DBLU;
    // Water level with wave tops
    r(ctx, 0, 4, 4, 2, l); r(ctx, 4, 5, 4, 1, l);
    r(ctx, 8, 4, 4, 2, l); r(ctx, 12, 5, 4, 1, l);
    r(ctx, 0, 6, 16, 2, b);
    r(ctx, 0, 8, 16, 2, b);
    r(ctx, 0, 10, 16, 3, d);
    r(ctx, 0, 13, 16, 3, DBLU);
    // Up arrows showing rising
    r(ctx, 3, 0, 1, 3, LBLU);
    r(ctx, 2, 1, 3, 1, LBLU);
    r(ctx, 12, 0, 1, 3, LBLU);
    r(ctx, 11, 1, 3, 1, LBLU);
    // Foam/white caps
    r(ctx, 1, 4, 2, 1, WHT);
    r(ctx, 9, 4, 2, 1, WHT);
  },

  plague(ctx) {
    // Skull
    const w = WHT, l = LGRY, g = GRY;
    // Skull top
    r(ctx, 5, 2, 6, 1, l);
    r(ctx, 4, 3, 8, 2, w);
    r(ctx, 3, 5, 10, 3, w);
    r(ctx, 4, 8, 8, 1, l);
    // Eye sockets
    r(ctx, 5, 5, 2, 2, BLK);
    r(ctx, 9, 5, 2, 2, BLK);
    // Nose
    r(ctx, 7, 7, 2, 1, g);
    // Jaw
    r(ctx, 4, 9, 8, 2, l);
    r(ctx, 5, 11, 6, 1, g);
    // Teeth
    r(ctx, 5, 9, 1, 2, w); r(ctx, 7, 9, 1, 2, w);
    r(ctx, 9, 9, 1, 2, w); r(ctx, 11, 9, 1, 2, w);
    // Green plague tint
    r(ctx, 3, 3, 1, 2, '#44aa44');
    r(ctx, 12, 4, 1, 2, '#44aa44');
    r(ctx, 6, 12, 1, 1, '#44aa44');
    r(ctx, 10, 12, 1, 1, '#44aa44');
  },

  drought(ctx) {
    // Cracked dry earth with sun
    const s = SND, d = LBRN, c = DBRN;
    // Small sun (top right)
    r(ctx, 11, 1, 3, 3, YEL);
    r(ctx, 12, 0, 1, 1, ORG);
    r(ctx, 14, 2, 1, 1, ORG);
    r(ctx, 10, 2, 1, 1, ORG);
    r(ctx, 12, 4, 1, 1, ORG);
    // Dry cracked ground
    r(ctx, 0, 8, 16, 7, s);
    r(ctx, 0, 8, 16, 1, d);
    // Cracks
    r(ctx, 3, 8, 1, 6, c);
    r(ctx, 7, 8, 1, 5, c);
    r(ctx, 11, 9, 1, 5, c);
    r(ctx, 3, 11, 4, 1, c);
    r(ctx, 7, 10, 4, 1, c);
    r(ctx, 11, 12, 3, 1, c);
    // Dead plant
    r(ctx, 5, 5, 1, 3, c);
    r(ctx, 4, 5, 1, 1, c);
    r(ctx, 6, 6, 1, 1, c);
  },

  wildfire(ctx) {
    // Flames
    const r2 = RED, o = ORG, y = YEL;
    // Outer flames
    r(ctx, 3, 6, 2, 4, r2);
    r(ctx, 5, 4, 2, 6, r2);
    r(ctx, 7, 2, 2, 8, r2);
    r(ctx, 9, 3, 2, 7, r2);
    r(ctx, 11, 5, 2, 5, r2);
    // Inner flames
    r(ctx, 4, 7, 2, 3, o);
    r(ctx, 6, 5, 2, 5, o);
    r(ctx, 8, 4, 2, 6, o);
    r(ctx, 10, 6, 2, 4, o);
    // Core
    r(ctx, 6, 7, 4, 3, y);
    r(ctx, 7, 6, 2, 1, y);
    r(ctx, 7, 8, 2, 1, WHT);
    // Tips
    r(ctx, 4, 5, 1, 1, o);
    r(ctx, 8, 1, 1, 1, o);
    r(ctx, 10, 2, 1, 1, o);
    r(ctx, 12, 4, 1, 1, o);
    // Embers
    r(ctx, 3, 11, 10, 2, DRED);
    r(ctx, 4, 13, 8, 1, DGRY);
  },

  tornado(ctx) {
    // Tornado funnel
    const g = GRY, l = LGRY, d = DGRY;
    // Wide top
    r(ctx, 1, 2, 14, 2, l);
    r(ctx, 2, 1, 12, 1, g);
    // Funnel narrows
    r(ctx, 2, 4, 12, 2, g);
    r(ctx, 3, 6, 10, 1, g);
    r(ctx, 4, 7, 8, 1, l);
    r(ctx, 5, 8, 6, 1, g);
    r(ctx, 5, 9, 5, 1, d);
    r(ctx, 6, 10, 4, 1, l);
    r(ctx, 6, 11, 3, 1, g);
    r(ctx, 7, 12, 2, 1, g);
    r(ctx, 7, 13, 2, 1, d);
    // Debris
    r(ctx, 3, 2, 1, 1, BRN);
    r(ctx, 11, 3, 1, 1, DBRN);
    r(ctx, 6, 5, 1, 1, BRN);
    r(ctx, 13, 1, 1, 1, GRN);
    // Wind lines
    r(ctx, 0, 3, 2, 1, d);
    r(ctx, 14, 4, 2, 1, d);
  },

  volcano(ctx) {
    // Erupting volcano
    const r2 = RED, o = ORG, y = YEL, g = DGRY, d = GRY;
    // Mountain
    r(ctx, 6, 5, 4, 1, g);
    r(ctx, 5, 6, 6, 1, g);
    r(ctx, 4, 7, 8, 1, g);
    r(ctx, 3, 8, 10, 1, d);
    r(ctx, 2, 9, 12, 1, d);
    r(ctx, 1, 10, 14, 2, g);
    r(ctx, 0, 12, 16, 2, d);
    r(ctx, 0, 14, 16, 2, DGRY);
    // Crater
    r(ctx, 6, 5, 4, 1, r2);
    // Lava eruption
    r(ctx, 7, 0, 2, 5, o);
    r(ctx, 7, 0, 2, 2, y);
    // Lava blobs
    r(ctx, 4, 1, 2, 2, r2);
    r(ctx, 10, 2, 2, 2, r2);
    r(ctx, 3, 3, 1, 1, o);
    r(ctx, 12, 1, 1, 1, o);
    // Lava flows on sides
    r(ctx, 4, 8, 2, 3, r2);
    r(ctx, 10, 7, 2, 4, o);
  },

  curse_tile(ctx) {
    // Dark skull with purple aura
    const p = PRP, d = DPRP, w = LGRY, g = DGRY;
    // Purple aura
    r(ctx, 3, 1, 10, 1, d);
    r(ctx, 2, 2, 12, 1, p);
    r(ctx, 1, 3, 14, 10, d);
    // Skull
    r(ctx, 5, 3, 6, 1, g);
    r(ctx, 4, 4, 8, 2, w);
    r(ctx, 3, 6, 10, 2, w);
    r(ctx, 4, 8, 8, 1, g);
    // Eyes (purple glowing)
    r(ctx, 5, 5, 2, 2, p);
    r(ctx, 9, 5, 2, 2, p);
    r(ctx, 5, 5, 1, 1, LPRP);
    r(ctx, 9, 5, 1, 1, LPRP);
    // Nose
    r(ctx, 7, 7, 2, 1, g);
    // Jaw
    r(ctx, 4, 9, 8, 2, g);
    r(ctx, 5, 9, 1, 1, w); r(ctx, 7, 9, 1, 1, w);
    r(ctx, 9, 9, 1, 1, w); r(ctx, 11, 9, 1, 1, w);
    // Purple drips
    r(ctx, 3, 11, 1, 2, p);
    r(ctx, 8, 11, 1, 2, d);
    r(ctx, 12, 11, 1, 2, p);
  },

  summon_raid(ctx) {
    // Crossed swords
    const s = LGRY, h = GRY, g = GOLD;
    // Sword 1 (top-left to bottom-right)
    for (let i = 0; i < 12; i++) {
      r(ctx, 1 + i, 1 + i, 2, 2, s);
    }
    // Sword 2 (top-right to bottom-left)
    for (let i = 0; i < 12; i++) {
      r(ctx, 13 - i, 1 + i, 2, 2, h);
    }
    // Guards
    r(ctx, 3, 9, 4, 2, g);
    r(ctx, 9, 9, 4, 2, g);
    // Center clash
    r(ctx, 6, 6, 4, 4, WHT);
    r(ctx, 7, 7, 2, 2, YEL);
    // Grips
    r(ctx, 1, 11, 3, 3, BRN);
    r(ctx, 12, 11, 3, 3, BRN);
  },

  // ===== TIME & WORLD =====
  pause(ctx) {
    // Pause bars
    r(ctx, 4, 3, 3, 10, WHT);
    r(ctx, 9, 3, 3, 10, WHT);
    r(ctx, 4, 3, 3, 2, LGRY);
    r(ctx, 9, 3, 3, 2, LGRY);
  },

  speed_1x(ctx) {
    // Play triangle
    const c = WHT, d = LGRY;
    for (let i = 0; i < 10; i++) {
      r(ctx, 4, 3 + i, 1 + i, 1, i < 5 ? c : d);
    }
    // clean up to triangle shape
    for (let i = 0; i < 10; i++) {
      const w = Math.min(i + 1, 10 - i);
      r(ctx, 4, 3 + i, Math.ceil(i * 0.8) + 1, 1, c);
    }
  },

  speed_2x(ctx) {
    // Double play triangle
    const c = WHT;
    for (let i = 0; i < 8; i++) {
      const w = Math.ceil((i < 4 ? i + 1 : 8 - i) * 1.2);
      r(ctx, 2, 4 + i, w, 1, c);
      r(ctx, 8, 4 + i, w, 1, c);
    }
  },

  speed_5x(ctx) {
    // Fast forward arrows
    const c = LBLU, d = BLU;
    for (let i = 0; i < 10; i++) {
      const w = Math.ceil((i < 5 ? i + 1 : 10 - i) * 0.8);
      r(ctx, 2, 3 + i, w, 1, c);
      r(ctx, 8, 3 + i, w, 1, d);
    }
    // Speed lines
    r(ctx, 14, 5, 1, 1, LBLU);
    r(ctx, 13, 7, 2, 1, LBLU);
    r(ctx, 14, 9, 1, 1, LBLU);
  },

  speed_10x(ctx) {
    // Double fast forward with lines
    const c = LBLU, d = BLU;
    for (let i = 0; i < 8; i++) {
      const w = Math.ceil((i < 4 ? i + 1 : 8 - i) * 0.8);
      r(ctx, 1, 4 + i, w, 1, c);
      r(ctx, 6, 4 + i, w, 1, c);
    }
    // Speed lines
    r(ctx, 12, 5, 3, 1, d);
    r(ctx, 11, 7, 4, 1, d);
    r(ctx, 12, 9, 3, 1, d);
  },

  speed_20x(ctx) {
    // Maximum speed - triple arrow with streaks
    const c = CYN, d = LBLU;
    for (let i = 0; i < 8; i++) {
      const w = Math.ceil((i < 4 ? i + 1 : 8 - i) * 0.6) + 1;
      r(ctx, 1, 4 + i, w, 1, c);
      r(ctx, 5, 4 + i, w, 1, c);
      r(ctx, 9, 4 + i, w, 1, d);
    }
    // Speed streaks
    r(ctx, 13, 5, 2, 1, d);
    r(ctx, 14, 7, 2, 1, c);
    r(ctx, 13, 9, 2, 1, d);
  },

  advance_tick(ctx) {
    // Skip forward (triangle + bar)
    const c = WHT;
    for (let i = 0; i < 10; i++) {
      const w = Math.ceil((i < 5 ? i + 1 : 10 - i) * 0.8);
      r(ctx, 3, 3 + i, w, 1, c);
    }
    // Bar
    r(ctx, 11, 3, 2, 10, c);
  },

  toggle_daynight(ctx) {
    // Half sun / half moon
    // Sun half (left)
    r(ctx, 4, 4, 4, 8, YEL);
    r(ctx, 5, 3, 3, 1, YEL);
    r(ctx, 5, 12, 3, 1, YEL);
    r(ctx, 3, 5, 1, 6, YEL);
    // Sun rays
    r(ctx, 2, 4, 1, 1, ORG);
    r(ctx, 1, 7, 2, 2, ORG);
    r(ctx, 2, 11, 1, 1, ORG);
    r(ctx, 5, 1, 1, 2, GOLD);
    r(ctx, 5, 13, 1, 2, GOLD);
    // Moon half (right)
    r(ctx, 8, 4, 4, 8, LGRY);
    r(ctx, 8, 3, 3, 1, LGRY);
    r(ctx, 8, 12, 3, 1, LGRY);
    r(ctx, 12, 5, 1, 6, GRY);
    // Moon dark
    r(ctx, 10, 5, 2, 6, GRY);
    // Dividing line
    r(ctx, 8, 3, 1, 10, DGRY);
  },

  regen_world(ctx) {
    // Circular refresh arrows
    const c = GRN, d = DGRN;
    // Top arc
    r(ctx, 5, 2, 6, 2, c);
    r(ctx, 3, 3, 2, 2, c);
    r(ctx, 11, 3, 2, 2, c);
    // Right side
    r(ctx, 12, 5, 2, 3, c);
    // Bottom arc
    r(ctx, 5, 12, 6, 2, c);
    r(ctx, 11, 11, 2, 2, c);
    r(ctx, 3, 11, 2, 2, c);
    // Left side
    r(ctx, 2, 8, 2, 3, c);
    // Top arrow head (right pointing)
    r(ctx, 10, 1, 2, 1, d);
    r(ctx, 11, 2, 2, 1, d);
    r(ctx, 12, 3, 2, 1, d);
    // Bottom arrow head (left pointing)
    r(ctx, 4, 12, 2, 1, d);
    r(ctx, 3, 13, 2, 1, d);
    r(ctx, 2, 14, 2, 1, d);
    // Clear center
    ctx.clearRect(5, 5, 6, 6);
    // World dot in center
    r(ctx, 7, 7, 2, 2, BLU);
  },

  save_world(ctx) {
    // Floppy disk
    const b = BLU, d = DBLU, g = GRY;
    // Disk body
    r(ctx, 2, 2, 12, 12, b);
    r(ctx, 2, 2, 12, 1, d);
    r(ctx, 2, 13, 12, 1, d);
    // Metal slider area (top)
    r(ctx, 4, 2, 8, 4, LGRY);
    r(ctx, 4, 2, 8, 1, GRY);
    // Slider notch
    r(ctx, 8, 2, 3, 4, d);
    // Label area (bottom)
    r(ctx, 4, 8, 8, 5, WHT);
    r(ctx, 4, 8, 8, 1, LGRY);
    // Label lines
    r(ctx, 5, 10, 6, 1, LGRY);
    r(ctx, 5, 12, 4, 1, LGRY);
  },

  load_world(ctx) {
    // Open folder
    const y = YEL, d = DGOLD, b = GOLD;
    // Folder back
    r(ctx, 2, 4, 12, 9, b);
    r(ctx, 2, 3, 5, 1, b);
    r(ctx, 3, 2, 4, 1, d);
    // Folder front (open flap)
    r(ctx, 1, 7, 14, 6, y);
    r(ctx, 1, 7, 14, 1, d);
    // Arrow (up, indicating loading)
    r(ctx, 7, 4, 2, 5, WHT);
    r(ctx, 5, 6, 6, 1, WHT);
    r(ctx, 6, 5, 4, 1, WHT);
    // Folder shadow
    r(ctx, 2, 13, 13, 1, d);
  },
};

// Cache for generated data URLs
const iconCache = {};

function renderIcon(powerId) {
  if (iconCache[powerId]) return iconCache[powerId];

  const drawFn = DRAW[powerId];
  if (!drawFn) return null;

  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  drawFn(ctx);

  iconCache[powerId] = canvas.toDataURL();
  return iconCache[powerId];
}

export function createIconCanvas(powerId) {
  const dataUrl = renderIcon(powerId);
  if (!dataUrl) return null;

  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  canvas.style.imageRendering = 'pixelated';

  const img = new Image();
  img.onload = () => {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
  };
  img.src = dataUrl;

  return canvas;
}
