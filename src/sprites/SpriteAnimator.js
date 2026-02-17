// SpriteAnimator.js — Animation frame selection (pure computation, no Three.js)
// Returns UV offsets for atlas sampling based on entity state, facing, and time

import { ANIMAL_ROW_ORDER } from './AnimalSpriteSheet.js';

// Agent atlas layout: 24 cols x 4 rows
// Cols 0-3: Idle right, 4-7: Idle left, 8-11: Walk right, 12-15: Walk left
// Cols 16-19: Panic right, 20-23: Panic left
// Rows 0-3: Body types (standard, slim, stout, tall)

const AGENT_COLS = 24;
const AGENT_ROWS = 4;

// Animal atlas layout: 12 cols x 6 rows
// Cols 0-3: Idle, 4-7: Walk, 8-11: Alert/attack
// Rows: deer, rabbit, fish, wolf, bear, dragon

const ANIMAL_COLS = 12;
const ANIMAL_ROWS = 6;

// Frame rates (frames per second)
const IDLE_FPS = 2;
const WALK_FPS = 4;
const PANIC_FPS = 6;

function getAnimFrame(time, fps, numFrames) {
  return Math.floor(time * fps) % numFrames;
}

// Determine animation state category from agent state
function getAgentAnimState(agent) {
  const state = agent.state;
  if (state === 'fleeing' || agent.emotion === 'threatened' || agent.emotion === 'fearful') {
    return 'panic';
  }
  if (state === 'moving' || state === 'gathering' || state === 'exploring' || state === 'fighting') {
    return 'walk';
  }
  return 'idle';
}

/**
 * Get UV offset for an agent sprite in the atlas.
 * @param {Object} agent - Agent with state, facingX, bodyType
 * @param {number} time - Global time in seconds
 * @param {number} cameraAngle - Camera rotation angle in radians
 * @returns {{u: number, v: number}} UV offset for atlas sampling
 */
export function getAgentUvOffset(agent, time, cameraAngle) {
  const animState = getAgentAnimState(agent);

  // Determine facing relative to camera
  const cameraRight = Math.sin(cameraAngle);
  const facingRight = (agent.facingX * cameraRight) > 0;

  // Select column range based on anim state + facing
  let startCol;
  let fps;
  if (animState === 'idle') {
    startCol = facingRight ? 0 : 4;
    fps = IDLE_FPS;
  } else if (animState === 'walk') {
    startCol = facingRight ? 8 : 12;
    fps = WALK_FPS;
  } else {
    // panic
    startCol = facingRight ? 16 : 20;
    fps = PANIC_FPS;
  }

  const frame = getAnimFrame(time, fps, 4);
  const col = startCol + frame;
  const row = (agent.bodyType || 0) % AGENT_ROWS;

  return {
    u: col / AGENT_COLS,
    v: row / AGENT_ROWS,
  };
}

/**
 * Get UV offset for an animal sprite in the atlas.
 * @param {Object} animal - Animal with type, alive, target, predator
 * @param {number} time - Global time in seconds
 * @param {number} cameraAngle - Camera rotation angle
 * @returns {{u: number, v: number}} UV offset for atlas sampling
 */
export function getAnimalUvOffset(animal, time, cameraAngle) {
  // Determine row from animal type
  const row = ANIMAL_ROW_ORDER.indexOf(animal.type);
  const safeRow = row >= 0 ? row : 0;

  // Determine animation state
  let startCol;
  let fps;

  if (animal.target || (animal.actionCooldown > 10 && animal.predator)) {
    // Alert/attacking
    startCol = 8;
    fps = PANIC_FPS;
  } else if (animal.wanderTarget || animal.actionCooldown === 0) {
    // Walking/wandering
    startCol = 4;
    fps = WALK_FPS;
  } else {
    // Idle
    startCol = 0;
    fps = IDLE_FPS;
  }

  const frame = getAnimFrame(time, fps, 4);
  const col = startCol + frame;

  return {
    u: col / ANIMAL_COLS,
    v: safeRow / ANIMAL_ROWS,
  };
}
