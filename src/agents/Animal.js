import { ANIMAL_TYPES } from '../utils/constants.js';
import { randFloat, randInt, clamp, dist } from '../utils/helpers.js';

let animalId = 0;

const ANIMAL_PROPS = {
  [ANIMAL_TYPES.DEER]: { hp: 30, speed: 0.03, predator: false, color: { r: 0.7, g: 0.5, b: 0.3 } },
  [ANIMAL_TYPES.RABBIT]: { hp: 10, speed: 0.04, predator: false, color: { r: 0.8, g: 0.7, b: 0.6 } },
  [ANIMAL_TYPES.FISH]: { hp: 5, speed: 0.02, predator: false, color: { r: 0.3, g: 0.5, b: 0.8 } },
  [ANIMAL_TYPES.WOLF]: { hp: 60, speed: 0.025, predator: true, attack: 8, color: { r: 0.4, g: 0.4, b: 0.45 } },
  [ANIMAL_TYPES.BEAR]: { hp: 120, speed: 0.015, predator: true, attack: 15, color: { r: 0.35, g: 0.25, b: 0.15 } },
  [ANIMAL_TYPES.DRAGON]: { hp: 500, speed: 0.02, predator: true, attack: 40, color: { r: 0.8, g: 0.15, b: 0.1 } },
};

export class Animal {
  constructor(x, z, type) {
    this.id = animalId++;
    this.type = type;
    this.x = x;
    this.z = z;
    this.alive = true;

    const props = ANIMAL_PROPS[type] || ANIMAL_PROPS[ANIMAL_TYPES.DEER];
    this.hp = props.hp;
    this.maxHp = props.hp;
    this.speed = props.speed;
    this.predator = props.predator;
    this.attack = props.attack || 0;
    this.color = { ...props.color };
    this.facingX = 1;

    this.target = null;
    this.actionCooldown = 0;
    this.wanderTarget = null;
  }

  tick(world) {
    if (!this.alive) return;
    this.actionCooldown = Math.max(0, this.actionCooldown - 1);
    if (this.actionCooldown > 0) return;

    if (this.predator) {
      this.predatorBehavior(world);
    } else {
      this.preyBehavior(world);
    }
  }

  predatorBehavior(world) {
    // Hunt nearby agents or passive animals
    let closest = null, closestDist = 15;

    for (const a of world.agents) {
      if (!a.alive) continue;
      const d = dist(this.x, this.z, a.x, a.z);
      if (d < closestDist) {
        closestDist = d;
        closest = a;
      }
    }

    if (closest && closestDist < 1.5) {
      // Attack
      const dmg = Math.max(1, this.attack + randFloat(-3, 3));
      closest.hp -= dmg;
      this.actionCooldown = 20;
      if (closest.hp <= 0) {
        closest.alive = false;
        world.addEvent(`${closest.name} was killed by a ${this.type}`);
      } else {
        // Agent retaliates
        if (!closest.combatTarget) closest.combatTarget = this;
      }
    } else if (closest) {
      this.moveToward(closest.x, closest.z, world);
    } else {
      this.wander(world);
    }
  }

  preyBehavior(world) {
    // Flee from predators and agents
    let threat = null, threatDist = 8;

    for (const a of world.animals) {
      if (!a.alive || !a.predator) continue;
      const d = dist(this.x, this.z, a.x, a.z);
      if (d < threatDist) {
        threatDist = d;
        threat = a;
      }
    }
    if (!threat) {
      for (const a of world.agents) {
        if (!a.alive) continue;
        const d = dist(this.x, this.z, a.x, a.z);
        if (d < 5) {
          threatDist = d;
          threat = a;
          break;
        }
      }
    }

    if (threat) {
      const dx = this.x - threat.x;
      const dz = this.z - threat.z;
      const d = Math.sqrt(dx * dx + dz * dz) || 1;
      this.moveToward(this.x + (dx / d) * 5, this.z + (dz / d) * 5, world);
    } else {
      this.wander(world);
    }
  }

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
    }
  }

  wander(world) {
    if (!this.wanderTarget || dist(this.x, this.z, this.wanderTarget.x, this.wanderTarget.z) < 1) {
      this.wanderTarget = {
        x: clamp(this.x + randFloat(-8, 8), 1, world.size - 2),
        z: clamp(this.z + randFloat(-8, 8), 1, world.size - 2),
      };
    }
    this.moveToward(this.wanderTarget.x, this.wanderTarget.z, world);
    this.actionCooldown = 3;
  }
}
