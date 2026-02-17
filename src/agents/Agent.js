import {
  RESOURCES, EMOTIONS, BIOMES,
  MEMORY_DECAY, MAX_MEMORIES, NEEDS_THRESHOLDS,
  COMM_RANGE, COMM_COOLDOWN,
  REPRO_MIN_AGE, REPRO_MIN_FOOD, REPRO_MIN_HP_RATIO, REPRO_COOLDOWN, PERSONALITY_MUTATION,
  THOUGHT_STRINGS, HAIR_COLORS,
} from '../utils/constants.js';
import { randomName, randFloat, randInt, clamp, dist, pick } from '../utils/helpers.js';

let agentId = 0;

export class Agent {
  constructor(x, z, opts = {}) {
    this.id = agentId++;
    this.name = opts.name || randomName();
    this.x = x;
    this.z = z;
    this.alive = true;
    this.age = 0;
    this.maxAge = 8000 + randInt(0, 4000);

    // Personality (0-1)
    this.personality = {
      aggression: opts.aggression ?? randFloat(0, 1),
      curiosity: opts.curiosity ?? randFloat(0, 1),
      sociability: opts.sociability ?? randFloat(0, 1),
      greed: opts.greed ?? randFloat(0, 1),
      caution: opts.caution ?? randFloat(0, 1),
    };

    // Visual properties
    this.facingX = 1;
    this.bodyType = opts.bodyType ?? randInt(0, 3);
    this.hairColor = opts.hairColor || pick(HAIR_COLORS);

    // Stats
    this.hp = opts.hp || 100;
    this.maxHp = opts.maxHp || 100;
    this.attack = opts.attack || 5 + randInt(0, 5);
    this.defense = opts.defense || 3 + randInt(0, 3);
    this.speed = 0.02 + randFloat(0, 0.015);
    this.hunger = 100;
    this.charisma = opts.charisma || randFloat(0.2, 0.8);

    // Emotion
    this.emotion = EMOTIONS.CONTENT;
    this.emotionIntensity = 0.5;

    // Needs hierarchy (0-100)
    this.needs = { survival: 0, comfort: 0, social: 0, ambition: 0 };

    // Faction
    this.factionId = opts.factionId || null;
    this.factionColor = opts.factionColor || {
      r: randFloat(0.3, 1),
      g: randFloat(0.3, 1),
      b: randFloat(0.3, 1),
    };

    // Inventory
    this.inventory = {
      [RESOURCES.WOOD]: 0,
      [RESOURCES.STONE]: 0,
      [RESOURCES.ORE]: 0,
      [RESOURCES.FOOD]: 5,
      [RESOURCES.GOLD]: 0,
      [RESOURCES.RARE_MINERAL]: 0,
    };
    this.maxInventory = 50;
    this.equipment = { weapon: null, armor: null, legendary: null };

    // Memory system
    this.memories = []; // { type, data, tick, strength, decayRate }
    this.knownResources = [];
    this.relationships = {}; // agentId -> { trust, interactions } — trust on -100..100 scale

    // Behaviour state
    this.state = 'idle';
    this.target = null;
    this.targetResource = null;
    this.path = [];
    this.actionCooldown = 0;
    this.combatTarget = null;
    this.combatTactics = {};
    this.buildTarget = null;

    // Thought bubble
    this.currentThought = '';
    this.thoughtPriority = 0;

    // Communication
    this.commCooldown = 0;
    this.lastSocialInteraction = 0;

    // Reproduction / Lineage
    this.parentId = opts.parentId ?? null;
    this.lineageId = opts.lineageId ?? this.id;
    this.generation = opts.generation ?? 0;
    this.reproductionCooldown = 0;
    this.childrenIds = [];

    // Settlement
    this.homeSettlement = null;
    this.role = null;

    // Blessed/cursed
    this.blessed = false;
    this.blessedTicks = 0;
    this.immunities = new Set();

    // Experience
    this.experience = 0;
    this.kills = 0;
  }

  get inventoryTotal() {
    return Object.values(this.inventory).reduce((s, v) => s + v, 0);
  }

  get isLeader() {
    return this.role === 'leader';
  }

  // ── Memory System ──

  addMemory(type, data, tick, strength = 0.5, decayRate = MEMORY_DECAY.NORMAL) {
    this.memories.push({ type, data, tick, strength, decayRate });
    if (this.memories.length > MAX_MEMORIES) {
      let weakest = 0;
      for (let i = 1; i < this.memories.length; i++) {
        if (this.memories[i].strength < this.memories[weakest].strength) weakest = i;
      }
      this.memories.splice(weakest, 1);
    }
  }

  decayMemories(currentTick) {
    for (let i = this.memories.length - 1; i >= 0; i--) {
      const m = this.memories[i];
      const age = currentTick - m.tick;
      const rate = m.decayRate || MEMORY_DECAY.NORMAL;
      m.strength -= rate * (age / 100);
      if (m.strength <= 0) {
        this.memories.splice(i, 1);
      }
    }
  }

  queryMemories(type, filterFn) {
    const result = [];
    for (const m of this.memories) {
      if (m.type === type && (!filterFn || filterFn(m))) result.push(m);
    }
    return result;
  }

  getAttackMemoriesNear(x, z, radius) {
    const r2 = radius * radius;
    return this.queryMemories('attacked', m => {
      if (!m.data.x && !m.data.z) return false;
      const dx = m.data.x - x, dz = m.data.z - z;
      return dx * dx + dz * dz < r2;
    }).concat(this.queryMemories('kill', m => {
      if (!m.data.x && !m.data.z) return false;
      const dx = m.data.x - x, dz = m.data.z - z;
      return dx * dx + dz * dz < r2;
    }));
  }

  getResourceMemories(resource) {
    return this.queryMemories('resource', m => m.data.resource === resource);
  }

  hasMemoryNear(x, z, type, radius) {
    const r2 = radius * radius;
    for (const m of this.memories) {
      if (m.type !== type) continue;
      const mx = m.data.x, mz = m.data.z;
      if (mx == null || mz == null) continue;
      if ((mx - x) * (mx - x) + (mz - z) * (mz - z) < r2) return true;
    }
    return false;
  }

  // ── Relationships (scale: -100 to 100) ──

  getRelationship(agentId) {
    if (!this.relationships[agentId]) {
      this.relationships[agentId] = { trust: 0, interactions: 0 };
    }
    return this.relationships[agentId];
  }

  modifyRelationship(agentId, trustDelta) {
    const rel = this.getRelationship(agentId);
    rel.trust = clamp(rel.trust + trustDelta, -100, 100);
    rel.interactions++;
  }

  // ── Emotion ──

  updateEmotion() {
    if (this.hunger < 20) {
      this.emotion = EMOTIONS.HUNGRY;
      this.emotionIntensity = 1 - this.hunger / 20;
    } else if (this.hp < this.maxHp * 0.4) {
      this.emotion = EMOTIONS.THREATENED;
      this.emotionIntensity = 1 - this.hp / (this.maxHp * 0.4);
    } else if (this.combatTarget) {
      this.emotion = this.personality.aggression > 0.5 ? EMOTIONS.ANGRY : EMOTIONS.FEARFUL;
      this.emotionIntensity = 0.7;
    } else if (this.inventory[RESOURCES.GOLD] > 20) {
      this.emotion = EMOTIONS.AMBITIOUS;
      this.emotionIntensity = 0.5;
    } else {
      this.emotion = EMOTIONS.CONTENT;
      this.emotionIntensity = 0.3;
    }
  }

  // ── Thought bubble ──

  setThought(key, priority = 1) {
    if (priority >= this.thoughtPriority) {
      this.currentThought = THOUGHT_STRINGS[key] || '';
      this.thoughtPriority = priority;
    }
  }

  // ── Main tick ──

  tick(world) {
    if (!this.alive) return;
    this.age++;
    this.actionCooldown = Math.max(0, this.actionCooldown - 1);
    this.commCooldown = Math.max(0, this.commCooldown - 1);
    if (this.reproductionCooldown > 0) this.reproductionCooldown--;

    // Reset thought each tick
    this.currentThought = '';
    this.thoughtPriority = 0;

    // Aging
    if (this.age > this.maxAge) {
      this.alive = false;
      world.addEvent(`${this.name} died of old age`);
      return;
    }

    // Hunger
    this.hunger = Math.max(0, this.hunger - 0.05);
    if (this.hunger <= 0) {
      this.hp -= 0.5;
      if (this.hp <= 0) {
        this.alive = false;
        world.addEvent(`${this.name} starved to death`);
        return;
      }
    }

    // Blessed bonus
    if (this.blessed) {
      this.blessedTicks--;
      if (this.blessedTicks <= 0) this.blessed = false;
      else {
        this.hp = Math.min(this.maxHp, this.hp + 0.1);
      }
    }

    // Decay memories
    if (world.tick % 20 === 0) {
      this.decayMemories(world.tick);
    }

    this.updateEmotion();

    // Compute needs every tick
    this.computeNeeds(world);

    if (this.actionCooldown > 0) return;

    // Behaviour tree
    this.decide(world);
  }

  // ── Needs Computation ──

  computeNeeds(world) {
    const p = this.personality;

    // Survival = f(hp ratio, hunger ratio, active combat threat)
    const hpRatio = 1 - this.hp / this.maxHp;
    const hungerRatio = 1 - this.hunger / 100;
    const inCombat = this.combatTarget && this.combatTarget.alive ? 30 : 0;
    this.needs.survival = clamp(hpRatio * 40 + hungerRatio * 40 + inCombat, 0, 100);

    // Comfort = f(food buffer, has shelter, hostile biome)
    const foodBuffer = this.inventory[RESOURCES.FOOD];
    const lowFood = foodBuffer < 5 ? (5 - foodBuffer) * 8 : 0;
    const noHome = this.homeSettlement ? 0 : 10;
    const tile = world.getTile(Math.floor(this.x), Math.floor(this.z));
    const hostileBiome = tile && (tile.biome === BIOMES.SNOW || tile.biome === BIOMES.DESERT) ? 15 : 0;
    this.needs.comfort = clamp(lowFood + noHome + hostileBiome, 0, 100);

    // Social = f(time since interaction, relationship count) × sociability
    const ticksSinceSocial = world.tick - this.lastSocialInteraction;
    const socialHunger = Math.min(ticksSinceSocial / 50, 50);
    const fewRelationships = Object.keys(this.relationships).length < 3 ? 20 : 0;
    this.needs.social = clamp((socialHunger + fewRelationships) * p.sociability, 0, 100);

    // Ambition = f(greed, curiosity, wealth ratio)
    const wealthRatio = 1 - this.inventoryTotal / this.maxInventory;
    this.needs.ambition = clamp(
      (p.greed * 30 + p.curiosity * 25 + wealthRatio * 20), 0, 100
    );
  }

  // ── Decision Engine (Needs Hierarchy) ──

  decide(world) {
    const n = this.needs;
    const t = NEEDS_THRESHOLDS;

    if (n.survival >= t.CRITICAL) {
      this.trySurvival(world);
    } else if (n.comfort >= t.HIGH) {
      this.tryComfort(world);
    } else if (n.social >= t.MODERATE) {
      this.trySocial(world);
    } else if (n.ambition >= t.LOW) {
      this.tryAmbition(world);
    } else {
      this.wander(world);
      this.setThought('wandering', 0);
    }
  }

  // ── Tier 1: Survival ──

  trySurvival(world) {
    const p = this.personality;

    // Flee if low HP and cautious / not aggressive, and in combat
    if (this.combatTarget && this.combatTarget.alive &&
        this.hp < this.maxHp * 0.3 && (p.caution > 0.4 || p.aggression < 0.6)) {
      this.state = 'fleeing';
      this.fleeFrom(this.combatTarget, world);
      this.setThought('fleeing', 3);
      return;
    }

    // Fight if in combat
    if (this.combatTarget && this.combatTarget.alive) {
      const d = dist(this.x, this.z, this.combatTarget.x, this.combatTarget.z);
      if (d < 1.5) {
        this.fight(world);
        this.setThought('fighting', 3);
        return;
      } else if (d < 10) {
        this.moveToward(this.combatTarget.x, this.combatTarget.z, world);
        this.setThought('fighting', 3);
        return;
      } else {
        this.combatTarget = null;
      }
    }

    // Eat if hungry and has food
    if (this.hunger < 40 && this.inventory[RESOURCES.FOOD] > 0) {
      this.inventory[RESOURCES.FOOD]--;
      this.hunger = Math.min(100, this.hunger + 30);
      this.actionCooldown = 5;
      this.setThought('eating', 2);
      return;
    }

    // Seek food (memory-enhanced, avoids danger zones)
    if (this.hunger < 50) {
      this.state = 'gathering';
      this.targetResource = RESOURCES.FOOD;
      if (this.seekResourceWithMemory(RESOURCES.FOOD, world)) {
        this.setThought('seekingFood', 2);
        return;
      }
    }

    // Fallback: eat anything available
    if (this.inventory[RESOURCES.FOOD] > 0) {
      this.inventory[RESOURCES.FOOD]--;
      this.hunger = Math.min(100, this.hunger + 30);
      this.actionCooldown = 5;
      this.setThought('eating', 2);
      return;
    }

    // Last resort: seek food anyway
    this.seekResourceWithMemory(RESOURCES.FOOD, world);
    this.setThought('seekingFood', 2);
  }

  // ── Tier 2: Comfort ──

  tryComfort(world) {
    const p = this.personality;

    // Stockpile food (buffer scaled by caution)
    const foodTarget = 5 + Math.floor(p.caution * 10);
    if (this.inventory[RESOURCES.FOOD] < foodTarget) {
      this.state = 'gathering';
      this.targetResource = RESOURCES.FOOD;
      if (this.seekResourceWithMemory(RESOURCES.FOOD, world)) {
        this.setThought('stockpiling', 1);
        return;
      }
    }

    // Gather building materials
    if (this.inventory[RESOURCES.WOOD] < 5 || this.inventory[RESOURCES.STONE] < 3) {
      const res = this.inventory[RESOURCES.WOOD] < 5 ? RESOURCES.WOOD : RESOURCES.STONE;
      this.state = 'gathering';
      this.targetResource = res;
      if (this.seekResourceWithMemory(res, world)) {
        this.setThought('gathering', 1);
        return;
      }
    }

    // Return to settlement if far
    if (this.homeSettlement) {
      const settlement = world.settlements.find(s => s.id === this.homeSettlement);
      if (settlement) {
        const d = dist(this.x, this.z, settlement.x, settlement.z);
        if (d > 15) {
          this.moveToward(settlement.x + 0.5, settlement.z + 0.5, world);
          this.setThought('returning', 1);
          return;
        }
      }
    }

    // Fall through to gather resources
    const resourcePriority = this.getResourcePriority();
    for (const res of resourcePriority) {
      if (this.seekResourceWithMemory(res, world)) {
        this.state = 'gathering';
        this.targetResource = res;
        this.setThought('gathering', 1);
        return;
      }
    }

    this.wander(world);
    this.setThought('wandering', 0);
  }

  // ── Tier 3: Social ──

  trySocial(world) {
    // Share info with nearby agents (communication)
    if (this.commCooldown <= 0) {
      if (this.tryShareInfo(world)) {
        this.setThought('sharingInfo', 1);
        return;
      }
    }

    // Trade with nearby agents
    if (this.inventoryTotal > this.maxInventory * 0.3) {
      const nearby = this.findNearbyAgents(world, 5);
      for (const other of nearby) {
        if (other.alive) {
          this.trade(other, world);
          if (this.actionCooldown > 0) {
            this.setThought('trading', 1);
            return;
          }
        }
      }
    }

    // Seek groups if sociable
    if (this.personality.sociability > 0.6) {
      const nearby = this.findNearbyAgents(world, 15);
      if (nearby.length > 0) {
        // Move toward nearest agent
        const target = nearby[0];
        this.moveToward(target.x, target.z, world);
        this.setThought('seekingGroup', 1);
        return;
      }
    }

    this.wander(world);
    this.setThought('wandering', 0);
  }

  // ── Tier 4: Ambition ──

  tryAmbition(world) {
    const p = this.personality;

    // Steal from weaker agents if greedy + aggressive - cautious
    if (p.greed > 0.6 && p.aggression > 0.5 && p.caution < 0.5) {
      const weak = this.findWeakerNearby(world, 6);
      if (weak && !this.combatTarget) {
        const rel = this.getRelationship(weak.id);
        if (rel.trust < 10) {
          this.combatTarget = weak;
          this.state = 'fighting';
          this.addMemory('attacked', {
            target: weak.name, targetId: weak.id,
            x: Math.floor(this.x), z: Math.floor(this.z)
          }, world.tick, 0.7, MEMORY_DECAY.TRAUMATIC);
          this.setThought('stealing', 2);
          return;
        }
      }
    }

    // Hoard gold/rare if greedy
    if (p.greed > 0.5) {
      const res = this.inventory[RESOURCES.GOLD] < 10 ? RESOURCES.GOLD : RESOURCES.RARE_MINERAL;
      if (this.seekResourceWithMemory(res, world)) {
        this.state = 'gathering';
        this.targetResource = res;
        this.setThought('hoarding', 1);
        return;
      }
    }

    // Explore unknown territory (avoids danger memories)
    if (p.curiosity > 0.3 && Math.random() < p.curiosity * 0.4) {
      this.exploreWithMemory(world);
      this.setThought('exploring', 1);
      return;
    }

    // Reproduce if eligible
    if (this.canReproduce(world)) {
      this.reproduce(world);
      this.setThought('reproducing', 2);
      return;
    }

    // Gather remaining resources
    if (this.inventoryTotal < this.maxInventory * 0.7) {
      const resourcePriority = this.getResourcePriority();
      for (const res of resourcePriority) {
        if (this.seekResourceWithMemory(res, world)) {
          this.state = 'gathering';
          this.targetResource = res;
          this.setThought('gathering', 1);
          return;
        }
      }
    }

    this.wander(world);
    this.setThought('wandering', 0);
  }

  // ── Resource Priority ──

  getResourcePriority() {
    const priorities = [];
    if (this.role === 'miner') {
      priorities.push(RESOURCES.STONE, RESOURCES.ORE, RESOURCES.RARE_MINERAL);
    } else if (this.role === 'farmer') {
      priorities.push(RESOURCES.FOOD, RESOURCES.WOOD);
    } else {
      if (this.personality.greed > 0.6) priorities.push(RESOURCES.GOLD, RESOURCES.RARE_MINERAL);
      priorities.push(RESOURCES.FOOD, RESOURCES.WOOD, RESOURCES.STONE);
    }
    return priorities;
  }

  // ── Memory-enhanced resource seeking ──

  seekResourceWithMemory(resource, world) {
    const tx = Math.floor(this.x), tz = Math.floor(this.z);
    const searchRadius = 10;
    let bestTile = null, bestScore = -Infinity;

    // Get danger memories for penalty
    const dangerMemories = this.queryMemories('attacked').concat(this.queryMemories('danger'));

    for (let dz = -searchRadius; dz <= searchRadius; dz++) {
      for (let dx = -searchRadius; dx <= searchRadius; dx++) {
        const tile = world.getTile(tx + dx, tz + dz);
        if (!tile || !tile.resources[resource] || tile.resources[resource] < 0.5) continue;
        const d = Math.abs(dx) + Math.abs(dz);
        if (d === 0) continue;

        let score = tile.resources[resource] / d;

        // Penalize tiles near danger memories (scaled by caution)
        for (const dm of dangerMemories) {
          if (dm.data.x == null || dm.data.z == null) continue;
          const ddx = dm.data.x - (tx + dx), ddz = dm.data.z - (tz + dz);
          const dd = ddx * ddx + ddz * ddz;
          if (dd < 25) {
            score -= this.personality.caution * dm.strength * (1 - dd / 25);
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestTile = { x: tx + dx, z: tz + dz };
        }
      }
    }

    if (bestTile) {
      const d = dist(this.x, this.z, bestTile.x + 0.5, bestTile.z + 0.5);
      if (d < 1) {
        const tile = world.getTile(bestTile.x, bestTile.z);
        const amount = Math.min(tile.resources[resource], 2);
        tile.resources[resource] -= amount;
        this.inventory[resource] += amount;
        this.actionCooldown = 10;
        this.addMemory('resource', { x: bestTile.x, z: bestTile.z, resource }, world.tick, 0.4, MEMORY_DECAY.NORMAL);
      } else {
        this.moveToward(bestTile.x + 0.5, bestTile.z + 0.5, world);
      }
      return true;
    }

    // Fall back to strongest resource memory
    const resMems = this.getResourceMemories(resource);
    if (resMems.length > 0) {
      let best = resMems[0];
      for (let i = 1; i < resMems.length; i++) {
        if (resMems[i].strength > best.strength) best = resMems[i];
      }
      this.moveToward(best.data.x + 0.5, best.data.z + 0.5, world);
      return true;
    }

    return false;
  }

  // ── Original seekResource kept for backwards compat ──

  seekResource(resource, world) {
    return this.seekResourceWithMemory(resource, world);
  }

  // ── Movement ──

  moveToward(tx, tz, world) {
    const dx = tx - this.x;
    const dz = tz - this.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < 0.1) return;

    if (Math.abs(dx) > 0.001) this.facingX = dx > 0 ? 1 : -1;

    const nx = this.x + (dx / d) * this.speed;
    const nz = this.z + (dz / d) * this.speed;

    if (world.isPassable(Math.floor(nx), Math.floor(nz))) {
      this.x = nx;
      this.z = nz;
    } else {
      if (world.isPassable(Math.floor(nx), Math.floor(this.z))) {
        this.x = nx;
      } else if (world.isPassable(Math.floor(this.x), Math.floor(nz))) {
        this.z = nz;
      }
    }
    this.state = 'moving';
  }

  fleeFrom(target, world) {
    const dx = this.x - target.x;
    const dz = this.z - target.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < 0.1) {
      this.x += (Math.random() - 0.5) * 2;
      this.z += (Math.random() - 0.5) * 2;
      return;
    }
    if (Math.abs(dx) > 0.001) this.facingX = dx > 0 ? 1 : -1;
    this.moveToward(this.x + (dx / d) * 3, this.z + (dz / d) * 3, world);
  }

  // ── Combat ──

  fight(world) {
    const target = this.combatTarget;
    if (!target || !target.alive) {
      this.combatTarget = null;
      this.state = 'idle';
      return;
    }

    let attackBonus = 0;
    const tactics = this.combatTactics[target.id];
    if (tactics) {
      if (tactics.losses > tactics.wins && tactics.losses > 1) {
        attackBonus = 3;
      }
    }

    const dmg = Math.max(1, this.attack + attackBonus - target.defense * 0.5 + randFloat(-2, 2));
    target.hp -= dmg;
    this.actionCooldown = 15;
    this.experience += 1;

    if (target.hp <= 0) {
      target.alive = false;
      this.kills++;
      this.experience += 10;
      world.addEvent(`${this.name} killed ${target.name}`);

      for (const res in target.inventory) {
        this.inventory[res] = (this.inventory[res] || 0) + target.inventory[res];
      }

      if (!this.combatTactics[target.id]) this.combatTactics[target.id] = { wins: 0, losses: 0 };
      this.combatTactics[target.id].wins++;

      this.addMemory('kill', {
        target: target.name, targetId: target.id,
        x: Math.floor(this.x), z: Math.floor(this.z)
      }, world.tick, 0.9, MEMORY_DECAY.TRAUMATIC);
      this.combatTarget = null;
    } else {
      if (!target.combatTarget) {
        target.combatTarget = this;
      }
    }
  }

  // ── Trading ──

  trade(other, world) {
    const myNeeds = [];
    const myExcess = [];
    for (const res of Object.keys(this.inventory)) {
      if (this.inventory[res] > 10) myExcess.push(res);
      if (this.inventory[res] < 2) myNeeds.push(res);
    }

    for (const need of myNeeds) {
      for (const excess of myExcess) {
        if (other.inventory[need] > 5) {
          const amount = Math.min(3, other.inventory[need] - 2, this.inventory[excess] - 2);
          if (amount > 0) {
            this.inventory[need] += amount;
            other.inventory[need] -= amount;
            other.inventory[excess] += amount;
            this.inventory[excess] -= amount;

            this.modifyRelationship(other.id, 10);
            other.modifyRelationship(this.id, 10);
            this.lastSocialInteraction = world.tick;
            other.lastSocialInteraction = world.tick;
            this.addMemory('trade', { with: other.name, withId: other.id, gave: excess, got: need }, world.tick, 0.4, MEMORY_DECAY.REWARDING);
            world.addEvent(`${this.name} traded with ${other.name}`);
            this.actionCooldown = 20;
            return;
          }
        }
      }
    }
  }

  // ── Communication ──

  tryShareInfo(world) {
    const nearby = this.findNearbyAgents(world, COMM_RANGE);
    if (nearby.length === 0) return false;

    let shared = false;
    for (const other of nearby) {
      // Share resource memories (strength > 0.3)
      for (const m of this.memories) {
        if (m.type === 'resource' && m.strength > 0.3) {
          if (m.data.x != null && m.data.z != null &&
              !other.hasMemoryNear(m.data.x, m.data.z, 'resource', 3)) {
            other.addMemory('resource', { ...m.data }, world.tick,
              m.strength * 0.65, MEMORY_DECAY.COMMUNICATED);
            shared = true;
          }
        }
      }
      // Share danger memories (strength > 0.4)
      for (const m of this.memories) {
        if ((m.type === 'attacked' || m.type === 'danger') && m.strength > 0.4) {
          if (m.data.x != null && m.data.z != null &&
              !other.hasMemoryNear(m.data.x, m.data.z, m.type, 3)) {
            other.addMemory(m.type, { ...m.data }, world.tick,
              m.strength * 0.6, MEMORY_DECAY.COMMUNICATED);
            shared = true;
          }
        }
      }

      if (shared) {
        this.modifyRelationship(other.id, 2);
        other.modifyRelationship(this.id, 2);
        this.lastSocialInteraction = world.tick;
        other.lastSocialInteraction = world.tick;
      }
    }

    if (shared) {
      this.commCooldown = COMM_COOLDOWN;
      this.actionCooldown = 10;
    }

    return shared;
  }

  // ── Reproduction ──

  canReproduce(world) {
    if (this.age < REPRO_MIN_AGE) return false;
    if (this.reproductionCooldown > 0) return false;
    if (this.inventory[RESOURCES.FOOD] < REPRO_MIN_FOOD) return false;
    if (this.hp < this.maxHp * REPRO_MIN_HP_RATIO) return false;
    if (this.needs.survival >= NEEDS_THRESHOLDS.HIGH) return false;
    const aliveCount = world.agents.filter(a => a.alive).length;
    if (aliveCount >= 250) return false;
    return true;
  }

  reproduce(world) {
    // Consume half the food requirement
    this.inventory[RESOURCES.FOOD] -= Math.floor(REPRO_MIN_FOOD / 2);
    this.reproductionCooldown = REPRO_COOLDOWN;

    // Child position: ±2 tiles from parent
    const cx = clamp(this.x + randFloat(-2, 2), 1, world.size - 2);
    const cz = clamp(this.z + randFloat(-2, 2), 1, world.size - 2);

    // Inherit personality with mutation
    const childPersonality = {};
    for (const trait of Object.keys(this.personality)) {
      childPersonality[trait] = clamp(
        this.personality[trait] + randFloat(-PERSONALITY_MUTATION, PERSONALITY_MUTATION),
        0, 1
      );
    }

    const child = new Agent(cx, cz, {
      aggression: childPersonality.aggression,
      curiosity: childPersonality.curiosity,
      sociability: childPersonality.sociability,
      greed: childPersonality.greed,
      caution: childPersonality.caution,
      parentId: this.id,
      lineageId: this.lineageId,
      generation: this.generation + 1,
      factionId: this.factionId,
      factionColor: this.factionId ? { ...this.factionColor } : undefined,
    });

    // Relationship: child trusts parent, parent trusts child
    child.modifyRelationship(this.id, 50);
    this.modifyRelationship(child.id, 40);
    this.childrenIds.push(child.id);

    world.agents.push(child);
    this.addMemory('birth', { childName: child.name, childId: child.id }, world.tick, 0.8, MEMORY_DECAY.REWARDING);
    world.addEvent(`${this.name} had a child: ${child.name}`);
    this.actionCooldown = 30;
  }

  // ── Exploration with memory ──

  exploreWithMemory(world) {
    const dangerMemories = this.queryMemories('attacked').concat(this.queryMemories('danger'));

    // Pick from 5 random directions, prefer farthest from danger
    let bestX = this.x, bestZ = this.z, bestDangerDist = -1;
    for (let i = 0; i < 5; i++) {
      const tx = clamp(this.x + randFloat(-15, 15), 1, world.size - 2);
      const tz = clamp(this.z + randFloat(-15, 15), 1, world.size - 2);

      let minDangerDist = Infinity;
      for (const dm of dangerMemories) {
        if (dm.data.x == null || dm.data.z == null) continue;
        const d = (dm.data.x - tx) * (dm.data.x - tx) + (dm.data.z - tz) * (dm.data.z - tz);
        if (d < minDangerDist) minDangerDist = d;
      }
      if (minDangerDist > bestDangerDist) {
        bestDangerDist = minDangerDist;
        bestX = tx;
        bestZ = tz;
      }
    }

    this.moveToward(bestX, bestZ, world);
    this.state = 'exploring';
  }

  explore(world) {
    this.exploreWithMemory(world);
  }

  // ── Wander ──

  wander(world) {
    const tx = clamp(this.x + randFloat(-3, 3), 1, world.size - 2);
    const tz = clamp(this.z + randFloat(-3, 3), 1, world.size - 2);
    this.moveToward(tx, tz, world);
    this.state = 'idle';
    this.actionCooldown = 10 + randInt(0, 20);
  }

  // ── Finding agents ──

  findNearbyAgents(world, radius) {
    const r2 = radius * radius;
    const result = [];
    for (const a of world.agents) {
      if (a === this || !a.alive) continue;
      const d = (a.x - this.x) ** 2 + (a.z - this.z) ** 2;
      if (d < r2) result.push(a);
    }
    // Sort by distance
    result.sort((a, b) => {
      const da = (a.x - this.x) ** 2 + (a.z - this.z) ** 2;
      const db = (b.x - this.x) ** 2 + (b.z - this.z) ** 2;
      return da - db;
    });
    return result;
  }

  findNearbyAgent(world, radius) {
    const agents = this.findNearbyAgents(world, radius);
    return agents.length > 0 ? agents[0] : null;
  }

  findWeakerNearby(world, radius) {
    const nearby = this.findNearbyAgents(world, radius);
    for (const a of nearby) {
      if (a.hp < this.hp * 0.7 && a.attack < this.attack) return a;
    }
    return null;
  }

  // ── Aggression check ──

  checkAggression(world) {
    if (this.personality.aggression < 0.5) return;
    if (this.combatTarget) return;

    const nearbyAgent = this.findNearbyAgent(world, 6);
    if (!nearbyAgent) return;

    const rel = this.getRelationship(nearbyAgent.id);

    const shouldAttack = (
      (nearbyAgent.factionId !== this.factionId && nearbyAgent.factionId !== null && this.factionId !== null) &&
      rel.trust < -10 &&
      this.personality.aggression > 0.65 &&
      this.personality.caution < 0.7 &&
      Math.random() < this.personality.aggression * 0.1
    );

    if (shouldAttack) {
      this.combatTarget = nearbyAgent;
      this.state = 'fighting';
      this.addMemory('attacked', {
        target: nearbyAgent.name, targetId: nearbyAgent.id,
        x: Math.floor(this.x), z: Math.floor(this.z)
      }, world.tick, 0.7, MEMORY_DECAY.TRAUMATIC);
    }
  }

  // ── Serialization ──

  serialize() {
    return {
      id: this.id, name: this.name, x: this.x, z: this.z, alive: this.alive,
      age: this.age, maxAge: this.maxAge, personality: { ...this.personality },
      hp: this.hp, maxHp: this.maxHp, attack: this.attack, defense: this.defense,
      hunger: this.hunger, emotion: this.emotion,
      factionId: this.factionId, factionColor: { ...this.factionColor },
      inventory: { ...this.inventory },
      memories: this.memories.map(m => ({ ...m })),
      needs: { ...this.needs },
      role: this.role, experience: this.experience, kills: this.kills,
      parentId: this.parentId, lineageId: this.lineageId, generation: this.generation,
      childrenIds: [...this.childrenIds],
      bodyType: this.bodyType, hairColor: { ...this.hairColor }, facingX: this.facingX,
    };
  }
}
