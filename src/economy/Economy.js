import { RESOURCES } from '../utils/constants.js';

export class Economy {
  constructor(world) {
    this.world = world;
  }

  update() {
    // Update global prices based on all settlements
    const supplyDemand = {};
    for (const res of Object.values(RESOURCES)) {
      supplyDemand[res] = { supply: 0, demand: 0 };
    }

    // Calculate global supply from agents and settlements
    for (const a of this.world.agents) {
      if (!a.alive) continue;
      for (const res of Object.values(RESOURCES)) {
        supplyDemand[res].supply += a.inventory[res] || 0;
      }
      supplyDemand[RESOURCES.FOOD].demand += 1; // each agent needs food
    }

    for (const s of this.world.settlements) {
      for (const res of Object.values(RESOURCES)) {
        supplyDemand[res].supply += s.resources[res] || 0;
      }
      supplyDemand[RESOURCES.FOOD].demand += s.population;
      s.population = this.world.agents.filter(a => a.alive && a.homeSettlement === s.id).length;
      s.updatePrices();
    }

    // Update global prices
    for (const res of Object.values(RESOURCES)) {
      const sd = supplyDemand[res];
      const basePrice = this.world.globalPrices[res];
      if (sd.supply > 0) {
        const ratio = (sd.demand + 10) / (sd.supply + 10);
        this.world.globalPrices[res] = Math.max(1, Math.round(basePrice * 0.95 + ratio * 5 * 0.05));
      } else {
        this.world.globalPrices[res] = Math.min(200, Math.round(basePrice * 1.02));
      }
      // Track history
      this.world.priceHistory[res].push(this.world.globalPrices[res]);
      if (this.world.priceHistory[res].length > 100) {
        this.world.priceHistory[res].shift();
      }
    }
  }
}
