// BillboardMaterial.js — Custom ShaderMaterial with per-instance color tinting
// Vertex: reads instanceUvOffset to select sprite cell from atlas
// Fragment: replaces pure red pixels with instanceColor (faction), pure green with instanceHairColor

import * as THREE from 'three';

const agentVertexShader = /* glsl */ `
  attribute vec2 instanceUvOffset;
  attribute vec3 instanceHairColor;

  uniform vec2 cellScale; // (1/cols, 1/rows)

  varying vec2 vUv;
  varying vec3 vFactionColor;
  varying vec3 vHairColor;

  void main() {
    // Map UV from [0,1] to a single cell, offset by instance
    vUv = uv * cellScale + instanceUvOffset;
    vFactionColor = instanceColor;
    vHairColor = instanceHairColor;

    // Apply instance transform (includes billboard rotation + position)
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const agentFragmentShader = /* glsl */ `
  uniform sampler2D atlas;

  varying vec2 vUv;
  varying vec3 vFactionColor;
  varying vec3 vHairColor;

  void main() {
    vec4 texel = texture2D(atlas, vUv);

    // Alpha test — discard transparent pixels
    if (texel.a < 0.5) discard;

    vec3 color = texel.rgb;

    // Detect pure red channel (clothing tint marker)
    // Pure red: r > 0.9, g < 0.1, b < 0.1
    float isClothing = step(0.9, texel.r) * step(texel.g, 0.1) * step(texel.b, 0.1);

    // Detect pure green channel (hair tint marker)
    // Pure green: g > 0.9, r < 0.1, b < 0.1
    float isHair = step(0.9, texel.g) * step(texel.r, 0.1) * step(texel.b, 0.1);

    // Apply tinting
    color = mix(color, vFactionColor, isClothing);
    color = mix(color, vHairColor, isHair);

    gl_FragColor = vec4(color, texel.a);
  }
`;

const animalVertexShader = /* glsl */ `
  attribute vec2 instanceUvOffset;

  uniform vec2 cellScale;

  varying vec2 vUv;
  varying vec3 vTintColor;

  void main() {
    vUv = uv * cellScale + instanceUvOffset;
    vTintColor = instanceColor;

    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const animalFragmentShader = /* glsl */ `
  uniform sampler2D atlas;

  varying vec2 vUv;
  varying vec3 vTintColor;

  void main() {
    vec4 texel = texture2D(atlas, vUv);

    if (texel.a < 0.5) discard;

    // For animals: tint gray pixels with species color
    // Multiply blend: neutral gray (0.7) * tint color gives a natural tinted look
    vec3 color = texel.rgb * vTintColor * 1.6;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, texel.a);
  }
`;

export function createAgentMaterial(atlasTexture, cols, rows) {
  return new THREE.ShaderMaterial({
    uniforms: {
      atlas: { value: atlasTexture },
      cellScale: { value: new THREE.Vector2(1.0 / cols, 1.0 / rows) },
    },
    vertexShader: agentVertexShader,
    fragmentShader: agentFragmentShader,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}

export function createAnimalMaterial(atlasTexture, cols, rows) {
  return new THREE.ShaderMaterial({
    uniforms: {
      atlas: { value: atlasTexture },
      cellScale: { value: new THREE.Vector2(1.0 / cols, 1.0 / rows) },
    },
    vertexShader: animalVertexShader,
    fragmentShader: animalFragmentShader,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}
