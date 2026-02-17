import { NAMES_FIRST, NAMES_LAST } from './constants.js';

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function randFloat(min, max) {
  return Math.random() * (max - min) + min;
}

export function randInt(min, max) {
  return Math.floor(randFloat(min, max + 1));
}

export function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

export function randomName() {
  return `${pick(NAMES_FIRST)} ${pick(NAMES_LAST)}`;
}

export function dist(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  return Math.sqrt(dx * dx + dz * dz);
}

export function distSq(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  return dx * dx + dz * dz;
}

export function colorToVec3(hex) {
  return {
    r: ((hex >> 16) & 255) / 255,
    g: ((hex >> 8) & 255) / 255,
    b: (hex & 255) / 255,
  };
}

export function hexToRgb(hex) {
  return colorToVec3(hex);
}

export function worldToTile(x, z) {
  return { tx: Math.floor(x), tz: Math.floor(z) };
}

export function tileToWorld(tx, tz) {
  return { x: tx + 0.5, z: tz + 0.5 };
}

export function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let _eventId = 0;
export function nextEventId() {
  return ++_eventId;
}
