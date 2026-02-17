import { BUILDING_TYPES, RESOURCES } from '../utils/constants.js';
import { pick } from '../utils/helpers.js';

let settlementId = 0;

const SETTLEMENT_NAMES = [
  'Oakvale', 'Stonehaven', 'Riverwatch', 'Pinecrest', 'Dusthollow',
  'Thornfield', 'Mistkeep', 'Ashford', 'Brightwater', 'Ironmere',
  'Goldreach', 'Deeproot', 'Starfall', 'Frostburg', 'Windcross',
  'Nighthollow', 'Sunridge', 'Crystalport', 'Flamespire', 'Silentglade',
];

export class Settlement {
  constructor(x, z, factionId) {
    this.id = settlementId++;
    this.name = pick(SETTLEMENT_NAMES) + (this.id > 0 ? ` ${this.id}` : '');
    this.x = x;
    this.z = z;
    this.factionId = factionId;
    this.buildings = [];
    this.population = 0;
    this.resources = {
      [RESOURCES.WOOD]: 20,
      [RESOURCES.STONE]: 10,
      [RESOURCES.ORE]: 5,
      [RESOURCES.FOOD]: 30,
      [RESOURCES.GOLD]: 10,
      [RESOURCES.RARE_MINERAL]: 0,
    };
    this.prices = {
      [RESOURCES.WOOD]: 5,
      [RESOURCES.STONE]: 5,
      [RESOURCES.ORE]: 8,
      [RESOURCES.FOOD]: 3,
      [RESOURCES.GOLD]: 20,
      [RESOURCES.RARE_MINERAL]: 50,
    };
    this.tradeRoutes = []; // other settlement ids
  }

  addBuilding(type, x, z) {
    this.buildings.push({ type, x, z });
  }

  updatePrices() {
    // Simple supply/demand
    for (const res of Object.keys(this.resources)) {
      const supply = this.resources[res];
      const demand = this.population * (res === RESOURCES.FOOD ? 2 : 0.5);
      if (supply > 0) {
        this.prices[res] = Math.max(1, Math.round((demand / supply) * 5 * 100) / 100);
      } else {
        this.prices[res] = Math.round(this.prices[res] * 1.1 * 100) / 100;
      }
    }
  }

  getBuildingCount(type) {
    return this.buildings.filter(b => b.type === type).length;
  }
}
