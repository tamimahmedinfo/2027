import * as THREE from 'three';

export function createSoftGlowTexture(
  innerColor = 'rgba(255,244,235,1)',
  midColor = 'rgba(235,169,170,0.45)',
  outerColor = 'rgba(0,0,0,0)',
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(0.65, 'rgba(120,86,168,0.08)');
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNebulaTexture(
  primaryHex: string,
  secondaryHex: string,
  seed = 1
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const rand = (n: number) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < 9; i++) {
    const cx = size * (0.28 + rand(i * 3) * 0.44);
    const cy = size * (0.28 + rand(i * 3 + 1) * 0.44);
    const r = size * (0.22 + rand(i * 3 + 2) * 0.24);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const col = i % 2 === 0 ? primaryHex : secondaryHex;
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(5, 5, 16, 0)');
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMoonSurfaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#f8eedf');
  bg.addColorStop(0.5, '#efe0cf');
  bg.addColorStop(1, '#dfd0c4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle lunar maria patches
  for (let i = 0; i < 34; i++) {
    const x = ((i * 79) % w);
    const y = 32 + ((i * 53) % (h - 64));
    const r = 12 + (i % 6) * 8;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(148, 134, 144, 0.28)');
    g.addColorStop(1, 'rgba(148, 134, 144, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate craters
  for (let i = 0; i < 42; i++) {
    const x = (i * 113 + 17) % w;
    const y = 20 + ((i * 67 + 11) % (h - 40));
    const r = 2.5 + (i % 5) * 2.2;
    ctx.fillStyle = 'rgba(130, 118, 128, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 240, 0.32)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x - 0.8, y - 0.8, r, Math.PI * 0.85, Math.PI * 1.9);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export function createBuildingWindowTexture(
  seed: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090b1d';
  ctx.fillRect(0, 0, w, h);

  const rand = (n: number) => {
    const x = Math.sin(seed * 91.3 + n * 47.9) * 43758.5453;
    return x - Math.floor(x);
  };

  const cols = 8;
  const rows = 26;
  const padX = 4;
  const padY = 4;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 1; r < rows - 1; r++) {
    const floorChance = 0.18 + rand(r * 7) * 0.42;
    for (let c = 0; c < cols; c++) {
      const lit = rand(r * 31 + c * 17) < floorChance;
      if (!lit) continue;
      const tone = rand(r * 13 + c * 29);
      if (tone < 0.62) ctx.fillStyle = '#f5d49a';
      else if (tone < 0.85) ctx.fillStyle = '#eab3b8';
      else ctx.fillStyle = '#b9c9ff';
      ctx.globalAlpha = 0.45 + rand(r * 5 + c * 11) * 0.55;
      ctx.fillRect(c * cellW + padX * 0.5, r * cellH + padY * 0.5, cellW - padX, cellH - padY);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

export function createHeartShape(scale = 1): THREE.Shape {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.78 * s);
  shape.bezierCurveTo(-0.08 * s, -0.74 * s, -1.05 * s, -0.05 * s, -1.05 * s, 0.52 * s);
  shape.bezierCurveTo(-1.05 * s, 1.05 * s, -0.45 * s, 1.24 * s, 0, 0.72 * s);
  shape.bezierCurveTo(0.45 * s, 1.24 * s, 1.05 * s, 1.05 * s, 1.05 * s, 0.52 * s);
  shape.bezierCurveTo(1.05 * s, -0.05 * s, 0.08 * s, -0.74 * s, 0, -0.78 * s);
  return shape;
}

export interface HeartSculptureParts {
  group: THREE.Group;
  ringOuter: THREE.Mesh;
  ringInner: THREE.Mesh;
  core: THREE.Mesh;
  glow: THREE.Sprite;
}

export function createCompositeHeart(options: {
  color: number;
  emissive: number;
  ringColor: number;
  glowTex: THREE.CanvasTexture;
  scale?: number;
  withRings?: boolean;
}): HeartSculptureParts {
  const { color, emissive, ringColor, glowTex, scale = 1, withRings = true } = options;
  const group = new THREE.Group();

  const heartShape = createHeartShape(scale);
  const coreGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.34 * scale,
    bevelEnabled: true,
    bevelSegments: 7,
    steps: 2,
    bevelSize: 0.16 * scale,
    bevelThickness: 0.2 * scale,
    curveSegments: 32,
  });
  coreGeo.center();

  const coreMat = new THREE.MeshPhysicalMaterial({
    color,
    emissive,
    emissiveIntensity: 0.42,
    metalness: 0.58,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    iridescence: 0.65,
    iridescenceIOR: 1.4,
  });

  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  // Inner faceted highlight shell for jewel-like depth
  const trimGeo = new THREE.ExtrudeGeometry(createHeartShape(scale * 0.68), {
    depth: 0.44 * scale,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.06 * scale,
    bevelThickness: 0.08 * scale,
    curveSegments: 24,
  });
  trimGeo.center();
  const trimMat = new THREE.MeshPhysicalMaterial({
    color: 0xffeff0,
    emissive,
    emissiveIntensity: 0.72,
    metalness: 0.2,
    roughness: 0.42,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const trim = new THREE.Mesh(trimGeo, trimMat);
  group.add(trim);

  const ringMat = new THREE.MeshPhysicalMaterial({
    color: ringColor,
    emissive: ringColor,
    emissiveIntensity: 0.22,
    metalness: 0.92,
    roughness: 0.18,
  });

  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(scale * 1.95, 0.022 * scale, 16, 96),
    ringMat
  );
  ringOuter.rotation.x = Math.PI * 0.38;
  ringOuter.rotation.y = Math.PI * 0.14;
  ringOuter.visible = withRings;
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(scale * 1.56, 0.014 * scale, 12, 80),
    ringMat
  );
  ringInner.rotation.x = -Math.PI * 0.3;
  ringInner.rotation.z = Math.PI * 0.25;
  ringInner.visible = withRings;
  group.add(ringInner);

  // Accent pearl/star beads mounted along outer ring
  if (withRings) {
    const beadGeo = new THREE.SphereGeometry(0.055 * scale, 12, 12);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0xfff3e1,
      emissive: 0xf2d49d,
      emissiveIntensity: 1.2,
      roughness: 0.12,
      metalness: 0.4,
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.position.set(Math.cos(a) * scale * 1.95, Math.sin(a) * scale * 1.95, 0);
      ringOuter.add(bead);
    }
  }

  const glowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: emissive,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(scale * 4.8, scale * 4.8, 1);
  group.add(glow);

  return { group, ringOuter, ringInner, core, glow };
}

export function createCherryBlossomTree(seed = 1, blossomScale = 1): THREE.Group {
  const tree = new THREE.Group();
  const rand = (n: number) => {
    const x = Math.sin(seed * 45.7 + n * 129.3) * 43758.5453;
    return x - Math.floor(x);
  };

  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x261a24,
    roughness: 0.88,
    metalness: 0.06,
  });

  // Curved primary trunk sitting flush at y=0
  const leanX = (rand(1) - 0.5) * 0.9;
  const leanZ = (rand(2) - 0.5) * 0.9;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.35, 1.3, leanZ * 0.35),
    new THREE.Vector3(leanX * 0.85, 2.7, leanZ * 0.7),
    new THREE.Vector3(leanX * 0.5, 4.1, leanZ * 0.4),
  ]);
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, 14, 0.24, 9, false);
  const trunk = new THREE.Mesh(trunkGeo, barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Tapered flared root base
  const rootGeo = new THREE.CylinderGeometry(0.24, 0.44, 0.55, 9);
  const root = new THREE.Mesh(rootGeo, barkMat);
  root.position.y = 0.27;
  tree.add(root);

  const canopyCenters: THREE.Vector3[] = [];

  // 5 spreading boughs
  for (let b = 0; b < 5; b++) {
    const angle = (b / 5) * Math.PI * 2 + rand(b + 10) * 0.6;
    const reach = 1.65 + rand(b + 20) * 1.1;
    const startY = 2.6 + (b % 3) * 0.55;
    const endY = 4.2 + rand(b + 30) * 1.15;
    const start = trunkCurve.getPoint(THREE.MathUtils.clamp((startY / 4.1), 0.55, 0.95));
    const mid = new THREE.Vector3(
      start.x + Math.cos(angle) * reach * 0.55,
      start.y + (endY - start.y) * 0.68,
      start.z + Math.sin(angle) * reach * 0.55
    );
    const tip = new THREE.Vector3(
      start.x + Math.cos(angle) * reach,
      endY,
      start.z + Math.sin(angle) * reach
    );
    const boughGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([start, mid, tip]), 10, 0.085, 7, false);
    const bough = new THREE.Mesh(boughGeo, barkMat);
    tree.add(bough);
    canopyCenters.push(tip);
    canopyCenters.push(mid);
  }
  canopyCenters.push(new THREE.Vector3(leanX * 0.5, 4.9, leanZ * 0.4));

  // Instanced soft sakura blossom clusters
  const count = 110;
  const puffGeo = new THREE.IcosahedronGeometry(0.42 * blossomScale, 1);
  const puffMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x8e3d62,
    emissiveIntensity: 0.28,
    roughness: 0.72,
    metalness: 0.04,
  });
  const blossoms = new THREE.InstancedMesh(puffGeo, puffMat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0xf6ced6, 0xedb0c4, 0xf8e2e8, 0xdca0c8, 0xf2c0d2];

  for (let i = 0; i < count; i++) {
    const c = canopyCenters[i % canopyCenters.length];
    const r = 0.25 + rand(i * 3 + 40) * 1.15;
    const theta = rand(i * 3 + 41) * Math.PI * 2;
    const phi = (rand(i * 3 + 42) - 0.35) * Math.PI * 0.8;
    dummy.position.set(
      c.x + Math.cos(theta) * Math.cos(phi) * r,
      c.y + Math.sin(phi) * r * 0.55,
      c.z + Math.sin(theta) * Math.cos(phi) * r
    );
    const sx = (0.65 + rand(i * 5 + 1) * 0.75) * blossomScale;
    const sy = sx * (0.55 + rand(i * 5 + 2) * 0.35);
    const sz = sx * (0.78 + rand(i * 5 + 3) * 0.4);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rand(i + 70) * 3, rand(i + 71) * 3, rand(i + 72) * 3);
    dummy.updateMatrix();
    blossoms.setMatrixAt(i, dummy.matrix);
    color.setHex(palette[i % palette.length]);
    blossoms.setColorAt(i, color);
  }
  blossoms.instanceMatrix.needsUpdate = true;
  if (blossoms.instanceColor) blossoms.instanceColor.needsUpdate = true;
  blossoms.computeBoundingSphere();
  tree.add(blossoms);

  return tree;
}

export interface GlowingFlowerParts {
  group: THREE.Group;
  blossomHead: THREE.Group;
  hitProxy: THREE.Mesh;
  core: THREE.Mesh;
  halo: THREE.Sprite;
  index: number;
}

export function createInteractiveFlower(
  colorHex: string,
  index: number,
  glowTex: THREE.CanvasTexture
): GlowingFlowerParts {
  const group = new THREE.Group();
  const baseColor = new THREE.Color(colorHex);

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2a4540,
    roughness: 0.78,
    metalness: 0.08,
  });

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((index % 2 === 0 ? 1 : -1) * 0.08, 0.55, 0.04),
    new THREE.Vector3(0, 1.15, 0),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.032, 6, false), stemMat);
  group.add(stem);

  // Two delicate curved leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.18, 0.16, 0, 0.42);
  leafShape.quadraticCurveTo(-0.18, 0.16, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x355c54,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  for (let l = 0; l < 2; l++) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(0, 0.36 + l * 0.18, 0);
    leaf.rotation.set(0.95, l * Math.PI + index * 0.4, 0.3);
    group.add(leaf);
  }

  const blossomHead = new THREE.Group();
  blossomHead.position.set(0, 1.18, 0);
  group.add(blossomHead);

  // Sculpted petal geometry
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.18, 0.14, 0.24, 0.38, 0, 0.54);
  petalShape.bezierCurveTo(-0.24, 0.38, -0.18, 0.14, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
    curveSegments: 10,
  });

  const petalMat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    emissive: baseColor,
    emissiveIntensity: 0.58,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.7,
  });

  // Outer petal ring (6 petals)
  for (let p = 0; p < 6; p++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (p / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.x = 1.05;
    pivot.add(petal);
    blossomHead.add(pivot);
  }
  // Inner elevated petal ring (5 petals)
  for (let p = 0; p < 5; p++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (p / 5) * Math.PI * 2 + 0.35;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.scale.set(0.72, 0.72, 0.72);
    petal.rotation.x = 0.62;
    pivot.add(petal);
    blossomHead.add(pivot);
  }

  // Luminous stamen core
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfff5db,
      emissive: 0xf2d49d,
      emissiveIntensity: 1.5,
      roughness: 0.18,
    })
  );
  core.position.y = 0.08;
  blossomHead.add(core);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: baseColor,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(1.65, 1.65, 1);
  halo.position.y = 0.12;
  blossomHead.add(halo);

  // Generous invisible hit sphere for effortless mouse & touch raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 8, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.15;
  hitProxy.layers.enable(1);
  hitProxy.userData = { flowerIndex: index };
  group.add(hitProxy);

  return { group, blossomHead, hitProxy, core, halo, index };
}

export interface GiftBoxParts {
  group: THREE.Group;
  lidPivot: THREE.Group;
  innerHeart: HeartSculptureParts;
  hitProxy: THREE.Mesh;
}

export function createCompositeGiftBox(glowTex: THREE.CanvasTexture): GiftBoxParts {
  const group = new THREE.Group();

  const boxMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1533,
    roughness: 0.56,
    metalness: 0.18,
    clearcoat: 0.45,
    clearcoatRoughness: 0.35,
  });

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2d49d,
    emissive: 0x9b6b36,
    emissiveIntensity: 0.25,
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 0.65,
  });

  // Base body sitting centered on y=0
  const baseGeo = new THREE.BoxGeometry(2.1, 1.55, 2.1);
  const base = new THREE.Mesh(baseGeo, boxMat);
  base.position.y = 0.775;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Bottom champagne plinth trim
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 2.2), ribbonMat);
  trim.position.y = 0.06;
  group.add(trim);

  // Base cross-ribbons
  const ribX = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.58, 0.26), ribbonMat);
  ribX.position.y = 0.79;
  group.add(ribX);

  const ribZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.58, 2.15), ribbonMat);
  ribZ.position.y = 0.79;
  group.add(ribZ);

  // Hinged lid pivoting from the rear edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 1.55, -1.08);
  group.add(lidPivot);

  const lidOffset = new THREE.Group();
  lidOffset.position.set(0, 0.2, 1.08);
  lidPivot.add(lidOffset);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 2.3), boxMat);
  lid.castShadow = true;
  lidOffset.add(lid);

  const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.45, 0.28), ribbonMat);
  lidOffset.add(lidRibX);
  const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.45, 2.34), ribbonMat);
  lidOffset.add(lidRibZ);

  // Sculpted bow loops
  const loopGeo = new THREE.TorusGeometry(0.32, 0.08, 12, 32);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    loop.position.set(Math.cos(a) * 0.28, 0.36, Math.sin(a) * 0.28);
    loop.rotation.y = -a;
    loop.rotation.z = 0.55;
    lidOffset.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), ribbonMat);
  knot.position.y = 0.28;
  lidOffset.add(knot);

  // Inner heart hidden inside until opened
  const innerHeart = createCompositeHeart({
    color: 0xe695a5,
    emissive: 0xd96e8c,
    ringColor: 0xf2d49d,
    glowTex,
    scale: 0.62,
    withRings: true,
  });
  innerHeart.group.position.set(0, 0.9, 0);
  innerHeart.group.scale.set(0.01, 0.01, 0.01);
  group.add(innerHeart.group);

  // Hit proxy for clicking the 3D gift box directly
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.6, 2.8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.25;
  hitProxy.layers.enable(2);
  hitProxy.userData = { isGiftBox: true };
  group.add(hitProxy);

  return { group, lidPivot, innerHeart, hitProxy };
}

export interface SkyLanternParts {
  group: THREE.Group;
  halo: THREE.Sprite;
  bodyMat: THREE.MeshStandardMaterial;
}

export function createSkyLantern(
  colorHex: number,
  glowTex: THREE.CanvasTexture,
  scale = 1
): SkyLanternParts {
  const group = new THREE.Group();

  // Slightly tapered warm silk paper lantern body
  const profile = [
    new THREE.Vector2(0.01, -0.45),
    new THREE.Vector2(0.22, -0.42),
    new THREE.Vector2(0.32, -0.1),
    new THREE.Vector2(0.34, 0.25),
    new THREE.Vector2(0.24, 0.52),
    new THREE.Vector2(0.01, 0.56),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 14);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.95,
    roughness: 0.55,
    metalness: 0.05,
    transparent: true,
    opacity: 0.92,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  // Dark delicate wooden base ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.02, 6, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b2620, roughness: 0.8 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.42;
  group.add(rim);

  // Bright little candle flame inside bottom
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  );
  flame.position.y = -0.3;
  group.add(flame);

  // Soft golden aura halo
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: colorHex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(2.4, 2.6, 1);
  group.add(halo);

  group.scale.setScalar(scale);
  return { group, halo, bodyMat };
}

export function createMiniHeartMesh(colorHex: number, scale = 0.24): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(createHeartShape(scale), {
    depth: 0.09 * scale,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.03 * scale,
    bevelThickness: 0.04 * scale,
    curveSegments: 14,
  });
  geo.center();
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.58,
    metalness: 0.55,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  return new THREE.Mesh(geo, mat);
}

export interface ButterflyParts {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  phase: number;
  basePos: THREE.Vector3;
  radius: number;
  speed: number;
}

export function createButterflyParts(
  colorHex: number,
  seed: number,
  basePos: THREE.Vector3
): ButterflyParts {
  const group = new THREE.Group();

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.18, 0.24, 0.36, 0.22, 0.3, 0.02);
  wingShape.bezierCurveTo(0.32, -0.14, 0.16, -0.22, 0, -0.04);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 8);
  const wingMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.9,
    roughness: 0.35,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });

  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.rotation.y = Math.PI;
  const rightWing = new THREE.Mesh(wingGeo, wingMat);

  group.add(leftWing);
  group.add(rightWing);
  group.position.copy(basePos);
  group.scale.setScalar(0.75 + (seed % 3) * 0.18);

  return {
    group,
    leftWing,
    rightWing,
    phase: seed * 1.37,
    basePos: basePos.clone(),
    radius: 1.8 + (seed % 4) * 0.75,
    speed: 0.45 + (seed % 5) * 0.08,
  };
}

export interface HotAirBalloonParts {
  group: THREE.Group;
  burnerFlame: THREE.Mesh;
  burnerHalo: THREE.Sprite;
  envelopeGlow: THREE.Sprite;
  envelopeMat: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
}

function createHotAirBalloonTexture(
  primaryHex: number,
  accentHex: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const primary = new THREE.Color(primaryHex);
  const accent = new THREE.Color(accentHex);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = w;
  emCanvas.height = h;
  const emCtx = emCanvas.getContext('2d')!;

  const panels = 12;
  const panelW = w / panels;

  for (let i = 0; i < panels; i++) {
    const x = i * panelW;
    const isAccent = i % 2 === 1;
    const base = isAccent ? accent : primary;
    const grad = ctx.createLinearGradient(x, 0, x, h);
    grad.addColorStop(0, `#${base.clone().offsetHSL(0, 0.02, 0.12).getHexString()}`);
    grad.addColorStop(0.55, `#${base.getHexString()}`);
    grad.addColorStop(1, `#${base.clone().offsetHSL(0, 0.04, -0.06).getHexString()}`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, panelW + 0.5, h);

    // Subtle glowing silk warmth brighter near the bottom burner mouth
    const eGrad = emCtx.createLinearGradient(0, 0, 0, h);
    eGrad.addColorStop(0, isAccent ? 'rgba(255, 226, 185, 0.35)' : 'rgba(255, 196, 165, 0.25)');
    eGrad.addColorStop(0.55, isAccent ? 'rgba(255, 232, 195, 0.65)' : 'rgba(255, 200, 180, 0.45)');
    eGrad.addColorStop(1, 'rgba(255, 238, 190, 1)');
    emCtx.fillStyle = eGrad;
    emCtx.fillRect(x, 0, panelW + 0.5, h);

    // Fine vertical stitched seam rib
    ctx.fillStyle = 'rgba(42, 24, 38, 0.32)';
    ctx.fillRect(x, 0, 2, h);
  }

  // Delicate horizontal gold band around equator
  ctx.fillStyle = 'rgba(246, 220, 166, 0.88)';
  ctx.fillRect(0, h * 0.44, w, 10);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.5)';
  ctx.fillRect(0, h * 0.44 + 13, w, 2);

  // Scalloped romantic garland band below equator
  ctx.strokeStyle = 'rgba(246, 220, 166, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < panels; i++) {
    const x0 = i * panelW;
    ctx.moveTo(x0, h * 0.48);
    ctx.quadraticCurveTo(x0 + panelW * 0.5, h * 0.56, x0 + panelW, h * 0.48);
  }
  ctx.stroke();

  // Tiny golden star accents in alternating gores
  ctx.fillStyle = 'rgba(255, 247, 222, 0.9)';
  emCtx.fillStyle = 'rgba(255, 248, 225, 1)';
  for (let i = 0; i < panels; i++) {
    const cx = i * panelW + panelW * 0.5;
    const cy = h * 0.31;
    ctx.beginPath();
    ctx.arc(cx, cy, i % 2 === 0 ? 3.5 : 2.2, 0, Math.PI * 2);
    ctx.fill();
    emCtx.beginPath();
    emCtx.arc(cx, cy, i % 2 === 0 ? 4 : 2.6, 0, Math.PI * 2);
    emCtx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, maxAnisotropy);
  map.wrapS = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = Math.min(4, maxAnisotropy);
  emissiveMap.wrapS = THREE.RepeatWrapping;

  return { map, emissiveMap };
}

function createWishBannerTexture(text: string): THREE.CanvasTexture {
  const w = 512;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, 'rgba(38, 22, 52, 0.94)');
  grad.addColorStop(0.5, 'rgba(54, 28, 60, 0.96)');
  grad.addColorStop(1, 'rgba(38, 22, 52, 0.94)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#f6dca6';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const clean = text.trim().length > 36 ? `${text.trim().slice(0, 35)}…` : text.trim();
  ctx.fillStyle = '#fff9f2';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean || 'Forever with you ♥', w / 2, h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHotAirBalloon(options: {
  primaryColor: number;
  accentColor: number;
  glowTex: THREE.CanvasTexture;
  maxAnisotropy?: number;
  scale?: number;
  wishText?: string;
}): HotAirBalloonParts {
  const {
    primaryColor,
    accentColor,
    glowTex,
    maxAnisotropy = 4,
    scale = 1,
    wishText,
  } = options;

  const group = new THREE.Group();
  const ownedTextures: THREE.Texture[] = [];

  // 1. Teardrop Silk Envelope (LatheGeometry)
  const profile = [
    new THREE.Vector2(0.01, -0.02),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.42, 0.24),
    new THREE.Vector2(0.72, 0.68),
    new THREE.Vector2(1.06, 1.18),
    new THREE.Vector2(1.22, 1.66),
    new THREE.Vector2(1.16, 2.08),
    new THREE.Vector2(0.92, 2.44),
    new THREE.Vector2(0.5, 2.68),
    new THREE.Vector2(0.01, 2.74),
  ];
  const envelopeGeo = new THREE.LatheGeometry(profile, 28);
  const { map, emissiveMap } = createHotAirBalloonTexture(primaryColor, accentColor, maxAnisotropy);
  ownedTextures.push(map, emissiveMap);

  const envelopeMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap,
    emissive: 0xffd2a6,
    emissiveIntensity: 0.72,
    roughness: 0.74,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const envelope = new THREE.Mesh(envelopeGeo, envelopeMat);
  envelope.position.y = 1.02;
  group.add(envelope);

  // 2. Brushed Gold Crown Cap & Throat Collar Ring
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6dca6,
    emissive: 0x9b6b36,
    emissiveIntensity: 0.3,
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 0.5,
  });
  const crownCap = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 20), goldMat);
  crownCap.rotation.x = Math.PI / 2;
  crownCap.position.y = 3.74;
  group.add(crownCap);

  const throatRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 24), goldMat);
  throatRing.rotation.x = Math.PI / 2;
  throatRing.position.y = 1.02;
  group.add(throatRing);

  // 3. Four Angled Rigging Ropes connecting throat to basket corners
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0x6f5038,
    roughness: 0.88,
    metalness: 0.08,
  });
  const ropeLen = 0.88;
  const ropeGeo = new THREE.CylinderGeometry(0.014, 0.014, ropeLen, 6);
  const corners: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (const [cx, cz] of corners) {
    const start = new THREE.Vector3(cx * 0.22, 1.0, cz * 0.22);
    const end = new THREE.Vector3(cx * 0.25, 0.22, cz * 0.25);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.position.copy(mid);
    rope.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      end.clone().sub(start).normalize()
    );
    group.add(rope);
  }

  // 4. Woven Wicker Gondola Basket (bottom centered at y = -0.34)
  const wickerMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c28,
    roughness: 0.92,
    metalness: 0.04,
  });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.54), wickerMat);
  basket.position.y = 0.0;
  group.add(basket);

  const basketRim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.6), goldMat);
  basketRim.position.y = 0.23;
  group.add(basketRim);

  // Mini glowing heart lanterns at front & back of basket rim
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffefc9 })
  );
  lanternBulb.position.set(0, 0.24, 0.31);
  group.add(lanternBulb);

  // 5. Glowing Burner Flame Core & Warm Aura Sprites
  const burnerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.34, 10),
    new THREE.MeshBasicMaterial({
      color: 0xfff5d4,
      transparent: true,
      opacity: 0.96,
    })
  );
  burnerFlame.position.y = 0.72;
  group.add(burnerFlame);

  const burnerHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffb86b,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  burnerHalo.scale.set(1.65, 1.65, 1);
  burnerHalo.position.y = 0.78;
  group.add(burnerHalo);

  const envelopeGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: primaryColor,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  envelopeGlow.scale.set(4.5, 4.8, 1);
  envelopeGlow.position.y = 2.25;
  group.add(envelopeGlow);

  // 6. Optional Hanging Keepsake Wish Banner Ribbon
  if (wishText && wishText.trim()) {
    const bannerTex = createWishBannerTexture(wishText);
    ownedTextures.push(bannerTex);
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.38),
      new THREE.MeshBasicMaterial({
        map: bannerTex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      })
    );
    banner.position.set(0, -0.58, 0.02);
    group.add(banner);

    // Two slender ribbon strings suspending the banner below the basket
    const stringGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4);
    for (const sx of [-0.22, 0.22]) {
      const s = new THREE.Mesh(stringGeo, goldMat);
      s.position.set(sx, -0.32, 0.02);
      group.add(s);
    }
  }

  group.scale.setScalar(scale);
  return {
    group,
    burnerFlame,
    burnerHalo,
    envelopeGlow,
    envelopeMat,
    textures: ownedTextures,
  };
}
