// SpriteGenerator.js — Atlas creation orchestrator
// Creates agent + animal atlases at load time, returns THREE.CanvasTexture objects

import * as THREE from 'three';
import { generateAgentAtlas } from './AgentSpriteSheet.js';
import { generateAnimalAtlas } from './AnimalSpriteSheet.js';

export function generateAllAtlases() {
  const agent = generateAgentAtlas();
  const animal = generateAnimalAtlas();

  const agentTexture = new THREE.CanvasTexture(agent.canvas);
  agentTexture.magFilter = THREE.NearestFilter;
  agentTexture.minFilter = THREE.NearestMipmapLinearFilter;
  agentTexture.generateMipmaps = true;
  agentTexture.colorSpace = THREE.SRGBColorSpace;

  const animalTexture = new THREE.CanvasTexture(animal.canvas);
  animalTexture.magFilter = THREE.NearestFilter;
  animalTexture.minFilter = THREE.NearestMipmapLinearFilter;
  animalTexture.generateMipmaps = true;
  animalTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    agentAtlas: {
      texture: agentTexture,
      cols: agent.cols,
      rows: agent.rows,
      cellSize: agent.cellSize,
    },
    animalAtlas: {
      texture: animalTexture,
      cols: animal.cols,
      rows: animal.rows,
      cellSize: animal.cellSize,
    },
  };
}
