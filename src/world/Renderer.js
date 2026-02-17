import * as THREE from 'three';
import { WORLD_SIZE, BIOME_COLORS, BIOMES, BUILDING_TYPES } from '../utils/constants.js';
import { colorToVec3, lerp } from '../utils/helpers.js';
import { generateAllAtlases } from '../sprites/SpriteGenerator.js';
import { createAgentMaterial, createAnimalMaterial } from '../sprites/BillboardMaterial.js';
import { getAgentUvOffset, getAnimalUvOffset } from '../sprites/SpriteAnimator.js';

export class Renderer {
  constructor(canvas, world) {
    this.world = world;
    this.canvas = canvas;

    // Three.js setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a2a3a);
    this.scene.fog = new THREE.FogExp2(0x1a2a3a, 0.008);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Isometric-style camera
    const aspect = window.innerWidth / window.innerHeight;
    const frustum = 40;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 500);
    this.camera.position.set(WORLD_SIZE * 0.5 + 40, 50, WORLD_SIZE * 0.5 + 40);
    this.camera.lookAt(WORLD_SIZE * 0.5, 0, WORLD_SIZE * 0.5);

    // Camera controls state
    this.cameraTarget = new THREE.Vector3(WORLD_SIZE * 0.5, 0, WORLD_SIZE * 0.5);
    this.cameraDistance = 60;
    this.cameraAngle = Math.PI * 0.25;
    this.cameraPitch = Math.PI * 0.3;
    this.cameraKeys = { w: false, a: false, s: false, d: false };
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    // Lighting
    this.ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    this.sunLight.position.set(50, 80, 50);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -80;
    this.sunLight.shadow.camera.right = 80;
    this.sunLight.shadow.camera.top = 80;
    this.sunLight.shadow.camera.bottom = -80;
    this.scene.add(this.sunLight);

    // Terrain mesh
    this.terrainGeometry = null;
    this.terrainMesh = null;
    this.terrainColors = null;

    // Generate sprite atlases
    const atlases = generateAllAtlases();
    this.agentAtlas = atlases.agentAtlas;
    this.animalAtlas = atlases.animalAtlas;
    this.spriteTime = 0;

    // Agent meshes (instanced billboarded quads)
    this.agentMeshCount = 250;
    const agentGeo = new THREE.PlaneGeometry(0.8, 1.2);
    const agentMat = createAgentMaterial(
      this.agentAtlas.texture, this.agentAtlas.cols, this.agentAtlas.rows
    );
    this.agentInstancedMesh = new THREE.InstancedMesh(agentGeo, agentMat, this.agentMeshCount);
    this.agentInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Instance color (faction clothing)
    this.agentColors = new Float32Array(this.agentMeshCount * 3);
    this.agentInstancedMesh.instanceColor = new THREE.InstancedBufferAttribute(this.agentColors, 3);
    this.agentInstancedMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    // Instance UV offset
    this.agentUvOffsets = new Float32Array(this.agentMeshCount * 2);
    agentGeo.setAttribute('instanceUvOffset',
      new THREE.InstancedBufferAttribute(this.agentUvOffsets, 2).setUsage(THREE.DynamicDrawUsage));
    // Instance hair color
    this.agentHairColors = new Float32Array(this.agentMeshCount * 3);
    agentGeo.setAttribute('instanceHairColor',
      new THREE.InstancedBufferAttribute(this.agentHairColors, 3).setUsage(THREE.DynamicDrawUsage));
    this.scene.add(this.agentInstancedMesh);

    // Animal meshes (instanced billboarded quads)
    this.animalMeshCount = 100;
    const animalGeo = new THREE.PlaneGeometry(0.8, 0.8);
    const animalMat = createAnimalMaterial(
      this.animalAtlas.texture, this.animalAtlas.cols, this.animalAtlas.rows
    );
    this.animalInstancedMesh = new THREE.InstancedMesh(animalGeo, animalMat, this.animalMeshCount);
    this.animalInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Instance color (species tint)
    this.animalColors = new Float32Array(this.animalMeshCount * 3);
    this.animalInstancedMesh.instanceColor = new THREE.InstancedBufferAttribute(this.animalColors, 3);
    this.animalInstancedMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    // Instance UV offset
    this.animalUvOffsets = new Float32Array(this.animalMeshCount * 2);
    animalGeo.setAttribute('instanceUvOffset',
      new THREE.InstancedBufferAttribute(this.animalUvOffsets, 2).setUsage(THREE.DynamicDrawUsage));
    this.scene.add(this.animalInstancedMesh);

    // Building meshes - use simple boxes, stored individually for flexibility
    this.buildingMeshes = [];
    this.buildingGroup = new THREE.Group();
    this.scene.add(this.buildingGroup);

    // Effect meshes
    this.effectGroup = new THREE.Group();
    this.scene.add(this.effectGroup);

    // Fire particles
    this.fireGroup = new THREE.Group();
    this.scene.add(this.fireGroup);

    // Cursor indicator
    const cursorGeo = new THREE.RingGeometry(0.4, 0.6, 16);
    cursorGeo.rotateX(-Math.PI / 2);
    this.cursorMesh = new THREE.Mesh(cursorGeo, new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.6 }));
    this.cursorMesh.visible = false;
    this.scene.add(this.cursorMesh);

    // Brush indicator
    const brushGeo = new THREE.RingGeometry(0.9, 1.1, 32);
    brushGeo.rotateX(-Math.PI / 2);
    this.brushMesh = new THREE.Mesh(brushGeo, new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.3 }));
    this.brushMesh.visible = false;
    this.scene.add(this.brushMesh);

    // Raycaster for picking
    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2();

    // Overlay groups
    this.overlayTradeRoutes = new THREE.Group();
    this.overlayTradeRoutes.visible = false;
    this.scene.add(this.overlayTradeRoutes);

    this.overlayFactionBorders = new THREE.Group();
    this.overlayFactionBorders.visible = false;
    this.scene.add(this.overlayFactionBorders);

    // Thought bubble overlay
    this.thoughtBubbleContainer = document.createElement('div');
    this.thoughtBubbleContainer.id = 'thought-bubbles';
    this.canvas.parentElement.appendChild(this.thoughtBubbleContainer);
    this.thoughtBubblePool = [];
    for (let i = 0; i < 30; i++) {
      const el = document.createElement('div');
      el.className = 'thought-bubble';
      el.style.display = 'none';
      this.thoughtBubbleContainer.appendChild(el);
      this.thoughtBubblePool.push(el);
    }

    this.setupResizeHandler();
  }

  buildTerrain() {
    if (this.terrainMesh) {
      this.scene.remove(this.terrainMesh);
      this.terrainGeometry.dispose();
    }

    const size = this.world.size;
    this.terrainGeometry = new THREE.PlaneGeometry(size, size, size - 1, size - 1);
    this.terrainGeometry.rotateX(-Math.PI / 2);

    const positions = this.terrainGeometry.attributes.position.array;
    const colors = new Float32Array(positions.length);

    for (let z = 0; z < size; z++) {
      for (let x = 0; x < size; x++) {
        const vi = (z * size + x) * 3;
        const tile = this.world.tiles[z * size + x];

        positions[vi] = x;
        positions[vi + 1] = tile.elevation * 0.5;
        positions[vi + 2] = z;

        let color = BIOME_COLORS[tile.biome] || 0x444444;
        if (tile.fire) color = 0xff4400;
        if (tile.cursed) color = 0x440066;
        if (tile.blessed) {
          const c = colorToVec3(color);
          colors[vi] = Math.min(1, c.r + 0.15);
          colors[vi + 1] = Math.min(1, c.g + 0.2);
          colors[vi + 2] = Math.min(1, c.b + 0.1);
          continue;
        }

        const c = colorToVec3(color);
        colors[vi] = c.r;
        colors[vi + 1] = c.g;
        colors[vi + 2] = c.b;
      }
    }

    this.terrainGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.terrainGeometry.attributes.position.needsUpdate = true;
    this.terrainGeometry.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.terrainMesh = new THREE.Mesh(this.terrainGeometry, mat);
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);
    this.terrainColors = colors;
  }

  updateTerrainTile(x, z) {
    if (!this.terrainGeometry) return;
    const size = this.world.size;
    if (x < 0 || x >= size || z < 0 || z >= size) return;

    const vi = (z * size + x) * 3;
    const tile = this.world.tiles[z * size + x];
    const positions = this.terrainGeometry.attributes.position.array;
    const colors = this.terrainGeometry.attributes.color.array;

    positions[vi + 1] = tile.elevation * 0.5;

    let color = BIOME_COLORS[tile.biome] || 0x444444;
    if (tile.fire) color = 0xff4400;
    if (tile.cursed) color = 0x440066;
    const c = colorToVec3(color);
    if (tile.blessed) {
      colors[vi] = Math.min(1, c.r + 0.15);
      colors[vi + 1] = Math.min(1, c.g + 0.2);
      colors[vi + 2] = Math.min(1, c.b + 0.1);
    } else {
      colors[vi] = c.r;
      colors[vi + 1] = c.g;
      colors[vi + 2] = c.b;
    }

    this.terrainGeometry.attributes.position.needsUpdate = true;
    this.terrainGeometry.attributes.color.needsUpdate = true;
    this.terrainGeometry.computeVertexNormals();
  }

  updateTerrainRegion(cx, cz, radius) {
    if (!this.terrainGeometry) return;
    const size = this.world.size;
    const positions = this.terrainGeometry.attributes.position.array;
    const colors = this.terrainGeometry.attributes.color.array;

    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const x = cx + dx;
        const z = cz + dz;
        if (x < 0 || x >= size || z < 0 || z >= size) continue;

        const vi = (z * size + x) * 3;
        const tile = this.world.tiles[z * size + x];

        positions[vi + 1] = tile.elevation * 0.5;

        let color = BIOME_COLORS[tile.biome] || 0x444444;
        if (tile.fire) color = 0xff4400;
        if (tile.cursed) color = 0x440066;
        const c = colorToVec3(color);
        if (tile.blessed) {
          colors[vi] = Math.min(1, c.r + 0.15);
          colors[vi + 1] = Math.min(1, c.g + 0.2);
          colors[vi + 2] = Math.min(1, c.b + 0.1);
        } else {
          colors[vi] = c.r;
          colors[vi + 1] = c.g;
          colors[vi + 2] = c.b;
        }
      }
    }

    this.terrainGeometry.attributes.position.needsUpdate = true;
    this.terrainGeometry.attributes.color.needsUpdate = true;
    this.terrainGeometry.computeVertexNormals();
  }

  updateAgents() {
    const dummy = new THREE.Object3D();
    const agents = this.world.agents;
    let count = 0;

    // Billboard quaternion: rotate quads to face camera
    const billboardQuat = new THREE.Quaternion();
    billboardQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraAngle + Math.PI * 0.5);

    this.spriteTime += 0.016; // ~60fps delta

    for (let i = 0; i < agents.length && count < this.agentMeshCount; i++) {
      const a = agents[i];
      if (!a.alive) continue;
      const tile = this.world.getTile(Math.floor(a.x), Math.floor(a.z));
      const elev = tile ? tile.elevation * 0.5 : 0;

      dummy.position.set(a.x, elev + 0.6, a.z);
      dummy.quaternion.copy(billboardQuat);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      this.agentInstancedMesh.setMatrixAt(count, dummy.matrix);

      // Faction color (clothing tint)
      const fc = a.factionColor || { r: 0.8, g: 0.6, b: 0.3 };
      this.agentColors[count * 3] = fc.r;
      this.agentColors[count * 3 + 1] = fc.g;
      this.agentColors[count * 3 + 2] = fc.b;

      // UV offset from animator
      const uv = getAgentUvOffset(a, this.spriteTime, this.cameraAngle);
      this.agentUvOffsets[count * 2] = uv.u;
      this.agentUvOffsets[count * 2 + 1] = uv.v;

      // Hair color
      const hc = a.hairColor || { r: 0.25, g: 0.15, b: 0.08 };
      this.agentHairColors[count * 3] = hc.r;
      this.agentHairColors[count * 3 + 1] = hc.g;
      this.agentHairColors[count * 3 + 2] = hc.b;

      count++;
    }

    // Hide unused instances
    for (let i = count; i < this.agentMeshCount; i++) {
      dummy.position.set(0, -100, 0);
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      this.agentInstancedMesh.setMatrixAt(i, dummy.matrix);
    }

    this.agentInstancedMesh.count = count;
    this.agentInstancedMesh.instanceMatrix.needsUpdate = true;
    this.agentInstancedMesh.instanceColor.needsUpdate = true;
    this.agentInstancedMesh.geometry.attributes.instanceUvOffset.needsUpdate = true;
    this.agentInstancedMesh.geometry.attributes.instanceHairColor.needsUpdate = true;
  }

  updateAnimals() {
    const dummy = new THREE.Object3D();
    const animals = this.world.animals;
    let count = 0;

    // Billboard quaternion
    const billboardQuat = new THREE.Quaternion();
    billboardQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraAngle + Math.PI * 0.5);

    for (let i = 0; i < animals.length && count < this.animalMeshCount; i++) {
      const a = animals[i];
      if (!a.alive) continue;
      const tile = this.world.getTile(Math.floor(a.x), Math.floor(a.z));
      const elev = tile ? tile.elevation * 0.5 : 0;

      dummy.position.set(a.x, elev + 0.4, a.z);
      dummy.quaternion.copy(billboardQuat);
      const s = a.predator ? 1.2 : 0.7;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      this.animalInstancedMesh.setMatrixAt(count, dummy.matrix);

      const ac = a.color || { r: 0.6, g: 0.4, b: 0.2 };
      this.animalColors[count * 3] = ac.r;
      this.animalColors[count * 3 + 1] = ac.g;
      this.animalColors[count * 3 + 2] = ac.b;

      // UV offset from animator
      const uv = getAnimalUvOffset(a, this.spriteTime, this.cameraAngle);
      this.animalUvOffsets[count * 2] = uv.u;
      this.animalUvOffsets[count * 2 + 1] = uv.v;

      count++;
    }

    for (let i = count; i < this.animalMeshCount; i++) {
      dummy.position.set(0, -100, 0);
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      this.animalInstancedMesh.setMatrixAt(i, dummy.matrix);
    }

    this.animalInstancedMesh.count = count;
    this.animalInstancedMesh.instanceMatrix.needsUpdate = true;
    this.animalInstancedMesh.instanceColor.needsUpdate = true;
    this.animalInstancedMesh.geometry.attributes.instanceUvOffset.needsUpdate = true;
  }

  updateBuildings() {
    // Clear old
    while (this.buildingGroup.children.length > 0) {
      const m = this.buildingGroup.children[0];
      this.buildingGroup.remove(m);
      m.geometry.dispose();
    }

    for (const b of this.world.buildings) {
      const tile = this.world.getTile(b.x, b.z);
      const elev = tile ? tile.elevation * 0.5 : 0;
      let geo, color;

      switch (b.type) {
        case BUILDING_TYPES.HOUSE:
          geo = new THREE.BoxGeometry(0.7, 0.6, 0.7);
          color = 0x8B6914;
          break;
        case BUILDING_TYPES.MARKET:
          geo = new THREE.BoxGeometry(1.0, 0.5, 1.0);
          color = 0xDAA520;
          break;
        case BUILDING_TYPES.MINE:
          geo = new THREE.ConeGeometry(0.5, 0.7, 4);
          color = 0x696969;
          break;
        case BUILDING_TYPES.BARRACKS:
          geo = new THREE.BoxGeometry(1.0, 0.7, 1.0);
          color = 0x8B0000;
          break;
        case BUILDING_TYPES.WALL:
          geo = new THREE.BoxGeometry(1.0, 0.8, 0.3);
          color = 0x808080;
          break;
        case BUILDING_TYPES.TOWER:
          geo = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 6);
          color = 0x999999;
          break;
        case BUILDING_TYPES.FARM:
          geo = new THREE.BoxGeometry(1.0, 0.15, 1.0);
          color = 0x9ACD32;
          break;
        case BUILDING_TYPES.WORKSHOP:
          geo = new THREE.BoxGeometry(0.8, 0.6, 0.8);
          color = 0xA0522D;
          break;
        default:
          geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
          color = 0xffffff;
      }

      const mat = new THREE.MeshLambertMaterial({ color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(b.x + 0.5, elev + geo.parameters.height * 0.5 || 0.3, b.z + 0.5);
      mesh.castShadow = true;
      mesh.userData.building = b;
      this.buildingGroup.add(mesh);
    }
  }

  updateDayNight() {
    const tod = this.world.timeOfDay;
    // Sun position orbits
    const sunAngle = tod * Math.PI * 2;
    this.sunLight.position.set(
      Math.cos(sunAngle) * 60 + WORLD_SIZE * 0.5,
      Math.sin(sunAngle) * 50 + 20,
      WORLD_SIZE * 0.5
    );

    if (this.world.isNight) {
      this.sunLight.intensity = 0.3;
      this.ambientLight.intensity = 0.5;
      this.ambientLight.color.setHex(0x4466aa);
      this.scene.background.setHex(0x1a2a4a);
      this.scene.fog.color.setHex(0x1a2a4a);
    } else {
      const dayProgress = Math.sin(tod * Math.PI);
      this.sunLight.intensity = 0.4 + dayProgress * 0.8;
      this.ambientLight.intensity = 0.3 + dayProgress * 0.3;
      this.ambientLight.color.setHex(0x404060);
      this.scene.background.setHex(0x87CEEB);
      this.scene.fog.color.setHex(0x87CEEB);
    }
  }

  updateFireEffects() {
    // Simple fire indicators
    while (this.fireGroup.children.length > this.world.fires.length) {
      const m = this.fireGroup.children[this.fireGroup.children.length - 1];
      this.fireGroup.remove(m);
      m.geometry.dispose();
    }

    for (let i = 0; i < this.world.fires.length; i++) {
      const f = this.world.fires[i];
      let mesh;
      if (i < this.fireGroup.children.length) {
        mesh = this.fireGroup.children[i];
      } else {
        const geo = new THREE.ConeGeometry(0.3, 0.8, 5);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff4400, transparent: true, opacity: 0.7 });
        mesh = new THREE.Mesh(geo, mat);
        this.fireGroup.add(mesh);
      }
      const tile = this.world.getTile(f.x, f.z);
      const elev = tile ? tile.elevation * 0.5 : 0;
      mesh.position.set(f.x + 0.5, elev + 0.5 + Math.sin(Date.now() * 0.005 + i) * 0.2, f.z + 0.5);
      mesh.material.opacity = 0.4 + Math.sin(Date.now() * 0.01 + i) * 0.3;
    }
  }

  updateCursor(worldPos, brushSize) {
    if (!worldPos) {
      this.cursorMesh.visible = false;
      this.brushMesh.visible = false;
      return;
    }
    const tile = this.world.getTile(Math.floor(worldPos.x), Math.floor(worldPos.z));
    const elev = tile ? tile.elevation * 0.5 : 0;

    this.cursorMesh.position.set(Math.floor(worldPos.x) + 0.5, elev + 0.05, Math.floor(worldPos.z) + 0.5);
    this.cursorMesh.visible = true;

    if (brushSize > 1) {
      this.brushMesh.scale.set(brushSize, 1, brushSize);
      this.brushMesh.position.copy(this.cursorMesh.position);
      this.brushMesh.visible = true;
    } else {
      this.brushMesh.visible = false;
    }
  }

  raycast(screenX, screenY) {
    this.mouseNDC.x = (screenX / window.innerWidth) * 2 - 1;
    this.mouseNDC.y = -(screenY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);

    if (this.terrainMesh) {
      const hits = this.raycaster.intersectObject(this.terrainMesh);
      if (hits.length > 0) return hits[0].point;
    }
    return null;
  }

  raycastAgents(screenX, screenY) {
    this.mouseNDC.x = (screenX / window.innerWidth) * 2 - 1;
    this.mouseNDC.y = -(screenY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);

    const hits = this.raycaster.intersectObject(this.agentInstancedMesh);
    if (hits.length > 0) {
      const idx = hits[0].instanceId;
      let count = 0;
      for (const a of this.world.agents) {
        if (!a.alive) continue;
        if (count === idx) return a;
        count++;
      }
    }
    return null;
  }

  updateCamera(dt) {
    const speed = 20 * dt;
    const forward = new THREE.Vector3(-Math.sin(this.cameraAngle), 0, -Math.cos(this.cameraAngle));
    const right = new THREE.Vector3(Math.cos(this.cameraAngle), 0, -Math.sin(this.cameraAngle));

    if (this.cameraKeys.w) this.cameraTarget.addScaledVector(forward, speed);
    if (this.cameraKeys.s) this.cameraTarget.addScaledVector(forward, -speed);
    if (this.cameraKeys.a) this.cameraTarget.addScaledVector(right, -speed);
    if (this.cameraKeys.d) this.cameraTarget.addScaledVector(right, speed);

    // Clamp camera target to world
    this.cameraTarget.x = Math.max(0, Math.min(WORLD_SIZE, this.cameraTarget.x));
    this.cameraTarget.z = Math.max(0, Math.min(WORLD_SIZE, this.cameraTarget.z));

    const camX = this.cameraTarget.x + Math.sin(this.cameraAngle) * Math.cos(this.cameraPitch) * this.cameraDistance;
    const camY = Math.sin(this.cameraPitch) * this.cameraDistance;
    const camZ = this.cameraTarget.z + Math.cos(this.cameraAngle) * Math.cos(this.cameraPitch) * this.cameraDistance;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.cameraTarget);
  }

  updateThoughtBubbles() {
    try {
      // Skip if too zoomed out
      if (this.cameraDistance > 80) {
        for (const el of this.thoughtBubblePool) el.style.display = 'none';
        return;
      }

      // Ensure camera matrices are current for projection
      this.camera.updateMatrixWorld();

      const agents = this.world.agents;
      const vec = new THREE.Vector3();
      const widthHalf = window.innerWidth / 2;
      const heightHalf = window.innerHeight / 2;
      let poolIdx = 0;

      for (let i = 0; i < agents.length && poolIdx < this.thoughtBubblePool.length; i++) {
        const a = agents[i];
        if (!a.alive || !a.currentThought) continue;

        // When zoomed out (>50), only show high priority thoughts (combat/fleeing)
        if (this.cameraDistance > 50 && a.thoughtPriority < 2) continue;

        const tile = this.world.getTile(Math.floor(a.x), Math.floor(a.z));
        const elev = tile ? tile.elevation * 0.5 : 0;

        vec.set(a.x, elev + 1.5, a.z);
        vec.project(this.camera);

        // Check if in front of camera
        if (vec.z > 1) continue;

        const screenX = (vec.x * widthHalf) + widthHalf;
        const screenY = -(vec.y * heightHalf) + heightHalf;

        // Check if on screen
        if (screenX < -50 || screenX > window.innerWidth + 50 ||
            screenY < -50 || screenY > window.innerHeight + 50) continue;

        const el = this.thoughtBubblePool[poolIdx++];
        el.style.display = 'block';
        el.style.left = screenX + 'px';
        el.style.top = screenY + 'px';
        el.textContent = a.currentThought;
      }

      // Hide unused pool elements
      for (let i = poolIdx; i < this.thoughtBubblePool.length; i++) {
        this.thoughtBubblePool[i].style.display = 'none';
      }
    } catch (e) {
      console.error('Thought bubble error:', e);
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  setupResizeHandler() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }
}
