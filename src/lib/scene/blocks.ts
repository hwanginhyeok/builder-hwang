// One three.js scene: ~600 instanced blocks that scroll drives from a scattered
// cloud, to a single cube lattice, to a 3x3 grid of smaller copies.
// Loaded only through a dynamic import() on eligible screens (see HeroScene).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const COUNT = 600;
const BLOCK = 0.42;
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

function buildPositions(): {
  scattered: Float32Array;
  lattice: Float32Array;
  grid: Float32Array;
} {
  const scattered = new Float32Array(COUNT * 3);
  const lattice = new Float32Array(COUNT * 3);
  const grid = new Float32Array(COUNT * 3);
  const rng = mulberry32(0x780);

  const nx = 10;
  const ny = 6;
  const nz = 10;
  const gap = 0.46;

  for (let i = 0; i < COUNT; i += 1) {
    const s = i * 3;

    // Scattered cloud: a loose sphere shell, so blocks read as a problem field.
    let x = 0;
    let y = 0;
    let z = 0;
    do {
      x = (rng() * 2 - 1) * 4.3;
      y = (rng() * 2 - 1) * 3.1;
      z = (rng() * 2 - 1) * 3.1;
    } while (x * x + y * y + z * z > 18.5 || x * x + y * y + z * z < 2.2);
    scattered[s] = x;
    scattered[s + 1] = y;
    scattered[s + 2] = z;

    // Tight cube lattice.
    const ix = i % nx;
    const iy = Math.floor(i / nx) % ny;
    const iz = Math.floor(i / (nx * ny)) % nz;
    const lx = (ix - (nx - 1) / 2) * gap;
    const ly = (iy - (ny - 1) / 2) * gap;
    const lz = (iz - (nz - 1) / 2) * gap;
    lattice[s] = lx;
    lattice[s + 1] = ly;
    lattice[s + 2] = lz;

    // 3x3 grid of smaller copies. Each copy keeps its own mini lattice.
    const cluster = i % 9;
    const li = Math.floor(i / 9);
    const mx = li % 4;
    const my = Math.floor(li / 4) % 4;
    const mz = Math.floor(li / 16);
    const col = cluster % 3;
    const row = Math.floor(cluster / 3);
    grid[s] = (col - 1) * 3.5 + (mx - 1.5) * 0.42;
    grid[s + 1] = (1 - row) * 3.1 + (my - 1.5) * 0.42;
    grid[s + 2] = (mz - 2) * 0.42;
  }

  return { scattered, lattice, grid };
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
  scene.fog = new THREE.Fog(0x050506, 7, 23);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 10.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x15151c, 0.5));

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(6, 9, 7);
  scene.add(key);

  const rim = new THREE.PointLight(0xff8a4c, 55, 40, 2);
  rim.position.set(-7, 3, -5);
  scene.add(rim);

  const geometry = new RoundedBoxGeometry(BLOCK, BLOCK, BLOCK, 2, 0.1);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.18,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const { scattered, lattice, grid } = buildPositions();
  const rng = mulberry32(0x8a4c);
  const delays = new Float32Array(COUNT);
  const rotations = new Float32Array(COUNT * 3);
  const scales = new Float32Array(COUNT);

  const lightColor = new THREE.Color(0xf1f1f4);
  const accentColor = new THREE.Color(0xff8a4c);

  for (let i = 0; i < COUNT; i += 1) {
    delays[i] = rng() * MAX_DELAY;
    rotations[i * 3] = (rng() * 2 - 1) * 0.35;
    rotations[i * 3 + 1] = (rng() * 2 - 1) * 0.35;
    rotations[i * 3 + 2] = (rng() * 2 - 1) * 0.35;
    scales[i] = 0.72 + rng() * 0.5;
    mesh.setColorAt(i, rng() < 0.08 ? accentColor : lightColor);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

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

  function writeMatrices(progress: number, time: number) {
    const useFirst = progress <= 0.5;
    const seg = useFirst ? progress / 0.5 : (progress - 0.5) / 0.5;
    const from = useFirst ? scattered : lattice;
    const to = useFirst ? lattice : grid;
    const denom = 1 - MAX_DELAY;

    for (let i = 0; i < COUNT; i += 1) {
      const local = smooth(Math.min(1, Math.max(0, (seg - delays[i]) / denom)));
      const s = i * 3;
      dummy.position.set(
        from[s] + (to[s] - from[s]) * local,
        from[s + 1] + (to[s + 1] - from[s + 1]) * local,
        from[s + 2] + (to[s + 2] - from[s + 2]) * local,
      );
      // A slow drift keeps the hero field alive; it fades out as blocks assemble.
      const drift = (1 - progress) * 0.12;
      dummy.position.x += Math.sin(time * 0.6 + i * 0.7) * drift;
      dummy.position.y += Math.cos(time * 0.5 + i * 0.9) * drift;
      dummy.rotation.set(
        rotations[s] + Math.sin(time * 0.2 + i) * 0.05 * (1 - progress),
        rotations[s + 1] + Math.cos(time * 0.18 + i) * 0.05 * (1 - progress),
        rotations[s + 2],
      );
      dummy.scale.setScalar(scales[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function renderFrame(now: number) {
    frame = 0;
    if (!running) return;
    if (document.hidden) return;

    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    elapsed += dt;

    currentProgress += (targetProgress - currentProgress) * 0.16;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }

    camX += (pointerX * 0.9 - camX) * 0.05;
    camY += (-pointerY * 0.6 - camY) * 0.05;
    camera.position.x = camX;
    camera.position.y = camY;
    camera.lookAt(0, 0, 0);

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
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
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
      material.dispose();
      mesh.dispose();
      renderer.dispose();
    },
  };
}
