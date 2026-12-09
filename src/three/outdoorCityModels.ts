import * as THREE from 'three';

export interface OutdoorObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface OutdoorCityRefs {
  group: THREE.Group;
  obstacles: OutdoorObstacleBox[];
  update: (dt: number, elapsed: number) => void;
}

interface TrafficCarEntry {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  speed: number;
  dir: 1 | -1;
  laneZ: number;
  wheelRadius: number;
  baseY: number;
  phase: number;
}

const FLOWER_COLORS = [0xf43f5e, 0xf59e0b, 0xec4899, 0x38bdf8, 0xa855f7, 0xfacc15];

function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2d333f';
  ctx.fillRect(0, 0, 256, 256);

  // Deterministic speckled mineral grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = Math.floor(rand() * 256);
    const y = Math.floor(rand() * 256);
    const shade = 34 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx.fillRect(x, y, rand() > 0.7 ? 2 : 1, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSidewalkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cfd8e3';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#b4c0cf';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.fillStyle = '#dce4ee';
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      if ((gx + gy) % 2 === 0) {
        ctx.fillRect(gx * 64 + 3, gy * 64 + 3, 58, 58);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 14, 128);
  ctx.fillRect(498, 0, 14, 128);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 8, 476, 112);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 46 : 64);

  if (subtitle) {
    ctx.fillStyle = accentHex;
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(subtitle, 256, 92);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBuildingWindowTexture(
  wallHex: string,
  glassDarkHex: string,
  glassLitHex: string,
  cols: number,
  rows: number,
  seedInit: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 512, 512);

  let seed = seedInit;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const cellW = 512 / cols;
  const cellH = 512 / rows;
  const padX = cellW * 0.16;
  const padY = cellH * 0.18;

  for (let r = 0; r < rows; r++) {
    // subtle floor cornice stripe
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(0, r * cellH, 512, 3);
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + padX;
      const wy = r * cellH + padY;
      const ww = cellW - padX * 2;
      const wh = cellH - padY * 2;

      const roll = rand();
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (roll > 0.62) {
        grad.addColorStop(0, glassLitHex);
        grad.addColorStop(1, '#fde68a');
      } else if (roll > 0.28) {
        grad.addColorStop(0, '#7dd3fc');
        grad.addColorStop(1, glassDarkHex);
      } else {
        grad.addColorStop(0, glassDarkHex);
        grad.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // crisp mullion highlight
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(wx, wy, ww, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface VehicleBuildOptions {
  bodyHex: number;
  kind: 'sedan' | 'suv' | 'van';
}

function buildCompositeVehicle(
  opts: VehicleBuildOptions,
  shared: {
    tireMat: THREE.Material;
    rimMat: THREE.Material;
    glassMat: THREE.Material;
    bumperMat: THREE.Material;
    headlightMat: THREE.Material;
    taillightMat: THREE.Material;
  }
): { group: THREE.Group; wheels: THREE.Mesh[]; wheelRadius: number } {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: opts.bodyHex,
    roughness: 0.32,
    metalness: 0.45,
  });

  const isVan = opts.kind === 'van';
  const isSuv = opts.kind === 'suv';
  const length = isVan ? 4.35 : isSuv ? 4.1 : 3.9;
  const width = isVan ? 1.72 : 1.66;
  const lowerH = isVan ? 0.85 : 0.56;
  const wheelRadius = isVan ? 0.32 : 0.29;
  const clearance = wheelRadius * 0.72;

  // 1. Lower Body Hull
  const lowerBody = new THREE.Mesh(
    new THREE.BoxGeometry(length, lowerH, width),
    bodyMat
  );
  lowerBody.position.y = clearance + lowerH * 0.5;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  // 2. Front & Rear Bumpers
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.2, width * 0.98),
    shared.bumperMat
  );
  frontBumper.position.set(length * 0.5 + 0.03, clearance + 0.14, 0);
  const rearBumper = frontBumper.clone();
  rearBumper.position.x = -length * 0.5 - 0.03;
  group.add(frontBumper, rearBumper);

  // 3. Upper Cabin & Tinted Windows
  const cabinLen = isVan ? length * 0.78 : isSuv ? length * 0.56 : length * 0.48;
  const cabinH = isVan ? 0.62 : 0.48;
  const cabinX = isVan ? -0.18 : -0.15;
  const cabinY = clearance + lowerH + cabinH * 0.5 - 0.02;

  const cabinCore = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLen, cabinH, width * 0.88),
    bodyMat
  );
  cabinCore.position.set(cabinX, cabinY, 0);
  cabinCore.castShadow = true;
  group.add(cabinCore);

  const windowBand = new THREE.Mesh(
    new THREE.BoxGeometry(cabinLen + 0.04, cabinH * 0.68, width * 0.9),
    shared.glassMat
  );
  windowBand.position.set(cabinX, cabinY + 0.02, 0);
  group.add(windowBand);

  // Roof accent rack for SUV/Van
  if (isVan || isSuv) {
    const roofCap = new THREE.Mesh(
      new THREE.BoxGeometry(cabinLen * 0.88, 0.05, width * 0.72),
      shared.bumperMat
    );
    roofCap.position.set(cabinX, cabinY + cabinH * 0.5 + 0.02, 0);
    group.add(roofCap);
  }

  // 4. Headlights (+X front) & Taillights (-X rear)
  const lightZ = width * 0.34;
  for (const side of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.26), shared.headlightMat);
    hl.position.set(length * 0.5 + 0.01, clearance + lowerH * 0.62, side * lightZ);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.26), shared.taillightMat);
    tl.position.set(-length * 0.5 - 0.01, clearance + lowerH * 0.62, side * lightZ);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.14), shared.bumperMat);
    mirror.position.set(cabinX + cabinLen * 0.45, clearance + lowerH + 0.08, side * (width * 0.5 + 0.05));
    group.add(hl, tl, mirror);
  }

  // 5. Four Wheels + Alloy Rims (pivoted along Z axis so wheel rolls on X movement)
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.2, 18);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.56, wheelRadius * 0.56, 0.215, 12);
  rimGeo.rotateX(Math.PI / 2);

  const axleX = length * 0.31;
  const trackZ = width * 0.48;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wheel = new THREE.Mesh(wheelGeo, shared.tireMat);
      wheel.position.set(sx * axleX, wheelRadius, sz * trackZ);
      wheel.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, shared.rimMat);
      wheel.add(rim);
      group.add(wheel);
      wheels.push(wheel);
    }
  }

  return { group, wheels, wheelRadius };
}

function buildDeciduousTree(
  scale: number,
  trunkMat: THREE.Material,
  foliageMatA: THREE.Material,
  foliageMatB: THREE.Material
): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 2.2 * scale, 10),
    trunkMat
  );
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * scale, 1), foliageMatA);
  crown1.position.set(0, 2.75 * scale, 0);
  crown1.scale.set(1.08, 0.92, 1.04);
  crown1.castShadow = true;

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86 * scale, 1), foliageMatB);
  crown2.position.set(-0.55 * scale, 2.35 * scale, 0.35 * scale);
  crown2.castShadow = true;

  const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 * scale, 1), foliageMatB);
  crown3.position.set(0.58 * scale, 2.42 * scale, -0.3 * scale);
  crown3.castShadow = true;

  const planterRing = new THREE.Mesh(
    new THREE.BoxGeometry(1.1 * scale, 0.16, 1.1 * scale),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 })
  );
  planterRing.position.y = 0.08;
  planterRing.receiveShadow = true;

  tree.add(planterRing, trunk, crown1, crown2, crown3);
  return tree;
}

function buildStreetLamp(poleMat: THREE.Material, glowMat: THREE.Material): THREE.Group {
  const lamp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.35, 10), poleMat);
  base.position.y = 0.175;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.4, 10), poleMat);
  pole.position.y = 2.35;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.15), poleMat);
  arm.position.set(0, 4.5, 0.48);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.56), poleMat);
  head.position.set(0, 4.48, 0.96);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.44), glowMat);
  bulb.position.set(0, 4.43, 0.96);
  lamp.add(base, pole, arm, head, bulb);
  return lamp;
}

function buildStreetPlanterBox(
  length: number,
  seedOffset: number,
  stoneMat: THREE.Material,
  soilMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const box = new THREE.Group();
  const trough = new THREE.Mesh(new THREE.BoxGeometry(length, 0.42, 0.72), stoneMat);
  trough.position.y = 0.21;
  trough.castShadow = true;
  trough.receiveShadow = true;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(length - 0.12, 0.08, 0.6), soilMat);
  soil.position.y = 0.41;
  box.add(trough, soil);

  const count = Math.max(3, Math.floor(length / 0.46));
  const petalGeo = new THREE.SphereGeometry(0.065, 6, 6);
  const centerGeo = new THREE.SphereGeometry(0.045, 6, 6);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 });
  const bushGeo = new THREE.DodecahedronGeometry(0.17, 0);

  for (let i = 0; i < count; i++) {
    const px = -length * 0.42 + (i / Math.max(1, count - 1)) * length * 0.84;
    const pz = (i % 2 === 0 ? 1 : -1) * 0.1;
    const bush = new THREE.Mesh(bushGeo, leafMat);
    bush.position.set(px, 0.53, pz);
    bush.scale.set(1.1, 0.85, 1.0);
    box.add(bush);

    const flowerHex = FLOWER_COLORS[(i + seedOffset) % FLOWER_COLORS.length];
    const petalMat = new THREE.MeshStandardMaterial({ color: flowerHex, roughness: 0.42 });
    const fCenter = new THREE.Mesh(centerGeo, centerMat);
    fCenter.position.set(px, 0.67, pz);
    box.add(fCenter);
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(px + Math.cos(a) * 0.065, 0.66, pz + Math.sin(a) * 0.065);
      box.add(petal);
    }
  }

  return box;
}

function buildCityTower(options: {
  width: number;
  depth: number;
  height: number;
  wallHex: string;
  podiumHex: number;
  roofHex: number;
  accentHex: number;
  glassDarkHex: string;
  glassLitHex: string;
  cols: number;
  rows: number;
  seed: number;
  label?: string;
  labelColor?: string;
  maxAnisotropy: number;
}): THREE.Group {
  const {
    width,
    depth,
    height,
    wallHex,
    podiumHex,
    roofHex,
    accentHex,
    glassDarkHex,
    glassLitHex,
    cols,
    rows,
    seed,
    label,
    labelColor = '#38bdf8',
    maxAnisotropy,
  } = options;

  const tower = new THREE.Group();
  const podiumH = Math.min(3.2, height * 0.22);
  const bodyH = Math.max(4, height - podiumH);

  // 1. Ground-floor retail/lobby podium
  const podiumMat = new THREE.MeshStandardMaterial({ color: podiumHex, roughness: 0.65 });
  const podium = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, podiumH, depth + 0.4), podiumMat);
  podium.position.y = podiumH * 0.5;
  podium.castShadow = true;
  podium.receiveShadow = true;
  tower.add(podium);

  // Podium glass storefront band
  const shopGlass = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.46, podiumH * 0.65, depth + 0.46),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.65 })
  );
  shopGlass.position.y = podiumH * 0.48;
  tower.add(shopGlass);

  // 2. Main upper facade with procedural window grid
  const winTex = createBuildingWindowTexture(
    wallHex,
    glassDarkHex,
    glassLitHex,
    cols,
    rows,
    seed,
    maxAnisotropy
  );
  const facadeMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.45, metalness: 0.18 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.72 });
  const mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(width, bodyH, depth),
    [facadeMat, facadeMat, roofMat, roofMat, facadeMat, facadeMat]
  );
  mainBody.position.y = podiumH + bodyH * 0.5;
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  tower.add(mainBody);

  // 3. Architectural Corner Pilasters & Roof Crown Parapet
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.42, metalness: 0.35 });
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.48, depth + 0.35), trimMat);
  parapet.position.y = height + 0.24;
  parapet.castShadow = true;
  tower.add(parapet);

  // 4. Rooftop Penthouse / HVAC Chiller / Antenna Mast
  const mechBox = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.38, 1.35, depth * 0.36),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.68 })
  );
  mechBox.position.set(-width * 0.16, height + 0.68, 0);
  tower.add(mechBox);

  if (height >= 18) {
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.12, 3.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 })
    );
    mast.position.set(width * 0.22, height + 2.1, -depth * 0.15);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    beacon.position.set(width * 0.22, height + 4.05, -depth * 0.15);
    tower.add(mast, beacon);
  }

  // 5. Optional Facade Signage
  if (label) {
    const signTex = createSignTexture(label, 'COMMERCIAL DISTRICT', '#0f172a', labelColor, maxAnisotropy);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(width * 0.78, 7.6), 1.35, 0.18),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
    );
    signBoard.position.set(0, height - 1.1, -depth * 0.5 - 0.12);
    signBoard.rotation.y = Math.PI;
    tower.add(signBoard);
  }

  return tower;
}

export function buildOutdoorCityWorld(maxAnisotropy: number): OutdoorCityRefs {
  const group = new THREE.Group();
  const obstacles: OutdoorObstacleBox[] = [];
  const trafficCars: TrafficCarEntry[] = [];

  const pushBox = (cx: number, cz: number, halfW: number, halfD: number) => {
    obstacles.push({
      minX: cx - halfW,
      maxX: cx + halfW,
      minZ: cz - halfD,
      maxZ: cz + halfD,
    });
  };

  // Shared materials for lightweight draw performance
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x7cb36d, roughness: 0.92, metalness: 0.0 });
  const plazaMat = new THREE.MeshStandardMaterial({
    map: createSidewalkTexture(maxAnisotropy),
    roughness: 0.78,
    metalness: 0.02,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: createAsphaltTexture(maxAnisotropy),
    roughness: 0.86,
    metalness: 0.02,
  });
  const concreteCurbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.74 });
  const lanePaintWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const lanePaintYellowMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.55 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.5 });
  const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0xb47240, roughness: 0.65 });
  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.48,
  });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x452b1a, roughness: 0.95 });
  const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x2f7d44, roughness: 0.76 });
  const leafBrightMat = new THREE.MeshStandardMaterial({ color: 0x439c58, roughness: 0.72 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.88 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const carShared = {
    tireMat: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }),
    rimMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 }),
    glassMat: new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.82 }),
    bumperMat: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 }),
    headlightMat: new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
    taillightMat: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  };

  // 1. Expansive Urban Terrain Base (keeps office surrounded by lush land, never an empty void)
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(240, 190), grassMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(9, -0.055, 16);
  terrain.receiveShadow = true;
  group.add(terrain);

  // 2. Office Front Plaza & Perimeter Walkways
  const frontPlaza = new THREE.Mesh(new THREE.BoxGeometry(86, 0.04, 6.2), plazaMat);
  frontPlaza.position.set(9, -0.025, 10.4);
  frontPlaza.receiveShadow = true;
  group.add(frontPlaza);

  // East Side Lawn Walkway beside R.15 / R.16 (x: 33 .. 46, z: -8 .. 7.5)
  const eastWalkway = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.04, 16.0), plazaMat);
  eastWalkway.position.set(39.2, -0.028, -0.2);
  eastWalkway.receiveShadow = true;
  group.add(eastWalkway);

  // North Rear Service Path
  const northPath = new THREE.Mesh(new THREE.BoxGeometry(84, 0.03, 4.2), concreteCurbMat);
  northPath.position.set(9, -0.032, -9.8);
  northPath.receiveShadow = true;
  group.add(northPath);

  // 3. West Parking Lot (x = -32.5 .. -15.4, z = -6.8 .. 13.5)
  const parkingLot = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.04, 20.5), asphaltMat);
  parkingLot.position.set(-24.0, -0.024, 3.4);
  parkingLot.receiveShadow = true;
  group.add(parkingLot);

  // Parking bay white stripe markings (West edge x = -31 .. -26.5)
  const parkingZSlots = [-3.4, -0.2, 3.0, 6.2, 9.4];
  parkingZSlots.forEach((pz) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.015, 0.1), lanePaintWhiteMat);
    stripe.position.set(-29.2, 0.002, pz);
    group.add(stripe);
  });
  for (let i = 0; i < 4; i++) {
    const stop = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.1, 1.55),
      i % 2 === 0 ? lanePaintYellowMat : concreteCurbMat
    );
    stop.position.set(-31.1, 0.05, parkingZSlots[i] + 1.6);
    group.add(stop);
  }

  // Parked Vehicles inside West Parking Lot
  const parkedCarsSpec: Array<{ x: number; z: number; rotY: number; bodyHex: number; kind: 'sedan' | 'suv' | 'van' }> = [
    { x: -29.0, z: -1.8, rotY: 0, bodyHex: 0x0284c7, kind: 'sedan' },
    { x: -29.0, z: 1.4, rotY: Math.PI, bodyHex: 0xf8fafc, kind: 'suv' },
    { x: -29.0, z: 4.6, rotY: 0, bodyHex: 0x10b981, kind: 'sedan' },
    { x: -29.0, z: 7.8, rotY: 0, bodyHex: 0xf59e0b, kind: 'van' },
  ];
  parkedCarsSpec.forEach((spec) => {
    const car = buildCompositeVehicle({ bodyHex: spec.bodyHex, kind: spec.kind }, carShared);
    car.group.position.set(spec.x, 0, spec.z);
    car.group.rotation.y = spec.rotY;
    group.add(car.group);
    pushBox(spec.x, spec.z, 2.25, 1.0);
  });

  // 4. Main Glass Front Entrance Canopy at Lobby Exit (x = -10.1, z = 7.5 .. 10.2)
  const canopy = new THREE.Group();
  canopy.position.set(-10.1, 0, 8.85);
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 2.7), darkSteelMat);
  canopyRoof.position.y = 2.85;
  canopyRoof.castShadow = true;
  const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 2.35), canopyGlassMat);
  canopyGlass.position.y = 2.86;
  canopy.add(canopyRoof, canopyGlass);
  for (const sx of [-1.68, 1.68]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.85, 12), darkSteelMat);
    post.position.set(sx, 1.425, 1.15);
    post.castShadow = true;
    canopy.add(post);
    pushBox(-10.1 + sx, 10.0, 0.22, 0.22);
  }
  const hqSignTex = createSignTexture('NETOPS CORP · IT HQ', 'NETWORK OPERATIONS CENTER', '#0f172a', '#38bdf8', maxAnisotropy);
  const hqSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.56, 0.14),
    new THREE.MeshStandardMaterial({ map: hqSignTex, roughness: 0.35 })
  );
  hqSign.position.set(0, 3.16, 1.32);
  canopy.add(hqSign);
  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.025, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  welcomeMat.position.set(0, 0.004, -0.5);
  canopy.add(welcomeMat);
  group.add(canopy);

  // 5. Outdoor Pantry Cafe Terrace (x = 11.4, z = 9.7)
  const deckPad = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.05, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x92623c, roughness: 0.78 })
  );
  deckPad.position.set(12.0, -0.005, 9.7);
  deckPad.receiveShadow = true;
  group.add(deckPad);

  for (const tx of [10.6, 13.4]) {
    const tz = 9.85;
    const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 18), woodBenchMat);
    tblTop.position.set(tx, 0.75, tz);
    tblTop.castShadow = true;
    const tblStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.74, 12), darkSteelMat);
    tblStem.position.set(tx, 0.37, tz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 10), darkSteelMat);
    pole.position.set(tx, 1.85, tz);
    const parasol = new THREE.Mesh(
      new THREE.ConeGeometry(1.18, 0.45, 12),
      new THREE.MeshStandardMaterial({ color: tx < 12 ? 0x0284c7 : 0x10b981, roughness: 0.65 })
    );
    parasol.position.set(tx, 2.9, tz);
    parasol.castShadow = true;
    group.add(tblTop, tblStem, pole, parasol);
    for (const dx of [-0.72, 0.72]) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.46, 12), darkSteelMat);
      stool.position.set(tx + dx, 0.23, tz);
      group.add(stool);
    }
    pushBox(tx, tz, 0.85, 0.65);
  }

  // Front Plaza Benches & Colorful Planter Boxes
  for (const bx of [-4.5, 4.5, 22.0]) {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, 12.1);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.52), woodBenchMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.08), woodBenchMat);
    back.position.set(0, 0.74, 0.22);
    back.rotation.x = 0.14;
    for (const lx of [-0.72, 0.72]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.48), darkSteelMat);
      leg.position.set(lx, 0.225, 0);
      bench.add(leg);
    }
    bench.add(seat, back);
    group.add(bench);
    pushBox(bx, 12.1, 0.95, 0.36);
  }

  const planterXs = [-14.0, -6.6, 0.2, 4.8, 17.6, 26.5, 31.8];
  planterXs.forEach((px, idx) => {
    const planter = buildStreetPlanterBox(2.2, idx, concreteCurbMat, soilMat, leafBrightMat);
    planter.position.set(px, 0, 12.85);
    group.add(planter);
    pushBox(px, 12.85, 1.15, 0.4);
  });

  // 6. Two-Lane City Road / Jalan Raya (z = 13.5 .. 22.5, x = -115 .. +135)
  const roadSlab = new THREE.Mesh(new THREE.BoxGeometry(250, 0.04, 9.0), asphaltMat);
  roadSlab.position.set(9, -0.025, 18.0);
  roadSlab.receiveShadow = true;
  group.add(roadSlab);

  // Opposite Sidewalk (z = 22.5 .. 28.0)
  const oppSidewalk = new THREE.Mesh(new THREE.BoxGeometry(118, 0.045, 5.5), plazaMat);
  oppSidewalk.position.set(9, -0.02, 25.25);
  oppSidewalk.receiveShadow = true;
  group.add(oppSidewalk);

  // Curb Stones along road edges (dropped at Zebra Crosswalks x=-10.1 and x=7.7, and parking driveway x=-21)
  const northCurbSegments: Array<[number, number]> = [
    [-46, -24.5],
    [-18.2, -12.0],
    [-8.2, 5.8],
    [9.6, 54],
  ];
  northCurbSegments.forEach(([x1, x2]) => {
    const w = x2 - x1;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.22), concreteCurbMat);
    curb.position.set((x1 + x2) * 0.5, 0.045, 13.55);
    group.add(curb);
  });

  const southCurbSegments: Array<[number, number]> = [
    [-46, -12.0],
    [-8.2, 5.8],
    [9.6, 54],
  ];
  southCurbSegments.forEach(([x1, x2]) => {
    const w = x2 - x1;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.22), concreteCurbMat);
    curb.position.set((x1 + x2) * 0.5, 0.045, 22.45);
    group.add(curb);
  });

  // Lane markings: solid outer edge lines + dashed center divider
  for (const ez of [13.85, 22.15]) {
    const edgeLine = new THREE.Mesh(new THREE.BoxGeometry(230, 0.012, 0.14), lanePaintWhiteMat);
    edgeLine.position.set(9, 0.002, ez);
    group.add(edgeLine);
  }
  for (let dx = -92; dx <= 112; dx += 4.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.012, 0.14), lanePaintYellowMat);
    dash.position.set(dx, 0.003, 18.0);
    group.add(dash);
  }

  // Zebra Crosswalks (x = -10.1 main lobby & x = 7.7 east terrace)
  for (const zx of [-10.1, 7.7]) {
    for (let zi = 14.3; zi <= 21.8; zi += 0.85) {
      const zebra = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.014, 0.42), lanePaintWhiteMat);
      zebra.position.set(zx, 0.004, zi);
      group.add(zebra);
    }
  }

  // 7. Streetlights & Trees along both sides of Jalan Raya
  for (const lx of [-24, -13.5, -1.5, 11.0, 23.0, 35.0]) {
    const lampN = buildStreetLamp(darkSteelMat, lampGlowMat);
    lampN.position.set(lx, 0, 13.15);
    group.add(lampN);
    pushBox(lx, 13.15, 0.24, 0.24);

    const lampS = buildStreetLamp(darkSteelMat, lampGlowMat);
    lampS.position.set(lx + 4.5, 0, 22.9);
    lampS.rotation.y = Math.PI;
    group.add(lampS);
    pushBox(lx + 4.5, 22.9, 0.24, 0.24);
  }

  const treeCoords: Array<[number, number, number]> = [
    [-16.2, 12.1, 0.95],
    [-2.5, 11.4, 0.9],
    [16.2, 11.6, 1.05],
    [28.5, 11.8, 1.0],
    [37.2, 9.5, 1.15],
    [39.8, -1.5, 1.1],
    [-19.5, 23.8, 1.05],
    [-12.5, 25.8, 0.95],
    [3.5, 25.4, 1.0],
    [19.5, 24.4, 1.1],
    [32.5, 24.6, 1.05],
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const tree = buildDeciduousTree(sc, trunkMat, leafDarkMat, leafBrightMat);
    tree.position.set(tx, 0, tz);
    group.add(tree);
    pushBox(tx, tz, 0.56 * sc, 0.56 * sc);
  });

  // 8. Opposite Sidewalk Bus Stop ("HALTE NETOPS HQ") & Street Coffee Kiosk ("KOPI KOTA 24J")
  const busStop = new THREE.Group();
  busStop.position.set(-4.2, 0, 24.9);
  const stopDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 1.8), concreteCurbMat);
  stopDeck.position.y = 0.04;
  const stopBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.35, 0.08), canopyGlassMat);
  stopBack.position.set(0, 1.25, 0.72);
  const stopRoof = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.12, 1.75), darkSteelMat);
  stopRoof.position.set(0, 2.52, 0.12);
  stopRoof.castShadow = true;
  for (const px of [-1.95, 1.95]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 10), darkSteelMat);
    p.position.set(px, 1.25, 0.7);
    busStop.add(p);
  }
  const stopBench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 0.45), woodBenchMat);
  stopBench.position.set(0, 0.48, 0.35);
  const stopSignTex = createSignTexture('HALTE NETOPS HQ', 'KORIDOR BUS KOTA 01', '#0f172a', '#22d3ee', maxAnisotropy);
  const stopSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.44, 0.12),
    new THREE.MeshStandardMaterial({ map: stopSignTex, roughness: 0.35 })
  );
  stopSign.position.set(0, 2.75, -0.68);
  stopSign.rotation.y = Math.PI;
  busStop.add(stopDeck, stopBack, stopRoof, stopBench, stopSign);
  group.add(busStop);
  pushBox(-4.2, 25.1, 2.25, 0.92);

  // Neighborhood Kiosk ("KOPI KOTA 24J") across East Crosswalk (x = 12.2, z = 27.6)
  const kiosk = new THREE.Group();
  kiosk.position.set(12.2, 0, 28.0);
  const kioskBody = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 2.85, 2.9),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 })
  );
  kioskBody.position.y = 1.425;
  kioskBody.castShadow = true;
  const kioskTrim = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.35, 3.0), darkSteelMat);
  kioskTrim.position.y = 2.95;
  const kioskAwning = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.14, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 })
  );
  kioskAwning.position.set(0, 2.25, -1.9);
  kioskAwning.rotation.x = -0.22;
  const kioskCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.98, 0.45), woodBenchMat);
  kioskCounter.position.set(0, 0.49, -1.55);
  const kioskWin = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 1.08, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  kioskWin.position.set(0, 1.54, -1.43);
  const kioskSignTex = createSignTexture('KOPI KOTA & MART', 'BUKA 24 JAM · WIFI FREE', '#451a03', '#fbbf24', maxAnisotropy);
  const kioskSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.56, 0.14),
    new THREE.MeshStandardMaterial({ map: kioskSignTex, roughness: 0.35 })
  );
  kioskSign.position.set(0, 2.95, -1.56);
  kioskSign.rotation.y = Math.PI;
  kiosk.add(kioskBody, kioskTrim, kioskAwning, kioskCounter, kioskWin, kioskSign);
  group.add(kiosk);
  pushBox(12.2, 27.9, 2.55, 1.65);

  // 9. Animated Highway Vehicles (6 vehicles across Eastbound & Westbound lanes)
  const animatedSpecs: Array<{
    x: number;
    laneZ: number;
    dir: 1 | -1;
    speed: number;
    bodyHex: number;
    kind: 'sedan' | 'suv' | 'van';
  }> = [
    { x: -35, laneZ: 15.9, dir: -1, speed: 9.2, bodyHex: 0x0ea5e9, kind: 'sedan' },
    { x: 18, laneZ: 15.9, dir: -1, speed: 8.1, bodyHex: 0xf43f5e, kind: 'suv' },
    { x: 64, laneZ: 15.9, dir: -1, speed: 10.4, bodyHex: 0xe2e8f0, kind: 'van' },
    { x: -48, laneZ: 20.1, dir: 1, speed: 8.6, bodyHex: 0x10b981, kind: 'suv' },
    { x: 4, laneZ: 20.1, dir: 1, speed: 9.8, bodyHex: 0xf59e0b, kind: 'sedan' },
    { x: 52, laneZ: 20.1, dir: 1, speed: 7.6, bodyHex: 0x6366f1, kind: 'van' },
  ];

  animatedSpecs.forEach((spec, idx) => {
    const built = buildCompositeVehicle({ bodyHex: spec.bodyHex, kind: spec.kind }, carShared);
    built.group.position.set(spec.x, 0, spec.laneZ);
    built.group.rotation.y = spec.dir === 1 ? 0 : Math.PI;
    group.add(built.group);
    trafficCars.push({
      group: built.group,
      wheels: built.wheels,
      speed: spec.speed,
      dir: spec.dir,
      laneZ: spec.laneZ,
      wheelRadius: built.wheelRadius,
      baseY: 0,
      phase: idx * 1.15,
    });
  });

  // 10. Surrounding Commercial City Skyline (Gedung-gedung bertingkat!)
  const cityBuildingsSpec: Array<{
    x: number;
    z: number;
    width: number;
    depth: number;
    height: number;
    wallHex: string;
    podiumHex: number;
    roofHex: number;
    accentHex: number;
    glassDarkHex: string;
    glassLitHex: string;
    cols: number;
    rows: number;
    seed: number;
    label?: string;
    labelColor?: string;
  }> = [
    // South avenue row facing NetOps HQ across the street
    {
      x: -29,
      z: 36,
      width: 12,
      depth: 11,
      height: 18,
      wallHex: '#cbd5e1',
      podiumHex: 0x334155,
      roofHex: 0x64748b,
      accentHex: 0x0284c7,
      glassDarkHex: '#1e3a5f',
      glassLitHex: '#fef08a',
      cols: 6,
      rows: 9,
      seed: 101,
      label: 'GRAHA FIBERNET',
      labelColor: '#38bdf8',
    },
    {
      x: -14,
      z: 37,
      width: 11,
      depth: 10,
      height: 25,
      wallHex: '#e2e8f0',
      podiumHex: 0x1e293b,
      roofHex: 0x475569,
      accentHex: 0x38bdf8,
      glassDarkHex: '#0f2942',
      glassLitHex: '#fde68a',
      cols: 6,
      rows: 12,
      seed: 202,
      label: 'MENARA CLOUD ID',
      labelColor: '#22d3ee',
    },
    {
      x: 0.5,
      z: 38,
      width: 11.5,
      depth: 10.5,
      height: 15,
      wallHex: '#d6d3d1',
      podiumHex: 0x44403c,
      roofHex: 0x57534e,
      accentHex: 0xf59e0b,
      glassDarkHex: '#1e293b',
      glassLitHex: '#fef3c7',
      cols: 5,
      rows: 7,
      seed: 303,
      label: 'WISMA TEKNOLOGI',
      labelColor: '#fbbf24',
    },
    {
      x: 24,
      z: 37,
      width: 13,
      depth: 11,
      height: 29,
      wallHex: '#bfdbfe',
      podiumHex: 0x0f172a,
      roofHex: 0x334155,
      accentHex: 0x10b981,
      glassDarkHex: '#172554',
      glassLitHex: '#fef08a',
      cols: 7,
      rows: 14,
      seed: 404,
      label: 'CYBER PLAZA',
      labelColor: '#34d399',
    },
    {
      x: 41,
      z: 36,
      width: 12,
      depth: 10,
      height: 20,
      wallHex: '#e5e7eb',
      podiumHex: 0x1f2937,
      roofHex: 0x4b5563,
      accentHex: 0x6366f1,
      glassDarkHex: '#1e1b4b',
      glassLitHex: '#fde68a',
      cols: 6,
      rows: 10,
      seed: 505,
    },
    // Second tier high-rises behind south avenue
    {
      x: -22,
      z: 54,
      width: 14,
      depth: 12,
      height: 33,
      wallHex: '#94a3b8',
      podiumHex: 0x1e293b,
      roofHex: 0x334155,
      accentHex: 0x38bdf8,
      glassDarkHex: '#0f172a',
      glassLitHex: '#fef08a',
      cols: 7,
      rows: 15,
      seed: 606,
    },
    {
      x: 9,
      z: 55,
      width: 15,
      depth: 13,
      height: 36,
      wallHex: '#cbd5e1',
      podiumHex: 0x0f172a,
      roofHex: 0x475569,
      accentHex: 0x0ea5e9,
      glassDarkHex: '#1e3a5f',
      glassLitHex: '#fde68a',
      cols: 8,
      rows: 16,
      seed: 707,
    },
    {
      x: 34,
      z: 54,
      width: 14,
      depth: 12,
      height: 27,
      wallHex: '#d1d5db',
      podiumHex: 0x1e293b,
      roofHex: 0x475569,
      accentHex: 0xf43f5e,
      glassDarkHex: '#1e293b',
      glassLitHex: '#fef3c7',
      cols: 7,
      rows: 13,
      seed: 808,
    },
    // West & East neighboring office complexes
    {
      x: -44,
      z: 2,
      width: 13,
      depth: 16,
      height: 19,
      wallHex: '#cbd5e1',
      podiumHex: 0x334155,
      roofHex: 0x64748b,
      accentHex: 0x0284c7,
      glassDarkHex: '#1e3a5f',
      glassLitHex: '#fef08a',
      cols: 6,
      rows: 9,
      seed: 909,
    },
    {
      x: 52,
      z: 1,
      width: 13,
      depth: 15,
      height: 22,
      wallHex: '#e2e8f0',
      podiumHex: 0x1e293b,
      roofHex: 0x475569,
      accentHex: 0x10b981,
      glassDarkHex: '#0f2942',
      glassLitHex: '#fde68a',
      cols: 6,
      rows: 10,
      seed: 1010,
    },
    // Distant north skyline behind the office
    {
      x: -16,
      z: -28,
      width: 14,
      depth: 12,
      height: 24,
      wallHex: '#cbd5e1',
      podiumHex: 0x334155,
      roofHex: 0x64748b,
      accentHex: 0x38bdf8,
      glassDarkHex: '#1e3a5f',
      glassLitHex: '#fef08a',
      cols: 7,
      rows: 11,
      seed: 1111,
    },
    {
      x: 9,
      z: -30,
      width: 16,
      depth: 12,
      height: 30,
      wallHex: '#dbeafe',
      podiumHex: 0x1e293b,
      roofHex: 0x475569,
      accentHex: 0x6366f1,
      glassDarkHex: '#172554',
      glassLitHex: '#fde68a',
      cols: 8,
      rows: 13,
      seed: 1212,
    },
    {
      x: 33,
      z: -28,
      width: 14,
      depth: 12,
      height: 22,
      wallHex: '#d6d3d1',
      podiumHex: 0x334155,
      roofHex: 0x57534e,
      accentHex: 0xf59e0b,
      glassDarkHex: '#1e293b',
      glassLitHex: '#fef3c7',
      cols: 6,
      rows: 10,
      seed: 1313,
    },
  ];

  cityBuildingsSpec.forEach((b) => {
    const tower = buildCityTower({ ...b, maxAnisotropy });
    tower.position.set(b.x, 0, b.z);
    group.add(tower);
    pushBox(b.x, b.z, b.width * 0.5 + 0.35, b.depth * 0.5 + 0.35);
  });

  const update = (dt: number, elapsed: number) => {
    const minX = -95;
    const maxX = 115;
    for (const car of trafficCars) {
      let nx = car.group.position.x + car.dir * car.speed * dt;
      if (car.dir === 1 && nx > maxX) nx = minX;
      if (car.dir === -1 && nx < minX) nx = maxX;
      car.group.position.x = nx;
      car.group.position.y = car.baseY + Math.sin(elapsed * 9 + car.phase) * 0.008;

      const spinDelta = (car.speed * dt) / car.wheelRadius;
      for (const wheel of car.wheels) {
        wheel.rotation.z -= spinDelta;
      }
    }
  };

  return { group, obstacles, update };
}
