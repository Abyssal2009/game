import { randFloat, randInt, pick } from '../utils/helpers.js';

let factionId = 0;

const FACTION_PREFIXES = ['Iron', 'Golden', 'Shadow', 'Storm', 'Fire', 'Frost', 'Dawn', 'Crimson', 'Silver', 'Emerald'];
const FACTION_SUFFIXES = ['Clan', 'Legion', 'Order', 'Brotherhood', 'Alliance', 'Pact', 'Covenant', 'Tribe', 'Guard', 'Circle'];

export class Faction {
  constructor(leader, opts = {}) {
    this.id = factionId++;
    this.name = opts.name || `${pick(FACTION_PREFIXES)} ${pick(FACTION_SUFFIXES)}`;
    this.color = opts.color || {
      r: randFloat(0.3, 1),
      g: randFloat(0.3, 1),
      b: randFloat(0.3, 1),
    };
    this.leaderId = leader ? leader.id : null;
    this.memberIds = new Set();
    this.territory = new Set(); // "x,z" strings
    this.relations = {}; // factionId -> number (-1 to 1)
    this.settlements = [];
    this.totalWealth = 0;
    this.militaryStrength = 0;

    if (leader) {
      this.addMember(leader);
      leader.role = 'leader';
    }
  }

  addMember(agent) {
    this.memberIds.add(agent.id);
    agent.factionId = this.id;
    agent.factionColor = { ...this.color };
  }

  removeMember(agent) {
    this.memberIds.delete(agent.id);
    if (agent.id === this.leaderId) {
      this.leaderId = null;
    }
  }

  getMemberCount() {
    return this.memberIds.size;
  }

  getRelation(otherFactionId) {
    return this.relations[otherFactionId] || 0;
  }

  modifyRelation(otherFactionId, delta) {
    this.relations[otherFactionId] = Math.max(-1, Math.min(1,
      (this.relations[otherFactionId] || 0) + delta
    ));
  }

  updateStats(agents) {
    this.totalWealth = 0;
    this.militaryStrength = 0;
    for (const a of agents) {
      if (!a.alive || a.factionId !== this.id) continue;
      this.totalWealth += a.inventory.gold || 0;
      this.militaryStrength += a.attack + a.defense;
    }
  }
}
