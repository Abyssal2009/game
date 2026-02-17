import { describe, it, expect } from 'vitest';
import {
  clamp, lerp, dist, distSq,
  colorToVec3, hexToRgb,
  worldToTile, tileToWorld,
  shuffleArray, nextEventId,
} from './helpers.js';

describe('clamp', () => {
  it('clamps value below min', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it('clamps value above max', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
  it('returns value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

describe('lerp', () => {
  it('returns a when t=0', () => {
    expect(lerp(10, 20, 0)).toBe(10);
  });
  it('returns b when t=1', () => {
    expect(lerp(10, 20, 1)).toBe(20);
  });
  it('returns midpoint when t=0.5', () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
});

describe('dist / distSq', () => {
  it('calculates distance between two points', () => {
    expect(dist(0, 0, 3, 4)).toBe(5);
  });
  it('calculates squared distance', () => {
    expect(distSq(0, 0, 3, 4)).toBe(25);
  });
  it('returns 0 for same point', () => {
    expect(dist(5, 5, 5, 5)).toBe(0);
  });
});

describe('colorToVec3 / hexToRgb', () => {
  it('converts white', () => {
    const c = colorToVec3(0xffffff);
    expect(c.r).toBeCloseTo(1);
    expect(c.g).toBeCloseTo(1);
    expect(c.b).toBeCloseTo(1);
  });
  it('converts pure red', () => {
    const c = colorToVec3(0xff0000);
    expect(c.r).toBeCloseTo(1);
    expect(c.g).toBeCloseTo(0);
    expect(c.b).toBeCloseTo(0);
  });
  it('hexToRgb is an alias for colorToVec3', () => {
    const a = colorToVec3(0x2a6a9c);
    const b = hexToRgb(0x2a6a9c);
    expect(a).toEqual(b);
  });
});

describe('worldToTile / tileToWorld', () => {
  it('converts world coords to tile', () => {
    expect(worldToTile(3.7, 5.2)).toEqual({ tx: 3, tz: 5 });
  });
  it('converts tile coords to world center', () => {
    expect(tileToWorld(3, 5)).toEqual({ x: 3.5, z: 5.5 });
  });
  it('handles negative coords', () => {
    expect(worldToTile(-1.5, -0.1)).toEqual({ tx: -2, tz: -1 });
  });
});

describe('shuffleArray', () => {
  it('returns the same array reference', () => {
    const arr = [1, 2, 3];
    expect(shuffleArray(arr)).toBe(arr);
  });
  it('preserves all elements', () => {
    const arr = [1, 2, 3, 4, 5];
    shuffleArray(arr);
    expect(arr.sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('nextEventId', () => {
  it('returns incrementing ids', () => {
    const a = nextEventId();
    const b = nextEventId();
    expect(b).toBe(a + 1);
  });
});
