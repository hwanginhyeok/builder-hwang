// One three.js scene: 1,331 small blocks that scroll drives through three
// states: a scattered cloud (problem), a perfect cube lattice (system), and a
// 3x3 grid of smaller perfect lattices (repeat). Loaded only through a dynamic
// import() on eligible screens (see HeroScene/BaseLayout).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const COUNT = 1331; // 11^3
const ACCENT_RATIO = 0.04;
const BLOCK = 0.165;
const LATTICE_DIM = 11;
const LATTICE_GAP = 0.3;
const GRID_SCALE = 0.46;
const GROUP_X = 3.6;
const MAX_DELAY = 0.35;

export interface BlockScene {
  setProgress(progress: number): void;
  setPointer(nx: number, ny: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  renderStatic(progress: number): void;
  dispose(): void;
}

export interface BlockSceneOptions {
  reduced?: boolean;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Layouts {
  scattered: Float32Array;
  lattice: Float32Array;
  grid: Float32Array;
  scatterRot: Float32Array;
  scatterScale: Float32Array;
  delays: Float32Array;
  accent: Uint8Array;
}

function buildLayouts(): Layouts {
  const scattered = new Float32Array(COUNT * 3);
  const lattice = new Float32Array(COUNT * 3);
  const grid = new Float32Array(COUNT * 3);
  const scatterRot = new Float32Array(COUNT * 3);
  const scatterScale = new Float32Array(COUNT);
  const delays = new Float32Array(COUNT);
  const accent = new Uint8Array(COUNT);
  const rng = mulberry32(0x780);

  const half = (LATTICE_DIM - 1) / 2;
  const miniGap = LATTICE_GAP * GRID_SCALE;

  for (let i = 0; i < COUNT; i += 1) {
    const s = i * 3;

    // Scattered cloud: biased to the right half of the local frame and deeper
    // in z, so it sits in the right side of the stage and away from the text.
    scattered[s] = 0.7 + rng() * 2.4;
    scattered[s + 1] = (rng() * 2 - 1) * 2.1;
    scattered[s + 2] = -3.2 + rng() * 3.3;
    scatterRot[s] = (rng() * 2 - 1) * Math.PI;
    scatterRot[s + 1] = (rng() * 2 - 1) * Math.PI;
    scatterRot[s + 2] = (rng() * 2 - 1) * Math.PI;
    scatterScale[i] = 0.75 + rng() * 0.5;
    delays[i] = rng() * MAX_DELAY;
    accent[i] = rng() < ACCENT_RATIO ? 1 : 0;

    // Perfect cube lattice: equal gaps, axis-aligned.
    const ix = i % LATTICE_DIM;
    const iy = Math.floor(i / LATTICE_DIM) % LATTICE_DIM;
    const iz = Math.floor(i / (LATTICE_DIM * LATTICE_DIM)) % LATTICE_DIM;
    lattice[s] = (ix - half) * LATTICE_GAP;
    lattice[s + 1] = (iy - half) * LATTICE_GAP;
    lattice[s + 2] = (iz - half) * LATTICE_GAP;

    // 3x3 grid of smaller perfect lattices, axis-aligned.
    const cluster = i % 9;
    const li = Math.floor(i / 9);
    const mx = li % 5;
    const my = Math.floor(li / 5) % 6;
    const mz = Math.floor(li / 30);
    const col = cluster % 3;
    const row = Math.floor(cluster / 3);
    grid[s] = (col - 1) * 1.85 + (mx - 2) * miniGap;
    grid[s + 1] = (1 - row) * 1.7 + (my - 2.5) * miniGap;
    grid[s + 2] = (mz - 2) * miniGap;
  }

  return {
    scattered,
    lattice,
    grid,
    scatterRot,
    scatterScale,
    delays,
    accent,
  };
}

type StateIndex = 0 | 1 | 2;

// Scroll timeline with holds: 0-0.2 state 1, 0.2-0.4 move, 0.4-0.6 state 2,
// 0.6-0.8 move, 0.8-1 state 3.
function timeline(p: number): { a: StateIndex; b: StateIndex; t: number } {
  if (p <= 0.2) return { a: 0, b: 0, t: 0 };
  if (p < 0.4) return { a: 0, b: 1, t: (p - 0.2) / 0.2 };
  if (p <= 0.6) return { a: 1, b: 1, t: 0 };
  if (p < 0.8) return { a: 1, b: 2, t: (p - 0.6) / 0.2 };
  return { a: 2, b: 2, t: 0 };
}

export function createBlockScene(
  canvas: HTMLCanvasElement,
  options: BlockSceneOptions = {},
): BlockScene {
  const reduced = options.reduced === true;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050506, 8, 18);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 10.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xbcd0ff, 0x050506, 0.35));

  const key = new THREE.DirectionalLight(0xe8f0ff, 2.4);
  key.position.set(4, 8, 7);
  scene.add(key);

  const rim = new THREE.PointLight(0xff8a4c, 140, 32, 2);
  rim.position.set(7, 2, -6);
  scene.add(rim);

  const geometry = new RoundedBoxGeometry(BLOCK, BLOCK, BLOCK, 2, 0.045);
  const baseMaterial = new THREE.MeshStandardMaterial({
    color: 0x34373f,
    metalness: 0.6,
    roughness: 0.35,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xff8a4c,
    emissive: 0xff4d12,
    emissiveIntensity: 0.9,
    metalness: 0.35,
    roughness: 0.4,
  });

  const layouts = buildLayouts();

  const baseSlot = new Int32Array(COUNT).fill(-1);
  const accentSlot = new Int32Array(COUNT).fill(-1);
  let baseCount = 0;
  let accentCount = 0;
  for (let i = 0; i < COUNT; i += 1) {
    if (layouts.accent[i]) accentSlot[i] = accentCount;
    else baseSlot[i] = baseCount;
    if (layouts.accent[i]) accentCount += 1;
    else baseCount += 1;
  }

  const baseMesh = new THREE.InstancedMesh(geometry, baseMaterial, baseCount);
  baseMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  baseMesh.frustumCulled = false;

  const accentMesh = new THREE.InstancedMesh(
    geometry,
    accentMaterial,
    accentCount,
  );
  accentMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  accentMesh.frustumCulled = false;

  const group = new THREE.Group();
  group.position.set(GROUP_X, 0, 0);
  group.add(baseMesh, accentMesh);
  scene.add(group);

  const dummy = new THREE.Object3D();
  let targetProgress = 0;
  let currentProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let camX = 0;
  let camY = 0;
  let running = false;
  let frame = 0;
  let elapsed = 0;
  let last = 0;

  const smooth = (t: number) => t * t * (3 - 2 * t);

  const fromOf = (state: StateIndex): Float32Array =>
    state === 0 ? layouts.scattered : state === 1 ? layouts.lattice : layouts.grid;
  const scaleOf = (state: StateIndex, i: number): number =>
    state === 0 ? layouts.scatterScale[i] : state === 1 ? 1 : GRID_SCALE;

  function writeMatrices(progress: number, time: number) {
    const { a, b, t } = timeline(progress);
    const from = fromOf(a);
    const to = fromOf(b);
    const eased = smooth(t);
    const denom = 1 - MAX_DELAY;

    for (let i = 0; i < COUNT; i += 1) {
      const s = i * 3;
      const local = smooth(
        Math.min(1, Math.max(0, (eased - layouts.delays[i]) / denom)),
      );

      dummy.position.set(
        from[s] + (to[s] - from[s]) * local,
        from[s + 1] + (to[s + 1] - from[s + 1]) * local,
        from[s + 2] + (to[s + 2] - from[s + 2]) * local,
      );

      // Random tumble in the scattered state; axis-aligned (0) otherwise.
      const tumbleX =
        a === 0
          ? layouts.scatterRot[s] + time * (0.16 + 0.1 * Math.sin(i))
          : 0;
      const tumbleY =
        a === 0
          ? layouts.scatterRot[s + 1] +
            time * (0.12 + 0.08 * Math.cos(i * 1.3))
          : 0;
      const tumbleZ =
        a === 0 ? layouts.scatterRot[s + 2] + time * 0.1 * Math.sin(i * 0.7) : 0;
      dummy.rotation.set(tumbleX * (1 - local), tumbleY * (1 - local), tumbleZ * (1 - local));

      const scale =
        scaleOf(a, i) + (scaleOf(b, i) - scaleOf(a, i)) * local;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();

      const bs = baseSlot[i];
      const as = accentSlot[i];
      if (bs >= 0) baseMesh.setMatrixAt(bs, dummy.matrix);
      if (as >= 0) accentMesh.setMatrixAt(as, dummy.matrix);
    }

    baseMesh.instanceMatrix.needsUpdate = true;
    accentMesh.instanceMatrix.needsUpdate = true;
  }

  function renderFrame(now: number) {
    frame = 0;
    if (!running) return;
    if (document.hidden) return;

    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    elapsed += dt;

    currentProgress += (targetProgress - currentProgress) * 0.2;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }

    camX += (pointerX * 0.55 - camX) * 0.05;
    camY += (-pointerY * 0.4 - camY) * 0.05;
    camera.position.x = camX;
    camera.position.y = camY;
    camera.lookAt(0, 0, 0);

    group.rotation.y = elapsed * 0.03;

    writeMatrices(currentProgress, elapsed);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(renderFrame);
  }

  function onVisibility() {
    if (!document.hidden && running && !frame) {
      last = 0;
      frame = requestAnimationFrame(renderFrame);
    }
  }
  document.addEventListener('visibilitychange', onVisibility);

  function onContextLost(event: Event) {
    event.preventDefault();
    running = false;
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  canvas.addEventListener('webglcontextlost', onContextLost, false);

  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const fit = Math.min(1, Math.max(0.78, aspect / 1.6));
    group.scale.setScalar(fit);
    // Pull the object inward on narrower viewports so it never clips.
    group.position.x = GROUP_X * Math.min(1, Math.max(0.78, aspect / 1.6));
  }

  resize();

  return {
    setProgress(progress: number) {
      targetProgress = Math.min(1, Math.max(0, progress));
    },
    setPointer(nx: number, ny: number) {
      pointerX = Math.min(1, Math.max(-1, nx));
      pointerY = Math.min(1, Math.max(-1, ny));
    },
    resize,
    start() {
      if (reduced) return;
      if (running) return;
      running = true;
      last = 0;
      if (!frame) frame = requestAnimationFrame(renderFrame);
    },
    stop() {
      running = false;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    renderStatic(progress: number) {
      targetProgress = progress;
      currentProgress = progress;
      camera.position.set(0, 0, 10.6);
      camera.lookAt(0, 0, 0);
      group.rotation.y = 0;
      writeMatrices(progress, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      running = false;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      geometry.dispose();
      baseMaterial.dispose();
      accentMaterial.dispose();
      baseMesh.dispose();
      accentMesh.dispose();
      envTarget.dispose();
      renderer.dispose();
    },
  };
}
