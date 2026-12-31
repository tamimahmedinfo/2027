import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { SectionId } from '../config/universeConfig';
import {
  ButterflyParts,
  createBuildingWindowTexture,
  createButterflyParts,
  createCherryBlossomTree,
  createCompositeGiftBox,
  createCompositeHeart,
  createHotAirBalloon,
  createInteractiveFlower,
  createMiniHeartMesh,
  createMoonSurfaceTexture,
  createNebulaTexture,
  createSkyLantern,
  createSoftGlowTexture,
  GiftBoxParts,
  GlowingFlowerParts,
  HeartSculptureParts,
  HotAirBalloonParts,
  SkyLanternParts,
} from './geometryBuilders';

export type SkyMood = 'blush' | 'champagne' | 'aurora';

export interface UniverseCallbacks {
  onFlowerClick?: (flowerIndex: number) => void;
  onGiftBoxClick?: () => void;
  onContextLost?: () => void;
  onReady?: () => void;
}

interface FireworkRocket {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  targetY: number;
  color: THREE.Color;
  isHeart: boolean;
  mesh: THREE.Mesh;
}

interface FireworkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
  size: number;
}

interface ShootingStar {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  length: number;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

interface SectionCameraTarget {
  pos: [number, number, number];
  look: [number, number, number];
}

// Each section occupies its own curated spatial vista in the unified 3D universe
const SECTION_CAMERAS: Record<SectionId, SectionCameraTarget> = {
  home: { pos: [0, 0.4, 12.2], look: [0, 0.2, 0] },
  poems: { pos: [1.1, 0.8, -7], look: [0, 0.3, -18] },
  story: { pos: [-2.4, 1.4, -22], look: [0, 0.2, -34] },
  anniversary: { pos: [0.4, 1.1, -34], look: [0, 0.3, -48] },
  letter: { pos: [1.6, 0.8, -48], look: [0, 0.5, -62] },
  garden: { pos: [0, 4.1, -86.5], look: [0, 1.8, -98] },
  fireworks: { pos: [0, 5.4, -124], look: [0, 10.5, -162] },
  gallery: { pos: [0, 1.2, -188], look: [0, 0.4, -206] },
  'magic-corner': { pos: [-1.4, 1.6, -198], look: [0, 1.0, -214] },
  'cute-corner': { pos: [1.5, 2.0, -206], look: [0, 1.2, -222] },
  'forever-collection': { pos: [-1.2, 1.8, -214], look: [0, 1.2, -229] },
  'couple-quiz': { pos: [1.2, 1.9, -216], look: [0, 1.3, -231] },
  'voice-notes': { pos: [0.8, 2.2, -218], look: [0, 1.5, -234] },
  'balloon-wishes': { pos: [0, 3.8, -210], look: [0, 8.2, -238] },
  'couple-certificate': { pos: [-0.8, 2.5, -222], look: [0, 1.5, -236] },
  'time-capsule': { pos: [0.6, 2.4, -225.5], look: [0, 1.5, -236] },
  surprise: { pos: [0, 2.35, -228.5], look: [0, 1.45, -236] },
};

const OPENING_CAMERA: SectionCameraTarget = {
  pos: [0, 0.6, 18.5],
  look: [0, 0.2, 0],
};

// Reusable math helpers outside render loop (zero per-frame GC)
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _pointer = new THREE.Vector2();
const _color = new THREE.Color();
const _raycaster = new THREE.Raycaster();
const _dummy = new THREE.Object3D();

const FIREWORK_PALETTE = [
  0xf2d49d, // champagne gold
  0xf6a9bc, // rose pink
  0xc89ef5, // royal lavender
  0x8bc8ff, // sapphire starlight
  0xffd6b0, // warm peach gold
  0xff8cb2, // vivid blush
];

export class UniverseEngine {
  private container: HTMLElement;
  private callbacks: UniverseCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private isMobile: boolean;
  private disposed = false;
  private paused = false;
  private frameId = 0;
  private frameCount = 0;
  private fwWasDirty = false;
  private uiBurstWasDirty = false;
  private shootingWasDirty = false;
  private clock = new THREE.Clock();

  // State refs
  private hasEntered = false;
  private currentSection: SectionId = 'home';
  private giftOpened = false;
  private reducedMotion = false;
  private mouseNdc = new THREE.Vector2(0, 0);
  private smoothMouse = new THREE.Vector2(0, 0);
  private cameraPos = new THREE.Vector3(0, 0.6, 18.5);
  private cameraLook = new THREE.Vector3(0, 0.2, 0);
  private targetPos = new THREE.Vector3(0, 0.6, 18.5);
  private targetLook = new THREE.Vector3(0, 0.2, 0);
  private cameraZoomOverride = false;
  private burstCooldown = 0;
  private autoFireworkTimer = 0.8;
  private giftOpenProgress = 0;
  private starlightEnabled = true;
  private shootingStarTimer = 1.4;

  // Scene elements
  private openingHeart!: HeartSculptureParts;
  private heroHeartA!: HeartSculptureParts;
  private heroHeartB!: HeartSculptureParts;
  private moonGroup!: THREE.Group;
  private nebulaSprites: THREE.Sprite[] = [];
  private starField!: THREE.Points;
  private petalsMesh!: THREE.InstancedMesh;
  private petalData: { x: number; y: number; z: number; rx: number; ry: number; speed: number; drift: number }[] = [];
  private flowers: GlowingFlowerParts[] = [];
  private flowerHighlightIdx = -1;
  private fireflies!: THREE.Points;
  private fireflyBase!: Float32Array;
  private giftBox!: GiftBoxParts;
  private giftConfettiMesh!: THREE.Points;
  private giftConfettiVel: Float32Array = new Float32Array(0);
  private giftConfettiActive = false;
  private gardenWaterMat!: THREE.MeshPhysicalMaterial;
  private harborWaterMat!: THREE.MeshPhysicalMaterial;

  // Burst sparkles (shared pool for clicks, opening burst, fireworks)
  private readonly maxFwParticles = 1400;
  private fwParticles: FireworkParticle[] = [];
  private fwPositions!: Float32Array;
  private fwColors!: Float32Array;
  private fwGeometry!: THREE.BufferGeometry;
  private fwPoints!: THREE.Points;
  private rockets: FireworkRocket[] = [];
  private rocketGeo!: THREE.SphereGeometry;
  private fireworksGroup!: THREE.Group;

  // Floating click/enter burst sparkles in front of camera
  private readonly maxUiBurst = 240;
  private uiBurstLife!: Float32Array;
  private uiBurstPos!: Float32Array;
  private uiBurstVel!: Float32Array;
  private uiBurstCol!: Float32Array;
  private uiBurstGeo!: THREE.BufferGeometry;
  private uiBurstPoints!: THREE.Points;
  private uiBurstCursor = 0;

  // Optional gentle starlight rain + shooting stars
  private starRainPoints!: THREE.Points;
  private starRainVel!: Float32Array;
  private starRainCount = 0;
  private shootingStars: ShootingStar[] = [];
  private shootingLineGeo!: THREE.BufferGeometry;
  private shootingLinePos!: Float32Array;
  private shootingLineCol!: Float32Array;
  private shootingLines!: THREE.LineSegments;
  private readonly maxShootingStars = 10;

  // Shared textures for disposal
  private textures: THREE.Texture[] = [];
  private glowTexRef!: THREE.CanvasTexture;
  private pmremGenerator?: THREE.PMREMGenerator;
  private envRenderTarget?: THREE.WebGLRenderTarget;

  // Ambient & user-launched 3D sky lanterns
  private skyLanterns: { parts: SkyLanternParts; vx: number; vy: number; sway: number; minY: number; maxY: number; userLaunched: boolean }[] = [];
  // Ambient & user-launched 3D hot air balloons
  private hotAirBalloons: {
    parts: HotAirBalloonParts;
    vx: number;
    vy: number;
    vz: number;
    sway: number;
    baseScale: number;
    minY: number;
    maxY: number;
    userLaunched: boolean;
  }[] = [];
  private maxAnisoRef = 4;
  private heroMiniHeartsGroup!: THREE.Group;
  private surpriseMiniHeartsGroup!: THREE.Group;
  private butterflies: ButterflyParts[] = [];
  private fairyDustPoints!: THREE.Points;
  private fairyDustSpeed!: Float32Array;
  private ambientFogColor = new THREE.Color(0x070718);
  private targetFogColor = new THREE.Color(0x070718);
  private targetBgColor = new THREE.Color(0x050510);

  constructor(container: HTMLElement, callbacks: UniverseCallbacks, blossomColors: string[]) {
    this.container = container;
    this.callbacks = callbacks;
    this.isMobile = window.innerWidth < 768;

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.initRenderer();
    this.initScene(blossomColors);
    this.bindEvents();
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    this.callbacks.onReady?.();
    this.tick();
  }

  private computeResponsiveFov(aspect: number): number {
    if (aspect >= 1.1) return 48;
    return Math.min(70, 48 + (1.1 - aspect) * 34);
  }

  private initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    const targetDpr = this.isSoftwareGl
      ? 1
      : this.isMobile
        ? Math.min(window.devicePixelRatio, 1.5)
        : Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(targetDpr);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && !this.isMobile;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x050510, 1);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    const aspect = w / Math.max(1, h);
    this.camera = new THREE.PerspectiveCamera(this.computeResponsiveFov(aspect), aspect, 0.2, 420);
    this.camera.position.copy(this.cameraPos);
    this.camera.lookAt(this.cameraLook);
  }

  private initScene(blossomColors: string[]) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050510);
    this.scene.fog = new THREE.FogExp2(0x070718, 0.0085);

    // Mandatory studio environment map for metallic rose gold & champagne reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.7;

    // Balanced warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0x6d5fa8, 0x20152a, 0.75);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe0c4, 1.85);
    keyLight.position.set(14, 18, 16);
    keyLight.castShadow = !this.isSoftwareGl && !this.isMobile;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe49db9, 1.2);
    rimLight.position.set(-16, 10, -14);
    this.scene.add(rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.maxAnisoRef = maxAniso;
    const glowTex = createSoftGlowTexture();
    this.glowTexRef = glowTex;
    const starTex = createSoftGlowTexture('rgba(255,255,255,1)', 'rgba(246,206,214,0.65)');
    const nebPink = createNebulaTexture('rgba(205, 118, 152, 0.9)', 'rgba(105, 72, 168, 0.65)', 3);
    const nebNavy = createNebulaTexture('rgba(76, 98, 190, 0.85)', 'rgba(126, 78, 162, 0.6)', 7);
    this.textures.push(glowTex, starTex, nebPink, nebNavy);

    // 1. Global Starfield spanning the entire universe flight path
    const starCount = this.isMobile ? 1200 : 3200;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const starPalette = [0xffffff, 0xffe4c4, 0xf6ced6, 0xc7d5ff, 0xdfc8ff];
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 190;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 95 + 8;
      starPos[i * 3 + 2] = 40 - Math.random() * 340;
      _color.setHex(starPalette[i % starPalette.length]);
      const dim = 0.55 + Math.random() * 0.45;
      starCol[i * 3] = _color.r * dim;
      starCol[i * 3 + 1] = _color.g * dim;
      starCol[i * 3 + 2] = _color.b * dim;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.72,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.starField);

    // 2. Layered Atmospheric Nebula Clouds
    const nebulaSpecs = [
      { pos: [-18, 9, -28], scale: 52, map: nebPink, op: 0.34 },
      { pos: [20, 4, -52], scale: 64, map: nebNavy, op: 0.32 },
      { pos: [-16, 12, -110], scale: 72, map: nebPink, op: 0.28 },
      { pos: [14, 18, -172], scale: 76, map: nebNavy, op: 0.3 },
      { pos: [0, 8, -245], scale: 58, map: nebPink, op: 0.3 },
      { pos: [0, -2, -14], scale: 42, map: nebNavy, op: 0.28 },
    ];
    for (const s of nebulaSpecs) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: s.map,
          transparent: true,
          opacity: s.op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(s.pos[0], s.pos[1], s.pos[2]);
      sp.scale.set(s.scale, s.scale * 0.72, 1);
      this.scene.add(sp);
      this.nebulaSprites.push(sp);
    }

    // 3. Luminous Moon visible in Opening, Hero, and Love Garden
    const moonTex = createMoonSurfaceTexture(maxAniso);
    this.textures.push(moonTex);
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(8.2, 5.2, -18);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 36, 36),
      new THREE.MeshStandardMaterial({
        map: moonTex,
        emissive: 0xf4dfbf,
        emissiveIntensity: 0.55,
        roughness: 0.85,
        metalness: 0.05,
      })
    );
    this.moonGroup.add(moon);
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xf4dfbf,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    moonHalo.scale.set(11.5, 11.5, 1);
    this.moonGroup.add(moonHalo);
    this.scene.add(this.moonGroup);

    // 4. Opening Floating Heart (centered for the first screen)
    this.openingHeart = createCompositeHeart({
      color: 0xe695a4,
      emissive: 0xd46a88,
      ringColor: 0xf2d49d,
      glowTex,
      scale: 2.15,
      withRings: true,
    });
    this.openingHeart.group.position.set(0, 0.35, 3.8);
    this.scene.add(this.openingHeart.group);

    // 5. Hero Intertwined Glowing Hearts
    this.heroHeartA = createCompositeHeart({
      color: 0xe6a1ad,
      emissive: 0xcf6382,
      ringColor: 0xf2d49d,
      glowTex,
      scale: 1.55,
      withRings: true,
    });
    this.heroHeartA.group.position.set(-1.35, 0.25, -0.5);
    this.heroHeartA.group.rotation.z = 0.22;
    this.heroHeartA.group.scale.setScalar(0.01);
    this.scene.add(this.heroHeartA.group);

    this.heroHeartB = createCompositeHeart({
      color: 0xf0cfa0,
      emissive: 0xd4965b,
      ringColor: 0xf6ced6,
      glowTex,
      scale: 1.38,
      withRings: true,
    });
    this.heroHeartB.group.position.set(1.35, 0.12, -1.1);
    this.heroHeartB.group.rotation.z = -0.24;
    this.heroHeartB.group.scale.setScalar(0.01);
    this.scene.add(this.heroHeartB.group);

    const heroPoint = new THREE.PointLight(0xf6b8c4, 18, 22, 1.5);
    heroPoint.position.set(0, 1.2, 3.5);
    this.scene.add(heroPoint);

    // 6. Floating Rose Petals (InstancedMesh)
    const petalCount = this.isMobile ? 80 : 150;
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, -0.14);
    petalShape.bezierCurveTo(0.18, -0.05, 0.18, 0.18, 0, 0.22);
    petalShape.bezierCurveTo(-0.18, 0.18, -0.18, -0.05, 0, -0.14);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xf4b6c4,
      emissive: 0x7b2d4d,
      emissiveIntensity: 0.32,
      roughness: 0.52,
      side: THREE.DoubleSide,
    });
    this.petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    this.petalsMesh.frustumCulled = false;
    for (let i = 0; i < petalCount; i++) {
      this.petalData.push({
        x: (Math.random() - 0.5) * 34,
        y: (Math.random() - 0.5) * 20 + 2,
        z: 10 - Math.random() * 120,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.55,
        drift: 0.4 + Math.random() * 0.9,
      });
    }
    this.scene.add(this.petalsMesh);

    // 7. Love Garden Sanctuary (centered around z = -98)
    this.buildLoveGarden(blossomColors, glowTex, moonTex);

    // 8. Night City Skyline + Fireworks Harbor (centered around z = -160)
    this.buildFireworksSkyline(maxAniso, starTex);

    // 9. Surprise Gift Box Stage (centered around z = -236)
    this.buildSurpriseStage(glowTex, starTex);

    // 10. UI/Enter/Click burst sparkle pool
    this.initUiBurstPool(starTex);

    // 11. Optional Gentle Starlight Rain & Shooting Stars
    this.initStarlightAtmosphere(starTex);

    // 12. Cute 3D Orbiting Mini Hearts around Hero Hearts
    this.heroMiniHeartsGroup = new THREE.Group();
    this.heroMiniHeartsGroup.position.set(0, 0.25, -0.7);
    const miniPalette = [0xf6b2c6, 0xf6dca6, 0xd8b4fe, 0xfad7de, 0xf0cfa0, 0xf49bb4];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const heart = createMiniHeartMesh(miniPalette[i % miniPalette.length], 0.22);
      heart.position.set(Math.cos(a) * 3.85, Math.sin(a * 2) * 0.9, Math.sin(a) * 2.1);
      heart.rotation.z = (Math.random() - 0.5) * 0.45;
      this.heroMiniHeartsGroup.add(heart);
    }
    this.scene.add(this.heroMiniHeartsGroup);

    // 13. Floating Ambient 3D Sky Lanterns across the entire romantic sky
    const lanternCount = this.isMobile ? 14 : 24;
    const lanternColors = [0xffc98b, 0xf7a8b8, 0xf6dca6, 0xffd1a8, 0xd8b4fe];
    for (let i = 0; i < lanternCount; i++) {
      const col = lanternColors[i % lanternColors.length];
      const parts = createSkyLantern(col, glowTex, 0.65 + (i % 4) * 0.16);
      parts.group.position.set(
        (Math.random() - 0.5) * 46,
        -6 + Math.random() * 26,
        4 - (i / lanternCount) * 245 - Math.random() * 14
      );
      this.scene.add(parts.group);
      this.skyLanterns.push({
        parts,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.42 + Math.random() * 0.38,
        sway: Math.random() * Math.PI * 2,
        minY: -7,
        maxY: 22,
        userLaunched: false,
      });
    }

    // 14. Distant Ambient 3D Hot Air Balloons drifting gracefully
    const ambientBalloonThemes: [number, number][] = [
      [0xd88394, 0xf6dca6], // rose dusk & champagne
      [0x9e78c8, 0xfad7de], // violet & blush
      [0xe6a9a1, 0xfff0d4], // peach gold & ivory
      [0xc78aa8, 0xd8b4fe], // mauve & lavender
      [0xf0b6ad, 0xf6dca6], // rose gold & gold
      [0x8fa8e0, 0xfad7de], // twilight blue & blush
    ];
    const ambientCount = this.isMobile ? 4 : 6;
    for (let i = 0; i < ambientCount; i++) {
      const [pCol, aCol] = ambientBalloonThemes[i % ambientBalloonThemes.length];
      const baseScale = 0.62 + (i % 3) * 0.2;
      const parts = createHotAirBalloon({
        primaryColor: pCol,
        accentColor: aCol,
        glowTex,
        maxAnisotropy: maxAniso,
        scale: baseScale,
      });
      parts.group.position.set(
        (i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 5.5),
        -3 + Math.random() * 14,
        -20 - i * 38
      );
      this.scene.add(parts.group);
      this.hotAirBalloons.push({
        parts,
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.28 + Math.random() * 0.18,
        vz: 0,
        sway: Math.random() * Math.PI * 2,
        baseScale,
        minY: -6,
        maxY: 20,
        userLaunched: false,
      });
    }

    // 15. Rising Twinkling Rose-Gold Fairy Dust Motes across the entire journey
    const dustCount = this.isMobile ? 120 : 240;
    const dPos = new Float32Array(dustCount * 3);
    const dCol = new Float32Array(dustCount * 3);
    this.fairyDustSpeed = new Float32Array(dustCount);
    const dPalette = [0xf6dca6, 0xfad7de, 0xf0b6ad, 0xd8b4fe, 0xffffff];
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 38;
      dPos[i * 3 + 1] = -8 + Math.random() * 24;
      dPos[i * 3 + 2] = 10 - Math.random() * 260;
      this.fairyDustSpeed[i] = 0.28 + Math.random() * 0.52;
      _color.setHex(dPalette[i % dPalette.length]);
      dCol[i * 3] = _color.r;
      dCol[i * 3 + 1] = _color.g;
      dCol[i * 3 + 2] = _color.b;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    this.fairyDustPoints = new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({
        size: 0.36,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.fairyDustPoints.frustumCulled = false;
    this.scene.add(this.fairyDustPoints);
  }

  private initStarlightAtmosphere(starTex: THREE.CanvasTexture) {
    // Gentle drifting starlight rain motes spanning the camera corridor
    this.starRainCount = this.isMobile ? 220 : 420;
    const pos = new Float32Array(this.starRainCount * 3);
    const col = new Float32Array(this.starRainCount * 3);
    this.starRainVel = new Float32Array(this.starRainCount * 2);
    const palette = [0xfff5e4, 0xf6d2dc, 0xf6dca6, 0xcad9ff, 0xe8d4ff];
    for (let i = 0; i < this.starRainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 1] = -8 + Math.random() * 44;
      pos[i * 3 + 2] = 24 - Math.random() * 290;
      this.starRainVel[i * 2] = -0.35 - Math.random() * 0.55; // gentle horizontal drift
      this.starRainVel[i * 2 + 1] = -1.6 - Math.random() * 2.1; // soft falling speed
      _color.setHex(palette[i % palette.length]);
      const dim = 0.5 + Math.random() * 0.5;
      col[i * 3] = _color.r * dim;
      col[i * 3 + 1] = _color.g * dim;
      col[i * 3 + 2] = _color.b * dim;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.starRainPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.62,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.starRainPoints.frustumCulled = false;
    this.scene.add(this.starRainPoints);

    // Shooting star streaks (2 vertices per line segment)
    this.shootingLinePos = new Float32Array(this.maxShootingStars * 6);
    this.shootingLineCol = new Float32Array(this.maxShootingStars * 6);
    for (let i = 0; i < this.maxShootingStars * 6; i++) {
      this.shootingLinePos[i] = -999;
    }
    this.shootingLineGeo = new THREE.BufferGeometry();
    this.shootingLineGeo.setAttribute('position', new THREE.BufferAttribute(this.shootingLinePos, 3));
    this.shootingLineGeo.setAttribute('color', new THREE.BufferAttribute(this.shootingLineCol, 3));
    this.shootingLines = new THREE.LineSegments(
      this.shootingLineGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.shootingLines.frustumCulled = false;
    this.scene.add(this.shootingLines);
  }

  public setStarlightEnabled(enabled: boolean) {
    this.starlightEnabled = enabled;
    if (this.starRainPoints) {
      this.starRainPoints.visible = enabled;
    }
    if (this.shootingLines) {
      this.shootingLines.visible = enabled;
    }
    if (enabled) {
      this.spawnShootingStar();
    }
  }

  public spawnShootingStar() {
    if (this.shootingStars.length >= this.maxShootingStars) return;
    const baseZ = this.cameraPos.z - 28 - Math.random() * 44;
    const startX = this.cameraPos.x + 12 + Math.random() * 34;
    const startY = this.cameraPos.y + 10 + Math.random() * 18;
    const palette = [0xfff4df, 0xfad7de, 0xf6dca6, 0xcad9ff];
    const speed = 26 + Math.random() * 14;
    this.shootingStars.push({
      x: startX,
      y: startY,
      z: baseZ,
      vx: -speed * 0.86,
      vy: -speed * 0.46,
      vz: 2.2,
      length: 5.5 + Math.random() * 4.5,
      life: 0,
      maxLife: 1.05 + Math.random() * 0.65,
      color: new THREE.Color(palette[Math.floor(Math.random() * palette.length)]),
    });
  }

  private buildLoveGarden(
    blossomColors: string[],
    glowTex: THREE.CanvasTexture,
    moonTex: THREE.CanvasTexture
  ) {
    const gardenGroup = new THREE.Group();
    gardenGroup.position.set(0, 0, -98);
    this.scene.add(gardenGroup);

    // Soft rolling midnight bank around a calm reflective lake
    const groundGeo = new THREE.CylinderGeometry(28, 34, 2, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0c0f22,
      roughness: 0.92,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -1.02;
    ground.receiveShadow = true;
    gardenGroup.add(ground);

    // Magical reflective lake offset slightly on Y to prevent Z-fighting
    const lakeGeo = new THREE.CircleGeometry(10.5, 48);
    this.gardenWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1030,
      emissive: 0x16123a,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const lake = new THREE.Mesh(lakeGeo, this.gardenWaterMat);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(0, 0.02, -2.5);
    gardenGroup.add(lake);

    // Moon above the garden horizon reflecting on the lake
    const gardenMoon = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 32, 32),
      new THREE.MeshStandardMaterial({
        map: moonTex,
        emissive: 0xf4dfbf,
        emissiveIntensity: 0.65,
        roughness: 0.8,
      })
    );
    gardenMoon.position.set(0, 12.5, -24);
    gardenGroup.add(gardenMoon);
    const gMoonGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xf4dfbf,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    gMoonGlow.scale.set(14, 14, 1);
    gardenMoon.add(gMoonGlow);

    // Warm rose-pink garden lights
    const gLight = new THREE.PointLight(0xf6b8cc, 22, 30, 1.4);
    gLight.position.set(0, 4.5, 2.5);
    gardenGroup.add(gLight);

    const gRim = new THREE.PointLight(0xf2d49d, 16, 28, 1.4);
    gRim.position.set(-8, 5, -8);
    gardenGroup.add(gRim);

    // Gnarled cherry blossom trees framing the sanctuary
    const treePlacements = [
      { x: -8.6, z: -2.2, scale: 1.15, seed: 2, rot: 0.4 },
      { x: 8.8, z: -3.5, scale: 1.05, seed: 5, rot: -1.1 },
      { x: -6.2, z: -12.5, scale: 1.25, seed: 9, rot: 2.1 },
      { x: 6.8, z: -13.2, scale: 1.18, seed: 13, rot: -2.4 },
    ];
    for (const tp of treePlacements) {
      const tree = createCherryBlossomTree(tp.seed, tp.scale);
      tree.position.set(tp.x, 0, tp.z);
      tree.rotation.y = tp.rot;
      gardenGroup.add(tree);
    }

    // 8 Interactive Glowing Flowers arranged along a gentle crescent beside the lake
    const flowerPositions: [number, number][] = [
      [-5.6, 5.2],
      [-3.4, 6.2],
      [-1.2, 6.8],
      [1.3, 6.7],
      [3.5, 6.1],
      [5.7, 5.1],
      [-7.2, 2.2],
      [7.1, 2.3],
    ];
    for (let i = 0; i < Math.min(8, blossomColors.length); i++) {
      const f = createInteractiveFlower(blossomColors[i], i, glowTex);
      f.group.position.set(flowerPositions[i][0], 0, flowerPositions[i][1]);
      f.group.scale.setScalar(1.05);
      gardenGroup.add(f.group);
      this.flowers.push(f);
    }

    // Golden floating fireflies
    const ffCount = this.isMobile ? 75 : 140;
    const ffPos = new Float32Array(ffCount * 3);
    this.fireflyBase = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = 0.6 + Math.random() * 6.5;
      const z = (Math.random() - 0.5) * 20;
      ffPos[i * 3] = x;
      ffPos[i * 3 + 1] = y;
      ffPos[i * 3 + 2] = z;
      this.fireflyBase[i * 3] = x;
      this.fireflyBase[i * 3 + 1] = y;
      this.fireflyBase[i * 3 + 2] = z;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflies = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({
        size: 0.42,
        map: glowTex,
        color: 0xf7d894,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    gardenGroup.add(this.fireflies);

    // Cute glowing 3D butterflies fluttering above the Moonlit Love Garden
    const bfColors = [0xfad7de, 0xf6dca6, 0xd8b4fe, 0xffb3c6, 0xbfe0ff];
    const bfCount = this.isMobile ? 5 : 9;
    for (let i = 0; i < bfCount; i++) {
      const base = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        2.0 + Math.random() * 3.0,
        -2 + (Math.random() - 0.5) * 10
      );
      const bf = createButterflyParts(bfColors[i % bfColors.length], i + 1, base);
      gardenGroup.add(bf.group);
      this.butterflies.push(bf);
    }
  }

  private buildFireworksSkyline(maxAniso: number, starTex: THREE.CanvasTexture) {
    this.fireworksGroup = new THREE.Group();
    this.fireworksGroup.position.set(0, 0, -162);
    this.scene.add(this.fireworksGroup);

    // Calm dark harbor water plane reflecting city glow and fireworks
    this.harborWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0x050819,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
    });
    const harbor = new THREE.Mesh(new THREE.PlaneGeometry(140, 80), this.harborWaterMat);
    harbor.rotation.x = -Math.PI / 2;
    harbor.position.set(0, 0, 12);
    this.fireworksGroup.add(harbor);

    // Build 34 architectural city skyline towers with procedural lit windows
    const windowTextures = [
      createBuildingWindowTexture(1, maxAniso),
      createBuildingWindowTexture(2, maxAniso),
      createBuildingWindowTexture(3, maxAniso),
    ];
    this.textures.push(...windowTextures);

    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0b0d22, roughness: 0.85, metalness: 0.25 });
    const spireMat = new THREE.MeshStandardMaterial({ color: 0x2e2a4a, emissive: 0xe6a9a1, emissiveIntensity: 0.45 });

    const count = 34;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = (t - 0.5) * 86 + (Math.sin(i * 4.1) * 1.1);
      const centerFactor = 1 - Math.abs(t - 0.5) * 1.45;
      const h = Math.max(3.5, (5 + Math.abs(Math.sin(i * 2.7)) * 13) * Math.max(0.55, centerFactor + 0.35));
      const w = 2.0 + (i % 4) * 0.72;
      const d = 2.2 + (i % 3) * 0.8;
      const z = -6 - (i % 3) * 3.8;

      const mat = new THREE.MeshStandardMaterial({
        map: windowTextures[i % windowTextures.length],
        emissiveMap: windowTextures[i % windowTextures.length],
        emissive: 0xffdcb0,
        emissiveIntensity: 0.65,
        roughness: 0.65,
        metalness: 0.35,
      });

      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      b.position.set(x, h * 0.5, z);
      this.fireworksGroup.add(b);

      // Architectural crown setback on taller buildings
      if (h > 10.5) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 1.4, d * 0.62), roofMat);
        crown.position.set(x, h + 0.7, z);
        this.fireworksGroup.add(crown);
        if (i % 2 === 0) {
          const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 2.8, 6), spireMat);
          spire.position.set(x, h + 2.8, z);
          this.fireworksGroup.add(spire);
        }
      }
    }

    // Soft ambient skyline glow
    const skyLight = new THREE.PointLight(0xe6a9a1, 18, 60, 1.4);
    skyLight.position.set(0, 14, 14);
    this.fireworksGroup.add(skyLight);

    // Fireworks particle system buffer
    this.fwPositions = new Float32Array(this.maxFwParticles * 3);
    this.fwColors = new Float32Array(this.maxFwParticles * 3);
    this.fwGeometry = new THREE.BufferGeometry();
    this.fwGeometry.setAttribute('position', new THREE.BufferAttribute(this.fwPositions, 3));
    this.fwGeometry.setAttribute('color', new THREE.BufferAttribute(this.fwColors, 3));
    this.fwPoints = new THREE.Points(
      this.fwGeometry,
      new THREE.PointsMaterial({
        size: 1.08,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.fwPoints.frustumCulled = false;
    this.fireworksGroup.add(this.fwPoints);
    this.rocketGeo = new THREE.SphereGeometry(0.22, 8, 8);
  }

  private buildSurpriseStage(glowTex: THREE.CanvasTexture, starTex: THREE.CanvasTexture) {
    const stage = new THREE.Group();
    stage.position.set(0, 0, -236);
    this.scene.add(stage);

    // Velvet reflective circular pedestal
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.9, 0.36, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f0e25,
        metalness: 0.45,
        roughness: 0.28,
        clearcoat: 0.8,
      })
    );
    pedestal.position.y = -0.18;
    pedestal.receiveShadow = true;
    stage.add(pedestal);

    // Subtle champagne gold perimeter ring
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.22, 0.035, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0xf2d49d,
        emissive: 0xb6813e,
        emissiveIntensity: 0.35,
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.01;
    stage.add(trimRing);

    const spot = new THREE.PointLight(0xffd6b0, 26, 22, 1.4);
    spot.position.set(0, 5.2, 3.8);
    stage.add(spot);

    const rim = new THREE.PointLight(0xe49db9, 14, 18, 1.5);
    rim.position.set(-4, 3.5, -3.5);
    stage.add(rim);

    this.giftBox = createCompositeGiftBox(glowTex);
    this.giftBox.group.position.set(0, 0, 0);
    stage.add(this.giftBox.group);

    // Golden particle fountain when gift box opens
    const cCount = 220;
    const cPos = new Float32Array(cCount * 3);
    const cCol = new Float32Array(cCount * 3);
    this.giftConfettiVel = new Float32Array(cCount * 3);
    const palette = [0xf2d49d, 0xf6ced6, 0xe6a9a1, 0xffffff, 0xc8a4ff];
    for (let i = 0; i < cCount; i++) {
      cPos[i * 3] = 0;
      cPos[i * 3 + 1] = -99;
      cPos[i * 3 + 2] = 0;
      _color.setHex(palette[i % palette.length]);
      cCol[i * 3] = _color.r;
      cCol[i * 3 + 1] = _color.g;
      cCol[i * 3 + 2] = _color.b;
    }
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
    this.giftConfettiMesh = new THREE.Points(
      cGeo,
      new THREE.PointsMaterial({
        size: 0.48,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.giftConfettiMesh.frustumCulled = false;
    stage.add(this.giftConfettiMesh);

    // Orbiting miniature rose-gold hearts around the gift pedestal
    this.surpriseMiniHeartsGroup = new THREE.Group();
    this.surpriseMiniHeartsGroup.position.set(0, 1.4, 0);
    const sMiniPalette = [0xf6b2c6, 0xf6dca6, 0xd8b4fe, 0xfad7de, 0xf2d49d, 0xf49bb4];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const mh = createMiniHeartMesh(sMiniPalette[i % sMiniPalette.length], 0.19);
      mh.position.set(Math.cos(a) * 3.3, Math.sin(a * 2) * 0.55, Math.sin(a) * 3.3);
      this.surpriseMiniHeartsGroup.add(mh);
    }
    stage.add(this.surpriseMiniHeartsGroup);
  }

  private initUiBurstPool(starTex: THREE.CanvasTexture) {
    this.uiBurstLife = new Float32Array(this.maxUiBurst);
    this.uiBurstPos = new Float32Array(this.maxUiBurst * 3);
    this.uiBurstVel = new Float32Array(this.maxUiBurst * 3);
    this.uiBurstCol = new Float32Array(this.maxUiBurst * 3);
    for (let i = 0; i < this.maxUiBurst; i++) {
      this.uiBurstPos[i * 3 + 1] = -999;
    }
    this.uiBurstGeo = new THREE.BufferGeometry();
    this.uiBurstGeo.setAttribute('position', new THREE.BufferAttribute(this.uiBurstPos, 3));
    this.uiBurstGeo.setAttribute('color', new THREE.BufferAttribute(this.uiBurstCol, 3));
    this.uiBurstPoints = new THREE.Points(
      this.uiBurstGeo,
      new THREE.PointsMaterial({
        size: 0.56,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.uiBurstPoints.frustumCulled = false;
    this.scene.add(this.uiBurstPoints);
  }

  // Public Controls
  public enterUniverse() {
    if (this.hasEntered) return;
    this.hasEntered = true;
    this.spawnCameraBurst(90, 0xf2d49d);
    this.spawnCameraBurst(60, 0xf6a9bc);

    this.cameraZoomOverride = true;
    const target = SECTION_CAMERAS.home;
    gsap.to(this.openingHeart.group.scale, {
      x: 1.55,
      y: 1.55,
      z: 1.55,
      duration: 0.65,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(this.openingHeart.group.scale, {
          x: 0.001,
          y: 0.001,
          z: 0.001,
          duration: 0.75,
          ease: 'power2.in',
          onComplete: () => {
            this.openingHeart.group.visible = false;
          },
        });
      },
    });

    gsap.to(this.heroHeartA.group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 1.4,
      delay: 0.55,
      ease: 'elastic.out(1, 0.7)',
    });
    gsap.to(this.heroHeartB.group.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 1.4,
      delay: 0.7,
      ease: 'elastic.out(1, 0.7)',
    });

    gsap.to(this.cameraPos, {
      x: target.pos[0],
      y: target.pos[1],
      z: target.pos[2],
      duration: 1.9,
      ease: 'power3.inOut',
      onComplete: () => {
        this.cameraZoomOverride = false;
      },
    });
    gsap.to(this.cameraLook, {
      x: target.look[0],
      y: target.look[1],
      z: target.look[2],
      duration: 1.9,
      ease: 'power3.inOut',
    });
    this.targetPos.set(...target.pos);
    this.targetLook.set(...target.look);
  }

  public setSection(section: SectionId) {
    this.currentSection = section;
    if (!this.hasEntered) return;
    const target = SECTION_CAMERAS[section];
    this.targetPos.set(...target.pos);
    this.targetLook.set(...target.look);

    if (section === 'fireworks') {
      this.launchFirework(undefined, Math.random() < 0.45);
    }
  }

  public setReducedMotion(enabled: boolean) {
    this.reducedMotion = enabled;
  }

  public setHighlightedFlower(index: number) {
    this.flowerHighlightIdx = index;
    if (index >= 0 && this.flowers[index]) {
      const f = this.flowers[index];
      f.group.getWorldPosition(_vec3);
      this.spawnWorldBurst(_vec3.x, _vec3.y + 1.4, _vec3.z, 26, 0xf6ced6);
    }
  }

  public setGiftOpened(opened: boolean) {
    if (opened && !this.giftOpened) {
      this.triggerGiftConfetti();
    }
    this.giftOpened = opened;
  }

  public releaseSkyLantern(colorHex = 0xffc98b) {
    const parts = createSkyLantern(colorHex, this.glowTexRef, 0.92);
    _vec3.copy(this.cameraLook).sub(this.cameraPos).normalize();
    _vec3B.copy(this.cameraPos).addScaledVector(_vec3, 11.5);
    parts.group.position.set(
      _vec3B.x + (Math.random() - 0.5) * 4.5,
      this.cameraPos.y - 3.6,
      _vec3B.z + (Math.random() - 0.5) * 2.5
    );
    this.scene.add(parts.group);
    this.spawnWorldBurst(parts.group.position.x, parts.group.position.y + 1.1, parts.group.position.z, 22, colorHex);
    this.skyLanterns.push({
      parts,
      vx: (Math.random() - 0.5) * 0.55,
      vy: 1.55 + Math.random() * 0.45,
      sway: Math.random() * Math.PI * 2,
      minY: -99,
      maxY: this.cameraPos.y + 24,
      userLaunched: true,
    });
    // Cap user lanterns so memory stays super light
    if (this.skyLanterns.length > 42) {
      const idx = this.skyLanterns.findIndex((l) => l.userLaunched);
      if (idx >= 0) {
        const removed = this.skyLanterns.splice(idx, 1)[0];
        this.scene.remove(removed.parts.group);
      }
    }
  }

  private disposeHotAirBalloon(parts: HotAirBalloonParts) {
    this.scene.remove(parts.group);
    parts.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      } else if (obj instanceof THREE.Sprite) {
        obj.material.dispose();
      }
    });
    parts.textures.forEach((t) => t.dispose());
  }

  public releaseHotAirBalloon(options: {
    primaryColor?: number;
    accentColor?: number;
    wishText?: string;
    scale?: number;
  }) {
    const primaryColor = options.primaryColor ?? 0xd88394;
    const accentColor = options.accentColor ?? 0xf6dca6;
    const baseScale = options.scale ?? 0.96;
    const parts = createHotAirBalloon({
      primaryColor,
      accentColor,
      glowTex: this.glowTexRef,
      maxAnisotropy: this.maxAnisoRef,
      scale: baseScale * 0.25,
      wishText: options.wishText,
    });

    _vec3.copy(this.cameraLook).sub(this.cameraPos).normalize();
    _vec3B.copy(this.cameraPos).addScaledVector(_vec3, 13.5);
    parts.group.position.set(
      _vec3B.x + (Math.random() - 0.5) * 4.2,
      this.cameraPos.y - 4.4,
      _vec3B.z + (Math.random() - 0.5) * 1.6
    );
    this.scene.add(parts.group);

    // Smooth scale-in blossom as burner ignites
    gsap.to(parts.group.scale, {
      x: baseScale,
      y: baseScale,
      z: baseScale,
      duration: 1.05,
      ease: 'back.out(1.4)',
    });

    // Warm ignition sparkle burst right beneath the burner
    this.spawnWorldBurst(
      parts.group.position.x,
      parts.group.position.y + 0.9,
      parts.group.position.z,
      34,
      0xf6dca6
    );
    this.spawnWorldBurst(
      parts.group.position.x,
      parts.group.position.y + 1.4,
      parts.group.position.z,
      20,
      primaryColor
    );

    if (this.starlightEnabled) {
      this.spawnShootingStar();
    }

    this.hotAirBalloons.push({
      parts,
      vx: (Math.random() - 0.5) * 0.42,
      vy: 0.92 + Math.random() * 0.28,
      vz: -0.35 - Math.random() * 0.25,
      sway: Math.random() * Math.PI * 2,
      baseScale,
      minY: -99,
      maxY: this.cameraPos.y + 24,
      userLaunched: true,
    });

    // Keep total user-launched balloons bounded for smooth 60fps performance
    if (this.hotAirBalloons.length > 18) {
      const idx = this.hotAirBalloons.findIndex((b) => b.userLaunched);
      if (idx >= 0) {
        const removed = this.hotAirBalloons.splice(idx, 1)[0];
        this.disposeHotAirBalloon(removed.parts);
      }
    }
  }

  public triggerLoveShower() {
    this.spawnCameraBurst(55, 0xf6a9bc);
    this.spawnCameraBurst(45, 0xf6dca6);
    this.releaseSkyLantern(0xf7a8b8);
    window.setTimeout(() => this.releaseSkyLantern(0xf6dca6), 240);
    if (this.starlightEnabled) {
      for (let i = 0; i < 3; i++) {
        window.setTimeout(() => this.spawnShootingStar(), i * 260);
      }
    }
    if (this.currentSection === 'fireworks') {
      this.launchGrandFinale('heart');
    }
  }

  public setMagicMood(mood: SkyMood) {
    if (mood === 'champagne') {
      this.targetBgColor.setHex(0x0b0714);
      this.targetFogColor.setHex(0x160e20);
    } else if (mood === 'aurora') {
      this.targetBgColor.setHex(0x060a1c);
      this.targetFogColor.setHex(0x111534);
    } else {
      this.targetBgColor.setHex(0x050510);
      this.targetFogColor.setHex(0x070718);
    }
    this.spawnCameraBurst(26, mood === 'champagne' ? 0xf6dca6 : mood === 'aurora' ? 0x99d6ff : 0xf6a9bc);
  }

  private triggerGiftConfetti() {
    this.giftConfettiActive = true;
    const pos = (this.giftConfettiMesh.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    const count = pos.length / 3;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.9;
      pos[i * 3 + 1] = 1.4 + Math.random() * 0.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 4.2;
      this.giftConfettiVel[i * 3] = Math.cos(angle) * speed;
      this.giftConfettiVel[i * 3 + 1] = 3.8 + Math.random() * 5.2;
      this.giftConfettiVel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    this.giftConfettiMesh.geometry.getAttribute('position').needsUpdate = true;
  }

  public launchFirework(localX?: number, forceHeart?: boolean) {
    if (!this.fireworksGroup) return;
    const x = localX !== undefined ? THREE.MathUtils.clamp(localX, -32, 32) : (Math.random() - 0.5) * 44;
    const z = -8 - Math.random() * 14;
    const color = new THREE.Color(FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)]);
    const isHeart = forceHeart ?? Math.random() < 0.28;
    const mesh = new THREE.Mesh(
      this.rocketGeo,
      new THREE.MeshBasicMaterial({ color })
    );
    mesh.position.set(x, 1.5, z);
    this.fireworksGroup.add(mesh);

    this.rockets.push({
      x,
      y: 1.5,
      z,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 15 + Math.random() * 7.5,
      vz: 0,
      targetY: 16 + Math.random() * 10,
      color,
      isHeart,
      mesh,
    });
  }

  public launchGrandFinale(style: 'classic' | 'heart' | 'finale' = 'finale') {
    if (style === 'heart') {
      [-14, 0, 14].forEach((x, idx) => {
        window.setTimeout(() => this.launchFirework(x, true), idx * 240);
      });
      return;
    }
    if (style === 'classic') {
      [-18, -6, 6, 18].forEach((x, idx) => {
        window.setTimeout(() => this.launchFirework(x, false), idx * 200);
      });
      return;
    }
    const count = this.isMobile ? 7 : 12;
    for (let i = 0; i < count; i++) {
      const x = ((i / (count - 1)) - 0.5) * 46;
      window.setTimeout(() => {
        this.launchFirework(x, i % 3 === 1);
      }, i * 190);
    }
  }

  public spawnCameraBurst(count = 28, colorHex = 0xf2d49d) {
    _vec3.copy(this.cameraLook).sub(this.cameraPos).normalize();
    _vec3B.copy(this.cameraPos).addScaledVector(_vec3, 8.5);
    this.spawnWorldBurst(_vec3B.x, _vec3B.y, _vec3B.z, count, colorHex);
  }

  private spawnWorldBurst(wx: number, wy: number, wz: number, count: number, colorHex: number) {
    _color.setHex(colorHex);
    for (let i = 0; i < count; i++) {
      const idx = this.uiBurstCursor % this.maxUiBurst;
      this.uiBurstCursor += 1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = 1.6 + Math.random() * 4.8;
      this.uiBurstPos[idx * 3] = wx;
      this.uiBurstPos[idx * 3 + 1] = wy;
      this.uiBurstPos[idx * 3 + 2] = wz;
      this.uiBurstVel[idx * 3] = Math.sin(phi) * Math.cos(theta) * spd;
      this.uiBurstVel[idx * 3 + 1] = Math.cos(phi) * spd + 1.2;
      this.uiBurstVel[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
      this.uiBurstCol[idx * 3] = _color.r;
      this.uiBurstCol[idx * 3 + 1] = _color.g;
      this.uiBurstCol[idx * 3 + 2] = _color.b;
      this.uiBurstLife[idx] = 1.0 + Math.random() * 0.8;
    }
  }

  private explodeRocket(r: FireworkRocket) {
    const count = r.isHeart ? 90 : 85;
    for (let i = 0; i < count; i++) {
      if (this.fwParticles.length >= this.maxFwParticles) {
        this.fwParticles.shift();
      }
      let vx = 0;
      let vy = 0;
      let vz = 0;
      if (r.isHeart) {
        // Parametric heart curve explosion in XY sky plane
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const s = 0.42 + Math.random() * 0.08;
        vx = hx * s;
        vy = hy * s;
        vz = (Math.random() - 0.5) * 1.4;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 4.2 + Math.random() * 6.8;
        vx = Math.sin(phi) * Math.cos(theta) * spd;
        vy = Math.cos(phi) * spd;
        vz = Math.sin(phi) * Math.sin(theta) * spd * 0.45;
      }
      const shimmer = 0.85 + Math.random() * 0.25;
      this.fwParticles.push({
        x: r.x,
        y: r.y,
        z: r.z,
        vx,
        vy,
        vz,
        life: 0,
        maxLife: 1.8 + Math.random() * 1.1,
        r: Math.min(1, r.color.r * shimmer),
        g: Math.min(1, r.color.g * shimmer),
        b: Math.min(1, r.color.b * shimmer),
        size: 1,
      });
    }
  }

  private onPointerMove = (e: PointerEvent) => {
    this.mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onClick = (e: MouseEvent) => {
    // Only handle clicks hitting empty canvas backdrop, garden flowers, gift box, or fireworks sky
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, a, input, textarea, [data-ui-modal="true"]')) return;

    _pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    _raycaster.setFromCamera(_pointer, this.camera);

    if (this.currentSection === 'garden' && this.hasEntered) {
      _raycaster.layers.set(1);
      const hits = _raycaster.intersectObjects(this.flowers.map((f) => f.hitProxy), false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.flowerIndex as number;
        this.callbacks.onFlowerClick?.(idx);
        this.setHighlightedFlower(idx);
        return;
      }
    }

    if (this.currentSection === 'surprise' && this.hasEntered) {
      _raycaster.layers.set(2);
      const hits = _raycaster.intersectObject(this.giftBox.hitProxy, false);
      if (hits.length > 0) {
        this.callbacks.onGiftBoxClick?.();
        return;
      }
    }

    if (this.currentSection === 'fireworks' && this.hasEntered) {
      this.launchFirework(_pointer.x * 28, Math.random() < 0.35);
      return;
    }

    if (this.burstCooldown <= 0 && this.hasEntered) {
      this.burstCooldown = 0.2;
      _vec3.set(_pointer.x, _pointer.y, 0.5).unproject(this.camera);
      _vec3.sub(this.camera.position).normalize();
      _vec3B.copy(this.camera.position).addScaledVector(_vec3, 9);
      this.spawnWorldBurst(_vec3B.x, _vec3B.y, _vec3B.z, 14, 0xf6ced6);
    }
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.isMobile = w < 768;
    const aspect = w / Math.max(1, h);
    this.camera.fov = this.computeResponsiveFov(aspect);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const targetDpr = this.isSoftwareGl
      ? 1
      : this.isMobile
        ? Math.min(window.devicePixelRatio, 1.5)
        : Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(targetDpr);
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.paused = true;
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
    } else if (this.paused && !this.disposed) {
      this.paused = false;
      this.clock.getDelta();
      this.tick();
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private bindEvents() {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('click', this.onClick);
    window.addEventListener('resize', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed || this.paused) return;
    this.frameCount++;
    const rawDelta = this.clock.getDelta();
    const dt = Math.min(rawDelta, 0.05);
    const t = this.clock.getElapsedTime();
    const motionScale = this.reducedMotion ? 0.18 : 1;
    const runAmbientStep = !this.isMobile || this.frameCount % 2 === 0;
    const ambientDt = this.isMobile ? dt * 2 : dt;
    const nearGarden = Math.abs(this.cameraPos.z - -98) < 68;
    const nearHarbor = Math.abs(this.cameraPos.z - -162) < 88;
    this.burstCooldown = Math.max(0, this.burstCooldown - dt);

    // Smooth mouse parallax
    this.smoothMouse.x = THREE.MathUtils.damp(this.smoothMouse.x, this.mouseNdc.x, 4, dt);
    this.smoothMouse.y = THREE.MathUtils.damp(this.smoothMouse.y, this.mouseNdc.y, 4, dt);

    // Smooth camera choreography
    if (!this.cameraZoomOverride) {
      const destX = this.hasEntered ? this.targetPos.x : OPENING_CAMERA.pos[0];
      const destY = this.hasEntered ? this.targetPos.y : OPENING_CAMERA.pos[1];
      const aspect = this.camera.aspect || 1;
      const portraitPullback = aspect < 0.85 ? (0.85 - aspect) * 6.5 : 0;
      const destZ =
        (this.hasEntered ? this.targetPos.z : OPENING_CAMERA.pos[2]) + portraitPullback;
      const parallaxAmp = this.currentSection === 'fireworks' ? 1.4 : 0.9;
      this.cameraPos.x = THREE.MathUtils.damp(this.cameraPos.x, destX + this.smoothMouse.x * parallaxAmp * motionScale, 2.8, dt);
      this.cameraPos.y = THREE.MathUtils.damp(this.cameraPos.y, destY + this.smoothMouse.y * parallaxAmp * 0.65 * motionScale, 2.8, dt);
      this.cameraPos.z = THREE.MathUtils.damp(this.cameraPos.z, destZ, 2.8, dt);

      const lkX = this.hasEntered ? this.targetLook.x : OPENING_CAMERA.look[0];
      const lkY = this.hasEntered ? this.targetLook.y : OPENING_CAMERA.look[1];
      const lkZ = this.hasEntered ? this.targetLook.z : OPENING_CAMERA.look[2];
      this.cameraLook.x = THREE.MathUtils.damp(this.cameraLook.x, lkX, 3.2, dt);
      this.cameraLook.y = THREE.MathUtils.damp(this.cameraLook.y, lkY, 3.2, dt);
      this.cameraLook.z = THREE.MathUtils.damp(this.cameraLook.z, lkZ, 3.2, dt);
    }

    this.camera.position.copy(this.cameraPos);
    this.camera.lookAt(this.cameraLook);

    // Animate Opening Heart
    if (this.openingHeart.group.visible) {
      const pulse = 1 + Math.sin(t * 1.9) * 0.045 * motionScale;
      this.openingHeart.core.scale.setScalar(pulse);
      this.openingHeart.group.position.y = 0.35 + Math.sin(t * 1.1) * 0.25 * motionScale;
      this.openingHeart.group.rotation.y = Math.sin(t * 0.45) * 0.28 + this.smoothMouse.x * 0.25;
      this.openingHeart.ringOuter.rotation.z += dt * 0.22 * motionScale;
      this.openingHeart.ringInner.rotation.y -= dt * 0.32 * motionScale;
    }

    // Animate Hero Intertwined Hearts
    if (this.hasEntered) {
      this.heroHeartA.group.rotation.y = Math.sin(t * 0.65) * 0.3 + t * 0.16 * motionScale;
      this.heroHeartA.group.position.y = 0.25 + Math.sin(t * 1.2) * 0.22 * motionScale;
      this.heroHeartA.ringOuter.rotation.z += dt * 0.28 * motionScale;

      this.heroHeartB.group.rotation.y = Math.cos(t * 0.65) * 0.3 - t * 0.14 * motionScale;
      this.heroHeartB.group.position.y = 0.12 + Math.cos(t * 1.15) * 0.22 * motionScale;
      this.heroHeartB.ringInner.rotation.x += dt * 0.24 * motionScale;
    }

    // Gentle starfield & nebula drift
    this.starField.rotation.y = t * 0.004 * motionScale;
    this.nebulaSprites.forEach((sp, i) => {
      sp.material.rotation = Math.sin(t * 0.08 + i) * 0.14;
    });

    // Smooth sky mood transition
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this.targetBgColor, Math.min(1, dt * 1.4));
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.ambientFogColor.lerp(this.targetFogColor, Math.min(1, dt * 1.4));
      this.scene.fog.color.copy(this.ambientFogColor);
    }

    // Orbiting mini hearts around Hero
    if (this.heroMiniHeartsGroup) {
      this.heroMiniHeartsGroup.visible = this.hasEntered;
      this.heroMiniHeartsGroup.rotation.y = t * 0.24 * motionScale;
      this.heroMiniHeartsGroup.children.forEach((child, i) => {
        child.rotation.y = t * 1.15 * motionScale + i;
        child.position.y = Math.sin(t * 1.8 + i * 0.9) * 0.72;
      });
    }

    // Orbiting mini hearts around Gift Box stage
    if (this.surpriseMiniHeartsGroup) {
      this.surpriseMiniHeartsGroup.rotation.y = -t * 0.36 * motionScale;
      const expand = 1 + this.giftOpenProgress * 0.42;
      this.surpriseMiniHeartsGroup.scale.setScalar(expand);
      this.surpriseMiniHeartsGroup.children.forEach((child, i) => {
        child.rotation.y = t * 1.4 * motionScale + i;
        child.position.y = Math.sin(t * 2.1 + i) * 0.48 + this.giftOpenProgress * 0.75;
      });
    }

    // Glowing floating sky lanterns
    for (let i = this.skyLanterns.length - 1; i >= 0; i--) {
      const l = this.skyLanterns[i];
      l.parts.group.position.y += l.vy * dt * (l.userLaunched ? 1 : motionScale);
      l.parts.group.position.x += (l.vx + Math.sin(t * 0.65 + l.sway) * 0.28) * dt * motionScale;
      l.parts.group.rotation.y = Math.sin(t * 0.5 + l.sway) * 0.22;
      l.parts.halo.material.opacity = 0.48 + Math.sin(t * 3.1 + l.sway) * 0.14;
      if (l.parts.group.position.y > l.maxY) {
        if (l.userLaunched) {
          this.scene.remove(l.parts.group);
          this.skyLanterns.splice(i, 1);
        } else {
          l.parts.group.position.y = l.minY;
        }
      }
    }

    // Floating 3D Hot Air Balloons with gentle breeze sway & flickering burner flame
    for (let i = this.hotAirBalloons.length - 1; i >= 0; i--) {
      const b = this.hotAirBalloons[i];
      b.parts.group.position.y += b.vy * dt * (b.userLaunched ? 1 : motionScale);
      b.parts.group.position.x += (b.vx + Math.sin(t * 0.42 + b.sway) * 0.32) * dt * motionScale;
      b.parts.group.position.z += b.vz * dt * (b.userLaunched ? 1 : motionScale);
      b.parts.group.rotation.z = Math.sin(t * 0.52 + b.sway) * 0.055 * motionScale;
      b.parts.group.rotation.y = Math.sin(t * 0.28 + b.sway) * 0.25;

      const flicker = 0.85 + Math.sin(t * 14 + b.sway) * 0.12 + Math.cos(t * 23 + b.sway) * 0.08;
      b.parts.burnerFlame.scale.set(0.95 + flicker * 0.12, flicker, 0.95 + flicker * 0.12);
      b.parts.burnerHalo.material.opacity = 0.58 + flicker * 0.26;
      b.parts.envelopeMat.emissiveIntensity = 0.54 + flicker * 0.26;

      if (b.parts.group.position.y > b.maxY) {
        if (b.userLaunched) {
          this.disposeHotAirBalloon(b.parts);
          this.hotAirBalloons.splice(i, 1);
        } else {
          b.parts.group.position.y = b.minY;
        }
      }
    }

    // Glowing butterflies fluttering inside Love Garden (skip when camera is far away)
    if (nearGarden) {
      for (const bf of this.butterflies) {
        const a = t * bf.speed * motionScale + bf.phase;
        bf.group.position.x = bf.basePos.x + Math.sin(a) * bf.radius;
        bf.group.position.z = bf.basePos.z + Math.sin(a * 2) * (bf.radius * 0.55);
        bf.group.position.y = bf.basePos.y + Math.sin(a * 2.6) * 0.55;
        bf.group.rotation.y = Math.cos(a) * 0.75 + Math.PI * 0.5;
        const flap = Math.sin(t * 14 + bf.phase) * 0.72;
        bf.leftWing.rotation.y = Math.PI - flap;
        bf.rightWing.rotation.y = flap;
      }
    }

    // Gentle rising twinkling fairy dust (halved CPU upload rate on mobile)
    if (this.fairyDustPoints && runAmbientStep) {
      const fdAttr = this.fairyDustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const fdArr = fdAttr.array as Float32Array;
      for (let i = 0; i < this.fairyDustSpeed.length; i++) {
        let y = fdArr[i * 3 + 1] + this.fairyDustSpeed[i] * ambientDt * motionScale;
        if (y > 16) y = -8;
        fdArr[i * 3 + 1] = y;
        fdArr[i * 3] += Math.sin(t * 0.55 + i) * 0.08 * ambientDt * motionScale;
      }
      fdAttr.needsUpdate = true;
    }

    // Rose petals falling gracefully (halved CPU matrix rebuild rate on mobile)
    if (runAmbientStep) {
      const petalCount = this.petalData.length;
      for (let i = 0; i < petalCount; i++) {
        const p = this.petalData[i];
        p.y -= p.speed * ambientDt * motionScale;
        p.x += Math.sin(t * 0.7 + p.drift * 4) * 0.28 * ambientDt * motionScale;
        if (p.y < -10) p.y = 13;
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(p.rx + t * 0.6 * p.speed * motionScale, p.ry + t * 0.5 * motionScale, p.drift);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        this.petalsMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.petalsMesh.instanceMatrix.needsUpdate = true;
    }

    // Animate Love Garden flowers & fireflies only when near Love Garden
    if (nearGarden) {
      this.flowers.forEach((f, idx) => {
        const isHighlighted = idx === this.flowerHighlightIdx;
        const sway = Math.sin(t * 1.4 + idx * 0.9) * 0.06 * motionScale;
        f.blossomHead.rotation.z = sway;
        f.blossomHead.rotation.y = t * 0.28 * motionScale + idx;
        const targetScale = isHighlighted ? 1.38 : 1.05;
        f.group.scale.x = THREE.MathUtils.damp(f.group.scale.x, targetScale, 5, dt);
        f.group.scale.y = THREE.MathUtils.damp(f.group.scale.y, targetScale, 5, dt);
        f.group.scale.z = THREE.MathUtils.damp(f.group.scale.z, targetScale, 5, dt);
        f.halo.material.opacity = isHighlighted ? 0.95 : 0.55 + Math.sin(t * 2 + idx) * 0.14;
      });

      if (runAmbientStep) {
        const ffAttr = this.fireflies.geometry.getAttribute('position') as THREE.BufferAttribute;
        const ffArr = ffAttr.array as Float32Array;
        for (let i = 0; i < ffArr.length / 3; i++) {
          ffArr[i * 3] = this.fireflyBase[i * 3] + Math.sin(t * 0.7 + i * 1.3) * 0.65 * motionScale;
          ffArr[i * 3 + 1] = this.fireflyBase[i * 3 + 1] + Math.cos(t * 0.9 + i * 1.7) * 0.55 * motionScale;
        }
        ffAttr.needsUpdate = true;
      }

      // Water shimmer
      this.gardenWaterMat.roughness = 0.08 + Math.sin(t * 1.2) * 0.015;
    }

    if (nearHarbor) {
      this.harborWaterMat.roughness = 0.14 + Math.cos(t * 1.0) * 0.02;
    }

    // Fireworks Simulation
    if (this.currentSection === 'fireworks') {
      this.autoFireworkTimer -= dt;
      if (this.autoFireworkTimer <= 0) {
        this.launchFirework();
        this.autoFireworkTimer = 0.95 + Math.random() * 1.1;
      }
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.z += r.vz * dt;
      r.vy -= 4.2 * dt;
      r.mesh.position.set(r.x, r.y, r.z);

      // Trail spark
      if (this.fwParticles.length < this.maxFwParticles) {
        this.fwParticles.push({
          x: r.x,
          y: r.y,
          z: r.z,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -1.2,
          vz: 0,
          life: 0,
          maxLife: 0.35,
          r: 1,
          g: 0.88,
          b: 0.65,
          size: 0.7,
        });
      }

      if (r.y >= r.targetY || r.vy <= 1.2) {
        this.explodeRocket(r);
        this.fireworksGroup.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rockets.splice(i, 1);
      }
    }

    for (let i = this.fwParticles.length - 1; i >= 0; i--) {
      const p = this.fwParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fwParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 3.1 * dt;
      p.vx *= 0.985;
      p.vz *= 0.985;
    }

    const hasFwParticles = this.fwParticles.length > 0;
    if (hasFwParticles || this.fwWasDirty) {
      for (let i = 0; i < this.maxFwParticles; i++) {
        if (i < this.fwParticles.length) {
          const p = this.fwParticles[i];
          const fade = Math.max(0, 1 - p.life / p.maxLife);
          this.fwPositions[i * 3] = p.x;
          this.fwPositions[i * 3 + 1] = p.y;
          this.fwPositions[i * 3 + 2] = p.z;
          this.fwColors[i * 3] = p.r * fade;
          this.fwColors[i * 3 + 1] = p.g * fade;
          this.fwColors[i * 3 + 2] = p.b * fade;
        } else {
          this.fwPositions[i * 3 + 1] = -999;
        }
      }
      this.fwGeometry.getAttribute('position').needsUpdate = true;
      this.fwGeometry.getAttribute('color').needsUpdate = true;
      this.fwWasDirty = hasFwParticles;
    }

    // Gift Box Opening Kinematics
    const openTarget = this.giftOpened ? 1 : 0;
    this.giftOpenProgress = THREE.MathUtils.damp(this.giftOpenProgress, openTarget, 3.6, dt);
    this.giftBox.lidPivot.rotation.x = -this.giftOpenProgress * 2.05;
    const hScale = Math.max(0.001, this.giftOpenProgress * 1.15);
    this.giftBox.innerHeart.group.scale.setScalar(hScale);
    this.giftBox.innerHeart.group.position.y = 0.85 + this.giftOpenProgress * 2.15 + Math.sin(t * 2) * 0.1 * this.giftOpenProgress;
    this.giftBox.innerHeart.group.rotation.y = t * 0.9 * motionScale;
    this.giftBox.innerHeart.ringOuter.rotation.z += dt * 0.45 * motionScale;
    this.giftBox.group.rotation.y = this.giftOpened
      ? Math.sin(t * 0.35) * 0.18
      : Math.sin(t * 0.5) * 0.25 + this.smoothMouse.x * 0.22;

    if (this.giftConfettiActive) {
      const cAttr = this.giftConfettiMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
      const cArr = cAttr.array as Float32Array;
      for (let i = 0; i < cArr.length / 3; i++) {
        cArr[i * 3] += this.giftConfettiVel[i * 3] * dt;
        cArr[i * 3 + 1] += this.giftConfettiVel[i * 3 + 1] * dt;
        cArr[i * 3 + 2] += this.giftConfettiVel[i * 3 + 2] * dt;
        this.giftConfettiVel[i * 3 + 1] -= 4.2 * dt;
        this.giftConfettiVel[i * 3] *= 0.99;
        this.giftConfettiVel[i * 3 + 2] *= 0.99;
        if (cArr[i * 3 + 1] < -1.5) cArr[i * 3 + 1] = -99;
      }
      cAttr.needsUpdate = true;
    }

    // Update UI burst sparkles only when active
    let hasUiBurst = false;
    for (let i = 0; i < this.maxUiBurst; i++) {
      if (this.uiBurstLife[i] <= 0) {
        this.uiBurstPos[i * 3 + 1] = -999;
        continue;
      }
      hasUiBurst = true;
      this.uiBurstLife[i] -= dt;
      this.uiBurstPos[i * 3] += this.uiBurstVel[i * 3] * dt;
      this.uiBurstPos[i * 3 + 1] += this.uiBurstVel[i * 3 + 1] * dt;
      this.uiBurstPos[i * 3 + 2] += this.uiBurstVel[i * 3 + 2] * dt;
      this.uiBurstVel[i * 3 + 1] -= 2.4 * dt;
    }
    if (hasUiBurst || this.uiBurstWasDirty) {
      this.uiBurstGeo.getAttribute('position').needsUpdate = true;
      this.uiBurstGeo.getAttribute('color').needsUpdate = true;
      this.uiBurstWasDirty = hasUiBurst;
    }

    // Gentle starlight rain & shooting stars update
    if (this.starlightEnabled) {
      const srAttr = this.starRainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const srArr = srAttr.array as Float32Array;
      const rainMotion = this.reducedMotion ? 0.3 : 1;
      for (let i = 0; i < this.starRainCount; i++) {
        let x = srArr[i * 3] + this.starRainVel[i * 2] * dt * rainMotion;
        let y = srArr[i * 3 + 1] + this.starRainVel[i * 2 + 1] * dt * rainMotion;
        if (y < -12) {
          y = 32 + Math.random() * 6;
          x = (Math.random() - 0.5) * 90;
        }
        if (x < -48) x = 48;
        srArr[i * 3] = x;
        srArr[i * 3 + 1] = y;
      }
      srAttr.needsUpdate = true;

      this.shootingStarTimer -= dt;
      if (this.shootingStarTimer <= 0) {
        this.spawnShootingStar();
        this.shootingStarTimer = this.reducedMotion
          ? 4.2 + Math.random() * 3.0
          : 1.6 + Math.random() * 2.4;
      }

      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const s = this.shootingStars[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        if (s.life >= s.maxLife) {
          this.shootingStars.splice(i, 1);
        }
      }

      const hasShootingStars = this.shootingStars.length > 0;
      if (hasShootingStars || this.shootingWasDirty) {
        for (let i = 0; i < this.maxShootingStars; i++) {
          const base = i * 6;
          if (i < this.shootingStars.length) {
            const s = this.shootingStars[i];
            const progress = s.life / s.maxLife;
            const fade = Math.sin(progress * Math.PI);
            const dirLen = Math.hypot(s.vx, s.vy, s.vz) || 1;
            const tx = s.x - (s.vx / dirLen) * s.length;
            const ty = s.y - (s.vy / dirLen) * s.length;
            const tz = s.z - (s.vz / dirLen) * s.length;

            // Bright head
            this.shootingLinePos[base] = s.x;
            this.shootingLinePos[base + 1] = s.y;
            this.shootingLinePos[base + 2] = s.z;
            this.shootingLineCol[base] = s.color.r * fade;
            this.shootingLineCol[base + 1] = s.color.g * fade;
            this.shootingLineCol[base + 2] = s.color.b * fade;

            // Fading tail
            this.shootingLinePos[base + 3] = tx;
            this.shootingLinePos[base + 4] = ty;
            this.shootingLinePos[base + 5] = tz;
            this.shootingLineCol[base + 3] = 0;
            this.shootingLineCol[base + 4] = 0;
            this.shootingLineCol[base + 5] = 0;
          } else {
            this.shootingLinePos[base + 1] = -999;
            this.shootingLinePos[base + 4] = -999;
          }
        }
        this.shootingLineGeo.getAttribute('position').needsUpdate = true;
        this.shootingLineGeo.getAttribute('color').needsUpdate = true;
        this.shootingWasDirty = hasShootingStars;
      }
    }

    this.renderer.render(this.scene, this.camera);
    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('click', this.onClick);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);

    this.scene.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Points ||
        obj instanceof THREE.InstancedMesh ||
        obj instanceof THREE.LineSegments
      ) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.hotAirBalloons.forEach((b) => b.parts.textures.forEach((t) => t.dispose()));
    this.hotAirBalloons = [];
    this.textures.forEach((t) => t.dispose());
    this.envRenderTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
