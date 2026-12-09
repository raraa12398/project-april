import * as THREE from 'three';
import { SupplySpotId, TriggerableLifeAction } from '../types/game';
import { buildHumanCharacter, BuiltHumanRig } from './humanCharacterBuilder';
import { createDesktopDisplayTexture, createLivingTvShowTexture } from './proceduralTextures';
import {
  buildDeskNotebookAndPen,
  buildMouseAndPad,
  buildSmartphoneProp,
  buildTumblerProp,
} from './employeeBelongingsModels';
import { buildPlayerScooter, PlayerScooterRig } from './scooterModel';

export interface OutdoorObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface AnimatedRoadCar {
  group: THREE.Group;
  axis: 'x' | 'z';
  dir: 1 | -1;
  laneCoord: number;
  pos: number;
  minPos: number;
  maxPos: number;
  speed: number;
  wheels: THREE.Object3D[];
}

export interface AnimatedOutdoorWalker {
  rig: BuiltHumanRig;
  axis: 'x' | 'z';
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  speed: number;
  t: number;
  dir: 1 | -1;
  phase: number;
  pauseTimer: number;
  isJogger?: boolean;
}

export interface AnimatedOutdoorIdleHuman {
  rig: BuiltHumanRig;
  role: 'painter' | 'vendor' | 'visitor' | 'cafe_guest' | 'commuter' | 'park_bench';
  baseHeadY: number;
  baseLArmX: number;
  baseRArmX: number;
  phase: number;
}

export interface HomeDoorRig {
  leftPivot?: THREE.Group;
  rightPivot?: THREE.Group;
  openAngleLeft: number;
  openAngleRight: number;
}

export interface HouseInteractiveExtras {
  tvScreenMat: THREE.MeshStandardMaterial;
  tvShowTex: THREE.CanvasTexture;
  tvGlowLight: THREE.PointLight;
  showerFxGroup: THREE.Group;
  showerDrops: Array<{ mesh: THREE.Mesh; phase: number; ox: number; oz: number; speed: number }>;
  showerSteams: Array<{ mesh: THREE.Mesh; phase: number; ox: number; oz: number; speed: number }>;
  bedroomWallMats: {
    upper: THREE.MeshStandardMaterial;
    wainscot: THREE.MeshStandardMaterial;
  };
  decorGroups: {
    monstera_plants: THREE.Group;
    aesthetic_lamps: THREE.Group;
    wall_gallery: THREE.Group;
    sofa_cat: THREE.Group;
  };
  aestheticLampLight: THREE.PointLight;
  sofaCatAnim: {
    body: THREE.Object3D;
    tail: THREE.Object3D;
  };
}

export interface OutdoorWorldRefs {
  group: THREE.Group;
  obstacles: OutdoorObstacleBox[];
  cars: AnimatedRoadCar[];
  walkers: AnimatedOutdoorWalker[];
  idleHumans: AnimatedOutdoorIdleHuman[];
  minimarketInteractables: THREE.Object3D[];
  homeInteractables: THREE.Object3D[];
  homeDoorInteractables: THREE.Object3D[];
  homeDoors: Record<'home_front' | 'home_bedroom' | 'home_bathroom', HomeDoorRig>;
  houseRoofGroup: THREE.Group;
  houseSouthWallGroup: THREE.Group;
  houseExtras: HouseInteractiveExtras;
  scooters: PlayerScooterRig[];
  scooterInteractables: THREE.Object3D[];
  streetLampMat: THREE.MeshStandardMaterial;
  houseLights: THREE.PointLight[];
  nightStreetLights: THREE.PointLight[];
}

const RAINBOW_FLOWER_HEX = [
  0xf43f5e, // rose red
  0xfb923c, // marigold orange
  0xfacc15, // sunflower yellow
  0xa855f7, // violet purple
  0xec4899, // hot pink
  0x38bdf8, // sky blue
];

function createAsphaltTexture(maxAnisotropy: number, repeatX = 24, repeatY = 2): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#333a45';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const v = 42 + (i % 24);
    ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSoloCitywalkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#ddd6c9', '#cfc7b8', '#e3ddd1', '#c7bfb0'];
  const step = 64;
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      ctx.fillStyle = colors[(gx + gy * 2) % colors.length];
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
      if ((gx + gy) % 2 === 0) {
        ctx.fillStyle = 'rgba(139, 90, 43, 0.14)';
        ctx.beginPath();
        ctx.moveTo(gx * step + 32, gy * step + 14);
        ctx.lineTo(gx * step + 50, gy * step + 32);
        ctx.lineTo(gx * step + 32, gy * step + 50);
        ctx.lineTo(gx * step + 14, gy * step + 32);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.strokeStyle = '#a89f91';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGentengTexture(maxAnisotropy: number, repeatX = 4, repeatY = 2): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a84324';
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    ctx.fillStyle = row % 2 === 0 ? '#b94d2c' : '#9e3e21';
    ctx.fillRect(0, y, 256, 13);
    ctx.fillStyle = '#6e2712';
    ctx.fillRect(0, y + 13, 256, 3);
    for (let col = 0; col < 16; col++) {
      ctx.fillRect(col * 16 + ((row % 2) * 8), y, 2, 13);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCanopyRoofTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = '#3f4f63';
    ctx.fillRect(x, 0, 8, 256);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 8, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6da35b';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 59) % 256;
    const y = (i * 101) % 256;
    ctx.fillStyle = i % 2 === 0 ? '#79b065' : '#5e924d';
    ctx.fillRect(x, y, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(32, 24);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Clean uniform architectural facade (crisp ice-blue/slate-teal windows with white/slate mullions — never rainbow)
function createSoloFacadeTexture(
  baseHex: string,
  frameHex: string,
  cols: number,
  rows: number,
  maxAnisotropy: number,
  curtainGlass = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (curtainGlass) {
    // Sleek full curtain-wall glass tower facade (cool teal-slate glazing + crisp horizontal spandrels)
    const rowH = 256 / rows;
    const colW = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const gGrad = ctx.createLinearGradient(0, y, 256, y + rowH);
      gGrad.addColorStop(0, baseHex);
      gGrad.addColorStop(0.55, '#1e5f74');
      gGrad.addColorStop(1, '#28768f');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, y + 4, 256, rowH - 8);

      // Subtle diagonal architectural reflection band
      ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
      ctx.fillRect(14, y + 6, 48, rowH - 12);

      // Horizontal spandrel & vertical curtain mullions
      ctx.fillStyle = frameHex;
      ctx.fillRect(0, y, 256, 5);
      for (let c = 1; c < cols; c++) {
        ctx.fillRect(c * colW - 1.5, y, 3, rowH);
      }
    }
  } else {
    // Crisp modern coral/peach/cream/ochre architectural blocks with clean uniform ice-blue window bands
    const cellW = 256 / cols;
    const cellH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      // Subtle floor-slab horizontal band
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(0, r * cellH + cellH - 3, 256, 3);

      for (let c = 0; c < cols; c++) {
        const wx = c * cellW + cellW * 0.13;
        const wy = r * cellH + cellH * 0.2;
        const ww = cellW * 0.74;
        const wh = cellH * 0.56;

        ctx.fillStyle = frameHex;
        ctx.fillRect(wx - 2.5, wy - 2.5, ww + 5, wh + 5);

        const glassGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        glassGrad.addColorStop(0, '#9bd0e4');
        glassGrad.addColorStop(0.55, '#7bbad2');
        glassGrad.addColorStop(1, '#5d9fb8');
        ctx.fillStyle = glassGrad;
        ctx.fillRect(wx, wy, ww, wh);

        // Crisp clean white highlight reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.beginPath();
        ctx.moveTo(wx + 2, wy + 2);
        ctx.lineTo(wx + ww * 0.42, wy + 2);
        ctx.lineTo(wx + 2, wy + wh * 0.6);
        ctx.closePath();
        ctx.fill();

        // Crisp multi-pane mullions
        ctx.fillStyle = frameHex;
        ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.5, ww, 1.5);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSignboardTexture(
  text: string,
  bgHex: string,
  textHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = textHex;
  ctx.font = '700 34px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createLicensePlateTexture(plateCode: string, isPublicBus = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isPublicBus ? '#facc15' : '#0f172a';
  ctx.fillRect(0, 0, 192, 64);
  ctx.strokeStyle = isPublicBus ? '#111827' : '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 186, 58);

  ctx.fillStyle = isPublicBus ? '#111827' : '#f8fafc';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateCode, 96, 30);

  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('08 · 29', 96, 51);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPoliceDoorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);

  // Clean bold "POLICE" text
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 40px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POLICE', 128, 42);

  // Diagonal blue patrol stripes along bottom rocker
  ctx.fillStyle = '#1d4ed8';
  for (let i = 0; i < 6; i++) {
    const sx = 28 + i * 34;
    ctx.beginPath();
    ctx.moveTo(sx, 114);
    ctx.lineTo(sx + 14, 114);
    ctx.lineTo(sx + 26, 78);
    ctx.lineTo(sx + 12, 78);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildJogloRoof(
  w: number,
  d: number,
  baseY: number,
  lowerH: number,
  upperH: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.16, d + 0.9), teakMat);
  eaves.position.y = baseY;
  eaves.castShadow = true;

  const rBase = Math.max(w, d) * 0.72;
  const lower = new THREE.Mesh(new THREE.ConeGeometry(rBase, lowerH, 4), gentengMat);
  lower.rotation.y = Math.PI / 4;
  lower.scale.set((w + 0.7) / rBase, 1, (d + 0.7) / rBase);
  lower.position.y = baseY + lowerH / 2 + 0.04;
  lower.castShadow = true;

  const upper = new THREE.Mesh(new THREE.ConeGeometry(rBase * 0.46, upperH, 4), gentengMat);
  upper.rotation.y = Math.PI / 4;
  upper.scale.set((w * 0.92) / rBase, 1, (d * 0.92) / rBase);
  upper.position.y = baseY + lowerH * 0.62 + upperH / 2;
  upper.castShadow = true;

  const mustaka = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 0.55, 8), brassMat);
  mustaka.position.y = baseY + lowerH * 0.62 + upperH + 0.2;

  g.add(eaves, lower, upper, mustaka);
  return g;
}

function buildLimasanRoof(
  w: number,
  d: number,
  baseY: number,
  h: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(w + 0.75, 0.14, d + 0.75), teakMat);
  eaves.position.y = baseY;
  eaves.castShadow = true;

  const halfD = (d + 0.75) / 2;
  const angle = Math.atan2(h, halfD);
  const slopeLen = Math.hypot(halfD, h);

  for (const dir of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(w + 0.78, 0.12, slopeLen), gentengMat);
    slope.position.set(0, baseY + h / 2 + 0.04, dir * (halfD / 2));
    slope.rotation.x = -dir * angle;
    slope.castShadow = true;
    slope.receiveShadow = true;
    g.add(slope);
  }

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-halfD, 0);
  gableShape.lineTo(halfD, 0);
  gableShape.lineTo(0, h);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.2, bevelEnabled: false });
  const gableMat = new THREE.MeshStandardMaterial({ color: 0xf1e7d6, roughness: 0.8 });
  for (const gx of [-w / 2, w / 2 - 0.2]) {
    const gable = new THREE.Mesh(gableGeo, gableMat);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, baseY + 0.04, 0);
    g.add(gable);
  }

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.18, 0.28), teakMat);
  ridge.position.y = baseY + h + 0.06;
  g.add(eaves, ridge);
  return g;
}

function buildStylizedTree(x: number, z: number, scale = 1, tintIdx = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const hash = Math.abs(Math.round(x * 17 + z * 31)) + tintIdx * 7;
  const species = Math.abs(tintIdx) % 5;
  const jitterScale = scale * (0.9 + (hash % 5) * 0.045);
  g.scale.setScalar(jitterScale);
  g.rotation.y = ((hash % 12) / 12) * Math.PI * 2;

  const barkColors = [0x6b4423, 0x5c3a21, 0x785032, 0x61432b];
  const trunkMat = new THREE.MeshStandardMaterial({
    color: barkColors[hash % barkColors.length],
    roughness: 0.9,
  });
  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.78 })
  );
  baseRing.position.y = 0.07;
  g.add(baseRing);

  if (species === 0) {
    // Species 0: Trembesi / Rain Tree (wide umbrella shade canopy with forked limbs)
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x4b9329, roughness: 0.74 });
    const leafMid = new THREE.MeshStandardMaterial({ color: 0x6cb53e, roughness: 0.7 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 1.8, 10), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;

    const branchA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.95, 8), trunkMat);
    branchA.position.set(0.32, 1.85, 0.14);
    branchA.rotation.z = -0.58;
    branchA.rotation.x = 0.24;

    const branchB = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.9, 8), trunkMat);
    branchB.position.set(-0.34, 1.82, -0.16);
    branchB.rotation.z = 0.56;
    branchB.rotation.x = -0.22;

    const mainCanopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 1), leafDark);
    mainCanopy.position.set(0, 2.52, 0);
    mainCanopy.scale.set(1.48, 0.56, 1.38);
    mainCanopy.castShadow = true;

    const subA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 1), leafMid);
    subA.position.set(0.62, 2.74, 0.26);
    subA.scale.set(1.22, 0.55, 1.12);
    subA.castShadow = true;

    const subB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 1), leafMid);
    subB.position.set(-0.56, 2.68, -0.24);
    subB.scale.set(1.18, 0.54, 1.15);
    subB.castShadow = true;

    g.add(trunk, branchA, branchB, mainCanopy, subA, subB);
  } else if (species === 1) {
    // Species 1: Tabebuia Blossom Tree (Solo flowering pink-sakura or golden-yellow)
    const isGold = hash % 2 === 1;
    const blossomMain = new THREE.MeshStandardMaterial({
      color: isGold ? 0xfacc15 : 0xf472b6,
      roughness: 0.62,
    });
    const blossomSoft = new THREE.MeshStandardMaterial({
      color: isGold ? 0xfef08a : 0xfbcfe8,
      roughness: 0.58,
    });
    const leafAccent = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.74 });

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.72, 9), trunkMat);
    trunk.position.y = 0.86;
    trunk.rotation.z = 0.05;
    trunk.castShadow = true;

    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.88, 7), trunkMat);
    fork.position.set(-0.24, 1.75, 0.14);
    fork.rotation.z = 0.48;

    const cloudA = new THREE.Mesh(new THREE.IcosahedronGeometry(0.96, 1), blossomMain);
    cloudA.position.set(0.18, 2.55, 0);
    cloudA.scale.set(1.25, 0.78, 1.15);
    cloudA.castShadow = true;

    const cloudB = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), blossomSoft);
    cloudB.position.set(-0.48, 2.38, 0.28);
    cloudB.scale.set(1.15, 0.76, 1.05);
    cloudB.castShadow = true;

    const leafBase = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), leafAccent);
    leafBase.position.set(-0.08, 2.05, -0.25);
    leafBase.scale.set(1.2, 0.65, 1.1);

    g.add(trunk, fork, leafBase, cloudA, cloudB);
  } else if (species === 2) {
    // Species 2: Cemara / Tropical Cypress (tall tiered conical evergreen)
    const pineDark = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78 });
    const pineMid = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.74 });
    const pineTip = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.19, 1.55, 9), trunkMat);
    trunk.position.y = 0.78;
    trunk.castShadow = true;

    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.45, 8), pineDark);
    tier1.position.y = 1.75;
    tier1.castShadow = true;

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.3, 8), pineMid);
    tier2.position.y = 2.52;
    tier2.rotation.y = 0.35;
    tier2.castShadow = true;

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.1, 8), pineTip);
    tier3.position.y = 3.22;
    tier3.rotation.y = 0.7;
    tier3.castShadow = true;

    g.add(trunk, tier1, tier2, tier3);
  } else if (species === 3) {
    // Species 3: Palem Raja / Royal Tropical Palm
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x3b8c2a, roughness: 0.66, side: THREE.DoubleSide });
    const palmTipMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.64, side: THREE.DoubleSide });
    const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.85 });

    const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 1.15, 9), palmTrunkMat);
    seg1.position.set(0, 0.58, 0);
    seg1.rotation.z = -0.04;
    seg1.castShadow = true;

    const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.15, 9), palmTrunkMat);
    seg2.position.set(0.05, 1.65, 0.02);
    seg2.rotation.z = -0.06;
    seg2.castShadow = true;

    const crownShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.62, 9), palmLeafMat);
    crownShaft.position.set(0.09, 2.45, 0.03);
    crownShaft.castShadow = true;

    const frondCount = 6;
    for (let f = 0; f < frondCount; f++) {
      const angle = (f / frondCount) * Math.PI * 2;
      const frondGroup = new THREE.Group();
      frondGroup.position.set(0.09, 2.72, 0.03);
      frondGroup.rotation.y = angle;

      const bladeA = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.05, 0.95),
        f % 2 === 0 ? palmLeafMat : palmTipMat
      );
      bladeA.position.set(0, 0.16, 0.48);
      bladeA.rotation.x = -0.28;
      bladeA.castShadow = true;

      const bladeTip = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.72, 4),
        f % 2 === 0 ? palmTipMat : palmLeafMat
      );
      bladeTip.position.set(0, 0.04, 1.12);
      bladeTip.rotation.x = Math.PI * 0.66;
      bladeTip.scale.set(1.1, 1, 0.25);

      frondGroup.add(bladeA, bladeTip);
      g.add(frondGroup);
    }

    g.add(seg1, seg2, crownShaft);
  } else {
    // Species 4: Ketapang Kencana / Pagoda Tiered Shade Tree
    const tierLeafA = new THREE.MeshStandardMaterial({ color: 0x5ba332, roughness: 0.72 });
    const tierLeafB = new THREE.MeshStandardMaterial({ color: 0x7ac447, roughness: 0.68 });
    const tierLeafC = new THREE.MeshStandardMaterial({ color: 0x92d656, roughness: 0.66 });

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 2.95, 9), trunkMat);
    trunk.position.y = 1.48;
    trunk.castShadow = true;

    const disc1 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.28, 0.28, 12), tierLeafA);
    disc1.position.y = 1.75;
    disc1.castShadow = true;

    const disc2 = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.98, 0.26, 12), tierLeafB);
    disc2.position.y = 2.42;
    disc2.castShadow = true;

    const disc3 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.64, 0.24, 12), tierLeafC);
    disc3.position.y = 3.0;
    disc3.castShadow = true;

    g.add(trunk, disc1, disc2, disc3);
  }

  return g;
}

function buildOutdoorFlowerPlanter(x: number, z: number, width = 2.4, seed = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const boxMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.95 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.75 });

  const rim = new THREE.Mesh(new THREE.BoxGeometry(width, 0.36, 0.62), boxMat);
  rim.position.y = 0.18;
  rim.castShadow = true;
  rim.receiveShadow = true;

  const soil = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.08, 0.48), soilMat);
  soil.position.y = 0.34;
  g.add(rim, soil);

  const bushCount = Math.max(3, Math.round(width / 0.48));
  for (let i = 0; i < bushCount; i++) {
    const bx = -width * 0.36 + (i / Math.max(1, bushCount - 1)) * (width * 0.72);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), bushMat);
    bush.position.set(bx, 0.48, (i % 2 === 0 ? 1 : -1) * 0.05);
    bush.scale.set(1.1, 0.78, 0.95);
    bush.castShadow = true;
    g.add(bush);

    const fHex = RAINBOW_FLOWER_HEX[(seed + i * 2) % RAINBOW_FLOWER_HEX.length];
    const flowerMat = new THREE.MeshStandardMaterial({ color: fHex, roughness: 0.45 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });

    for (let f = 0; f < 2; f++) {
      const fx = bx + (f === 0 ? -0.09 : 0.09);
      const fz = (f === 0 ? 0.09 : -0.08) + ((i % 2) * 0.04 - 0.02);
      const fy = 0.64 + (f % 2) * 0.05;
      const head = new THREE.Group();
      head.position.set(fx, fy, fz);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), flowerMat);
        petal.position.set(Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045);
        head.add(petal);
      }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), centerMat);
      head.add(core);
      g.add(head);
    }
  }
  return g;
}

function buildSoloStreetLamp(x: number, z: number, sharedGlobeMat?: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const castIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.75 });
  const globeMat =
    sharedGlobeMat ??
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.52, 8), castIronMat);
  plinth.position.y = 0.26;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 8), goldMat);
  collar.position.y = 0.58;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 3.85, 10), castIronMat);
  pole.position.y = 2.52;
  pole.castShadow = true;

  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), castIronMat);
  crossArm.position.y = 4.28;
  const centerCrown = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 6), goldMat);
  centerCrown.position.y = 4.55;

  for (const sx of [-0.46, 0.46]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 8), castIronMat);
    cap.position.set(sx, 4.52, 0);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), globeMat);
    globe.position.set(sx, 4.38, 0);
    g.add(cap, globe);
  }

  g.add(plinth, collar, pole, crossArm, centerCrown);
  return g;
}

function buildTrafficLight(x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.8, 10), metalMat);
  pole.position.y = 1.9;
  pole.castShadow = true;

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.09), metalMat);
  arm.position.set(0.65, 3.65, 0);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.24), metalMat);
  housing.position.set(1.15, 3.5, 0);

  const lights: Array<{ y: number; color: number }> = [
    { y: 3.74, color: 0xef4444 },
    { y: 3.5, color: 0xf59e0b },
    { y: 3.26, color: 0x22c55e },
  ];
  lights.forEach((l) => {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.26, 12),
      new THREE.MeshStandardMaterial({
        color: l.color,
        emissive: l.color,
        emissiveIntensity: 0.6,
        roughness: 0.3,
      })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(1.15, l.y, 0);
    g.add(lens);
  });

  g.add(pole, arm, housing);
  return g;
}

function buildParkBench(x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6030, roughness: 0.62 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.48), woodMat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.38, 0.07), woodMat);
  back.position.set(0, 0.72, -0.22);
  back.rotation.x = -0.14;
  back.castShadow = true;

  for (const lx of [-0.62, 0.62]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.46), ironMat);
    leg.position.set(lx, 0.22, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.44), ironMat);
    arm.position.set(lx, 0.56, -0.02);
    g.add(leg, arm);
  }
  g.add(seat, back);
  return g;
}

function buildGardenBollardLamp(x: number, z: number, sharedGlowMat?: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
  const glowMat =
    sharedGlowMat ??
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 8), postMat);
  base.position.y = 0.06;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.56, 8), postMat);
  shaft.position.y = 0.4;
  shaft.castShadow = true;
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 10), glowMat);
  lens.position.y = 0.72;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 8), postMat);
  cap.position.y = 0.84;

  g.add(base, shaft, lens, cap);
  return g;
}

function buildGardenFountain(x: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd3, roughness: 0.74 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    clearcoat: 0.8,
  });
  const sprayMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
  });

  const outerRim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.52, 0.42, 16), stoneMat);
  outerRim.position.y = 0.21;
  outerRim.castShadow = true;
  outerRim.receiveShadow = true;

  const innerWall = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.44, 16), darkStoneMat);
  innerWall.position.y = 0.2;

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.08, 16), waterMat);
  waterPool.position.y = 0.37;

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.95, 12), stoneMat);
  pedestal.position.y = 0.56;
  pedestal.castShadow = true;

  const midBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.26, 0.22, 14), stoneMat);
  midBowl.position.y = 0.98;
  midBowl.castShadow = true;

  const topPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.45, 10), stoneMat);
  topPillar.position.y = 1.24;

  const spoutSpray = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 10), sprayMat);
  spoutSpray.rotation.x = Math.PI;
  spoutSpray.position.y = 1.52;

  // Floating lotus pads & blooms in the fountain basin
  const padMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const r = 0.84;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 10), padMat);
    pad.position.set(Math.cos(a) * r, 0.42, Math.sin(a) * r);
    g.add(pad);
    if (i % 2 === 0) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), lotusMat);
      bloom.position.set(Math.cos(a) * r, 0.46, Math.sin(a) * r);
      g.add(bloom);
    }
  }

  g.add(outerRim, innerWall, waterPool, pedestal, midBowl, topPillar, spoutSpray);
  return g;
}

function buildGardenPergola(
  x: number,
  z: number,
  w: number,
  d: number,
  teakMat: THREE.Material,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.78 });
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.08, d + 0.3), stoneMat);
  floorDeck.position.y = 0.04;
  floorDeck.receiveShadow = true;
  g.add(floorDeck);

  const hx = w / 2 - 0.18;
  const hz = d / 2 - 0.18;
  for (const px of [-hx, hx]) {
    for (const pz of [-hz, hz]) {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), stoneMat);
      plinth.position.set(px, 0.16, pz);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), teakMat);
      post.position.set(px, 1.38, pz);
      post.castShadow = true;
      g.add(plinth, post);
    }
  }

  // Main perimeter roof beams
  for (const pz of [-hz, hz]) {
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.14, 0.14), teakMat);
    beamX.position.set(0, 2.58, pz);
    beamX.castShadow = true;
    g.add(beamX);
  }
  for (const px of [-hx, hx]) {
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, d + 0.45), teakMat);
    beamZ.position.set(px, 2.58, 0);
    beamZ.castShadow = true;
    g.add(beamZ);
  }

  // Cross rafters
  const rafterCount = Math.max(4, Math.round(w / 0.55));
  for (let i = 0; i < rafterCount; i++) {
    const rx = -w / 2 + (i / Math.max(1, rafterCount - 1)) * w;
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, d + 0.5), teakMat);
    rafter.position.set(rx, 2.7, 0);
    rafter.castShadow = true;
    g.add(rafter);
  }

  // Bougainvillea & lush vine clusters draped along top corners
  const vineLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.72 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 });
  const vineSpots: Array<[number, number, number]> = [
    [-hx * 0.8, 2.78, hz * 0.7],
    [hx * 0.75, 2.78, -hz * 0.65],
    [0, 2.8, hz * 0.35],
    [-hx * 0.3, 2.8, -hz * 0.45],
  ];
  vineSpots.forEach(([vx, vy, vz], idx) => {
    const cluster = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), vineLeafMat);
    cluster.position.set(vx, vy, vz);
    cluster.scale.set(1.3, 0.55, 1.1);
    g.add(cluster);
    for (let b = 0; b < 3; b++) {
      const flower = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), blossomMat);
      flower.position.set(vx + (b - 1) * 0.18, vy + 0.08, vz + (idx % 2 === 0 ? 0.12 : -0.12));
      g.add(flower);
    }
  });

  // Cozy bench inside pergola
  g.add(buildParkBench(0, -d * 0.15, 0));
  return g;
}

type CornerParkSpec = {
  cx: number;
  cz: number;
  w: number;
  d: number;
  feature: 'fountain' | 'pergola';
  pathAxis?: 'cross' | 'ew' | 'ns';
  trees: Array<{ dx: number; dz: number; s: number; t: number }>;
  benches: Array<{ dx: number; dz: number; rotY: number }>;
  planters: Array<{ dx: number; dz: number; w: number; rotY?: number; seed: number }>;
  lamps: Array<{ dx: number; dz: number; tall?: boolean }>;
};

function buildCornerPark(
  spec: CornerParkSpec,
  teakMat: THREE.Material,
  paverMat: THREE.Material,
  grassMat: THREE.Material,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  sharedLampMat?: THREE.MeshStandardMaterial
): THREE.Group {
  const g = new THREE.Group();
  const { cx, cz, w, d } = spec;

  const stoneCurbMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.76 });
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x67b33a, roughness: 0.86 });

  // Outer sandstone garden border + rich manicured green park turf
  const border = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), stoneCurbMat);
  border.position.set(cx, 0.015, cz);
  border.receiveShadow = true;

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(w - 0.36, 0.09, d - 0.36), turfMat);
  lawn.position.set(cx, 0.025, cz);
  lawn.receiveShadow = true;
  g.add(border, lawn);

  // Subtle decorative grass edge patch below curb
  const underPad = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, d + 0.4), grassMat);
  underPad.rotation.x = -Math.PI / 2;
  underPad.position.set(cx, -0.02, cz);
  underPad.receiveShadow = true;
  g.add(underPad);

  // Walkable sandstone footpaths & center plaza pad
  const pathMode = spec.pathAxis ?? 'cross';
  if (pathMode === 'cross' || pathMode === 'ns') {
    const nsPath = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, d + 0.06), paverMat);
    nsPath.position.set(cx, 0.035, cz);
    nsPath.receiveShadow = true;
    g.add(nsPath);
  }
  if (pathMode === 'cross' || pathMode === 'ew') {
    const ewPath = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.1, 1.55), paverMat);
    ewPath.position.set(cx, 0.035, cz);
    ewPath.receiveShadow = true;
    g.add(ewPath);
  }

  const centerPadRadius = spec.feature === 'fountain' ? 2.15 : 1.95;
  const centerPad = new THREE.Mesh(
    new THREE.CylinderGeometry(centerPadRadius, centerPadRadius + 0.08, 0.105, 20),
    paverMat
  );
  centerPad.position.set(cx, 0.038, cz);
  centerPad.receiveShadow = true;
  g.add(centerPad);

  // Centerpiece Feature
  if (spec.feature === 'fountain') {
    const fScale = Math.min(w, d) < 5.6 ? 0.72 : 0.92;
    g.add(buildGardenFountain(cx, cz, fScale));
    const r = 1.48 * fScale;
    registerBox(cx - r, cx + r, cz - r, cz + r);
  } else {
    const pw = Math.min(3.1, w * 0.46);
    const pd = Math.min(2.6, d * 0.46);
    g.add(buildGardenPergola(cx, cz, pw, pd, teakMat));
    // Register pergola corner posts + inner bench lightly so player can walk beside it
    const hx = pw / 2 - 0.18;
    const hz = pd / 2 - 0.18;
    for (const px of [-hx, hx]) {
      for (const pz of [-hz, hz]) {
        registerBox(cx + px - 0.22, cx + px + 0.22, cz + pz - 0.22, cz + pz + 0.22);
      }
    }
    registerBox(cx - 0.8, cx + 0.8, cz - pd * 0.15 - 0.38, cz - pd * 0.15 + 0.38);
  }

  // Trees
  spec.trees.forEach((tr) => {
    const tx = cx + tr.dx;
    const tz = cz + tr.dz;
    g.add(buildStylizedTree(tx, tz, tr.s, tr.t));
    registerBox(tx - 0.5, tx + 0.5, tz - 0.5, tz + 0.5);
  });

  // Flower Planters
  spec.planters.forEach((pl) => {
    const px = cx + pl.dx;
    const pz = cz + pl.dz;
    const planter = buildOutdoorFlowerPlanter(px, pz, pl.w, pl.seed);
    if (pl.rotY) planter.rotation.y = pl.rotY;
    g.add(planter);
    if (pl.rotY && Math.abs(Math.sin(pl.rotY)) > 0.7) {
      registerBox(px - 0.36, px + 0.36, pz - pl.w / 2 - 0.08, pz + pl.w / 2 + 0.08);
    } else {
      registerBox(px - pl.w / 2 - 0.08, px + pl.w / 2 + 0.08, pz - 0.36, pz + 0.36);
    }
  });

  // Park Benches
  spec.benches.forEach((b) => {
    const bx = cx + b.dx;
    const bz = cz + b.dz;
    g.add(buildParkBench(bx, bz, b.rotY));
    const rotated = Math.abs(Math.sin(b.rotY)) > 0.65;
    if (rotated) {
      registerBox(bx - 0.38, bx + 0.38, bz - 0.8, bz + 0.8);
    } else {
      registerBox(bx - 0.8, bx + 0.8, bz - 0.38, bz + 0.38);
    }
  });

  // Garden Lamps
  spec.lamps.forEach((lp) => {
    const lx = cx + lp.dx;
    const lz = cz + lp.dz;
    if (lp.tall) {
      g.add(buildSoloStreetLamp(lx, lz, sharedLampMat));
      registerBox(lx - 0.25, lx + 0.25, lz - 0.25, lz + 0.25);
    } else {
      g.add(buildGardenBollardLamp(lx, lz, sharedLampMat));
      registerBox(lx - 0.2, lx + 0.2, lz - 0.2, lz + 0.2);
    }
  });

  return g;
}

function buildAngkringanStall(x: number, z: number, maxAnisotropy: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.68 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 0.85), woodMat);
  body.position.y = 0.75;
  body.castShadow = true;

  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.96), woodMat);
  counter.position.y = 1.18;

  for (const sx of [-0.88, 0.88]) {
    for (const sz of [-0.38, 0.38]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), woodMat);
      post.position.set(sx, 1.7, sz);
      g.add(post);
    }
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 14), wheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(sx * 0.75, 0.28, 0.46);
    g.add(wheel);
  }

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 1.35), tarpMat);
  canopy.position.set(0, 2.22, -0.06);
  canopy.rotation.x = 0.14;
  canopy.castShadow = true;

  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.28, 12), steelMat);
  kettle.position.set(-0.55, 1.34, 0);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  lantern.position.set(0.65, 1.98, -0.45);

  const bannerTex = createSignboardTexture('ANGKRINGAN NUSANTARA', '#9a3412', '#fef3c7', '#fbbf24', maxAnisotropy);
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.38, 0.05),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.5 })
  );
  banner.position.set(0, 0.74, -0.45);
  banner.rotation.y = Math.PI;

  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 0.34), woodMat);
  bench.position.set(0, 0.42, -0.82);
  for (const bx of [-0.75, 0.75]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.32), woodMat);
    leg.position.set(bx, 0.21, -0.82);
    g.add(leg);
  }

  const bananaLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f7d20, roughness: 0.72 });
  const wovenTrayMat = new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.85 });
  const sateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
  const gorenganMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 });
  const teaMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.25, transparent: true, opacity: 0.82 });
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.08,
    transparent: true,
    opacity: 0.45,
  });

  // 2 Woven Bamboo Trays on Counter: Nasi Kucing & Sate / Gorengan
  const tray1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.03, 14), wovenTrayMat);
  tray1.position.set(0.02, 1.225, -0.08);
  const tray2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.03, 14), wovenTrayMat);
  tray2.position.set(0.56, 1.225, -0.06);
  g.add(tray1, tray2);

  // Nasi Kucing (banana leaf packets stacked neatly on tray 1)
  for (let i = 0; i < 6; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const parcel = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 4), bananaLeafMat);
    parcel.position.set(-0.07 + col * 0.09, 1.265 + row * 0.045, -0.11 + row * 0.05);
    parcel.rotation.y = 0.4 * i;
    parcel.castShadow = true;
    g.add(parcel);
  }

  // Sate & Gorengan on tray 2
  for (let i = 0; i < 5; i++) {
    const skewer = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.19), sateMat);
    skewer.position.set(0.45 + i * 0.052, 1.255, -0.08);
    skewer.rotation.y = 0.12;
    g.add(skewer);
  }
  for (let i = 0; i < 4; i++) {
    const fritter = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.045, 0.024, 10), gorenganMat);
    fritter.position.set(0.47 + (i % 2) * 0.1, 1.25 + Math.floor(i / 2) * 0.025, 0.05);
    g.add(fritter);
  }

  // Warm Tea Glasses on Counter
  for (const gx of [-0.3, -0.18]) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.095, 10), clearGlassMat);
    glass.position.set(gx, 1.26, -0.26);
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.026, 0.07, 10), teaMat);
    liquid.position.set(gx, 1.25, -0.26);
    g.add(glass, liquid);
  }

  // Penjual Makanan Angkringan (standing behind gerobak at +Z facing the counter & customers)
  const seller = buildHumanCharacter({
    skinHex: 0xc98a60,
    hairHex: 0x475569,
    shirtHex: 0x9a3412,
    pantsHex: 0x57534e,
    overshirtHex: 0xfef3c7,
    outfitStyle: 'smart_vest',
    hairStyle: 'crop',
    expression: 'warm_smile',
    browStyle: 'bold',
    irisHex: '#2f1e14',
    lipHex: '#b8705c',
    jawScale: 1.02,
    glasses: true,
    stubble: true,
    female: false,
    watch: false,
    lanyard: false,
  });
  seller.group.position.set(0.05, 0, 0.78);
  seller.group.rotation.y = Math.PI;
  if (seller.leftArm && seller.rightArm && seller.leftForearm && seller.rightForearm) {
    seller.leftArm.rotation.x = -0.45;
    seller.rightArm.rotation.x = -0.52;
    seller.leftForearm.rotation.x = -0.62;
    seller.rightForearm.rotation.x = -0.58;
  }
  // Apron & Peci cap for traditional street vendor look
  const apronMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.44, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 })
  );
  apronMesh.position.set(0, 0.14, 0.11);
  seller.torso.add(apronMesh);
  const peciMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.102, 0.108, 0.078, 16),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
  );
  peciMesh.position.set(0, 0.108, -0.006);
  peciMesh.rotation.x = -0.08;
  seller.headGroup.add(peciMesh);

  // Pembeli 1 (Seated Female Customer on left side of front bench)
  const buyer1 = buildHumanCharacter({
    skinHex: 0xf6d5b8,
    hairHex: 0x4a2c1d,
    shirtHex: 0xfff1f2,
    overshirtHex: 0x4d7c0f,
    pantsHex: 0x1e3a5f,
    skirt: true,
    outfitStyle: 'smart_blouse',
    hairStyle: 'side_braid',
    expression: 'warm_smile',
    browStyle: 'arched',
    irisHex: '#3b2316',
    lipHex: '#d94680',
    beautyMark: true,
    earrings: true,
    jawScale: 0.87,
    female: true,
    watch: true,
    lanyard: false,
    seated: true,
  });
  buyer1.hips.position.y = 0.5;
  buyer1.group.position.set(-0.44, 0, -0.82);
  buyer1.group.rotation.y = 0;
  if (buyer1.leftArm && buyer1.rightArm && buyer1.leftForearm && buyer1.rightForearm) {
    buyer1.leftArm.rotation.x = -0.48;
    buyer1.rightArm.rotation.x = -0.52;
    buyer1.leftForearm.rotation.x = -0.85;
    buyer1.rightForearm.rotation.x = -0.82;
  }

  // Pembeli 2 (Seated Male Customer on right side of front bench)
  const buyer2 = buildHumanCharacter({
    skinHex: 0xb8784e,
    hairHex: 0x111827,
    shirtHex: 0xfefce8,
    overshirtHex: 0x3f6212,
    pantsHex: 0x1d4ed8,
    outfitStyle: 'street_hoodie',
    hairStyle: 'pompadour',
    expression: 'gentle_smile',
    browStyle: 'straight',
    irisHex: '#1f2937',
    lipHex: '#a86552',
    jawScale: 1.03,
    female: false,
    watch: true,
    lanyard: false,
    seated: true,
  });
  buyer2.hips.position.y = 0.5;
  buyer2.group.position.set(0.42, 0, -0.82);
  buyer2.group.rotation.y = 0;
  if (buyer2.leftArm && buyer2.rightArm && buyer2.leftForearm && buyer2.rightForearm) {
    buyer2.leftArm.rotation.x = -0.42;
    buyer2.rightArm.rotation.x = -0.55;
    buyer2.leftForearm.rotation.x = -0.78;
    buyer2.rightForearm.rotation.x = -0.88;
  }

  // Pembeli 3 (Standing Customer picking snacks at the side of the cart)
  const buyer3 = buildHumanCharacter({
    skinHex: 0xe8b892,
    hairHex: 0x3b2417,
    shirtHex: 0xe0f2fe,
    overshirtHex: 0x9f1239,
    pantsHex: 0x27272a,
    outfitStyle: 'tech_jacket',
    hairStyle: 'curtain_middle',
    expression: 'confident',
    browStyle: 'bold',
    irisHex: '#4a3222',
    lipHex: '#c47b66',
    glasses: true,
    jawScale: 0.92,
    female: false,
    watch: true,
    lanyard: false,
    seated: false,
  });
  buyer3.group.position.set(1.22, 0, -0.22);
  buyer3.group.rotation.y = -Math.PI * 0.42;
  if (buyer3.rightArm && buyer3.rightForearm) {
    buyer3.rightArm.rotation.x = -0.48;
    buyer3.rightForearm.rotation.x = -0.72;
  }

  g.add(body, counter, canopy, kettle, lantern, banner, bench, seller.group, buyer1.group, buyer2.group, buyer3.group);
  return g;
}

function createPaintingTexture(
  theme: 'merapi' | 'parang' | 'serimpi' | 'klewer' | 'abstrak',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  if (theme === 'merapi') {
    const sky = ctx.createLinearGradient(0, 0, 0, 210);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.55, '#f97316');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 320);

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(192, 92, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(0, 225);
    ctx.lineTo(126, 98);
    ctx.lineTo(256, 225);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 222, 256, 98);
    ctx.fillStyle = '#86efac';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(18 + i * 38, 240 + (i % 2) * 14, 24, 4);
    }
  } else if (theme === 'parang') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    for (let y = -40; y < 380; y += 44) {
      ctx.beginPath();
      ctx.moveTo(-20, y + 120);
      ctx.bezierCurveTo(70, y + 60, 170, y + 40, 276, y - 40);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef3c7';
    for (let x = 24; x < 240; x += 48) {
      for (let y = 32; y < 300; y += 52) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme === 'serimpi') {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(14, 14, 228, 292);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(24, 24, 208, 272);
    // Golden Javanese dancer silhouette
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(128, 98, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(128, 118);
    ctx.lineTo(84, 246);
    ctx.lineTo(172, 246);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(58, 138);
    ctx.quadraticCurveTo(128, 172, 198, 132);
    ctx.stroke();
  } else if (theme === 'klewer') {
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, '#bae6fd');
    bg.addColorStop(0.5, '#fef3c7');
    bg.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);
    // Joglo roof & vibrant market canopies
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.moveTo(32, 165);
    ctx.lineTo(128, 88);
    ctx.lineTo(224, 165);
    ctx.closePath();
    ctx.fill();
    const stalls = ['#ef4444', '#0ea5e9', '#f59e0b', '#10b981'];
    stalls.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(28 + idx * 50, 185, 42, 48);
    });
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 320);
    const blobs: Array<[number, number, number, string]> = [
      [78, 96, 54, '#0d9488'],
      [176, 128, 48, '#f43f5e'],
      [112, 214, 62, '#f59e0b'],
      [182, 238, 40, '#3b82f6'],
    ];
    blobs.forEach(([bx, by, br, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 22, 212, 276);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildArtExhibitionZone(
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  idleHumans: AnimatedOutdoorIdleHuman[]
): THREE.Group {
  const g = new THREE.Group();

  // Entrance Gallery Portal Sign ("PAMERAN LUKISAN SOLO") on West edge of East Office Promenade
  const archX = 14.9;
  const archZ = 9.5;
  for (const dz of [-0.68, 0.68]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.12), teakMat);
    post.position.set(archX, 1.18, archZ + dz);
    post.castShadow = true;
    g.add(post);
    registerBox(archX - 0.16, archX + 0.16, archZ + dz - 0.16, archZ + dz + 0.16);
  }
  const signTex = createSignboardTexture('PAMERAN LUKISAN SOLO', '#7c2d12', '#fef3c7', '#fbbf24', maxAnisotropy);
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.56, 2.15),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  archSign.position.set(archX, 2.45, archZ);
  archSign.castShadow = true;
  g.add(archSign);

  // Decorative Red Carpet Strip & Stanchions along Exhibition Row (x = 16.0 .. 27.2, z = 8.9)
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.88 });
  const runner = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.02, 1.55), carpetMat);
  runner.position.set(21.7, 0.012, 8.95);
  runner.receiveShadow = true;
  g.add(runner);

  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
  const stanchionXs = [16.0, 18.8, 21.6, 24.4, 27.2];
  stanchionXs.forEach((sx, idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.85, 10), brassMat);
    pole.position.set(sx, 0.43, 8.22);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.05, 12), brassMat);
    base.position.set(sx, 0.025, 8.22);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), brassMat);
    finial.position.set(sx, 0.88, 8.22);
    g.add(pole, base, finial);

    if (idx < stanchionXs.length - 1) {
      const nextX = stanchionXs[idx + 1];
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, nextX - sx, 8), ropeMat);
      rope.rotation.z = Math.PI / 2;
      rope.position.set((sx + nextX) / 2, 0.72, 8.22);
      g.add(rope);
    }
  });

  // 5 Wooden Artist Easels with Framed Indonesian Paintings
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.45 });
  const paintings: Array<{
    x: number;
    z: number;
    rotY: number;
    theme: 'merapi' | 'parang' | 'serimpi' | 'klewer' | 'abstrak';
  }> = [
    { x: 16.9, z: 8.85, rotY: 0.14, theme: 'merapi' },
    { x: 19.3, z: 8.75, rotY: 0.04, theme: 'parang' },
    { x: 21.7, z: 8.85, rotY: 0.0, theme: 'serimpi' },
    { x: 24.1, z: 8.75, rotY: -0.05, theme: 'klewer' },
    { x: 26.5, z: 8.85, rotY: -0.14, theme: 'abstrak' },
  ];

  paintings.forEach((p) => {
    const easel = new THREE.Group();
    easel.position.set(p.x, 0, p.z);
    easel.rotation.y = p.rotY;

    // A-frame front legs & back support leg
    for (const lx of [-0.3, 0.3]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.58, 0.05), teakMat);
      leg.position.set(lx, 0.78, 0.05);
      leg.rotation.x = -0.16;
      leg.rotation.z = lx < 0 ? -0.12 : 0.12;
      leg.castShadow = true;
      easel.add(leg);
    }
    const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.52, 0.05), teakMat);
    backLeg.position.set(0, 0.72, -0.34);
    backLeg.rotation.x = 0.32;
    backLeg.castShadow = true;

    const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.1), teakMat);
    ledge.position.set(0, 0.84, 0.12);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.96, 0.05), frameMat);
    frame.position.set(0, 1.32, 0.05);
    frame.rotation.x = -0.16;
    frame.castShadow = true;

    const canvasFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.84),
      new THREE.MeshStandardMaterial({ map: createPaintingTexture(p.theme, maxAnisotropy), roughness: 0.65 })
    );
    canvasFace.position.set(0, 1.32, 0.082);
    canvasFace.rotation.x = -0.16;

    easel.add(backLeg, ledge, frame, canvasFace);
    g.add(easel);
    registerBox(p.x - 0.44, p.x + 0.44, p.z - 0.45, p.z + 0.25);
  });

  // Live Painter (Pelukis) standing in front of center easel with Beret, Apron, Palette & Brush
  const painter = buildHumanCharacter({
    skinHex: 0xd4966a,
    hairHex: 0x2f1d14,
    shirtHex: 0xfefce8,
    overshirtHex: 0xd97706,
    pantsHex: 0x3f6212,
    outfitStyle: 'smart_vest',
    hairStyle: 'wavy_curl',
    expression: 'warm_smile',
    browStyle: 'bold',
    irisHex: '#3c2618',
    lipHex: '#b8725e',
    jawScale: 0.96,
    stubble: true,
    female: false,
    watch: false,
    lanyard: false,
  });
  painter.group.position.set(21.7, 0, 9.88);
  painter.group.rotation.y = Math.PI;
  if (painter.leftArm && painter.rightArm && painter.leftForearm && painter.rightForearm) {
    painter.leftArm.rotation.x = -0.48;
    painter.leftForearm.rotation.x = -0.78;
    painter.rightArm.rotation.x = -0.68;
    painter.rightForearm.rotation.x = -0.62;
  }
  const beret = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.055, 14),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.8 })
  );
  beret.position.set(0.015, 0.115, -0.01);
  beret.rotation.z = -0.18;
  painter.headGroup.add(beret);

  const palette = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.018, 12),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })
  );
  palette.position.set(0.04, -0.16, 0.18);
  palette.rotation.x = 0.35;
  painter.leftForearm.add(palette);
  [0xef4444, 0xfacc15, 0x3b82f6].forEach((dotCol, dIdx) => {
    const dab = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 6, 6),
      new THREE.MeshStandardMaterial({ color: dotCol, roughness: 0.4 })
    );
    dab.position.set(0.04 + (dIdx - 1) * 0.05, -0.145, 0.18 + (dIdx % 2) * 0.04);
    painter.leftForearm.add(dab);
  });

  const brush = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.012, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 })
  );
  brush.rotation.x = Math.PI * 0.42;
  brush.position.set(0, -0.18, 0.14);
  painter.rightForearm.add(brush);

  g.add(painter.group);
  registerBox(21.4, 22.0, 9.55, 10.15);
  idleHumans.push({
    rig: painter,
    role: 'painter',
    baseHeadY: painter.headGroup.rotation.y,
    baseLArmX: -0.48,
    baseRArmX: -0.68,
    phase: 0.4,
  });

  // 3 Exhibition Visitors admiring paintings (each with unique clothes, hair & facial traits)
  const exVisitors = [
    {
      x: 17.15,
      z: 9.95,
      rotY: Math.PI - 0.15,
      female: true,
      hair: 'hime_bangs' as const,
      outfit: 'blazer_blouse' as const,
      shirt: 0xfdf4f1,
      over: 0x047857,
      pants: 0x78716c,
      skin: 0xf7d8be,
      hairHex: 0x6b2c20,
      lipHex: '#be123c',
      irisHex: '#3b2316',
      browStyle: 'arched' as const,
      expression: 'warm_smile' as const,
      earrings: true,
      glasses: false,
      skirt: false,
      beautyMark: false,
      phase: 1.1,
    },
    {
      x: 19.45,
      z: 9.9,
      rotY: Math.PI + 0.12,
      female: false,
      hair: 'two_block' as const,
      outfit: 'shirt_tie' as const,
      shirt: 0xdbeafe,
      over: 0x1e3a8a,
      pants: 0x78350f,
      skin: 0xe6b48e,
      hairHex: 0x2d323b,
      lipHex: '#c27963',
      irisHex: '#1f425c',
      browStyle: 'straight' as const,
      expression: 'confident' as const,
      earrings: false,
      glasses: true,
      skirt: false,
      beautyMark: false,
      phase: 2.3,
    },
    {
      x: 26.15,
      z: 9.95,
      rotY: Math.PI + 0.18,
      female: true,
      hair: 'wolf_layer' as const,
      outfit: 'street_hoodie' as const,
      shirt: 0xf8fafc,
      over: 0x7c3aed,
      pants: 0x18181b,
      skin: 0xc48256,
      hairHex: 0x111827,
      lipHex: '#c25e68',
      irisHex: '#281a12',
      browStyle: 'bold' as const,
      expression: 'gentle_smile' as const,
      earrings: false,
      glasses: false,
      skirt: true,
      beautyMark: true,
      phase: 3.7,
    },
  ];

  exVisitors.forEach((v, idx) => {
    const rig = buildHumanCharacter({
      skinHex: v.skin,
      hairHex: v.hairHex,
      shirtHex: v.shirt,
      overshirtHex: v.over,
      tieHex: 0x0f172a,
      pantsHex: v.pants,
      skirt: v.skirt,
      outfitStyle: v.outfit,
      hairStyle: v.hair,
      expression: v.expression,
      browStyle: v.browStyle,
      irisHex: v.irisHex,
      lipHex: v.lipHex,
      earrings: v.earrings,
      beautyMark: v.beautyMark,
      female: v.female,
      glasses: v.glasses,
      watch: true,
      lanyard: false,
    });
    rig.group.position.set(v.x, 0, v.z);
    rig.group.rotation.y = v.rotY;
    if (idx === 0 && rig.rightArm && rig.rightForearm) {
      // Holding smartphone taking photo of Merapi painting
      rig.rightArm.rotation.x = -0.62;
      rig.rightForearm.rotation.x = -0.95;
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.12, 0.014),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
      );
      phone.position.set(0, -0.18, 0.12);
      rig.rightForearm.add(phone);
    } else if (rig.leftArm && rig.leftForearm) {
      rig.leftArm.rotation.x = -0.24;
      rig.leftForearm.rotation.x = -0.58;
    }
    g.add(rig.group);
    registerBox(v.x - 0.28, v.x + 0.28, v.z - 0.28, v.z + 0.28);
    idleHumans.push({
      rig,
      role: 'visitor',
      baseHeadY: rig.headGroup.rotation.y,
      baseLArmX: rig.leftArm.rotation.x,
      baseRArmX: rig.rightArm.rotation.x,
      phase: v.phase,
    });
  });

  return g;
}

function buildUmkmBazaarZone(
  teakMat: THREE.Material,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  idleHumans: AnimatedOutdoorIdleHuman[]
): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.5 });

  // Bazaar Welcome Banner Stand facing North toward Jl. Slamet Riyadi
  const signTex = createSignboardTexture('BAZAR UMKM SOLO', '#065f46', '#fef3c7', '#f59e0b', maxAnisotropy);
  const bannerStand = new THREE.Group();
  bannerStand.position.set(27.55, 0, 23.85);
  for (const dx of [-0.65, 0.65]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.25, 8), steelMat);
    pole.position.set(dx, 1.12, 0);
    pole.castShadow = true;
    bannerStand.add(pole);
  }
  const bannerBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.52, 0.1),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  bannerBoard.position.set(0, 2.15, 0);
  bannerBoard.rotation.y = Math.PI;
  bannerBoard.castShadow = true;
  bannerStand.add(bannerBoard);
  g.add(bannerStand);
  registerBox(26.8, 28.3, 23.65, 24.1);

  const booths: Array<{
    x: number;
    z: number;
    roofA: number;
    roofB: number;
    kind: 'batik' | 'kriya' | 'kuliner';
    vendor: {
      female: boolean;
      shirt: number;
      over: number;
      pants: number;
      skin: number;
      hairHex: number;
      hair: 'chignon' | 'side_part' | 'high_bun';
      outfit: 'blazer_blouse' | 'cardigan_polo' | 'smart_blouse';
      lipHex: string;
      browStyle: 'arched' | 'straight' | 'bold';
      expression: 'warm_smile' | 'gentle_smile' | 'confident';
      glasses?: boolean;
      stubble?: boolean;
      earrings?: boolean;
      beautyMark?: boolean;
      skirt?: boolean;
    };
  }> = [
    {
      x: 29.4,
      z: 24.75,
      roofA: 0xb45309,
      roofB: 0xfef3c7,
      kind: 'batik',
      vendor: {
        female: true,
        shirt: 0xfef3c7,
        over: 0x9a3412,
        pants: 0x451a03,
        skin: 0xdca278,
        hairHex: 0x4a2c1d,
        hair: 'chignon',
        outfit: 'blazer_blouse',
        lipHex: '#b84a48',
        browStyle: 'arched',
        expression: 'warm_smile',
        earrings: true,
        skirt: true,
      },
    },
    {
      x: 32.4,
      z: 24.75,
      roofA: 0x0f766e,
      roofB: 0xf8fafc,
      kind: 'kriya',
      vendor: {
        female: false,
        shirt: 0xf5ebe0,
        over: 0x0f766e,
        pants: 0x78716c,
        skin: 0xb5754c,
        hairHex: 0x64748b,
        hair: 'side_part',
        outfit: 'cardigan_polo',
        lipHex: '#a46452',
        browStyle: 'bold',
        expression: 'gentle_smile',
        glasses: true,
        stubble: true,
      },
    },
    {
      x: 35.4,
      z: 24.75,
      roofA: 0xbe123c,
      roofB: 0xfef3c7,
      kind: 'kuliner',
      vendor: {
        female: true,
        shirt: 0xffffff,
        over: 0xf43f5e,
        pants: 0x1e3a5f,
        skin: 0xf3cbb0,
        hairHex: 0x241812,
        hair: 'high_bun',
        outfit: 'smart_blouse',
        lipHex: '#e11d48',
        browStyle: 'straight',
        expression: 'warm_smile',
        beautyMark: true,
      },
    },
  ];

  booths.forEach((b, bIdx) => {
    const booth = new THREE.Group();
    booth.position.set(b.x, 0, b.z);

    const hw = 1.28;
    const hd = 0.85;
    for (const px of [-hw, hw]) {
      for (const pz of [-hd, hd]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 2.25, 8), steelMat);
        leg.position.set(px, 1.12, pz);
        leg.castShadow = true;
        booth.add(leg);
      }
    }

    // Striped Pyramid Canopy Tent
    const roofMatA = new THREE.MeshStandardMaterial({ color: b.roofA, roughness: 0.72 });
    const roofMatB = new THREE.MeshStandardMaterial({ color: b.roofB, roughness: 0.72 });
    const canopyTop = new THREE.Mesh(new THREE.ConeGeometry(1.92, 0.78, 4), roofMatA);
    canopyTop.rotation.y = Math.PI / 4;
    canopyTop.position.set(0, 2.62, 0);
    canopyTop.castShadow = true;
    booth.add(canopyTop);

    // Striped front awning valance facing North (-Z toward sidewalk)
    for (let s = 0; s < 6; s++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.24, 0.05),
        s % 2 === 0 ? roofMatA : roofMatB
      );
      strip.position.set(-1.1 + s * 0.44, 2.15, -hd - 0.02);
      booth.add(strip);
    }

    // Wooden Display Counter facing North (-Z)
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.72), teakMat);
    tableTop.position.set(0, 0.82, -0.35);
    tableTop.castShadow = true;
    const tableApron = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.76, 0.62), roofMatA);
    tableApron.position.set(0, 0.4, -0.35);
    booth.add(tableTop, tableApron);

    // Goods displayed on table depending on UMKM type
    if (b.kind === 'batik') {
      const clothColors = [0x9a3412, 0x1e3a8a, 0xd97706, 0x0f766e];
      clothColors.forEach((cc, i) => {
        const stack = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.14, 0.34),
          new THREE.MeshStandardMaterial({ color: cc, roughness: 0.8 })
        );
        stack.position.set(-0.72 + i * 0.48, 0.93, -0.36);
        booth.add(stack);
      });
    } else if (b.kind === 'kriya') {
      const clayMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 });
      const rattanMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
      for (let i = 0; i < 3; i++) {
        const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 10), clayMat);
        vase.position.set(-0.65 + i * 0.34, 0.98, -0.35);
        booth.add(vase);
      }
      for (let i = 0; i < 2; i++) {
        const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.16, 10), rattanMat);
        basket.position.set(0.42 + i * 0.38, 0.94, -0.35);
        booth.add(basket);
      }
    } else {
      const jamuColors = [0xf59e0b, 0xca8a04, 0x15803d, 0xdc2626];
      jamuColors.forEach((jc, i) => {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.05, 0.22, 8),
          new THREE.MeshStandardMaterial({ color: jc, roughness: 0.25 })
        );
        bottle.position.set(-0.7 + i * 0.24, 0.97, -0.38);
        booth.add(bottle);
      });
      const tampah = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.24, 0.04, 14),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
      );
      tampah.position.set(0.55, 0.88, -0.34);
      booth.add(tampah);
    }

    // Stall Vendor behind counter facing North (rotY = Math.PI)
    const vendorRig = buildHumanCharacter({
      skinHex: b.vendor.skin,
      hairHex: b.vendor.hairHex,
      shirtHex: b.vendor.shirt,
      overshirtHex: b.vendor.over,
      pantsHex: b.vendor.pants,
      skirt: b.vendor.skirt,
      outfitStyle: b.vendor.outfit,
      hairStyle: b.vendor.hair,
      expression: b.vendor.expression,
      browStyle: b.vendor.browStyle,
      lipHex: b.vendor.lipHex,
      glasses: b.vendor.glasses,
      stubble: b.vendor.stubble,
      earrings: b.vendor.earrings,
      beautyMark: b.vendor.beautyMark,
      female: b.vendor.female,
      watch: false,
      lanyard: false,
    });
    vendorRig.group.position.set(0, 0, 0.32);
    vendorRig.group.rotation.y = Math.PI;
    if (vendorRig.leftArm && vendorRig.rightArm && vendorRig.leftForearm && vendorRig.rightForearm) {
      vendorRig.leftArm.rotation.x = -0.35;
      vendorRig.rightArm.rotation.x = -0.45;
      vendorRig.leftForearm.rotation.x = -0.62;
      vendorRig.rightForearm.rotation.x = -0.65;
    }
    booth.add(vendorRig.group);
    idleHumans.push({
      rig: vendorRig,
      role: 'vendor',
      baseHeadY: 0,
      baseLArmX: -0.35,
      baseRArmX: -0.45,
      phase: bIdx * 1.4,
    });

    g.add(booth);
    registerBox(b.x - 1.38, b.x + 1.38, b.z - 0.92, b.z + 0.92);
  });

  // 4 Bazaar Shoppers browsing on the sidewalk in front of the booths (distinct styles & faces)
  const shoppers = [
    {
      x: 29.1,
      z: 23.15,
      rotY: 0.12,
      female: true,
      hair: 'low_twintail' as const,
      hairHex: 0x5c3d28,
      skin: 0xebb994,
      shirt: 0xffffff,
      over: 0xeab308,
      pants: 0x2563eb,
      outfit: 'cardigan_polo' as const,
      lip: '#db2777',
      brow: 'arched' as const,
      expr: 'warm_smile' as const,
      earrings: true,
      glasses: false,
      stubble: false,
      bag: 0xfacc15,
      phase: 0.6,
    },
    {
      x: 30.0,
      z: 23.25,
      rotY: -0.25,
      female: false,
      hair: 'textured_fringe' as const,
      hairHex: 0x111827,
      skin: 0xf0c29e,
      shirt: 0xe2e8f0,
      over: 0x1d4ed8,
      pants: 0x78716c,
      outfit: 'tech_jacket' as const,
      lip: '#cc836c',
      brow: 'straight' as const,
      expr: 'gentle_smile' as const,
      earrings: false,
      glasses: true,
      stubble: false,
      bag: null,
      phase: 1.9,
    },
    {
      x: 32.5,
      z: 23.1,
      rotY: 0.08,
      female: true,
      hair: 'side_sweep_long' as const,
      hairHex: 0x2f1d14,
      skin: 0xc98a60,
      shirt: 0xffedd5,
      over: 0x0d9488,
      pants: 0xd6cfc2,
      outfit: 'smart_vest' as const,
      lip: '#c27664',
      brow: 'straight' as const,
      expr: 'warm_smile' as const,
      earrings: false,
      glasses: false,
      stubble: false,
      bag: 0x38bdf8,
      phase: 2.8,
    },
    {
      x: 35.2,
      z: 23.2,
      rotY: -0.15,
      female: false,
      hair: 'slick' as const,
      hairHex: 0x3b2417,
      skin: 0xd4966a,
      shirt: 0xfefce8,
      over: 0x334155,
      pants: 0x1e293b,
      outfit: 'suit_tie' as const,
      lip: '#b8705c',
      brow: 'bold' as const,
      expr: 'confident' as const,
      earrings: false,
      glasses: false,
      stubble: true,
      bag: null,
      phase: 4.1,
    },
  ];
  shoppers.forEach((s) => {
    const rig = buildHumanCharacter({
      skinHex: s.skin,
      hairHex: s.hairHex,
      shirtHex: s.shirt,
      overshirtHex: s.over,
      tieHex: 0xd97706,
      pantsHex: s.pants,
      outfitStyle: s.outfit,
      hairStyle: s.hair,
      expression: s.expr,
      browStyle: s.brow,
      lipHex: s.lip,
      earrings: s.earrings,
      glasses: s.glasses,
      stubble: s.stubble,
      female: s.female,
      watch: true,
      lanyard: false,
    });
    rig.group.position.set(s.x, 0, s.z);
    rig.group.rotation.y = s.rotY;
    if (s.bag && rig.leftArm && rig.leftForearm) {
      rig.leftArm.rotation.x = -0.18;
      rig.leftForearm.rotation.x = -0.35;
      const bagMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.24, 0.08),
        new THREE.MeshStandardMaterial({ color: s.bag, roughness: 0.68 })
      );
      bagMesh.position.set(0.05, -0.26, 0.04);
      rig.leftForearm.add(bagMesh);
    }
    g.add(rig.group);
    registerBox(s.x - 0.28, s.x + 0.28, s.z - 0.28, s.z + 0.28);
    idleHumans.push({
      rig,
      role: 'visitor',
      baseHeadY: rig.headGroup.rotation.y,
      baseLArmX: rig.leftArm.rotation.x,
      baseRArmX: rig.rightArm.rotation.x,
      phase: s.phase,
    });
  });

  return g;
}

function buildOutdoorActivityPeople(
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  walkers: AnimatedOutdoorWalker[],
  idleHumans: AnimatedOutdoorIdleHuman[]
): THREE.Group {
  const g = new THREE.Group();

  // A. Senja Kopi & Roastery Barista + Terrace Guests
  const barista = buildHumanCharacter({
    skinHex: 0xe6b48e,
    hairHex: 0x4a2c1d,
    shirtHex: 0xfef3c7,
    overshirtHex: 0x292524,
    pantsHex: 0x3f6212,
    outfitStyle: 'smart_vest',
    hairStyle: 'comma',
    expression: 'warm_smile',
    browStyle: 'straight',
    glasses: true,
    female: false,
    watch: true,
    lanyard: false,
  });
  barista.group.position.set(-22.8, 0.14, -6.85);
  barista.group.rotation.y = 0;
  if (barista.leftArm && barista.rightArm && barista.leftForearm && barista.rightForearm) {
    barista.leftArm.rotation.x = -0.4;
    barista.rightArm.rotation.x = -0.45;
    barista.leftForearm.rotation.x = -0.65;
    barista.rightForearm.rotation.x = -0.7;
  }
  g.add(barista.group);
  idleHumans.push({
    rig: barista,
    role: 'vendor',
    baseHeadY: 0,
    baseLArmX: -0.4,
    baseRArmX: -0.45,
    phase: 0.9,
  });

  const cafeGuests: Array<{
    x: number;
    y: number;
    z: number;
    rotY: number;
    seated: boolean;
    female: boolean;
    skin: number;
    hairHex: number;
    hair: 'half_up' | 'pompadour' | 'ponytail';
    shirt: number;
    over: number;
    pants: number;
    outfit: 'blazer_blouse' | 'cardigan_polo' | 'street_hoodie';
    lip: string;
    brow: 'arched' | 'straight' | 'bold';
    expr: 'warm_smile' | 'gentle_smile' | 'confident';
    earrings?: boolean;
    stubble?: boolean;
    beautyMark?: boolean;
    skirt?: boolean;
    phase: number;
  }> = [
    {
      x: -22.06,
      y: 0.12,
      z: -1.85,
      rotY: Math.PI / 2,
      seated: true,
      female: true,
      skin: 0xf6d5b8,
      hairHex: 0x6b2c20,
      hair: 'half_up',
      shirt: 0xffffff,
      over: 0x15803d,
      pants: 0x1e3a5f,
      outfit: 'blazer_blouse',
      lip: '#d46a6a',
      brow: 'arched',
      expr: 'warm_smile',
      earrings: true,
      phase: 0.5,
    },
    {
      x: -20.74,
      y: 0.12,
      z: -1.85,
      rotY: -Math.PI / 2,
      seated: true,
      female: false,
      skin: 0xc48256,
      hairHex: 0x111827,
      hair: 'pompadour',
      shirt: 0xfef3c7,
      over: 0xc2410c,
      pants: 0x334155,
      outfit: 'cardigan_polo',
      lip: '#b06d58',
      brow: 'bold',
      expr: 'confident',
      stubble: true,
      phase: 1.8,
    },
    {
      x: -24.6,
      y: 0.12,
      z: -0.75,
      rotY: 0.45,
      seated: false,
      female: true,
      skin: 0xe8b892,
      hairHex: 0x2f1d14,
      hair: 'ponytail',
      shirt: 0xfff1f2,
      over: 0xe11d48,
      pants: 0x18181b,
      outfit: 'street_hoodie',
      lip: '#e11d48',
      brow: 'straight',
      expr: 'gentle_smile',
      beautyMark: true,
      skirt: true,
      phase: 3.1,
    },
  ];
  cafeGuests.forEach((cg) => {
    const rig = buildHumanCharacter({
      skinHex: cg.skin,
      hairHex: cg.hairHex,
      shirtHex: cg.shirt,
      overshirtHex: cg.over,
      pantsHex: cg.pants,
      skirt: cg.skirt,
      outfitStyle: cg.outfit,
      hairStyle: cg.hair,
      expression: cg.expr,
      browStyle: cg.brow,
      lipHex: cg.lip,
      earrings: cg.earrings,
      stubble: cg.stubble,
      beautyMark: cg.beautyMark,
      female: cg.female,
      watch: true,
      lanyard: false,
      seated: cg.seated,
    });
    if (cg.seated) rig.hips.position.y = 0.48;
    rig.group.position.set(cg.x, cg.y, cg.z);
    rig.group.rotation.y = cg.rotY;
    if (rig.leftArm && rig.rightArm && rig.leftForearm && rig.rightForearm) {
      rig.leftArm.rotation.x = cg.seated ? -0.42 : -0.15;
      rig.rightArm.rotation.x = cg.seated ? -0.48 : -0.2;
      rig.leftForearm.rotation.x = cg.seated ? -0.78 : -0.45;
      rig.rightForearm.rotation.x = cg.seated ? -0.82 : -0.5;
    }
    g.add(rig.group);
    if (!cg.seated) registerBox(cg.x - 0.28, cg.x + 0.28, cg.z - 0.28, cg.z + 0.28);
    idleHumans.push({
      rig,
      role: 'cafe_guest',
      baseHeadY: 0,
      baseLArmX: rig.leftArm.rotation.x,
      baseRArmX: rig.rightArm.rotation.x,
      phase: cg.phase,
    });
  });

  // B. Commuters Waiting at Halte Bus Listrik & Halte Bus Trans
  const commuters = [
    {
      x: 4.1,
      y: 0.08,
      z: 10.9,
      rotY: 0,
      seated: true,
      female: true,
      skin: 0xdca278,
      hairHex: 0x18181b,
      hair: 'sleek_bob' as const,
      shirt: 0xe0f2fe,
      over: 0x1e3a8a,
      pants: 0x0f172a,
      outfit: 'suit_tie' as const,
      glasses: true,
      stubble: false,
      brow: 'arched' as const,
      expr: 'gentle_smile' as const,
      lip: '#b85a58',
      phase: 0.3,
    },
    {
      x: 2.95,
      y: 0.08,
      z: 11.4,
      rotY: 0.2,
      seated: false,
      female: false,
      skin: 0xf2c8a4,
      hairHex: 0x5c3d28,
      hair: 'two_block' as const,
      shirt: 0xd1fae5,
      over: 0x334155,
      pants: 0x1e293b,
      outfit: 'shirt_tie' as const,
      glasses: false,
      stubble: false,
      brow: 'bold' as const,
      expr: 'warm_smile' as const,
      lip: '#cc856e',
      phase: 1.5,
    },
    {
      x: 7.55,
      y: 0.08,
      z: 22.4,
      rotY: Math.PI,
      seated: true,
      female: false,
      skin: 0xb5754c,
      hairHex: 0x27272a,
      hair: 'crop' as const,
      shirt: 0xe2e8f0,
      over: 0x0f766e,
      pants: 0x78716c,
      outfit: 'tech_jacket' as const,
      glasses: false,
      stubble: true,
      brow: 'straight' as const,
      expr: 'confident' as const,
      lip: '#a66250',
      phase: 2.7,
    },
  ];
  commuters.forEach((cm) => {
    const rig = buildHumanCharacter({
      skinHex: cm.skin,
      hairHex: cm.hairHex,
      shirtHex: cm.shirt,
      overshirtHex: cm.over,
      tieHex: 0x0284c7,
      pantsHex: cm.pants,
      outfitStyle: cm.outfit,
      hairStyle: cm.hair,
      expression: cm.expr,
      browStyle: cm.brow,
      lipHex: cm.lip,
      glasses: cm.glasses,
      stubble: cm.stubble,
      female: cm.female,
      watch: true,
      lanyard: true,
      seated: cm.seated,
    });
    if (cm.seated) rig.hips.position.y = 0.48;
    rig.group.position.set(cm.x, cm.y, cm.z);
    rig.group.rotation.y = cm.rotY;
    if (!cm.seated && rig.rightArm && rig.rightForearm) {
      rig.rightArm.rotation.x = -0.45;
      rig.rightForearm.rotation.x = -0.85;
    }
    g.add(rig.group);
    idleHumans.push({
      rig,
      role: 'commuter',
      baseHeadY: 0,
      baseLArmX: rig.leftArm.rotation.x,
      baseRArmX: rig.rightArm.rotation.x,
      phase: cm.phase,
    });
  });

  // C. Park Visitors at Taman Sudut Barat Daya & Taman Sudut Tenggara Kampus
  const parkVisitors = [
    {
      x: -21.2,
      y: 0,
      z: 26.5,
      rotY: 0,
      seated: true,
      female: true,
      skin: 0xf0c29e,
      hairHex: 0x4a2c1d,
      hair: 'chignon' as const,
      shirt: 0xfefce8,
      over: 0xd97706,
      pants: 0x57534e,
      outfit: 'smart_blouse' as const,
      skirt: true,
      earrings: true,
      glasses: false,
      lip: '#c96f6b',
      phase: 0.8,
    },
    {
      x: -19.2,
      y: 0,
      z: 29.8,
      rotY: -Math.PI * 0.65,
      seated: false,
      female: false,
      skin: 0xd4966a,
      hairHex: 0x241812,
      hair: 'side_part' as const,
      shirt: 0xf8fafc,
      over: 0x166534,
      pants: 0x1e40af,
      outfit: 'street_hoodie' as const,
      skirt: false,
      earrings: false,
      glasses: false,
      lip: '#b8705c',
      phase: 2.2,
    },
    {
      x: 68.2,
      y: 0,
      z: 9.7,
      rotY: 1.1,
      seated: false,
      female: true,
      skin: 0xf7d6ba,
      hairHex: 0x111827,
      hair: 'long_wave' as const,
      shirt: 0xfdf2f8,
      over: 0xdb2777,
      pants: 0xd6cfc2,
      outfit: 'cardigan_polo' as const,
      skirt: false,
      earrings: true,
      glasses: false,
      lip: '#e11d48',
      phase: 1.4,
    },
    {
      x: 69.2,
      y: 0,
      z: 9.4,
      rotY: -1.9,
      seated: false,
      female: false,
      skin: 0xc98a60,
      hairHex: 0x6b4423,
      hair: 'quiff' as const,
      shirt: 0xffffff,
      over: 0x0284c7,
      pants: 0x1e293b,
      outfit: 'smart_vest' as const,
      skirt: false,
      earrings: false,
      glasses: true,
      lip: '#b46c58',
      phase: 3.3,
    },
  ];
  parkVisitors.forEach((pv) => {
    const rig = buildHumanCharacter({
      skinHex: pv.skin,
      hairHex: pv.hairHex,
      shirtHex: pv.shirt,
      overshirtHex: pv.over,
      pantsHex: pv.pants,
      skirt: pv.skirt,
      outfitStyle: pv.outfit,
      hairStyle: pv.hair,
      expression: 'warm_smile',
      lipHex: pv.lip,
      earrings: pv.earrings,
      glasses: pv.glasses,
      female: pv.female,
      watch: true,
      lanyard: false,
      seated: pv.seated,
    });
    if (pv.seated) rig.hips.position.y = 0.48;
    rig.group.position.set(pv.x, pv.y, pv.z);
    rig.group.rotation.y = pv.rotY;
    g.add(rig.group);
    if (!pv.seated) registerBox(pv.x - 0.28, pv.x + 0.28, pv.z - 0.28, pv.z + 0.28);
    idleHumans.push({
      rig,
      role: 'park_bench',
      baseHeadY: 0,
      baseLArmX: rig.leftArm.rotation.x,
      baseRArmX: rig.rightArm.rotation.x,
      phase: pv.phase,
    });
  });

  // D. 6 Animated Pedestrians & Morning/Afternoon Jogger Strolling Outdoors (zero duplicate outfits/faces)
  const walkerSpecs: Array<{
    axis: 'x' | 'z';
    startX: number;
    startZ: number;
    endX: number;
    endZ: number;
    speed: number;
    t: number;
    dir: 1 | -1;
    female: boolean;
    skin: number;
    hairHex: number;
    hair: 'side_braid' | 'curtain_middle' | 'textured_fringe' | 'wolf_layer' | 'hime_bangs' | 'wavy_curl';
    shirt: number;
    over: number;
    pants: number;
    outfit: 'blazer_blouse' | 'shirt_tie' | 'tech_jacket' | 'smart_blouse' | 'cardigan_polo' | 'smart_vest';
    lip: string;
    brow: 'arched' | 'straight' | 'bold';
    expr: 'warm_smile' | 'gentle_smile' | 'confident';
    glasses?: boolean;
    stubble?: boolean;
    earrings?: boolean;
    beautyMark?: boolean;
    skirt?: boolean;
    isJogger?: boolean;
  }> = [
    {
      axis: 'x',
      startX: -18.5,
      startZ: 10.7,
      endX: 0.5,
      endZ: 10.7,
      speed: 1.15,
      t: 0.25,
      dir: 1,
      female: true,
      skin: 0xebb994,
      hairHex: 0x3b2417,
      hair: 'side_braid',
      shirt: 0xf8fafc,
      over: 0x0ea5e9,
      pants: 0x1e3a5f,
      outfit: 'blazer_blouse',
      lip: '#db2777',
      brow: 'arched',
      expr: 'warm_smile',
      earrings: true,
    },
    {
      axis: 'x',
      startX: 34.0,
      startZ: 10.8,
      endX: 44.5,
      endZ: 10.8,
      speed: 1.2,
      t: 0.65,
      dir: -1,
      female: false,
      skin: 0xf3cbb0,
      hairHex: 0x111827,
      hair: 'curtain_middle',
      shirt: 0xede9fe,
      over: 0x4338ca,
      pants: 0x27272a,
      outfit: 'shirt_tie',
      lip: '#cc836c',
      brow: 'straight',
      expr: 'confident',
      glasses: true,
    },
    {
      axis: 'x',
      startX: -14.0,
      startZ: 21.45,
      endX: 25.0,
      endZ: 21.45,
      speed: 2.35,
      t: 0.4,
      dir: 1,
      female: false,
      skin: 0xb8784e,
      hairHex: 0x292524,
      hair: 'textured_fringe',
      shirt: 0x1e293b,
      over: 0xf97316,
      pants: 0x0f172a,
      outfit: 'tech_jacket',
      lip: '#a86552',
      brow: 'bold',
      expr: 'confident',
      stubble: true,
      isJogger: true,
    },
    {
      axis: 'x',
      startX: -23.5,
      startZ: 23.25,
      endX: -7.5,
      endZ: 23.25,
      speed: 1.05,
      t: 0.5,
      dir: 1,
      female: true,
      skin: 0xdca278,
      hairHex: 0x5c3d28,
      hair: 'wolf_layer',
      shirt: 0xfaf5ff,
      over: 0x7c3aed,
      pants: 0x1e293b,
      outfit: 'smart_blouse',
      lip: '#be123c',
      brow: 'straight',
      expr: 'gentle_smile',
      beautyMark: true,
      skirt: true,
    },
    {
      axis: 'x',
      startX: 12.5,
      startZ: 22.15,
      endX: 36.0,
      endZ: 22.15,
      speed: 1.15,
      t: 0.75,
      dir: -1,
      female: true,
      skin: 0xf6d5b8,
      hairHex: 0x6b2c20,
      hair: 'hime_bangs',
      shirt: 0xfefce8,
      over: 0x10b981,
      pants: 0x78716c,
      outfit: 'cardigan_polo',
      lip: '#c96f6b',
      brow: 'arched',
      expr: 'warm_smile',
    },
    {
      axis: 'z',
      startX: -20.0,
      startZ: -0.4,
      endX: -20.0,
      endZ: 9.8,
      speed: 1.0,
      t: 0.35,
      dir: 1,
      female: false,
      skin: 0xe3b28c,
      hairHex: 0x475569,
      hair: 'wavy_curl',
      shirt: 0xe0f2fe,
      over: 0xbe123c,
      pants: 0x1e3a5f,
      outfit: 'smart_vest',
      lip: '#b46c58',
      brow: 'bold',
      expr: 'gentle_smile',
    },
  ];

  walkerSpecs.forEach((ws, idx) => {
    const rig = buildHumanCharacter({
      skinHex: ws.skin,
      hairHex: ws.hairHex,
      shirtHex: ws.shirt,
      overshirtHex: ws.over,
      tieHex: 0x4338ca,
      pantsHex: ws.pants,
      skirt: ws.skirt,
      outfitStyle: ws.outfit,
      hairStyle: ws.hair,
      expression: ws.expr,
      browStyle: ws.brow,
      lipHex: ws.lip,
      glasses: ws.glasses,
      stubble: ws.stubble,
      earrings: ws.earrings,
      beautyMark: ws.beautyMark,
      female: ws.female,
      watch: true,
      lanyard: !ws.isJogger && idx < 2,
    });
    const wx = THREE.MathUtils.lerp(ws.startX, ws.endX, ws.t);
    const wz = THREE.MathUtils.lerp(ws.startZ, ws.endZ, ws.t);
    rig.group.position.set(wx, 0, wz);
    rig.group.rotation.y =
      ws.axis === 'x'
        ? ws.dir === 1
          ? Math.PI / 2
          : -Math.PI / 2
        : ws.dir === 1
          ? 0
          : Math.PI;
    g.add(rig.group);

    walkers.push({
      rig,
      axis: ws.axis,
      startX: ws.startX,
      startZ: ws.startZ,
      endX: ws.endX,
      endZ: ws.endZ,
      speed: ws.speed,
      t: ws.t,
      dir: ws.dir,
      phase: idx * 1.15,
      pauseTimer: 0,
      isJogger: ws.isJogger,
    });
  });

  return g;
}

function buildBecak(x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.45 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.46, 0.78), frameMat);
  cabin.position.set(0, 0.52, 0.28);
  cabin.castShadow = true;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.52), cushionMat);
  seat.position.set(0, 0.68, 0.28);

  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.9, 10, 1, false, 0, Math.PI), hoodMat);
  hood.rotation.z = Math.PI / 2;
  hood.position.set(0, 0.96, 0.1);
  hood.castShadow = true;

  const rearSpine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.95), frameMat);
  rearSpine.position.set(0, 0.44, -0.45);
  const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), frameMat);
  handlePost.position.set(0, 0.76, -0.58);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.26), tireMat);
  saddle.position.set(0, 0.85, -0.42);

  for (const wx of [-0.52, 0.52]) {
    const fw = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), tireMat);
    fw.rotation.z = Math.PI / 2;
    fw.position.set(wx, 0.32, 0.32);
    g.add(fw);
  }
  const rw = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), tireMat);
  rw.rotation.z = Math.PI / 2;
  rw.position.set(0, 0.32, -0.78);

  g.add(cabin, seat, hood, rearSpine, handlePost, saddle, rw);
  return g;
}

type IndonesianCarType = 'mpv' | 'suv' | 'lcgc' | 'sedan' | 'police' | 'bus_bst' | 'bus_ev';

let cachedPoliceDoorTex: THREE.CanvasTexture | null = null;
function getPoliceDoorTexture(): THREE.CanvasTexture {
  if (!cachedPoliceDoorTex) {
    cachedPoliceDoorTex = createPoliceDoorTexture(4);
  }
  return cachedPoliceDoorTex;
}

function buildVehicleDriver(
  seatX: number,
  seatY: number,
  seatZ: number,
  wheelZ: number,
  wheelY: number,
  shirtColor: number,
  isPolice = false
): THREE.Group {
  const d = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.6 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: isPolice ? 0x1e3a8a : shirtColor,
    roughness: 0.72,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  const capVisorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 });

  // Torso leaning slightly toward steering wheel
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.17), shirtMat);
  torso.position.set(seatX, seatY + 0.19, seatZ);
  torso.rotation.x = 0.08;
  d.add(torso);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.07, 10), skinMat);
  neck.position.set(seatX, seatY + 0.38, seatZ + 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
  head.position.set(seatX, seatY + 0.47, seatZ + 0.03);
  d.add(neck, head);

  if (isPolice) {
    // Police officer peaked cap
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.07, 14), shirtMat);
    capCrown.position.set(seatX, seatY + 0.56, seatZ + 0.02);
    const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.12), capVisorMat);
    capVisor.position.set(seatX, seatY + 0.525, seatZ + 0.1);
    const capBadge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.02), badgeMat);
    capBadge.position.set(seatX, seatY + 0.56, seatZ + 0.12);
    d.add(capCrown, capVisor, capBadge);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.114, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.position.set(seatX, seatY + 0.48, seatZ + 0.015);
    d.add(hair);
  }

  // Two arms reaching from shoulders to the steering wheel rim
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Vector3(seatX + sx * 0.15, seatY + 0.31, seatZ + 0.03);
    const hand = new THREE.Vector3(seatX + sx * 0.1, wheelY + 0.04, wheelZ - 0.02);
    const mid = shoulder.clone().add(hand).multiplyScalar(0.5);
    const armLen = shoulder.distanceTo(hand);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, Math.max(0.08, armLen - 0.06), 4, 8), shirtMat);
    arm.position.copy(mid);
    arm.lookAt(hand);
    arm.rotateX(Math.PI / 2);
    d.add(arm);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), skinMat);
    fist.position.copy(hand);
    d.add(fist);
  }

  return d;
}

// Realistic & Sleek Indonesian / Cartoon-Curved Vehicles (Sport Sedan, Yellow Brio Hatchback, Police Patrol, MPV, SUV & Buses)
function buildCarMesh(
  bodyColor: number,
  variant: IndonesianCarType = 'mpv',
  plateCode = 'AD 1408 SL',
  hasDriver = false
): { group: THREE.Group; wheels: THREE.Object3D[] } {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: variant === 'police' ? 0xf8fafc : bodyColor,
    roughness: 0.22,
    metalness: variant === 'police' ? 0.16 : 0.46,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const cabinGlassMat = new THREE.MeshPhysicalMaterial({
    color: variant === 'police' ? 0x60a5fa : 0x94a3b8,
    transparent: true,
    opacity: variant === 'police' ? 0.4 : 0.36,
    roughness: 0.06,
    metalness: 0.14,
    clearcoat: 1.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
  const grilleMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
  const trimBlackMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.72 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.84 });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.65,
    roughness: 0.14,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.6,
    roughness: 0.18,
  });
  const plateMat = new THREE.MeshBasicMaterial({
    map: createLicensePlateTexture(plateCode, variant === 'bus_bst' || variant === 'bus_ev'),
  });

  const wheels: THREE.Object3D[] = [];

  const buildRealisticWheel = (wx: number, wy: number, wz: number, radius: number, width: number) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);

    const spinGroup = new THREE.Group();

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;

    const rimBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.008, 20),
      grilleMat
    );
    rimBarrel.rotation.z = Math.PI / 2;

    const rimLip = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width + 0.004, 20, 1, true),
      rimMat
    );
    rimLip.rotation.z = Math.PI / 2;

    const spokeCount = variant === 'bus_bst' || variant === 'bus_ev' ? 5 : 6;
    const spokeThick = radius * 0.11;
    for (let i = 0; i < spokeCount; i++) {
      const ang = (i / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.018, radius * 1.18, spokeThick),
        rimMat
      );
      spoke.rotation.x = ang;
      spinGroup.add(spoke);
    }

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.21, radius * 0.21, width + 0.026, 12),
      rimMat
    );
    hub.rotation.z = Math.PI / 2;

    const centerCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.1, radius * 0.1, width + 0.032, 10),
      trimBlackMat
    );
    centerCap.rotation.z = Math.PI / 2;

    spinGroup.add(tire, rimBarrel, rimLip, hub, centerCap);
    wGroup.add(spinGroup);
    g.add(wGroup);
    wheels.push(spinGroup);
  };

  if (variant === 'bus_ev') {
    const evWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.25,
      clearcoat: 0.9,
    });
    const evTealMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      roughness: 0.26,
      metalness: 0.45,
      clearcoat: 0.82,
    });
    const evSkyStripMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });

    // Sleek Low-Floor Modern Electric Bus Chassis (6.8m long)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.92, 6.75), evTealMat);
    lowerBody.position.y = 0.78;
    lowerBody.castShadow = true;

    const cabBackShell = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.32, 5.42), evWhiteMat);
    cabBackShell.position.set(0, 1.9, -0.62);
    cabBackShell.castShadow = true;

    const busRoofBar = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 1.32), evWhiteMat);
    busRoofBar.position.set(0, 2.44, 2.68);
    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.12, 6.42), evWhiteMat);
    roofCrown.position.y = 2.6;

    for (const sx of [-1.05, 1.05]) {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.28, 0.14), evWhiteMat);
      aPillar.position.set(sx, 1.88, 3.27);
      g.add(aPillar);
    }

    // Bus Cockpit interior + driver behind translucent front windshield
    const busDash = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.45), interiorMat);
    busDash.position.set(0, 1.36, 3.0);
    const busSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.42), seatMat);
    busSeat.position.set(-0.56, 1.56, 2.55);
    const busWheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 8, 16), trimBlackMat);
    busWheel.position.set(-0.56, 1.66, 2.86);
    busWheel.rotation.x = 0.85;
    g.add(busDash, busSeat, busWheel);
    if (hasDriver) {
      g.add(buildVehicleDriver(-0.56, 1.52, 2.58, 2.84, 1.66, 0x0f766e, false));
    }

    // Rooftop Battery Pack Module + Twin Cooling Louver Pods
    const batteryPod = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.26, 3.6), evTealMat);
    batteryPod.position.set(0, 2.78, -0.2);
    batteryPod.castShadow = true;
    const batteryCap = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 3.4), chromeMat);
    batteryCap.position.set(0, 2.93, -0.2);
    for (const lz of [-1.2, 0, 1.2]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 0.48), trimBlackMat);
      vent.position.set(0, 2.78, lz);
      g.add(vent);
    }

    // Flush Panoramic Glass Belt + Sloped Transparent Front Windshield
    const frontWind = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.18, 0.05), cabinGlassMat);
    frontWind.position.set(0, 1.88, 3.34);
    frontWind.rotation.x = -0.07;
    frontWind.renderOrder = 2;

    const darkTintMat = new THREE.MeshPhysicalMaterial({ color: 0x161f29, roughness: 0.08, metalness: 0.3, clearcoat: 0.9 });
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.94, 5.78), darkTintMat);
    sideWin.position.set(0, 1.92, -0.08);

    // Sleek Dark Window Dividers
    for (let pz = -2.4; pz <= 2.4; pz += 1.2) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.96, 0.08), trimBlackMat);
      pillar.position.set(0, 1.92, pz);
      g.add(pillar);
    }

    // Dual Curbside Bi-Fold Electric Boarding Doors (Left & Right visible frames)
    for (const dz of [-1.2, 1.6]) {
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.75, 0.92), darkTintMat);
      doorGlass.position.set(1.13, 1.48, dz);
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.82, 0.06), evSkyStripMat);
      doorFrame.position.set(1.13, 1.48, dz);
      g.add(doorGlass, doorFrame);
    }

    // Sky-Blue EV Lightning Belt Trim & Illuminated Cyan Destination Display
    const evAccentStripe = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.1, 6.72), evSkyStripMat);
    evAccentStripe.position.y = 1.28;

    const ledDest = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.24, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ledDest.position.set(0, 2.48, 3.37);

    // Aerodynamic Bumpers, DRL Light Strips, Extended Mirrors & Plates
    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.28, 0.2), trimBlackMat);
    fBumper.position.set(0, 0.44, 3.36);
    const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), plateMat);
    fPlate.position.set(0, 0.44, 3.47);
    const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), plateMat);
    rPlate.rotation.y = Math.PI;
    rPlate.position.set(0, 0.56, -3.4);

    // Green EV leaf accent bar on rear
    const evRearBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.12, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    evRearBadge.position.set(0, 1.28, -3.38);

    for (const sx of [-1.2, 1.2]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.16), evWhiteMat);
      mirror.position.set(sx, 2.0, 3.32);
      g.add(mirror);
    }
    for (const sx of [-0.82, 0.82]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.08), headMat);
      hl.position.set(sx, 0.68, 3.38);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.08), tailMat);
      tl.position.set(sx, 0.84, -3.38);
      g.add(hl, tl);
    }

    for (const wx of [-1.05, 1.05]) {
      for (const wz of [-2.15, 2.15]) {
        buildRealisticWheel(wx, 0.4, wz, 0.4, 0.26);
      }
    }

    g.add(
      lowerBody,
      cabBackShell,
      busRoofBar,
      roofCrown,
      batteryPod,
      batteryCap,
      frontWind,
      sideWin,
      evAccentStripe,
      ledDest,
      fBumper,
      fPlate,
      rPlate,
      evRearBadge
    );
    return { group: g, wheels };
  }

  if (variant === 'bus_bst') {
    const lowerBst = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.96, 6.4), bodyMat);
    lowerBst.position.y = 0.88;
    lowerBst.castShadow = true;

    const rearBstShell = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.14, 5.15), bodyMat);
    rearBstShell.position.set(0, 1.91, -0.62);
    rearBstShell.castShadow = true;

    const bstRoofBar = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 1.28), bodyMat);
    bstRoofBar.position.set(0, 2.38, 2.56);

    for (const sx of [-1.04, 1.04]) {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.14, 0.14), bodyMat);
      aPillar.position.set(sx, 1.84, 3.13);
      g.add(aPillar);
    }

    const bstDash = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.44), interiorMat);
    bstDash.position.set(0, 1.44, 2.86);
    const bstSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.42), seatMat);
    bstSeat.position.set(-0.56, 1.62, 2.42);
    const bstWheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 8, 16), trimBlackMat);
    bstWheel.position.set(-0.56, 1.72, 2.72);
    bstWheel.rotation.x = 0.85;
    g.add(bstDash, bstSeat, bstWheel);
    if (hasDriver) {
      g.add(buildVehicleDriver(-0.56, 1.56, 2.44, 2.7, 1.72, 0xd97706, false));
    }

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.14, 6.15),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    roof.position.y = 2.52;

    // AC Roof Pod
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.24, 2.2), chromeMat);
    acPod.position.set(0, 2.66, -0.4);

    // Panoramic transparent front windshield + side window belt
    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.08, 0.05), cabinGlassMat);
    frontWin.position.set(0, 1.82, 3.19);
    frontWin.renderOrder = 2;

    const darkTintMat = new THREE.MeshPhysicalMaterial({ color: 0x161f29, roughness: 0.08, metalness: 0.3, clearcoat: 0.9 });
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.82, 5.4), darkTintMat);
    sideWin.position.set(0, 1.82, -0.1);

    // Side window pillars
    for (let pz = -2.4; pz <= 2.4; pz += 1.2) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.84, 0.1), bodyMat);
      pillar.position.set(0, 1.82, pz);
      g.add(pillar);
    }

    // Batik Trans Waist Stripe & LED Destination Sign
    const batikStripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 0.24, 6.42),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
    );
    batikStripe.position.y = 0.85;

    const ledSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.24, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    ledSign.position.set(0, 2.42, 3.22);

    // Bus front bumper + Indonesian yellow plate + extended mirrors
    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.26, 0.2), trimBlackMat);
    fBumper.position.set(0, 0.52, 3.18);
    const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), plateMat);
    fPlate.position.set(0, 0.52, 3.29);
    const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), plateMat);
    rPlate.rotation.y = Math.PI;
    rPlate.position.set(0, 0.56, -3.22);

    for (const sx of [-1.18, 1.18]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.16), trimBlackMat);
      mirror.position.set(sx, 1.95, 3.15);
      g.add(mirror);
    }
    for (const sx of [-0.74, 0.74]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), headMat);
      hl.position.set(sx, 0.72, 3.21);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), tailMat);
      tl.position.set(sx, 0.82, -3.21);
      g.add(hl, tl);
    }

    for (const wx of [-1.04, 1.04]) {
      for (const wz of [-2.0, 2.0]) {
        buildRealisticWheel(wx, 0.39, wz, 0.39, 0.26);
      }
    }
    g.add(lowerBst, rearBstShell, bstRoofBar, roof, acPod, frontWin, sideWin, batikStripe, ledSign, fBumper, fPlate, rPlate);
    return { group: g, wheels };
  }

  // Open-Cabin Curved Small Cars (Sport Sedan, Yellow Brio Hatchback, Cartoon Police Car, MPV, SUV)
  // Built with separate Lower Hull + Real Interior (Seats, Dashboard, Steering Wheel, Driver) + Curved Roof & Clear Glass!
  const specMap: Record<
    Exclude<IndonesianCarType, 'bus_bst' | 'bus_ev'>,
    {
      L: number;
      W: number;
      groundY: number;
      beltY: number;
      roofY: number;
      wr: number;
      wheelZ: number;
      noseZ: number;
      hoodStartZ: number;
      hoodY: number;
      aTopZ: number;
      cTopZ: number;
      trunkStartZ: number;
      trunkY: number;
      hasSpoiler: boolean;
      hasDucktail: boolean;
      roofRails: boolean;
      driverShirt: number;
    }
  > = {
    sedan: {
      L: 4.44,
      W: 1.78,
      groundY: 0.16,
      beltY: 0.82,
      roofY: 1.4,
      wr: 0.31,
      wheelZ: 1.38,
      noseZ: 2.18,
      hoodStartZ: 0.76,
      hoodY: 0.84,
      aTopZ: 0.18,
      cTopZ: -0.92,
      trunkStartZ: -1.58,
      trunkY: 0.92,
      hasSpoiler: false,
      hasDucktail: true,
      roofRails: false,
      driverShirt: 0x2563eb,
    },
    lcgc: {
      L: 3.74,
      W: 1.68,
      groundY: 0.18,
      beltY: 0.8,
      roofY: 1.44,
      wr: 0.29,
      wheelZ: 1.16,
      noseZ: 1.84,
      hoodStartZ: 0.68,
      hoodY: 0.83,
      aTopZ: 0.14,
      cTopZ: -1.30,
      trunkStartZ: -1.78,
      trunkY: 0.82,
      hasSpoiler: true,
      hasDucktail: false,
      roofRails: false,
      driverShirt: 0xea580c,
    },
    police: {
      L: 4.24,
      W: 1.78,
      groundY: 0.18,
      beltY: 0.84,
      roofY: 1.48,
      wr: 0.32,
      wheelZ: 1.28,
      noseZ: 2.08,
      hoodStartZ: 0.76,
      hoodY: 0.86,
      aTopZ: 0.26,
      cTopZ: -0.84,
      trunkStartZ: -1.42,
      trunkY: 0.92,
      hasSpoiler: false,
      hasDucktail: false,
      roofRails: false,
      driverShirt: 0x1e3a8a,
    },
    mpv: {
      L: 4.38,
      W: 1.76,
      groundY: 0.21,
      beltY: 0.88,
      roofY: 1.56,
      wr: 0.32,
      wheelZ: 1.34,
      noseZ: 2.15,
      hoodStartZ: 0.82,
      hoodY: 0.9,
      aTopZ: 0.26,
      cTopZ: -1.60,
      trunkStartZ: -2.06,
      trunkY: 0.9,
      hasSpoiler: true,
      hasDucktail: false,
      roofRails: true,
      driverShirt: 0x0d9488,
    },
    suv: {
      L: 4.54,
      W: 1.84,
      groundY: 0.25,
      beltY: 0.96,
      roofY: 1.66,
      wr: 0.36,
      wheelZ: 1.4,
      noseZ: 2.24,
      hoodStartZ: 0.82,
      hoodY: 0.98,
      aTopZ: 0.2,
      cTopZ: -1.62,
      trunkStartZ: -2.14,
      trunkY: 0.96,
      hasSpoiler: true,
      hasDucktail: false,
      roofRails: true,
      driverShirt: 0x334155,
    },
  };

  const sp = specMap[variant];
  const bodyBevel = 0.045;
  const bodyDepth = sp.W - bodyBevel * 2 - 0.04;
  const rZ = -sp.L / 2;
  const fZ = sp.L / 2;
  const archR = sp.wr + 0.09;
  const sillY = sp.groundY + 0.04;

  // 1. Sculpted Lower Body Hull ONLY up to Beltline/Hood (leaving upper cabin completely OPEN!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(rZ + 0.12, sillY + 0.03);
  lowerShape.lineTo(-sp.wheelZ - archR, sillY);
  lowerShape.absarc(-sp.wheelZ, sp.wr, archR, Math.PI, 0, true);
  lowerShape.lineTo(sp.wheelZ - archR, sillY);
  lowerShape.absarc(sp.wheelZ, sp.wr, archR, Math.PI, 0, true);
  lowerShape.lineTo(fZ - 0.12, sillY + 0.02);
  lowerShape.quadraticCurveTo(fZ + 0.02, sp.groundY + 0.22, sp.noseZ - 0.04, sp.hoodY - 0.14);
  lowerShape.quadraticCurveTo(fZ - 0.42, sp.hoodY + 0.04, sp.hoodStartZ, sp.hoodY);
  // Flat beltline across cabin doors back to C-pillar base / rear deck
  lowerShape.lineTo(sp.trunkStartZ, sp.trunkY);
  if (sp.hasDucktail) {
    lowerShape.lineTo(rZ + 0.12, sp.trunkY + 0.05);
    lowerShape.lineTo(rZ + 0.06, sp.trunkY - 0.02);
  } else {
    lowerShape.quadraticCurveTo(rZ + 0.2, sp.trunkY + 0.02, rZ + 0.06, sp.trunkY - 0.08);
  }
  lowerShape.quadraticCurveTo(rZ - 0.02, (sp.trunkY + sillY) * 0.5, rZ + 0.12, sillY + 0.03);

  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: bodyDepth,
    bevelEnabled: true,
    bevelThickness: bodyBevel,
    bevelSize: bodyBevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  const lowerMesh = new THREE.Mesh(lowerGeo, bodyMat);
  lowerMesh.rotation.y = -Math.PI / 2;
  lowerMesh.position.x = bodyDepth / 2;
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  g.add(lowerMesh);

  // Dark inner chassis core & wheel-well liners behind the cutouts
  const underChassis = new THREE.Mesh(
    new THREE.BoxGeometry(sp.W - 0.58, 0.34, sp.L - 0.55),
    trimBlackMat
  );
  underChassis.position.set(0, sp.groundY + 0.16, 0);
  g.add(underChassis);

  for (const wx of [-sp.W / 2 + 0.05, sp.W / 2 - 0.05]) {
    for (const wz of [-sp.wheelZ, sp.wheelZ]) {
      const liner = new THREE.Mesh(
        new THREE.CylinderGeometry(sp.wr + 0.045, sp.wr + 0.045, 0.32, 16, 1, false, 0, Math.PI),
        trimBlackMat
      );
      liner.rotation.z = Math.PI / 2;
      liner.rotation.x = Math.PI / 2;
      liner.position.set(wx < 0 ? -sp.W / 2 + 0.24 : sp.W / 2 - 0.24, sp.wr, wz);
      g.add(liner);

      const archTrim = new THREE.Mesh(
        new THREE.TorusGeometry(sp.wr + 0.055, 0.028, 8, 16, Math.PI),
        trimBlackMat
      );
      archTrim.rotation.y = Math.PI / 2;
      archTrim.position.set(wx < 0 ? -sp.W / 2 + 0.015 : sp.W / 2 - 0.015, sp.wr, wz);
      g.add(archTrim);

      buildRealisticWheel(wx, sp.wr, wz, sp.wr, 0.22);
    }
  }

  // 2. Real Cabin Interior (Dashboard, Steering Wheel, Bucket Seats, Rear Bench & Seated Driver!)
  const cabFloorY = sp.beltY - 0.16;
  const dashZ = sp.hoodStartZ - 0.16;
  const seatFrontZ = sp.hoodStartZ - 0.56;
  const steerZ = sp.hoodStartZ - 0.28;
  const steerY = sp.beltY + 0.1;

  // Interior cowl / dashboard & instrument binnacle
  const dash = new THREE.Mesh(new THREE.BoxGeometry(sp.W - 0.28, 0.24, 0.32), interiorMat);
  dash.position.set(0, sp.beltY - 0.02, dashZ);
  const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.22), trimBlackMat);
  binnacle.position.set(-0.34, sp.beltY + 0.09, dashZ - 0.02);
  g.add(dash, binnacle);

  // Right-Hand-Drive Steering Wheel + Column
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 8), trimBlackMat);
  steerCol.position.set(-0.34, steerY - 0.04, steerZ + 0.08);
  steerCol.rotation.x = 0.75;
  const steerRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 18), trimBlackMat);
  steerRim.position.set(-0.34, steerY, steerZ);
  steerRim.rotation.x = -0.38;
  const steerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), chromeMat);
  steerHub.position.set(-0.34, steerY, steerZ);
  steerHub.rotation.x = Math.PI / 2 - 0.38;
  g.add(steerCol, steerRim, steerHub);

  // Two Front Bucket Seats + Headrests
  for (const sx of [-0.34, 0.34]) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.44), seatMat);
    cushion.position.set(sx, cabFloorY + 0.06, seatFrontZ + 0.08);
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.11), seatMat);
    backRest.position.set(sx, cabFloorY + 0.28, seatFrontZ - 0.1);
    backRest.rotation.x = -0.18;
    const headRest = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.08), trimBlackMat);
    headRest.position.set(sx, cabFloorY + 0.54, seatFrontZ - 0.14);
    g.add(cushion, backRest, headRest);
  }

  // Rear Bench Seat
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(sp.W - 0.42, 0.36, 0.16), seatMat);
  rearBench.position.set(0, cabFloorY + 0.22, sp.cTopZ + 0.18);
  rearBench.rotation.x = -0.15;
  g.add(rearBench);

  // Seated Driver visible behind the clear front windshield & side glass!
  if (hasDriver) {
    g.add(
      buildVehicleDriver(
        -0.34,
        cabFloorY + 0.1,
        seatFrontZ + 0.02,
        steerZ,
        steerY,
        sp.driverShirt,
        variant === 'police'
      )
    );
  }

  // 3. Sculpted Curved Roof Cap + Slim A/B/C-Pillars Framing the Open Cabin
  const roofShape = new THREE.Shape();
  const roofThick = 0.065;
  roofShape.moveTo(sp.aTopZ, sp.roofY - roofThick);
  roofShape.bezierCurveTo(
    sp.aTopZ - (sp.aTopZ - sp.cTopZ) * 0.3,
    sp.roofY + 0.055 - roofThick,
    sp.cTopZ + (sp.aTopZ - sp.cTopZ) * 0.3,
    sp.roofY + 0.045 - roofThick,
    sp.cTopZ,
    sp.roofY - 0.03 - roofThick
  );
  if (sp.hasSpoiler) {
    roofShape.lineTo(sp.cTopZ - 0.15, sp.roofY - 0.05);
    roofShape.lineTo(sp.cTopZ - 0.17, sp.roofY + 0.02);
    roofShape.lineTo(sp.cTopZ, sp.roofY - 0.02);
  } else {
    roofShape.lineTo(sp.cTopZ, sp.roofY - 0.02);
  }
  roofShape.bezierCurveTo(
    sp.cTopZ + (sp.aTopZ - sp.cTopZ) * 0.3,
    sp.roofY + 0.06,
    sp.aTopZ - (sp.aTopZ - sp.cTopZ) * 0.3,
    sp.roofY + 0.065,
    sp.aTopZ,
    sp.roofY
  );
  roofShape.closePath();

  const roofDepth = sp.W - 0.24;
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: roofDepth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 14,
  });
  const roofMesh = new THREE.Mesh(roofGeo, bodyMat);
  roofMesh.rotation.y = -Math.PI / 2;
  roofMesh.position.x = roofDepth / 2;
  roofMesh.castShadow = true;
  g.add(roofMesh);

  // Slim Left & Right A-Pillars, B-Pillars, C-Pillars + Side Mirrors + Door Handles
  const aStart = new THREE.Vector3(0, sp.hoodY - 0.02, sp.hoodStartZ);
  const aEnd = new THREE.Vector3(0, sp.roofY - 0.03, sp.aTopZ);
  const aLen = aStart.distanceTo(aEnd);
  const aMid = aStart.clone().add(aEnd).multiplyScalar(0.5);

  const cStart = new THREE.Vector3(0, sp.trunkY - 0.02, sp.trunkStartZ + 0.04);
  const cEnd = new THREE.Vector3(0, sp.roofY - 0.05, sp.cTopZ);
  const cLen = cStart.distanceTo(cEnd);
  const cMid = cStart.clone().add(cEnd).multiplyScalar(0.5);

  const bPillarZ = (sp.aTopZ + sp.cTopZ) * 0.5 + 0.06;

  for (const sx of [-1, 1]) {
    const px = sx * (sp.W / 2 - 0.095);

    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.075, aLen + 0.04), bodyMat);
    aPillar.position.set(px, aMid.y, aMid.z);
    aPillar.lookAt(px, aEnd.y, aEnd.z);
    g.add(aPillar);

    const bPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, sp.roofY - sp.beltY - 0.04, 0.1),
      trimBlackMat
    );
    bPillar.position.set(px, (sp.beltY + sp.roofY) * 0.5, bPillarZ);
    g.add(bPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, cLen + 0.04), bodyMat);
    cPillar.position.set(px, cMid.y, cMid.z);
    cPillar.lookAt(px, cEnd.y, cEnd.z);
    g.add(cPillar);

    // Body-colored wing mirror
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.085, 0.11), bodyMat);
    mirror.position.set(sx * (sp.W / 2 + 0.055), sp.beltY + 0.07, sp.hoodStartZ - 0.12);
    g.add(mirror);

    // Front & rear door handles
    for (const hz of [bPillarZ + 0.22, bPillarZ - 0.36]) {
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.036, 0.15),
        variant === 'police' ? trimBlackMat : bodyMat
      );
      handle.position.set(sx * (sp.W / 2 - 0.006), sp.beltY - 0.07, hz);
      g.add(handle);
    }
  }

  // Fuel filler cap on left rear quarter
  const fuelCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.016, 14),
    trimBlackMat
  );
  fuelCap.rotation.z = Math.PI / 2;
  fuelCap.position.set(-sp.W / 2 + 0.008, sp.beltY - 0.05, -sp.wheelZ - 0.08);
  g.add(fuelCap);

  // 4. Translucent Clear-Tinted Front Windshield, Rear Glass & Side Windows (so driver & interior show clearly!)
  const wDx = sp.hoodStartZ - sp.aTopZ;
  const wDy = sp.roofY - sp.hoodY;
  const frontWind = new THREE.Mesh(
    new THREE.BoxGeometry(sp.W - 0.22, 0.025, Math.hypot(wDx, wDy)),
    cabinGlassMat
  );
  frontWind.position.set(0, aMid.y + 0.01, aMid.z);
  frontWind.rotation.x = Math.atan2(wDy, wDx);
  frontWind.renderOrder = 2;
  g.add(frontWind);

  // Subtle diagonal windshield reflection glare + dual wipers so glass is immediately readable
  const glareMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const frontGlare = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, Math.hypot(wDx, wDy) * 0.72),
    glareMat
  );
  frontGlare.position.set(0.32, aMid.y + 0.025, aMid.z + 0.015);
  frontGlare.rotation.x = Math.atan2(wDy, wDx) - Math.PI / 2;
  frontGlare.rotation.z = -0.25;
  frontGlare.renderOrder = 3;
  g.add(frontGlare);

  for (const wx of [-0.28, 0.22]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.024), trimBlackMat);
    wiper.position.set(wx, sp.hoodY + 0.03, sp.hoodStartZ - 0.04);
    wiper.rotation.y = 0.14;
    g.add(wiper);
  }

  const rwDx = sp.cTopZ - (sp.trunkStartZ + 0.04);
  const rwDy = sp.roofY - sp.trunkY;
  const rearWind = new THREE.Mesh(
    new THREE.BoxGeometry(sp.W - 0.24, 0.025, Math.hypot(rwDx, rwDy)),
    cabinGlassMat
  );
  rearWind.position.set(0, cMid.y + 0.01, cMid.z);
  rearWind.rotation.x = -Math.atan2(rwDy, rwDx);
  rearWind.renderOrder = 2;
  g.add(rearWind);

  // Side window translucent glass sheets fitted inside A-B-C pillar openings
  const sideWinShape = new THREE.Shape();
  sideWinShape.moveTo(sp.hoodStartZ - 0.04, sp.beltY + 0.01);
  sideWinShape.lineTo(sp.aTopZ - 0.02, sp.roofY - 0.05);
  sideWinShape.lineTo(sp.cTopZ + 0.02, sp.roofY - 0.06);
  sideWinShape.lineTo(sp.trunkStartZ + 0.08, sp.trunkY + 0.01);
  sideWinShape.closePath();

  const sidePaneGeo = new THREE.ShapeGeometry(sideWinShape);
  for (const sx of [-1, 1]) {
    const sidePane = new THREE.Mesh(sidePaneGeo, cabinGlassMat);
    sidePane.rotation.y = -Math.PI / 2;
    sidePane.position.x = sx * (sp.W / 2 - 0.092);
    sidePane.renderOrder = 2;
    g.add(sidePane);
  }

  // Roof Accessories & Two-Tone Contoured Police Livery
  if (variant === 'police') {
    const policeBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      roughness: 0.24,
      metalness: 0.26,
      clearcoat: 0.88,
    });
    const policeNavyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });

    // Contoured Blue Front Fender Cap (preserves the exact front wheel arch cutout!)
    const frontFenderShape = new THREE.Shape();
    frontFenderShape.moveTo(sp.wheelZ - archR - 0.08, sillY);
    frontFenderShape.absarc(sp.wheelZ, sp.wr, archR, Math.PI, 0, true);
    frontFenderShape.lineTo(fZ - 0.12, sillY + 0.02);
    frontFenderShape.quadraticCurveTo(fZ + 0.02, sp.groundY + 0.22, sp.noseZ - 0.04, sp.hoodY - 0.14);
    frontFenderShape.lineTo(sp.wheelZ - archR - 0.08, sp.hoodY - 0.1);
    frontFenderShape.closePath();

    const fBlueDepth = sp.W - 0.02;
    const fBlueMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(frontFenderShape, {
        depth: fBlueDepth,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 14,
      }),
      policeBlueMat
    );
    fBlueMesh.rotation.y = -Math.PI / 2;
    fBlueMesh.position.x = fBlueDepth / 2;
    g.add(fBlueMesh);

    // Contoured Blue Rear Quarter Wrap (preserves rear wheel arch cutout!)
    const rearFenderShape = new THREE.Shape();
    rearFenderShape.moveTo(rZ + 0.12, sillY + 0.03);
    rearFenderShape.lineTo(-sp.wheelZ - archR, sillY);
    rearFenderShape.absarc(-sp.wheelZ, sp.wr, archR, Math.PI, 0, true);
    rearFenderShape.lineTo(-sp.wheelZ + archR + 0.1, sillY);
    rearFenderShape.lineTo(-sp.wheelZ + archR + 0.1, sp.trunkY - 0.02);
    rearFenderShape.lineTo(sp.trunkStartZ, sp.trunkY);
    rearFenderShape.quadraticCurveTo(rZ + 0.2, sp.trunkY + 0.02, rZ + 0.06, sp.trunkY - 0.08);
    rearFenderShape.quadraticCurveTo(rZ - 0.02, (sp.trunkY + sillY) * 0.5, rZ + 0.12, sillY + 0.03);

    const rBlueMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(rearFenderShape, {
        depth: fBlueDepth,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: 14,
      }),
      policeBlueMat
    );
    rBlueMesh.rotation.y = -Math.PI / 2;
    rBlueMesh.position.x = fBlueDepth / 2;
    g.add(rBlueMesh);

    // Dark navy bumpers front & back
    const polFrontBumper = new THREE.Mesh(new THREE.BoxGeometry(sp.W + 0.01, 0.22, 0.24), policeNavyMat);
    polFrontBumper.position.set(0, sp.groundY + 0.12, fZ - 0.08);
    const polRearBumper = new THREE.Mesh(new THREE.BoxGeometry(sp.W + 0.01, 0.22, 0.22), policeNavyMat);
    polRearBumper.position.set(0, sp.groundY + 0.12, rZ + 0.08);

    // Side door "POLICE" + diagonal blue stripes decals on white left & right doors
    const polDoorMat = new THREE.MeshStandardMaterial({
      map: getPoliceDoorTexture(),
      roughness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    for (const sx of [-1, 1]) {
      const doorDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.5), polDoorMat);
      doorDecal.position.set(sx * (sp.W / 2 - 0.012), sp.groundY + 0.39, -0.02);
      doorDecal.rotation.y = sx * (Math.PI / 2);
      g.add(doorDecal);
    }

    // Signature Red-White-Blue Cylindrical Siren Lightbar mounted on Roof!
    const sirenY = sp.roofY + 0.13;
    const sirenZ = (sp.aTopZ + sp.cTopZ) * 0.5 + 0.1;
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const whiteBarMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const podL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 14), redMat);
    podL.rotation.z = Math.PI / 2;
    podL.position.set(-0.34, sirenY, sirenZ);
    const podC = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 14), whiteBarMat);
    podC.rotation.z = Math.PI / 2;
    podC.position.set(0, sirenY, sirenZ);
    const podR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 14), blueMat);
    podR.rotation.z = Math.PI / 2;
    podR.position.set(0.34, sirenY, sirenZ);

    for (const bx of [-0.36, 0.36]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), trimBlackMat);
      bracket.position.set(bx, sp.roofY + 0.04, sirenZ);
      g.add(bracket);
    }
    g.add(polFrontBumper, polRearBumper, podL, podC, podR);
  } else {
    if (sp.roofRails) {
      for (const rx of [-0.5, 0.5]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, (sp.aTopZ - sp.cTopZ) * 0.78), chromeMat);
        rail.position.set(rx, sp.roofY + 0.04, (sp.aTopZ + sp.cTopZ) * 0.5);
        g.add(rail);
      }
    }
    const antenna = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 4), bodyMat);
    antenna.position.set(0, sp.roofY + 0.05, sp.cTopZ + 0.22);
    antenna.scale.set(0.55, 1, 1.8);
    g.add(antenna);
  }

  // Front Grille, Lower Air Dam, Wrapped LED Headlamps, Foglamp Bezels & License Plate
  const frontDam = new THREE.Mesh(new THREE.BoxGeometry(sp.W * 0.66, 0.16, 0.12), grilleMat);
  frontDam.position.set(0, sp.groundY + 0.15, fZ - 0.03);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(sp.W * 0.54, 0.18, 0.08), grilleMat);
  grille.position.set(0, sp.groundY + 0.39, fZ - 0.05);
  const grilleChrome = new THREE.Mesh(new THREE.BoxGeometry(sp.W * 0.58, 0.035, 0.09), chromeMat);
  grilleChrome.position.set(0, sp.groundY + 0.47, fZ - 0.045);

  const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.13), plateMat);
  fPlate.position.set(0, sp.groundY + 0.19, fZ + 0.038);

  const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.13), plateMat);
  rPlate.rotation.y = Math.PI;
  rPlate.position.set(0, sp.groundY + 0.34, rZ - 0.02);

  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.14), headMat);
    hl.position.set(sx * (sp.W * 0.34), sp.groundY + 0.41, fZ - 0.1);
    hl.rotation.y = sx * -0.22;

    const fogPod = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.09), trimBlackMat);
    fogPod.position.set(sx * (sp.W * 0.36), sp.groundY + 0.19, fZ - 0.06);
    const fogBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 10), headMat);
    fogBulb.rotation.x = Math.PI / 2;
    fogBulb.position.set(sx * (sp.W * 0.36), sp.groundY + 0.19, fZ - 0.03);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.14), tailMat);
    tl.position.set(sx * (sp.W * 0.34), sp.trunkY - 0.15, rZ + 0.09);
    tl.rotation.y = sx * 0.2;
    const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.06), tailMat);
    reflector.position.set(sx * (sp.W * 0.34), sp.groundY + 0.16, rZ + 0.05);

    g.add(hl, fogPod, fogBulb, tl, reflector);
  }

  g.add(frontDam, grille, grilleChrome, fPlate, rPlate);
  return { group: g, wheels };
}

// Indonesian Scooter / Matic Motorbike (Honda Beat / Vario / NMAX silhouette)
function buildIndonesianMotorbikeMesh(bodyColor: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.75,
  });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.5,
  });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.45 });

  for (const wz of [-0.62, 0.62]) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 14), blackMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(0, 0.24, wz);
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 10), chromeMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(0, 0.24, wz);
    g.add(tire, rim);
  }

  // Floorboard & rear body
  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.65), blackMat);
  floorboard.position.set(0, 0.28, 0.04);
  const rearFairing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.74), bodyMat);
  rearFairing.position.set(0, 0.54, -0.34);
  rearFairing.castShadow = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.72), blackMat);
  seat.position.set(0, 0.74, -0.28);

  // Front shield apron & handlebars
  const frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.54, 0.28), bodyMat);
  frontApron.position.set(0, 0.64, 0.44);
  frontApron.rotation.x = -0.22;
  frontApron.castShadow = true;

  const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.06), headMat);
  headLight.position.set(0, 0.74, 0.57);
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.05), tailMat);
  tailLight.position.set(0, 0.62, -0.72);

  const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.06), blackMat);
  handlebar.position.set(0, 1.0, 0.36);
  for (const sx of [-0.26, 0.26]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.03), blackMat);
    mirror.position.set(sx, 1.12, 0.34);
    g.add(mirror);
  }
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.52, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.19, 0.28, -0.45);

  g.add(floorboard, rearFairing, seat, frontApron, headLight, tailLight, handlebar, exhaust);
  return g;
}

// 1. Museum Radya Pustaka Solo (Uniform neutral smoked glass)
function buildSoloMuseum(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.76 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const doorGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x1e2936, roughness: 0.12, metalness: 0.35, clearcoat: 0.6 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.52, 8.2), stoneMat);
  plinth.position.y = 0.26;
  plinth.receiveShadow = true;

  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.4 + s * 0.35, 0.16, 0.42), stoneMat);
    step.position.set(0, 0.42 - s * 0.16, -4.25 - s * 0.32);
    g.add(step);
  }

  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.3, 6.2), creamMat);
  mainHall.position.set(0, 2.15, 0.45);
  mainHall.castShadow = true;
  mainHall.receiveShadow = true;

  for (let i = 0; i < 6; i++) {
    const cx = -3.8 + i * 1.52;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.2, 12), creamMat);
    col.position.set(cx, 2.12, -3.55);
    col.castShadow = true;
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.46), stoneMat);
    colBase.position.set(cx, 0.62, -3.55);
    g.add(col, colBase);
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.16), teakMat);
  door.position.set(0, 1.7, -2.66);
  for (const wx of [-2.6, 2.6]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.65, 0.14), doorGlassMat);
    win.position.set(wx, 2.0, -2.66);
    g.add(win);
  }

  const roof = buildJogloRoof(9.4, 7.8, 3.88, 1.45, 1.35, gentengMat, teakMat, brassMat);
  const verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 1.8), gentengMat);
  verandaRoof.position.set(0, 3.72, -3.35);
  verandaRoof.rotation.x = 0.22;
  verandaRoof.castShadow = true;

  const signTex = createSignboardTexture('MUSEUM RADYA PUSTAKA', '#78350f', '#fef3c7', '#d4af37', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.78, 0.14),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
  );
  sign.position.set(0, 4.18, -4.08);
  sign.rotation.y = Math.PI;

  g.add(plinth, mainHall, door, roof, verandaRoof, sign);
  return g;
}

// 2. Rumah Joglo Batik Laweyan
function buildRumahJogloSolo(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.82 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9f4a2e, roughness: 0.88 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.72 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.34, 7.6), floorMat);
  base.position.y = 0.17;
  base.receiveShadow = true;

  const dalem = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.75, 4.2), plasterMat);
  dalem.position.set(0, 1.7, 1.15);
  dalem.castShadow = true;

  const gebyokWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.55, 0.18), teakMat);
  gebyokWall.position.set(0, 1.62, -0.96);

  for (const px of [-3.4, -1.3, 1.3, 3.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.65, 8), teakMat);
    pillar.position.set(px, 1.66, -3.15);
    pillar.castShadow = true;
    const umpak = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.36), floorMat);
    umpak.position.set(px, 0.42, -3.15);
    g.add(pillar, umpak);
  }

  for (const sx of [-4.2, 4.2]) {
    const sideFence = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 7.2), brickMat);
    sideFence.position.set(sx, 0.48, 0);
    g.add(sideFence);
  }

  for (const bx of [-2.3, 2.3]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.12), teakMat);
    stand.position.set(bx, 0.95, -2.0);
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.92, 0.14),
      new THREE.MeshStandardMaterial({ color: bx < 0 ? 0x9a3412 : 0x1e3a8a, roughness: 0.78 })
    );
    cloth.position.set(bx, 0.95, -2.0);
    g.add(stand, cloth);
  }

  const roof = buildJogloRoof(8.6, 7.2, 3.12, 1.25, 1.3, gentengMat, teakMat, brassMat);

  const signTex = createSignboardTexture('RUMAH BATIK LAWEYAN', '#451a03', '#fef3c7', '#f59e0b', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.66, 0.12),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.42 })
  );
  sign.position.set(0, 2.9, -3.55);
  sign.rotation.y = Math.PI;

  g.add(base, dalem, gebyokWall, roof, sign);
  return g;
}

// 3. Rumah Warga Solo (Uniform realistic smoked glass, no bright blue glass)
function buildRumahWargaSolo(
  x: number,
  z: number,
  wallHex: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  facingNorth = true
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (!facingNorth) g.rotation.y = Math.PI;

  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.75 });
  const winMat = new THREE.MeshPhysicalMaterial({ color: 0x22303e, roughness: 0.12, metalness: 0.35, clearcoat: 0.65 });

  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 5.8), wallMat);
  houseBody.position.set(0, 1.5, 0.4);
  houseBody.castShadow = true;
  houseBody.receiveShadow = true;

  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 1.4), trimMat);
  porchFloor.position.set(-1.1, 0.09, -3.0);
  const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 1.5), gentengMat);
  porchCanopy.position.set(-1.1, 2.58, -3.1);
  porchCanopy.rotation.x = 0.2;
  porchCanopy.castShadow = true;

  for (const px of [-3.1, 0.9]) {
    const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.45, 0.22), wallMat);
    pCol.position.set(px, 1.3, -3.65);
    g.add(pCol);
  }

  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.12), teakMat);
  frontDoor.position.set(-1.1, 1.15, -2.52);
  for (const wx of [1.6, -2.6]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.35, 0.1), teakMat);
    winFrame.position.set(wx, 1.6, -2.51);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.22, 0.12), winMat);
    win.position.set(wx, 1.6, -2.52);
    g.add(winFrame, win);
  }

  const fenceL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 0.2), wallMat);
  fenceL.position.set(-2.3, 0.5, -3.95);
  const fenceR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.2), wallMat);
  fenceR.position.set(3.0, 0.5, -3.95);

  const roof = buildLimasanRoof(7.4, 6.2, 3.05, 1.75, gentengMat, teakMat);

  g.add(houseBody, porchFloor, porchCanopy, frontDoor, fenceL, fenceR, roof);
  return g;
}

// 4. Hotel Kusuma Modern Twin-Tower (Teal curtain-wall glass + cream stepped wing like modern cityscape)
function buildHotelSolo(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const mainGlassTex = createSoloFacadeTexture('#1f657a', '#164554', 5, 6, maxAnisotropy, true);
  const wingTex = createSoloFacadeTexture('#57a0b0', '#e2eff4', 4, 5, maxAnisotropy, false);
  const towerMat = new THREE.MeshStandardMaterial({ map: mainGlassTex, roughness: 0.45, metalness: 0.22 });
  const wingMat = new THREE.MeshStandardMaterial({ map: wingTex, roughness: 0.58 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.68 });
  const lobbyGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x20687d, roughness: 0.1, metalness: 0.25, clearcoat: 0.75 });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.0, 14.2), creamMat);
  podium.position.y = 1.5;
  podium.castShadow = true;
  podium.receiveShadow = true;

  // Primary tall teal glass curtain-wall tower + stepped lower wing
  const towerMain = new THREE.Mesh(new THREE.BoxGeometry(8.4, 14.2, 7.2), towerMat);
  towerMain.position.set(0, 3.0 + 7.1, -2.6);
  towerMain.castShadow = true;
  const towerCrown = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.45, 7.6), creamMat);
  towerCrown.position.set(0, 17.35, -2.6);

  const towerWing = new THREE.Mesh(new THREE.BoxGeometry(7.8, 10.6, 5.8), wingMat);
  towerWing.position.set(0.3, 3.0 + 5.3, 3.8);
  towerWing.castShadow = true;
  const wingCrown = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.42, 6.2), creamMat);
  wingCrown.position.set(0.3, 13.75, 3.8);

  const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 5.2), lobbyGlassMat);
  lobbyGlass.position.set(4.82, 1.35, 0);
  const lobbyCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 6.0), creamMat);
  lobbyCanopy.position.set(5.4, 2.85, 0);
  lobbyCanopy.castShadow = true;

  // Subtle decorative terracotta roof accent pod kept clean
  const rooftopMech = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 3.4), gentengMat);
  rooftopMech.position.set(-0.5, 18.0, -2.6);

  const signTex = createSignboardTexture('HOTEL KUSUMA RAYA', '#164554', '#f8fafc', '#fbbf24', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.0, 5.6),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  sign.position.set(4.92, 3.45, 0);
  sign.rotation.y = Math.PI / 2;

  void teakMat;
  void brassMat;
  g.add(podium, towerMain, towerCrown, towerWing, wingCrown, lobbyGlass, lobbyCanopy, rooftopMech, sign);
  return g;
}

// 5. Balai Kota Solo (Crisp White Modern Civic Hall with Uniform Ice-Blue Glass & Flat Parapet)
function buildBalaiKotaSolo(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const facadeTex = createSoloFacadeTexture('#f4f1ea', '#5d9fb8', 4, 3, maxAnisotropy);
  const whitePlaster = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 });
  const bodyMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.58 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.5, 12.6), stoneMat);
  base.position.y = 0.25;
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.0, 7.2, 11.4), bodyMat);
  body.position.y = 0.5 + 3.6;
  body.castShadow = true;

  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.4, 12), whitePlaster);
    col.position.set(-5.05, 3.7, i * 2.25);
    col.castShadow = true;
    g.add(col);
  }
  const porticoSlab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 11.2), whitePlaster);
  porticoSlab.position.set(-4.6, 7.2, 0);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.45, 11.9), whitePlaster);
  roofCap.position.y = 7.9;
  const roofAccent = buildJogloRoof(7.4, 8.6, 8.15, 1.25, 1.25, gentengMat, teakMat, brassMat);

  const signTex = createSignboardTexture('BALAI KOTA', '#1e4e68', '#f8fafc', '#fbbf24', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.95, 5.4),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  sign.position.set(-5.15, 7.55, 0);
  sign.rotation.y = -Math.PI / 2;

  g.add(base, body, porticoSlab, roofCap, roofAccent, sign);
  return g;
}

// 6. Modern Stepped Architectural City Block / Tower (Coral, Peach, Cream, Amber & Teal-Glass Curtain Style)
function buildSoloShophouseOrTower(opts: {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  wallColor: string;
  frameColor: string;
  cols: number;
  rows: number;
  gentengMat: THREE.Material;
  teakMat: THREE.Material;
  brassMat: THREE.Material;
  maxAnisotropy: number;
  jogloCrown?: boolean;
  modernFlat?: boolean;
  curtainGlass?: boolean;
  wingColor?: string;
  copingColor?: number;
  signText?: string;
  signBg?: string;
  signAccent?: string;
  facingNorth?: boolean;
}): THREE.Group {
  const g = new THREE.Group();
  g.position.set(opts.x, 0, opts.z);

  const isModern = opts.modernFlat !== false;
  const frameHex = opts.frameColor || (opts.curtainGlass ? '#164554' : '#f1f5f9');
  const copingMat = new THREE.MeshStandardMaterial({
    color: opts.copingColor ?? 0xf4f1ea,
    roughness: 0.62,
  });
  const baseLobbyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e5c70,
    roughness: 0.1,
    metalness: 0.25,
    clearcoat: 0.75,
  });

  if (isModern) {
    const hasWing = Boolean(opts.wingColor);
    const mainW = hasWing ? opts.w * 0.56 : opts.w;
    const mainX = hasWing ? -opts.w * 0.22 : 0;

    const mainTex = createSoloFacadeTexture(
      opts.wallColor,
      frameHex,
      opts.cols,
      opts.rows,
      opts.maxAnisotropy,
      Boolean(opts.curtainGlass)
    );
    const mainMat = new THREE.MeshStandardMaterial({
      map: mainTex,
      roughness: opts.curtainGlass ? 0.42 : 0.64,
      metalness: opts.curtainGlass ? 0.22 : 0.04,
    });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(opts.w + 0.35, 0.36, opts.d + 0.35), copingMat);
    plinth.position.y = 0.18;

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(mainW, opts.h, opts.d), mainMat);
    mainBody.position.set(mainX, opts.h / 2 + 0.2, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;

    const mainCap = new THREE.Mesh(new THREE.BoxGeometry(mainW + 0.34, 0.42, opts.d + 0.34), copingMat);
    mainCap.position.set(mainX, opts.h + 0.35, 0);
    mainCap.castShadow = true;

    // Ground floor storefront/lobby glass entrance bay
    const lobbyZ = opts.facingNorth ? -opts.d / 2 - 0.03 : opts.d / 2 + 0.03;
    const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(mainW * 0.62, 2.1, 0.12), baseLobbyMat);
    lobbyGlass.position.set(mainX, 1.25, lobbyZ);

    g.add(plinth, mainBody, mainCap, lobbyGlass);

    if (hasWing && opts.wingColor) {
      const wingW = opts.w * 0.48;
      const wingX = opts.w * 0.26;
      const wingH = opts.h * 0.78;
      const wingD = opts.d * 0.92;
      const wingTex = createSoloFacadeTexture(
        opts.wingColor,
        frameHex,
        Math.max(2, opts.cols - 1),
        Math.max(2, opts.rows - 1),
        opts.maxAnisotropy,
        false
      );
      const wingMat = new THREE.MeshStandardMaterial({ map: wingTex, roughness: 0.64 });
      const wingBody = new THREE.Mesh(new THREE.BoxGeometry(wingW, wingH, wingD), wingMat);
      wingBody.position.set(wingX, wingH / 2 + 0.2, 0);
      wingBody.castShadow = true;
      wingBody.receiveShadow = true;

      const wingCap = new THREE.Mesh(new THREE.BoxGeometry(wingW + 0.3, 0.38, wingD + 0.3), copingMat);
      wingCap.position.set(wingX, wingH + 0.34, 0);

      const wingLobby = new THREE.Mesh(
        new THREE.BoxGeometry(wingW * 0.68, 2.0, 0.12),
        baseLobbyMat
      );
      wingLobby.position.set(wingX, 1.2, opts.facingNorth ? -wingD / 2 - 0.03 : wingD / 2 + 0.03);
      g.add(wingBody, wingCap, wingLobby);
    }
  } else {
    const facadeTex = createSoloFacadeTexture(
      opts.wallColor,
      frameHex,
      opts.cols,
      opts.rows,
      opts.maxAnisotropy
    );
    const facadeMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.65 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(opts.w + 0.3, 0.36, opts.d + 0.3), copingMat);
    plinth.position.y = 0.18;
    const body = new THREE.Mesh(new THREE.BoxGeometry(opts.w, opts.h, opts.d), facadeMat);
    body.position.y = opts.h / 2 + 0.2;
    body.castShadow = true;
    body.receiveShadow = true;
    const roof = opts.jogloCrown
      ? buildJogloRoof(opts.w, opts.d, opts.h + 0.25, 1.4, 1.3, opts.gentengMat, opts.teakMat, opts.brassMat)
      : buildLimasanRoof(opts.w, opts.d, opts.h + 0.25, Math.min(2.2, opts.d * 0.24), opts.gentengMat, opts.teakMat);
    g.add(plinth, body, roof);
  }

  if (opts.signText) {
    const signTex = createSignboardTexture(
      opts.signText,
      opts.signBg ?? '#1e4e68',
      '#f8fafc',
      opts.signAccent ?? '#fbbf24',
      opts.maxAnisotropy
    );
    const signFaceZ = opts.facingNorth ? -opts.d / 2 - 0.14 : opts.d / 2 + 0.14;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(opts.w * 0.72, 4.8), 0.78, 0.14),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.38 })
    );
    signBoard.position.set(0, Math.min(opts.h - 0.3, 3.25), signFaceZ);
    if (opts.facingNorth) signBoard.rotation.y = Math.PI;
    g.add(signBoard);
  }

  return g;
}

// 7. Apartemen Karyawan ("APARTEMEN KARYAWAN · GRIYA NETOPS" — crisp Peach & Cream twin-wing modern facade)
function buildApartemenKaryawan(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.7 });
  const peachWallMat = new THREE.MeshStandardMaterial({ color: 0xf2b595, roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
  const facadeTex = createSoloFacadeTexture('#f2b595', '#f8fafc', 6, 5, maxAnisotropy);
  const towerSideMat = new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.62 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x20667a,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 0.8,
  });
  const balconyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7cb8cf,
    transparent: true,
    opacity: 0.48,
    roughness: 0.1,
    clearcoat: 0.7,
  });
  const railMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.7 });
  const acBoxMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });

  // Podium base & Lobby entrance facing North (-Z toward Jalan Slamet Riyadi & Employee Parking)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.45, 11.4), trimMat);
  plinth.position.y = 0.22;
  plinth.receiveShadow = true;

  const lobbyPodium = new THREE.Mesh(new THREE.BoxGeometry(16.0, 3.1, 10.4), wallMat);
  lobbyPodium.position.y = 0.45 + 1.55;
  lobbyPodium.castShadow = true;
  lobbyPodium.receiveShadow = true;

  // Lobby double glass entrance + crisp flat modern drop-off canopy
  const lobbyDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.45, 0.14), glassMat);
  lobbyDoor.position.set(0, 1.68, -5.22);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 2.4), trimMat);
  canopy.position.set(0, 3.05, -6.2);
  canopy.castShadow = true;
  for (const cx of [-2.4, 2.4]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 10), railMetalMat);
    col.position.set(cx, 1.75, -7.1);
    col.castShadow = true;
    g.add(col);
  }

  // Ground floor lobby lounge windows (uniform cool teal architectural glazing)
  for (const wx of [-5.2, 5.2]) {
    const lWin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.12), glassMat);
    lWin.position.set(wx, 1.75, -5.22);
    g.add(lWin);
  }

  // 5 Residential Upper Floors (Floors 2..6 = 13.8m tall, twin peach & cream architectural massing)
  const tower = new THREE.Mesh(new THREE.BoxGeometry(15.2, 13.8, 9.4), towerSideMat);
  tower.position.y = 3.55 + 6.9;
  tower.castShadow = true;
  tower.receiveShadow = true;

  const rightSteppedAccent = new THREE.Mesh(new THREE.BoxGeometry(5.2, 15.6, 9.6), wallMat);
  rightSteppedAccent.position.set(5.05, 3.55 + 7.8, 0);
  rightSteppedAccent.castShadow = true;

  // Vertical Architectural Fins + Real 3D Recessed Residential Balconies on Front (-Z)
  for (const fx of [-7.65, -2.55, 2.55, 7.65]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 14.1, 0.65), fx > 0 ? wallMat : peachWallMat);
    fin.position.set(fx, 10.5, -4.85);
    fin.castShadow = true;
    g.add(fin);
  }

  for (let floor = 0; floor < 5; floor++) {
    const fy = 3.7 + floor * 2.7;
    for (const bx of [-5.1, 0, 5.1]) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 1.05), wallMat);
      deck.position.set(bx, fy, -5.2);
      deck.castShadow = true;

      const railTop = new THREE.Mesh(new THREE.BoxGeometry(4.16, 0.06, 0.06), railMetalMat);
      railTop.position.set(bx, fy + 0.92, -5.68);
      const railGlass = new THREE.Mesh(new THREE.BoxGeometry(4.08, 0.76, 0.04), balconyGlassMat);
      railGlass.position.set(bx, fy + 0.48, -5.68);

      const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 0.08), glassMat);
      door.position.set(bx - 0.5, fy + 1.08, -4.72);
      const acUnit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.24), acBoxMat);
      acUnit.position.set(bx + 1.4, fy + 0.34, -4.85);

      g.add(deck, railTop, railGlass, door, acUnit);
    }
  }

  // Crisp Flat Modern Roof Parapet Copings (stepped heights)
  const rooftopDeck = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.44, 9.8), trimMat);
  rooftopDeck.position.y = 17.52;
  const upperCrown = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.44, 10.0), trimMat);
  upperCrown.position.set(5.05, 19.32, 0);
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.65, 14), railMetalMat);
  waterTank.position.set(-4.2, 18.5, 2.2);

  // Signboard above Lobby Canopy
  const signTex = createSignboardTexture('APARTEMEN KARYAWAN', '#1e4e68', '#f8fafc', '#fbbf24', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.86, 0.14),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  sign.position.set(0, 3.62, -7.28);
  sign.rotation.y = Math.PI;

  void gentengMat;
  void teakMat;
  void brassMat;
  g.add(plinth, lobbyPodium, lobbyDoor, canopy, tower, rightSteppedAccent, rooftopDeck, upperCrown, waterTank, sign);
  return g;
}

// 8. Spacious Covered Employee Parking Lot ("PARKIR KHUSUS KARYAWAN")
function buildEmployeeParkingLot(
  asphaltMat: THREE.Material,
  concreteMat: THREE.Material,
  gentengMat: THREE.Material,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void
): THREE.Group {
  const g = new THREE.Group();

  const yellowPaintMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const whitePaintMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const steelFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
  const roofDeckMat = new THREE.MeshStandardMaterial({
    map: createCanopyRoofTexture(maxAnisotropy),
    roughness: 0.55,
    metalness: 0.28,
    side: THREE.DoubleSide,
  });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Main Parking Asphalt Lot (x = 34.8 .. 61.2, z = -10.6 .. +11.6)
  const lotPad = new THREE.Mesh(new THREE.PlaneGeometry(26.4, 22.2), asphaltMat);
  lotPad.rotation.x = -Math.PI / 2;
  lotPad.position.set(48.0, -0.012, 0.5);
  lotPad.receiveShadow = true;
  g.add(lotPad);

  // Entrance Driveway Cut connecting straight to Jalan Slamet Riyadi (x = 45.0..51.0, z = 11.4..12.6)
  const drivewayApron = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 2.0), asphaltMat);
  drivewayApron.rotation.x = -Math.PI / 2;
  drivewayApron.position.set(48.0, -0.01, 12.1);
  drivewayApron.receiveShadow = true;
  g.add(drivewayApron);

  // Perimeter Concrete Curbs (leaving wide entrance driveway open at x = 45.0 .. 51.0 on South edge)
  const curbSpecs: Array<[number, number, number, number]> = [
    [48.0, -10.6, 26.6, 0.28], // North curb
    [61.2, 0.5, 0.28, 22.4],  // East curb
    [34.8, -5.8, 0.28, 9.6],  // West curb North segment (leaving East exit door corridor z = -1..+1.5 open!)
    [34.8, 6.4, 0.28, 10.4],  // West curb South segment
    [39.8, 11.6, 10.2, 0.28], // South-West curb
    [56.2, 11.6, 10.2, 0.28], // South-East curb
  ];
  for (const [cx, cz, cw, cd] of curbSpecs) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.14, cd), concreteMat);
    curb.position.set(cx, 0.07, cz);
    curb.receiveShadow = true;
    g.add(curb);
  }

  // Entrance Gantry Sign ("PARKIR KHUSUS KARYAWAN"), Security Booth & Boom Barrier
  const guardHouse = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.35, 1.85),
    new THREE.MeshStandardMaterial({ color: 0xf1e7d6, roughness: 0.78 })
  );
  guardHouse.position.set(43.8, 1.18, 10.2);
  guardHouse.castShadow = true;
  const guardRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 2.25), gentengMat);
  guardRoof.position.set(43.8, 2.42, 10.2);
  const guardGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.85, 1.2),
    new THREE.MeshPhysicalMaterial({ color: 0x1e2936, roughness: 0.1, clearcoat: 0.7 })
  );
  guardGlass.position.set(43.8, 1.55, 10.2);
  g.add(guardHouse, guardRoof, guardGlass);
  registerBox(42.85, 44.75, 9.2, 11.2);

  // Boom Barrier Pole
  const gateBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.95, 0.32),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
  );
  gateBox.position.set(45.1, 0.48, 11.0);
  const gateArm = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
  );
  gateArm.position.set(46.5, 1.45, 11.0);
  gateArm.rotation.z = 0.42; // Raised welcomingly so vehicles/players enter freely
  g.add(gateBox, gateArm);

  // Overhead Entrance Portal Arch + Signboard
  for (const px of [44.8, 51.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 0.26), steelFrameMat);
    pillar.position.set(px, 1.8, 11.4);
    pillar.castShadow = true;
    g.add(pillar);
    registerBox(px - 0.18, px + 0.18, 11.2, 11.6);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 0.32), steelFrameMat);
  beam.position.set(48.0, 3.55, 11.4);
  const parkSignTex = createSignboardTexture('PARKIR KHUSUS KARYAWAN', '#0f172a', '#f8fafc', '#facc15', maxAnisotropy);
  const parkSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.82, 0.16),
    new THREE.MeshStandardMaterial({ map: parkSignTex, roughness: 0.35 })
  );
  parkSign.position.set(48.0, 4.05, 11.4);
  parkSign.rotation.y = Math.PI;
  g.add(beam, parkSign);

  // Steel Canopy Roof Builder for Spacious Parking Wings (player walks freely underneath)
  const buildParkingCanopy = (
    centerX: number,
    minZ: number,
    maxZ: number,
    width: number,
    slopeDirX: 1 | -1
  ) => {
    const length = maxZ - minZ;
    const midZ = (minZ + maxZ) / 2;

    // Steel columns along inner/outer anchor line so parking stalls remain wide open
    const colX = centerX - slopeDirX * (width * 0.38);
    const colCount = Math.max(3, Math.round(length / 4.8) + 1);
    for (let i = 0; i < colCount; i++) {
      const cz = minZ + 0.8 + (i / (colCount - 1)) * (length - 1.6);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.05, 0.18), steelFrameMat);
      col.position.set(colX, 1.52, cz);
      col.castShadow = true;
      const footing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), concreteMat);
      footing.position.set(colX, 0.11, cz);

      // Cantilever steel truss arm supporting the wide canopy roof
      const trussArm = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.12, 0.14), steelFrameMat);
      trussArm.position.set(centerX, 3.05, cz);
      trussArm.rotation.z = -slopeDirX * 0.08;
      g.add(col, footing, trussArm);
      registerBox(colX - 0.18, colX + 0.18, cz - 0.18, cz + 0.18);
    }

    // Longitudinal purlin beams
    for (const bx of [centerX - width * 0.36, centerX + width * 0.36]) {
      const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, length - 0.4), steelFrameMat);
      purlin.position.set(bx, 3.08, midZ);
      g.add(purlin);
    }

    // Sloped corrugated steel canopy deck + Solo terracotta trim fascia
    const canopyDeck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, length), roofDeckMat);
    canopyDeck.position.set(centerX, 3.22, midZ);
    canopyDeck.rotation.z = -slopeDirX * 0.08;
    canopyDeck.castShadow = true;
    canopyDeck.receiveShadow = true;

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.22, length + 0.08),
      new THREE.MeshStandardMaterial({ color: 0xa84324, roughness: 0.68 })
    );
    fascia.position.set(centerX + slopeDirX * (width / 2), 3.04, midZ);

    // Recessed under-canopy LED light tubes
    for (let lz = minZ + 2.2; lz <= maxZ - 2.0; lz += 4.2) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 1.35), ledStripMat);
      led.position.set(centerX, 3.12, lz);
      g.add(led);
    }

    g.add(canopyDeck, fascia);
  };

  // West Parking Wing Canopy (covers 4 Car Bays + Covered Employee Motorbike Bay)
  buildParkingCanopy(39.6, -9.2, 10.6, 7.6, 1);
  // East Parking Wing Canopy (covers 5 Car Bays)
  buildParkingCanopy(56.4, -9.2, 8.8, 7.6, -1);

  // Parking Stall Lines & Wheel Stoppers
  const westCarZs = [-7.2, -3.7, -0.2, 3.3];
  const eastCarZs = [-7.2, -3.7, -0.2, 3.3, 6.8];

  const drawBayLines = (bayCenterX: number, zs: number[], bayW: number, dirToAisle: 1 | -1) => {
    for (let i = 0; i <= zs.length; i++) {
      const lineZ = i === zs.length ? zs[zs.length - 1] + 1.75 : zs[i] - 1.75;
      const line = new THREE.Mesh(new THREE.PlaneGeometry(bayW, 0.1), yellowPaintMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(bayCenterX, -0.002, lineZ);
      g.add(line);
    }
    zs.forEach((bz) => {
      const stopper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 2.0), concreteMat);
      stopper.position.set(bayCenterX - dirToAisle * (bayW * 0.36), 0.05, bz);
      g.add(stopper);
    });
  };
  drawBayLines(39.7, westCarZs, 5.4, 1);
  drawBayLines(56.3, eastCarZs, 5.4, -1);

  // Central Driveway Arrow Markings
  for (const az of [-4.0, 2.0, 7.5]) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.8), whitePaintMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(48.0, -0.002, az);
    g.add(dash);
  }

  // Park Real Indonesian Employee Cars Inside the Covered Bays
  const parkedCars: Array<{
    x: number;
    z: number;
    rotY: number;
    color: number;
    variant: IndonesianCarType;
    plate: string;
  }> = [
    { x: 39.8, z: -7.2, rotY: Math.PI / 2, color: 0xf1f5f9, variant: 'mpv', plate: 'AD 1408 SL' },
    { x: 39.8, z: -3.7, rotY: Math.PI / 2, color: 0x475569, variant: 'suv', plate: 'AD 8821 XA' },
    { x: 39.8, z: 3.3, rotY: Math.PI / 2, color: 0xfacc15, variant: 'lcgc', plate: 'AD 1092 NP' },
    { x: 56.2, z: -7.2, rotY: -Math.PI / 2, color: 0xc81e1e, variant: 'sedan', plate: 'B 1842 KJP' },
    { x: 56.2, z: -0.2, rotY: -Math.PI / 2, color: 0xcbd5e1, variant: 'mpv', plate: 'AD 7124 BT' },
    { x: 56.2, z: 3.3, rotY: -Math.PI / 2, color: 0x1e3a5f, variant: 'suv', plate: 'AD 4419 SR' },
  ];
  parkedCars.forEach((pc) => {
    const { group: cGroup } = buildCarMesh(pc.color, pc.variant, pc.plate);
    cGroup.position.set(pc.x, -0.012, pc.z);
    cGroup.rotation.y = pc.rotY;
    g.add(cGroup);
    registerBox(pc.x - 2.35, pc.x + 2.35, pc.z - 0.98, pc.z + 0.98);
  });

  // Covered Employee Motorcycle Zone (West Wing South corner: x = 37.5 .. 42.2, z = 6.2 .. 9.6)
  const motoStrip = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.0), asphaltMat);
  motoStrip.rotation.x = -Math.PI / 2;
  motoStrip.position.set(39.6, -0.008, 7.6);
  g.add(motoStrip);
  for (const lz of [6.0, 9.2]) {
    const mLine = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.1), whitePaintMat);
    mLine.rotation.x = -Math.PI / 2;
    mLine.position.set(39.6, -0.001, lz);
    g.add(mLine);
  }
  const motoColors = [0x181c24, 0xb91c1c, 0x1e3a5f];
  motoColors.forEach((col, idx) => {
    const mx = 37.3 + idx * 1.1;
    const mz = 7.6;
    const bike = buildIndonesianMotorbikeMesh(col);
    bike.position.set(mx, -0.01, mz);
    bike.rotation.y = idx % 2 === 0 ? 0.1 : -0.08;
    g.add(bike);
    registerBox(mx - 0.34, mx + 0.34, mz - 0.9, mz + 0.9);
  });

  // Dedicated Scooter Parking Bay (East Wing South corner: x = 53.6 .. 57.6, z = 5.3 .. 8.3)
  const scooterBayPad = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.1), asphaltMat);
  scooterBayPad.rotation.x = -Math.PI / 2;
  scooterBayPad.position.set(55.6, -0.008, 6.8);
  g.add(scooterBayPad);
  const scooterLineMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  for (const sz of [5.35, 6.8, 8.25]) {
    const sLine = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.09), scooterLineMat);
    sLine.rotation.x = -Math.PI / 2;
    sLine.position.set(55.5, -0.001, sz);
    g.add(sLine);
  }
  const scooterSignTex = createSignboardTexture('AREA SKUTER', '#0f172a', '#38bdf8', '#facc15', maxAnisotropy);
  const scooterSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.42, 0.08),
    new THREE.MeshStandardMaterial({ map: scooterSignTex, roughness: 0.36 })
  );
  scooterSign.position.set(58.4, 2.35, 6.8);
  scooterSign.rotation.y = -Math.PI / 2;
  const scooterSignPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 8), steelFrameMat);
  scooterSignPole.position.set(58.45, 1.18, 6.8);
  g.add(scooterSign, scooterSignPole);
  registerBox(58.3, 58.6, 6.65, 6.95);

  return g;
}

// 9. Aesthetic Coffee Shop Near the Office ("SENJA KOPI & ROASTERY")
function buildAestheticCoffeeShop(
  x: number,
  z: number,
  teakMat: THREE.Material,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e9, roughness: 0.76 });
  const terracottaTrimMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.72 });
  const timberDeckMat = new THREE.MeshStandardMaterial({ color: 0x855532, roughness: 0.68 });
  const marbleTopMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.06 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: 0.22,
    clearcoat: 0.85,
    depthWrite: false,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });

  // Warm Timber Terrace Deck extending South in front of the Coffee Shop (compact cozy garden patio)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 8.6), timberDeckMat);
  deck.position.set(0, 0.06, 1.0);
  deck.receiveShadow = true;
  g.add(deck);

  // Main Coffee Shop Structure (6.4m wide x 5.0m deep, at local z = -0.3)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.25, 0.22), plasterMat);
  backWall.position.set(0, 1.68, -2.7);
  backWall.castShadow = true;

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.25, 5.0), plasterMat);
  westWall.position.set(-3.1, 1.68, -0.3);
  westWall.castShadow = true;

  // Decorative Vertical Teak Wood Slats on Exterior West & Front Side Columns
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.1, 0.12), teakMat);
    slat.position.set(-2.95 + i * 0.2, 1.68, 2.22);
    slat.castShadow = true;
    g.add(slat);
  }
  const lowFrontApron = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.78, 0.18), terracottaTrimMat);
  lowFrontApron.position.set(0.75, 0.5, 2.18);

  // Clear Floor-to-Ceiling Architectural Glass Windows (South & East facing the garden promenade)
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.15, 0.05), glassMat);
  frontGlass.position.set(0.75, 1.98, 2.18);
  const eastGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.75, 4.7), glassMat);
  eastGlass.position.set(3.12, 1.68, -0.3);
  for (const fx of [-1.4, 0.75, 3.08]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.15, 0.12), steelMat);
    mullion.position.set(fx, 1.68, 2.18);
    g.add(mullion);
  }

  // Cantilevered Flat Roof with Warm Cedar Soffit & Readable Front Signboard
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 6.2), steelMat);
  roofSlab.position.set(0, 3.42, 0.05);
  roofSlab.castShadow = true;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.05, 5.9), teakMat);
  soffit.position.set(0, 3.28, 0.05);

  const cafeSignTex = createSignboardTexture('SENJA KOPI · ROASTERY', '#292524', '#fef3c7', '#f59e0b', maxAnisotropy);
  const cafeSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.62, 0.12),
    new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.35 })
  );
  cafeSign.position.set(0.35, 3.68, 3.05);

  // Interior Aesthetic Details Visible Through the Clear Glass
  const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.04, 4.8), plasterMat);
  interiorFloor.position.set(0, 0.13, -0.3);

  // Espresso Bar Counter + Dual-Group Machine + Pastry Glass Showcase
  const barCounter = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.02, 0.82), teakMat);
  barCounter.position.set(-0.2, 0.62, -0.65);
  barCounter.castShadow = true;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.08, 0.92), marbleTopMat);
  barTop.position.set(-0.2, 1.16, -0.65);

  const espressoMachine = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 0.48), chromeMat);
  espressoMachine.position.set(-1.1, 1.42, -0.65);
  const grinder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.38, 10), steelMat);
  grinder.position.set(-0.35, 1.38, -0.65);

  const pastryCase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 0.56), glassMat);
  pastryCase.position.set(1.05, 1.44, -0.65);
  const pastryTray = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.44), warmGlowMat);
  pastryTray.position.set(1.05, 1.24, -0.65);

  // Wall Menu Chalkboard & Mug Shelf on Back Wall
  const menuBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.15, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
  );
  menuBoard.position.set(-0.2, 2.25, -2.55);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.3), teakMat);
  shelf.position.set(-0.2, 1.5, -2.42);

  // 3 Hanging Warm Amber Edison Pendant Lamps inside Cafe
  for (const lx of [-1.4, 0.2, 1.7]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 6), steelMat);
    cord.position.set(lx, 2.85, 0.15);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 12), steelMat);
    shade.position.set(lx, 2.42, 0.15);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), warmGlowMat);
    bulb.position.set(lx, 2.34, 0.15);
    g.add(cord, shade, bulb);
  }

  // Outdoor Aesthetic Pergola + Warm Fairy String Lights over Terrace (local z = 2.4 .. 5.2)
  for (const px of [-3.05, 3.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 0.14), steelMat);
    post.position.set(px, 1.48, 5.1);
    post.castShadow = true;
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 3.1), steelMat);
    sideBeam.position.set(px, 2.88, 3.65);
    g.add(post, sideBeam);
  }
  for (const bz of [3.2, 4.2, 5.1]) {
    const pergolaBeam = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.1, 0.1), teakMat);
    pergolaBeam.position.set(0, 2.88, bz);
    g.add(pergolaBeam);
    for (let bx = -2.4; bx <= 2.4; bx += 1.2) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), warmGlowMat);
      bulb.position.set(bx, 2.76, bz);
      g.add(bulb);
    }
  }

  // 2 Round White-Marble Cafe Bistro Tables & Chairs on Patio
  const bistroSpots: Array<{ tx: number; tz: number }> = [
    { tx: -1.55, tz: 3.75 },
    { tx: 1.4, tz: 3.75 },
  ];
  bistroSpots.forEach((bs) => {
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.72, 10), steelMat);
    tBase.position.set(bs.tx, 0.48, bs.tz);
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 16), marbleTopMat);
    tTop.position.set(bs.tx, 0.86, bs.tz);
    tTop.castShadow = true;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.12, 8), marbleTopMat);
    cup.position.set(bs.tx + 0.12, 0.95, bs.tz - 0.08);
    g.add(tBase, tTop, cup);

    for (const cx of [-0.66, 0.66]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.38), teakMat);
      seat.position.set(bs.tx + cx, 0.54, bs.tz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.44, 8), steelMat);
      leg.position.set(bs.tx + cx, 0.3, bs.tz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.36), teakMat);
      back.position.set(bs.tx + cx + (cx < 0 ? -0.16 : 0.16), 0.74, bs.tz);
      g.add(seat, leg, back);
    }
    registerBox(x + bs.tx - 0.9, x + bs.tx + 0.9, z + bs.tz - 0.52, z + bs.tz + 0.52);
  });

  // Aesthetic A-Frame Chalkboard Easel beside Terrace Steps
  const easelA = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 0.06), teakMat);
  easelA.position.set(2.45, 0.58, 5.05);
  easelA.rotation.x = -0.22;
  const easelFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 })
  );
  easelFace.position.set(2.45, 0.62, 5.09);
  easelFace.rotation.x = -0.22;
  g.add(easelA, easelFace);

  g.add(
    backWall,
    westWall,
    lowFrontApron,
    frontGlass,
    eastGlass,
    roofSlab,
    soffit,
    cafeSign,
    interiorFloor,
    barCounter,
    barTop,
    espressoMachine,
    grinder,
    pastryCase,
    pastryTray,
    menuBoard,
    shelf
  );

  // Register indoor Coffee Shop building hull (leaves wide front & East garden paths unobstructed)
  registerBox(x - 3.3, x + 3.3, z - 2.9, z + 2.35);

  return g;
}

// 10. Modern Solo Bus Shelter ("HALTE BUS LISTRIK · SOLO" & "HALTE BATIK SOLO TRANS")
function buildHalteBusSolo(
  x: number,
  z: number,
  facingSouth: boolean,
  title: string,
  accentHex: number,
  bgHex: string,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (!facingSouth) g.rotation.y = Math.PI;

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.72 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.42, metalness: 0.35 });
  const teakSoffitMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.62 });
  const shelterGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.3,
    roughness: 0.08,
    clearcoat: 0.75,
  });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.55 });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const tactileMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  // Slightly elevated platform curb + yellow tactile guiding strip
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.08, 1.85),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.78 })
  );
  platform.position.set(0, 0.04, 0);
  platform.receiveShadow = true;

  const tactileStrip = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.015, 0.22), tactileMat);
  tactileStrip.position.set(0, 0.085, 0.76);

  // Sleek Back Glass Windbreak + Twin Steel Columns + Route Map Lightbox
  for (const px of [-2.25, 0, 2.25]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.68, 0.14), steelMat);
    col.position.set(px, 1.38, -0.68);
    col.castShadow = true;
    g.add(col);
  }
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 0.06), shelterGlassMat);
  backGlass.position.set(0, 1.35, -0.68);

  // Cantilevered Canopy Roof + Teak Ceiling Soffit + Rooftop Solar Panel + Ceiling LED Light Bar
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 1.95), accentMat);
  roof.position.set(0, 2.74, 0.06);
  roof.castShadow = true;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.05, 1.75), teakSoffitMat);
  soffit.position.set(0, 2.64, 0.06);
  const solar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 1.15), solarMat);
  solar.position.set(-0.4, 2.84, 0.06);
  const underLed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 0.14), ledStripMat);
  underLed.position.set(0, 2.6, 0.2);

  // Illuminated Halte Fascia Signboard
  const signTex = createSignboardTexture(title, bgHex, '#f8fafc', '#38bdf8', maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.44, 0.1),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  sign.position.set(0, 2.98, 0.96);
  if (facingSouth) {
    // Wait: front faces +Z in local coords; rotation.y = Math.PI flips text inside createSignboardTexture?
    // Notice createSignboardTexture renders mirrored if facing +Z vs -Z depending on box side;
    // Wait: let's check office roofSign/monumentBody which face +Z without rotation.y = Math.PI!
  }

  // Digital Bus Arrival Totem Pillar on East end + Transit Map Poster on West end
  const totemBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 2.45, 0.22), steelMat);
  totemBody.position.set(2.55, 1.28, 0.32);
  totemBody.castShadow = true;
  const totemScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.42, 0.24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  totemScreen.position.set(2.55, 1.95, 0.32);

  const mapBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.12), steelMat);
  mapBox.position.set(-1.9, 1.35, -0.58);
  const mapPoster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 1.28),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
  );
  mapPoster.position.set(-1.9, 1.35, -0.51);

  // Waiting Bench & Curbside Safety Bollards
  const bench = buildParkBench(0.2, -0.25, 0);
  for (const bx of [-2.55, 1.95]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.72, 10), steelMat);
    bollard.position.set(bx, 0.4, 0.74);
    const bollardBand = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.1, 10), tactileMat);
    bollardBand.position.set(bx, 0.62, 0.74);
    g.add(bollard, bollardBand);
  }

  g.add(
    platform,
    tactileStrip,
    backGlass,
    roof,
    soffit,
    solar,
    underLed,
    sign,
    totemBody,
    totemScreen,
    mapBox,
    mapPoster,
    bench
  );
  return g;
}

// 11. Scenic Urban River ("KALI BENGAWAN") with Stone Embankments, Promenade & 3 Road Bridges
function buildUrbanCanalAndBridges(
  concreteCurbMat: THREE.Material,
  teakMat: THREE.Material,
  asphaltMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const riverX = 111.0;
  const riverW = 12.0;
  const riverLen = 320;

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.88,
  });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x0f3b52, roughness: 0.92 });
  const stoneWallMat = new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.8 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.72 });

  const riverbed = new THREE.Mesh(new THREE.PlaneGeometry(riverW + 0.6, riverLen), bedMat);
  riverbed.rotation.x = -Math.PI / 2;
  riverbed.position.set(riverX, -0.32, 6);
  g.add(riverbed);

  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(riverW, riverLen), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(riverX, -0.14, 6);
  waterSurface.receiveShadow = true;
  g.add(waterSurface);

  // Stone Embankment Walls & Riverside Promenade Railings
  for (const side of [-1, 1]) {
    const bankX = riverX + side * (riverW * 0.5 + 0.45);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, riverLen), stoneWallMat);
    wall.position.set(bankX, -0.05, 6);
    wall.receiveShadow = true;
    g.add(wall);

    // Walkway strip beside riverbank
    const path = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 220), concreteCurbMat);
    path.position.set(bankX + side * 1.7, 0.0, 6);
    path.receiveShadow = true;
    g.add(path);

    // Guard rail posts along central stretch (-85..+95)
    for (let pz = -82; pz <= 92; pz += 7.0) {
      const inBridgeGap =
        Math.abs(pz - 16.4) < 5.5 || Math.abs(pz - 45.5) < 5.2 || Math.abs(pz - -34.5) < 5.2;
      if (inBridgeGap) continue;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), railMat);
      post.position.set(bankX - side * 0.15, 0.55, pz);
      g.add(post);
    }
  }

  // Three Highway Bridges spanning the river along Jl. Slamet Riyadi, South Blvd & North Blvd
  const bridgeSpecs = [
    { z: 16.4, roadW: 8.6 },
    { z: 45.5, roadW: 7.6 },
    { z: -34.5, roadW: 7.4 },
  ];
  for (const br of bridgeSpecs) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(riverW + 2.4, 0.36, br.roadW + 2.6), concreteCurbMat);
    deck.position.set(riverX, -0.02, br.z);
    deck.receiveShadow = true;
    const roadTop = new THREE.Mesh(new THREE.PlaneGeometry(riverW + 2.4, br.roadW), asphaltMat);
    roadTop.rotation.x = -Math.PI / 2;
    roadTop.position.set(riverX, 0.17, br.z);
    g.add(deck, roadTop);

    // Bridge side parapets & 4 Solo-style decorative end pylons
    for (const sz of [-1, 1]) {
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(riverW + 2.6, 0.72, 0.32),
        stoneWallMat
      );
      parapet.position.set(riverX, 0.45, br.z + sz * (br.roadW * 0.5 + 0.95));
      g.add(parapet);

      for (const sx of [-1, 1]) {
        const pylon = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 1.55, 0.68),
          stoneWallMat
        );
        pylon.position.set(riverX + sx * (riverW * 0.5 + 0.8), 0.78, br.z + sz * (br.roadW * 0.5 + 0.95));
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 4), goldTrimMat);
        finial.rotation.y = Math.PI / 4;
        finial.position.set(pylon.position.x, 1.82, pylon.position.z);
        g.add(pylon, finial);
      }
    }
  }

  // Leisure River Boats moored peacefully along the calm water
  const boatColors = [0xd97706, 0x0f766e, 0xb91c1c, 0x1d4ed8];
  [-12, 5, 31, 62].forEach((bz, idx) => {
    const boat = new THREE.Group();
    boat.position.set(riverX + (idx % 2 === 0 ? -2.2 : 2.1), -0.06, bz);
    boat.rotation.y = idx % 2 === 0 ? 0.08 : -0.1;
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.34, 3.2),
      new THREE.MeshStandardMaterial({ color: boatColors[idx % boatColors.length], roughness: 0.65 })
    );
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.45), teakMat);
    bench.position.set(0, 0.16, 0.2);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.06, 1.7),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 })
    );
    canopy.position.set(0, 1.08, -0.15);
    for (const px of [-0.46, 0.46]) {
      for (const pz of [-0.85, 0.55]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6), teakMat);
        pole.position.set(px, 0.6, pz);
        boat.add(pole);
      }
    }
    boat.add(hull, bench, canopy);
    g.add(boat);
  });

  return g;
}

// 12. South District Landmark: Masjid Raya Kota (Javanese Tiered Roof + Golden Dome + Minaret)
function buildMasjidRayaSolo(
  x: number,
  z: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.7 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55 });
  const archGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x1e4e68, roughness: 0.15, clearcoat: 0.7 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.45, 13.5), marbleMat);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;

  const hall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.2, 10.6), creamMat);
  hall.position.y = 3.05;
  hall.receiveShadow = true;

  const archBand = new THREE.Mesh(new THREE.BoxGeometry(11.75, 2.5, 8.2), archGlassMat);
  archBand.position.y = 2.6;

  // Serambi (Front shaded veranda facing North)
  const serambi = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.28, 2.6), creamMat);
  serambi.position.set(0, 3.6, -6.2);
  for (const cx of [-4.6, -2.3, 0, 2.3, 4.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.3, 10), marbleMat);
    col.position.set(cx, 1.95, -7.2);
    g.add(col);
  }

  // Tiered Javanese Tajug Roof + Golden Central Dome
  const tier1 = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.2, 4), emeraldMat);
  tier1.rotation.y = Math.PI / 4;
  tier1.position.y = 6.75;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 1.2, 16), creamMat);
  drum.position.y = 8.1;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), brassMat);
  dome.position.y = 8.55;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 1.35, 8), brassMat);
  spire.position.y = 11.35;

  // Twin Slender Minarets
  for (const mx of [-6.4, 6.4]) {
    const mBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.4), marbleMat);
    mBase.position.set(mx, 0.8, -5.2);
    const mShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 10.5, 12), creamMat);
    mShaft.position.set(mx, 6.8, -5.2);
    const mBalcony = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.72, 0.4, 12), emeraldMat);
    mBalcony.position.set(mx, 10.6, -5.2);
    const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.58, 14, 10), brassMat);
    mCap.position.set(mx, 12.2, -5.2);
    g.add(mBase, mShaft, mBalcony, mCap);
  }

  void gentengMat;
  void teakMat;
  g.add(plinth, hall, archBand, serambi, tier1, drum, dome, spire);
  return g;
}

// 13. Alun-Alun Selatan & City Sports Complex (Banyan Square, Jogging Track & Basketball Court)
function buildAlunAlunAndSportsComplex(
  cx: number,
  cz: number,
  paverMat: THREE.Material,
  teakMat: THREE.Material,
  gentengMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);

  const turfMat = new THREE.MeshStandardMaterial({ color: 0x62ae3e, roughness: 0.88 });
  const trackMat = new THREE.MeshStandardMaterial({ color: 0xc2593f, roughness: 0.82 });
  const courtMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.78 });
  const banyanLeafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.74 });
  const banyanTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });

  // Main Green Square Platform + Red Jogging Track
  const plazaBase = new THREE.Mesh(new THREE.BoxGeometry(46, 0.08, 25), stoneMat);
  plazaBase.position.y = 0.01;
  plazaBase.receiveShadow = true;

  const track = new THREE.Mesh(new THREE.BoxGeometry(27, 0.095, 22), trackMat);
  track.position.set(-7.5, 0.02, 0);
  track.receiveShadow = true;

  const innerGrass = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.11, 18.2), turfMat);
  innerGrass.position.set(-7.5, 0.025, 0);
  innerGrass.receiveShadow = true;

  const centerWalk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 18.4), paverMat);
  centerWalk.position.set(-7.5, 0.03, 0);

  // Twin Sacred Banyan Trees (Pohon Beringin Kembar)
  for (const bx of [-13.2, -1.8]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.36, 16), stoneMat);
    ring.position.set(bx, 0.22, 0);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.8, 10), banyanTrunkMat);
    trunk.position.set(bx, 1.5, 0);
    const canopyMain = new THREE.Mesh(new THREE.DodecahedronGeometry(2.7, 1), banyanLeafMat);
    canopyMain.position.set(bx, 4.1, 0);
    canopyMain.scale.set(1.25, 0.85, 1.2);
    const canopySide = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), banyanLeafMat);
    canopySide.position.set(bx + (bx < -7 ? -1.1 : 1.1), 3.6, 0.8);
    g.add(ring, trunk, canopyMain, canopySide);
  }

  // Central Joglo Pendopo Pavilion
  const pendopoPad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 4.4), stoneMat);
  pendopoPad.position.set(-7.5, 0.18, 0);
  for (const px of [-1.7, 1.7]) {
    for (const pz of [-1.7, 1.7]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.3, 8), teakMat);
      col.position.set(-7.5 + px, 1.4, pz);
      g.add(col);
    }
  }
  const roof = buildJogloRoof(4.6, 4.6, 2.6, 1.0, 1.0, gentengMat, teakMat, brassMat);
  roof.position.x = -7.5;
  g.add(pendopoPad, roof);

  // Public Basketball Court (East Half of Complex, x = +13.5 local)
  const courtPad = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.1, 21.0), stoneMat);
  courtPad.position.set(13.5, 0.02, 0);
  const courtSurface = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.115, 18.6), courtMat);
  courtSurface.position.set(13.5, 0.03, 0);
  courtSurface.receiveShadow = true;

  const midLine = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 0.14), lineMat);
  midLine.rotation.x = -Math.PI / 2;
  midLine.position.set(13.5, 0.095, 0);
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.66, 24), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(13.5, 0.096, 0);
  g.add(courtPad, courtSurface, midLine, centerCircle);

  // Basketball Hoops at both ends
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 });
  for (const hz of [-8.8, 8.8]) {
    const dir = hz < 0 ? 1 : -1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.3, 8), steelMat);
    pole.position.set(13.5, 1.68, hz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), steelMat);
    arm.position.set(13.5, 3.15, hz + dir * 0.45);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 0.06), boardMat);
    board.position.set(13.5, 3.18, hz + dir * 0.9);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 16), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(13.5, 2.95, hz + dir * 1.18);
    g.add(pole, arm, board, rim);
  }

  g.add(plazaBase, track, innerGrass, centerWalk);
  return g;
}

// 14. Instanced City Forest & Boulevard Groves (4 diverse tree species, low GPU draw calls)
function buildInstancedCityTrees(
  specs: Array<{ x: number; z: number; s: number; tint: number; species?: number }>
): THREE.Group {
  const g = new THREE.Group();
  if (specs.length === 0) return g;

  const buckets: Array<Array<{ x: number; z: number; s: number; tint: number }>> = [[], [], [], []];
  specs.forEach((sp, idx) => {
    const k = (sp.species ?? (idx + sp.tint)) % 4;
    buckets[k].push(sp);
  });

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
  const dummy = new THREE.Object3D();

  // Species 0: Wide Umbrella Shade Tree (Trembesi)
  if (buckets[0].length > 0) {
    const list = buckets[0];
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 1.9, 8);
    trunkGeo.translate(0, 0.95, 0);
    const crownAGeo = new THREE.DodecahedronGeometry(1.22, 1);
    const crownBGeo = new THREE.DodecahedronGeometry(0.86, 1);
    const matA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
    const crownsA = new THREE.InstancedMesh(crownAGeo, matA, list.length);
    const crownsB = new THREE.InstancedMesh(crownBGeo, matB, list.length);
    const palA = [new THREE.Color(0x4d8f29), new THREE.Color(0x5ba332), new THREE.Color(0x3f7d20), new THREE.Color(0x6cb53e)];
    const palB = [new THREE.Color(0x6cb53e), new THREE.Color(0x7ac447), new THREE.Color(0x5ba332), new THREE.Color(0x88cf50)];

    list.forEach((sp, i) => {
      const yaw = ((i * 1.9 + sp.x * 0.3) % (Math.PI * 2));
      dummy.position.set(sp.x, -0.04, sp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sp.x, 2.48 * sp.s - 0.04, sp.z);
      dummy.scale.set(1.42 * sp.s, 0.58 * sp.s, 1.34 * sp.s);
      dummy.updateMatrix();
      crownsA.setMatrixAt(i, dummy.matrix);
      crownsA.setColorAt(i, palA[sp.tint % palA.length]);

      dummy.position.set(sp.x + Math.cos(yaw) * 0.45 * sp.s, 2.82 * sp.s - 0.04, sp.z + Math.sin(yaw) * 0.35 * sp.s);
      dummy.scale.set(1.12 * sp.s, 0.56 * sp.s, 1.12 * sp.s);
      dummy.updateMatrix();
      crownsB.setMatrixAt(i, dummy.matrix);
      crownsB.setColorAt(i, palB[sp.tint % palB.length]);
    });
    [trunks, crownsA, crownsB].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      g.add(m);
    });
  }

  // Species 1: Conical Cemara / Cypress
  if (buckets[1].length > 0) {
    const list = buckets[1];
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.19, 1.65, 8);
    trunkGeo.translate(0, 0.82, 0);
    const coneLowerGeo = new THREE.ConeGeometry(1.05, 1.55, 8);
    const coneUpperGeo = new THREE.ConeGeometry(0.74, 1.35, 8);
    const matA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
    const lowers = new THREE.InstancedMesh(coneLowerGeo, matA, list.length);
    const uppers = new THREE.InstancedMesh(coneUpperGeo, matB, list.length);
    const palA = [new THREE.Color(0x166534), new THREE.Color(0x15803d), new THREE.Color(0x14532d), new THREE.Color(0x1e7e34)];
    const palB = [new THREE.Color(0x22c55e), new THREE.Color(0x16a34a), new THREE.Color(0x2e8b57), new THREE.Color(0x4ade80)];

    list.forEach((sp, i) => {
      const yaw = (i * 0.85) % (Math.PI * 2);
      dummy.position.set(sp.x, -0.04, sp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sp.x, 1.85 * sp.s - 0.04, sp.z);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      lowers.setMatrixAt(i, dummy.matrix);
      lowers.setColorAt(i, palA[sp.tint % palA.length]);

      dummy.position.set(sp.x, 2.78 * sp.s - 0.04, sp.z);
      dummy.rotation.set(0, yaw + 0.4, 0);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      uppers.setMatrixAt(i, dummy.matrix);
      uppers.setColorAt(i, palB[sp.tint % palB.length]);
    });
    [trunks, lowers, uppers].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      g.add(m);
    });
  }

  // Species 2: Flowering Tabebuia Tree (Pink Sakura & Golden Blossoms)
  if (buckets[2].length > 0) {
    const list = buckets[2];
    const trunkGeo = new THREE.CylinderGeometry(0.12, 0.21, 1.75, 8);
    trunkGeo.translate(0, 0.88, 0);
    const cloudAGeo = new THREE.IcosahedronGeometry(1.02, 1);
    const cloudBGeo = new THREE.IcosahedronGeometry(0.75, 1);
    const matA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.64 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
    const cloudsA = new THREE.InstancedMesh(cloudAGeo, matA, list.length);
    const cloudsB = new THREE.InstancedMesh(cloudBGeo, matB, list.length);
    const palA = [new THREE.Color(0xf472b6), new THREE.Color(0xfacc15), new THREE.Color(0xec4899), new THREE.Color(0xfbbf24)];
    const palB = [new THREE.Color(0xfbcfe8), new THREE.Color(0xfef08a), new THREE.Color(0xf9a8d4), new THREE.Color(0xfde047)];

    list.forEach((sp, i) => {
      const yaw = (i * 2.1) % (Math.PI * 2);
      dummy.position.set(sp.x, -0.04, sp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sp.x, 2.42 * sp.s - 0.04, sp.z);
      dummy.scale.set(1.24 * sp.s, 0.8 * sp.s, 1.15 * sp.s);
      dummy.updateMatrix();
      cloudsA.setMatrixAt(i, dummy.matrix);
      cloudsA.setColorAt(i, palA[sp.tint % palA.length]);

      dummy.position.set(sp.x - Math.cos(yaw) * 0.42 * sp.s, 2.86 * sp.s - 0.04, sp.z + Math.sin(yaw) * 0.28 * sp.s);
      dummy.scale.set(1.08 * sp.s, 0.78 * sp.s, 1.05 * sp.s);
      dummy.updateMatrix();
      cloudsB.setMatrixAt(i, dummy.matrix);
      cloudsB.setColorAt(i, palB[sp.tint % palB.length]);
    });
    [trunks, cloudsA, cloudsB].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      g.add(m);
    });
  }

  // Species 3: Ketapang Kencana / Pagoda Tiered Disc Tree
  if (buckets[3].length > 0) {
    const list = buckets[3];
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.2, 2.85, 8);
    trunkGeo.translate(0, 1.42, 0);
    const discAGeo = new THREE.CylinderGeometry(1.12, 1.24, 0.28, 10);
    const discBGeo = new THREE.CylinderGeometry(0.74, 0.88, 0.26, 10);
    const matA = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
    const discsA = new THREE.InstancedMesh(discAGeo, matA, list.length);
    const discsB = new THREE.InstancedMesh(discBGeo, matB, list.length);
    const palA = [new THREE.Color(0x5ba332), new THREE.Color(0x65a30d), new THREE.Color(0x4d8f29), new THREE.Color(0x6cb53e)];
    const palB = [new THREE.Color(0x84cc16), new THREE.Color(0x99dc5c), new THREE.Color(0x7ac447), new THREE.Color(0xa3e635)];

    list.forEach((sp, i) => {
      const yaw = (i * 1.45) % (Math.PI * 2);
      dummy.position.set(sp.x, -0.04, sp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sp.x, 1.85 * sp.s - 0.04, sp.z);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      discsA.setMatrixAt(i, dummy.matrix);
      discsA.setColorAt(i, palA[sp.tint % palA.length]);

      dummy.position.set(sp.x, 2.58 * sp.s - 0.04, sp.z);
      dummy.scale.set(sp.s, sp.s, sp.s);
      dummy.updateMatrix();
      discsB.setMatrixAt(i, dummy.matrix);
      discsB.setColorAt(i, palB[sp.tint % palB.length]);
    });
    [trunks, discsA, discsB].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      g.add(m);
    });
  }

  return g;
}

// 14B. Transparent Walk-In Minimarket ("SOLO MART 24J") with Glass Walls, Skylight & Full Retail Interior
function buildTransparentMinimarket(
  cx: number,
  cz: number,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  idleHumans: AnimatedOutdoorIdleHuman[],
  minimarketInteractables: THREE.Object3D[]
): THREE.Group {
  const g = new THREE.Group();
  // Building hull spans x: cx - 4.0 .. cx + 4.0 (width 8.0), z: cz - 3.4 .. cz + 3.4 (depth 6.8)
  // Front door faces North (-Z) at local z = -3.4 (world z = 25.4) with wide open doorway x: cx - 1.2 .. cx + 1.2
  const halfW = 4.0;
  const halfD = 3.4;
  const wallH = 3.1;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.72 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36 });
  const aisleAccentMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const shelfSteelMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.25 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.65 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const yellowStripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const coolLedMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.05,
    metalness: 0.06,
    transparent: true,
    opacity: 0.17,
    clearcoat: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glassRoofMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.14,
    clearcoat: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const tagShopInteractable = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.minimarketShop = true;
        minimarketInteractables.push(child);
      }
    });
  };

  // 1. Bright Walkable Terrazzo Floor & Front Entrance Apron
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.05, 6.9), tileMat);
  floor.position.set(cx, -0.01, cz);
  floor.receiveShadow = true;
  g.add(floor);

  const porchApron = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.04, 1.6), aisleAccentMat);
  porchApron.position.set(cx, -0.014, cz - halfD - 0.65);
  porchApron.receiveShadow = true;
  g.add(porchApron);

  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.018, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.92 })
  );
  welcomeMat.position.set(cx, 0.016, cz - halfD + 0.15);
  g.add(welcomeMat);

  // Subtle tile aisle accent runners inside store
  const mainRunner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 5.2), aisleAccentMat);
  mainRunner.rotation.x = -Math.PI / 2;
  mainRunner.position.set(cx - 0.75, 0.016, cz);
  g.add(mainRunner);

  // 2. Slim Steel Corner & Mullion Frame + Transparent Floor-to-Ceiling Glass Walls
  const addGlassPanel = (px: number, py: number, pz: number, pw: number, ph: number, pd: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), glassWallMat);
    m.position.set(px, py, pz);
    m.renderOrder = 5;
    g.add(m);
  };

  const postCoords: Array<[number, number]> = [
    [cx - halfW, cz - halfD],
    [cx + halfW, cz - halfD],
    [cx - halfW, cz + halfD],
    [cx + halfW, cz + halfD],
    [cx - 1.2, cz - halfD],
    [cx + 1.2, cz - halfD],
    [cx - halfW, cz],
    [cx + halfW, cz],
    [cx, cz + halfD],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, wallH, 0.11), frameMat);
    post.position.set(px, wallH * 0.5, pz);
    post.castShadow = true;
    g.add(post);
  });

  const frontLeftCurb = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.12), frameMat);
  frontLeftCurb.position.set(cx - 2.6, 0.07, cz - halfD);
  const frontRightCurb = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.12), frameMat);
  frontRightCurb.position.set(cx + 2.6, 0.07, cz - halfD);
  const backCurb = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.14, 0.12), frameMat);
  backCurb.position.set(cx, 0.07, cz + halfD);
  const westCurb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 6.8), frameMat);
  westCurb.position.set(cx - halfW, 0.07, cz);
  const eastCurb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 6.8), frameMat);
  eastCurb.position.set(cx + halfW, 0.07, cz);
  g.add(frontLeftCurb, frontRightCurb, backCurb, westCurb, eastCurb);

  addGlassPanel(cx - 2.6, 1.6, cz - halfD, 2.75, 2.88, 0.04);
  addGlassPanel(cx + 2.6, 1.6, cz - halfD, 2.75, 2.88, 0.04);
  addGlassPanel(cx, 2.76, cz - halfD, 2.4, 0.62, 0.04);
  addGlassPanel(cx - halfW, 1.6, cz, 0.04, 2.88, 6.72);
  addGlassPanel(cx + halfW, 1.6, cz, 0.04, 2.88, 6.72);
  addGlassPanel(cx, 1.6, cz + halfD, 7.92, 2.88, 0.04);

  for (const dir of [-1, 1]) {
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.42, 0.045), glassWallMat);
    doorLeaf.position.set(cx + dir * 1.76, 1.22, cz - halfD + 0.07);
    doorLeaf.renderOrder = 6;
    const doorStrip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.055), blueStripeMat);
    doorStrip.position.set(cx + dir * 1.76, 1.15, cz - halfD + 0.07);
    g.add(doorLeaf, doorStrip);
  }
  const sensorBar = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.18), frameMat);
  sensorBar.position.set(cx, 2.44, cz - halfD);
  const sensorLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.04, 0.2),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  sensorLed.position.set(cx, 2.44, cz - halfD);
  g.add(sensorBar, sensorLed);

  // 3. Transparent Skylight Roof & Iconic Tri-Color Minimarket Fascia + Signboard
  const fasciaDepth = 7.3;
  const fasciaWidth = 8.4;
  const fasciaNorth = new THREE.Mesh(new THREE.BoxGeometry(fasciaWidth, 0.48, 0.35), frameMat);
  fasciaNorth.position.set(cx, wallH + 0.22, cz - halfD - 0.12);
  const fasciaSouth = new THREE.Mesh(new THREE.BoxGeometry(fasciaWidth, 0.36, 0.25), frameMat);
  fasciaSouth.position.set(cx, wallH + 0.18, cz + halfD);
  const fasciaWest = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, fasciaDepth), frameMat);
  fasciaWest.position.set(cx - halfW - 0.06, wallH + 0.18, cz);
  const fasciaEast = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, fasciaDepth), frameMat);
  fasciaEast.position.set(cx + halfW + 0.06, wallH + 0.18, cz);
  g.add(fasciaNorth, fasciaSouth, fasciaWest, fasciaEast);

  const stripeColors = [redStripeMat, blueStripeMat, yellowStripeMat];
  stripeColors.forEach((mat, idx) => {
    const sy = wallH + 0.06 + idx * 0.11;
    const nBand = new THREE.Mesh(new THREE.BoxGeometry(fasciaWidth + 0.04, 0.08, 0.04), mat);
    nBand.position.set(cx, sy, cz - halfD - 0.31);
    const wBand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, fasciaDepth + 0.04), mat);
    wBand.position.set(cx - halfW - 0.2, sy, cz);
    const eBand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, fasciaDepth + 0.04), mat);
    eBand.position.set(cx + halfW + 0.2, sy, cz);
    g.add(nBand, wBand, eBand);
  });

  for (const rx of [cx - 2.0, cx, cx + 2.0]) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 6.8), frameMat);
    rafter.position.set(rx, wallH + 0.12, cz);
    g.add(rafter);
  }
  const skylightRoof = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.04, 6.7), glassRoofMat);
  skylightRoof.position.set(cx, wallH + 0.18, cz);
  skylightRoof.renderOrder = 6;
  g.add(skylightRoof);

  const signTex = createSignboardTexture('SOLO MART 24J', '#0f172a', '#ffffff', '#38bdf8', maxAnisotropy);
  const storeSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.68, 0.14),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 })
  );
  storeSign.position.set(cx, wallH + 0.72, cz - halfD - 0.18);
  storeSign.rotation.y = Math.PI;
  storeSign.castShadow = true;
  g.add(storeSign);

  for (const lz of [cz - 1.6, cz + 1.2]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 0.1), coolLedMat);
    bar.position.set(cx, wallH - 0.02, lz);
    g.add(bar);
  }

  // Overhead Hanging Aisle Category Signs
  const aisleSigns: Array<{ label: string; bg: string; accent: string; x: number; z: number; rotY: number }> = [
    { label: 'KASIR · QRIS', bg: '#0284c7', accent: '#facc15', x: cx - 2.4, z: cz - 1.1, rotY: Math.PI },
    { label: 'SNACK & MIE', bg: '#dc2626', accent: '#fde047', x: cx + 1.25, z: cz - 0.35, rotY: Math.PI },
    { label: 'MINUMAN DINGIN', bg: '#0f766e', accent: '#7dd3fc', x: cx + 1.45, z: cz + 2.25, rotY: Math.PI },
  ];
  aisleSigns.forEach((as) => {
    const tex = createSignboardTexture(as.label, as.bg, '#ffffff', as.accent, maxAnisotropy);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.3, 0.05),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
    );
    board.position.set(as.x, 2.52, as.z);
    board.rotation.y = as.rotY;
    const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), frameMat);
    rodL.position.set(as.x - 0.55, 2.86, as.z);
    const rodR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), frameMat);
    rodR.position.set(as.x + 0.55, 2.86, as.z);
    g.add(board, rodL, rodR);
  });

  // 4. Interior Fixtures & Authentic Retail Merchandise
  // A. Cashier Counter + POS + Barcode Scanner + Receipt Printer + QRIS Standee (Interactive!)
  const counterX = cx - 2.75;
  const counterZ = cz - 0.9;
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.92, 1.75), woodMat);
  counterBase.position.set(counterX, 0.46, counterZ);
  counterBase.castShadow = true;
  const counterFrontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 1.72), blueStripeMat);
  counterFrontTrim.position.set(counterX + 0.78, 0.74, counterZ);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 1.85), counterTopMat);
  counterTop.position.set(counterX, 0.95, counterZ);

  // Cash Register Drawer & POS Touchscreen Monitor
  const cashDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.44), frameMat);
  cashDrawer.position.set(counterX + 0.15, 1.03, counterZ - 0.32);
  const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.36), frameMat);
  posScreen.position.set(counterX + 0.25, 1.24, counterZ - 0.32);
  const posDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.22, 0.3),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  posDisplay.position.set(counterX + 0.285, 1.24, counterZ - 0.32);

  // Receipt Printer with crisp white paper slip + Barcode Scanner Wand
  const printerBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), frameMat);
  printerBody.position.set(counterX + 0.22, 1.05, counterZ + 0.06);
  const receiptSlip = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.12, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
  );
  receiptSlip.position.set(counterX + 0.24, 1.15, counterZ + 0.06);
  receiptSlip.rotation.z = -0.22;

  const scannerBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.14), frameMat);
  scannerBase.position.set(counterX + 0.44, 1.0, counterZ + 0.14);
  const scannerLaser = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.09, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 })
  );
  scannerLaser.position.set(counterX + 0.44, 1.06, counterZ + 0.14);

  // QRIS Payment Standee facing customer (+X)
  const qrisTex = createSignboardTexture('QRIS SOLO MART', '#ffffff', '#0f172a', '#ef4444', maxAnisotropy);
  const qrisCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.26, 0.19),
    new THREE.MeshStandardMaterial({ map: qrisTex, roughness: 0.35 })
  );
  qrisCard.position.set(counterX + 0.56, 1.12, counterZ + 0.46);
  qrisCard.rotation.y = Math.PI / 2;

  // Impulse Candy / Mint Jar & Stacked Handheld Shopping Baskets (Blue + Red)
  const candyJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
  );
  candyJar.position.set(counterX + 0.52, 1.07, counterZ + 0.72);
  const basketStackBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.32, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 })
  );
  basketStackBlue.position.set(counterX + 0.55, 0.16, counterZ + 1.08);
  const basketStackRed = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.24, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  basketStackRed.position.set(counterX + 0.55, 0.44, counterZ + 1.08);

  const counterGroup = new THREE.Group();
  counterGroup.add(
    counterBase,
    counterFrontTrim,
    counterTop,
    cashDrawer,
    posScreen,
    posDisplay,
    printerBody,
    receiptSlip,
    scannerBase,
    scannerLaser,
    qrisCard,
    candyJar,
    basketStackBlue,
    basketStackRed
  );
  tagShopInteractable(counterGroup);
  g.add(counterGroup);

  // B. ATM, Fresh-Brew Coffee Corner & Backlit Glass Bakery Showcase (West-Back)
  const atmBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.85, 0.72), blueStripeMat);
  atmBody.position.set(cx - 3.35, 0.92, cz + 2.55);
  atmBody.castShadow = true;
  const atmScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.36, 0.42),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  atmScreen.position.set(cx - 2.96, 1.24, cz + 2.55);

  const coffeeStand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 1.25), woodMat);
  coffeeStand.position.set(cx - 3.35, 0.45, cz + 1.38);
  const coffeeBrewer = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.45), frameMat);
  coffeeBrewer.position.set(cx - 3.35, 1.16, cz + 1.72);
  // Takeaway coffee cup dispenser stack
  for (let cIdx = 0; cIdx < 3; cIdx++) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.034, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: cIdx === 0 ? 0xf8fafc : 0x78350f, roughness: 0.45 })
    );
    cup.position.set(cx - 3.16, 0.98, cz + 1.42 - cIdx * 0.11);
    g.add(cup);
  }

  // Warm Glass Bread & Pastry Showcase on North side of Coffee Stand
  const bakeryCase = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.56), glassWallMat);
  bakeryCase.position.set(cx - 3.28, 1.14, cz + 0.96);
  bakeryCase.renderOrder = 5;
  const bakeryLight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.48), warmLedMat);
  bakeryLight.position.set(cx - 3.28, 1.36, cz + 0.96);
  const pastryMatA = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
  const pastryMatB = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  for (let py = 0; py < 2; py++) {
    for (let pz = 0; pz < 3; pz++) {
      const bun = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.08, 0.12),
        (py + pz) % 2 === 0 ? pastryMatA : pastryMatB
      );
      bun.position.set(cx - 3.28, 0.96 + py * 0.2, cz + 0.8 + pz * 0.15);
      g.add(bun);
    }
  }
  g.add(atmBody, atmScreen, coffeeStand, coffeeBrewer, bakeryCase, bakeryLight);

  // C. Two Center Double-Sided Snack & Grocery Gondola Shelves with Price Rails & Realistic Packaging
  const productColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899, 0xfacc15, 0x8b5cf6];
  const whiteCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const buildGondola = (gx: number, gz: number, lengthZ: number, seedOffset: number) => {
    const gondola = new THREE.Group();
    gondola.position.set(gx, 0, gz);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.62, lengthZ), shelfSteelMat);
    spine.position.y = 0.82;
    spine.castShadow = true;
    gondola.add(spine);

    const levels = [0.22, 0.62, 1.02, 1.42];
    levels.forEach((ly, lIdx) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, lengthZ), shelfSteelMat);
      plank.position.y = ly;
      gondola.add(plank);

      // Price tag label rail strips on both faces
      for (const railSide of [-0.325, 0.325]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.015, 0.035, lengthZ),
          lIdx % 2 === 0 ? yellowStripeMat : redStripeMat
        );
        rail.position.set(railSide, ly, 0);
        gondola.add(rail);
      }

      const itemCount = 6;
      for (let i = 0; i < itemCount; i++) {
        const iz = -lengthZ * 0.42 + (i / (itemCount - 1)) * (lengthZ * 0.84);
        for (const side of [-0.18, 0.18]) {
          const baseColor = productColors[(i + lIdx * 2 + seedOffset) % productColors.length];
          const pMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.42 });
          if (lIdx === 1) {
            // Instant Noodle Cups with bright white lid
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.18, 10), pMat);
            cup.position.set(side, ly + 0.11, iz);
            const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 10), whiteCapMat);
            lid.position.set(side, ly + 0.21, iz);
            gondola.add(cup, lid);
          } else if (lIdx === 2) {
            // Tall Tetra Milk / Tea Cartons
            const carton = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.18), pMat);
            carton.position.set(side, ly + 0.15, iz);
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 8), whiteCapMat);
            cap.position.set(side, ly + 0.295, iz);
            gondola.add(carton, cap);
          } else {
            // Branded Chip Pouches / Snack Boxes with Accent Stripe
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.23, 0.24), pMat);
            box.position.set(side, ly + 0.135, iz);
            const band = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.06, 0.245), whiteCapMat);
            band.position.set(side, ly + 0.16, iz);
            gondola.add(box, band);
          }
        }
      }
    });
    g.add(gondola);
  };
  buildGondola(cx + 0.25, cz - 0.05, 2.6, 0);
  buildGondola(cx + 2.25, cz - 0.05, 2.6, 3);

  // D. Back Wall Ice Cream Freezer (filled with colorful cones/cups!) & 3 Illuminated Glass Beverage Chillers
  const freezerBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.82, 0.68), counterTopMat);
  freezerBody.position.set(cx - 1.65, 0.41, cz + 2.86);
  freezerBody.castShadow = true;
  const freezerTrim = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.7), blueStripeMat);
  freezerTrim.position.set(cx - 1.65, 0.08, cz + 2.86);
  g.add(freezerBody, freezerTrim);

  for (let fx = -2; fx <= 2; fx++) {
    for (let fz = -1; fz <= 1; fz++) {
      const iceTub = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.14),
        new THREE.MeshStandardMaterial({
          color: productColors[(Math.abs(fx) + Math.abs(fz) + 1) % productColors.length],
          roughness: 0.35,
        })
      );
      iceTub.position.set(cx - 1.65 + fx * 0.22, 0.77, cz + 2.86 + fz * 0.16);
      g.add(iceTub);
    }
  }
  const freezerGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.56), glassWallMat);
  freezerGlass.position.set(cx - 1.65, 0.83, cz + 2.86);
  freezerGlass.renderOrder = 5;
  g.add(freezerGlass);

  for (let c = 0; c < 3; c++) {
    const chX = cx + 0.05 + c * 1.42;
    const chZ = cz + 2.88;
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.15, 0.68), frameMat);
    cabinet.position.set(chX, 1.08, chZ);
    cabinet.castShadow = true;
    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.85, 0.04), coolLedMat);
    innerBack.position.set(chX, 1.12, chZ + 0.26);
    g.add(cabinet, innerBack);

    for (let row = 0; row < 4; row++) {
      const ry = 0.42 + row * 0.42;
      for (let b = 0; b < 5; b++) {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.048, 0.22, 8),
          new THREE.MeshStandardMaterial({
            color: productColors[(c + row + b) % productColors.length],
            roughness: 0.25,
          })
        );
        bottle.position.set(chX - 0.44 + b * 0.22, ry, chZ);
        g.add(bottle);
      }
    }
    const coolerDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.88, 0.03), glassWallMat);
    coolerDoor.position.set(chX, 1.12, chZ - 0.34);
    coolerDoor.renderOrder = 5;
    g.add(coolerDoor);
  }

  // 5. Minimarket Cashier (Mbak Sari — interactive!) & Customer at Coffee Corner
  const cashier = buildHumanCharacter({
    skinHex: 0xebb994,
    hairHex: 0x1e293b,
    shirtHex: 0xffffff,
    overshirtHex: 0x0284c7,
    pantsHex: 0x1e293b,
    outfitStyle: 'smart_vest',
    hairStyle: 'ponytail',
    expression: 'warm_smile',
    browStyle: 'arched',
    lipHex: '#db2777',
    female: true,
    watch: true,
    lanyard: true,
  });
  cashier.group.position.set(cx - 3.35, 0.015, cz - 0.9);
  cashier.group.rotation.y = Math.PI / 2;
  if (cashier.leftArm && cashier.rightArm && cashier.leftForearm && cashier.rightForearm) {
    cashier.leftArm.rotation.x = -0.35;
    cashier.rightArm.rotation.x = -0.45;
    cashier.leftForearm.rotation.x = -0.55;
    cashier.rightForearm.rotation.x = -0.65;
  }
  tagShopInteractable(cashier.group);
  g.add(cashier.group);
  idleHumans.push({
    rig: cashier,
    role: 'vendor',
    baseHeadY: 0,
    baseLArmX: -0.35,
    baseRArmX: -0.45,
    phase: 0.7,
  });

  // Browsing customer positioned at the Coffee & Pastry Corner so checkout space (x=10.85, z=27.9) is completely open for the player
  const shopper = buildHumanCharacter({
    skinHex: 0xd4966a,
    hairHex: 0x2c1c15,
    shirtHex: 0xfef3c7,
    overshirtHex: 0x10b981,
    pantsHex: 0x334155,
    outfitStyle: 'cardigan_polo',
    hairStyle: 'two_block',
    expression: 'gentle_smile',
    browStyle: 'straight',
    glasses: true,
    female: false,
    watch: true,
    lanyard: false,
  });
  shopper.group.position.set(cx - 2.45, 0.015, cz + 1.7);
  shopper.group.rotation.y = -Math.PI / 2;
  g.add(shopper.group);
  registerBox(cx - 2.69, cx - 2.21, cz + 1.46, cz + 1.94);
  idleHumans.push({
    rig: shopper,
    role: 'visitor',
    baseHeadY: 0,
    baseLArmX: shopper.leftArm.rotation.x,
    baseRArmX: shopper.rightArm.rotation.x,
    phase: 2.1,
  });

  // 6. Precise Wall & Fixture Collision Boxes (Front entrance x: cx - 1.2 .. cx + 1.2 stays WIDE OPEN!)
  registerBox(cx - 4.05, cx - 1.2, cz - 3.52, cz - 3.28);
  registerBox(cx + 1.2, cx + 4.05, cz - 3.52, cz - 3.28);
  registerBox(cx - 4.1, cx - 3.88, cz - 3.45, cz + 3.45);
  registerBox(cx + 3.88, cx + 4.1, cz - 3.45, cz + 3.45);
  registerBox(cx - 4.05, cx + 4.05, cz + 3.28, cz + 3.52);

  registerBox(counterX - 0.82, counterX + 0.82, counterZ - 0.92, counterZ + 0.92);
  registerBox(cx - 3.8, cx - 2.9, cz + 0.58, cz + 2.95);
  registerBox(cx - 0.09, cx + 0.59, cz - 1.38, cz + 1.28);
  registerBox(cx + 1.91, cx + 2.59, cz - 1.38, cz + 1.28);
  registerBox(cx - 2.38, cx + 3.58, cz + 2.52, cz + 3.26);

  return g;
}

function createCartoonTileTexture(
  colorA: string,
  colorB: string,
  repeatsX: number,
  repeatsY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = colorB;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatsX, repeatsY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// 14C. Single-Story Luxury Executive Home for Mbak IT ("RUMAH MBAK IT")
// Styled with the refined Blush-Ivory, Warm Cream, Honey-Oak & Brushed Brass harmony of Ruang Bos
// and equipped with full modern appliances & cabinetry matching Dapur Kantor (100% single-story walkable!).
function buildMbakItHouse(
  cx: number,
  cz: number,
  gentengMat: THREE.Material,
  teakMat: THREE.Material,
  paverMat: THREE.Material,
  maxAnisotropy: number,
  registerBox: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  homeInteractables?: THREE.Object3D[],
  homeDoorInteractables?: THREE.Object3D[]
): {
  group: THREE.Group;
  homeDoors: Record<'home_front' | 'home_bedroom' | 'home_bathroom', HomeDoorRig>;
  houseRoofGroup: THREE.Group;
  houseSouthWallGroup: THREE.Group;
  houseLights: THREE.PointLight[];
  houseExtras: HouseInteractiveExtras;
} {
  const g = new THREE.Group();
  const houseRoofGroup = new THREE.Group();
  const houseSouthWallGroup = new THREE.Group();
  const homeDoors: Record<'home_front' | 'home_bedroom' | 'home_bathroom', HomeDoorRig> = {
    home_front: { openAngleLeft: -1.48, openAngleRight: 1.48 },
    home_bedroom: { openAngleLeft: -(Math.PI / 2 - 0.08), openAngleRight: 0 },
    home_bathroom: { openAngleLeft: 0, openAngleRight: Math.PI / 2 + 0.16 },
  };
  // Expanded single-story footprint: x: cx - 3.7 .. cx + 3.7 (7.4m wide), z: cz - 4.8 .. cz + 4.8 (9.6m deep)
  // Front door faces North (-Z) at frontZ = 25.6; rear expands southward to backZ = 35.2 with toggleable South wall & Office-style Roof.
  const halfW = 3.7;
  const halfD = 4.8;
  const frontZ = cz - halfD;
  const backZ = cz + halfD;
  const wallH = 3.05;
  const wallThick = 0.16;

  // Procedural Natural Wood Surface Texture (subtle grain for walls, roof & wood cabinetry)
  const createWoodGrainTexture = (baseHex: string, grainHex: string, repX = 2, repY = 2): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.lineWidth = 1.2 + (i % 3) * 0.7;
      ctx.globalAlpha = 0.22 + (i % 4) * 0.05;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + ((i % 3) - 1) * 3, 170, y - ((i % 3) - 1) * 3, 256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // --- Balanced Architectural Palette (Cream-Ivory Walls, White/Brass Accents, Wood-Brown Roof & Cabinetry) ---
  const woodWallMat = new THREE.MeshStandardMaterial({
    map: createWoodGrainTexture('#b98758', '#8c5c34', 3, 1),
    roughness: 0.72,
  });
  const woodCabinetMat = new THREE.MeshStandardMaterial({
    map: createWoodGrainTexture('#9c683c', '#724622', 2, 2),
    roughness: 0.46,
    metalness: 0.04,
  });
  const woodDoorPanelMat = new THREE.MeshStandardMaterial({
    map: createWoodGrainTexture('#b37d4e', '#865730', 1, 2),
    roughness: 0.48,
    metalness: 0.03,
  });
  const woodRoofMat = new THREE.MeshStandardMaterial({
    map: createWoodGrainTexture('#6e4225', '#4a2914', 4, 2),
    roughness: 0.62,
  });
  const ivoryWallMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e9, roughness: 0.84 });
  const creamPanelMat = new THREE.MeshStandardMaterial({ color: 0xf5ebe2, roughness: 0.56, metalness: 0.02 });
  const pureWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.44, metalness: 0.03 });
  const taupePlinthMat = new THREE.MeshStandardMaterial({ color: 0xd8cfc4, roughness: 0.74 });
  const honeyOakMat = new THREE.MeshStandardMaterial({ color: 0xc48b58, roughness: 0.46, metalness: 0.04 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.34, metalness: 0.05 });
  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x45220e, roughness: 0.36, metalness: 0.04 });
  const darkEspressoMat = new THREE.MeshStandardMaterial({ color: 0x361a0a, roughness: 0.52, metalness: 0.03 });
  const champagneBrassMat = new THREE.MeshStandardMaterial({ color: 0xc6a87c, roughness: 0.24, metalness: 0.82 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.90 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.26, metalness: 0.80 });
  const darkHardwareMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.55 });
  const slateFrameMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.62 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf9f7f4, roughness: 0.16, metalness: 0.04 });
  const creamLeatherMat = new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.46, metalness: 0.04 });
  const boucleMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.92 });
  const dustyRoseMat = new THREE.MeshStandardMaterial({ color: 0xe6b8c0, roughness: 0.68 });
  const sageLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f7a4d, roughness: 0.52, side: THREE.DoubleSide });
  const roofTaupeMat = woodRoofMat;
  const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xfff3d1 });
  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.06,
    metalness: 0.04,
    transparent: true,
    opacity: 0.22,
    clearcoat: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const frostedBathGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2eef4,
    roughness: 0.46,
    metalness: 0.04,
    transparent: true,
    opacity: 0.84,
    clearcoat: 0.45,
    side: THREE.DoubleSide,
  });

  // Procedural Wide-Plank Light Oak Floor Texture (clean warm champagne-oak planks)
  const createHomeOakFloorTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ede0d2';
    ctx.fillRect(0, 0, 512, 512);
    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      ctx.fillStyle = row % 2 === 0 ? '#efe3d5' : '#e8d9c8';
      ctx.fillRect(0, row * plankH + 1, 512, plankH - 2);
      ctx.strokeStyle = 'rgba(180, 148, 120, 0.18)';
      ctx.lineWidth = 1.5;
      for (let gLine = 0; gLine < 4; gLine++) {
        const gy = row * plankH + 12 + gLine * 14;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + 2, 340, gy - 2, 512, gy);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(140, 112, 88, 0.22)';
      ctx.fillRect(0, row * plankH, 512, 1.5);
      const seamX = ((row * 173 + 96) % 440) + 36;
      ctx.fillRect(seamX, row * plankH, 1.5, plankH);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // Procedural Kitchen Porcelain Backsplash (matching Dapur Kantor)
  const createHomeBacksplashTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#e8e2dc';
    ctx.fillRect(0, 0, 512, 256);
    const cols = 8;
    const rows = 4;
    const tw = 512 / cols;
    const th = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#fbfaf8' : '#f4f1ed';
        ctx.fillRect(col * tw + 2.5, r * th + 2.5, tw - 5, th - 5);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(col * tw + 4, r * th + 4, tw - 8, 3);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // Procedural Minimalist Gallery Wall Art Texture
  const createHomeArtTexture = (motif: 'botanical' | 'horizon'): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#faf6f0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d6c7ba';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 216, 216);
    if (motif === 'botanical') {
      ctx.fillStyle = '#f2e5e0';
      ctx.beginPath();
      ctx.arc(128, 134, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c7c63';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 196);
      ctx.quadraticCurveTo(124, 130, 136, 72);
      ctx.stroke();
      ctx.fillStyle = '#4d7a58';
      for (const [lx, ly, ang] of [
        [106, 150, -0.5],
        [152, 138, 0.55],
        [108, 114, -0.45],
        [148, 100, 0.45],
      ]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      const grad = ctx.createLinearGradient(0, 40, 0, 210);
      grad.addColorStop(0, '#f5ebe4');
      grad.addColorStop(0.58, '#e8cfd2');
      grad.addColorStop(1, '#cbb6a6');
      ctx.fillStyle = grad;
      ctx.fillRect(36, 36, 184, 184);
      ctx.fillStyle = '#fcf8f4';
      ctx.beginPath();
      ctx.arc(154, 92, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a89080';
      ctx.beginPath();
      ctx.moveTo(36, 182);
      ctx.quadraticCurveTo(118, 148, 220, 174);
      ctx.lineTo(220, 220);
      ctx.lineTo(36, 220);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // --- Shared Composite Prop Builders (Ruang Bos & Dapur Kantor Caliber) ---
  const buildPeonyBloom = (colorHex: number, scale = 1): THREE.Group => {
    const bloom = new THREE.Group();
    const baseCol = new THREE.Color(colorHex);
    const innerCol = baseCol.clone().lerp(new THREE.Color(0xfffaf8), 0.45);
    const outerMat = new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.44 });
    const innerMat = new THREE.MeshStandardMaterial({ color: innerCol, roughness: 0.38 });
    const stamenMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.4 });
    const outerGeo = new THREE.SphereGeometry(0.022 * scale, 8, 6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(outerGeo, outerMat);
      p.scale.set(1.18, 0.35, 0.9);
      p.position.set(Math.cos(a) * 0.02 * scale, 0.004 * scale, Math.sin(a) * 0.02 * scale);
      p.rotation.y = -a;
      p.rotation.z = 0.4;
      bloom.add(p);
    }
    const innerGeo = new THREE.SphereGeometry(0.015 * scale, 8, 6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const p = new THREE.Mesh(innerGeo, innerMat);
      p.scale.set(1.05, 0.42, 0.85);
      p.position.set(Math.cos(a) * 0.011 * scale, 0.012 * scale, Math.sin(a) * 0.011 * scale);
      p.rotation.y = -a;
      p.rotation.z = 0.65;
      bloom.add(p);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.009 * scale, 8, 6), stamenMat);
    center.position.y = 0.015 * scale;
    bloom.add(center);
    return bloom;
  };

  const buildCeramicTableVase = (scale = 1): THREE.Group => {
    const vg = new THREE.Group();
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.04, 0),
          new THREE.Vector2(0.06, 0.075),
          new THREE.Vector2(0.048, 0.15),
          new THREE.Vector2(0.026, 0.2),
          new THREE.Vector2(0.032, 0.22),
          new THREE.Vector2(0.022, 0.22),
        ],
        16
      ),
      boucleMat
    );
    vase.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.0035, 8, 16), champagneBrassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.205;
    vg.add(vase, collar);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.3;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.16, 6), sageLeafMat);
      stem.position.set(Math.cos(ang) * 0.013, 0.27, Math.sin(ang) * 0.013);
      stem.rotation.z = Math.cos(ang) * -0.22;
      stem.rotation.x = Math.sin(ang) * 0.22;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), sageLeafMat);
      leaf.scale.set(1.3, 0.3, 0.72);
      leaf.position.set(Math.cos(ang) * 0.028, 0.28, Math.sin(ang) * 0.028);
      leaf.rotation.y = -ang;
      const orchid = buildPeonyBloom(i % 2 === 0 ? 0xfff8f5 : 0xf2ccd2, 0.62);
      orchid.position.set(Math.cos(ang) * 0.032, 0.345 + (i % 2) * 0.015, Math.sin(ang) * 0.032);
      vg.add(stem, leaf, orchid);
    }
    vg.scale.setScalar(scale);
    return vg;
  };

  const buildRuangBosPlanter = (): THREE.Group => {
    const pg = new THREE.Group();
    const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 8, 20), champagneBrassMat);
    standRing.rotation.x = Math.PI / 2;
    standRing.position.y = 0.16;
    for (let li = 0; li < 4; li++) {
      const ang = (li / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 8), champagneBrassMat);
      leg.position.set(Math.cos(ang) * 0.155, 0.15, Math.sin(ang) * 0.155);
      pg.add(leg);
    }
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 18), boucleMat);
    pot.position.y = 0.28;
    pot.castShadow = true;
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.02, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.94 })
    );
    soil.position.y = 0.445;
    pg.add(standRing, pot, soil);
    for (let bi = 0; bi < 7; bi++) {
      const ang = (bi / 7) * Math.PI * 2;
      const stemH = 0.38 + (bi % 3) * 0.14;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, stemH, 6), sageLeafMat);
      stem.position.set(Math.cos(ang) * 0.055, 0.44 + stemH * 0.45, Math.sin(ang) * 0.055);
      stem.rotation.z = Math.cos(ang) * -0.24;
      stem.rotation.x = Math.sin(ang) * 0.24;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), sageLeafMat);
      leaf.scale.set(1.4, 0.16, 0.85);
      leaf.position.set(Math.cos(ang) * 0.14, 0.48 + stemH * 0.82, Math.sin(ang) * 0.14);
      leaf.rotation.y = -ang;
      leaf.rotation.z = -0.34;
      leaf.castShadow = true;
      pg.add(stem, leaf);
    }
    for (let oi = 0; oi < 3; oi++) {
      const oa = (oi / 3) * Math.PI * 2 + 0.5;
      const oH = 0.66 + (oi % 2) * 0.1;
      const ox = Math.cos(oa) * 0.08;
      const oz = Math.sin(oa) * 0.08;
      const oStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, oH - 0.44, 6), sageLeafMat);
      oStem.position.set(ox * 0.5, (0.44 + oH) * 0.5, oz * 0.5);
      oStem.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(ox, oH - 0.44, oz).normalize()
      );
      const bloom = buildPeonyBloom(oi === 1 ? 0xf2ccd2 : 0xfff8eb, 1.25);
      bloom.position.set(ox, oH, oz);
      pg.add(oStem, bloom);
    }
    return pg;
  };

  const buildGooseneckBrassLamp = (isFloor = false): THREE.Group => {
    const lg = new THREE.Group();
    const baseR = isFloor ? 0.14 : 0.068;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.9, baseR, 0.022, 16), champagneBrassMat);
    base.position.y = 0.011;
    const stemCurve = isFloor
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.02, 0),
          new THREE.Vector3(0, 0.85, 0),
          new THREE.Vector3(-0.08, 1.38, 0.02),
          new THREE.Vector3(-0.26, 1.46, 0.06),
          new THREE.Vector3(-0.34, 1.36, 0.08),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.02, 0),
          new THREE.Vector3(-0.02, 0.24, -0.02),
          new THREE.Vector3(0.06, 0.38, 0.04),
          new THREE.Vector3(0.11, 0.34, 0.07),
        ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 16, isFloor ? 0.012 : 0.008, 8, false), champagneBrassMat);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(isFloor ? 0.14 : 0.085, isFloor ? 0.15 : 0.095, 16, 1, true),
      creamLeatherMat
    );
    const sx = isFloor ? -0.34 : 0.11;
    const sy = isFloor ? 1.31 : 0.31;
    const sz = isFloor ? 0.08 : 0.07;
    shade.position.set(sx, sy, sz);
    shade.rotation.z = isFloor ? 0.18 : -0.25;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(isFloor ? 0.036 : 0.024, 10, 8), warmLedMat);
    bulb.position.set(sx, sy - (isFloor ? 0.035 : 0.025), sz);
    lg.add(base, stem, shade, bulb);
    return lg;
  };

  const buildFramedArt = (motif: 'botanical' | 'horizon', w = 0.56, h = 0.68): THREE.Group => {
    const fg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.032), champagneBrassMat);
    frame.castShadow = true;
    const mat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.06, 0.035), pureWhiteMat);
    const canvasPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.12, h - 0.12),
      new THREE.MeshBasicMaterial({ map: createHomeArtTexture(motif) })
    );
    canvasPlane.position.z = 0.02;
    fg.add(frame, mat, canvasPlane);
    return fg;
  };

  // Dapur Kantor Style Gooseneck Sink (Wastafel dengan keran leher angsa & sabun)
  const buildHomeGooseneckSink = (): THREE.Group => {
    const sg = new THREE.Group();
    const drainDeck = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.42), steelMat);
    drainDeck.position.set(0.24, 0.01, 0);
    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.005, 0.014), chromeMat);
      rib.position.set(0.24, 0.022, -0.12 + r * 0.06);
      sg.add(rib);
    }
    const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.38), slateFrameMat);
    basinFloor.position.set(-0.1, 0.006, 0);
    const strainer = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 12), chromeMat);
    strainer.position.set(-0.1, 0.013, 0.02);
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.032, 0.04), steelMat);
    rimF.position.set(-0.1, 0.016, 0.19);
    const rimB = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.032, 0.055), steelMat);
    rimB.position.set(-0.1, 0.016, -0.185);
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.42), steelMat);
    rimL.position.set(-0.32, 0.016, 0);
    const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.42), steelMat);
    rimR.position.set(0.12, 0.016, 0);
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.028, 12), chromeMat);
    fBase.position.set(-0.1, 0.042, -0.18);
    const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.19, 10), chromeMat);
    fStem.position.set(-0.1, 0.14, -0.18);
    const fArch = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 16, Math.PI), chromeMat);
    fArch.rotation.y = Math.PI / 2;
    fArch.position.set(-0.1, 0.235, -0.112);
    const fNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.028, 10), chromeMat);
    fNozzle.position.set(-0.1, 0.224, -0.044);
    const soap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.028, 0.095, 10),
      new THREE.MeshPhysicalMaterial({ color: 0x10b981, transparent: true, opacity: 0.78, roughness: 0.18 })
    );
    soap.position.set(-0.25, 0.078, -0.18);
    const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), chromeMat);
    soapPump.position.set(-0.25, 0.138, -0.18);
    sg.add(drainDeck, basinFloor, strainer, rimF, rimB, rimL, rimR, fBase, fStem, fArch, fNozzle, soap, soapPump);
    return sg;
  };

  // Dapur Kantor Style Dish Drying Rack (Rak piring & gelas)
  const buildHomeDishRack = (): THREE.Group => {
    const dg = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.28), pureWhiteMat);
    tray.position.y = 0.006;
    for (const sx of [-0.17, 0.17]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.25), chromeMat);
      r.position.set(sx, 0.092, 0);
      dg.add(r);
    }
    for (const sz of [-0.12, 0.12]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.01, 0.01), chromeMat);
      r.position.set(0, 0.092, sz);
      dg.add(r);
    }
    for (const [px, pz] of [
      [-0.17, -0.12],
      [0.17, -0.12],
      [-0.17, 0.12],
      [0.17, 0.12],
    ]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.09, 8), chromeMat);
      post.position.set(px, 0.048, pz);
      dg.add(post);
    }
    for (let i = 0; i < 4; i++) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.082, 0.014, 14),
        i % 2 === 0 ? pureWhiteMat : creamLeatherMat
      );
      plate.rotation.z = Math.PI / 2 - 0.15;
      plate.position.set(-0.11 + i * 0.048, 0.11, -0.01);
      dg.add(plate);
    }
    for (const [gx, gz] of [
      [0.11, -0.05],
      [0.11, 0.05],
    ]) {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.075, 10), glassPaneMat);
      glass.position.set(gx, 0.055, gz);
      dg.add(glass);
    }
    dg.add(tray);
    return dg;
  };

  // Ruang Bos Style Executive Swivel Chair
  const buildHomeExecSwivelChair = (): THREE.Group => {
    const cg = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.12, 10), chromeMat);
    hub.position.y = 0.09;
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 0.26), chromeMat);
      leg.position.set(Math.sin(ang) * 0.13, 0.055, Math.cos(ang) * 0.13);
      leg.rotation.y = ang;
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.018, 10), darkHardwareMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(Math.sin(ang) * 0.24, 0.02, Math.cos(ang) * 0.24);
      cg.add(leg, wheel);
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.26, 10), chromeMat);
    post.position.y = 0.27;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.48), creamLeatherMat);
    seat.position.y = 0.44;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.085), creamLeatherMat);
    back.position.set(0, 0.78, -0.2);
    back.rotation.x = -0.07;
    back.castShadow = true;
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.05), dustyRoseMat);
    bolster.position.set(0, 0.56, -0.14);
    for (const sx of [-0.24, 0.24]) {
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.18, 0.028), chromeMat);
      armPost.position.set(sx, 0.52, -0.02);
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.28), creamLeatherMat);
      armPad.position.set(sx, 0.62, 0);
      cg.add(armPost, armPad);
    }
    cg.add(hub, post, seat, back, bolster);
    return cg;
  };

  // --- 1. Connecting Paver Path & Clean Architectural Porch Terrace ---
  const connectPath = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.035, 11.2), paverMat);
  connectPath.position.set(cx - halfW - 0.35, -0.015, cz - 0.1);
  connectPath.receiveShadow = true;
  const porchApron = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.05, 1.85), paverMat);
  porchApron.position.set(cx, -0.008, frontZ - 0.92);
  porchApron.receiveShadow = true;
  g.add(connectPath, porchApron);

  // Subtle warm interior fill lights covering Living/Kitchen, Master Bedroom & En-Suite Bathroom
  const houseWarmLightN = new THREE.PointLight(0xfff4e6, 1.3, 10.5, 1.5);
  houseWarmLightN.position.set(cx, 2.72, frontZ + 2.2);
  const houseWarmLightS = new THREE.PointLight(0xfff4e6, 1.35, 10.5, 1.5);
  houseWarmLightS.position.set(cx - 0.55, 2.72, frontZ + 6.9);
  const houseWarmLightBath = new THREE.PointLight(0xf8fbff, 1.15, 6.2, 1.5);
  houseWarmLightBath.position.set(cx + 2.3, 2.72, frontZ + 8.25);
  g.add(houseWarmLightN, houseWarmLightS, houseWarmLightBath);

  // --- 2. Ground Floor (Warm Champagne Oak + Porcelain Kitchen & Bathroom Zones + Plinth) ---
  const oakFloorMat = new THREE.MeshStandardMaterial({
    map: createHomeOakFloorTexture(),
    roughness: 0.42,
    metalness: 0.03,
  });
  const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.08, halfD * 2), oakFloorMat);
  houseFloor.position.set(cx, 0.0, cz);
  houseFloor.receiveShadow = true;
  const plinthN = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.08, 0.14, 0.18), taupePlinthMat);
  plinthN.position.set(cx, 0.07, frontZ);
  const plinthW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, halfD * 2 + 0.06), taupePlinthMat);
  plinthW.position.set(cx - halfW, 0.07, cz);
  const plinthE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, halfD * 2 + 0.06), taupePlinthMat);
  plinthE.position.set(cx + halfW, 0.07, cz);
  const southCutRim = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.16, 0.1, 0.12), taupePlinthMat);
  southCutRim.position.set(cx, 0.04, backZ);
  g.add(houseFloor, plinthN, plinthW, plinthE, southCutRim);

  // Clean Off-White Porcelain Tile Floor for North-East Kitchen Zone
  const kitchenTileMat = new THREE.MeshStandardMaterial({
    map: createCartoonTileTexture('#f8fafc', '#f1ede8', 6, 8, maxAnisotropy),
    roughness: 0.28,
    metalness: 0.04,
  });
  const kitchenFloorPad = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.022, 4.1), kitchenTileMat);
  kitchenFloorPad.position.set(cx + 2.38, 0.051, frontZ + 2.1);
  kitchenFloorPad.receiveShadow = true;
  g.add(kitchenFloorPad);

  // --- 3. Outer Walls (Cream-Ivory Stucco + Exterior Lower Wood Wainscot + White Windows) ---
  const addSideWall = (wx: number, isWest: boolean) => {
    const extWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, halfD * 2), ivoryWallMat);
    extWall.position.set(wx, wallH * 0.5, cz);
    extWall.castShadow = true;
    extWall.receiveShadow = true;
    const extWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, halfD * 2 + 0.02), woodWallMat);
    extWainscot.position.set(wx + (isWest ? -wallThick * 0.5 - 0.015 : wallThick * 0.5 + 0.015), 0.54, cz);
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.025, 0.11, halfD * 2 - 0.02), taupePlinthMat);
    baseboard.position.set(wx, 0.095, cz);
    const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.03, 0.05, halfD * 2), champagneBrassMat);
    crownTrim.position.set(wx, wallH - 0.025, cz);
    const cutCap = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.02, wallH, 0.08), taupePlinthMat);
    cutCap.position.set(wx, wallH * 0.5, backZ);
    g.add(extWall, extWainscot, baseboard, crownTrim, cutCap);

    for (const wz of [frontZ + 1.85, cz + 0.35, backZ - 1.55]) {
      const isBathWin = !isWest && wz > backZ - 2.0;
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.32, 1.12), pureWhiteMat);
      wFrame.position.set(wx, 1.72, wz);
      const wGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 1.12, 0.92),
        isBathWin ? frostedBathGlassMat : glassPaneMat
      );
      wGlass.position.set(wx, 1.72, wz);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 1.22), honeyOakMat);
      sill.position.set(wx + (isWest ? -0.03 : 0.03), 1.04, wz);
      g.add(wFrame, wGlass, sill);
    }
  };
  addSideWall(cx - halfW, true);
  addSideWall(cx + halfW, false);

  const addNorthSeg = (px: number, py: number, pw: number, ph: number) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, wallThick), ivoryWallMat);
    seg.position.set(px, py, frontZ);
    seg.castShadow = true;
    seg.receiveShadow = true;
    g.add(seg);
  };
  addNorthSeg(cx - 2.3, wallH * 0.5, 2.8, wallH);
  addNorthSeg(cx + 2.3, wallH * 0.5, 2.8, wallH);
  addNorthSeg(cx, wallH - 0.36, 1.84, 0.72);
  for (const bx of [cx - 2.3, cx + 2.3]) {
    const nBase = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.11, wallThick + 0.025), taupePlinthMat);
    nBase.position.set(bx, 0.095, frontZ);
    const nWainscot = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 0.03), woodWallMat);
    nWainscot.position.set(bx, 0.54, frontZ - wallThick * 0.5 - 0.015);
    g.add(nBase, nWainscot);
  }

  // Front Windows with White Mullions & Wood Flower Planters
  for (const fx of [cx - 2.3, cx + 2.3]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.28, 0.2), pureWhiteMat);
    frame.position.set(fx, 1.7, frontZ);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.14, 0.22), pureWhiteMat);
    mullionV.position.set(fx, 1.7, frontZ);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.22), pureWhiteMat);
    mullionH.position.set(fx, 1.7, frontZ);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.1, 0.18), glassPaneMat);
    glass.position.set(fx, 1.7, frontZ);
    const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.18, 0.24), woodCabinetMat);
    flowerBox.position.set(fx, 0.96, frontZ - 0.13);
    g.add(frame, mullionV, mullionH, glass, flowerBox);
    for (let fl = -1; fl <= 1; fl++) {
      const bloom = buildPeonyBloom(fl === 0 ? 0xfff8f5 : 0xf2ccd2, 1.15);
      bloom.position.set(fx + fl * 0.32, 1.07, frontZ - 0.13);
      g.add(bloom);
    }
  }

  // Enclosed South Rear Wall (placed in houseSouthWallGroup so exterior view is sealed while interior cutaway stays clear)
  const addSouthSeg = (px: number, py: number, pw: number, ph: number) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, wallThick), ivoryWallMat);
    seg.position.set(px, py, backZ);
    seg.castShadow = true;
    seg.receiveShadow = true;
    houseSouthWallGroup.add(seg);
  };
  // Windows centered at wx1 = cx - 0.25 (prayer/bedroom) and wx2 = cx + 2.35 (bathroom rear)
  addSouthSeg(cx - 2.325, wallH * 0.5, 2.75, wallH); // x: -3.7 .. -0.95
  addSouthSeg(cx + 1.05, wallH * 0.5, 1.2, wallH);   // x: +0.45 .. +1.65
  addSouthSeg(cx + 3.375, wallH * 0.5, 0.65, wallH); // x: +3.05 .. +3.7
  // Under-window & over-window infill at wx1 (cx - 0.25, w = 1.4) & wx2 (cx + 2.35, w = 1.4)
  addSouthSeg(cx - 0.25, 0.52, 1.44, 1.04);
  addSouthSeg(cx - 0.25, wallH - 0.36, 1.44, 0.72);
  addSouthSeg(cx + 2.35, 0.52, 1.44, 1.04);
  addSouthSeg(cx + 2.35, wallH - 0.36, 1.44, 0.72);

  for (const [bx, bw] of [
    [cx - 2.325, 2.75],
    [cx - 0.25, 1.44],
    [cx + 1.05, 1.2],
    [cx + 2.35, 1.44],
    [cx + 3.375, 0.65],
  ]) {
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.11, wallThick + 0.025), taupePlinthMat);
    sBase.position.set(bx, 0.095, backZ);
    const sWainscot = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.8, 0.03), woodWallMat);
    sWainscot.position.set(bx, 0.54, backZ + wallThick * 0.5 + 0.015);
    const sCrown = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.05, wallThick + 0.03), champagneBrassMat);
    sCrown.position.set(bx, wallH - 0.025, backZ);
    houseSouthWallGroup.add(sBase, sWainscot, sCrown);
  }
  for (const sx of [cx - 0.25, cx + 2.35]) {
    const isBathRearWin = sx > cx + 1.0;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.28, 0.2), pureWhiteMat);
    frame.position.set(sx, 1.7, backZ);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.14, 0.22), pureWhiteMat);
    mullionV.position.set(sx, 1.7, backZ);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.045, 0.22), pureWhiteMat);
    mullionH.position.set(sx, 1.7, backZ);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.1, 0.18),
      isBathRearWin ? frostedBathGlassMat : glassPaneMat
    );
    glass.position.set(sx, 1.7, backZ);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.26), honeyOakMat);
    sill.position.set(sx, 1.04, backZ + 0.03);
    houseSouthWallGroup.add(frame, mullionV, mullionH, glass, sill);
  }
  // Warm interior sand-taupe wainscot + brass chair rail + decorative moldings on Bedroom South wall
  const bedWainscotMat = new THREE.MeshStandardMaterial({ color: 0xe3d5c5, roughness: 0.64, metalness: 0.02 });
  const bedUpperAccentMat = new THREE.MeshStandardMaterial({ color: 0xefe5d9, roughness: 0.82 });
  const southInZ = backZ - wallThick * 0.5 - 0.013;
  // Soft warm plaster tint above wainscot along Bedroom South wall (West of window & East of window to bathX)
  const bedSouthUpperW = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.84, 0.014), bedUpperAccentMat);
  bedSouthUpperW.position.set(cx - 2.28, 1.96, southInZ + 0.004);
  const bedSouthUpperE = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.84, 0.014), bedUpperAccentMat);
  bedSouthUpperE.position.set(cx + 0.64, 1.96, southInZ + 0.004);
  const bedSouthUpperTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.014), bedUpperAccentMat);
  bedSouthUpperTop.position.set(cx - 0.25, 2.61, southInZ + 0.004);
  // Continuous lower wainscot panel across Bedroom South wall (x: cx-3.62 .. cx+0.84, stays cleanly below window sill y=1.04)
  const bedSouthPanel = new THREE.Mesh(new THREE.BoxGeometry(4.46, 0.94, 0.024), bedWainscotMat);
  bedSouthPanel.position.set(cx - 1.39, 0.54, southInZ);
  const bedSouthRail = new THREE.Mesh(new THREE.BoxGeometry(4.46, 0.028, 0.032), champagneBrassMat);
  bedSouthRail.position.set(cx - 1.39, 1.02, southInZ - 0.002);
  // Subtle decorative wall-molding vertical slats behind headboard area
  for (let si = 0; si < 5; si++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.038, 1.72, 0.018), honeyOakMat);
    slat.position.set(cx - 3.35 + si * 0.14, 1.9, southInZ - 0.004);
    houseSouthWallGroup.add(slat);
  }
  // Walnut interior crown strip along Bedroom South wall meeting tray plafon
  const bedSouthCrown = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.055, 0.04), walnutMat);
  bedSouthCrown.position.set(cx - 1.39, 2.86, southInZ - 0.006);
  houseSouthWallGroup.add(
    bedSouthUpperW,
    bedSouthUpperE,
    bedSouthUpperTop,
    bedSouthPanel,
    bedSouthRail,
    bedSouthCrown
  );
  g.add(houseSouthWallGroup);

  // Interactive Double Wood & Frosted-Glass Front Door + Brass Handles + Door Mat
  for (const dx of [-0.9, 0.9]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.38, 0.22), walnutMat);
    jamb.position.set(cx + dx, 1.19, frontZ);
    g.add(jamb);
  }
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.22), walnutMat);
  frontHeader.position.set(cx, 2.36, frontZ);
  g.add(frontHeader);

  const registerHomeDoorMesh = (obj: THREE.Object3D, doorId: 'home_front' | 'home_bedroom' | 'home_bathroom') => {
    if (!homeDoorInteractables) return;
    obj.traverse((child) => {
      child.userData.homeDoorId = doorId;
    });
    homeDoorInteractables.push(obj);
  };

  const frontLeftPivot = new THREE.Group();
  frontLeftPivot.position.set(cx - 0.82, 0.04, frontZ);
  const frontRightPivot = new THREE.Group();
  frontRightPivot.position.set(cx + 0.82, 0.04, frontZ);
  const fLeafW = 0.81;
  const fLeafH = 2.26;
  const fLeafD = 0.052;
  for (const [piv, dir] of [
    [frontLeftPivot, 1],
    [frontRightPivot, -1],
  ] as const) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(fLeafW, fLeafH, fLeafD), woodCabinetMat);
    slab.position.set(dir * fLeafW * 0.5, fLeafH * 0.5, 0);
    slab.castShadow = true;
    const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(fLeafW * 0.7, 0.72, 0.062), woodDoorPanelMat);
    lowerPanel.position.set(dir * fLeafW * 0.5, 0.52, 0);
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(fLeafW * 0.6, 0.92, 0.064), glassPaneMat);
    upperGlass.position.set(dir * fLeafW * 0.5, 1.56, 0);
    const handleOut = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.04), champagneBrassMat);
    handleOut.position.set(dir * (fLeafW - 0.08), 1.06, -0.042);
    const handleIn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.04), champagneBrassMat);
    handleIn.position.set(dir * (fLeafW - 0.08), 1.06, 0.042);
    piv.add(slab, lowerPanel, upperGlass, handleOut, handleIn);
    registerHomeDoorMesh(piv, 'home_front');
    g.add(piv);
  }
  homeDoors.home_front.leftPivot = frontLeftPivot;
  homeDoors.home_front.rightPivot = frontRightPivot;
  frontLeftPivot.rotation.y = homeDoors.home_front.openAngleLeft;
  frontRightPivot.rotation.y = homeDoors.home_front.openAngleRight;

  const frontDoorHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 2.3, 0.45),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  frontDoorHitbox.position.set(cx, 1.18, frontZ);
  registerHomeDoorMesh(frontDoorHitbox, 'home_front');
  g.add(frontDoorHitbox);

  const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.018, 0.52), taupePlinthMat);
  welcomeMat.position.set(cx, 0.049, frontZ + 0.24);
  g.add(welcomeMat);

  // --- 4. Porch Awning + Office-Style Solo Limasan & Joglo Crown Roof + White LED Ceiling ---
  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(7.95, 0.12, 1.5), roofTaupeMat);
  porchAwning.position.set(cx, wallH + 0.02, frontZ - 0.75);
  porchAwning.rotation.x = -0.18;
  porchAwning.castShadow = true;
  const porchFascia = new THREE.Mesh(new THREE.BoxGeometry(7.98, 0.08, 0.1), honeyOakMat);
  porchFascia.position.set(cx, wallH - 0.11, frontZ - 1.46);
  g.add(porchAwning, porchFascia);

  for (const px of [cx - 3.55, cx + 3.55]) {
    const porchCol = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, wallH, 12), honeyOakMat);
    porchCol.position.set(px, wallH * 0.5, frontZ - 1.28);
    porchCol.castShadow = true;
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), walnutMat);
    colBase.position.set(px, 0.18, frontZ - 1.28);
    g.add(porchCol, colBase);
  }

  // Office-Style Roof Assembly (Solo Limasan + Joglo Crown + Sculpted Interior Tray Plafon) inside houseRoofGroup
  const houseCeilingMat = new THREE.MeshStandardMaterial({
    color: 0xf7f4ee,
    emissive: 0x4a4134,
    emissiveIntensity: 0.18,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const plafonDropMat = new THREE.MeshStandardMaterial({
    color: 0xe7dcd0,
    emissive: 0x3b3227,
    emissiveIntensity: 0.16,
    roughness: 0.78,
  });
  const plafonCoveLedMat = new THREE.MeshBasicMaterial({ color: 0xfff0c6 });
  const plafonBathPvcMat = new THREE.MeshStandardMaterial({
    color: 0xeef4f8,
    emissive: 0x2c3944,
    emissiveIntensity: 0.2,
    roughness: 0.34,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const plafonBathGrooveMat = new THREE.MeshStandardMaterial({ color: 0xc2d0dc, roughness: 0.55 });
  const plafonLampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff9ec,
    emissive: 0xffe8b5,
    emissiveIntensity: 0.85,
    roughness: 0.32,
  });

  const houseCeilingSlab = new THREE.Mesh(
    new THREE.BoxGeometry(halfW * 2 + 0.08, 0.06, halfD * 2 + 0.08),
    houseCeilingMat
  );
  houseCeilingSlab.position.set(cx, wallH + 0.01, cz);
  houseCeilingSlab.receiveShadow = true;
  houseRoofGroup.add(houseCeilingSlab);

  const plafonMinX = cx - halfW + wallThick * 0.5;
  const plafonMaxX = cx + halfW - wallThick * 0.5;
  const plafonMinZ = frontZ + wallThick * 0.5;
  const plafonMaxZ = backZ - wallThick * 0.5;
  const plafonDivZ = frontZ + 4.2;
  const plafonBathX = cx + 0.9;
  const plafonBathZ = frontZ + 7.0;

  // Helper to build a warm gypsum tray drop ceiling (plafon drop) + cove LED strips + walnut crown + honey-oak beams
  const addTrayPlafon = (
    x1: number,
    x2: number,
    z1: number,
    z2: number,
    dropW: number,
    dropBottomY: number,
    beamAxis: 'x' | 'z',
    beamCount: number
  ) => {
    const rw = x2 - x1;
    const rd = z2 - z1;
    const rcx = (x1 + x2) * 0.5;
    const rcz = (z1 + z2) * 0.5;
    const dropH = Math.max(0.08, wallH - 0.01 - dropBottomY);
    const dropCenterY = dropBottomY + dropH * 0.5;
    const innerW = Math.max(0.3, rw - dropW * 2);
    const innerD = Math.max(0.3, rd - dropW * 2);

    // 4 perimeter gypsum drop soffits
    const sofN = new THREE.Mesh(new THREE.BoxGeometry(rw, dropH, dropW), plafonDropMat);
    sofN.position.set(rcx, dropCenterY, z1 + dropW * 0.5);
    const sofS = new THREE.Mesh(new THREE.BoxGeometry(rw, dropH, dropW), plafonDropMat);
    sofS.position.set(rcx, dropCenterY, z2 - dropW * 0.5);
    const sofW = new THREE.Mesh(new THREE.BoxGeometry(dropW, dropH, innerD), plafonDropMat);
    sofW.position.set(x1 + dropW * 0.5, dropCenterY, rcz);
    const sofE = new THREE.Mesh(new THREE.BoxGeometry(dropW, dropH, innerD), plafonDropMat);
    sofE.position.set(x2 - dropW * 0.5, dropCenterY, rcz);
    houseRoofGroup.add(sofN, sofS, sofW, sofE);

    // Crisp dark-walnut inner step lip + perimeter wall-to-ceiling crown trim
    const lipH = 0.022;
    const lipY = dropBottomY + lipH * 0.5 - 0.002;
    const lipN = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.04, lipH, 0.024), champagneBrassMat);
    lipN.position.set(rcx, lipY, z1 + dropW);
    const lipS = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.04, lipH, 0.024), champagneBrassMat);
    lipS.position.set(rcx, lipY, z2 - dropW);
    const lipW = new THREE.Mesh(new THREE.BoxGeometry(0.024, lipH, innerD), champagneBrassMat);
    lipW.position.set(x1 + dropW, lipY, rcz);
    const lipE = new THREE.Mesh(new THREE.BoxGeometry(0.024, lipH, innerD), champagneBrassMat);
    lipE.position.set(x2 - dropW, lipY, rcz);
    houseRoofGroup.add(lipN, lipS, lipW, lipE);

    const crH = 0.048;
    const crY = dropBottomY - crH * 0.35;
    const crN = new THREE.Mesh(new THREE.BoxGeometry(rw, crH, 0.036), walnutMat);
    crN.position.set(rcx, crY, z1 + 0.018);
    const crS = new THREE.Mesh(new THREE.BoxGeometry(rw, crH, 0.036), walnutMat);
    crS.position.set(rcx, crY, z2 - 0.018);
    const crW = new THREE.Mesh(new THREE.BoxGeometry(0.036, crH, rd), walnutMat);
    crW.position.set(x1 + 0.018, crY, rcz);
    const crE = new THREE.Mesh(new THREE.BoxGeometry(0.036, crH, rd), walnutMat);
    crE.position.set(x2 - 0.018, crY, rcz);
    houseRoofGroup.add(crN, crS, crW, crE);

    // Indirect warm LED cove glow strips tucked inside the tray recess
    const coveY = wallH - 0.055;
    const coveN = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.026, 0.02), plafonCoveLedMat);
    coveN.position.set(rcx, coveY, z1 + dropW + 0.01);
    const coveS = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.026, 0.02), plafonCoveLedMat);
    coveS.position.set(rcx, coveY, z2 - dropW - 0.01);
    const coveW = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.026, innerD), plafonCoveLedMat);
    coveW.position.set(x1 + dropW + 0.01, coveY, rcz);
    const coveE = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.026, innerD), plafonCoveLedMat);
    coveE.position.set(x2 - dropW - 0.01, coveY, rcz);
    houseRoofGroup.add(coveN, coveS, coveW, coveE);

    // Decorative honey-oak timber ceiling beams (balok kayu plafon) spanning across the upper tray
    const beamH = 0.078;
    const beamThick = 0.072;
    const beamY = wallH - 0.025 - beamH * 0.5;
    for (let bi = 1; bi <= beamCount; bi++) {
      const t = bi / (beamCount + 1);
      if (beamAxis === 'x') {
        const bz = z1 + dropW + innerD * t;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.04, beamH, beamThick), honeyOakMat);
        beam.position.set(rcx, beamY, bz);
        houseRoofGroup.add(beam);
      } else {
        const bx = x1 + dropW + innerW * t;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(beamThick, beamH, innerD + 0.04), honeyOakMat);
        beam.position.set(bx, beamY, rcz);
        houseRoofGroup.add(beam);
      }
    }

    // 4 recessed warm corner downlights mounted flush into the gypsum drop border
    const dlOffsets: [number, number][] = [
      [x1 + dropW * 0.5, z1 + dropW * 0.5],
      [x2 - dropW * 0.5, z1 + dropW * 0.5],
      [x1 + dropW * 0.5, z2 - dropW * 0.5],
      [x2 - dropW * 0.5, z2 - dropW * 0.5],
    ];
    for (const [dx, dz] of dlOffsets) {
      const dlRim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 12), champagneBrassMat);
      dlRim.position.set(dx, dropBottomY - 0.004, dz);
      const dlGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.014, 12), plafonCoveLedMat);
      dlGlow.position.set(dx, dropBottomY - 0.006, dz);
      houseRoofGroup.add(dlRim, dlGlow);
    }
  };

  // Helper for cozy flush-mount brass & cream drum ceiling lamp
  const addFlushDrumLamp = (lx: number, lz: number, radius: number, mountY: number) => {
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 14), champagneBrassMat);
    canopy.position.set(lx, mountY - 0.015, lz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 10), champagneBrassMat);
    stem.position.set(lx, mountY - 0.07, lz);
    const shadeRing = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.03, 0.1, 22), champagneBrassMat);
    shadeRing.position.set(lx, mountY - 0.145, lz);
    const diffuser = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.93, radius * 0.95, 0.106, 22), plafonLampShadeMat);
    diffuser.position.set(lx, mountY - 0.148, lz);
    houseRoofGroup.add(canopy, stem, shadeRing, diffuser);
  };

  // 1) Ruang Tamu (North-West) Tray Plafon + Timber Beams + Flush Brass Drum Lamp
  addTrayPlafon(plafonMinX, cx + 0.55, plafonMinZ, plafonDivZ - 0.06, 0.36, 2.86, 'z', 4);
  addFlushDrumLamp(cx - 1.55, frontZ + 2.02, 0.34, wallH - 0.02);

  // 2) Dapur & Makan (North-East) Tray Plafon + Linear LED Fixture
  addTrayPlafon(cx + 0.55, plafonMaxX, plafonMinZ, plafonDivZ - 0.06, 0.32, 2.86, 'x', 3);
  const kitchenLedTrim = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.036, 0.34), walnutMat);
  kitchenLedTrim.position.set(cx + 2.08, wallH - 0.04, frontZ + 2.05);
  const kitchenLedPanel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.04, 0.24), plafonCoveLedMat);
  kitchenLedPanel.position.set(cx + 2.08, wallH - 0.044, frontZ + 2.05);
  houseRoofGroup.add(kitchenLedTrim, kitchenLedPanel);

  // 3) Kamar Tidur Utama (South-West) Tray Plafon + 4 Honey-Oak Beams + Warm Bedroom Drum Lamp
  addTrayPlafon(plafonMinX, plafonBathX - 0.06, plafonDivZ + 0.06, plafonMaxZ, 0.36, 2.85, 'x', 4);
  addFlushDrumLamp(cx - 1.42, frontZ + 6.85, 0.36, wallH - 0.02);

  // 4) Sudut Meja Kerja Kamar (Center-East Wing) Tray Plafon + Warm LED Panel
  addTrayPlafon(plafonBathX - 0.06, plafonMaxX, plafonDivZ + 0.06, plafonBathZ - 0.06, 0.28, 2.86, 'x', 2);
  const deskLedTrim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.42), champagneBrassMat);
  deskLedTrim.position.set(cx + 2.24, wallH - 0.038, plafonDivZ + 1.38);
  const deskLedPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.036, 0.32), plafonCoveLedMat);
  deskLedPanel.position.set(cx + 2.24, wallH - 0.042, plafonDivZ + 1.38);
  houseRoofGroup.add(deskLedTrim, deskLedPanel);

  // 5) Kamar Mandi Pribadi (South-East) Lowered PVC Slatted Drop Plafon + LED Square Panel + Exhaust Fan
  const bathCeilW = plafonMaxX - (plafonBathX + 0.06);
  const bathCeilD = plafonMaxZ - (plafonBathZ + 0.06);
  const bathCeilCX = (plafonBathX + 0.06 + plafonMaxX) * 0.5;
  const bathCeilCZ = (plafonBathZ + 0.06 + plafonMaxZ) * 0.5;
  const bathCeilY = 2.78;
  const bathPvcSlab = new THREE.Mesh(
    new THREE.BoxGeometry(bathCeilW + 0.02, 0.04, bathCeilD + 0.02),
    plafonBathPvcMat
  );
  bathPvcSlab.position.set(bathCeilCX, bathCeilY, bathCeilCZ);
  houseRoofGroup.add(bathPvcSlab);
  // Crisp PVC slat seam grooves so bathroom ceiling reads unmistakably overhead
  const slatStep = 0.26;
  for (let sz = plafonBathZ + 0.24; sz < plafonMaxZ - 0.12; sz += slatStep) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(bathCeilW, 0.008, 0.016), plafonBathGrooveMat);
    groove.position.set(bathCeilCX, bathCeilY - 0.021, sz);
    houseRoofGroup.add(groove);
  }
  // Bathroom perimeter ceiling cornice molding
  const bCrH = 0.042;
  const bCrY = bathCeilY - 0.028;
  const bCrN = new THREE.Mesh(new THREE.BoxGeometry(bathCeilW, bCrH, 0.032), slateFrameMat);
  bCrN.position.set(bathCeilCX, bCrY, plafonBathZ + 0.076);
  const bCrS = new THREE.Mesh(new THREE.BoxGeometry(bathCeilW, bCrH, 0.032), slateFrameMat);
  bCrS.position.set(bathCeilCX, bCrY, plafonMaxZ - 0.016);
  const bCrW = new THREE.Mesh(new THREE.BoxGeometry(0.032, bCrH, bathCeilD), slateFrameMat);
  bCrW.position.set(plafonBathX + 0.076, bCrY, bathCeilCZ);
  const bCrE = new THREE.Mesh(new THREE.BoxGeometry(0.032, bCrH, bathCeilD), slateFrameMat);
  bCrE.position.set(plafonMaxX - 0.016, bCrY, bathCeilCZ);
  houseRoofGroup.add(bCrN, bCrS, bCrW, bCrE);
  // Bright recessed square LED bathroom panel + chrome bezel
  const bathLedRim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.62), chromeMat);
  bathLedRim.position.set(bathCeilCX, bathCeilY - 0.022, bathCeilCZ);
  const bathLedFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.54),
    new THREE.MeshBasicMaterial({ color: 0xf7fbff, side: THREE.DoubleSide })
  );
  bathLedFace.rotation.x = Math.PI / 2;
  bathLedFace.position.set(bathCeilCX, bathCeilY - 0.034, bathCeilCZ);
  // Ceiling exhaust fan louver grille near shower corner
  const exhaustBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.024, 0.3), pureWhiteMat);
  exhaustBody.position.set(plafonMaxX - 0.42, bathCeilY - 0.022, plafonMaxZ - 0.42);
  houseRoofGroup.add(bathLedRim, bathLedFace, exhaustBody);
  for (let li = -2; li <= 2; li++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.018), slateFrameMat);
    louver.position.set(plafonMaxX - 0.42, bathCeilY - 0.035, plafonMaxZ - 0.42 + li * 0.048);
    houseRoofGroup.add(louver);
  }

  // Overhanging Teak Eaves Cornice + Office-Style Limasan Slopes & Solo Joglo Tiered Crown
  const houseEavesTrim = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.95, 0.18, halfD * 2 + 0.95), teakMat);
  houseEavesTrim.position.set(cx, wallH + 0.09, cz);
  houseEavesTrim.castShadow = true;
  houseRoofGroup.add(houseEavesTrim);

  const hSlopeHalfW = halfW + 0.48;
  const hSlopeRise = 1.28;
  const hSlopeLen = Math.hypot(hSlopeHalfW, hSlopeRise);
  const hSlopeAngle = Math.atan2(hSlopeRise, hSlopeHalfW);
  for (const dirX of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(hSlopeLen, 0.14, halfD * 2 + 1.0), gentengMat);
    slope.position.set(cx + dirX * hSlopeHalfW * 0.5, wallH + hSlopeRise * 0.5 + 0.14, cz);
    slope.rotation.z = -dirX * hSlopeAngle;
    slope.castShadow = true;
    slope.receiveShadow = true;
    houseRoofGroup.add(slope);
  }

  const hGableShape = new THREE.Shape();
  hGableShape.moveTo(-halfW, 0);
  hGableShape.lineTo(halfW, 0);
  hGableShape.lineTo(0, hSlopeRise);
  hGableShape.closePath();
  const hGableGeo = new THREE.ExtrudeGeometry(hGableShape, { depth: 0.18, bevelEnabled: false });
  for (const gz of [frontZ - 0.09, backZ - 0.09]) {
    const gable = new THREE.Mesh(hGableGeo, ivoryWallMat);
    gable.position.set(cx, wallH + 0.08, gz);
    gable.castShadow = true;
    houseRoofGroup.add(gable);
  }

  const hRidgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, halfD * 2 + 1.15), teakMat);
  hRidgeCap.position.set(cx, wallH + hSlopeRise + 0.16, cz);
  const hJogloBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 4.6), teakMat);
  hJogloBase.position.set(cx, wallH + 1.1, cz);
  const hJogloLower = new THREE.Mesh(new THREE.ConeGeometry(3.2, 0.92, 4), gentengMat);
  hJogloLower.rotation.y = Math.PI / 4;
  hJogloLower.scale.set(1.02, 1, 1.14);
  hJogloLower.position.set(cx, wallH + 1.66, cz);
  hJogloLower.castShadow = true;
  const hJogloUpper = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.96, 4), gentengMat);
  hJogloUpper.rotation.y = Math.PI / 4;
  hJogloUpper.position.set(cx, wallH + 2.36, cz);
  hJogloUpper.castShadow = true;
  const hMustakaFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.44, 8), champagneBrassMat);
  hMustakaFinial.position.set(cx, wallH + 2.98, cz);
  houseRoofGroup.add(hRidgeCap, hJogloBase, hJogloLower, hJogloUpper, hMustakaFinial);
  g.add(houseRoofGroup);

  const signTex = createSignboardTexture('RUMAH MBAK IT', '#fdf8f4', '#5c3018', '#c6a87c', maxAnisotropy);
  const houseSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.42, 0.09),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.32 })
  );
  houseSign.position.set(cx, wallH + 0.32, frontZ - 1.32);
  houseSign.rotation.y = Math.PI;
  houseSign.castShadow = true;
  g.add(houseSign);

  // Exterior Porch Bistro Lounge + Refined Cream/Champagne Scooter
  for (const chX of [cx - 2.65, cx - 1.8]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.08, 14), creamLeatherMat);
    seat.position.set(chX, 0.44, frontZ - 0.78);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.06), honeyOakMat);
    back.position.set(chX, 0.66, frontZ - 0.56);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.14, 0.4, 10), champagneBrassMat);
    leg.position.set(chX, 0.22, frontZ - 0.78);
    g.add(seat, back, leg);
  }
  const porchTable = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.045, 16), marbleMat);
  porchTable.position.set(cx - 2.22, 0.48, frontZ - 0.92);
  const porchLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.12, 0.46, 10), champagneBrassMat);
  porchLeg.position.set(cx - 2.22, 0.24, frontZ - 0.92);
  g.add(porchTable, porchLeg);

  // --- 5. FULL-HEIGHT INTERIOR WALLS (Living/Kitchen <-> Master Bedroom Suite & En-Suite Bathroom) ---
  const partH = wallH;
  const divZ = frontZ + 4.2; // 29.8
  const bathX = cx + 0.9;    // 21.5
  const bathZ = frontZ + 7.0; // 32.6

  const addPartitionWall = (px: number, pz: number, pw: number, pd: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(pw, partH, pd), ivoryWallMat);
    wall.position.set(px, partH * 0.5, pz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.02, 0.1, pd + 0.02), taupePlinthMat);
    baseboard.position.set(px, 0.09, pz);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.025, 0.045, pd + 0.025), champagneBrassMat);
    topCap.position.set(px, partH - 0.022, pz);
    g.add(wall, baseboard, topCap);
  };

  const addInteriorDoor = (
    doorId: 'home_bedroom' | 'home_bathroom',
    openMinX: number,
    openMaxX: number,
    doorZ: number,
    hingeSide: 'west' | 'east',
    style: 'bedroom' | 'bathroom'
  ) => {
    const openW = openMaxX - openMinX;
    const openMidX = (openMinX + openMaxX) * 0.5;
    const jambW = 0.055;
    const jambH = 2.1;
    const jambD = 0.16;

    // Walnut door jambs + top header trim + floor threshold
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(jambW, jambH, jambD), walnutMat);
    jambL.position.set(openMinX + jambW * 0.5, 0.04 + jambH * 0.5, doorZ);
    jambL.castShadow = true;
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(jambW, jambH, jambD), walnutMat);
    jambR.position.set(openMaxX - jambW * 0.5, 0.04 + jambH * 0.5, doorZ);
    jambR.castShadow = true;
    const jambTop = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.02, 0.055, jambD + 0.01), walnutMat);
    jambTop.position.set(openMidX, 0.04 + jambH - 0.01, doorZ);
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(openW - 0.02, 0.014, 0.14), taupePlinthMat);
    threshold.position.set(openMidX, 0.047, doorZ);
    g.add(jambL, jambR, jambTop, threshold);

    // Interactive hinged door leaf (starts swung open inward +Z, closes cleanly on toggle)
    const leafW = openW - jambW * 2 - 0.02;
    const leafH = 2.02;
    const leafD = 0.046;
    const pivot = new THREE.Group();
    const hingeX = hingeSide === 'west' ? openMinX + jambW + 0.01 : openMaxX - jambW - 0.01;
    const openAngle = hingeSide === 'west' ? -(Math.PI / 2 - 0.08) : Math.PI / 2 + 0.16;
    pivot.position.set(hingeX, 0.04, doorZ + 0.03);
    pivot.rotation.y = openAngle;

    const dir = hingeSide === 'west' ? 1 : -1;
    const slabMat = style === 'bedroom' ? woodCabinetMat : pureWhiteMat;
    const panelMat = style === 'bedroom' ? honeyOakMat : creamPanelMat;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, leafD), slabMat);
    slab.position.set(dir * leafW * 0.5, leafH * 0.5, 0);
    slab.castShadow = true;
    pivot.add(slab);

    // Dual-sided shaker panel detail (+ frosted privacy window accent on bathroom door)
    for (const faceZ of [-leafD * 0.5 - 0.004, leafD * 0.5 + 0.004]) {
      const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.72, 0.72, 0.008), panelMat);
      lowerPanel.position.set(dir * leafW * 0.5, 0.52, faceZ);
      pivot.add(lowerPanel);
      if (style === 'bedroom') {
        const upperPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.72, 0.78, 0.008), panelMat);
        upperPanel.position.set(dir * leafW * 0.5, 1.44, faceZ);
        pivot.add(upperPanel);
      } else {
        const frostedSlot = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.64, 0.56, 0.01), glassPaneMat);
        frostedSlot.position.set(dir * leafW * 0.5, 1.46, faceZ);
        const frostedRim = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.7, 0.62, 0.006), creamPanelMat);
        frostedRim.position.set(dir * leafW * 0.5, 1.46, faceZ * 0.85);
        pivot.add(frostedRim, frostedSlot);
      }
    }

    // Brass hinge barrels & dual-sided lever handles
    for (const hy of [0.36, 1.02, 1.68]) {
      const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), champagneBrassMat);
      hingePin.position.set(dir * 0.012, hy, 0);
      pivot.add(hingePin);
    }
    const handleX = dir * (leafW - 0.09);
    for (const sideSign of [-1, 1]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.01), champagneBrassMat);
      plate.position.set(handleX, 0.98, sideSign * (leafD * 0.5 + 0.006));
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.038, 8), champagneBrassMat);
      stem.rotation.x = Math.PI / 2;
      stem.position.set(handleX, 1.0, sideSign * (leafD * 0.5 + 0.025));
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.016, 0.016), champagneBrassMat);
      lever.position.set(handleX - dir * 0.042, 1.0, sideSign * (leafD * 0.5 + 0.042));
      pivot.add(plate, stem, lever);
    }

    registerHomeDoorMesh(pivot, doorId);
    g.add(pivot);

    // Hitbox at doorway threshold so closed or open doors remain easy to click
    const doorHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(openW + 0.12, jambH, 0.36),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    doorHitbox.position.set(openMidX, jambH * 0.5, doorZ);
    registerHomeDoorMesh(doorHitbox, doorId);
    g.add(doorHitbox);

    if (hingeSide === 'west') {
      homeDoors[doorId].leftPivot = pivot;
      homeDoors[doorId].openAngleLeft = openAngle;
    } else {
      homeDoors[doorId].rightPivot = pivot;
      homeDoors[doorId].openAngleRight = openAngle;
    }
  };

  // Sekat 1: Living/Kitchen (North) <-> Master Bedroom Suite (South) at z = divZ (full ceiling height, doorway x: cx-0.66..cx+0.50)
  const doorHeaderBottomY = 2.13;
  const doorHeaderH = partH - doorHeaderBottomY;
  addPartitionWall(cx - 2.17, divZ, 3.02, 0.12);
  addPartitionWall(cx + 2.09, divZ, 3.18, 0.12);
  const archHeaderSuite = new THREE.Mesh(new THREE.BoxGeometry(1.18, doorHeaderH, 0.12), ivoryWallMat);
  archHeaderSuite.position.set(cx - 0.08, doorHeaderBottomY + doorHeaderH * 0.5, divZ);
  archHeaderSuite.castShadow = true;
  archHeaderSuite.receiveShadow = true;
  const archTrimSuite = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 0.13), champagneBrassMat);
  archTrimSuite.position.set(cx - 0.08, doorHeaderBottomY, divZ);
  const archCrownSuite = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.045, 0.145), champagneBrassMat);
  archCrownSuite.position.set(cx - 0.08, partH - 0.022, divZ);
  g.add(archHeaderSuite, archTrimSuite, archCrownSuite);
  addInteriorDoor('home_bedroom', cx - 0.66, cx + 0.5, divZ, 'west', 'bedroom');

  // Sekat 2: En-Suite Bathroom Full Enclosure in South-East corner (doorway x: bathX+0.06..bathX+1.06 at z = bathZ)
  const bathWestLen = backZ - bathZ - wallThick * 0.5;
  addPartitionWall(bathX, bathZ + bathWestLen * 0.5, 0.12, bathWestLen);
  addPartitionWall(cx + 2.81, bathZ, 1.72, 0.12);
  const bathCornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, partH, 0.14), ivoryWallMat);
  bathCornerPost.position.set(bathX, partH * 0.5, bathZ);
  bathCornerPost.castShadow = true;
  bathCornerPost.receiveShadow = true;
  const archHeaderBath = new THREE.Mesh(new THREE.BoxGeometry(1.02, doorHeaderH, 0.12), ivoryWallMat);
  archHeaderBath.position.set(cx + 1.46, doorHeaderBottomY + doorHeaderH * 0.5, bathZ);
  archHeaderBath.castShadow = true;
  archHeaderBath.receiveShadow = true;
  const archTrimBath = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.03, 0.13), champagneBrassMat);
  archTrimBath.position.set(cx + 1.46, doorHeaderBottomY, bathZ);
  const archCrownBath = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.045, 0.145), champagneBrassMat);
  archCrownBath.position.set(cx + 1.46, partH - 0.022, bathZ);
  g.add(bathCornerPost, archHeaderBath, archTrimBath, archCrownBath);
  addInteriorDoor('home_bathroom', bathX + 0.06, bathX + 1.06, bathZ, 'east', 'bathroom');

  // Distinct interior lower wainscot paneling + brass chair rail + upper warm plaster accent on Bedroom & Living partition walls
  const addWallWainscotX = (wx: number, wz: number, len: number, faceDirZ: 1 | -1, withUpperAccent = false) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(len, 0.94, 0.018), bedWainscotMat);
    p.position.set(wx, 0.54, wz + faceDirZ * 0.01);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.026, 0.026), champagneBrassMat);
    rail.position.set(wx, 1.02, wz + faceDirZ * 0.012);
    g.add(p, rail);
    if (withUpperAccent) {
      const upper = new THREE.Mesh(new THREE.BoxGeometry(len, 1.78, 0.01), bedUpperAccentMat);
      upper.position.set(wx, 1.93, wz + faceDirZ * 0.005);
      g.add(upper);
    }
  };
  const addWallWainscotZ = (wx: number, wz: number, len: number, faceDirX: 1 | -1, withUpperAccent = false) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.94, len), bedWainscotMat);
    p.position.set(wx + faceDirX * 0.01, 0.54, wz);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, len), champagneBrassMat);
    rail.position.set(wx + faceDirX * 0.012, 1.02, wz);
    g.add(p, rail);
    if (withUpperAccent) {
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.01, 1.78, len), bedUpperAccentMat);
      upper.position.set(wx + faceDirX * 0.005, 1.93, wz);
      g.add(upper);
    }
  };
  // Bedroom North partition (South face, flanking bedroom door)
  addWallWainscotX(cx - 2.15, divZ + 0.06, 2.94, 1, true);
  addWallWainscotX(cx + 2.07, divZ + 0.06, 3.1, 1, true);
  // Living/Kitchen side of partition (North face)
  addWallWainscotX(cx - 2.15, divZ - 0.06, 2.94, -1, false);
  addWallWainscotX(cx + 2.07, divZ - 0.06, 3.1, -1, false);
  // Bedroom West outer wall interior wainscot (below windows y=1.04)
  addWallWainscotZ(cx - halfW + wallThick * 0.5, (divZ + 0.06 + backZ - wallThick * 0.5) * 0.5, backZ - divZ - 0.14, 1, false);
  // Desk nook East outer wall interior wainscot (below side window)
  addWallWainscotZ(cx + halfW - wallThick * 0.5, (divZ + 0.06 + bathZ - 0.06) * 0.5, bathZ - divZ - 0.12, -1, false);
  // Bathroom outer wall faces visible from Bedroom (West face) & Desk Nook (North face)
  addWallWainscotZ(bathX - 0.06, bathZ + bathWestLen * 0.5, bathWestLen - 0.04, -1, true);
  addWallWainscotX(cx + 2.8, bathZ - 0.06, 1.66, -1, true);
  // Decorative vertical walnut corner pilaster at bathroom outer corner (bathX, bathZ) for crisp room definition
  const bathCornerPilaster = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.86, 0.16), walnutMat);
  bathCornerPilaster.position.set(bathX, 1.43, bathZ);
  g.add(bathCornerPilaster);

  // --- 6. INTERIOR ZONES ---

  // === A. NORTH-WEST: OPEN-PLAN RUANG TAMU ===
  const livingRug = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, 2.0), boucleMat);
  livingRug.position.set(cx - 2.15, 0.05, frontZ + 1.95);
  livingRug.receiveShadow = true;
  const livingRugBorder = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.016, 2.06), taupePlinthMat);
  livingRugBorder.position.set(cx - 2.15, 0.048, frontZ + 1.95);

  const sofa = new THREE.Group();
  sofa.position.set(cx - 2.15, 0.04, frontZ + 3.1);
  const sofaPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.74), honeyOakMat);
  sofaPlinth.position.y = 0.09;
  for (const [lx, lz] of [
    [-0.76, -0.3],
    [0.76, -0.3],
    [-0.76, 0.3],
    [0.76, 0.3],
  ]) {
    const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.06, 8), champagneBrassMat);
    sLeg.position.set(lx, 0.03, lz);
    sofa.add(sLeg);
  }
  for (let ci = 0; ci < 3; ci++) {
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.66), creamLeatherMat);
    seatCush.position.set(-0.52 + ci * 0.52, 0.23, -0.02);
    seatCush.castShadow = true;
    sofa.add(seatCush);
  }
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.48, 0.16), creamLeatherMat);
  sofaBack.position.set(0, 0.48, 0.28);
  sofaBack.castShadow = true;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.72), creamLeatherMat);
  armL.position.set(-0.76, 0.34, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.72), creamLeatherMat);
  armR.position.set(0.76, 0.34, 0);
  const pil1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.1), dustyRoseMat);
  pil1.position.set(-0.52, 0.43, 0.13);
  pil1.rotation.z = 0.12;
  const pil2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.1), taupePlinthMat);
  pil2.position.set(0, 0.43, 0.13);
  const pil3 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.1), dustyRoseMat);
  pil3.position.set(0.52, 0.43, 0.13);
  pil3.rotation.z = -0.12;
  sofa.add(sofaPlinth, sofaBack, armL, armR, pil1, pil2, pil3);

  const accentChair = new THREE.Group();
  accentChair.position.set(cx - 3.1, 0.04, frontZ + 1.95);
  const acBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 0.14, 12), champagneBrassMat);
  acBase.position.y = 0.07;
  const acSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.16, 16), creamLeatherMat);
  acSeat.position.y = 0.22;
  const acBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.34, 16, 1, true, Math.PI * 0.75, Math.PI * 1.5),
    creamLeatherMat
  );
  acBack.position.y = 0.42;
  accentChair.add(acBase, acSeat, acBack);

  const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), marbleMat);
  coffeeTop.position.set(cx - 2.15, 0.38, frontZ + 1.95);
  coffeeTop.castShadow = true;
  const coffeeRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.01, 8, 24), champagneBrassMat);
  coffeeRim.rotation.x = Math.PI / 2;
  coffeeRim.position.set(cx - 2.15, 0.38, frontZ + 1.95);
  const coffeeLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.15, 0.34, 12), champagneBrassMat);
  coffeeLeg.position.set(cx - 2.15, 0.2, frontZ + 1.95);
  const livingTableVase = buildCeramicTableVase(0.88);
  livingTableVase.position.set(cx - 2.23, 0.4, frontZ + 1.93);
  const coffeeBook = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.16), teakMat);
  coffeeBook.position.set(cx - 1.97, 0.416, frontZ + 2.01);
  coffeeBook.rotation.y = 0.24;

  // Media Credenza + Slim 4K Smart TV (Turned Off Black Screen) + Wi-Fi Router + Planter
  const tvCredenza = new THREE.Group();
  tvCredenza.position.set(cx - 2.22, 0.04, frontZ + 0.36);
  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.4), woodCabinetMat);
  tvBody.position.y = 0.25;
  tvBody.castShadow = true;
  const tvTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.036, 0.42), woodDoorPanelMat);
  tvTop.position.y = 0.478;
  for (let di = -1; di <= 1; di++) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.02), honeyOakMat);
    door.position.set(di * 0.5, 0.25, 0.205);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.015), champagneBrassMat);
    handle.position.set(di * 0.5, 0.34, 0.22);
    tvCredenza.add(door, handle);
  }
  for (const lx of [-0.68, 0.68]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.06, 8), champagneBrassMat);
    leg.position.set(lx, 0.03, 0);
    tvCredenza.add(leg);
  }
  tvCredenza.add(tvBody, tvTop);

  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.66, 0.035), darkHardwareMat);
  tvFrame.position.set(cx - 2.28, 0.92, frontZ + 0.32);
  tvFrame.castShadow = true;
  const tvShowTex = createLivingTvShowTexture();
  const tvScreenMat = new THREE.MeshStandardMaterial({
    color: 0x090b0f,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.14,
    metalness: 0.28,
  });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.6), tvScreenMat);
  tvScreen.position.set(cx - 2.28, 0.92, frontZ + 0.34);
  const tvGlowLight = new THREE.PointLight(0xffcb8c, 0, 4.2, 2);
  tvGlowLight.position.set(cx - 2.28, 0.96, frontZ + 0.95);
  g.add(tvGlowLight);
  const homeRouter = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.14), pureWhiteMat);
  homeRouter.position.set(cx - 1.62, 0.56, frontZ + 0.38);
  const routerLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.015), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  routerLed.position.set(cx - 1.62, 0.56, frontZ + 0.455);

  const livingArt = buildFramedArt('botanical', 0.68, 0.54);
  livingArt.rotation.y = Math.PI / 2;
  livingArt.position.set(cx - 3.58, 1.72, frontZ + 2.8);
  const livingPlanter = buildRuangBosPlanter();
  livingPlanter.position.set(cx - 3.3, 0.04, frontZ + 0.56);

  // Living Room AC Split Unit + Air Purifier + Wall Clock + Decorative Floating Shelf
  const buildSplitAcUnit = (): THREE.Group => {
    const ac = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.2), pureWhiteMat);
    housing.castShadow = true;
    const frontAccent = new THREE.Mesh(new THREE.BoxGeometry(0.842, 0.022, 0.02), chromeMat);
    frontAccent.position.set(0, -0.02, 0.1);
    const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.045, 0.04), darkHardwareMat);
    ventSlot.position.set(0, -0.095, 0.085);
    const louverFin = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.012, 0.05), pureWhiteMat);
    louverFin.position.set(0, -0.108, 0.105);
    louverFin.rotation.x = 0.42;
    const tempDisplay = new THREE.Mesh(
      new THREE.PlaneGeometry(0.085, 0.038),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    tempDisplay.position.set(0.28, 0.045, 0.102);
    const powerDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    powerDot.rotation.x = Math.PI / 2;
    powerDot.position.set(0.35, 0.045, 0.101);
    ac.add(housing, frontAccent, ventSlot, louverFin, tempDisplay, powerDot);
    return ac;
  };

  const livingAc = buildSplitAcUnit();
  livingAc.rotation.y = Math.PI / 2;
  livingAc.position.set(cx - halfW + 0.19, 2.36, frontZ + 2.8);

  const airPurifier = new THREE.Group();
  airPurifier.position.set(cx - 1.18, 0.04, frontZ + 0.38);
  const apBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.48, 16), pureWhiteMat);
  apBody.position.y = 0.24;
  apBody.castShadow = true;
  const apGrille = new THREE.Mesh(new THREE.CylinderGeometry(0.143, 0.143, 0.18, 16), slateFrameMat);
  apGrille.position.y = 0.18;
  const apLed = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.007, 8, 20), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  apLed.rotation.x = Math.PI / 2;
  apLed.position.y = 0.485;
  airPurifier.add(apBody, apGrille, apLed);

  const wallClock = new THREE.Group();
  wallClock.position.set(cx - 2.15, 2.02, divZ - 0.09);
  wallClock.rotation.y = Math.PI;
  const wcRim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.032, 24), champagneBrassMat);
  wcRim.rotation.x = Math.PI / 2;
  const wcFace = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.036, 24), pureWhiteMat);
  wcFace.rotation.x = Math.PI / 2;
  const wcHandH = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.075, 0.01), darkHardwareMat);
  wcHandH.position.set(0, 0.03, 0.02);
  const wcHandM = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.105, 0.01), darkHardwareMat);
  wcHandM.rotation.z = -Math.PI / 3;
  wcHandM.position.set(0.045, 0.024, 0.022);
  wallClock.add(wcRim, wcFace, wcHandH, wcHandM);

  const tvWallShelf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.035, 0.18), honeyOakMat);
  tvWallShelf.position.set(cx - 2.28, 1.56, frontZ + 0.18);
  const shelfSucculentPot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.06, 12), dustyRoseMat);
  shelfSucculentPot.position.set(cx - 2.65, 1.61, frontZ + 0.18);
  const shelfSucculent = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), sageLeafMat);
  shelfSucculent.position.set(cx - 2.65, 1.655, frontZ + 0.18);
  const shelfBook1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.12), walnutMat);
  shelfBook1.position.set(cx - 1.98, 1.595, frontZ + 0.18);
  const shelfBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.11), dustyRoseMat);
  shelfBook2.position.set(cx - 1.98, 1.628, frontZ + 0.18);

  g.add(
    livingRug,
    livingRugBorder,
    sofa,
    accentChair,
    coffeeTop,
    coffeeRim,
    coffeeLeg,
    livingTableVase,
    coffeeBook,
    tvCredenza,
    tvFrame,
    tvScreen,
    homeRouter,
    routerLed,
    livingArt,
    livingPlanter,
    livingAc,
    airPurifier,
    wallClock,
    tvWallShelf,
    shelfSucculentPot,
    shelfSucculent,
    shelfBook1,
    shelfBook2
  );

  // === B. NORTH-EAST: OPEN-PLAN DAPUR & MEJA/KURSI MAKAN COKLAT TUA ===
  const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.84, 2.35), woodCabinetMat);
  kitchenCounter.position.set(cx + 3.22, 0.46, frontZ + 2.2);
  kitchenCounter.castShadow = true;
  kitchenCounter.receiveShadow = true;
  const counterPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 2.31), walnutMat);
  counterPlinth.position.set(cx + 3.23, 0.08, frontZ + 2.2);
  const counterMarble = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 2.39), marbleMat);
  counterMarble.position.set(cx + 3.22, 0.908, frontZ + 2.2);
  counterMarble.receiveShadow = true;

  for (let i = 0; i < 3; i++) {
    const bz = frontZ + 1.44 + i * 0.76;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.52, 0.7), woodDoorPanelMat);
    door.position.set(cx + 2.855, 0.36, bz);
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.7), woodDoorPanelMat);
    drawer.position.set(cx + 2.855, 0.73, bz);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.16), champagneBrassMat);
    doorHandle.position.set(cx + 2.835, 0.54, bz);
    const drawerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.18), champagneBrassMat);
    drawerHandle.position.set(cx + 2.835, 0.73, bz);
    g.add(door, drawer, doorHandle, drawerHandle);
  }

  const backsplash = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.92, 2.39),
    new THREE.MeshStandardMaterial({ map: createHomeBacksplashTexture(), roughness: 0.22, metalness: 0.05 })
  );
  backsplash.position.set(cx + 3.58, 1.39, frontZ + 2.2);
  g.add(backsplash);

  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 1.44), pureWhiteMat);
  upperCab.position.set(cx + 3.4, 2.08, frontZ + 1.78);
  upperCab.castShadow = true;
  for (let d = 0; d < 2; d++) {
    const uDoor = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.52, 0.67), creamLeatherMat);
    uDoor.position.set(cx + 3.215, 2.08, frontZ + 1.43 + d * 0.7);
    const uHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.14, 0.014), champagneBrassMat);
    uHandle.position.set(cx + 3.198, 1.96, frontZ + 1.7 + d * 0.16);
    g.add(uDoor, uHandle);
  }
  const cabLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 1.32), warmLedMat);
  cabLed.position.set(cx + 3.34, 1.78, frontZ + 1.78);
  g.add(upperCab, cabLed);

  const hoodCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.72), steelMat);
  hoodCanopy.position.set(cx + 3.32, 1.88, frontZ + 2.94);
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 0.26), steelMat);
  hoodFlue.position.set(cx + 3.44, 2.38, frontZ + 2.94);
  const hoodLight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.4), warmLedMat);
  hoodLight.position.set(cx + 3.28, 1.82, frontZ + 2.94);

  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.022, 0.66), darkHardwareMat);
  cooktop.position.set(cx + 3.2, 0.946, frontZ + 2.94);
  for (const bz of [2.78, 3.1]) {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.006, 6, 18),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(cx + 3.2, 0.958, frontZ + bz);
    g.add(burner);
  }
  const skillet = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.04, 16), darkHardwareMat);
  skillet.position.set(cx + 3.2, 0.98, frontZ + 3.1);
  const skilletHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.02), slateFrameMat);
  skilletHandle.position.set(cx + 3.03, 0.99, frontZ + 3.1);
  const saucepan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.09, 14), chromeMat);
  saucepan.position.set(cx + 3.2, 1.005, frontZ + 2.78);
  const sauceLid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.012, 14), chromeMat);
  sauceLid.position.set(cx + 3.2, 1.055, frontZ + 2.78);
  g.add(hoodCanopy, hoodFlue, hoodLight, cooktop, skillet, skilletHandle, saucepan, sauceLid);

  const kitchenSink = buildHomeGooseneckSink();
  kitchenSink.rotation.y = -Math.PI / 2;
  kitchenSink.position.set(cx + 3.22, 0.935, frontZ + 1.98);

  const dishRack = buildHomeDishRack();
  dishRack.rotation.y = -Math.PI / 2;
  dishRack.position.set(cx + 3.22, 0.935, frontZ + 1.32);

  const microwave = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.44), darkHardwareMat);
  microwave.position.set(cx + 3.32, 1.065, frontZ + 2.42);
  const mwGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  mwGlass.rotation.y = -Math.PI / 2;
  mwGlass.position.set(cx + 3.155, 1.065, frontZ + 2.39);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.18, 12), chromeMat);
  kettle.position.set(cx + 3.16, 1.025, frontZ + 1.62);
  g.add(kitchenSink, dishRack, microwave, mwGlass, kettle);

  const fridge = new THREE.Group();
  fridge.position.set(cx + 3.2, 0.04, frontZ + 0.52);
  const frBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.88, 0.74), chromeMat);
  frBody.position.y = 0.94;
  frBody.castShadow = true;
  const frSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.76), slateFrameMat);
  frSeam.position.set(-0.37, 1.24, 0);
  const frHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.42, 0.022), steelMat);
  frHandleTop.position.set(-0.39, 1.52, 0.22);
  const frHandleBot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.022), steelMat);
  frHandleBot.position.set(-0.39, 0.92, 0.22);
  fridge.add(frBody, frSeam, frHandleTop, frHandleBot);

  // Water Dispenser (Galon Bawah), Rice Cooker, & Stainless Pedal Trash Bin
  const waterDispenser = new THREE.Group();
  waterDispenser.position.set(cx + 2.52, 0.04, frontZ + 0.48);
  const wdBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.04, 0.34), pureWhiteMat);
  wdBody.position.y = 0.52;
  wdBody.castShadow = true;
  const wdTrim = new THREE.Mesh(new THREE.BoxGeometry(0.346, 0.24, 0.02), slateFrameMat);
  wdTrim.position.set(0, 0.78, 0.168);
  const wdLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.01), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  wdLed.position.set(0.08, 0.96, 0.174);
  const wdNozzle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8), chromeMat);
  wdNozzle1.position.set(-0.06, 0.84, 0.185);
  const wdNozzle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8), chromeMat);
  wdNozzle2.position.set(0.06, 0.84, 0.185);
  waterDispenser.add(wdBody, wdTrim, wdLed, wdNozzle1, wdNozzle2);

  const riceCooker = new THREE.Group();
  riceCooker.position.set(cx + 3.22, 0.935, frontZ + 1.08);
  const rcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.17, 16), pureWhiteMat);
  rcBody.position.y = 0.085;
  const rcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.045, 16), chromeMat);
  rcLid.position.y = 0.18;
  const rcDot = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  rcDot.position.set(-0.122, 0.085, 0);
  riceCooker.add(rcBody, rcLid, rcDot);

  const kitchenTrashBin = new THREE.Group();
  kitchenTrashBin.position.set(cx + 2.66, 0.04, frontZ + 3.22);
  const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.38, 16), steelMat);
  binBody.position.y = 0.19;
  binBody.castShadow = true;
  const binLid = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.025, 16), darkHardwareMat);
  binLid.position.y = 0.39;
  kitchenTrashBin.add(binBody, binLid);
  g.add(waterDispenser, riceCooker, kitchenTrashBin);

  // Dark Brown Walnut & Espresso Dining Table + 2 Matching Dark Brown Chairs
  const diningTop = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.046, 20), darkWalnutMat);
  diningTop.position.set(cx + 1.55, 0.76, frontZ + 1.85);
  diningTop.castShadow = true;
  const diningLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.14, 0.72, 12), darkWalnutMat);
  diningLeg.position.set(cx + 1.55, 0.39, frontZ + 1.85);
  const bistroPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.095, 0.018, 14), pureWhiteMat);
  bistroPlate.position.set(cx + 1.45, 0.792, frontZ + 1.85);
  const pastry = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), honeyOakMat);
  pastry.scale.set(1.4, 0.65, 0.85);
  pastry.position.set(cx + 1.45, 0.822, frontZ + 1.85);
  const diningGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.08, 10), glassPaneMat);
  diningGlass.position.set(cx + 1.65, 0.822, frontZ + 1.93);
  const diningMug = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.075, 12), dustyRoseMat);
  diningMug.position.set(cx + 1.67, 0.82, frontZ + 1.73);

  for (const [dx, rotY] of [
    [-0.56, Math.PI / 2],
    [0.56, -Math.PI / 2],
  ] as const) {
    const dChair = new THREE.Group();
    dChair.position.set(cx + 1.55 + dx, 0.04, frontZ + 1.85);
    dChair.rotation.y = rotY;
    const cSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.07, 14), darkEspressoMat);
    cSeat.position.y = 0.42;
    cSeat.castShadow = true;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.05), darkWalnutMat);
    cBack.position.set(0, 0.63, -0.15);
    cBack.castShadow = true;
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.12, 0.4, 10), darkWalnutMat);
    cLeg.position.y = 0.2;
    dChair.add(cSeat, cBack, cLeg);
    g.add(dChair);
  }
  g.add(kitchenCounter, counterPlinth, counterMarble, fridge, diningTop, diningLeg, bistroPlate, pastry, diningGlass, diningMug);

  // === C. SOUTH HALF: EXPANDED MASTER SUITE (KAMAR TIDUR + RUANG KERJA + TEMPAT SHOLAT + KAMAR MANDI) ===

  // 1. Area Tidur (West / South-West Bedroom Zone)
  const bedRug = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.02, 2.15), boucleMat);
  bedRug.position.set(cx - 2.35, 0.05, frontZ + 8.35);
  bedRug.receiveShadow = true;

  const bedGroup = new THREE.Group();
  bedGroup.position.set(cx - 2.58, 0.04, frontZ + 8.35);
  bedGroup.rotation.y = -Math.PI / 2; // Headboard rests cleanly against West exterior wall, facing East
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 1.78), creamLeatherMat);
  bedFrame.position.y = 0.14;
  bedFrame.castShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.78, 0.12), dustyRoseMat);
  headboard.position.set(0, 0.44, 0.84);
  const headboardTrim = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.03, 0.13), champagneBrassMat);
  headboardTrim.position.set(0, 0.83, 0.84);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 1.66), pureWhiteMat);
  mattress.position.y = 0.34;
  const bedRunner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.19, 0.58), dustyRoseMat);
  bedRunner.position.set(0, 0.35, -0.58);
  for (const px of [-0.32, 0.32]) {
    const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.3), pureWhiteMat);
    pBack.position.set(px, 0.47, 0.64);
    const pFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.24), dustyRoseMat);
    pFront.position.set(px, 0.48, 0.42);
    bedGroup.add(pBack, pFront);
  }
  bedGroup.add(bedFrame, headboard, headboardTrim, mattress, bedRunner);

  // Nightstand + Table Lamp + Framed Art + Natural Wood Wardrobe + Full-Length Mirror
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.44), pureWhiteMat);
  nightstand.position.set(cx - 3.34, 0.28, frontZ + 7.1);
  nightstand.castShadow = true;
  const nsTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.46), marbleMat);
  nsTop.position.set(cx - 3.34, 0.535, frontZ + 7.1);
  for (const dy of [0.22, 0.4]) {
    const nsPull = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 0.12), champagneBrassMat);
    nsPull.position.set(cx - 3.11, dy, frontZ + 7.1);
    g.add(nsPull);
  }
  const bedLamp = buildGooseneckBrassLamp(false);
  bedLamp.position.set(cx - 3.34, 0.55, frontZ + 7.1);
  const bedArt = buildFramedArt('horizon', 0.62, 0.46);
  bedArt.rotation.y = Math.PI / 2;
  bedArt.position.set(cx - 3.58, 1.56, frontZ + 8.35);

  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.86, 1.06), woodCabinetMat);
  wardrobe.position.set(cx - 3.3, 0.97, divZ + 1.35);
  wardrobe.castShadow = true;
  const wdPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 1.04), walnutMat);
  wdPlinth.position.set(cx - 3.3, 0.08, divZ + 1.35);
  for (const dz of [-0.25, 0.25]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.66, 0.47), woodDoorPanelMat);
    door.position.set(cx - 3.015, 1.02, divZ + 1.35 + dz);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.016), champagneBrassMat);
    handle.position.set(cx - 2.995, 1.02, divZ + 1.35 + (dz < 0 ? -0.05 : 0.05));
    g.add(door, handle);
  }

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.42, 0.04), champagneBrassMat);
  mirrorFrame.position.set(cx - 2.05, 0.76, divZ + 0.09);
  const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.32, 0.05), chromeMat);
  mirrorGlass.position.set(cx - 2.05, 0.76, divZ + 0.1);

  // Bedroom Split AC Unit above Bed
  const bedroomAc = buildSplitAcUnit();
  bedroomAc.rotation.y = Math.PI / 2;
  bedroomAc.position.set(cx - halfW + 0.19, 2.36, frontZ + 8.35);

  // Meja Rias (Vanity Dressing Table + Illuminated Halo Mirror + Velvet Stool + Skincare/Parfum/Hairdryer)
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(cx - 1.32, 0.04, divZ + 0.3);
  const vanTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.42), marbleMat);
  vanTop.position.y = 0.74;
  vanTop.castShadow = true;
  const vanDrawerBox = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.38), pureWhiteMat);
  vanDrawerBox.position.y = 0.65;
  for (const dx of [-0.2, 0.2]) {
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.014, 0.02), champagneBrassMat);
    pull.position.set(dx, 0.65, 0.2);
    vanityGroup.add(pull);
  }
  for (const [lx, lz] of [
    [-0.36, -0.16],
    [0.36, -0.16],
    [-0.36, 0.16],
    [0.36, 0.16],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.6, 8), champagneBrassMat);
    leg.position.set(lx, 0.3, lz);
    vanityGroup.add(leg);
  }
  const vanMirrorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.026, 24), champagneBrassMat);
  vanMirrorFrame.rotation.x = Math.PI / 2;
  vanMirrorFrame.position.set(0, 1.12, -0.16);
  const vanMirrorHalo = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.01, 8, 28), warmLedMat);
  vanMirrorHalo.position.set(0, 1.12, -0.144);
  const vanMirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.032, 24), chromeMat);
  vanMirrorGlass.rotation.x = Math.PI / 2;
  vanMirrorGlass.position.set(0, 1.12, -0.155);
  // Perfume bottles, skincare jars, makeup brush cup & hairdryer
  const parfumBottle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.095, 0.042), dustyRoseMat);
  parfumBottle.position.set(-0.24, 0.81, -0.04);
  const parfumCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), champagneBrassMat);
  parfumCap.position.set(-0.24, 0.872, -0.04);
  const serumBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 10), glassPaneMat);
  serumBottle.position.set(-0.14, 0.808, -0.06);
  const brushCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.085, 12), pureWhiteMat);
  brushCup.position.set(0.2, 0.805, -0.05);
  const hairdryerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.12, 10), darkHardwareMat);
  hairdryerHead.rotation.z = Math.PI / 2;
  hairdryerHead.position.set(0.26, 0.79, 0.08);
  const hairdryerGrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, 0.08), dustyRoseMat);
  hairdryerGrip.position.set(0.28, 0.775, 0.12);
  vanityGroup.add(
    vanTop,
    vanDrawerBox,
    vanMirrorFrame,
    vanMirrorHalo,
    vanMirrorGlass,
    parfumBottle,
    parfumCap,
    serumBottle,
    brushCup,
    hairdryerHead,
    hairdryerGrip
  );

  // Upholstered Vanity Stool (also sittable!)
  const vanityStool = new THREE.Group();
  vanityStool.position.set(cx - 1.32, 0.04, divZ + 0.78);
  const vsCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.11, 16), dustyRoseMat);
  vsCushion.position.y = 0.42;
  vsCushion.castShadow = true;
  const vsRim = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.025, 16), champagneBrassMat);
  vsRim.position.y = 0.36;
  const vsStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.13, 0.34, 12), champagneBrassMat);
  vsStem.position.y = 0.18;
  vanityStool.add(vsCushion, vsRim, vsStem);

  // Bedroom Woven Laundry Hamper & Standing Coat/Bag Stand
  const laundryHamper = new THREE.Group();
  laundryHamper.position.set(cx - 3.32, 0.04, divZ + 2.22);
  const lhBody = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.48, 14), honeyOakMat);
  lhBody.position.y = 0.24;
  lhBody.castShadow = true;
  const lhLiners = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.04, 14), pureWhiteMat);
  lhLiners.position.y = 0.48;
  laundryHamper.add(lhBody, lhLiners);

  const bagStand = new THREE.Group();
  bagStand.position.set(cx + 0.68, 0.04, divZ + 0.36);
  const bsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.035, 14), walnutMat);
  bsBase.position.y = 0.018;
  const bsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.56, 10), walnutMat);
  bsPole.position.y = 0.79;
  const bsHook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), champagneBrassMat);
  bsHook.rotation.z = Math.PI / 3;
  bsHook.position.set(0.07, 1.42, 0);
  const toteBag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.22), dustyRoseMat);
  toteBag.position.set(0.13, 1.24, 0);
  bagStand.add(bsBase, bsPole, bsHook, toteBag);

  g.add(
    bedRug,
    bedGroup,
    nightstand,
    nsTop,
    bedLamp,
    bedArt,
    wardrobe,
    wdPlinth,
    mirrorFrame,
    mirrorGlass,
    bedroomAc,
    vanityGroup,
    vanityStool,
    laundryHamper,
    bagStand
  );

  // 2. Tempat Sholat di Dalam Kamar (South-Center Prayer Nook facing West Qibla)
  const prayerCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.016, 2.25),
    new THREE.MeshStandardMaterial({ color: 0xf7edea, roughness: 0.92 })
  );
  prayerCarpet.position.set(cx - 0.2, 0.05, frontZ + 8.25);
  prayerCarpet.receiveShadow = true;
  const prayerCarpetBorder = new THREE.Mesh(new THREE.BoxGeometry(1.91, 0.014, 2.31), champagneBrassMat);
  prayerCarpetBorder.position.set(cx - 0.2, 0.048, frontZ + 8.25);

  const sajadahGroup = new THREE.Group();
  sajadahGroup.position.set(cx - 0.2, 0.064, frontZ + 8.1);
  const sajOuter = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.014, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.9 })
  );
  const sajGold = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.016, 0.68), champagneBrassMat);
  const sajInner = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.018, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xfbeae5, roughness: 0.9 })
  );
  const sajMihrabTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.24, 3),
    new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.88 })
  );
  sajMihrabTip.rotation.z = Math.PI / 2;
  sajMihrabTip.scale.set(0.06, 1, 1);
  sajMihrabTip.position.set(-0.34, 0.012, 0);
  sajadahGroup.add(sajOuter, sajGold, sajInner, sajMihrabTip);

  // Rehal (Meja Lipat Al-Qur'an) + Open Mushaf + Rak Mukena & Al-Qur'an
  const rehalTable = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.52), honeyOakMat);
  rehalTable.position.set(cx - 0.48, 0.16, frontZ + 9.05);
  rehalTable.castShadow = true;
  const quranCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.02, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.6 })
  );
  quranCover.position.set(cx - 0.48, 0.275, frontZ + 9.05);
  const quranPages = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.026, 0.31), pureWhiteMat);
  quranPages.position.set(cx - 0.48, 0.286, frontZ + 9.05);

  const prayerRack = new THREE.Group();
  prayerRack.position.set(cx + 0.56, 0.04, frontZ + 8.95);
  const prBack = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.05, 0.68), pureWhiteMat);
  prBack.position.set(0.16, 0.525, 0);
  for (const sy of [0.06, 0.44, 0.86]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.68), honeyOakMat);
    shelf.position.set(0, sy, 0);
    shelf.castShadow = true;
    prayerRack.add(shelf);
  }
  const mukenaFold1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.28), pureWhiteMat);
  mukenaFold1.position.set(-0.02, 0.51, -0.14);
  const mukenaFold2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.26), dustyRoseMat);
  mukenaFold2.position.set(-0.02, 0.61, -0.14);
  const qStack1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.24), new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.6 }));
  qStack1.position.set(-0.02, 0.48, 0.16);
  const qStack2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.24), dustyRoseMat);
  qStack2.position.set(-0.02, 0.52, 0.16);
  const prayerLantern = buildGooseneckBrassLamp(false);
  prayerLantern.position.set(-0.02, 0.876, 0.12);
  prayerRack.add(prBack, mukenaFold1, mukenaFold2, qStack1, qStack2, prayerLantern);

  g.add(prayerCarpet, prayerCarpetBorder, sajadahGroup, rehalTable, quranCover, quranPages, prayerRack);

  // 3. Ruang Kerja Digabung di Dalam Kamar (North-East Bedroom Zone along East Wall)
  const officeRug = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.02, 2.05), boucleMat);
  officeRug.position.set(cx + 2.25, 0.05, divZ + 1.35);
  officeRug.receiveShadow = true;
  const officeRugBorder = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.016, 2.11), taupePlinthMat);
  officeRugBorder.position.set(cx + 2.25, 0.048, divZ + 1.35);

  const homeDesk = new THREE.Group();
  homeDesk.position.set(cx + 3.16, 0.04, divZ + 1.35);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 1.88), pureWhiteMat);
  deskTop.position.y = 0.74;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  const deskBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 1.9), champagneBrassMat);
  deskBrassTrim.position.y = 0.712;
  const deskModesty = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 1.68), creamPanelMat);
  deskModesty.position.set(0.3, 0.35, 0);
  for (const dz of [-0.82, 0.82]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.7, 0.22), creamPanelMat);
    ped.position.set(0, 0.35, dz);
    ped.castShadow = true;
    homeDesk.add(ped);
  }
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.82), dustyRoseMat);
  blotter.position.set(-0.08, 0.772, 0);

  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.045), darkHardwareMat);
  monStand.position.set(0.14, 0.84, -0.26);
  const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.2), darkHardwareMat);
  monBase.position.set(0.14, 0.775, -0.26);
  const monFrame = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.36, 0.58), darkHardwareMat);
  monFrame.position.set(0.14, 1.05, -0.26);
  monFrame.castShadow = true;
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.32),
    new THREE.MeshBasicMaterial({ map: createDesktopDisplayTexture('code_editor') })
  );
  monScreen.rotation.y = -Math.PI / 2;
  monScreen.position.set(0.122, 1.05, -0.26);
  const deskKb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.016, 0.36), darkHardwareMat);
  deskKb.position.set(-0.1, 0.778, -0.22);

  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.04, 0.77, 0.32);
  laptopGroup.rotation.y = -Math.PI / 2 + 0.25;
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.22), steelMat);
  lapBase.position.y = 0.007;
  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.012), steelMat);
  lapLid.position.set(0, 0.105, -0.105);
  lapLid.rotation.x = -0.22;
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.295, 0.185),
    new THREE.MeshBasicMaterial({ map: createDesktopDisplayTexture('exec_dashboard') })
  );
  lapScreen.position.set(0, 0.105, -0.097);
  lapScreen.rotation.x = -0.22;
  laptopGroup.add(lapBase, lapLid, lapScreen);

  const deskMouse = buildMouseAndPad(0x475569);
  deskMouse.rotation.y = -Math.PI / 2;
  deskMouse.position.set(-0.1, 0.776, 0.04);
  const deskNotebook = buildDeskNotebookAndPen(0x5c3018);
  deskNotebook.rotation.y = -Math.PI / 2 + 0.15;
  deskNotebook.position.set(-0.14, 0.774, -0.58);
  const deskPhone = buildSmartphoneProp({ caseColor: 0x292524, screenColor: 0x38bdf8, onStand: true, standColor: 0xc6a87c });
  deskPhone.rotation.y = -Math.PI / 2 - 0.3;
  deskPhone.position.set(0.06, 0.768, 0.62);
  const deskTumbler = buildTumblerProp({ bodyColor: 0xf8fafc, lidColor: 0xc6a87c, withStraw: false });
  deskTumbler.position.set(-0.16, 0.768, 0.68);
  const deskLamp = buildGooseneckBrassLamp(false);
  deskLamp.position.set(0.18, 0.768, -0.74);
  const miniNas = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.15), pureWhiteMat);
  miniNas.position.set(0.14, 0.908, 0.78);
  const nasLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  nasLed.position.set(0.045, 0.908, 0.78);

  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.09, 12), walnutMat);
  penCup.position.set(0.06, 0.813, 0.06);
  const penRim = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.01, 12), champagneBrassMat);
  penRim.position.set(0.06, 0.855, 0.06);

  homeDesk.add(
    deskTop,
    deskBrassTrim,
    deskModesty,
    blotter,
    monStand,
    monBase,
    monFrame,
    monScreen,
    deskKb,
    laptopGroup,
    deskMouse,
    deskNotebook,
    deskPhone,
    deskTumbler,
    deskLamp,
    miniNas,
    nasLed,
    penCup,
    penRim
  );

  const officeChair = buildHomeExecSwivelChair();
  officeChair.rotation.y = Math.PI / 2;
  officeChair.position.set(cx + 2.42, 0.04, divZ + 1.35);

  const officeArt = buildFramedArt('botanical', 0.62, 0.5);
  officeArt.rotation.y = -Math.PI / 2;
  officeArt.position.set(cx + 3.58, 1.72, divZ + 1.35);
  const officePlanter = buildRuangBosPlanter();
  officePlanter.position.set(cx + 1.15, 0.04, divZ + 0.42);
  const officeFloorLamp = buildGooseneckBrassLamp(true);
  officeFloorLamp.position.set(cx + 3.25, 0.04, divZ + 2.38);

  g.add(officeRug, officeRugBorder, homeDesk, officeChair, officeArt, officePlanter, officeFloorLamp);

  // 4. Kamar Mandi Pribadi (En-Suite Bathroom in South-East Corner)
  const bathroomTileMat = new THREE.MeshStandardMaterial({
    map: createCartoonTileTexture('#f1f5f9', '#e2e8f0', 6, 6, maxAnisotropy),
    roughness: 0.24,
    metalness: 0.05,
  });
  const bathroomFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.022, 2.52), bathroomTileMat);
  bathroomFloor.position.set(cx + 2.28, 0.051, frontZ + 8.28);
  bathroomFloor.receiveShadow = true;
  g.add(bathroomFloor);

  // Full-Height Glossy Porcelain Ceramic Wall Tile Panels inside En-Suite Bathroom (all 4 walls up to PVC plafon y=2.76)
  const bathWallTileMat = new THREE.MeshStandardMaterial({
    map: createCartoonTileTexture('#f2f7fa', '#b9cbd8', 8, 8, maxAnisotropy),
    roughness: 0.22,
    metalness: 0.05,
  });
  const bathLowerTileMat = new THREE.MeshStandardMaterial({
    map: createCartoonTileTexture('#e3edf4', '#adc0ce', 8, 4, maxAnisotropy),
    roughness: 0.24,
    metalness: 0.05,
  });
  const bTileBottom = 0.06;
  const bTileTop = 2.75;
  const bTileH = bTileTop - bTileBottom;
  const bDadoH = 0.99; // 0.06 .. 1.05 (cleanly matches window sills)
  const bUpperH = bTileTop - (bTileBottom + bDadoH);
  const bInZ1 = bathZ + 0.06;
  const bInZ2 = backZ - wallThick * 0.5;
  const bInLenZ = bInZ2 - bInZ1;
  const bInMidZ = (bInZ1 + bInZ2) * 0.5;
  const bInX1 = bathX + 0.06;
  const bInX2 = cx + halfW - wallThick * 0.5;
  const bInLenX = bInX2 - bInX1;
  const bInMidX = (bInX1 + bInX2) * 0.5;

  // 1) Bathroom West wall (full height 0.06..2.75)
  const bathTileWLow = new THREE.Mesh(new THREE.BoxGeometry(0.018, bDadoH, bInLenZ), bathLowerTileMat);
  bathTileWLow.position.set(bInX1 + 0.009, bTileBottom + bDadoH * 0.5, bInMidZ);
  const bathTileWUp = new THREE.Mesh(new THREE.BoxGeometry(0.016, bUpperH, bInLenZ), bathWallTileMat);
  bathTileWUp.position.set(bInX1 + 0.008, bTileBottom + bDadoH + bUpperH * 0.5, bInMidZ);
  const bathTileWMidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, bInLenZ), champagneBrassMat);
  bathTileWMidTrim.position.set(bInX1 + 0.01, bTileBottom + bDadoH, bInMidZ);
  const bathTileWTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, bInLenZ), champagneBrassMat);
  bathTileWTopTrim.position.set(bInX1 + 0.01, bTileTop - 0.012, bInMidZ);

  // 2) Bathroom North wall (East of doorway + tile header above doorway)
  const bNorthSegW = bInX2 - (bathX + 1.06);
  const bNorthSegX = (bathX + 1.06 + bInX2) * 0.5;
  const bathTileNLow = new THREE.Mesh(new THREE.BoxGeometry(bNorthSegW, bDadoH, 0.018), bathLowerTileMat);
  bathTileNLow.position.set(bNorthSegX, bTileBottom + bDadoH * 0.5, bInZ1 + 0.009);
  const bathTileNUp = new THREE.Mesh(new THREE.BoxGeometry(bNorthSegW, bUpperH, 0.016), bathWallTileMat);
  bathTileNUp.position.set(bNorthSegX, bTileBottom + bDadoH + bUpperH * 0.5, bInZ1 + 0.008);
  const bathTileNMidTrim = new THREE.Mesh(new THREE.BoxGeometry(bNorthSegW, 0.024, 0.024), champagneBrassMat);
  bathTileNMidTrim.position.set(bNorthSegX, bTileBottom + bDadoH, bInZ1 + 0.01);
  const bathTileNHeader = new THREE.Mesh(new THREE.BoxGeometry(1.02, bTileTop - 2.13, 0.016), bathWallTileMat);
  bathTileNHeader.position.set(bathX + 0.56, 2.13 + (bTileTop - 2.13) * 0.5, bInZ1 + 0.008);
  const bathTileNTopTrim = new THREE.Mesh(new THREE.BoxGeometry(bInLenX, 0.024, 0.024), champagneBrassMat);
  bathTileNTopTrim.position.set(bInMidX, bTileTop - 0.012, bInZ1 + 0.01);

  // 3) Bathroom East wall (full tile framing around frosted East window z: 33.09..34.21, y: 1.06..2.38)
  const eWinZ1 = backZ - 1.55 - 0.56;
  const eWinZ2 = backZ - 1.55 + 0.56;
  const bathTileELow = new THREE.Mesh(new THREE.BoxGeometry(0.018, bDadoH, bInLenZ), bathLowerTileMat);
  bathTileELow.position.set(bInX2 - 0.009, bTileBottom + bDadoH * 0.5, bInMidZ);
  const bathTileEMidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, bInLenZ), champagneBrassMat);
  bathTileEMidTrim.position.set(bInX2 - 0.01, bTileBottom + bDadoH, bInMidZ);
  const bathTileETop = new THREE.Mesh(new THREE.BoxGeometry(0.016, bTileTop - 2.38, bInLenZ), bathWallTileMat);
  bathTileETop.position.set(bInX2 - 0.008, 2.38 + (bTileTop - 2.38) * 0.5, bInMidZ);
  const bathTileEN = new THREE.Mesh(new THREE.BoxGeometry(0.016, 2.38 - 1.05, Math.max(0.1, eWinZ1 - bInZ1)), bathWallTileMat);
  bathTileEN.position.set(bInX2 - 0.008, 1.715, (bInZ1 + eWinZ1) * 0.5);
  const bathTileES = new THREE.Mesh(new THREE.BoxGeometry(0.016, 2.38 - 1.05, Math.max(0.1, bInZ2 - eWinZ2)), bathWallTileMat);
  bathTileES.position.set(bInX2 - 0.008, 1.715, (eWinZ2 + bInZ2) * 0.5);
  const bathTileETopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, bInLenZ), champagneBrassMat);
  bathTileETopTrim.position.set(bInX2 - 0.01, bTileTop - 0.012, bInMidZ);

  g.add(
    bathTileWLow,
    bathTileWUp,
    bathTileWMidTrim,
    bathTileWTopTrim,
    bathTileNLow,
    bathTileNUp,
    bathTileNMidTrim,
    bathTileNHeader,
    bathTileNTopTrim,
    bathTileELow,
    bathTileEMidTrim,
    bathTileETop,
    bathTileEN,
    bathTileES,
    bathTileETopTrim
  );

  // 4) Bathroom South rear wall (full tile framing around frosted South window x: cx+1.67..cx+3.03, y: 1.06..2.34)
  const sWinX1 = cx + 2.35 - 0.68;
  const sWinX2 = cx + 2.35 + 0.68;
  const bathTileSLow = new THREE.Mesh(new THREE.BoxGeometry(bInLenX, bDadoH, 0.018), bathLowerTileMat);
  bathTileSLow.position.set(bInMidX, bTileBottom + bDadoH * 0.5, bInZ2 - 0.009);
  const bathTileSMidTrim = new THREE.Mesh(new THREE.BoxGeometry(bInLenX, 0.024, 0.024), champagneBrassMat);
  bathTileSMidTrim.position.set(bInMidX, bTileBottom + bDadoH, bInZ2 - 0.01);
  const bathTileSTop = new THREE.Mesh(new THREE.BoxGeometry(bInLenX, bTileTop - 2.34, 0.016), bathWallTileMat);
  bathTileSTop.position.set(bInMidX, 2.34 + (bTileTop - 2.34) * 0.5, bInZ2 - 0.008);
  const bathTileSLeft = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.1, sWinX1 - bInX1), 2.34 - 1.05, 0.016), bathWallTileMat);
  bathTileSLeft.position.set((bInX1 + sWinX1) * 0.5, 1.695, bInZ2 - 0.008);
  const bathTileSRight = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.1, bInX2 - sWinX2), 2.34 - 1.05, 0.016), bathWallTileMat);
  bathTileSRight.position.set((sWinX2 + bInX2) * 0.5, 1.695, bInZ2 - 0.008);
  const bathTileSTopTrim = new THREE.Mesh(new THREE.BoxGeometry(bInLenX, 0.024, 0.024), champagneBrassMat);
  bathTileSTopTrim.position.set(bInMidX, bTileTop - 0.012, bInZ2 - 0.01);
  // Unused reference guard not needed; keep full-height corner grout trim
  const bathCornerTrimSE = new THREE.Mesh(new THREE.BoxGeometry(0.032, bTileH, 0.032), champagneBrassMat);
  bathCornerTrimSE.position.set(bInX2 - 0.016, bTileBottom + bTileH * 0.5, bInZ2 - 0.016);
  houseSouthWallGroup.add(
    bathTileSLow,
    bathTileSMidTrim,
    bathTileSTop,
    bathTileSLeft,
    bathTileSRight,
    bathTileSTopTrim,
    bathCornerTrimSE
  );

  // Marble Vanity Sink + Backlit Brass Round Mirror along Bathroom North Wall
  const bathVanity = new THREE.Group();
  bathVanity.position.set(cx + 2.75, 0.04, bathZ + 0.3);
  const bvCab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.76, 0.46), woodCabinetMat);
  bvCab.position.y = 0.38;
  bvCab.castShadow = true;
  const bvTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.48), marbleMat);
  bvTop.position.y = 0.78;
  const bvBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.1, 16), pureWhiteMat);
  bvBasin.position.set(0, 0.83, 0.02);
  const bvTapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 10), chromeMat);
  bvTapStem.position.set(0, 0.87, -0.15);
  const bvTapSpout = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.02, 0.12), chromeMat);
  bvTapSpout.position.set(0, 0.93, -0.09);
  const bvMirrorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), champagneBrassMat);
  bvMirrorFrame.rotation.x = Math.PI / 2;
  bvMirrorFrame.position.set(0, 1.48, -0.22);
  const bvMirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.036, 24), chromeMat);
  bvMirrorGlass.rotation.x = Math.PI / 2;
  bvMirrorGlass.position.set(0, 1.48, -0.215);
  bathVanity.add(bvCab, bvTop, bvBasin, bvTapStem, bvTapSpout, bvMirrorFrame, bvMirrorGlass);

  // Modern Ceramic Sitting Toilet (Kloset Duduk) against Bathroom West Wall
  const bathToilet = new THREE.Group();
  bathToilet.position.set(bathX + 0.34, 0.04, bathZ + 1.18);
  const btTank = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.4), pureWhiteMat);
  btTank.position.set(-0.18, 0.58, 0);
  btTank.castShadow = true;
  const btFlush = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12), chromeMat);
  btFlush.position.set(-0.18, 0.82, 0);
  const btPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.38, 14), pureWhiteMat);
  btPedestal.position.set(0.08, 0.19, 0);
  btPedestal.castShadow = true;
  const btRim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.06, 16), pureWhiteMat);
  btRim.scale.set(1.18, 1, 0.94);
  btRim.position.set(0.1, 0.39, 0);
  const btLid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), pureWhiteMat);
  btLid.scale.set(1.15, 1, 0.92);
  btLid.position.set(0.1, 0.435, 0);
  const tpHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 12), pureWhiteMat);
  tpHolder.rotation.z = Math.PI / 2;
  tpHolder.position.set(-0.22, 0.62, -0.34);
  bathToilet.add(btTank, btFlush, btPedestal, btRim, btLid, tpHolder);

  // Front-Loading Washing Machine (Mesin Cuci) in Bathroom South-West Corner
  const washingMachine = new THREE.Group();
  washingMachine.position.set(bathX + 0.38, 0.04, backZ - 0.42);
  const wmBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.84, 0.56), pureWhiteMat);
  wmBody.position.y = 0.42;
  wmBody.castShadow = true;
  const wmTopPanel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.54), chromeMat);
  wmTopPanel.position.set(0.275, 0.74, 0);
  const wmDial = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14), darkHardwareMat);
  wmDial.rotation.z = Math.PI / 2;
  wmDial.position.set(0.295, 0.74, 0);
  const wmDrumRim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 20), chromeMat);
  wmDrumRim.rotation.z = Math.PI / 2;
  wmDrumRim.position.set(0.275, 0.38, 0);
  const wmDrumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.046, 20), darkHardwareMat);
  wmDrumGlass.rotation.z = Math.PI / 2;
  wmDrumGlass.position.set(0.278, 0.38, 0);
  washingMachine.add(wmBody, wmTopPanel, wmDial, wmDrumRim, wmDrumGlass);

  // Walk-In Glass Shower in Bathroom South-East Corner
  const showerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.24), marbleMat);
  showerCurb.position.set(cx + 2.38, 0.075, frontZ + 8.95);
  const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.02, 0.03), glassPaneMat);
  showerGlass.position.set(cx + 3.01, 1.06, frontZ + 8.35);
  showerGlass.renderOrder = 6;
  const showerRail = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.045), chromeMat);
  showerRail.position.set(cx + 3.01, 2.08, frontZ + 8.35);
  const showerDrain = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.16), steelMat);
  showerDrain.position.set(cx + 3.02, 0.063, frontZ + 8.98);
  const showerRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.15, 10), chromeMat);
  showerRiser.position.set(cx + 3.55, 1.48, frontZ + 8.98);
  const showerArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.02), chromeMat);
  showerArm.position.set(cx + 3.4, 2.04, frontZ + 8.98);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 16), chromeMat);
  showerHead.position.set(cx + 3.25, 2.01, frontZ + 8.98);
  const showerMixer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.18), chromeMat);
  showerMixer.position.set(cx + 3.55, 1.05, frontZ + 8.98);

  // Shower Shampoo/Soap Caddy + Plush Bath Mat
  const soapShelf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.34), chromeMat);
  soapShelf.position.set(cx + 3.52, 1.24, frontZ + 8.65);
  const shampooBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.14, 10), dustyRoseMat);
  shampooBottle.position.set(cx + 3.52, 1.32, frontZ + 8.58);
  const soapDispenser = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.11, 10), pureWhiteMat);
  soapDispenser.position.set(cx + 3.52, 1.305, frontZ + 8.71);
  const bathMat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.014, 0.42), dustyRoseMat);
  bathMat.position.set(cx + 2.74, 0.066, frontZ + 8.02);

  // Chrome Towel Rail + Folded Towels on Bathroom West Wall
  const towelBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.56), chromeMat);
  towelBar.position.set(bathX + 0.09, 1.26, bathZ + 0.52);
  const towelPink = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.22), dustyRoseMat);
  towelPink.position.set(bathX + 0.11, 1.1, bathZ + 0.4);
  const towelWhite = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.22), pureWhiteMat);
  towelWhite.position.set(bathX + 0.11, 1.11, bathZ + 0.64);

  g.add(
    bathVanity,
    bathToilet,
    washingMachine,
    showerCurb,
    showerGlass,
    showerRail,
    showerDrain,
    showerRiser,
    showerArm,
    showerHead,
    showerMixer,
    soapShelf,
    shampooBottle,
    soapDispenser,
    bathMat,
    towelBar,
    towelPink,
    towelWhite
  );

  // --- 7. Accurate Walkable Collisions (Open Living/Kitchen + Expanded Master Suite, Prayer Nook & Bathroom!) ---
  registerBox(cx - halfW - 0.05, cx - 0.9, frontZ - 0.1, frontZ + 0.12); // Front-left wall
  registerBox(cx + 0.9, cx + halfW + 0.05, frontZ - 0.1, frontZ + 0.12); // Front-right wall
  registerBox(cx - halfW - 0.1, cx - halfW + 0.12, frontZ - 0.05, backZ + 0.05); // West wall
  registerBox(cx + halfW - 0.12, cx + halfW + 0.1, frontZ - 0.05, backZ + 0.05); // East wall
  registerBox(cx - halfW - 0.05, cx + halfW + 0.05, backZ - 0.12, backZ + 0.1); // South cutaway rim

  // Two clean partition collision boxes (all 3 house door thresholds open/close dynamically in simulation canvas)
  registerBox(cx - 3.68, cx - 0.66, divZ - 0.11, divZ + 0.11); // Sekat 1 West (bedroom door x: cx-0.66..cx+0.50)
  registerBox(cx + 0.5, cx + 3.68, divZ - 0.11, divZ + 0.11); // Sekat 1 East
  registerBox(bathX - 0.11, bathX + 0.11, bathZ - 0.06, backZ - 0.05); // Sekat 2 Bathroom West wall
  registerBox(bathX + 1.04, cx + 3.68, bathZ - 0.11, bathZ + 0.11); // Sekat 2 Bathroom North wall (bath door x: bathX+0.06..bathX+1.06)

  // Exterior & Furniture Collisions
  registerBox(cx - 3.05, cx - 1.45, frontZ - 1.35, frontZ - 0.35); // Front porch chairs & table
  registerBox(cx - 2.98, cx - 1.32, frontZ + 2.72, frontZ + 3.48); // Living sofa
  registerBox(cx - 3.44, cx - 2.76, frontZ + 1.62, frontZ + 2.3); // Accent armchair
  registerBox(cx - 2.58, cx - 1.72, frontZ + 1.54, frontZ + 2.38); // Coffee table
  registerBox(cx - 3.05, cx - 1.02, frontZ + 0.14, frontZ + 0.58); // Media credenza + air purifier
  registerBox(cx - 3.5, cx - 3.05, frontZ + 0.32, frontZ + 0.8); // Living planter
  registerBox(cx + 2.8, cx + 3.62, frontZ + 0.12, frontZ + 3.44); // Kitchen counter + pearl-silver fridge
  registerBox(cx + 2.32, cx + 2.78, frontZ + 0.28, frontZ + 0.72); // Galon water dispenser
  registerBox(cx + 2.48, cx + 2.84, frontZ + 3.04, frontZ + 3.4); // Kitchen pedal trash bin
  registerBox(cx + 0.94, cx + 2.16, frontZ + 1.35, frontZ + 2.35); // Dark brown dining table + chairs
  registerBox(cx - 3.62, cx - 2.98, divZ + 0.8, divZ + 1.9); // Wardrobe
  registerBox(cx - 3.55, cx - 3.08, divZ + 2.02, divZ + 2.44); // Laundry hamper
  registerBox(cx - 1.75, cx - 0.89, divZ + 0.08, divZ + 0.56); // Meja rias vanity table
  registerBox(cx - 1.54, cx - 1.1, divZ + 0.56, divZ + 1.0); // Vanity stool
  registerBox(cx + 0.5, cx + 0.86, divZ + 0.18, divZ + 0.54); // Standing bag & coat rack
  registerBox(cx - 3.56, cx - 3.1, frontZ + 6.86, frontZ + 7.34); // Nightstand
  registerBox(cx - 3.52, cx - 1.68, frontZ + 7.58, frontZ + 9.12); // Bed
  registerBox(cx - 0.7, cx - 0.24, frontZ + 8.78, frontZ + 9.32); // Rehal table (sajadah stays walkable!)
  registerBox(cx + 0.36, cx + 0.76, frontZ + 8.58, frontZ + 9.32); // Prayer shelf
  registerBox(cx + 2.76, cx + 3.58, divZ + 0.4, divZ + 2.3); // Executive desk in bedroom
  registerBox(cx + 2.14, cx + 2.7, divZ + 1.08, divZ + 1.62); // Swivel chair
  registerBox(cx + 0.96, cx + 1.34, divZ + 0.22, divZ + 0.62); // Office planter
  registerBox(cx + 2.26, cx + 3.24, bathZ + 0.06, bathZ + 0.56); // Bathroom vanity sink
  registerBox(bathX + 0.08, bathX + 0.64, bathZ + 0.94, bathZ + 1.44); // Bathroom toilet
  registerBox(bathX + 0.08, bathX + 0.68, backZ - 0.72, backZ - 0.12); // Front-loading washing machine
  registerBox(cx + 2.42, cx + 3.62, frontZ + 8.32, backZ - 0.06); // Glass shower stall

  // --- 7. Animated 3D Shower Water Droplets & Rising Steam FX (visible during 'shower') ---
  const showerFxGroup = new THREE.Group();
  showerFxGroup.position.set(cx + 3.22, 0.08, frontZ + 8.98);
  showerFxGroup.visible = false;
  const dropMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.78,
  });
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const dropGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 5);
  const steamGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const showerDrops: HouseInteractiveExtras['showerDrops'] = [];
  for (let di = 0; di < 26; di++) {
    const angle = (di / 26) * Math.PI * 2 + (di % 3) * 0.4;
    const rad = 0.02 + ((di * 7) % 10) * 0.011;
    const ox = Math.cos(angle) * rad;
    const oz = Math.sin(angle) * rad;
    const m = new THREE.Mesh(dropGeo, dropMat);
    m.position.set(ox, 1.0, oz);
    showerFxGroup.add(m);
    showerDrops.push({ mesh: m, phase: (di * 0.17) % 1, ox, oz, speed: 1.55 + (di % 4) * 0.18 });
  }
  const showerSteams: HouseInteractiveExtras['showerSteams'] = [];
  for (let si = 0; si < 14; si++) {
    const ox = (((si * 13) % 11) - 5) * 0.045 - 0.08;
    const oz = (((si * 17) % 11) - 5) * 0.048;
    const m = new THREE.Mesh(steamGeo, steamMat);
    m.position.set(ox, 0.4, oz);
    showerFxGroup.add(m);
    showerSteams.push({ mesh: m, phase: (si * 0.21) % 1, ox, oz, speed: 0.32 + (si % 3) * 0.08 });
  }
  g.add(showerFxGroup);

  // --- 8. Unlockable Home Decor Upgrade Groups (purchased via Toko Dekorasi & Upgrade) ---
  // A) Monstera & Ceramic Planter Set
  const decorMonstera = new THREE.Group();
  decorMonstera.visible = false;
  const buildMonsteraPot = (px: number, pz: number, scale = 1.0) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.04, pz);
    pGroup.scale.setScalar(scale);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.42 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.95 });
    const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e6b43, roughness: 0.46, side: THREE.DoubleSide });
    const leafLightMat = new THREE.MeshStandardMaterial({ color: 0x2f8f5b, roughness: 0.42, side: THREE.DoubleSide });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.34, 14), potMat);
    pot.position.y = 0.17;
    pot.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.018, 8, 16), champagneBrassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.33;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), soilMat);
    soil.position.y = 0.33;
    pGroup.add(pot, rim, soil);
    for (let li = 0; li < 9; li++) {
      const a = (li / 9) * Math.PI * 2 + (li % 2) * 0.25;
      const tier = li < 4 ? 0.54 : 0.78;
      const tilt = li < 4 ? 0.68 : 0.42;
      const stemPivot = new THREE.Group();
      stemPivot.position.set(0, 0.32, 0);
      stemPivot.rotation.y = a;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, tier, 6), leafDarkMat);
      stem.position.set(Math.sin(tilt) * tier * 0.42, Math.cos(tilt) * tier * 0.48, 0);
      stem.rotation.z = -tilt;
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 8, 6),
        li % 2 === 0 ? leafDarkMat : leafLightMat
      );
      leaf.scale.set(1.25, 0.14, 0.92);
      leaf.position.set(Math.sin(tilt) * tier * 0.88, Math.cos(tilt) * tier * 0.96, 0);
      leaf.rotation.z = -tilt * 0.75;
      stemPivot.add(stem, leaf);
      pGroup.add(stemPivot);
    }
    return pGroup;
  };
  decorMonstera.add(
    buildMonsteraPot(cx - 3.28, frontZ + 3.68, 1.08), // Living sofa corner
    buildMonsteraPot(cx - 1.12, frontZ + 0.56, 0.85), // Beside living TV
    buildMonsteraPot(cx - 3.25, divZ + 0.58, 1.02)    // Master bedroom NW corner
  );
  g.add(decorMonstera);

  // B) Aesthetic Arched Brass Floor Lamp + Warm Bedroom Fairy Lights
  const decorLamps = new THREE.Group();
  decorLamps.visible = false;
  const arcBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 16), marbleMat);
  arcBase.position.set(cx - 3.25, 0.065, frontZ + 3.02);
  const arcPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.62, 10), champagneBrassMat);
  arcPole.position.set(cx - 3.25, 0.89, frontZ + 3.02);
  const arcArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.62, 10), champagneBrassMat);
  arcArm.position.set(cx - 3.0, 1.76, frontZ + 3.02);
  arcArm.rotation.z = -0.95;
  const arcShade = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    champagneBrassMat
  );
  arcShade.position.set(cx - 2.75, 1.86, frontZ + 3.02);
  const arcBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffefc2 })
  );
  arcBulb.position.set(cx - 2.75, 1.78, frontZ + 3.02);
  decorLamps.add(arcBase, arcPole, arcArm, arcShade, arcBulb);
  // Warm fairy light bulbs draped across Bedroom South wall (in front of headboard)
  const fairyBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  const fairyWireMat = new THREE.MeshStandardMaterial({ color: 0x45220e, roughness: 0.7 });
  for (let fi = 0; fi < 11; fi++) {
    const t = fi / 10;
    const fx = cx - 3.4 + t * 2.3;
    const sag = Math.sin(t * Math.PI) * 0.24;
    const fy = 2.46 - sag;
    const fz = backZ - wallThick * 0.5 - 0.04;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), fairyBulbMat);
    bulb.position.set(fx, fy, fz);
    decorLamps.add(bulb);
    if (fi < 10) {
      const nt = (fi + 1) / 10;
      const nfx = cx - 3.4 + nt * 2.3;
      const nfy = 2.46 - Math.sin(nt * Math.PI) * 0.24;
      const wire = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(nfx - fx, nfy - fy), 0.008, 0.008), fairyWireMat);
      wire.position.set((fx + nfx) * 0.5, (fy + nfy) * 0.5, fz + 0.006);
      wire.rotation.z = Math.atan2(nfy - fy, nfx - fx);
      decorLamps.add(wire);
    }
  }
  const aestheticLampLight = new THREE.PointLight(0xffd79a, 0, 6.2, 2);
  aestheticLampLight.position.set(cx - 2.72, 1.72, frontZ + 3.02);
  g.add(decorLamps, aestheticLampLight);

  // C) Aesthetic 3-Piece Framed Gallery Wall + Brass Shelf
  const decorGallery = new THREE.Group();
  decorGallery.visible = false;
  const artStyles: Array<'botanical' | 'horizon'> = ['horizon', 'botanical', 'horizon'];
  for (let ai = 0; ai < 3; ai++) {
    const piece = buildFramedArt(artStyles[ai], 0.5, 0.62);
    piece.rotation.y = Math.PI;
    piece.position.set(cx - 2.72 + ai * 0.58, 1.82, divZ - 0.08);
    decorGallery.add(piece);
  }
  const galleryShelf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 0.16), honeyOakMat);
  galleryShelf.position.set(cx - 2.14, 1.38, divZ - 0.14);
  const miniVase1 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 0.15, 12), dustyRoseMat);
  miniVase1.position.set(cx - 2.58, 1.475, divZ - 0.14);
  const miniVase2 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.11, 12), champagneBrassMat);
  miniVase2.position.set(cx - 1.72, 1.455, divZ - 0.14);
  decorGallery.add(galleryShelf, miniVase1, miniVase2);
  // Pair of warm frames on Bedroom West wall
  const bedFrameA = buildFramedArt('horizon', 0.52, 0.42);
  bedFrameA.rotation.y = Math.PI / 2;
  bedFrameA.position.set(cx - halfW + wallThick * 0.5 + 0.025, 1.88, divZ + 2.05);
  const bedFrameB = buildFramedArt('botanical', 0.52, 0.42);
  bedFrameB.rotation.y = Math.PI / 2;
  bedFrameB.position.set(cx - halfW + wallThick * 0.5 + 0.025, 1.88, divZ + 2.68);
  decorGallery.add(bedFrameA, bedFrameB);
  g.add(decorGallery);

  // D) Adorable Sleeping Orange-Cream Tabby Cat ("Kucing Oyen") curled on the right cushion of the Living Room Sofa
  const decorSofaCat = new THREE.Group();
  decorSofaCat.position.set(cx - 1.62, 0.365, frontZ + 3.04);
  decorSofaCat.rotation.y = -0.35;
  decorSofaCat.visible = false;
  const catFurMat = new THREE.MeshStandardMaterial({ color: 0xe6954c, roughness: 0.85 });
  const catCreamMat = new THREE.MeshStandardMaterial({ color: 0xfcf2e3, roughness: 0.86 });
  const catStripeMat = new THREE.MeshStandardMaterial({ color: 0xbd6828, roughness: 0.88 });
  const catEarPinkMat = new THREE.MeshStandardMaterial({ color: 0xf2a7b5, roughness: 0.72 });
  const catCollarMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 });
  const catEyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });

  const catCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.04, 18), dustyRoseMat);
  catCushion.position.y = 0.015;
  const catBody = new THREE.Group();
  catBody.position.y = 0.085;
  const torsoBall = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), catFurMat);
  torsoBall.scale.set(1.22, 0.68, 0.96);
  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), catCreamMat);
  bellyPatch.scale.set(0.95, 0.52, 0.7);
  bellyPatch.position.set(0.02, -0.02, 0.06);
  for (let st = -1; st <= 1; st++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.016, 0.14), catStripeMat);
    stripe.position.set(st * 0.055, 0.088, -0.01);
    catBody.add(stripe);
  }
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), catFurMat);
  catHead.position.set(-0.11, 0.025, 0.075);
  catHead.scale.set(1.06, 0.92, 0.98);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), catCreamMat);
  muzzle.position.set(-0.165, 0.005, 0.125);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), catEarPinkMat);
  nose.position.set(-0.188, 0.014, 0.155);
  for (const es of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.065, 4), catFurMat);
    ear.position.set(-0.105 + es * 0.05, 0.105, 0.055 + es * 0.015);
    ear.rotation.set(0.18, 0.4, -es * 0.25);
    const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.042, 4), catEarPinkMat);
    earIn.position.set(-0.11 + es * 0.05, 0.1, 0.064 + es * 0.015);
    earIn.rotation.set(0.18, 0.4, -es * 0.25);
    const eyeLine = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.006, 0.006), catEyeMat);
    eyeLine.position.set(-0.145 + es * 0.03, 0.035, 0.15);
    eyeLine.rotation.y = 0.55;
    catBody.add(ear, earIn, eyeLine);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 8, 16), catCollarMat);
  collar.position.set(-0.07, 0.01, 0.045);
  collar.rotation.set(Math.PI / 2 - 0.35, 0.3, 0);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), champagneBrassMat);
  bell.position.set(-0.11, -0.02, 0.11);
  const pawL = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), catCreamMat);
  pawL.scale.set(1.2, 0.6, 0.9);
  pawL.position.set(-0.18, -0.04, 0.09);
  catBody.add(torsoBall, bellyPatch, catHead, muzzle, nose, collar, bell, pawL);

  const catTailPivot = new THREE.Group();
  catTailPivot.position.set(0.15, 0.06, 0.04);
  const tailSeg1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16, Math.PI * 0.92), catFurMat);
  tailSeg1.rotation.x = Math.PI / 2;
  tailSeg1.rotation.z = -0.45;
  tailSeg1.position.set(-0.04, 0, 0.06);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), catCreamMat);
  tailTip.position.set(-0.12, 0, 0.13);
  catTailPivot.add(tailSeg1, tailTip);

  decorSofaCat.add(catCushion, catBody, catTailPivot);
  g.add(decorSofaCat);

  if (homeInteractables) {
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const addHomeHitbox = (
      hx: number,
      hy: number,
      hz: number,
      hw: number,
      hh: number,
      hd: number,
      action: TriggerableLifeAction,
      label: string,
      spotId: SupplySpotId
    ) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), hitboxMat);
      box.position.set(hx, hy, hz);
      box.userData.homeAction = action;
      box.userData.homeLabel = label;
      box.userData.supplySpotId = spotId;
      g.add(box);
      homeInteractables.push(box);
    };

    addHomeHitbox(
      cx - 2.58,
      0.45,
      frontZ + 8.35,
      1.85,
      0.9,
      1.55,
      'sleep',
      'Kasur Kamar Tidur',
      'home_sleep'
    );
    addHomeHitbox(
      cx + 1.55,
      0.55,
      frontZ + 1.85,
      1.15,
      1.0,
      1.15,
      'eat',
      'Meja Makan & Dapur Rumah',
      'home_eat'
    );
    addHomeHitbox(
      cx + 2.9,
      1.0,
      frontZ + 0.75,
      1.2,
      1.9,
      1.4,
      'drink',
      'Kulkas & Dispenser Rumah',
      'home_drink'
    );
    addHomeHitbox(
      cx + 3.05,
      1.15,
      frontZ + 8.95,
      1.25,
      2.1,
      1.25,
      'shower',
      'Shower Kamar Mandi',
      'home_shower'
    );
    addHomeHitbox(
      cx - 2.28,
      0.95,
      frontZ + 0.42,
      1.4,
      1.1,
      0.65,
      'watch_tv',
      'TV Ruang Tamu',
      'home_tv'
    );
    addHomeHitbox(
      cx + 3.12,
      0.95,
      divZ + 1.35,
      1.05,
      1.1,
      1.55,
      'work_laptop',
      'Laptop Kerja Remote (Kamar)',
      'home_laptop'
    );
  }

  return {
    group: g,
    homeDoors,
    houseRoofGroup,
    houseSouthWallGroup,
    houseLights: [houseWarmLightN, houseWarmLightS, houseWarmLightBath],
    houseExtras: {
      tvScreenMat,
      tvShowTex,
      tvGlowLight,
      showerFxGroup,
      showerDrops,
      showerSteams,
      bedroomWallMats: {
        upper: bedUpperAccentMat,
        wainscot: bedWainscotMat,
      },
      decorGroups: {
        monstera_plants: decorMonstera,
        aesthetic_lamps: decorLamps,
        wall_gallery: decorGallery,
        sofa_cat: decorSofaCat,
      },
      aestheticLampLight,
      sofaCatAnim: {
        body: catBody,
        tail: catTailPivot,
      },
    },
  };
}

// 15. 360-Degree Layered Green Foothills & Iconic Gunung Merapi / Merbabu / Lawu Horizon
function buildDistantHorizonMountains(): THREE.Group {
  const g = new THREE.Group();

  const foothillNearMat = new THREE.MeshStandardMaterial({ color: 0x5c9b5d, roughness: 0.92 });
  const foothillMidMat = new THREE.MeshStandardMaterial({ color: 0x538873, roughness: 0.92 });
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x5a8194, roughness: 0.9 });
  const peakMistMat = new THREE.MeshStandardMaterial({ color: 0xbcd8e6, roughness: 0.85 });

  // 360-degree rolling green hills encircling the urban basin (prevents flat horizon cutoffs)
  const hillCount = 34;
  for (let i = 0; i < hillCount; i++) {
    const angle = (i / hillCount) * Math.PI * 2;
    const radius = 175 + ((i * 19) % 34);
    const hx = 16 + Math.cos(angle) * radius * 1.15;
    const hz = 6 + Math.sin(angle) * radius * 0.92;
    const hr = 24 + ((i * 11) % 18);
    const hh = 11 + ((i * 7) % 12);

    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(hr, hh, 7),
      i % 2 === 0 ? foothillNearMat : foothillMidMat
    );
    hill.position.set(hx, hh * 0.42 - 1.2, hz);
    hill.rotation.y = i * 0.85;
    hill.scale.set(1.45, 1.0, 1.05);
    g.add(hill);
  }

  // Iconic North-West Twin Volcanoes (Merapi & Merbabu silhouette) + East Lawu Ridge
  const peaks: Array<{ x: number; z: number; r: number; h: number; mistRing: boolean }> = [
    { x: -75, z: -158, r: 44, h: 48, mistRing: true },
    { x: -18, z: -168, r: 48, h: 54, mistRing: true },
    { x: 52, z: -162, r: 42, h: 40, mistRing: false },
    { x: 185, z: -65, r: 46, h: 46, mistRing: true },
    { x: 192, z: 25, r: 40, h: 34, mistRing: false },
    { x: -165, z: 32, r: 44, h: 36, mistRing: false },
    { x: 24, z: 162, r: 50, h: 34, mistRing: false },
  ];
  peaks.forEach((p, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 8), mountainMat);
    cone.position.set(p.x, p.h * 0.45 - 1.5, p.z);
    cone.rotation.y = idx * 0.6;
    g.add(cone);

    if (p.mistRing) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(p.r * 0.28, p.h * 0.26, 8), peakMistMat);
      cap.position.set(p.x, p.h * 0.77 - 1.5, p.z);
      cap.rotation.y = idx * 0.6;
      g.add(cap);
    }
  });

  return g;
}

export function buildOutdoorWorld(maxAnisotropy: number): OutdoorWorldRefs {
  const group = new THREE.Group();
  const obstacles: OutdoorObstacleBox[] = [];
  const cars: AnimatedRoadCar[] = [];
  const walkers: AnimatedOutdoorWalker[] = [];
  const idleHumans: AnimatedOutdoorIdleHuman[] = [];
  const minimarketInteractables: THREE.Object3D[] = [];
  const homeInteractables: THREE.Object3D[] = [];
  const homeDoorInteractables: THREE.Object3D[] = [];
  const scooterInteractables: THREE.Object3D[] = [];
  const nightStreetLights: THREE.PointLight[] = [];

  const streetLampMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfde68a,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  const registerBox = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    obstacles.push({ minX, maxX, minZ, maxZ });
  };

  const gentengMat = new THREE.MeshStandardMaterial({
    map: createGentengTexture(maxAnisotropy, 5, 2),
    roughness: 0.72,
    metalness: 0.04,
  });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.75 });
  const concreteCurbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
  const asphaltTex = createAsphaltTexture(maxAnisotropy, 24, 2);
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88, metalness: 0.04 });

  // 1. Expansive Surrounding Terrain (extends beyond fog horizon so edges melt smoothly into hills & sky)
  const grassTex = createGrassTexture(maxAnisotropy);
  grassTex.repeat.set(92, 82);
  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.94,
  });
  const grassGround = new THREE.Mesh(new THREE.PlaneGeometry(920, 820), grassMat);
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.position.set(16, -0.075, 6);
  grassGround.receiveShadow = true;
  group.add(grassGround);

  // 2. Solo Citywalk Sandstone Sidewalks (Continuous pedestrian grid across core & outer blocks)
  const paverMat = new THREE.MeshStandardMaterial({
    map: createSoloCitywalkTexture(maxAnisotropy),
    roughness: 0.78,
    metalness: 0.02,
  });

  const addPaverApron = (x: number, z: number, w: number, d: number, y = -0.015) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), paverMat);
    m.position.set(x, y - 0.025, z);
    m.receiveShadow = true;
    group.add(m);
  };

  addPaverApron(4.8, 9.85, 61.2, 4.7);
  addPaverApron(-20.4, -0.2, 10.8, 22.8); // West Courtyard & Coffee Shop Terrace Plaza
  addPaverApron(34.0, -2.0, 2.2, 19.0);
  addPaverApron(4.8, -9.5, 61.2, 4.0);
  addPaverApron(64.5, 9.85, 22.0, 4.7);

  // Extended Sidewalks along Jl. Slamet Riyadi (West, East & across the river bridge)
  addPaverApron(-74.0, 10.6, 82.0, 3.2, -0.015);
  addPaverApron(-74.0, 22.2, 82.0, 3.4, -0.015);
  addPaverApron(16.0, 22.5, 128.0, 3.8, -0.012);
  addPaverApron(95.0, 10.5, 16.0, 3.4, -0.015);
  addPaverApron(95.0, 22.3, 16.0, 3.6, -0.015);
  addPaverApron(144.0, 10.5, 52.0, 3.4, -0.015);
  addPaverApron(144.0, 22.3, 52.0, 3.6, -0.015);

  // Sidewalks along West Avenue, East Avenue (Jl. Sudirman), South Blvd & North Blvd
  addPaverApron(-36.2, 5.0, 5.6, 175.0, -0.014);
  addPaverApron(79.1, 5.0, 2.4, 175.0, -0.014);
  addPaverApron(88.9, 5.0, 2.4, 175.0, -0.014);
  addPaverApron(22.0, 40.3, 250.0, 3.0, -0.015);
  addPaverApron(22.0, 50.7, 250.0, 3.0, -0.015);
  addPaverApron(22.0, -29.6, 250.0, 2.8, -0.015);
  addPaverApron(22.0, -39.4, 250.0, 2.8, -0.015);

  const curbNorthLeft = new THREE.Mesh(new THREE.BoxGeometry(70.5, 0.08, 0.22), concreteCurbMat);
  curbNorthLeft.position.set(9.5, 0.0, 12.15);
  const curbNorthRight = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.08, 0.22), concreteCurbMat);
  curbNorthRight.position.set(65.2, 0.0, 12.15);
  const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(112.0, 0.08, 0.22), concreteCurbMat);
  curbSouth.position.set(24.0, 0.0, 20.65);
  group.add(curbNorthLeft, curbNorthRight, curbSouth);

  // Gapura Selamat Datang / Tugu Gladak Solo Pillars (adjusted for West Avenue & Coffee Shop plaza)
  const creamStone = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.72 });
  for (const gz of [11.2, 21.6]) {
    const gBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.95), concreteCurbMat);
    gBase.position.set(-25.0, 0.3, gz);
    const gShaft = new THREE.Mesh(new THREE.BoxGeometry(0.64, 3.6, 0.64), creamStone);
    gShaft.position.set(-25.0, 2.3, gz);
    gShaft.castShadow = true;
    const gCrown = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 4), brassMat);
    gCrown.rotation.y = Math.PI / 4;
    gCrown.position.set(-25.0, 4.5, gz);
    group.add(gBase, gShaft, gCrown);
    registerBox(-25.55, -24.45, gz - 0.55, gz + 0.55);
  }

  // Office Monument Sign ("JL. SLAMET RIYADI")
  const officeSignTex = createSignboardTexture(
    'JL. SLAMET RIYADI',
    '#451a03',
    '#fef3c7',
    '#d4af37',
    maxAnisotropy
  );
  const monumentBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.32, 0.6), concreteCurbMat);
  monumentBase.position.set(-7.6, 0.16, 8.6);
  const monumentBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 1.05, 0.26),
    new THREE.MeshStandardMaterial({ map: officeSignTex, roughness: 0.35 })
  );
  monumentBody.position.set(-7.6, 0.85, 8.6);
  monumentBody.castShadow = true;
  group.add(monumentBase, monumentBody);
  registerBox(-9.35, -5.85, 8.2, 9.0);

  // Aesthetic Coffee Shop tucked neatly in the West Garden Courtyard ("SENJA KOPI & ROASTERY")
  group.add(buildAestheticCoffeeShop(-22.8, -5.6, teakMat, maxAnisotropy, registerBox));

  // 3. Complete Grid Boulevard Roads: Jl. Slamet Riyadi, West Ave, East Ave (Jl. Sudirman), South & North Blvds
  const mainRoadTex = createAsphaltTexture(maxAnisotropy, 36, 2);
  const mainRoadMat = new THREE.MeshStandardMaterial({ map: mainRoadTex, roughness: 0.88, metalness: 0.04 });
  const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(360, 8.4), mainRoadMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(24, -0.03, 16.4);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  const westAve = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 250),
    new THREE.MeshStandardMaterial({ map: createAsphaltTexture(maxAnisotropy, 2, 32), roughness: 0.88 })
  );
  westAve.rotation.x = -Math.PI / 2;
  westAve.position.set(-29.6, -0.026, 6);
  westAve.receiveShadow = true;
  group.add(westAve);

  // East Avenue (Jl. Jenderal Sudirman at x = 84.0)
  const eastAve = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 250),
    new THREE.MeshStandardMaterial({ map: createAsphaltTexture(maxAnisotropy, 2, 32), roughness: 0.88 })
  );
  eastAve.rotation.x = -Math.PI / 2;
  eastAve.position.set(84.0, -0.026, 6);
  eastAve.receiveShadow = true;
  group.add(eastAve);

  // South Ring Boulevard (Jl. Ring Road Selatan at z = 45.5)
  const southBlvd = new THREE.Mesh(
    new THREE.PlaneGeometry(330, 7.4),
    new THREE.MeshStandardMaterial({ map: createAsphaltTexture(maxAnisotropy, 32, 2), roughness: 0.88 })
  );
  southBlvd.rotation.x = -Math.PI / 2;
  southBlvd.position.set(24, -0.028, 45.5);
  southBlvd.receiveShadow = true;
  group.add(southBlvd);

  // North Boulevard (Jl. Adi Sucipto at z = -34.5)
  const northBlvd = new THREE.Mesh(
    new THREE.PlaneGeometry(330, 7.2),
    new THREE.MeshStandardMaterial({ map: createAsphaltTexture(maxAnisotropy, 32, 2), roughness: 0.88 })
  );
  northBlvd.rotation.x = -Math.PI / 2;
  northBlvd.position.set(24, -0.028, -34.5);
  northBlvd.receiveShadow = true;
  group.add(northBlvd);

  const yellowLineMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const whiteLineMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  for (const seg of [
    { x: -88, len: 106 },
    { x: 27, len: 104 },
    { x: 144, len: 112 },
  ]) {
    for (const dz of [-0.14, 0.14]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(seg.len, 0.11), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(seg.x, -0.012, 16.4 + dz);
      group.add(line);
    }
  }
  for (let x = -118; x <= 172; x += 4.2) {
    for (const lz of [12.6, 20.2]) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.12), whiteLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, -0.012, lz);
      group.add(dash);
    }
  }

  // Center dividers for West Ave, East Ave, South Blvd & North Blvd
  for (const aveX of [-29.6, 84.0]) {
    for (const seg of [
      { z: -74, len: 68 },
      { z: -8, len: 38 },
      { z: 31, len: 18 },
      { z: 86, len: 70 },
    ]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.12, seg.len), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(aveX, -0.01, seg.z);
      group.add(line);
    }
  }
  for (const blvdZ of [45.5, -34.5]) {
    for (const seg of [
      { x: -86, len: 102 },
      { x: 27, len: 104 },
      { x: 142, len: 106 },
    ]) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(seg.len, 0.12), yellowLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(seg.x, -0.01, blvdZ);
      group.add(line);
    }
  }

  const addCrosswalk = (cx: number, cz: number, horizontalStripes: boolean) => {
    for (let i = -3; i <= 3; i++) {
      const stripe = new THREE.Mesh(
        horizontalStripes ? new THREE.PlaneGeometry(0.42, 2.2) : new THREE.PlaneGeometry(2.2, 0.42),
        whiteLineMat
      );
      stripe.rotation.x = -Math.PI / 2;
      if (horizontalStripes) {
        stripe.position.set(cx + i * 0.72, -0.008, cz);
      } else {
        stripe.position.set(cx, -0.008, cz + i * 0.72);
      }
      group.add(stripe);
    }
  };
  for (const cz of [13.9, 18.9]) {
    addCrosswalk(-12, cz, true);
    addCrosswalk(12, cz, true);
    addCrosswalk(-24.8, cz, true);
    addCrosswalk(48, cz, true);
    addCrosswalk(79.4, cz, true);
    addCrosswalk(88.6, cz, true);
  }
  addCrosswalk(-31.5, 10.8, false);
  addCrosswalk(-27.7, 10.8, false);
  addCrosswalk(82.1, 10.8, false);
  addCrosswalk(85.9, 10.8, false);
  addCrosswalk(16.0, 43.8, true);
  addCrosswalk(16.0, 47.2, true);
  addCrosswalk(48.0, 43.8, true);
  addCrosswalk(48.0, 47.2, true);

  // Urban River & 3 Bridges (East Side x = 111.0)
  group.add(buildUrbanCanalAndBridges(concreteCurbMat, teakMat, asphaltMat));

  // 4. Spacious Roofed Employee Parking Lot ("PARKIR KHUSUS KARYAWAN")
  const parkingAsphaltMat = new THREE.MeshStandardMaterial({
    map: createAsphaltTexture(maxAnisotropy, 6, 6),
    roughness: 0.88,
    metalness: 0.04,
  });
  group.add(buildEmployeeParkingLot(parkingAsphaltMat, concreteCurbMat, gentengMat, maxAnisotropy, registerBox));

  // Becak Solo & Gerobak Angkringan Solo along South Citywalk
  group.add(buildBecak(-16.2, 22.3, 1.35));
  registerBox(-17.1, -15.3, 21.4, 23.2);

  group.add(buildAngkringanStall(-4.5, 22.8, maxAnisotropy));
  registerBox(-5.8, -2.95, 21.6, 23.95);

  // 5. Animated Vehicles across Main Boulevard, West Ave, East Ave, South Blvd & North Blvd
  const roadCarSpecs: Array<{
    axis: 'x' | 'z';
    dir: 1 | -1;
    lane: number;
    startPos: number;
    minPos: number;
    maxPos: number;
    speed: number;
    color: number;
    variant: IndonesianCarType;
    plate: string;
  }> = [
    // Jl. Slamet Riyadi (extended well beyond visible edge so traffic never pops)
    { axis: 'x', dir: -1, lane: 14.3, startPos: 16, minPos: -125, maxPos: 165, speed: 6.2, color: 0x0f766e, variant: 'bus_ev', plate: 'AD 7701 EV' },
    { axis: 'x', dir: -1, lane: 14.3, startPos: -14, minPos: -125, maxPos: 165, speed: 6.2, color: 0xfacc15, variant: 'lcgc', plate: 'AD 1522 SL' },
    { axis: 'x', dir: -1, lane: 14.3, startPos: -56, minPos: -125, maxPos: 165, speed: 6.2, color: 0xc81e1e, variant: 'sedan', plate: 'AD 8241 KL' },
    { axis: 'x', dir: -1, lane: 14.3, startPos: 72, minPos: -125, maxPos: 165, speed: 6.2, color: 0xb91c1c, variant: 'bus_bst', plate: 'AD 7001 XA' },
    { axis: 'x', dir: -1, lane: 14.3, startPos: 128, minPos: -125, maxPos: 165, speed: 6.2, color: 0x475569, variant: 'suv', plate: 'AD 4109 SL' },
    { axis: 'x', dir: 1, lane: 18.5, startPos: -22, minPos: -125, maxPos: 165, speed: 6.6, color: 0x0f766e, variant: 'bus_ev', plate: 'AD 7702 EV' },
    { axis: 'x', dir: 1, lane: 18.5, startPos: 4, minPos: -125, maxPos: 165, speed: 6.6, color: 0xf8fafc, variant: 'police', plate: 'POLRI 01' },
    { axis: 'x', dir: 1, lane: 18.5, startPos: 34, minPos: -125, maxPos: 165, speed: 6.6, color: 0xf1f5f9, variant: 'suv', plate: 'B 2190 RFS' },
    { axis: 'x', dir: 1, lane: 18.5, startPos: 84, minPos: -125, maxPos: 165, speed: 6.6, color: 0xcbd5e1, variant: 'mpv', plate: 'AD 1104 NP' },
    { axis: 'x', dir: 1, lane: 18.5, startPos: -88, minPos: -125, maxPos: 165, speed: 6.6, color: 0x1e3a5f, variant: 'sedan', plate: 'AD 3091 BT' },
    // West Avenue
    { axis: 'z', dir: -1, lane: -27.6, startPos: 34, minPos: -100, maxPos: 112, speed: 5.8, color: 0xc81e1e, variant: 'sedan', plate: 'AD 9128 KL' },
    { axis: 'z', dir: -1, lane: -27.6, startPos: -10, minPos: -100, maxPos: 112, speed: 5.8, color: 0xfacc15, variant: 'lcgc', plate: 'AD 3309 BR' },
    { axis: 'z', dir: 1, lane: -31.6, startPos: -24, minPos: -100, maxPos: 112, speed: 5.8, color: 0x0f766e, variant: 'bus_ev', plate: 'AD 7703 EV' },
    { axis: 'z', dir: 1, lane: -31.6, startPos: 58, minPos: -100, maxPos: 112, speed: 5.8, color: 0xf1f5f9, variant: 'mpv', plate: 'AD 5512 SL' },
    // East Avenue (Jl. Jenderal Sudirman)
    { axis: 'z', dir: 1, lane: 82.2, startPos: -30, minPos: -100, maxPos: 112, speed: 6.0, color: 0xb91c1c, variant: 'bus_bst', plate: 'AD 7004 XA' },
    { axis: 'z', dir: 1, lane: 82.2, startPos: 48, minPos: -100, maxPos: 112, speed: 6.0, color: 0x1e3a5f, variant: 'suv', plate: 'AD 2218 SL' },
    { axis: 'z', dir: -1, lane: 85.8, startPos: 26, minPos: -100, maxPos: 112, speed: 6.1, color: 0xf8fafc, variant: 'sedan', plate: 'AD 8841 NP' },
    { axis: 'z', dir: -1, lane: 85.8, startPos: -55, minPos: -100, maxPos: 112, speed: 6.1, color: 0xfacc15, variant: 'lcgc', plate: 'AD 1204 KL' },
    // South Ring Boulevard
    { axis: 'x', dir: -1, lane: 43.8, startPos: 54, minPos: -118, maxPos: 158, speed: 6.8, color: 0x0f766e, variant: 'bus_ev', plate: 'AD 7708 EV' },
    { axis: 'x', dir: -1, lane: 43.8, startPos: -18, minPos: -118, maxPos: 158, speed: 6.8, color: 0xcbd5e1, variant: 'mpv', plate: 'AD 6310 SL' },
    { axis: 'x', dir: 1, lane: 47.2, startPos: -42, minPos: -118, maxPos: 158, speed: 7.0, color: 0xc81e1e, variant: 'sedan', plate: 'AD 9021 XA' },
    { axis: 'x', dir: 1, lane: 47.2, startPos: 32, minPos: -118, maxPos: 158, speed: 7.0, color: 0x475569, variant: 'suv', plate: 'B 1940 KJP' },
    // North Boulevard
    { axis: 'x', dir: -1, lane: -36.2, startPos: 28, minPos: -118, maxPos: 158, speed: 6.4, color: 0xf1f5f9, variant: 'suv', plate: 'AD 5192 BT' },
    { axis: 'x', dir: 1, lane: -32.8, startPos: -15, minPos: -118, maxPos: 158, speed: 6.4, color: 0xb91c1c, variant: 'bus_bst', plate: 'AD 7009 XA' },
  ];
  roadCarSpecs.forEach((spec) => {
    const { group: cGroup, wheels } = buildCarMesh(spec.color, spec.variant, spec.plate, true);
    if (spec.axis === 'x') {
      cGroup.position.set(spec.startPos, -0.025, spec.lane);
      cGroup.rotation.y = spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      cGroup.position.set(spec.lane, -0.025, spec.startPos);
      cGroup.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    }
    group.add(cGroup);
    cars.push({
      group: cGroup,
      axis: spec.axis,
      dir: spec.dir,
      laneCoord: spec.lane,
      pos: spec.startPos,
      minPos: spec.minPos,
      maxPos: spec.maxPos,
      speed: spec.speed,
      wheels,
    });
  });

  // 6. Modern Halte Bus Shelters (Flagship North Halte Bus Listrik by Office + South Halte Bus Trans across road)
  group.add(buildHalteBusSolo(4.2, 11.15, true, 'HALTE BUS LISTRIK', 0x0f766e, '#064e3b', maxAnisotropy));
  registerBox(1.4, 7.0, 10.2, 12.1);

  group.add(buildHalteBusSolo(7.8, 22.15, false, 'HALTE BUS TRANS', 0x991b1b, '#7f1d1d', maxAnisotropy));
  registerBox(5.0, 10.6, 21.2, 23.1);

  // 7. South Side Landmarks: Museum, Rumah Batik, Rumah Warga, Taman Pendopo, Galeri Batik & Apartemen Karyawan
  group.add(buildSoloMuseum(-11.5, 29.5, gentengMat, teakMat, brassMat, maxAnisotropy));
  registerBox(-16.4, -6.6, 25.0, 33.8);

  group.add(buildRumahJogloSolo(1.5, 29.5, gentengMat, teakMat, brassMat, maxAnisotropy));
  registerBox(-3.0, 6.0, 25.4, 33.6);

  // Transparent Walk-In Minimarket ("SOLO MART 24J") right across East Crosswalk (x = 12.2, z = 28.8)
  group.add(buildTransparentMinimarket(12.2, 28.8, maxAnisotropy, registerBox, idleHumans, minimarketInteractables));

  // Cozy Walk-In House for Mbak IT ("RUMAH MBAK IT") right next door (x = 20.6, z = 30.4)
  const houseBuilt = buildMbakItHouse(
    20.6,
    30.4,
    gentengMat,
    teakMat,
    paverMat,
    maxAnisotropy,
    registerBox,
    homeInteractables,
    homeDoorInteractables
  );
  group.add(houseBuilt.group);

  // Rideable Scooters: 1 at Rumah Mbak IT + 3 parked inside Parkir Khusus Karyawan
  const scooters: PlayerScooterRig[] = [
    buildPlayerScooter(23.15, 24.75, -0.35, {
      bodyColor: 0x38bdf8,
      label: 'Skuter Mbak IT · Rumah',
      index: 0,
    }),
    buildPlayerScooter(54.9, 6.05, Math.PI / 2, {
      bodyColor: 0xf43f5e,
      label: 'Skuter Parkiran · Coral',
      index: 1,
    }),
    buildPlayerScooter(54.9, 7.55, Math.PI / 2, {
      bodyColor: 0x10b981,
      label: 'Skuter Parkiran · Mint',
      index: 2,
    }),
    buildPlayerScooter(41.0, 7.6, 0, {
      bodyColor: 0xf59e0b,
      label: 'Skuter Parkiran · Amber',
      index: 3,
    }),
  ];
  scooters.forEach((sc) => {
    group.add(sc.group);
    scooterInteractables.push(sc.interactTarget);
  });

  // Taman Sriwedari Mini (relocated neatly behind Minimarket so Rumah Mbak IT has full backyard room)
  const tamanPendopo = new THREE.Group();
  tamanPendopo.position.set(12.2, -0.01, 36.2);
  const pendopoPlatform = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 4.4), concreteCurbMat);
  pendopoPlatform.position.y = 0.14;
  for (const px of [-1.75, 1.75]) {
    for (const pz of [-1.75, 1.75]) {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.4, 8), teakMat);
      pCol.position.set(px, 1.4, pz);
      pCol.castShadow = true;
      tamanPendopo.add(pCol);
    }
  }
  const pendopoRoof = buildJogloRoof(4.6, 4.6, 2.65, 1.0, 1.0, gentengMat, teakMat, brassMat);
  tamanPendopo.add(pendopoPlatform, pendopoRoof);
  group.add(tamanPendopo);
  registerBox(9.9, 14.5, 33.9, 38.5);

  // Tugu Monument positioned neatly in pocket garden between House (x=24.0) & Galeri Batik (x=27.5)
  const tugu = new THREE.Group();
  tugu.position.set(25.7, -0.01, 26.8);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), concreteCurbMat);
  tBase.position.y = 0.22;
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 3.1, 8), creamStone);
  tShaft.position.y = 1.95;
  tShaft.castShadow = true;
  const tFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.4 })
  );
  tFlame.position.y = 3.72;
  tugu.add(tBase, tShaft, tFlame);
  group.add(tugu);
  registerBox(24.9, 26.5, 26.0, 27.6);

  // Lush Green Grass Median / Verge Strips lining Jalan Slamet Riyadi (clean vibrant green curb borders)
  const grassVergeMat = new THREE.MeshStandardMaterial({ color: 0x73bc43, roughness: 0.82 });
  for (const seg of [
    { x: -16.5, len: 6.2, z: 12.1 },
    { x: -3.5, len: 12.0, z: 12.1 },
    { x: 28.0, len: 26.0, z: 12.1 },
    { x: 64.0, len: 22.0, z: 12.1 },
    { x: -3.5, len: 12.0, z: 20.85 },
    { x: 28.0, len: 30.0, z: 20.85 },
    { x: 63.0, len: 22.0, z: 20.85 },
  ]) {
    const verge = new THREE.Mesh(new THREE.BoxGeometry(seg.len, 0.08, 0.55), grassVergeMat);
    verge.position.set(seg.x, 0.02, seg.z);
    verge.receiveShadow = true;
    group.add(verge);
  }

  group.add(
    buildSoloShophouseOrTower({
      x: 32.5,
      z: 29.8,
      w: 9.6,
      d: 7.6,
      h: 7.2,
      wallColor: '#f2b595',
      wingColor: '#f5f2eb',
      frameColor: '#5d9fb8',
      cols: 4,
      rows: 3,
      gentengMat,
      teakMat,
      brassMat,
      maxAnisotropy,
      modernFlat: true,
      signText: 'GALERI BATIK NUSANTARA',
      signBg: '#1e4e68',
      signAccent: '#fbbf24',
      facingNorth: true,
    })
  );
  registerBox(27.5, 37.5, 25.8, 33.8);

  // Apartemen Karyawan (x = 48.0, z = 31.2 — right across Jalan Slamet Riyadi from Employee Parking Lot)
  group.add(buildApartemenKaryawan(48.0, 31.2, gentengMat, teakMat, brassMat, maxAnisotropy));
  registerBox(39.4, 56.6, 25.6, 37.0);

  // 8. West Side across Avenue (Hotel Kusuma Modern Glass Twin-Tower, Wisma Solo Raya & Coral Block)
  group.add(buildHotelSolo(-42.4, -1.0, gentengMat, teakMat, brassMat, maxAnisotropy));
  registerBox(-47.4, -37.2, -8.3, 6.3);

  group.add(
    buildSoloShophouseOrTower({
      x: -42.4,
      z: 27.5,
      w: 9.8,
      d: 10.2,
      h: 11.4,
      wallColor: '#f5f2eb',
      wingColor: '#f2b595',
      frameColor: '#5d9fb8',
      cols: 4,
      rows: 4,
      gentengMat,
      teakMat,
      brassMat,
      maxAnisotropy,
      modernFlat: true,
      signText: 'WISMA NUSANTARA',
      signBg: '#1e4e68',
      signAccent: '#f59e0b',
      facingNorth: true,
    })
  );
  registerBox(-47.4, -37.4, 22.2, 32.8);

  group.add(
    buildSoloShophouseOrTower({
      x: -42.4,
      z: -18.5,
      w: 9.8,
      d: 10.6,
      h: 13.8,
      wallColor: '#d96c4f',
      wingColor: '#f4f1ea',
      frameColor: '#e2e8f0',
      cols: 4,
      rows: 5,
      gentengMat,
      teakMat,
      brassMat,
      maxAnisotropy,
      modernFlat: true,
    })
  );
  registerBox(-47.4, -37.4, -24.0, -13.0);

  // 9. East Side Civic Buildings (Balai Kota Solo East of Parking Lot & Rumah Solo Far East)
  group.add(buildBalaiKotaSolo(71.5, -1.5, gentengMat, teakMat, brassMat, maxAnisotropy));
  registerBox(66.2, 76.8, -8.0, 5.0);

  group.add(buildRumahWargaSolo(63.5, 30.0, 0xf1e7d6, gentengMat, teakMat, true));
  registerBox(59.5, 67.5, 25.8, 33.2);

  // 10. Multi-Tier Urban Cityscape Across North, South, East & West Edges (No Empty Horizon!)
  const skylineSpecs: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    c: string;
    wing?: string;
    frame: string;
    cols: number;
    rows: number;
    curtain?: boolean;
    coping?: number;
    signText?: string;
    facingNorth?: boolean;
  }> = [
    // Tier 1 North Towers (just North of campus)
    { x: -18, z: -21, w: 10.6, d: 8.2, h: 15.2, c: '#d96c4f', frame: '#f8fafc', cols: 3, rows: 5, coping: 0xf5f2eb },
    { x: -3, z: -23, w: 12.6, d: 9.2, h: 19.6, c: '#1e6175', wing: '#5da3b3', frame: '#13404f', cols: 4, rows: 7, curtain: true, coping: 0xdbeafe },
    { x: 12, z: -21, w: 10.2, d: 8.0, h: 11.2, c: '#f2a73b', frame: '#f8fafc', cols: 3, rows: 3, coping: 0xfef3c7 },
    { x: 26, z: -23, w: 11.4, d: 8.8, h: 17.8, c: '#236b80', frame: '#13404f', cols: 4, rows: 6, curtain: true, coping: 0xd98757 },
    { x: 43, z: -22, w: 13.8, d: 9.0, h: 15.4, c: '#f5f2eb', wing: '#f2b595', frame: '#7bbad2', cols: 4, rows: 5, coping: 0xf8fafc },
    { x: 64, z: -21, w: 11.6, d: 8.4, h: 14.2, c: '#e07658', wing: '#f4f1ea', frame: '#f1f5f9', cols: 3, rows: 5, coping: 0xf8fafc },

    // Tier 2 North Boulevard Towers (across Jl. Adi Sucipto, z = -47..-50)
    { x: -64, z: -47, w: 13.0, d: 10.0, h: 16.5, c: '#f2b595', wing: '#f4f1ea', frame: '#5d9fb8', cols: 4, rows: 5, coping: 0xf8fafc },
    { x: -42, z: -48, w: 12.5, d: 10.0, h: 21.0, c: '#1f657a', frame: '#13404f', cols: 4, rows: 7, curtain: true, coping: 0xdbeafe, signText: 'GRAHA ADI SUCIPTO' },
    { x: -16, z: -48, w: 13.5, d: 10.2, h: 24.5, c: '#e07658', wing: '#f5f2eb', frame: '#f8fafc', cols: 4, rows: 8, coping: 0xfef3c7 },
    { x: 8, z: -49, w: 14.2, d: 10.6, h: 27.0, c: '#1a5a6e', wing: '#5da3b3', frame: '#13404f', cols: 5, rows: 9, curtain: true, coping: 0xdbeafe, signText: 'MENARA SOLO RAYA' },
    { x: 32, z: -48, w: 12.8, d: 9.8, h: 19.5, c: '#f4f1ea', frame: '#5d9fb8', cols: 4, rows: 6, coping: 0xd98757 },
    { x: 56, z: -48, w: 13.2, d: 10.2, h: 23.0, c: '#f2a73b', wing: '#f5f2eb', frame: '#f8fafc', cols: 4, rows: 7, coping: 0xfef3c7 },
    { x: 95, z: -48, w: 12.6, d: 9.6, h: 18.8, c: '#236b80', frame: '#13404f', cols: 4, rows: 6, curtain: true, coping: 0xf8fafc },

    // Tier 3 Deep North High-Rises (z = -69..-74)
    { x: -50, z: -70, w: 15.0, d: 11.0, h: 26.0, c: '#22657a', frame: '#13404f', cols: 5, rows: 9, curtain: true, coping: 0xdbeafe },
    { x: -20, z: -72, w: 16.0, d: 11.5, h: 32.0, c: '#f5f2eb', wing: '#5da3b3', frame: '#5d9fb8', cols: 5, rows: 10, coping: 0xd98757 },
    { x: 12, z: -73, w: 15.5, d: 11.0, h: 35.0, c: '#164e63', frame: '#0f2f3d', cols: 5, rows: 11, curtain: true, coping: 0xdbeafe },
    { x: 44, z: -71, w: 14.5, d: 11.0, h: 29.0, c: '#d96c4f', wing: '#f4f1ea', frame: '#f8fafc', cols: 5, rows: 9, coping: 0xfef3c7 },
    { x: 76, z: -70, w: 15.0, d: 11.0, h: 25.0, c: '#236b80', frame: '#13404f', cols: 5, rows: 8, curtain: true, coping: 0xdbeafe },
    { x: 132, z: -56, w: 14.0, d: 10.5, h: 22.0, c: '#f2b595', frame: '#f8fafc', cols: 4, rows: 7, coping: 0xf8fafc },

    // East District before River (x = 95) & Across River Bridge (x = 128..146)
    { x: 95, z: -15, w: 10.6, d: 11.5, h: 16.4, c: '#1f657a', wing: '#f4f1ea', frame: '#13404f', cols: 4, rows: 5, curtain: true, coping: 0xdbeafe, signText: 'BANK SOLO SENTRA' },
    { x: 95, z: 2.5, w: 10.8, d: 13.0, h: 12.2, c: '#f4f1ea', wing: '#e07658', frame: '#5d9fb8', cols: 4, rows: 4, coping: 0xd98757, signText: 'GRAHA WISATA SOLO' },
    { x: 95, z: 29.5, w: 10.8, d: 10.8, h: 14.8, c: '#d96c4f', wing: '#f5f2eb', frame: '#f8fafc', cols: 4, rows: 5, coping: 0xfef3c7, signText: 'SOLO TRADE CENTER', facingNorth: true },
    { x: 95, z: 60.0, w: 11.0, d: 10.6, h: 13.6, c: '#236b80', frame: '#13404f', cols: 4, rows: 4, curtain: true, coping: 0xdbeafe, facingNorth: true },
    { x: 127, z: -16, w: 12.0, d: 12.0, h: 18.0, c: '#f5f2eb', wing: '#f2b595', frame: '#5d9fb8', cols: 4, rows: 6, coping: 0xf8fafc },
    { x: 128, z: 3.0, w: 13.0, d: 13.0, h: 14.5, c: '#1f657a', frame: '#13404f', cols: 4, rows: 5, curtain: true, coping: 0xdbeafe, signText: 'KAMPUS TEKNOLOGI' },
    { x: 128, z: 30.0, w: 12.2, d: 11.0, h: 17.2, c: '#e07658', wing: '#f4f1ea', frame: '#f8fafc', cols: 4, rows: 6, coping: 0xfef3c7, facingNorth: true },
    { x: 128, z: 60.0, w: 12.5, d: 11.0, h: 20.5, c: '#236b80', wing: '#5da3b3', frame: '#13404f', cols: 4, rows: 7, curtain: true, coping: 0xdbeafe, facingNorth: true },
    { x: 148, z: -2.0, w: 13.5, d: 14.0, h: 23.0, c: '#f2a73b', wing: '#f5f2eb', frame: '#f8fafc', cols: 4, rows: 7, coping: 0xfef3c7 },
    { x: 148, z: 31.0, w: 13.0, d: 12.0, h: 19.5, c: '#1a5a6e', frame: '#13404f', cols: 4, rows: 6, curtain: true, coping: 0xdbeafe },

    // West District (x = -58..-84)
    { x: -58, z: -19, w: 11.4, d: 11.0, h: 16.0, c: '#1f657a', wing: '#5da3b3', frame: '#13404f', cols: 4, rows: 5, curtain: true, coping: 0xdbeafe },
    { x: -58, z: 2.0, w: 11.8, d: 13.6, h: 19.4, c: '#f5f2eb', wing: '#d96c4f', frame: '#5d9fb8', cols: 4, rows: 6, coping: 0xd98757, signText: 'GRAND SOLO MALL' },
    { x: -58, z: 29.0, w: 11.4, d: 11.2, h: 14.8, c: '#f2a73b', wing: '#f4f1ea', frame: '#f8fafc', cols: 4, rows: 5, coping: 0xfef3c7, facingNorth: true },
    { x: -58, z: 59.0, w: 11.8, d: 10.6, h: 17.5, c: '#236b80', frame: '#13404f', cols: 4, rows: 6, curtain: true, coping: 0xdbeafe, facingNorth: true },
    { x: -80, z: -14, w: 13.0, d: 12.0, h: 21.0, c: '#e07658', frame: '#f8fafc', cols: 4, rows: 7, coping: 0xf8fafc },
    { x: -80, z: 29.0, w: 12.6, d: 12.0, h: 18.2, c: '#1e6175', wing: '#f5f2eb', frame: '#13404f', cols: 4, rows: 6, curtain: true, coping: 0xdbeafe },

    // South District Commercial & Outer Skyline Row (z = 59..92)
    { x: -39, z: 60.0, w: 12.4, d: 11.0, h: 15.8, c: '#f2b595', wing: '#f4f1ea', frame: '#5d9fb8', cols: 4, rows: 5, coping: 0xf8fafc, signText: 'SOLO TECH HUB', facingNorth: true },
    { x: 58, z: 61.0, w: 12.6, d: 10.2, h: 13.4, c: '#f5f2eb', wing: '#f2a73b', frame: '#5d9fb8', cols: 4, rows: 4, coping: 0xfef3c7, signText: 'PERPUSTAKAAN KOTA', facingNorth: true },
    { x: -48, z: 86.0, w: 14.0, d: 11.0, h: 22.0, c: '#1f657a', frame: '#13404f', cols: 5, rows: 7, curtain: true, coping: 0xdbeafe, facingNorth: true },
    { x: -16, z: 88.0, w: 15.0, d: 11.5, h: 26.5, c: '#e07658', wing: '#f4f1ea', frame: '#f8fafc', cols: 5, rows: 8, coping: 0xfef3c7, facingNorth: true },
    { x: 16, z: 89.0, w: 15.5, d: 12.0, h: 29.0, c: '#164e63', wing: '#5da3b3', frame: '#13404f', cols: 5, rows: 9, curtain: true, coping: 0xdbeafe, facingNorth: true },
    { x: 48, z: 87.0, w: 14.5, d: 11.0, h: 24.0, c: '#f2b595', frame: '#5d9fb8', cols: 5, rows: 8, coping: 0xf8fafc, facingNorth: true },
    { x: 82, z: 86.0, w: 14.0, d: 11.0, h: 20.5, c: '#236b80', frame: '#13404f', cols: 5, rows: 7, curtain: true, coping: 0xd98757, facingNorth: true },
    { x: 128, z: 86.0, w: 13.5, d: 11.0, h: 18.0, c: '#d96c4f', wing: '#f5f2eb', frame: '#f8fafc', cols: 4, rows: 6, coping: 0xfef3c7, facingNorth: true },
  ];
  skylineSpecs.forEach((s) => {
    group.add(
      buildSoloShophouseOrTower({
        x: s.x,
        z: s.z,
        w: s.w,
        d: s.d,
        h: s.h,
        wallColor: s.c,
        wingColor: s.wing,
        frameColor: s.frame,
        cols: s.cols,
        rows: s.rows,
        curtainGlass: s.curtain,
        copingColor: s.coping,
        signText: s.signText,
        facingNorth: s.facingNorth,
        modernFlat: true,
        gentengMat,
        teakMat,
        brassMat,
        maxAnisotropy,
      })
    );
    registerBox(s.x - s.w / 2 - 0.3, s.x + s.w / 2 + 0.3, s.z - s.d / 2 - 0.3, s.z + s.d / 2 + 0.3);
  });

  // South District Cultural & Civic Anchors: Masjid Raya Kota, Alun-Alun Selatan & Rumah Joglo Cluster
  group.add(buildMasjidRayaSolo(-18.5, 62.5, gentengMat, teakMat, brassMat));
  group.add(buildAlunAlunAndSportsComplex(20.5, 64.5, paverMat, teakMat, gentengMat, brassMat));
  group.add(buildRumahJogloSolo(73.0, 61.5, gentengMat, teakMat, brassMat, maxAnisotropy));
  group.add(buildRumahWargaSolo(73.0, 72.5, 0xfef3c7, gentengMat, teakMat, true));
  group.add(buildRumahWargaSolo(-75.5, 59.0, 0xf1e7d6, gentengMat, teakMat, true));
  group.add(buildRumahWargaSolo(146.5, 59.0, 0xfef3c7, gentengMat, teakMat, true));

  // 360-Degree Layered Green Foothills & Iconic Mountains framing the horizon
  group.add(buildDistantHorizonMountains());

  // 11. Solo Heritage Street Lamps, Traffic Lights, Trees, Benches & Colorful Flower Planters
  const lampPositions: Array<{ x: number; z: number }> = [
    { x: -21.5, z: 11.75 },
    { x: -16.5, z: 11.75 },
    { x: -4.5, z: 11.75 },
    { x: 9.8, z: 11.75 },
    { x: 22.5, z: 11.75 },
    { x: 35.5, z: 11.75 },
    { x: 59.5, z: 11.75 },
    { x: 76.5, z: 11.75 },
    { x: 94.5, z: 11.75 },
    { x: -42.0, z: 11.75 },
    { x: -62.0, z: 11.75 },
    { x: -15.5, z: 21.05 },
    { x: 2.5, z: 21.05 },
    { x: 16.0, z: 21.05 },
    { x: 26.5, z: 21.05 },
    { x: 38.5, z: 21.05 },
    { x: 56.5, z: 21.05 },
    { x: 75.0, z: 21.05 },
    { x: 94.5, z: 21.05 },
    { x: -42.0, z: 21.05 },
    { x: -62.0, z: 21.05 },
  ];
  lampPositions.forEach((lp) => {
    group.add(buildSoloStreetLamp(lp.x, lp.z, streetLampMat));
    registerBox(lp.x - 0.28, lp.x + 0.28, lp.z - 0.28, lp.z + 0.28);
  });

  // Pooled warm streetlights along Jalan Slamet Riyadi & outside Rumah Mbak IT (activated at dusk/night)
  for (const [lx, lz] of [
    [-16.5, 16.5],
    [0, 16.5],
    [16.0, 16.5],
    [24.5, 22.8],
    [42.0, 16.5],
  ] as const) {
    const pLight = new THREE.PointLight(0xfde68a, 0, 24, 1.35);
    pLight.position.set(lx, 4.1, lz);
    group.add(pLight);
    nightStreetLights.push(pLight);
  }

  group.add(buildTrafficLight(-25.4, 11.6, Math.PI));
  group.add(buildTrafficLight(-34.4, 21.2, 0));
  group.add(buildTrafficLight(79.6, 11.6, Math.PI));
  group.add(buildTrafficLight(88.4, 21.2, 0));
  registerBox(-25.7, -25.1, 11.3, 11.9);
  registerBox(-34.7, -34.1, 20.9, 21.5);
  registerBox(79.3, 79.9, 11.3, 11.9);
  registerBox(88.1, 88.7, 20.9, 21.5);

  const treePlacements = [
    { x: -24.5, z: -6.8, s: 1.02, t: 3 }, // Royal Palm near coffee shop
    { x: -24.5, z: 6.4, s: 0.96, t: 1 },  // Tabebuia Sakura near West courtyard
    { x: 63.2, z: -5.2, s: 1.08, t: 2 },  // Cemara near parking NE
    { x: 63.2, z: 7.5, s: 0.98, t: 4 },   // Ketapang Kencana near parking SE
    { x: -7.5, z: 24.4, s: 1.04, t: 0 },  // Trembesi shade tree by Museum
    { x: 26.2, z: 24.4, s: 1.0, t: 1 },   // Tabebuia beside House & Tugu
    { x: 39.2, z: 24.4, s: 0.98, t: 3 },  // Royal Palm by Apartemen
    { x: 57.5, z: 24.4, s: 1.04, t: 2 },  // Cemara east of Apartemen
    { x: -10.5, z: -10.4, s: 1.05, t: 1 }, // Tabebuia rear north
    { x: 5.5, z: -10.4, s: 1.08, t: 0 },   // Trembesi rear north
    { x: 21.5, z: -10.4, s: 1.0, t: 4 },   // Ketapang rear north
  ];
  treePlacements.forEach((tp) => {
    group.add(buildStylizedTree(tp.x, tp.z, tp.s, tp.t));
    registerBox(tp.x - 0.55, tp.x + 0.55, tp.z - 0.55, tp.z + 0.55);
  });

  const flowerPlanters = [
    { x: -14.5, z: 8.15, w: 1.7, seed: 0 },
    { x: -9.5, z: 8.15, w: 1.7, seed: 2 },
    { x: 28.5, z: 8.15, w: 2.2, seed: 3 },
    { x: -24.2, z: 2.6, w: 2.0, seed: 4 },
    { x: -21.0, z: 6.2, w: 1.8, seed: 5 },
    { x: 25.4, z: 23.8, w: 1.8, seed: 2 },
    { x: 42.2, z: 24.2, w: 2.4, seed: 0 },
    { x: 53.8, z: 24.2, w: 2.4, seed: 3 },
  ];
  flowerPlanters.forEach((fp) => {
    group.add(buildOutdoorFlowerPlanter(fp.x, fp.z, fp.w, fp.seed));
    registerBox(fp.x - fp.w / 2 - 0.08, fp.x + fp.w / 2 + 0.08, fp.z - 0.35, fp.z + 0.35);
  });

  const parkBenches = [
    { x: -21.8, z: 3.6, rotY: 0 },
    { x: 15.0, z: 24.1, rotY: 0 },
    { x: 25.8, z: 29.4, rotY: -Math.PI / 2 },
    { x: 43.2, z: 22.8, rotY: 0 },
    { x: 52.8, z: 22.8, rotY: 0 },
  ];
  parkBenches.forEach((pb) => {
    group.add(buildParkBench(pb.x, pb.z, pb.rotY));
    const rotated = Math.abs(Math.sin(pb.rotY)) > 0.65;
    if (rotated) {
      registerBox(pb.x - 0.45, pb.x + 0.45, pb.z - 0.85, pb.z + 0.85);
    } else {
      registerBox(pb.x - 0.85, pb.x + 0.85, pb.z - 0.45, pb.z + 0.45);
    }
  });

  // 12. Taman Kota di Setiap Sudut yang Masih Kosong (SW, SE, NE & NW Corners)
  const cornerParks: CornerParkSpec[] = [
    // A. Taman Sudut Barat Daya (SW Corner across Jl. Slamet Riyadi, beside Solo Museum & West Ave)
    {
      cx: -21.2,
      cz: 28.9,
      w: 8.2,
      d: 8.4,
      feature: 'fountain',
      pathAxis: 'cross',
      trees: [
        { dx: -3.1, dz: -3.1, s: 1.02, t: 1 },
        { dx: 3.1, dz: 3.1, s: 0.98, t: 4 },
      ],
      benches: [
        { dx: 0, dz: -2.4, rotY: 0 },
        { dx: -2.4, dz: 0, rotY: Math.PI / 2 },
        { dx: 2.4, dz: 0, rotY: -Math.PI / 2 },
      ],
      planters: [
        { dx: 2.5, dz: -3.2, w: 2.2, seed: 1 },
        { dx: -2.1, dz: 3.6, w: 2.0, seed: 3 },
        { dx: 2.1, dz: 3.6, w: 2.0, seed: 5 },
      ],
      lamps: [
        { dx: -1.35, dz: -3.45, tall: true },
        { dx: 1.4, dz: 2.2 },
        { dx: -1.4, dz: 2.2 },
      ],
    },
    // B. Taman Sudut Tenggara Kampus (East of Employee Parking Lot, South of Balai Kota Solo)
    {
      cx: 70.2,
      cz: 8.6,
      w: 10.4,
      d: 5.8,
      feature: 'pergola',
      pathAxis: 'ew',
      trees: [
        { dx: -4.1, dz: -1.8, s: 1.04, t: 1 },
        { dx: 4.1, dz: 1.8, s: 0.96, t: 3 },
      ],
      benches: [
        { dx: -2.8, dz: 1.6, rotY: Math.PI },
        { dx: 2.8, dz: 1.6, rotY: Math.PI },
      ],
      planters: [
        { dx: -2.8, dz: -2.2, w: 2.2, seed: 0 },
        { dx: 2.8, dz: -2.2, w: 2.2, seed: 4 },
      ],
      lamps: [
        { dx: -4.3, dz: 2.0, tall: true },
        { dx: 1.7, dz: 1.9 },
        { dx: -1.7, dz: -1.9 },
      ],
    },
    // C. Taman Sudut Tenggara Seberang Jalan (Far SE Corner East of Rumah Warga Solo)
    {
      cx: 72.8,
      cz: 27.6,
      w: 8.8,
      d: 10.4,
      feature: 'fountain',
      pathAxis: 'cross',
      trees: [
        { dx: -3.2, dz: -3.8, s: 1.05, t: 2 },
        { dx: 3.2, dz: 3.8, s: 1.02, t: 0 },
      ],
      benches: [
        { dx: 0, dz: -2.6, rotY: 0 },
        { dx: 0, dz: 2.6, rotY: Math.PI },
      ],
      planters: [
        { dx: -2.5, dz: -1.6, w: 1.8, rotY: Math.PI / 2, seed: 2 },
        { dx: 2.5, dz: 1.6, w: 1.8, rotY: Math.PI / 2, seed: 5 },
      ],
      lamps: [
        { dx: -1.4, dz: -4.3, tall: true },
        { dx: 1.5, dz: 1.7 },
        { dx: -1.5, dz: 1.7 },
      ],
    },
    // D. Taman Sudut Timur Laut (NE Corner behind Employee Parking Lot)
    {
      cx: 54.8,
      cz: -13.7,
      w: 12.2,
      d: 5.0,
      feature: 'pergola',
      pathAxis: 'ew',
      trees: [
        { dx: -4.8, dz: -1.4, s: 1.02, t: 0 },
        { dx: 4.8, dz: 1.4, s: 0.98, t: 3 },
      ],
      benches: [
        { dx: -3.2, dz: 0, rotY: Math.PI / 2 },
        { dx: 3.2, dz: 0, rotY: -Math.PI / 2 },
      ],
      planters: [
        { dx: -2.6, dz: -1.8, w: 2.2, seed: 1 },
        { dx: 2.6, dz: -1.8, w: 2.2, seed: 3 },
        { dx: -2.6, dz: 1.8, w: 2.2, seed: 4 },
        { dx: 2.6, dz: 1.8, w: 2.2, seed: 2 },
      ],
      lamps: [
        { dx: 0, dz: -2.0, tall: true },
        { dx: -2.1, dz: 1.2 },
        { dx: 2.1, dz: 1.2 },
      ],
    },
    // E. Taman Sudut Barat Laut Kampus (NW Corner behind Senja Kopi & Office Wing)
    {
      cx: -20.5,
      cz: -12.7,
      w: 9.4,
      d: 5.8,
      feature: 'pergola',
      pathAxis: 'cross',
      trees: [
        { dx: -3.7, dz: -1.8, s: 1.04, t: 1 },
        { dx: 3.7, dz: 1.8, s: 0.95, t: 2 },
      ],
      benches: [
        { dx: 2.5, dz: 1.6, rotY: Math.PI },
        { dx: -2.5, dz: 1.6, rotY: Math.PI },
      ],
      planters: [
        { dx: -2.2, dz: -2.2, w: 2.0, seed: 0 },
        { dx: 2.2, dz: -2.2, w: 2.0, seed: 5 },
      ],
      lamps: [
        { dx: 3.9, dz: 2.0, tall: true },
        { dx: -1.6, dz: -1.8 },
        { dx: 1.6, dz: -1.8 },
      ],
    },
    // F. Taman Sudut Simpang Barat Laut (NW Intersection beside Hotel Solo & West Ave)
    {
      cx: -42.4,
      cz: 9.2,
      w: 8.8,
      d: 4.5,
      feature: 'fountain',
      pathAxis: 'ew',
      trees: [
        { dx: -3.4, dz: -1.2, s: 0.98, t: 4 },
        { dx: 3.4, dz: 1.2, s: 0.94, t: 1 },
      ],
      benches: [
        { dx: -2.3, dz: 0, rotY: Math.PI / 2 },
        { dx: 2.3, dz: 0, rotY: -Math.PI / 2 },
      ],
      planters: [
        { dx: 2.1, dz: 1.6, w: 2.0, seed: 3 },
        { dx: -2.1, dz: 1.6, w: 2.0, seed: 1 },
      ],
      lamps: [
        { dx: 3.8, dz: 1.6, tall: true },
        { dx: 0, dz: -1.7 },
      ],
    },
  ];

  cornerParks.forEach((parkSpec) => {
    group.add(buildCornerPark(parkSpec, teakMat, paverMat, grassMat, registerBox, streetLampMat));
  });

  // Instanced Lush Boulevard Trees, Riverbank Trees & Outer Urban Forest (well-spaced & multi-species)
  const instancedTreeSpecs: Array<{ x: number; z: number; s: number; tint: number; species: number }> = [];
  let treeSeed = 0;
  const addTree = (x: number, z: number, s = 1.0) => {
    // Enforce >= 8.5m minimum spacing between instanced trees so they never clump together
    for (const existing of instancedTreeSpecs) {
      if (Math.hypot(existing.x - x, existing.z - z) < 8.5) return;
    }
    const idx = treeSeed++;
    instancedTreeSpecs.push({ x, z, s, tint: idx % 4, species: (idx + Math.abs(Math.round(x + z))) % 4 });
  };

  // Boulevards along Jl. Slamet Riyadi (West & East extensions, wide 20m rhythm)
  for (let x = -110; x <= -44; x += 20) {
    addTree(x, 10.6, 0.96 + ((x * -1) % 3) * 0.1);
    addTree(x + 9, 22.3, 0.94 + ((x * -1) % 4) * 0.08);
  }
  for (let x = 124; x <= 168; x += 20) {
    addTree(x, 10.6, 1.04);
    addTree(x + 10, 22.3, 0.98);
  }
  for (let x = -96; x <= 148; x += 22) {
    if (Math.abs(x - -29.6) > 7 && Math.abs(x - 84.0) > 7 && Math.abs(x - 111.0) > 10) {
      addTree(x, 40.3, 1.05);
      addTree(x + 11, 50.8, 0.98);
      addTree(x + 5, -29.6, 1.04);
      addTree(x - 6, -39.5, 1.08);
    }
  }
  // Riverbank Promenade Trees on both sides of Kali Bengawan
  for (let z = -88; z <= 94; z += 18) {
    if (Math.abs(z - 16.4) < 7 || Math.abs(z - 45.5) < 7 || Math.abs(z - -34.5) < 7) continue;
    addTree(101.6, z, 1.06);
    addTree(120.4, z + 9, 1.12);
  }
  // West & East Avenue Lining Trees (skipping core corner parks)
  for (let z = -86; z <= 90; z += 22) {
    if (Math.abs(z - 16.4) < 8 || Math.abs(z - 45.5) < 8 || Math.abs(z - -34.5) < 8) continue;
    if (z < -4 || z > 24) addTree(-36.4, z, 1.04);
    if (z < 2 || z > 35) addTree(78.8, z, 1.02);
    addTree(89.2, z + 10, 1.06);
  }
  // Outer Perimeter Woodland Groves framing North, South, East & West city outskirts
  for (let gx = -124; gx <= 166; gx += 26) {
    addTree(gx, -88 + ((gx * 7) % 9), 1.32);
    addTree(gx + 13, -106 + ((gx * 5) % 10), 1.52);
    addTree(gx + 6, 102 + ((gx * 3) % 9), 1.38);
    addTree(gx - 10, 120 + ((gx * 11) % 10), 1.55);
  }
  for (let gz = -84; gz <= 96; gz += 24) {
    addTree(-104 + ((gz * 5) % 8), gz, 1.35);
    addTree(-124 + ((gz * 7) % 10), gz + 12, 1.52);
    addTree(168 + ((gz * 3) % 8), gz, 1.4);
    addTree(188 + ((gz * 9) % 10), gz - 10, 1.56);
  }
  group.add(buildInstancedCityTrees(instancedTreeSpecs));

  // 13. Outdoor Human Activities: Pameran Lukisan Solo, Bazar UMKM Solo & Strolling Pedestrians
  group.add(buildArtExhibitionZone(teakMat, brassMat, maxAnisotropy, registerBox, idleHumans));
  group.add(buildUmkmBazaarZone(teakMat, maxAnisotropy, registerBox, idleHumans));
  group.add(buildOutdoorActivityPeople(registerBox, walkers, idleHumans));

  return {
    group,
    obstacles,
    cars,
    walkers,
    idleHumans,
    minimarketInteractables,
    homeInteractables,
    homeDoorInteractables,
    homeDoors: houseBuilt.homeDoors,
    houseRoofGroup: houseBuilt.houseRoofGroup,
    houseSouthWallGroup: houseBuilt.houseSouthWallGroup,
    houseExtras: houseBuilt.houseExtras,
    scooters,
    scooterInteractables,
    streetLampMat,
    houseLights: houseBuilt.houseLights,
    nightStreetLights,
  };
}
