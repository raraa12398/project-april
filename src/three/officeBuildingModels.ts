import * as THREE from 'three';
import {
  OFFICE_ROOMS,
  OfficeNpcId,
  RoomDoorId,
  SupplySpotId,
  WorkstationTargetId,
} from '../types/game';
import { buildHumanCharacter, HairStyleId } from './humanCharacterBuilder';
import {
  createDeskMatTexture,
  createDesktopDisplayTexture,
  createDeskWoodTexture,
  createServerBladeTexture,
  DesktopDisplayPreset,
  drawEmployeeScreen,
  drawLiveMonitorScreen,
  EmployeeScreenTheme,
  MonitorScreenState,
} from './proceduralTextures';
import {
  buildBentoLunchBox,
  buildDeskNotebookAndPen,
  buildEarbudsCase,
  buildHeadphonesProp,
  buildIdLanyardProp,
  buildMouseAndPad,
  buildSmartphoneProp,
  buildTumblerProp,
  buildWorkBagProp,
} from './employeeBelongingsModels';

function tagInteractable(obj: THREE.Object3D, interactId: WorkstationTargetId) {
  obj.traverse((child) => {
    child.userData.interactId = interactId;
  });
}

function tagSeat(obj: THREE.Object3D, seatId: string) {
  obj.traverse((child) => {
    child.userData.seatId = seatId;
  });
}

function createHelpPopupTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 384, 160);

  // Soft outer amber glow
  const glow = ctx.createRadialGradient(192, 68, 24, 192, 68, 150);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 384, 160);

  // Unified rounded speech bubble with bottom tail
  const x = 32;
  const y = 18;
  const w = 320;
  const h = 88;
  const r = 24;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(208, y + h);
  ctx.lineTo(192, y + h + 26);
  ctx.lineTo(176, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(0, y, 0, y + h);
  fillGrad.addColorStop(0, '#fffbeb');
  fillGrad.addColorStop(1, '#fef3c7');
  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();

  // Warm amber exclamation circle on left
  ctx.beginPath();
  ctx.arc(72, y + h / 2, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#d97706';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px "Chakra Petch", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 72, y + h / 2 + 1);

  // Crisp readable Indonesian callout text
  ctx.fillStyle = '#78350f';
  ctx.font = '700 30px "Plus Jakarta Sans", "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Butuh Bantuan', 104, y + h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLightPlasterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  // Crisp clean gallery white plaster wall with subtle grain only
  ctx.fillStyle = '#f8f9fb';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(100, 116, 139, 0.025)';
  for (let i = 0; i < 450; i++) {
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPastelTileFloorTexture(
  baseHex: string,
  altHex: string,
  groutHex: string,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = altHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 125, 125);
  ctx.strokeRect(129.5, 1.5, 125, 125);
  ctx.strokeRect(1.5, 129.5, 125, 125);
  ctx.strokeRect(129.5, 129.5, 125, 125);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPastelWoodFloorTexture(
  baseHex: string,
  plankHex: string,
  grainHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4; i++) {
    const y = i * 64;
    if (i % 2 === 1) {
      ctx.fillStyle = plankHex;
      ctx.fillRect(0, y, 256, 64);
    }
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    // Subtle vertical plank joints
    const jointX = i % 2 === 0 ? 128 : 64;
    ctx.beginPath();
    ctx.moveTo(jointX, y);
    ctx.lineTo(jointX, y + 64);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWindowCityscapeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#60d6f7');
  grad.addColorStop(0.55, '#a8ebff');
  grad.addColorStop(1, '#dcf6ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Bright puffy daylight clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  for (const [cx, cy, rx, ry] of [
    [95, 58, 44, 18],
    [132, 62, 34, 15],
    [310, 56, 52, 20],
    [355, 62, 36, 16],
    [418, 128, 72, 32],
    [220, 145, 86, 36],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lush rolling green bushes & trees outside window
  const bushClusters = [
    { x: 35, y: 245, r: 58, col: '#4a9e43' },
    { x: 105, y: 248, r: 66, col: '#69bf56' },
    { x: 185, y: 252, r: 54, col: '#55ab48' },
    { x: 265, y: 248, r: 64, col: '#6ec45a' },
    { x: 350, y: 245, r: 72, col: '#469640' },
    { x: 445, y: 235, r: 84, col: '#3a7f37' },
    { x: 495, y: 248, r: 64, col: '#5eb64e' },
  ];
  bushClusters.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBossSkyWindowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#9bd3fc');
  grad.addColorStop(0.55, '#bae3fe');
  grad.addColorStop(1, '#dcf1ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Soft stylized daylight clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  for (const [cx, cy, rx, ry] of [
    [130, 120, 92, 34],
    [195, 134, 72, 26],
    [350, 145, 98, 36],
    [410, 160, 68, 25],
    [240, 260, 115, 42],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp subtle diagonal window glass reflection streaks
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 6;
  for (const [x1, y1, x2, y2] of [
    [45, 140, 155, 55],
    [70, 165, 140, 110],
    [310, 330, 445, 225],
    [355, 345, 455, 265],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}



function createBossMonochromePhotoTexture(
  variant: 'horizon' | 'trees',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // White/ivory passe-partout outer mat
  ctx.fillStyle = '#f5f2eb';
  ctx.fillRect(0, 0, 256, 256);

  const px = 28;
  const py = 28;
  const pw = 200;
  const ph = 200;

  if (variant === 'horizon') {
    const sky = ctx.createLinearGradient(0, py, 0, py + ph);
    sky.addColorStop(0, '#f3efe6');
    sky.addColorStop(0.52, '#d8d1c5');
    sky.addColorStop(0.55, '#47433e');
    sky.addColorStop(0.7, '#9c968d');
    sky.addColorStop(1, '#ebe7de');
    ctx.fillStyle = sky;
    ctx.fillRect(px, py, pw, ph);

    // Silhouette horizon shoreline & reflection
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.moveTo(px, py + 108);
    ctx.quadraticCurveTo(px + 65, py + 95, px + 135, py + 106);
    ctx.lineTo(px + pw, py + 102);
    ctx.lineTo(px + pw, py + 114);
    ctx.lineTo(px, py + 114);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlight reflection streak
    ctx.fillStyle = 'rgba(255, 252, 244, 0.72)';
    for (let sy = py + 124; sy < py + ph - 12; sy += 9) {
      const w = 48 - (sy - (py + 124)) * 0.32;
      ctx.fillRect(128 - w / 2, sy, Math.max(8, w), 3);
    }
  } else {
    const mist = ctx.createLinearGradient(0, py, 0, py + ph);
    mist.addColorStop(0, '#efeae0');
    mist.addColorStop(0.65, '#c7c1b6');
    mist.addColorStop(1, '#262321');
    ctx.fillStyle = mist;
    ctx.fillRect(px, py, pw, ph);

    // High-contrast artistic monochrome tree silhouette
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(126, py + ph - 16);
    ctx.quadraticCurveTo(122, py + 125, 130, py + 82);
    ctx.stroke();

    ctx.fillStyle = '#1c1917';
    for (const [bx, by, br] of [
      [128, py + 76, 38],
      [98, py + 86, 28],
      [158, py + 86, 26],
      [112, py + 58, 24],
      [146, py + 60, 24],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = '#d6d0c4';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createStripedTerracottaRugTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Warm sand-beige outer rug border
  ctx.fillStyle = '#dfc8a2';
  ctx.fillRect(0, 0, 256, 320);

  // Subtle woven inner field
  ctx.fillStyle = '#e7d5b5';
  ctx.fillRect(22, 24, 212, 272);

  // Warm terracotta, rust & camel horizontal stripes
  const stripes = [
    '#9e462a', '#d7b285', '#b9673c', '#e7d5b5',
    '#8f3f26', '#d2a87a', '#b66138', '#e7d5b5',
    '#9e462a', '#d7b285', '#b9673c', '#e7d5b5',
    '#8f3f26', '#d2a87a', '#9e462a',
  ];
  const startY = 34;
  const step = 17;
  stripes.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(24, startY + idx * step, 208, 10);
  });

  // Subtle dark border seam
  ctx.strokeStyle = 'rgba(120, 72, 42, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 24, 212, 272);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildMonsteraPeachPot(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xdf9780, roughness: 0.62 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x8f5d38, roughness: 0.9 });
  const potProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14 * scale, 0.0),
    new THREE.Vector2(0.21 * scale, 0.16 * scale),
    new THREE.Vector2(0.2 * scale, 0.32 * scale),
    new THREE.Vector2(0.15 * scale, 0.42 * scale),
    new THREE.Vector2(0.13 * scale, 0.42 * scale),
    new THREE.Vector2(0.13 * scale, 0.39 * scale),
    new THREE.Vector2(0.0, 0.39 * scale),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 18), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.135 * scale, 0.135 * scale, 0.02 * scale, 14), soilMat);
  soil.position.y = 0.4 * scale;
  g.add(pot, soil);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c7c48, roughness: 0.72 });
  const leafPalette = [0x9b9e4b, 0x4d8066, 0x3d685c, 0x628b61];

  const leafSpecs = [
    { tx: -0.14, ty: 0.98, tz: 0.04, rz: 0.36, rx: 0.25, ry: 0.2, sz: 1.0, col: leafPalette[0] },
    { tx: 0.14, ty: 0.88, tz: -0.04, rz: -0.42, rx: -0.18, ry: -0.35, sz: 0.92, col: leafPalette[1] },
    { tx: -0.05, ty: 0.72, tz: 0.14, rz: 0.22, rx: 0.46, ry: 0.1, sz: 0.84, col: leafPalette[2] },
    { tx: 0.06, ty: 1.06, tz: 0.06, rz: -0.12, rx: 0.15, ry: 0.15, sz: 0.88, col: leafPalette[3] },
  ];

  leafSpecs.forEach((sp) => {
    const stemLen = Math.hypot(sp.tx, sp.ty - 0.38, sp.tz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.012 * scale, stemLen, 6), stemMat);
    stem.position.set((sp.tx * 0.5) * scale, (0.38 + (sp.ty - 0.38) * 0.5) * scale, (sp.tz * 0.5) * scale);
    stem.lookAt(new THREE.Vector3(sp.tx * scale, sp.ty * scale, sp.tz * scale));
    stem.rotateX(Math.PI / 2);
    g.add(stem);

    // Split Monstera leaf silhouette built from overlapping rounded lobes
    const leafGroup = new THREE.Group();
    leafGroup.position.set(sp.tx * scale, sp.ty * scale, sp.tz * scale);
    leafGroup.rotation.set(sp.rx, sp.ry, sp.rz);
    const lMat = new THREE.MeshStandardMaterial({ color: sp.col, roughness: 0.62, side: THREE.DoubleSide });
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.02 * scale * sp.sz, 0.24 * scale * sp.sz, 0.01 * scale), lMat);
    leafGroup.add(spine);
    for (const side of [-1, 1]) {
      for (const [ly, lw, lh] of [
        [0.08, 0.085, 0.045],
        [0.015, 0.115, 0.045],
        [-0.05, 0.105, 0.045],
        [-0.105, 0.07, 0.038],
      ]) {
        const lobe = new THREE.Mesh(
          new THREE.BoxGeometry(lw * scale * sp.sz, lh * scale * sp.sz, 0.012 * scale),
          lMat
        );
        lobe.position.set(side * (lw * 0.55) * scale * sp.sz, ly * scale * sp.sz, 0);
        lobe.rotation.z = side * -0.22;
        lobe.castShadow = true;
        leafGroup.add(lobe);
      }
    }
    g.add(leafGroup);
  });

  return g;
}

function createCompanySignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#3b1e0e');
  grad.addColorStop(0.5, '#582c16');
  grad.addColorStop(1, '#3b1e0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 996, 228);
  ctx.strokeStyle = 'rgba(245, 222, 179, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 972, 204);

  ctx.fillStyle = '#fff8eb';
  ctx.font = '700 84px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NETOPS CORP HQ', 512, 128);

  ctx.fillStyle = '#e6c88a';
  ctx.font = '600 32px "JetBrains Mono", monospace';
  ctx.fillText('ENTERPRISE IT & INFRASTRUCTURE', 512, 192);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCompanyCertificateTexture(
  kind: 'iso' | 'legal' | 'accredit',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 512, 360);
  bg.addColorStop(0, '#fffdf8');
  bg.addColorStop(1, '#f7efe3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 360);

  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 480, 328);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(26, 26, 460, 308);

  const headerTitle =
    kind === 'iso'
      ? 'SERTIFIKAT ISO 9001 & 27001'
      : kind === 'legal'
        ? 'SERTIFIKAT PENDIRIAN PERUSAHAAN'
        : 'SERTIFIKAT AKREDITASI IT';
  const mainSubject =
    kind === 'iso'
      ? 'SISTEM MANAJEMEN KEAMANAN INFORMASI'
      : kind === 'legal'
        ? 'PT. NETOPS CORP HQ NUSANTARA'
        : 'LAYANAN INFRASTRUKTUR & JARINGAN PRIMA';
  const regCode =
    kind === 'iso'
      ? 'NO. REG: ISO-27001/ID/2026-088'
      : kind === 'legal'
        ? 'AHU-0049218.AH.01.01 · RESMI TERDAFTAR'
        : 'PREDIKAT UNGGUL · STANDAR NASIONAL';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b5a2b';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('SERTIFIKAT RESMI PERUSAHAAN', 256, 66);

  ctx.fillStyle = '#3b1e0e';
  ctx.font = '700 24px "Playfair Display", Georgia, serif';
  ctx.fillText(headerTitle, 256, 108);

  ctx.fillStyle = '#b6a36e';
  ctx.fillRect(116, 124, 280, 2.5);

  ctx.fillStyle = '#5c4438';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(mainSubject, 256, 160);

  // Decorative simulated official body lines
  ctx.fillStyle = '#d6c6b5';
  ctx.fillRect(92, 184, 328, 6);
  ctx.fillRect(118, 200, 276, 6);

  ctx.fillStyle = '#7c5338';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText(regCode, 256, 236);

  // Gold official seal + crimson ribbon
  ctx.fillStyle = '#9f1239';
  ctx.fillRect(244, 274, 10, 44);
  ctx.fillRect(258, 274, 10, 44);
  ctx.beginPath();
  ctx.arc(256, 274, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#d4af37';
  ctx.fill();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Signature lines left & right
  ctx.fillStyle = '#5c4438';
  ctx.fillRect(66, 304, 118, 2);
  ctx.fillRect(328, 304, 118, 2);
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DIREKTUR UTAMA', 125, 320);
  ctx.fillText('DEWAN SERTIFIKASI', 387, 320);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRoomPlaqueTexture(code: string, title: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 112);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 108, 112);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 108);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, 54, 70);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title.toUpperCase(), 128, 67);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDisplayPanelTexture(
  header: string,
  lines: Array<{ text: string; color: string }>,
  bg = '#0b1320',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 288);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 276);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(header, 24, 44);

  ctx.font = '500 18px "JetBrains Mono", monospace';
  lines.forEach((l, i) => {
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, 24, 88 + i * 38);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSmartTvTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 768, 432);
  bgGrad.addColorStop(0, '#09111e');
  bgGrad.addColorStop(0.55, '#0f172a');
  bgGrad.addColorStop(1, '#111827');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 768, 432);

  // Ambient teal/indigo smart glow
  const glow = ctx.createRadialGradient(540, 140, 20, 540, 140, 300);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 768, 432);

  // Top status bar
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 20px "Chakra Petch", sans-serif';
  ctx.fillText('SMART TV 4K · R.05 MEETING', 34, 44);
  ctx.fillStyle = '#34d399';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Wi-Fi Connected · 10:42 WIB', 734, 44);
  ctx.textAlign = 'left';

  // Main Active Cast / Meeting Presentation Card
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.fillRect(34, 72, 430, 210);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 72, 430, 210);

  ctx.fillStyle = '#10b981';
  ctx.fillRect(54, 92, 148, 26);
  ctx.fillStyle = '#052e16';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('CAST READY · 4K', 66, 109);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Q4 Network & Cloud Sync', 54, 150);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PT. NetOps Nusantara · Ruang Rapat', 54, 180);

  // Mini slide preview bars
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(54, 210, 108, 48);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(174, 210, 108, 48);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(294, 210, 108, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText('99.9% UP', 70, 239);
  ctx.fillText('VLAN 10', 194, 239);
  ctx.fillText('MEET LIVE', 306, 239);

  // Right Side Upcoming Agenda Widget
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(486, 72, 248, 210);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(486, 72, 248, 210);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Agenda Hari Ini', 506, 106);
  const agendaItems = [
    { t: '10:30  Briefing NOC & Wi-Fi', c: '#38bdf8' },
    { t: '13:00  Review VLAN Karyawan', c: '#34d399' },
    { t: '15:30  Laporan Direksi', c: '#fbbf24' },
  ];
  agendaItems.forEach((ag, idx) => {
    ctx.fillStyle = ag.c;
    ctx.fillRect(506, 130 + idx * 46, 6, 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ag.t, 522, 147 + idx * 46);
  });

  // Bottom Smart TV App Launcher Row
  const apps = [
    { name: 'Meet', bg: '#059669' },
    { name: 'YouTube', bg: '#dc2626' },
    { name: 'Slides', bg: '#d97706' },
    { name: 'Browser', bg: '#0284c7' },
    { name: 'ScreenCast', bg: '#7c3aed' },
    { name: 'HDMI 1', bg: '#334155' },
  ];
  apps.forEach((app, idx) => {
    const ax = 34 + idx * 120;
    ctx.fillStyle = app.bg;
    ctx.fillRect(ax, 308, 106, 86);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(app.name, ax + 53, 356);
  });
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

type ArtFramePattern =
  | 'topology'
  | 'botanical'
  | 'server'
  | 'abstract_arch'
  | 'landscape'
  | 'monstera'
  | 'quotes';

function createArtFrameTexture(
  title: string,
  accentHex: string,
  pattern: ArtFramePattern,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 192);

  const isLightCanvas =
    pattern === 'botanical' ||
    pattern === 'abstract_arch' ||
    pattern === 'landscape' ||
    pattern === 'monstera' ||
    pattern === 'quotes';

  ctx.fillStyle = isLightCanvas ? '#f8fafc' : '#0f172a';
  ctx.fillRect(14, 14, 228, 164);

  if (pattern === 'topology') {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 58);
    ctx.lineTo(128, 118);
    ctx.lineTo(192, 58);
    ctx.moveTo(128, 118);
    ctx.lineTo(128, 145);
    ctx.stroke();
    for (const [cx, cy] of [
      [64, 58],
      [192, 58],
      [128, 118],
      [128, 145],
    ]) {
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'botanical') {
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 146);
    ctx.quadraticCurveTo(124, 96, 128, 42);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const y = 60 + i * 20;
      const dir = i % 2 === 0 ? 1 : -1;
      ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#34d399';
      ctx.beginPath();
      ctx.ellipse(128 + dir * 20, y, 18, 8, dir * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'abstract_arch') {
    // Modern minimalist Bauhaus arch & circle print
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(92, 108, 42, Math.PI, 0, false);
    ctx.lineTo(134, 148);
    ctx.lineTo(50, 148);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(164, 82, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 102, 46, -0.35, Math.PI * 0.85);
    ctx.stroke();
  } else if (pattern === 'landscape') {
    // Serene minimalist horizon & mountain peaks
    const sky = ctx.createLinearGradient(0, 14, 0, 140);
    sky.addColorStop(0, '#e0f2fe');
    sky.addColorStop(1, '#f8fafc');
    ctx.fillStyle = sky;
    ctx.fillRect(14, 14, 228, 128);

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(178, 56, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(14, 142);
    ctx.lineTo(86, 68);
    ctx.lineTo(148, 142);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(96, 142);
    ctx.lineTo(164, 80);
    ctx.lineTo(242, 142);
    ctx.closePath();
    ctx.fill();
  } else if (pattern === 'monstera') {
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(24, 24, 208, 124);
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.ellipse(128, 86, 34, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 5;
    for (const [lx, ly] of [
      [104, 70],
      [152, 70],
      [102, 98],
      [154, 98],
    ]) {
      ctx.beginPath();
      ctx.moveTo(128, ly + 4);
      ctx.lineTo(lx, ly - 4);
      ctx.stroke();
    }
  } else if (pattern === 'quotes') {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 204, 120);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THINK · BUILD', 128, 78);
    ctx.fillStyle = accentHex;
    ctx.font = '700 16px "Chakra Petch", sans-serif';
    ctx.fillText('CONNECT · GROW', 128, 108);
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? accentHex : '#38bdf8';
      ctx.fillRect(42, 44 + i * 21, 172, 12);
    }
  }

  ctx.fillStyle = isLightCanvas ? '#1e293b' : '#cbd5e1';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 166);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildWallFrame(
  title: string,
  accentHex: string,
  pattern: ArtFramePattern,
  maxAnisotropy: number,
  width = 0.96,
  height = 0.72,
  frameHex = 0x334155
): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.045),
    new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.42, metalness: 0.35 })
  );
  outer.castShadow = true;

  // Crisp gallery white passe-partout mat border
  const matBoard = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.07, height - 0.07, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
  );
  matBoard.position.z = 0.022;

  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.14, height - 0.14),
    new THREE.MeshBasicMaterial({
      map: createArtFrameTexture(title, accentHex, pattern, maxAnisotropy),
    })
  );
  art.position.z = 0.03;
  g.add(outer, matBoard, art);
  return g;
}

function createLibrarySignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 384, 72);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 64);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 26px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PERPUSTAKAAN MINI', 192, 37);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildMiniLibrary(
  variant: 'compact' | 'full',
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  const whiteShellMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52, metalness: 0.04 });
  const oakShelfMat = new THREE.MeshStandardMaterial({ color: 0xc8a47e, roughness: 0.58, metalness: 0.04 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.65 });

  const width = variant === 'full' ? 1.82 : 1.16;
  const height = variant === 'full' ? 1.76 : 1.32;
  const depth = 0.38;
  const halfW = width / 2;

  // Base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, depth), darkMetalMat);
  plinth.position.y = 0.04;
  plinth.castShadow = true;
  g.add(plinth);

  // White outer side panels + top crown
  for (const sx of [-halfW + 0.025, halfW - 0.025]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, height - 0.08, depth), whiteShellMat);
    side.position.set(sx, 0.08 + (height - 0.08) / 2, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    g.add(side);
  }
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, depth + 0.02), whiteShellMat);
  topCap.position.set(0, height - 0.025, 0);
  topCap.castShadow = true;
  g.add(topCap);

  // Clean off-white back panel
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, height - 0.1, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 })
  );
  backPanel.position.set(0, 0.08 + (height - 0.1) / 2, -depth / 2 + 0.015);
  g.add(backPanel);

  // Center vertical divider for full double-bay library
  if (variant === 'full') {
    const midDiv = new THREE.Mesh(new THREE.BoxGeometry(0.04, height - 0.12, depth - 0.03), whiteShellMat);
    midDiv.position.set(0, 0.08 + (height - 0.12) / 2, 0);
    midDiv.castShadow = true;
    g.add(midDiv);
  }

  const shelfHeights = variant === 'full' ? [0.12, 0.54, 0.96, 1.38] : [0.12, 0.5, 0.88];
  const bookPalette = [
    0x0284c7, 0x0f766e, 0xd97706, 0xbe123c, 0x334155,
    0x2563eb, 0x059669, 0x7c3aed, 0x475569, 0xea580c,
  ];
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });

  const addBookRow = (startX: number, endX: number, shelfTopY: number, seedOffset: number) => {
    let cursorX = startX;
    let idx = 0;
    while (cursorX < endX - 0.05) {
      const bThick = 0.032 + ((idx + seedOffset) % 3) * 0.01;
      const bHeight = 0.22 + ((idx * 3 + seedOffset) % 5) * 0.024;
      const bDepth = 0.19 + ((idx + seedOffset) % 2) * 0.025;
      const color = bookPalette[(idx + seedOffset) % bookPalette.length];

      // Occasional horizontal stacked books at the end of a shelf
      if (cursorX > endX - 0.24 && (seedOffset + idx) % 2 === 0) {
        const stack1 = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.038, 0.22),
          new THREE.MeshStandardMaterial({ color, roughness: 0.52 })
        );
        stack1.position.set(cursorX + 0.09, shelfTopY + 0.019, 0.02);
        stack1.castShadow = true;
        const stack2 = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.034, 0.2),
          new THREE.MeshStandardMaterial({
            color: bookPalette[(idx + seedOffset + 3) % bookPalette.length],
            roughness: 0.52,
          })
        );
        stack2.position.set(cursorX + 0.09, shelfTopY + 0.055, 0.02);
        stack2.rotation.y = 0.1;
        g.add(stack1, stack2);
        break;
      }

      const bookGroup = new THREE.Group();
      const cover = new THREE.Mesh(
        new THREE.BoxGeometry(bThick, bHeight, bDepth),
        new THREE.MeshStandardMaterial({ color, roughness: 0.55 })
      );
      cover.castShadow = true;
      const pages = new THREE.Mesh(new THREE.BoxGeometry(bThick * 0.72, bHeight - 0.016, bDepth - 0.014), pageMat);
      pages.position.z = -0.008;
      const spineBand = new THREE.Mesh(
        new THREE.BoxGeometry(bThick + 0.002, 0.016, 0.008),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.4 })
      );
      spineBand.position.set(0, bHeight * 0.24, bDepth / 2 + 0.001);
      bookGroup.add(cover, pages, spineBand);

      const tilt = idx === 4 ? -0.14 : 0;
      bookGroup.position.set(cursorX + bThick / 2 + (tilt ? 0.02 : 0), shelfTopY + bHeight / 2, 0.02);
      bookGroup.rotation.z = tilt;
      g.add(bookGroup);

      cursorX += bThick + (tilt ? 0.035 : 0.006);
      idx++;
      if (idx === 6 && cursorX < endX - 0.3) {
        cursorX += 0.14; // breathing room / decorative gap on shelf
      }
    }
  };

  shelfHeights.forEach((sy, tierIdx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.035, depth - 0.03), oakShelfMat);
    plank.position.set(0, sy, 0.005);
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);

    const shelfTopY = sy + 0.018;
    if (variant === 'full') {
      addBookRow(-halfW + 0.09, -0.06, shelfTopY, tierIdx * 3 + 1);
      addBookRow(0.06, halfW - 0.09, shelfTopY, tierIdx * 5 + 2);
    } else {
      addBookRow(-halfW + 0.09, halfW - 0.09, shelfTopY, tierIdx * 4 + 1);
    }
  });

  // Top decorative planter + miniature lamp/globe + "PERPUSTAKAAN MINI" header plaque
  const topY = height;
  const topPlant = buildPlantPot(0.45);
  topPlant.position.set(-halfW + 0.24, topY, 0.02);
  g.add(topPlant);

  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.03, 12), darkMetalMat);
  globeBase.position.set(halfW - 0.24, topY + 0.015, 0.02);
  const globeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), darkMetalMat);
  globeStem.position.set(halfW - 0.24, topY + 0.06, 0.02);
  const globeBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.15 })
  );
  globeBall.position.set(halfW - 0.24, topY + 0.16, 0.02);
  g.add(globeBase, globeStem, globeBall);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(variant === 'full' ? 0.72 : 0.58, 0.14, 0.025),
    darkMetalMat
  );
  signBoard.position.set(0, topY + 0.07, 0.06);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(variant === 'full' ? 0.68 : 0.54, 0.12),
    new THREE.MeshBasicMaterial({ map: createLibrarySignTexture(maxAnisotropy) })
  );
  signFace.position.set(0, topY + 0.07, 0.074);
  g.add(signBoard, signFace);

  return g;
}

function createSculptedPeonyBloom(colorHex: number, scale = 1): THREE.Group {
  const bloom = new THREE.Group();
  const baseCol = new THREE.Color(colorHex);
  const softInnerCol = baseCol.clone().lerp(new THREE.Color(0xfff5f7), 0.42);
  const outerMat = new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.44 });
  const innerMat = new THREE.MeshStandardMaterial({ color: softInnerCol, roughness: 0.38 });
  const stamenMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.12,
    roughness: 0.4,
  });

  const outerGeo = new THREE.SphereGeometry(0.024 * scale, 8, 6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(outerGeo, outerMat);
    petal.scale.set(1.18, 0.36, 0.92);
    petal.position.set(Math.cos(a) * 0.022 * scale, 0.004 * scale, Math.sin(a) * 0.022 * scale);
    petal.rotation.y = -a;
    petal.rotation.z = 0.42;
    petal.castShadow = true;
    bloom.add(petal);
  }

  const innerGeo = new THREE.SphereGeometry(0.017 * scale, 8, 6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const petal = new THREE.Mesh(innerGeo, innerMat);
    petal.scale.set(1.05, 0.42, 0.85);
    petal.position.set(Math.cos(a) * 0.012 * scale, 0.013 * scale, Math.sin(a) * 0.012 * scale);
    petal.rotation.y = -a;
    petal.rotation.z = 0.65;
    bloom.add(petal);
  }

  const center = new THREE.Mesh(new THREE.SphereGeometry(0.0105 * scale, 8, 6), stamenMat);
  center.position.y = 0.016 * scale;
  bloom.add(center);
  return bloom;
}

function buildFlowerVase(flowerHex = 0xf472b6): THREE.Group {
  const g = new THREE.Group();
  const vaseMat = new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.32, metalness: 0.04 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.78 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f7d4c, roughness: 0.64 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d8b5b, roughness: 0.56 });
  const budMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.42 });

  // Sculpted Japandi stoneware ceramic vase
  const vaseGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.046, 0),
      new THREE.Vector2(0.072, 0.045),
      new THREE.Vector2(0.078, 0.105),
      new THREE.Vector2(0.056, 0.165),
      new THREE.Vector2(0.035, 0.205),
      new THREE.Vector2(0.044, 0.222),
      new THREE.Vector2(0.032, 0.222),
    ],
    18
  );
  const vaseBody = new THREE.Mesh(vaseGeo, vaseMat);
  vaseBody.castShadow = true;
  vaseBody.receiveShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0045, 8, 18), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.205;
  g.add(vaseBody, collar);

  // Curated complementary bloom palette derived from requested flowerHex
  const mainCol = new THREE.Color(flowerHex);
  const pastelCol = mainCol.clone().lerp(new THREE.Color(0xfff1f2), 0.48).getHex();
  const creamCol = 0xfff8eb;

  const bloomConfigs: Array<{ ang: number; r: number; y: number; scale: number; hex: number }> = [
    { ang: 0.2, r: 0.018, y: 0.365, scale: 1.08, hex: flowerHex },
    { ang: 2.15, r: 0.052, y: 0.33, scale: 0.96, hex: pastelCol },
    { ang: 4.15, r: 0.054, y: 0.345, scale: 0.92, hex: flowerHex },
    { ang: 5.45, r: 0.044, y: 0.305, scale: 0.84, hex: creamCol },
  ];

  bloomConfigs.forEach((cfg) => {
    const bx = Math.cos(cfg.ang) * cfg.r;
    const bz = Math.sin(cfg.ang) * cfg.r;
    const by = cfg.y;
    const baseY = 0.195;
    const stemLen = Math.hypot(bx, by - baseY, bz);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.006, stemLen, 6), stemMat);
    stem.position.set(bx * 0.5, (baseY + by) * 0.5, bz * 0.5);
    stem.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(bx, by - baseY, bz).normalize()
    );
    g.add(stem);

    const bloom = createSculptedPeonyBloom(cfg.hex, cfg.scale);
    bloom.position.set(bx, by, bz);
    bloom.rotation.z = -bx * 2.4;
    bloom.rotation.x = bz * 2.4;
    g.add(bloom);
  });

  // Airy sprays of baby's breath (gypsophila pearl buds)
  for (let s = 0; s < 3; s++) {
    const sa = (s / 3) * Math.PI * 2 + 1.05;
    const sx = Math.cos(sa) * 0.062;
    const sz = Math.sin(sa) * 0.062;
    const sy = 0.375 + (s % 2) * 0.025;
    const sprigLen = Math.hypot(sx, sy - 0.195, sz);
    const sprigStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0038, sprigLen, 5), stemMat);
    sprigStem.position.set(sx * 0.5, (0.195 + sy) * 0.5, sz * 0.5);
    sprigStem.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(sx, sy - 0.195, sz).normalize()
    );
    g.add(sprigStem);
    for (const [ox, oy, oz] of [
      [0, 0, 0],
      [0.015, 0.014, 0.01],
      [-0.014, 0.01, -0.012],
    ]) {
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 6, 6), budMat);
      bud.position.set(sx + ox, sy + oy, sz + oz);
      g.add(bud);
    }
  }

  // Graceful arched eucalyptus / botanical leaves framing the vase rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), leafMat);
    leaf.scale.set(1.55, 0.2, 0.72);
    leaf.position.set(Math.cos(a) * 0.058, 0.235 + (i % 2) * 0.022, Math.sin(a) * 0.058);
    leaf.rotation.y = -a;
    leaf.rotation.z = -0.52;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

const RAINBOW_FLOWER_HEX = [
  0xf472b6, // Soft Rose Pink
  0xfb7185, // Blush Coral
  0xfde047, // Buttercream Yellow
  0xc084fc, // Soft Lavender
  0xfdba74, // Apricot Peach
  0xf8fafc, // Pure Ivory Orchid
  0x7dd3fc, // Powder Blue
];

function buildPlantPot(scale = 1, colorfulFlowers = false, colorSeed = 0): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.38, metalness: 0.03 });
  const woodStandMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.54 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.94 });
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 });

  // Sculpted mid-century ceramic planter pot on walnut stand
  for (let l = 0; l < 4; l++) {
    const la = (l / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * scale, 0.011 * scale, 0.16 * scale, 8), woodStandMat);
    leg.position.set(Math.cos(la) * 0.165 * scale, 0.08 * scale, Math.sin(la) * 0.165 * scale);
    leg.rotation.z = Math.cos(la) * 0.14;
    leg.rotation.x = -Math.sin(la) * 0.14;
    leg.castShadow = true;
    g.add(leg);
  }
  const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.175 * scale, 0.013 * scale, 8, 20), woodStandMat);
  standRing.rotation.x = Math.PI / 2;
  standRing.position.y = 0.145 * scale;
  g.add(standRing);

  const potGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0.08 * scale),
      new THREE.Vector2(0.125 * scale, 0.08 * scale),
      new THREE.Vector2(0.195 * scale, 0.18 * scale),
      new THREE.Vector2(0.215 * scale, 0.34 * scale),
      new THREE.Vector2(0.222 * scale, 0.4 * scale),
      new THREE.Vector2(0.198 * scale, 0.4 * scale),
    ],
    18
  );
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195 * scale, 0.195 * scale, 0.02 * scale, 14),
    soilMat
  );
  soil.position.y = 0.382 * scale;
  g.add(soil);

  // Decorative smooth river pebbles on top of soil
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2 + 0.3;
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.024 * scale, 7, 5), pebbleMat);
    pebble.scale.set(1.25, 0.55, 0.95);
    pebble.position.set(Math.cos(pa) * 0.12 * scale, 0.394 * scale, Math.sin(pa) * 0.12 * scale);
    g.add(pebble);
  }

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7a4b, roughness: 0.65 });
  const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.58 });
  const leafSageMat = new THREE.MeshStandardMaterial({ color: 0x3d8b58, roughness: 0.54 });

  // Tiered arching botanical foliage (replacing spiky cones)
  const leafCount = 9;
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.18;
    const inner = i % 3 === 0;
    const tipR = (inner ? 0.14 : 0.24) * scale;
    const tipY = (inner ? 0.72 : colorfulFlowers ? 0.54 : 0.62) * scale + (i % 2) * 0.04 * scale;
    const tx = Math.cos(angle) * tipR;
    const tz = Math.sin(angle) * tipR;
    const baseY = 0.38 * scale;
    const stemLen = Math.hypot(tx, tipY - baseY, tz);

    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007 * scale, 0.01 * scale, stemLen, 6),
      stemMat
    );
    stalk.position.set(tx * 0.5, (baseY + tipY) * 0.5, tz * 0.5);
    stalk.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(tx, tipY - baseY, tz).normalize()
    );
    g.add(stalk);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry((inner ? 0.072 : 0.088) * scale, 10, 7),
      i % 2 === 0 ? leafDarkMat : leafSageMat
    );
    leaf.scale.set(1.55, 0.16, 0.78);
    leaf.position.set(tx * 1.05, tipY, tz * 1.05);
    leaf.rotation.y = -angle;
    leaf.rotation.z = inner ? -0.35 : -0.62;
    leaf.castShadow = true;
    g.add(leaf);
  }

  if (colorfulFlowers) {
    const budMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.4 });
    const bloomOffsets: Array<{ x: number; z: number; h: number; sc: number }> = [
      { x: 0.0, z: 0.0, h: 0.78, sc: 1.32 },
      { x: 0.13, z: 0.04, h: 0.66, sc: 1.15 },
      { x: -0.12, z: 0.07, h: 0.69, sc: 1.18 },
      { x: 0.05, z: -0.12, h: 0.64, sc: 1.12 },
      { x: -0.09, z: -0.09, h: 0.72, sc: 1.2 },
      { x: 0.08, z: 0.12, h: 0.6, sc: 1.05 },
    ];

    bloomOffsets.forEach((b, idx) => {
      const topX = b.x * scale;
      const topZ = b.z * scale;
      const topY = b.h * scale;
      const baseY = 0.38 * scale;
      const stemLen = Math.hypot(topX, topY - baseY, topZ);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007 * scale, 0.01 * scale, stemLen, 6),
        stemMat
      );
      stem.position.set(topX * 0.5, (baseY + topY) * 0.5, topZ * 0.5);
      stem.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(topX, topY - baseY, topZ).normalize()
      );
      g.add(stem);

      const colorHex = RAINBOW_FLOWER_HEX[(idx + colorSeed) % RAINBOW_FLOWER_HEX.length];
      const blossom = createSculptedPeonyBloom(colorHex, scale * b.sc);
      blossom.position.set(topX, topY, topZ);
      blossom.rotation.z = -topX * 1.4;
      blossom.rotation.x = topZ * 1.4;
      g.add(blossom);

      // Tiny companion pearl bud next to main flower
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.014 * scale, 6, 6), budMat);
      bud.position.set(topX * 1.18, topY - 0.03 * scale, topZ * 1.18);
      g.add(bud);
    });
  }

  return g;
}

function buildPlushChairPillow(
  width: number,
  height: number,
  depth: number,
  fabricHex = 0xf2ebe0,
  buttonHex = 0xc9b9a6
): THREE.Group {
  const p = new THREE.Group();
  const r = Math.min(width, height) * 0.16;
  const hw = width / 2 - 0.015;
  const hh = height / 2 - 0.015;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.012, depth - 0.028),
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({ color: fabricHex, roughness: 0.84 });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  body.receiveShadow = true;
  p.add(body);

  // Subtle central upholstery tuft button on front/top side
  const btnMat = new THREE.MeshStandardMaterial({ color: buttonHex, roughness: 0.65 });
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 10), btnMat);
  btn.rotation.x = Math.PI / 2;
  btn.position.z = depth / 2 + 0.001;
  p.add(btn);

  return p;
}

function buildOfficeChair(seatColor = 0x334155): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 });
  const fabric = new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.75 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 12), metal);
  base.position.y = 0.03;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.38, 10), metal);
  stem.position.y = 0.23;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), fabric);
  seat.position.y = 0.45;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.05), fabric);
  back.position.set(0, 0.72, -0.2);
  back.castShadow = true;

  // Plush tufted seat pad + soft lumbar back pillow (bantal kursi)
  const isLightSeat = seatColor === 0xf5f0ec;
  const padHex = isLightSeat ? 0xede2d0 : 0xf2ebe0;
  const backPillowHex = isLightSeat ? 0xdfccb8 : seatColor === 0x0284c7 ? 0xe0f2fe : 0xf5efe6;
  const buttonHex = isLightSeat ? 0xb6a36e : 0xc4b5a3;

  const seatPad = buildPlushChairPillow(0.39, 0.36, 0.036, padHex, buttonHex);
  seatPad.rotation.x = -Math.PI / 2;
  seatPad.position.set(0, 0.495, 0.015);
  g.add(seatPad);

  const lumbarPillow = buildPlushChairPillow(0.33, 0.22, 0.055, backPillowHex, buttonHex);
  lumbarPillow.position.set(0, 0.64, -0.14);
  lumbarPillow.rotation.x = -0.14;
  g.add(lumbarPillow);

  // Ergonomic armrests
  for (const ax of [-0.23, 0.23]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.28), metal);
    arm.position.set(ax, 0.58, -0.02);
    g.add(arm);
  }
  g.add(base, stem, seat, back);
  return g;
}

interface LiveScreenHandle {
  texture: THREE.CanvasTexture;
  update: (theme: EmployeeScreenTheme, title: string, subtitle: string, detail: string) => void;
}

function createLiveScreenHandle(maxAnisotropy: number): LiveScreenHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return {
    texture,
    update: (theme, title, subtitle, detail) => {
      drawEmployeeScreen(canvas, { theme, title, subtitle, detail });
      texture.needsUpdate = true;
    },
  };
}

function buildDesktopMonitor(
  _accentEmissive = 0x38bdf8,
  screenTexture?: THREE.CanvasTexture,
  fallbackPreset: DesktopDisplayPreset = 'code_editor'
): THREE.Group {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.65 });
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), darkMat);
  stand.position.y = 0.08;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.16), darkMat);
  base.position.y = 0.01;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.035), darkMat);
  frame.position.y = 0.29;
  frame.castShadow = true;
  const resolvedTex = screenTexture ?? createDesktopDisplayTexture(fallbackPreset);
  const screenMat = new THREE.MeshBasicMaterial({ map: resolvedTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.31), screenMat);
  screen.position.set(0, 0.29, 0.019);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.13), darkMat);
  kb.position.set(0, 0.01, 0.22);
  g.add(stand, base, frame, screen, kb);
  return g;
}

function buildDeskLaptop(
  _accentEmissive = 0x38bdf8,
  screenTexture?: THREE.CanvasTexture,
  fallbackPreset: DesktopDisplayPreset = 'exec_dashboard'
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.7 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.24), bodyMat);
  base.position.y = 0.008;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.014), bodyMat);
  lid.position.set(0, 0.11, -0.115);
  lid.rotation.x = -0.22;
  const resolvedTex = screenTexture ?? createDesktopDisplayTexture(fallbackPreset);
  const screenMat = new THREE.MeshBasicMaterial({ map: resolvedTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), screenMat);
  screen.position.set(0, 0.11, -0.106);
  screen.rotation.x = -0.22;
  g.add(base, lid, screen);
  return g;
}

function buildCoffeeMug(colorHex = 0xf8fafc): THREE.Group {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.032, 0.085, 12),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 })
  );
  cup.position.y = 0.0425;
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.005, 12),
    new THREE.MeshStandardMaterial({ color: 0x3f2305, roughness: 0.2 })
  );
  coffee.position.y = 0.082;
  g.add(cup, coffee);
  return g;
}

function buildBarStool(frameHex = 0x1e293b, cushionHex = 0x475569): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.36, metalness: 0.72 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: cushionHex, roughness: 0.72 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.8 });

  // Splayed legs
  const legAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  legAngles.forEach((ang) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.48, 8), metalMat);
    leg.position.set(Math.cos(ang) * 0.145, 0.23, Math.sin(ang) * 0.145);
    leg.rotation.z = Math.cos(ang) * 0.12;
    leg.rotation.x = -Math.sin(ang) * 0.12;
    leg.castShadow = true;
    g.add(leg);
  });

  // Circular footrest ring
  const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.009, 8, 20), rimMat);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.175;

  // Under-seat plate & padded round cushion
  const underPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.025, 16), metalMat);
  underPlate.position.y = 0.445;
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.195, 0.07, 18), fabricMat);
  cushion.position.y = 0.49;
  cushion.castShadow = true;
  cushion.receiveShadow = true;

  // Low ergonomic backrest on -Z side (so +Z is facing front)
  for (const bx of [-0.11, 0.11]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), metalMat);
    post.position.set(bx, 0.59, -0.175);
    post.rotation.x = -0.14;
    g.add(post);
  }
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.045), fabricMat);
  backrest.position.set(0, 0.68, -0.19);
  backrest.rotation.x = -0.12;
  backrest.castShadow = true;

  g.add(footRing, underPlate, cushion, backrest);
  return g;
}

function buildKitchenPlate(radius = 0.125, rimHex = 0xe2e8f0, dishHex = 0xffffff): THREE.Group {
  const g = new THREE.Group();
  const dishMat = new THREE.MeshStandardMaterial({ color: dishHex, roughness: 0.18, metalness: 0.04 });
  const rimMat = new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.22 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.72, 0.014, 20), dishMat);
  base.position.y = 0.007;
  base.castShadow = true;
  base.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.008, 8, 22), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.014;
  g.add(base, rim);
  return g;
}

function buildCroissant(): THREE.Group {
  const g = new THREE.Group();
  const crustMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.58 });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.54 });
  const segSpecs = [
    { x: -0.036, z: 0.012, r: 0.015, ry: 0.6 },
    { x: -0.018, z: -0.004, r: 0.022, ry: 0.3 },
    { x: 0.0, z: -0.01, r: 0.026, ry: 0.0 },
    { x: 0.018, z: -0.004, r: 0.022, ry: -0.3 },
    { x: 0.036, z: 0.012, r: 0.015, ry: -0.6 },
  ];
  segSpecs.forEach((s, i) => {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(s.r, 10, 8), i % 2 === 0 ? crustMat : ridgeMat);
    seg.scale.set(1.05, 0.78, 0.92);
    seg.position.set(s.x, s.r * 0.72, s.z);
    seg.rotation.y = s.ry;
    seg.castShadow = true;
    g.add(seg);
  });
  return g;
}

function buildDonut(glazeHex = 0xf472b6): THREE.Group {
  const g = new THREE.Group();
  const doughMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
  const glazeMat = new THREE.MeshStandardMaterial({ color: glazeHex, roughness: 0.28 });
  const dough = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.014, 10, 18), doughMat);
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.014;
  dough.castShadow = true;
  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.011, 8, 18), glazeMat);
  icing.rotation.x = Math.PI / 2;
  icing.position.y = 0.02;
  g.add(dough, icing);

  const sprinkleCols = [0xfef08a, 0x38bdf8, 0xffffff, 0x34d399];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.003, 0.003),
      new THREE.MeshStandardMaterial({ color: sprinkleCols[i % sprinkleCols.length], roughness: 0.35 })
    );
    sp.position.set(Math.cos(a) * 0.028, 0.031, Math.sin(a) * 0.028);
    sp.rotation.y = a + 0.5;
    g.add(sp);
  }
  return g;
}

function buildCakeSlice(): THREE.Group {
  const g = new THREE.Group();
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(0, 0);
  wedgeShape.lineTo(0.075, -0.028);
  wedgeShape.lineTo(0.075, 0.028);
  wedgeShape.closePath();

  const spongeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 0.026, bevelEnabled: false });
  spongeGeo.rotateX(-Math.PI / 2);
  const spongeMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.45 });
  const chocoMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });

  const botLayer = new THREE.Mesh(spongeGeo, spongeMat);
  botLayer.position.set(-0.035, 0, 0);
  botLayer.castShadow = true;

  const midCreamGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 0.008, bevelEnabled: false });
  midCreamGeo.rotateX(-Math.PI / 2);
  const midLayer = new THREE.Mesh(midCreamGeo, chocoMat);
  midLayer.position.set(-0.035, 0.026, 0);

  const topLayer = new THREE.Mesh(spongeGeo, creamMat);
  topLayer.scale.set(1, 0.72, 1);
  topLayer.position.set(-0.035, 0.034, 0);
  topLayer.castShadow = true;

  const berry = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  berry.position.set(0.015, 0.06, 0);
  g.add(botLayer, midLayer, topLayer, berry);
  return g;
}

function buildSandwich(): THREE.Group {
  const g = new THREE.Group();
  const triShape = new THREE.Shape();
  triShape.moveTo(-0.042, -0.036);
  triShape.lineTo(0.042, -0.036);
  triShape.lineTo(-0.042, 0.036);
  triShape.closePath();

  const breadGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.011, bevelEnabled: false });
  breadGeo.rotateX(-Math.PI / 2);
  const breadMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.74 });
  const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });

  const b1 = new THREE.Mesh(breadGeo, breadMat);
  b1.castShadow = true;
  const lettuce = new THREE.Mesh(breadGeo, lettuceMat);
  lettuce.scale.set(1.04, 0.45, 1.04);
  lettuce.position.y = 0.011;
  const tomato = new THREE.Mesh(breadGeo, tomatoMat);
  tomato.scale.set(0.92, 0.45, 0.92);
  tomato.position.y = 0.016;
  const cheese = new THREE.Mesh(breadGeo, cheeseMat);
  cheese.scale.set(0.96, 0.42, 0.96);
  cheese.position.y = 0.021;
  const b2 = new THREE.Mesh(breadGeo, breadMat);
  b2.position.y = 0.026;
  b2.castShadow = true;
  g.add(b1, lettuce, tomato, cheese, b2);
  return g;
}

function buildCupcake(frostingHex = 0xfda4af): THREE.Group {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.019, 0.028, 12),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 })
  );
  cup.position.y = 0.014;
  cup.castShadow = true;
  const swirl = new THREE.Mesh(
    new THREE.ConeGeometry(0.027, 0.032, 12),
    new THREE.MeshStandardMaterial({ color: frostingHex, roughness: 0.42 })
  );
  swirl.position.y = 0.042;
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.007, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
  );
  cherry.position.y = 0.06;
  g.add(cup, swirl, cherry);
  return g;
}

function buildFruitBowl(): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.065, 0.048, 18),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  bowl.position.y = 0.024;
  bowl.castShadow = true;
  g.add(bowl);

  const apple = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
  );
  apple.position.set(-0.034, 0.056, 0.016);
  const orange = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
  );
  orange.position.set(0.034, 0.056, 0.022);
  const pear = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.42 })
  );
  pear.scale.set(0.9, 1.2, 0.9);
  pear.position.set(0.0, 0.058, -0.032);

  const bananaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, 0.068, -0.015),
    new THREE.Vector3(-0.01, 0.088, -0.005),
    new THREE.Vector3(0.042, 0.072, -0.018),
  ]);
  const banana = new THREE.Mesh(
    new THREE.TubeGeometry(bananaCurve, 10, 0.012, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  );
  g.add(apple, orange, pear, banana);
  return g;
}

function buildVariedFoodPlatter(variant: 'reception' | 'cafe' | 'lounge' | 'mini'): THREE.Group {
  const g = new THREE.Group();
  const radius = variant === 'reception' ? 0.165 : variant === 'mini' ? 0.11 : 0.145;
  const plate = buildKitchenPlate(radius, variant === 'reception' ? 0xfde68a : 0xbae6fd, 0xffffff);
  g.add(plate);

  if (variant === 'reception') {
    const croissant = buildCroissant();
    croissant.position.set(-0.058, 0.014, -0.04);
    croissant.rotation.y = 0.4;
    const donut = buildDonut(0xf472b6);
    donut.position.set(0.062, 0.014, -0.03);
    const cake = buildCakeSlice();
    cake.position.set(-0.042, 0.014, 0.056);
    cake.rotation.y = -0.35;
    const sandwich = buildSandwich();
    sandwich.position.set(0.055, 0.014, 0.058);
    sandwich.rotation.y = 0.5;
    g.add(croissant, donut, cake, sandwich);
  } else if (variant === 'cafe') {
    const sandwich = buildSandwich();
    sandwich.position.set(-0.046, 0.014, 0.012);
    sandwich.rotation.y = 0.25;
    const croissant = buildCroissant();
    croissant.position.set(0.048, 0.014, -0.028);
    croissant.rotation.y = -0.5;
    const cupcake = buildCupcake(0xfda4af);
    cupcake.position.set(0.036, 0.014, 0.055);
    g.add(sandwich, croissant, cupcake);
  } else if (variant === 'lounge') {
    const cake = buildCakeSlice();
    cake.position.set(-0.048, 0.014, -0.02);
    cake.rotation.y = 0.3;
    const donut = buildDonut(0x78350f);
    donut.position.set(0.052, 0.014, -0.018);
    const cupcake = buildCupcake(0x38bdf8);
    cupcake.position.set(0.004, 0.014, 0.056);
    g.add(cake, donut, cupcake);
  } else {
    const cupcake = buildCupcake(0xfda4af);
    cupcake.position.set(-0.036, 0.014, -0.012);
    const donut = buildDonut(0x78350f);
    donut.position.set(0.038, 0.014, 0.018);
    g.add(cupcake, donut);
  }
  return g;
}

function buildPlateStack(count = 4, radius = 0.122): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const plate = buildKitchenPlate(radius - i * 0.002, i % 2 === 0 ? 0xcbd5e1 : 0xbae6fd, 0xf8fafc);
    plate.position.y = i * 0.019;
    g.add(plate);
  }
  return g;
}

function buildDrinkingGlass(liquidHex?: number): THREE.Group {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.35,
  });
  const glassBase = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.028, 0.014, 14), glassMat);
  glassBase.position.y = 0.007;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.029, 0.106, 14, 1, true), glassMat);
  wall.position.y = 0.06;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.003, 6, 14), glassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.113;
  g.add(glassBase, wall, rim);

  if (liquidHex !== undefined) {
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.026, 0.072, 12),
      new THREE.MeshStandardMaterial({ color: liquidHex, roughness: 0.15, transparent: true, opacity: 0.78 })
    );
    liquid.position.y = 0.05;
    g.add(liquid);
  }
  return g;
}

function buildDishDryingRack(): THREE.Group {
  const g = new THREE.Group();
  const wireMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });

  // Plastic drain tray under rack
  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.32), trayMat);
  dripTray.position.y = 0.007;
  dripTray.receiveShadow = true;

  // Wire rack side rails & corner posts
  for (const sx of [-0.21, 0.21]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.29), wireMat);
    rail.position.set(sx, 0.105, 0);
    g.add(rail);
  }
  for (const sz of [-0.14, 0.14]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.012, 0.012), wireMat);
    rail.position.set(0, 0.105, sz);
    g.add(rail);
  }
  for (const [cx, cz] of [
    [-0.21, -0.14],
    [0.21, -0.14],
    [-0.21, 0.14],
    [0.21, 0.14],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.105, 8), wireMat);
    post.position.set(cx, 0.055, cz);
    g.add(post);
  }

  // 5 upright plates drying in slots
  for (let i = 0; i < 5; i++) {
    const plate = buildKitchenPlate(0.115, i % 2 === 0 ? 0xbae6fd : 0xe2e8f0, 0xffffff);
    plate.rotation.z = Math.PI / 2 - 0.16;
    plate.position.set(-0.15 + i * 0.052, 0.125, -0.02);
    g.add(plate);
  }

  // 3 clean glasses upturned on the right section of rack
  const glassCoords: Array<[number, number]> = [
    [0.14, -0.07],
    [0.14, 0.05],
    [0.05, 0.08],
  ];
  glassCoords.forEach(([gx, gz]) => {
    const glass = buildDrinkingGlass();
    glass.rotation.x = Math.PI;
    glass.position.set(gx, 0.135, gz);
    g.add(glass);
  });

  g.add(dripTray);
  return g;
}

function buildGooseneckSink(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.86 });
  const basinDarkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.3, metalness: 0.75 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.94 });

  // Outer stainless steel rim + right drainboard deck (sits cleanly 2cm above countertop)
  const drainDeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.48), steelMat);
  drainDeck.position.set(0.28, 0.011, 0);
  for (let r = 0; r < 5; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.016), chromeMat);
    rib.position.set(0.28, 0.024, -0.14 + r * 0.07);
    g.add(rib);
  }

  // Framed open sink basin walls
  const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.01, 0.44), basinDarkMat);
  basinFloor.position.set(-0.12, 0.006, 0);
  const drainStrainer = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 14), chromeMat);
  drainStrainer.position.set(-0.12, 0.014, 0.02);

  // 4 raised sink walls around basin
  const rimFront = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.036, 0.045), steelMat);
  rimFront.position.set(-0.12, 0.018, 0.22);
  const rimBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.036, 0.065), steelMat);
  rimBack.position.set(-0.12, 0.018, -0.21);
  const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.48), steelMat);
  rimLeft.position.set(-0.39, 0.018, 0);
  const rimRight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.48), steelMat);
  rimRight.position.set(0.14, 0.018, 0);

  // Tall gooseneck chrome faucet
  const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.03, 12), chromeMat);
  faucetBase.position.set(-0.12, 0.045, -0.205);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.21, 12), chromeMat);
  stem.position.set(-0.12, 0.155, -0.205);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 10, 18, Math.PI), chromeMat);
  arch.rotation.y = Math.PI / 2;
  arch.position.set(-0.12, 0.26, -0.13);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.032, 10), chromeMat);
  nozzle.position.set(-0.12, 0.248, -0.055);
  const mixerLever = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 0.06), chromeMat);
  mixerLever.position.set(-0.06, 0.075, -0.205);
  mixerLever.rotation.x = 0.35;

  // Dish soap dispenser & sponge on sink deck
  const soapBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.11, 12),
    new THREE.MeshPhysicalMaterial({ color: 0x10b981, transparent: true, opacity: 0.78, roughness: 0.18 })
  );
  soapBottle.position.set(-0.30, 0.088, -0.205);
  const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.036, 8), chromeMat);
  soapPump.position.set(-0.30, 0.155, -0.205);
  const sponge = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.026, 0.048),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
  );
  sponge.position.set(0.04, 0.048, -0.205);
  sponge.rotation.y = 0.24;

  g.add(
    drainDeck,
    basinFloor,
    drainStrainer,
    rimFront,
    rimBack,
    rimLeft,
    rimRight,
    faucetBase,
    stem,
    arch,
    nozzle,
    mixerLever,
    soapBottle,
    soapPump,
    sponge
  );
  return g;
}

function createKitchenTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 256);

  const cols = 8;
  const rows = 4;
  const tileW = 512 / cols;
  const tileH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = (r + c) % 2 === 0 ? '#f8fafc' : '#f1f5f9';
      ctx.fillStyle = shade;
      ctx.fillRect(c * tileW + 3, r * tileH + 3, tileW - 6, tileH - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(c * tileW + 5, r * tileH + 5, tileW - 10, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createIslamicMihrabTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 384);
  bgGrad.addColorStop(0, '#fbeae5');
  bgGrad.addColorStop(0.5, '#fad5c5');
  bgGrad.addColorStop(1, '#f4dcd3');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 256, 384);

  // Ornamental sage-teal & brass arch frame
  ctx.strokeStyle = '#6b9094';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(26, 358);
  ctx.lineTo(26, 150);
  ctx.arc(128, 150, 102, Math.PI, 0, false);
  ctx.lineTo(230, 358);
  ctx.closePath();
  ctx.stroke();

  // Inner geometric 8-point star emblem
  ctx.save();
  ctx.translate(128, 140);
  ctx.strokeStyle = '#b6a36e';
  ctx.lineWidth = 2.5;
  for (let r = 0; r < 2; r++) {
    ctx.save();
    ctx.rotate((r * Math.PI) / 4);
    ctx.strokeRect(-38, -38, 76, 76);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(107, 144, 148, 0.25)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subtle geometric lattice
  ctx.strokeStyle = 'rgba(182, 163, 110, 0.35)';
  ctx.lineWidth = 1.5;
  for (let y = 230; y <= 330; y += 32) {
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(204, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBossNameplateTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#23130b';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 1008, 240);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 44px "Chakra Petch", sans-serif';
  ctx.fillText('DIREKTUR UTAMA', 512, 76);

  ctx.fillStyle = '#d4af37';
  ctx.fillRect(220, 114, 584, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Chakra Petch", sans-serif';
  ctx.fillText('NADIRA APRILIA,S.KOM.M.KOM', 512, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBossReportPopupTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 384, 160);

  const glow = ctx.createRadialGradient(192, 68, 24, 192, 68, 150);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.36)');
  glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 384, 160);

  const x = 32;
  const y = 18;
  const w = 320;
  const h = 88;
  const r = 24;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(208, y + h);
  ctx.lineTo(192, y + h + 26);
  ctx.lineTo(176, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(0, y, 0, y + h);
  fillGrad.addColorStop(0, '#1e293b');
  fillGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = fillGrad;
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(72, y + h / 2, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 24px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✓', 72, y + h / 2 + 1);

  ctx.fillStyle = '#fef3c7';
  ctx.font = '700 26px "Plus Jakarta Sans", "Chakra Petch", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lapor ke Atasan!', 102, y + h / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCalligraphyPlaqueTexture(
  variant: 'tauhid' | 'doa' | 'geom',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  if (variant === 'geom') {
    grad.addColorStop(0, '#fdf4f1');
    grad.addColorStop(1, '#fbeae5');
  } else {
    grad.addColorStop(0, '#5a7e82');
    grad.addColorStop(1, '#6b9094');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = '#c97e42';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 296);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 212, 276);

  // Ornamental Islamic octagon star medallion
  ctx.save();
  ctx.translate(128, 138);
  ctx.strokeStyle = variant === 'geom' ? '#6b9094' : '#fdf4f1';
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.strokeRect(-48, -48, 96, 96);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fillStyle = variant === 'geom' ? 'rgba(107, 144, 148, 0.16)' : 'rgba(253, 244, 241, 0.18)';
  ctx.fill();
  ctx.stroke();

  // Decorative stylized calligraphy glyph strokes
  ctx.fillStyle = variant === 'geom' ? '#5c4438' : '#fdf4f1';
  ctx.font = '700 32px "Chakra Petch", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(variant === 'tauhid' ? 'الله' : variant === 'doa' ? 'محمد' : '۞', 0, 2);
  ctx.restore();

  ctx.fillStyle = variant === 'geom' ? '#5c4438' : '#fdf4f1';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    variant === 'tauhid' ? 'DZIKIR & KETENANGAN' : variant === 'doa' ? 'SHOLAWAT & DOA' : 'GEOMETRI ISLAMI',
    128,
    264
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createExecutiveFiguraTexture(
  variant: 'iso' | 'award' | 'vision',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'iso') {
    ctx.fillStyle = '#fdf4f1';
    ctx.fillRect(0, 0, 320, 240);
    ctx.strokeStyle = '#c97e42';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 292, 212);
    ctx.fillStyle = '#8b6f6a';
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SERTIFIKAT RESMI PERUSAHAAN', 160, 48);
    ctx.fillStyle = '#5c4438';
    ctx.font = '700 16px "Chakra Petch", sans-serif';
    ctx.fillText('PT. NETOPS NUSANTARA', 160, 74);
    ctx.fillStyle = '#8b6f6a';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ISO 9001 & ISO 27001 CERTIFIED', 160, 98);
    for (let y = 122; y <= 152; y += 15) {
      ctx.fillStyle = '#e5d5cf';
      ctx.fillRect(62, y, 196, 5);
    }
    ctx.beginPath();
    ctx.arc(160, 186, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#df9780';
    ctx.fill();
  } else if (variant === 'award') {
    const bg = ctx.createLinearGradient(0, 0, 320, 240);
    bg.addColorStop(0, '#fbeae5');
    bg.addColorStop(1, '#fad5c5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 320, 240);
    ctx.strokeStyle = '#6b9094';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 292, 212);
    ctx.beginPath();
    ctx.arc(160, 98, 40, 0, Math.PI * 2);
    ctx.strokeStyle = '#c27d87';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#5c4438';
    ctx.font = '700 14px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SERTIFIKAT AKREDITASI', 160, 172);
    ctx.fillStyle = '#7d6860';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('ENTERPRISE INFRASTRUCTURE', 160, 196);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 320, 240);
    bg.addColorStop(0, '#faf0ed');
    bg.addColorStop(1, '#f4dcd3');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 320, 240);
    ctx.fillStyle = 'rgba(107, 144, 148, 0.28)';
    ctx.fillRect(36, 48, 92, 130);
    ctx.fillStyle = 'rgba(194, 125, 135, 0.28)';
    ctx.fillRect(146, 72, 138, 106);
    ctx.strokeStyle = '#b6a36e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(22, 22, 276, 196);
    ctx.fillStyle = '#5c4438';
    ctx.font = '700 14px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STRATEGIC ARCHITECTURE', 160, 204);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBossBackdropCrestTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 1024, 340);
  bg.addColorStop(0, '#fffdf9');
  bg.addColorStop(0.5, '#fbf5eb');
  bg.addColorStop(1, '#fffdf9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 340);

  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 992, 308);
  ctx.strokeStyle = '#b6a36e';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, 964, 280);

  // Subtle geometric emblem crest
  ctx.save();
  ctx.translate(512, 62);
  ctx.strokeStyle = '#b6a36e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(18, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#7c5638';
  ctx.font = '700 22px "Chakra Petch", sans-serif';
  ctx.fillText('PT. NETOPS NUSANTARA', 512, 112);

  ctx.fillStyle = '#92400e';
  ctx.font = '700 32px "Chakra Petch", sans-serif';
  ctx.fillText('DIREKTUR UTAMA', 512, 174);

  ctx.fillStyle = '#1a0e08';
  ctx.font = '700 38px "Chakra Petch", sans-serif';
  ctx.fillText('NADIRA APRILIA,S.KOM.M.KOM', 512, 238);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBossAwardPlaqueTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 320, 240);
  bg.addColorStop(0, '#fdfaf5');
  bg.addColorStop(1, '#f5ebe0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 320, 240);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 292, 212);
  ctx.strokeStyle = '#b6a36e';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, 276, 196);

  // Laurel / Medal icon
  ctx.beginPath();
  ctx.arc(160, 82, 28, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(182, 163, 110, 0.22)';
  ctx.fill();
  ctx.strokeStyle = '#b6a36e';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(160, 82, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c4438';
  ctx.font = '700 15px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 160, 148);

  ctx.fillStyle = '#7d6860';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 160, 178);

  ctx.fillStyle = '#b6a36e';
  ctx.fillRect(96, 196, 128, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildOrnateFigura(
  tex: THREE.CanvasTexture,
  width: number,
  height: number,
  frameHex = 0xd4af37,
  matHex = 0xfefce8
): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.045),
    new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.34, metalness: 0.58 })
  );
  outer.castShadow = true;
  const matBoard = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.09, height - 0.09, 0.012),
    new THREE.MeshStandardMaterial({ color: matHex, roughness: 0.72 })
  );
  matBoard.position.z = 0.022;
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.16, height - 0.16),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  art.position.z = 0.03;
  g.add(outer, matBoard, art);
  return g;
}

function buildOpenRouterBox(): THREE.Group {
  const g = new THREE.Group();
  const cardMat = new THREE.MeshStandardMaterial({ color: 0xc2986b, roughness: 0.86 });
  const cardInnerMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.88 });
  const routerBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 });
  const routerBodySilverMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.62 });
  const cyanLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const greenLedMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });

  // Open cardboard box walls (bottom + 4 walls)
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.46), cardInnerMat);
  bottom.position.y = 0.0125;
  bottom.castShadow = true;
  g.add(bottom);

  const wallF = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.02), cardMat);
  wallF.position.set(0, 0.15, 0.22);
  wallF.castShadow = true;
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.02), cardMat);
  wallB.position.set(0, 0.15, -0.22);
  wallB.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.44), cardMat);
  wallL.position.set(-0.3, 0.15, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.44), cardMat);
  wallR.position.set(0.3, 0.15, 0);
  wallR.castShadow = true;
  g.add(wallF, wallB, wallL, wallR);

  // Angled open cardboard flaps
  const flapF = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.016, 0.16), cardMat);
  flapF.position.set(0, 0.32, 0.28);
  flapF.rotation.x = 0.65;
  const flapB = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.016, 0.16), cardMat);
  flapB.position.set(0, 0.32, -0.28);
  flapB.rotation.x = -0.65;
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.42), cardMat);
  flapL.position.set(-0.35, 0.31, 0);
  flapL.rotation.z = 0.58;
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.42), cardMat);
  flapR.position.set(0.35, 0.31, 0);
  flapR.rotation.z = -0.58;
  g.add(flapF, flapB, flapL, flapR);

  // Three dual-antenna enterprise routers packed upright & angled inside the open box
  [-0.17, 0.01, 0.18].forEach((rx, idx) => {
    const router = new THREE.Group();
    router.position.set(rx, 0.19 + (idx === 1 ? 0.02 : 0), idx === 1 ? 0.02 : -0.02);
    router.rotation.z = (idx - 1) * 0.09;
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.24, 0.32),
      idx === 1 ? routerBodySilverMat : routerBodyMat
    );
    chassis.castShadow = true;
    router.add(chassis);

    // Upright Wi-Fi antennas sticking cleanly out of the open box
    for (const az of [-0.1, 0.1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.2, 8), routerBodyMat);
      ant.position.set(0, 0.19, az);
      router.add(ant);
    }
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.02, 0.14),
      idx % 2 === 0 ? cyanLedMat : greenLedMat
    );
    led.position.set(0, 0.125, 0);
    router.add(led);
    g.add(router);
  });

  return g;
}

function buildNetworkEquipUnit(
  kind: 'switch' | 'opm' | 'rj45_jar' | 'cable_coil' | 'splicer_case' | 'patch_panel',
  colorHex = 0x0284c7
): THREE.Group {
  const g = new THREE.Group();
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.65 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.7 });

  if (kind === 'switch' || kind === 'patch_panel') {
    const w = 0.56;
    const h = kind === 'switch' ? 0.08 : 0.06;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), chassisMat);
    body.position.y = h / 2;
    body.castShadow = true;
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.04, h * 0.45, 0.012),
      new THREE.MeshBasicMaterial({ color: kind === 'switch' ? 0x38bdf8 : 0xfbbf24 })
    );
    face.position.set(0, h / 2, 0.142);
    g.add(body, face);
  } else if (kind === 'opm') {
    // Handheld Optical Power Meter / Fiber Tester
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.04, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
    );
    body.position.y = 0.02;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.075, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    screen.rotation.x = -Math.PI / 2;
    screen.position.set(0, 0.042, -0.03);
    g.add(body, screen);
  } else if (kind === 'rj45_jar') {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.16, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.52, roughness: 0.12 })
    );
    jar.position.y = 0.08;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14), silverMat);
    lid.position.y = 0.17;
    const plugs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
    );
    plugs.position.y = 0.055;
    g.add(jar, lid, plugs);
  } else if (kind === 'cable_coil') {
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.026, 8, 22),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
    );
    torus.rotation.x = Math.PI / 2;
    torus.position.y = 0.026;
    const torus2 = torus.clone();
    torus2.position.y = 0.068;
    g.add(torus, torus2);
  } else {
    // Rugged Fusion Splicer / OTDR Hard Case
    const hardCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.2, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 })
    );
    hardCase.position.y = 0.1;
    hardCase.castShadow = true;
    const latch1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    latch1.position.set(-0.12, 0.13, 0.172);
    const latch2 = latch1.clone();
    latch2.position.x = 0.12;
    g.add(hardCase, latch1, latch2);
  }
  return g;
}

function buildQuranBook(coverHex = 0x065f46, open = false): THREE.Group {
  const g = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.5 });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78 });

  if (open) {
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.22), coverMat);
    g.add(spine);
    for (const side of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.22), coverMat);
      board.position.set(side * 0.085, 0.02, 0);
      board.rotation.z = side * 0.22;
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.018, 0.2), pageMat);
      pages.position.set(side * 0.08, 0.032, 0);
      pages.rotation.z = side * 0.22;
      g.add(board, pages);
    }
    return g;
  }

  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.22), coverMat);
  cover.castShadow = true;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.028, 0.206), pageMat);
  pages.position.x = 0.006;
  const ornament = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.004, 0.11), goldMat);
  ornament.position.y = 0.019;
  const spineTrim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.038, 0.222), goldMat);
  spineTrim.position.x = -0.072;
  g.add(cover, pages, ornament, spineTrim);
  return g;
}

function buildSandalJepit(soleHex: number, strapHex: number): THREE.Group {
  const pair = new THREE.Group();
  const soleMat = new THREE.MeshStandardMaterial({ color: soleHex, roughness: 0.7 });
  const strapMat = new THREE.MeshStandardMaterial({ color: strapHex, roughness: 0.45 });

  for (const side of [-1, 1]) {
    const sandal = new THREE.Group();
    sandal.position.x = side * 0.068;

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.245), soleMat);
    sole.position.y = 0.009;
    sole.castShadow = true;
    sandal.add(sole);

    // Classic Y-shaped rubber flip-flop strap
    const toePost = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.028, 6), strapMat);
    toePost.position.set(0, 0.022, -0.068);
    sandal.add(toePost);

    for (const s of [-1, 1]) {
      const strapArm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.095, 6), strapMat);
      strapArm.position.set(s * 0.022, 0.032, -0.032);
      strapArm.rotation.x = Math.PI / 2.25;
      strapArm.rotation.z = s * 0.48;
      sandal.add(strapArm);
    }

    pair.add(sandal);
  }
  return pair;
}

export type WorkerActivity =
  | 'default'
  | 'work_pc'
  | 'work_counter'
  | 'relax_seated'
  | 'organize_boxes'
  | 'pantry_coffee'
  | 'wash_hands'
  | 'pray';

export interface OfficeWorkerNPC {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg?: THREE.Group;
  rightLeg?: THREE.Group;
  leftShin?: THREE.Group;
  rightShin?: THREE.Group;
  phaseOffset: number;
  seated: boolean;
  holdingTablet: boolean;
  activity: WorkerActivity;
  baseRotationY: number;
  npcId?: OfficeNpcId;
  helpBadge?: THREE.Sprite;
}

interface StaffAppearancePreset {
  skinHex: number;
  hairHex: number;
  shirtHex: number;
  overshirtHex?: number;
  lapelHex?: number;
  tieHex?: number;
  accentHex?: number;
  pantsHex: number;
  shoeHex?: number;
  hairStyle: HairStyleId;
  outfitStyle:
    | 'tech_jacket'
    | 'street_hoodie'
    | 'smart_vest'
    | 'suit_tie'
    | 'shirt_tie'
    | 'blazer_blouse'
    | 'cardigan_polo'
    | 'smart_blouse';
  glasses: boolean;
  headset?: boolean;
  earrings?: boolean;
  skirt?: boolean;
  idBadgeHex: string;
  idRoleLabel: string;
  irisHex: string;
  lipHex: string;
  browStyle: 'arched' | 'straight' | 'bold';
  expression: 'warm_smile' | 'gentle_smile' | 'confident';
  stubble?: boolean;
  beautyMark?: boolean;
  jawScale?: number;
  faceVariant?: 'default' | 'executive_boss';
}

const MALE_PRESETS: StaffAppearancePreset[] = [
  {
    skinHex: 0xf7cfa9,
    hairHex: 0x241914,
    shirtHex: 0xf8fafc,
    overshirtHex: 0x0f3b66,
    tieHex: 0x38bdf8,
    accentHex: 0x38bdf8,
    pantsHex: 0x1e293b,
    hairStyle: 'quiff',
    outfitStyle: 'tech_jacket',
    glasses: false,
    headset: true,
    idBadgeHex: '#0284c7',
    idRoleLabel: 'SYSADMIN',
    irisHex: '#2f1e14',
    lipHex: '#d58c73',
    browStyle: 'straight',
    expression: 'warm_smile',
    jawScale: 0.9,
  },
  {
    skinHex: 0xf1c298,
    hairHex: 0x2c1d14,
    shirtHex: 0xe0f2fe,
    overshirtHex: 0x0f766e,
    tieHex: 0x1e293b,
    accentHex: 0x2dd4bf,
    pantsHex: 0x1e293b,
    hairStyle: 'comma',
    outfitStyle: 'smart_vest',
    glasses: true,
    idBadgeHex: '#0d9488',
    idRoleLabel: 'NOC OPS',
    irisHex: '#4f351e',
    lipHex: '#cc836c',
    browStyle: 'bold',
    expression: 'confident',
    jawScale: 0.92,
  },
  {
    skinHex: 0xe7b48a,
    hairHex: 0x181412,
    shirtHex: 0xf1f5f9,
    overshirtHex: 0x1e3a5f,
    tieHex: 0x7c3aed,
    accentHex: 0xa78bfa,
    pantsHex: 0x1f2937,
    hairStyle: 'slick',
    outfitStyle: 'suit_tie',
    glasses: false,
    idBadgeHex: '#2563eb',
    idRoleLabel: 'INFRA',
    irisHex: '#261810',
    lipHex: '#c27963',
    browStyle: 'bold',
    expression: 'confident',
    stubble: true,
    jawScale: 0.93,
  },
  {
    skinHex: 0xf4caa2,
    hairHex: 0x3b2618,
    shirtHex: 0xe2e8f0,
    overshirtHex: 0x0f4c3a,
    tieHex: 0x34d399,
    accentHex: 0x34d399,
    pantsHex: 0x27272a,
    hairStyle: 'crop',
    outfitStyle: 'street_hoodie',
    glasses: false,
    headset: true,
    idBadgeHex: '#059669',
    idRoleLabel: 'NET ENG',
    irisHex: '#1f425c',
    lipHex: '#d08972',
    browStyle: 'straight',
    expression: 'gentle_smile',
    stubble: true,
    jawScale: 0.91,
  },
  {
    skinHex: 0xedb890,
    hairHex: 0x1c1917,
    shirtHex: 0xede9fe,
    overshirtHex: 0x312e81,
    tieHex: 0x38bdf8,
    accentHex: 0x818cf8,
    pantsHex: 0x1e293b,
    hairStyle: 'quiff',
    outfitStyle: 'tech_jacket',
    glasses: true,
    idBadgeHex: '#4f46e5',
    idRoleLabel: 'DEVOPS',
    irisHex: '#3c2618',
    lipHex: '#c88069',
    browStyle: 'bold',
    expression: 'warm_smile',
    jawScale: 0.91,
  },
  {
    skinHex: 0xf8d2ae,
    hairHex: 0x452b1b,
    shirtHex: 0xf0fdf4,
    overshirtHex: 0x78350f,
    tieHex: 0xf59e0b,
    accentHex: 0xfbbf24,
    pantsHex: 0x1c1917,
    hairStyle: 'comma',
    outfitStyle: 'cardigan_polo',
    glasses: false,
    idBadgeHex: '#0284c7',
    idRoleLabel: 'SUPPORT',
    irisHex: '#4a351c',
    lipHex: '#d48d75',
    browStyle: 'arched',
    expression: 'warm_smile',
    jawScale: 0.89,
  },
  {
    skinHex: 0xe6b187,
    hairHex: 0x18181b,
    shirtHex: 0xf8fafc,
    overshirtHex: 0x7f1d32,
    tieHex: 0xfb7185,
    accentHex: 0xfb7185,
    pantsHex: 0x1e293b,
    hairStyle: 'slick',
    outfitStyle: 'suit_tie',
    glasses: false,
    idBadgeHex: '#be123c',
    idRoleLabel: 'WIFI ENG',
    irisHex: '#2a1c14',
    lipHex: '#c07862',
    browStyle: 'bold',
    expression: 'confident',
    stubble: true,
    jawScale: 0.93,
  },
  {
    skinHex: 0xf3c69f,
    hairHex: 0x271c16,
    shirtHex: 0xdbeafe,
    overshirtHex: 0x1e3a5f,
    tieHex: 0x38bdf8,
    accentHex: 0x38bdf8,
    pantsHex: 0x1e293b,
    hairStyle: 'crop',
    outfitStyle: 'smart_vest',
    glasses: true,
    idBadgeHex: '#0284c7',
    idRoleLabel: 'STAFF',
    irisHex: '#355020',
    lipHex: '#cc856e',
    browStyle: 'straight',
    expression: 'gentle_smile',
    jawScale: 0.91,
  },
  {
    skinHex: 0xf0be95,
    hairHex: 0x1c1917,
    shirtHex: 0xf8fafc,
    overshirtHex: 0x0f172a,
    tieHex: 0x0369a1,
    accentHex: 0x38bdf8,
    pantsHex: 0x0f172a,
    hairStyle: 'comma',
    outfitStyle: 'suit_tie',
    glasses: false,
    idBadgeHex: '#0284c7',
    idRoleLabel: 'LEAD',
    irisHex: '#2f1e14',
    lipHex: '#cb836c',
    browStyle: 'bold',
    expression: 'warm_smile',
    jawScale: 0.92,
  },
  {
    skinHex: 0xc98a60,
    hairHex: 0x111827,
    shirtHex: 0xfefce8,
    overshirtHex: 0x3f6212,
    tieHex: 0xca8a04,
    accentHex: 0x84cc16,
    pantsHex: 0x57534e,
    hairStyle: 'pompadour',
    outfitStyle: 'shirt_tie',
    glasses: false,
    idBadgeHex: '#15803d',
    idRoleLabel: 'CLOUD',
    irisHex: '#1f2937',
    lipHex: '#a86552',
    browStyle: 'bold',
    expression: 'confident',
    stubble: true,
    jawScale: 1.0,
  },
  {
    skinHex: 0xdca278,
    hairHex: 0x4a2c1d,
    shirtHex: 0xfff1f2,
    overshirtHex: 0x881337,
    tieHex: 0xf43f5e,
    accentHex: 0xfb7185,
    pantsHex: 0x1e3a5f,
    hairStyle: 'two_block',
    outfitStyle: 'cardigan_polo',
    glasses: true,
    idBadgeHex: '#be123c',
    idRoleLabel: 'SECURITY',
    irisHex: '#3b2416',
    lipHex: '#b8725e',
    browStyle: 'straight',
    expression: 'gentle_smile',
    jawScale: 0.94,
  },
  {
    skinHex: 0xb8784e,
    hairHex: 0x475569,
    shirtHex: 0xe0f2fe,
    overshirtHex: 0x1e293b,
    tieHex: 0x0ea5e9,
    accentHex: 0x38bdf8,
    pantsHex: 0x334155,
    hairStyle: 'wavy_curl',
    outfitStyle: 'smart_vest',
    glasses: true,
    idBadgeHex: '#0369a1',
    idRoleLabel: 'DIRECTOR',
    irisHex: '#281a12',
    lipHex: '#a46452',
    browStyle: 'bold',
    expression: 'warm_smile',
    stubble: true,
    jawScale: 1.02,
  },
];

const FEMALE_PRESETS: StaffAppearancePreset[] = [
  {
    skinHex: 0xf9d3b0,
    hairHex: 0x241812,
    shirtHex: 0xf8fafc,
    overshirtHex: 0x0891b2,
    accentHex: 0x38bdf8,
    pantsHex: 0x1e293b,
    hairStyle: 'long_wave',
    outfitStyle: 'blazer_blouse',
    glasses: false,
    earrings: true,
    skirt: true,
    idBadgeHex: '#0891b2',
    idRoleLabel: 'FIBER LAB',
    irisHex: '#3b2316',
    lipHex: '#e11d48',
    browStyle: 'arched',
    expression: 'warm_smile',
    beautyMark: true,
    jawScale: 0.86,
  },
  {
    skinHex: 0xf4c7a0,
    hairHex: 0x1b1512,
    shirtHex: 0xf8fafc,
    overshirtHex: 0x4c1d95,
    accentHex: 0xa78bfa,
    pantsHex: 0x1e293b,
    hairStyle: 'ponytail',
    outfitStyle: 'tech_jacket',
    glasses: true,
    headset: true,
    earrings: true,
    idBadgeHex: '#7c3aed',
    idRoleLabel: 'ANALYST',
    irisHex: '#2b1b12',
    lipHex: '#db2777',
    browStyle: 'straight',
    expression: 'confident',
    jawScale: 0.86,
  },
  {
    skinHex: 0xf7cfa9,
    hairHex: 0x3a2419,
    shirtHex: 0xe0f2fe,
    overshirtHex: 0x1e3a5f,
    accentHex: 0x38bdf8,
    pantsHex: 0x0f172a,
    hairStyle: 'sleek_bob',
    outfitStyle: 'blazer_blouse',
    glasses: false,
    earrings: true,
    skirt: true,
    idBadgeHex: '#0284c7',
    idRoleLabel: 'FRONT DESK',
    irisHex: '#4f351e',
    lipHex: '#e11d48',
    browStyle: 'arched',
    expression: 'warm_smile',
    jawScale: 0.86,
  },
  {
    skinHex: 0xebb991,
    hairHex: 0x1c1715,
    shirtHex: 0xf0f9ff,
    overshirtHex: 0x0f766e,
    accentHex: 0x34d399,
    pantsHex: 0x1e293b,
    hairStyle: 'chignon',
    outfitStyle: 'smart_vest',
    glasses: false,
    earrings: true,
    idBadgeHex: '#0d9488',
    idRoleLabel: 'CLIENT OPS',
    irisHex: '#281a12',
    lipHex: '#be123c',
    browStyle: 'arched',
    expression: 'gentle_smile',
    beautyMark: true,
    jawScale: 0.87,
  },
  {
    skinHex: 0xf8d2ae,
    hairHex: 0x2e1f16,
    shirtHex: 0xfef2f2,
    overshirtHex: 0x881337,
    accentHex: 0xfb7185,
    pantsHex: 0x1e293b,
    hairStyle: 'long_wave',
    outfitStyle: 'street_hoodie',
    glasses: false,
    earrings: true,
    idBadgeHex: '#be123c',
    idRoleLabel: 'PRODUCT',
    irisHex: '#1f425c',
    lipHex: '#f43f5e',
    browStyle: 'straight',
    expression: 'warm_smile',
    jawScale: 0.85,
  },
  {
    skinHex: 0xf1c299,
    hairHex: 0x181412,
    shirtHex: 0xf5f3ff,
    overshirtHex: 0x334155,
    accentHex: 0xa78bfa,
    pantsHex: 0x0f172a,
    hairStyle: 'ponytail',
    outfitStyle: 'blazer_blouse',
    glasses: true,
    earrings: true,
    skirt: true,
    idBadgeHex: '#6d28d9',
    idRoleLabel: 'HR / OPS',
    irisHex: '#3b2416',
    lipHex: '#e11d48',
    browStyle: 'arched',
    expression: 'gentle_smile',
    jawScale: 0.86,
  },
  {
    skinHex: 0xdca278,
    hairHex: 0x4a2c1d,
    shirtHex: 0xfefce8,
    overshirtHex: 0xd97706,
    accentHex: 0xfbbf24,
    pantsHex: 0x451a03,
    hairStyle: 'side_braid',
    outfitStyle: 'smart_blouse',
    glasses: false,
    earrings: true,
    skirt: true,
    idBadgeHex: '#d97706',
    idRoleLabel: 'FINANCE',
    irisHex: '#2f1e14',
    lipHex: '#c25e68',
    browStyle: 'arched',
    expression: 'warm_smile',
    beautyMark: true,
    jawScale: 0.88,
  },
  {
    skinHex: 0xc98a60,
    hairHex: 0x111827,
    shirtHex: 0xd1fae5,
    overshirtHex: 0x065f46,
    accentHex: 0x34d399,
    pantsHex: 0x1e293b,
    hairStyle: 'high_bun',
    outfitStyle: 'cardigan_polo',
    glasses: true,
    earrings: true,
    idBadgeHex: '#059669',
    idRoleLabel: 'QA LEAD',
    irisHex: '#1f2937',
    lipHex: '#b85a58',
    browStyle: 'straight',
    expression: 'confident',
    jawScale: 0.9,
  },
  {
    skinHex: 0xf6d5b8,
    hairHex: 0x6b2c20,
    shirtHex: 0xfdf2f8,
    overshirtHex: 0x9d174d,
    accentHex: 0xf472b6,
    pantsHex: 0x78716c,
    hairStyle: 'hime_bangs',
    outfitStyle: 'blazer_blouse',
    glasses: false,
    earrings: true,
    idBadgeHex: '#db2777',
    idRoleLabel: 'UI/UX',
    irisHex: '#4a3222',
    lipHex: '#e11d48',
    browStyle: 'arched',
    expression: 'warm_smile',
    jawScale: 0.85,
  },
  {
    skinHex: 0xe8b892,
    hairHex: 0x2f1d14,
    shirtHex: 0xe0f2fe,
    overshirtHex: 0x1d4ed8,
    accentHex: 0x60a5fa,
    pantsHex: 0x1e3a5f,
    hairStyle: 'wolf_layer',
    outfitStyle: 'tech_jacket',
    glasses: false,
    headset: true,
    idBadgeHex: '#2563eb',
    idRoleLabel: 'HELPDESK',
    irisHex: '#1f425c',
    lipHex: '#d48278',
    browStyle: 'bold',
    expression: 'gentle_smile',
    jawScale: 0.87,
  },
];

let malePresetCursor = 0;
let femalePresetCursor = 0;

function buildOfficeWorkerNPC(opts: {
  shirtHex: number;
  hairHex: number;
  female?: boolean;
  seated?: boolean;
  holdingTablet?: boolean;
  activity?: WorkerActivity;
  phaseOffset?: number;
  presetIndex?: number;
  styleOverrides?: Partial<StaffAppearancePreset>;
}): OfficeWorkerNPC {
  const isFemale = Boolean(opts.female);
  const basePreset = isFemale
    ? FEMALE_PRESETS[(opts.presetIndex ?? femalePresetCursor++) % FEMALE_PRESETS.length]
    : MALE_PRESETS[(opts.presetIndex ?? malePresetCursor++) % MALE_PRESETS.length];
  const preset: StaffAppearancePreset = opts.styleOverrides
    ? { ...basePreset, ...opts.styleOverrides }
    : basePreset;
  const seated = Boolean(opts.seated);
  const holdingTablet = Boolean(opts.holdingTablet);
  const activity: WorkerActivity = opts.activity ?? 'default';

  const human = buildHumanCharacter({
    skinHex: preset.skinHex,
    hairHex: preset.hairHex,
    shirtHex: preset.shirtHex,
    overshirtHex: preset.overshirtHex,
    lapelHex: preset.lapelHex,
    tieHex: preset.tieHex,
    accentHex: preset.accentHex,
    pantsHex: preset.pantsHex,
    shoeHex: preset.shoeHex,
    hairStyle: preset.hairStyle,
    outfitStyle: preset.outfitStyle,
    glasses: preset.glasses,
    headset: preset.headset,
    earrings: preset.earrings,
    skirt: Boolean(preset.skirt && !seated),
    idBadgeHex: preset.idBadgeHex,
    idRoleLabel: preset.idRoleLabel,
    irisHex: preset.irisHex,
    lipHex: preset.lipHex,
    browStyle: preset.browStyle,
    expression: preset.expression,
    stubble: preset.stubble,
    beautyMark: preset.beautyMark,
    jawScale: preset.jawScale,
    faceVariant: preset.faceVariant,
    female: isFemale,
    watch: true,
    lanyard: true,
    seated: false,
  });

  if (seated) {
    human.hips.position.y = 0.56;
    if (human.leftLeg) human.leftLeg.rotation.x = -Math.PI / 2;
    if (human.rightLeg) human.rightLeg.rotation.x = -Math.PI / 2;
    if (human.leftShin) human.leftShin.rotation.x = Math.PI / 2;
    if (human.rightShin) human.rightShin.rotation.x = Math.PI / 2;
  }

  if (activity === 'organize_boxes') {
    human.torso.rotation.x = 0.22;
    human.leftArm.rotation.x = -0.72;
    human.rightArm.rotation.x = -0.72;
    human.leftArm.rotation.z = -0.14;
    human.rightArm.rotation.z = 0.14;
    human.leftForearm.rotation.x = -0.74;
    human.rightForearm.rotation.x = -0.74;

    // Held cardboard box neatly carried in both hands
    const heldBox = new THREE.Group();
    heldBox.position.set(0, 0.04, 0.34);
    heldBox.rotation.x = 0.14;
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xc49a6c, roughness: 0.85 })
    );
    boxMesh.castShadow = true;
    const tapeStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.02, 0.055),
      new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.5 })
    );
    tapeStrip.position.y = 0.105;
    heldBox.add(boxMesh, tapeStrip);
    human.torso.add(heldBox);
  } else if (activity === 'work_pc') {
    human.torso.rotation.x = 0.12;
    human.leftArm.rotation.set(-0.56, 0, -0.16);
    human.leftForearm.rotation.set(-1.04, 1.38, 0);
    human.rightArm.rotation.set(-0.58, 0, -0.26);
    human.rightForearm.rotation.set(-1.02, -1.38, 0);
  } else if (activity === 'work_counter') {
    human.torso.rotation.x = 0.1;
    human.leftArm.rotation.set(-0.68, 0, -0.16);
    human.leftForearm.rotation.set(-1.24, 1.38, 0);
    human.rightArm.rotation.set(-0.7, 0, -0.25);
    human.rightForearm.rotation.set(-1.22, -1.38, 0);
  } else if (activity === 'relax_seated') {
    human.torso.rotation.x = 0.04;
    human.leftArm.rotation.set(-0.34, 0, -0.04);
    human.leftForearm.rotation.set(-0.88, 0.7, 0);
    human.rightArm.rotation.set(-0.34, 0, 0.04);
    human.rightForearm.rotation.set(-0.88, -0.7, 0);
  } else if (seated || holdingTablet) {
    human.leftArm.rotation.x = -0.45;
    human.rightArm.rotation.x = -0.45;
    human.leftForearm.rotation.x = -0.95;
    human.rightForearm.rotation.x = -0.95;
  } else {
    human.leftForearm.rotation.x = -0.25;
    human.rightForearm.rotation.x = -0.25;
  }

  if (holdingTablet && activity === 'default') {
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.016, 0.17),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.42,
      })
    );
    tablet.position.set(0, 0.24, 0.34);
    tablet.rotation.x = 0.35;
    human.torso.add(tablet);
  }

  return {
    group: human.group,
    hips: human.hips,
    torso: human.torso,
    headGroup: human.headGroup,
    leftArm: human.leftArm,
    leftForearm: human.leftForearm,
    rightArm: human.rightArm,
    rightForearm: human.rightForearm,
    leftLeg: human.leftLeg,
    rightLeg: human.rightLeg,
    leftShin: human.leftShin,
    rightShin: human.rightShin,
    phaseOffset: opts.phaseOffset ?? Math.random() * 6,
    seated,
    holdingTablet,
    activity,
    baseRotationY: 0,
  };
}

function buildObjectiveBeacon(colorHex = 0xf59e0b): THREE.Group {
  // Grounded architectural floor target ring (zero floating markers above heads)
  const g = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.5, 32),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
  );
  outerRing.rotation.x = -Math.PI / 2;

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.28, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
    })
  );
  innerRing.rotation.x = -Math.PI / 2;

  g.add(outerRing, innerRing);
  return g;
}

function buildWallACUnit(accentHex = 0x38bdf8): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.34,
    metalness: 0.08,
  });
  const intakeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.45,
  });
  const ventMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.27, 0.19), bodyMat);
  body.castShadow = true;
  g.add(body);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.16), intakeMat);
  topTrim.position.set(0, 0.125, -0.01);
  g.add(topTrim);

  const outlet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.03), ventMat);
  outlet.position.set(0, -0.095, 0.09);
  g.add(outlet);

  const louver = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.015, 0.06), bodyMat);
  louver.position.set(0, -0.105, 0.115);
  louver.rotation.x = 0.45;
  g.add(louver);

  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.018, 0.015),
    new THREE.MeshBasicMaterial({ color: accentHex })
  );
  led.position.set(0.36, -0.02, 0.098);
  g.add(led);

  return g;
}

export interface DataPacketVisual {
  mesh: THREE.Mesh;
  curve: THREE.CatmullRomCurve3;
  offset: number;
  speed: number;
  channel: 'wired1' | 'wired2' | 'wifi' | 'core';
}

export interface ExitDoorVisual {
  id: 'exit_front' | 'exit_patio' | 'exit_west' | 'exit_east';
  x: number;
  z: number;
  axis: 'x' | 'z';
  leftLeaf: THREE.Group;
  rightLeaf: THREE.Group;
  closedLeftPos: number;
  closedRightPos: number;
  openOffset: number;
}

export interface OfficeBuildingSceneRefs {
  group: THREE.Group;
  officeRoofGroup: THREE.Group;
  officeSouthFacadeGroup: THREE.Group;
  exitDoors: ExitDoorVisual[];
  exitDoorInteractables: THREE.Object3D[];
  serverStatusMat: THREE.MeshStandardMaterial;
  apRingMat: THREE.MeshStandardMaterial;
  pc1ScreenMat: THREE.MeshStandardMaterial;
  pc2ScreenMat: THREE.MeshStandardMaterial;
  pc1LedMat: THREE.MeshStandardMaterial;
  pc2LedMat: THREE.MeshStandardMaterial;
  pc1Cable: THREE.Mesh;
  pc2Cable: THREE.Mesh;
  messyCablesGroup: THREE.Group;
  tidiedCablesGroup: THREE.Group;
  workers: OfficeWorkerNPC[];
  npcWorkers: Record<OfficeNpcId, OfficeWorkerNPC>;
  bossWorker: OfficeWorkerNPC;
  npcInteractables: THREE.Object3D[];
  beacons: Record<WorkstationTargetId, THREE.Group>;
  bossReportBadge: THREE.Sprite;
  wifiWaveRings: THREE.Mesh[];
  dataPackets: DataPacketVisual[];
  updateNocMonitor: (state: MonitorScreenState) => void;
  updateStationScreen: (
    id:
      | 'client_pc_1'
      | 'client_pc_2'
      | 'employee_pc_reception'
      | 'employee_pc_os'
      | 'employee_pc_meeting',
    theme: EmployeeScreenTheme,
    title: string,
    subtitle: string,
    detail: string
  ) => void;
  interactables: THREE.Object3D[];
  supplyInteractables: THREE.Object3D[];
  seatInteractables: THREE.Object3D[];
  doorInteractables: THREE.Object3D[];
  roomDoors: Record<RoomDoorId, { leftPivot: THREE.Group; rightPivot: THREE.Group }>;
}

export function buildOfficeBuilding(maxAnisotropy: number): OfficeBuildingSceneRefs {
  malePresetCursor = 0;
  femalePresetCursor = 0;
  const group = new THREE.Group();
  const officeRoofGroup = new THREE.Group();
  const officeSouthFacadeGroup = new THREE.Group();
  const exitDoors: ExitDoorVisual[] = [];
  const exitDoorInteractables: THREE.Object3D[] = [];
  const interactables: THREE.Object3D[] = [];
  const supplyInteractables: THREE.Object3D[] = [];
  const seatInteractables: THREE.Object3D[] = [];
  const doorInteractables: THREE.Object3D[] = [];
  const roomDoors = {} as Record<RoomDoorId, { leftPivot: THREE.Group; rightPivot: THREE.Group }>;
  const npcInteractables: THREE.Object3D[] = [];
  const workers: OfficeWorkerNPC[] = [];
  const npcWorkers = {} as Record<OfficeNpcId, OfficeWorkerNPC>;
  const helpBadgeTex = createHelpPopupTexture();

  const registerAskingNpc = (worker: OfficeWorkerNPC, npcId: OfficeNpcId) => {
    worker.npcId = npcId;
    worker.baseRotationY = worker.group.rotation.y;

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, worker.seated ? 1.3 : 1.72, 0.62),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = worker.seated ? 0.84 : 0.92;
    worker.group.add(hitMesh);

    const badge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: helpBadgeTex,
        transparent: true,
        depthWrite: false,
      })
    );
    badge.position.set(0, worker.seated ? 1.66 : 2.02, 0);
    badge.scale.set(0.82, 0.34, 1);
    worker.helpBadge = badge;
    worker.group.add(badge);

    worker.group.traverse((child) => {
      child.userData.npcId = npcId;
    });
    npcInteractables.push(worker.group);
    npcWorkers[npcId] = worker;
  };

  const registerChatNpc = (worker: OfficeWorkerNPC, npcId: OfficeNpcId) => {
    worker.npcId = npcId;
    worker.baseRotationY = worker.group.rotation.y;

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, worker.seated ? 1.3 : 1.72, 0.62),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = worker.seated ? 0.84 : 0.92;
    worker.group.add(hitMesh);

    worker.group.traverse((child) => {
      child.userData.npcId = npcId;
    });
    npcInteractables.push(worker.group);
    npcWorkers[npcId] = worker;
  };

  const lightPlasterMat = new THREE.MeshStandardMaterial({
    map: createLightPlasterTexture(maxAnisotropy),
    roughness: 0.82,
    metalness: 0.02,
  });
  const warmWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85, metalness: 0.02 });
  // Unified warm cream floor palette across all rooms and corridor (distinct from off-white walls)
  const corridorTileMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 32, 2, maxAnisotropy),
    roughness: 0.68,
    metalness: 0.03,
  });
  const techFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.64,
    metalness: 0.04,
  });
  const labStoneFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.66,
    metalness: 0.04,
  });
  const pantryPeachFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.65,
    metalness: 0.04,
  });
  const toiletPastelFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.58,
    metalness: 0.04,
  });
  const oakFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelWoodFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', maxAnisotropy),
    roughness: 0.64,
    metalness: 0.03,
  });

  const woodDeskMat = new THREE.MeshStandardMaterial({
    map: createDeskWoodTexture(maxAnisotropy),
    color: 0xd6b895,
    roughness: 0.52,
  });
  const lightDeskMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.08 });
  const slateFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.55 });
  const darkHardwareMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.72 });
  // Clean neutral architectural clear-slate glass (crisp, non-colorful)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.08,
    metalness: 0.12,
    reflectivity: 0.85,
    clearcoat: 0.8,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  // 1. Floor Slabs + Subtle Warm Cream Corridor Center Guide Strip
  const corridorSlab = new THREE.Mesh(new THREE.PlaneGeometry(48, 2.6), corridorTileMat);
  corridorSlab.rotation.x = -Math.PI / 2;
  corridorSlab.position.set(9, 0, 0);
  corridorSlab.receiveShadow = true;
  group.add(corridorSlab);

  const corridorGuide = new THREE.Mesh(
    new THREE.PlaneGeometry(45.5, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe3d1b6, roughness: 0.72 })
  );
  corridorGuide.rotation.x = -Math.PI / 2;
  corridorGuide.position.set(9, 0.003, 0);
  corridorGuide.receiveShadow = true;
  group.add(corridorGuide);

  const musholaMarbleMat = new THREE.MeshStandardMaterial({
    map: createPastelWoodFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', maxAnisotropy),
    roughness: 0.58,
    metalness: 0.04,
  });
  const wudhuTileFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.44,
  });
  const bossCreamFloorMat = new THREE.MeshStandardMaterial({
    map: createPastelTileFloorTexture('#efe0ca', '#e8d7be', '#d9c5a9', 4, 4, maxAnisotropy),
    roughness: 0.48,
    metalness: 0.03,
  });

  OFFICE_ROOMS.forEach((rm, idx) => {
    const fMat =
      rm.id === 'r13_mushola'
        ? musholaMarbleMat
        : rm.id === 'r14_wudhu'
          ? wudhuTileFloorMat
          : rm.id === 'r15_boss' || rm.id === 'r06_reception'
            ? bossCreamFloorMat
            : rm.id === 'r16_lounge'
              ? oakFloorMat
              : rm.id === 'r10_pantry' || rm.id === 'r11_kitchen'
                ? pantryPeachFloorMat
                : rm.id === 'r12_toilet'
                  ? toiletPastelFloorMat
                  : idx < 2
                    ? techFloorMat
                    : idx < 4
                      ? labStoneFloorMat
                      : oakFloorMat;
    const isReception = rm.id === 'r06_reception';
    const floorW = isReception
      ? 10.2
      : rm.id === 'r05_meeting'
        ? 7.2
        : rm.id === 'r04_lab' || rm.id === 'r11_kitchen'
          ? 5.4
          : 6.0;
    const floorX = isReception
      ? -14.1
      : rm.id === 'r04_lab'
        ? 5.7
        : rm.id === 'r11_kitchen'
          ? 18.3
          : rm.x;
    const fMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(floorW, 6.2),
      fMat
    );
    fMesh.rotation.x = -Math.PI / 2;
    fMesh.position.set(floorX, 0.004, rm.z < 0 ? -4.4 : 4.4);
    fMesh.receiveShadow = true;
    group.add(fMesh);
  });

  // 2. Perimeter Walls + Skyline Daylight Windows (Raised 3.80m Office Ceiling Height)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(48.2, 3.8, 0.2), lightPlasterMat);
  backWall.position.set(9, 1.9, -7.5);
  backWall.receiveShadow = true;
  group.add(backWall);

  const cityscapeTex = createWindowCityscapeTexture(maxAnisotropy);
  const createCurtainFabricTexture = (baseHex: string, foldHex: string) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, foldHex);
      grad.addColorStop(0.5, baseHex);
      grad.addColorStop(1, foldHex);
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 16, 128);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < 128; y += 4) {
      ctx.fillRect(0, y, 128, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  const curtainPaletteByX: Record<number, { base: string; fold: string; tie: number }> = {
    0: { base: '#f5eadb', fold: '#dfceb4', tie: 0xc99a49 },
    6: { base: '#f5eadb', fold: '#dfceb4', tie: 0xc99a49 },
    12: { base: '#f5eadb', fold: '#dfceb4', tie: 0xc99a49 },
    18: { base: '#f5eadb', fold: '#dfceb4', tie: 0xc99a49 },
    24: { base: '#f5eadb', fold: '#dfceb4', tie: 0xb6a36e },
  };
  const curtainRodMat = new THREE.MeshStandardMaterial({
    color: 0xc99a49,
    roughness: 0.28,
    metalness: 0.82,
  });
  const woodWinFrameMat = new THREE.MeshStandardMaterial({
    color: 0x855228,
    roughness: 0.58,
    metalness: 0.06,
  });
  const woodSillMat = new THREE.MeshStandardMaterial({
    color: 0xb99465,
    roughness: 0.52,
    metalness: 0.04,
  });
  const potClayMat = new THREE.MeshStandardMaterial({ color: 0xb85c34, roughness: 0.78 });
  const potSoilMat = new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.95 });
  const sproutLeafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55, side: THREE.DoubleSide });

  const buildWindowSillSeedlings = (width: number, sillY: number, potCount: number) => {
    const sg = new THREE.Group();
    const sill = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, 0.22), woodSillMat);
    sill.position.set(0, sillY, 0.06);
    sill.castShadow = true;
    sill.receiveShadow = true;
    sg.add(sill);

    for (let i = 0; i < potCount; i++) {
      const px = potCount > 1 ? ((i / (potCount - 1)) - 0.5) * (width - 1.35) : 0;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.04, 0.095, 10), potClayMat);
      pot.position.set(px, sillY + 0.078, 0.065);
      pot.castShadow = true;
      const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.022, 10), potClayMat);
      potRim.position.set(px, sillY + 0.12, 0.065);
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.01, 10), potSoilMat);
      soil.position.set(px, sillY + 0.128, 0.065);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.075, 6), sproutLeafMat);
      stem.position.set(px, sillY + 0.165, 0.065);

      for (const lx of [-1, 1]) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), sproutLeafMat);
        leaf.scale.set(1.35, 0.4, 0.8);
        leaf.position.set(px + lx * 0.024, sillY + 0.195, 0.065);
        leaf.rotation.z = lx * -0.45;
        sg.add(leaf);
      }
      sg.add(pot, potRim, soil, stem);
    }
    return sg;
  };

  // Straight Full-Length Wavy-Pleat Grommet Curtain Panels on a Slim Golden Rod (no waist tie-backs)
  const buildWindowCurtain = (opts: {
    width: number;
    height: number;
    topY: number;
    baseHex: string;
    foldHex: string;
    tieHex?: number;
    pleatCount?: number;
    drapeSpan?: number;
    includeSheer?: boolean;
  }) => {
    const cg = new THREE.Group();
    const fabricMat = new THREE.MeshStandardMaterial({
      map: createCurtainFabricTexture(opts.baseHex, opts.foldHex),
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const eyeletMat = new THREE.MeshStandardMaterial({ color: 0x926a2a, roughness: 0.35, metalness: 0.72 });

    const rodLen = opts.width + 0.18;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, rodLen, 10), curtainRodMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, opts.topY - 0.03, 0);
    cg.add(rod);

    for (const fx of [-rodLen / 2 - 0.018, rodLen / 2 + 0.018]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), curtainRodMat);
      finial.position.set(fx, opts.topY - 0.03, 0);
      cg.add(finial);
    }

    const panelW = opts.drapeSpan ?? Math.min(1.06, opts.width * 0.25);
    const waveCount = Math.max(4, opts.pleatCount ?? 6);
    const waveAmp = 0.036;
    const thick = 0.014;
    const steps = waveCount * 8;

    const waveShape = new THREE.Shape();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = (u - 0.5) * panelW;
      const sy = Math.sin(u * waveCount * Math.PI * 2) * waveAmp + thick * 0.5;
      if (i === 0) waveShape.moveTo(sx, sy);
      else waveShape.lineTo(sx, sy);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const sx = (u - 0.5) * panelW;
      const sy = Math.sin(u * waveCount * Math.PI * 2) * waveAmp - thick * 0.5;
      waveShape.lineTo(sx, sy);
    }
    waveShape.closePath();

    const drapeGeo = new THREE.ExtrudeGeometry(waveShape, {
      depth: opts.height,
      bevelEnabled: false,
      curveSegments: 6,
    });

    const edgeOffset = opts.width / 2 - panelW / 2 - 0.01;
    for (const side of [-1, 1]) {
      const cx = side * edgeOffset;
      const panel = new THREE.Mesh(drapeGeo, fabricMat);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(cx, opts.topY, 0.018);
      panel.castShadow = true;
      panel.receiveShadow = true;
      cg.add(panel);

      // Subtle brass grommet rings along the top curtain rod wave crests
      for (let gIdx = 0; gIdx < waveCount; gIdx++) {
        const gx = cx + ((gIdx + 0.5) / waveCount - 0.5) * panelW;
        const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 10), eyeletMat);
        grommet.rotation.y = Math.PI / 2;
        grommet.position.set(gx, opts.topY - 0.028, 0.018);
        cg.add(grommet);
      }
    }
    return cg;
  };

  const bossSkyWindowTex = createBossSkyWindowTexture(maxAnisotropy);
  const bossWinFrameMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.04,
  });

  for (const wx of [0, 6, 12, 18, 24]) {
    const isMusholaWindow = wx === 24;
    const activeWinFrameMat = isMusholaWindow ? bossWinFrameMat : woodWinFrameMat;
    // Tall window glass (sky + clouds for Mushola, cityscape for others; Ruang Bos has solid wide backdrop wall without glass)
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 2.28),
      new THREE.MeshBasicMaterial({ map: isMusholaWindow ? bossSkyWindowTex : cityscapeTex })
    );
    winGlass.position.set(wx, 1.99, -7.37);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.11, 0.22), activeWinFrameMat);
    topBar.position.set(wx, 3.16, -7.42);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.09, 0.22), activeWinFrameMat);
    botBar.position.set(wx, 0.84, -7.42);
    for (const sx of [-1.86, 1.86]) {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.4, 0.22), activeWinFrameMat);
      sideBar.position.set(wx + sx, 2.0, -7.42);
      group.add(sideBar);
    }
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.28, 0.1), activeWinFrameMat);
    mullionV.position.set(isMusholaWindow ? wx : wx - 0.58, 1.99, -7.35);
    const latch = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.14, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.7, roughness: 0.25 })
    );
    latch.position.set(isMusholaWindow ? wx : wx - 0.58, 1.88, -7.29);
    group.add(winGlass, topBar, botBar, mullionV, latch);

    if (!isMusholaWindow) {
      // Minimalist Wooden Sill with 2 spaced Seedling Pots inside non-mushola windows
      const sillGroup = buildWindowSillSeedlings(3.62, 0.79, 2);
      sillGroup.position.set(wx, 0, -7.36);
      group.add(sillGroup);
    }

    const pal = curtainPaletteByX[wx] ?? { base: '#f5eadb', fold: '#dfceb4', tie: 0xc99a49 };
    const curtainGroup = buildWindowCurtain({
      width: 4.35,
      height: 3.77,
      topY: 3.78,
      baseHex: pal.base,
      foldHex: pal.fold,
      pleatCount: 6,
      drapeSpan: isMusholaWindow ? 1.02 : 0.96,
    });
    curtainGroup.position.set(wx, 0, -7.22);
    group.add(curtainGroup);
  }

  // Back wall clean flush base trim (matches light wall color, no black stripe)
  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(48.2, 0.1, 0.24), warmWallMat);
  backBaseboard.position.set(9, 0.05, -7.49);
  group.add(backBaseboard);

  const createExitSignTexture = (text: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, 256, 80);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 72);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '700 32px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 42);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };
  const exitSignTex = createExitSignTexture('MASUK · KELUAR');
  const exitSignMat = new THREE.MeshStandardMaterial({
    map: exitSignTex,
    emissive: 0x10b981,
    emissiveMap: exitSignTex,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const handleSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  });

  const buildSlidingGlassLeaf = (w: number, h: number, alongZ: boolean) => {
    const leaf = new THREE.Group();
    const gW = alongZ ? 0.04 : w;
    const gD = alongZ ? w : 0.04;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(gW, h - 0.16, gD), glassMat);
    pane.position.y = h / 2;

    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.06 : w, 0.08, alongZ ? w : 0.06),
      slateFrameMat
    );
    topRail.position.y = h - 0.04;
    const botRail = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.065 : w, 0.12, alongZ ? w : 0.065),
      slateFrameMat
    );
    botRail.position.y = 0.06;

    for (const s of [-1, 1]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(alongZ ? 0.06 : 0.06, h, alongZ ? 0.06 : 0.06),
        slateFrameMat
      );
      stile.position.set(alongZ ? 0 : s * (w / 2 - 0.03), h / 2, alongZ ? s * (w / 2 - 0.03) : 0);
      leaf.add(stile);
    }

    const pushBar = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.12 : w * 0.56, 0.035, alongZ ? w * 0.56 : 0.12),
      handleSteelMat
    );
    pushBar.position.y = 1.02;

    leaf.add(pane, topRail, botRail, pushBar);
    return leaf;
  };

  // East & West Side Perimeter Walls (x = -15 north wing open at Reception south-west expansion; x = -19.2 Reception wing; x = 33 east wing)
  for (const sx of [-15, 33]) {
    const segZs = sx === -15 ? [-4.4] : [-4.4, 4.4];
    for (const segZ of segZs) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 6.4), warmWallMat);
      sideWall.position.set(sx, 1.9, segZ);
      sideWall.receiveShadow = true;
      sideWall.castShadow = true;
      const sideBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 6.4), warmWallMat);
      sideBaseboard.position.set(sx, 0.05, segZ);
      group.add(sideWall, sideBaseboard);
    }
    const midLowWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 2.44), warmWallMat);
    midLowWall.position.set(sx, 0.475, 0);
    midLowWall.receiveShadow = true;
    midLowWall.castShadow = true;
    const midTopWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.65, 2.44), warmWallMat);
    midTopWall.position.set(sx, 3.475, 0);
    const midWindow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 2.28), glassMat);
    midWindow.position.set(sx, 2.05, 0);
    const midBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 2.44), warmWallMat);
    midBaseboard.position.set(sx, 0.05, 0);
    group.add(midLowWall, midTopWall, midWindow, midBaseboard);

    const sideCorrCurtain = buildWindowCurtain({
      width: 2.28,
      height: 3.77,
      topY: 3.78,
      baseHex: '#f5eadb',
      foldHex: '#dfceb4',
      pleatCount: 5,
      drapeSpan: 0.56,
    });
    sideCorrCurtain.position.set(sx === -15 ? -14.84 : 32.84, 0, 0);
    sideCorrCurtain.rotation.y = sx === -15 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sideCorrCurtain);
  }

  // Expanded Reception West Wing Perimeter Walls (x = -19.2 along z = 1.3..7.5, and z = 1.3 along x = -19.2..-15.0)
  const recWestLower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 6.38), warmWallMat);
  recWestLower.position.set(-19.2, 0.425, 4.4);
  recWestLower.castShadow = true;
  recWestLower.receiveShadow = true;
  const recWestTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.65, 6.38), warmWallMat);
  recWestTop.position.set(-19.2, 3.475, 4.4);
  const recWestGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 5.9), glassMat);
  recWestGlass.position.set(-19.2, 2.0, 4.4);
  const recWestBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 6.38), warmWallMat);
  recWestBase.position.set(-19.2, 0.05, 4.4);
  group.add(recWestLower, recWestTop, recWestGlass, recWestBase);
  for (const pz of [1.3, 4.4, 7.5]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 0.22), warmWallMat);
    post.position.set(-19.2, 1.9, pz);
    post.castShadow = true;
    group.add(post);
  }
  for (const cz of [2.85, 5.95]) {
    const recWestSill = buildWindowSillSeedlings(2.25, 0.86, 4);
    recWestSill.rotation.y = Math.PI / 2;
    recWestSill.position.set(-19.08, 0, cz);
    group.add(recWestSill);

    const recWestCurtain = buildWindowCurtain({
      width: 2.68,
      height: 3.77,
      topY: 3.78,
      baseHex: '#f5eadb',
      foldHex: '#dfceb4',
      pleatCount: 5,
      drapeSpan: 0.6,
    });
    recWestCurtain.position.set(-19.02, 0, cz);
    recWestCurtain.rotation.y = Math.PI / 2;
    group.add(recWestCurtain);
  }

  const recNorthExtSolidWall = new THREE.Mesh(new THREE.BoxGeometry(4.3, 3.8, 0.18), warmWallMat);
  recNorthExtSolidWall.position.set(-17.1, 1.9, 1.3);
  recNorthExtSolidWall.castShadow = true;
  recNorthExtSolidWall.receiveShadow = true;
  const recNorthExtBase = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.09, 0.22), warmWallMat);
  recNorthExtBase.position.set(-17.1, 0.045, 1.3);
  group.add(recNorthExtSolidWall, recNorthExtBase);

  // South Perimeter Curb with ONE Unified Entrance & Exit Portal at Reception Lobby (x = -12, z = 7.5)
  const curbSegments: Array<{ minX: number; maxX: number }> = [
    { minX: -19.3, maxX: -13.45 },
    { minX: -10.55, maxX: 33.1 },
  ];
  for (const seg of curbSegments) {
    const len = seg.maxX - seg.minX;
    const cx = (seg.minX + seg.maxX) / 2;
    const southCurb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 0.16), warmWallMat);
    southCurb.position.set(cx, 0.14, 7.5);
    southCurb.castShadow = true;
    southCurb.receiveShadow = true;
    group.add(southCurb);
  }

  // Unified Main Entrance & Exit Sliding Glass Portal (x = -12, z = 7.5)
  const matMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 });
  const brassStripMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.32, metalness: 0.65 });
  const ex = -12;
  for (const jx of [ex - 1.45, ex + 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.42, 0.2), slateFrameMat);
    post.position.set(jx, 1.21, 7.5);
    post.castShadow = true;
    group.add(post);
  }
  const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.18, 0.24), slateFrameMat);
  headerBeam.position.set(ex, 2.38, 7.5);
  headerBeam.castShadow = true;
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, 1.55), slateFrameMat);
  canopyFrame.position.set(ex, 2.44, 8.22);
  canopyFrame.castShadow = true;
  const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 1.38), glassMat);
  canopyGlass.position.set(ex, 2.49, 8.22);
  const doorThreshold = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 0.32), brassStripMat);
  doorThreshold.position.set(ex, 0.01, 7.5);
  const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.022, 0.8), matMat);
  welcomeMat.position.set(ex, 0.011, 8.05);
  const exitSign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.09), exitSignMat);
  exitSign.position.set(ex, 2.62, 7.54);
  group.add(headerBeam, canopyFrame, canopyGlass, doorThreshold, welcomeMat, exitSign);

  const leftLeaf = buildSlidingGlassLeaf(1.36, 2.24, false);
  leftLeaf.position.set(ex - 0.68, 0.01, 7.5);
  const rightLeaf = buildSlidingGlassLeaf(1.36, 2.24, false);
  rightLeaf.position.set(ex + 0.68, 0.01, 7.5);
  const exitId = 'exit_front' as const;
  leftLeaf.traverse((c) => {
    c.userData.exitDoorId = exitId;
  });
  rightLeaf.traverse((c) => {
    c.userData.exitDoorId = exitId;
  });
  exitDoorInteractables.push(leftLeaf, rightLeaf);
  group.add(leftLeaf, rightLeaf);
  exitDoors.push({
    id: exitId,
    x: ex,
    z: 7.5,
    axis: 'z',
    leftLeaf,
    rightLeaf,
    closedLeftPos: ex - 0.68,
    closedRightPos: ex + 0.68,
    openOffset: 1.18,
  });

  // Exterior South Storefront Facade (shown automatically when outdoors so the building looks enclosed from the street)
  for (const seg of curbSegments) {
    const len = seg.maxX - seg.minX;
    const cx = (seg.minX + seg.maxX) / 2;
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(len, 0.65, 0.16), warmWallMat);
    lowerWall.position.set(cx, 0.6, 7.5);
    lowerWall.castShadow = true;
    lowerWall.receiveShadow = true;

    const upperHeader = new THREE.Mesh(new THREE.BoxGeometry(len, 0.68, 0.18), lightPlasterMat);
    upperHeader.position.set(cx, 3.46, 7.5);
    upperHeader.castShadow = true;

    officeSouthFacadeGroup.add(lowerWall, upperHeader);
  }

  // Transom glass + solid upper facade header above Main Entrance Portal (x = -13.45..-10.55)
  const entranceTransom = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.66, 0.06), glassMat);
  entranceTransom.position.set(ex, 2.79, 7.5);
  const entranceUpperHeader = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.68, 0.18), lightPlasterMat);
  entranceUpperHeader.position.set(ex, 3.46, 7.5);
  entranceUpperHeader.castShadow = true;
  officeSouthFacadeGroup.add(entranceTransom, entranceUpperHeader);

  // Transparent glass windows for south storefront rooms, skipping Toilet (R.12: x = 15..21)
  const southGlassSegments: Array<{ minX: number; maxX: number }> = [
    { minX: -19.3, maxX: -13.45 },
    { minX: -10.55, maxX: 15.0 },
    { minX: 21.0, maxX: 33.1 },
  ];
  for (const gSeg of southGlassSegments) {
    const gLen = gSeg.maxX - gSeg.minX;
    const gCx = (gSeg.minX + gSeg.maxX) / 2;
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(gLen - 0.1, 2.2, 0.06), glassMat);
    frontGlass.position.set(gCx, 2.02, 7.5);
    officeSouthFacadeGroup.add(frontGlass);
  }

  // Solid opaque exterior wall for Toilet (R.12: x = 15..21, z = 7.5) so it is completely private, never transparent
  const toiletSouthSolidWall = new THREE.Mesh(new THREE.BoxGeometry(6.02, 2.24, 0.18), warmWallMat);
  toiletSouthSolidWall.position.set(18.0, 2.02, 7.5);
  toiletSouthSolidWall.castShadow = true;
  toiletSouthSolidWall.receiveShadow = true;
  const toiletSouthBand = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.2), lightPlasterMat);
  toiletSouthBand.position.set(18.0, 3.1, 7.5);
  officeSouthFacadeGroup.add(toiletSouthSolidWall, toiletSouthBand);

  for (let mx = -18; mx <= 33; mx += 3) {
    if (Math.abs(mx - -12) < 1.45) continue;
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 0.24), lightPlasterMat);
    pilaster.position.set(mx, 1.9, 7.52);
    pilaster.castShadow = true;
    officeSouthFacadeGroup.add(pilaster);
  }
  officeSouthFacadeGroup.visible = true;
  group.add(officeSouthFacadeGroup);

  // Office Roof (Solo-Modern Terracotta Limasan & Joglo Crown + White Ceiling w/ LEDs)
  const createGentengTex = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#a84324';
    ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      const y = row * 16;
      ctx.fillStyle = row % 2 === 0 ? '#b84b2a' : '#9c3c1f';
      ctx.fillRect(0, y, 256, 13);
      ctx.fillStyle = '#732913';
      ctx.fillRect(0, y + 13, 256, 3);
      for (let col = 0; col < 16; col++) {
        ctx.fillRect(col * 16 + ((row % 2) * 8), y, 2, 13);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };
  const gentengMat = new THREE.MeshStandardMaterial({
    map: createGentengTex(),
    roughness: 0.72,
    metalness: 0.05,
  });
  const teakEavesMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.62 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85, side: THREE.DoubleSide });

  // Clean interior white ceiling + recessed corridor LED panels (raised to 3.79m)
  const ceilingSlab = new THREE.Mesh(new THREE.PlaneGeometry(48.2, 15.2), ceilingMat);
  ceilingSlab.rotation.x = Math.PI / 2;
  ceilingSlab.position.set(9, 3.79, 0);
  officeRoofGroup.add(ceilingSlab);
  for (let lx = -12; lx <= 24; lx += 6) {
    const ledPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, side: THREE.DoubleSide })
    );
    ledPanel.rotation.x = Math.PI / 2;
    ledPanel.position.set(lx, 3.78, 0);
    officeRoofGroup.add(ledPanel);
  }

  // Room 15 Executive Warm Beige Tray Ceiling, Cove Glow & 4 Square Recessed LEDs
  const bossTrayCeilingMat = new THREE.MeshStandardMaterial({ color: 0xf5ede2, roughness: 0.82, side: THREE.DoubleSide });
  const bossCoveDrop = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 5.2), bossTrayCeilingMat);
  bossCoveDrop.position.set(30, 3.71, -4.4);
  officeRoofGroup.add(bossCoveDrop);

  const bossCoveGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff5db });
  for (const cz of [-6.96, -1.84]) {
    const glowBar = new THREE.Mesh(new THREE.BoxGeometry(5.14, 0.04, 0.04), bossCoveGlowMat);
    glowBar.position.set(30, 3.76, cz);
    officeRoofGroup.add(glowBar);
  }
  for (const cx of [27.44, 32.56]) {
    const glowBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 5.24), bossCoveGlowMat);
    glowBar.position.set(cx, 3.76, -4.4);
    officeRoofGroup.add(glowBar);
  }

  // 4 Square Recessed LED Ceiling Panels inside Room 15
  const bossSqLedMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const bossSqTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.4 });
  for (const [lx, lz] of [
    [28.25, -2.6],
    [31.75, -2.6],
    [28.25, -6.2],
    [31.75, -6.2],
  ]) {
    const sqTrim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.44), bossSqTrimMat);
    sqTrim.position.set(lx, 3.64, lz);
    const sqGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), bossSqLedMat);
    sqGlow.rotation.x = Math.PI / 2;
    sqGlow.position.set(lx, 3.628, lz);
    officeRoofGroup.add(sqTrim, sqGlow);
  }

  // Overhanging teak eaves cornice
  const eavesTrim = new THREE.Mesh(new THREE.BoxGeometry(49.8, 0.22, 16.8), teakEavesMat);
  eavesTrim.position.set(9, 3.89, 0);
  eavesTrim.castShadow = true;
  officeRoofGroup.add(eavesTrim);

  // Two pitched terracotta roof slopes along 49.8m office length
  const roofSlopeAngle = Math.atan2(1.72, 8.4);
  const roofSlopeLen = Math.hypot(8.4, 1.72);
  for (const dirZ of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(50.0, 0.16, roofSlopeLen), gentengMat);
    slope.position.set(9, 3.97 + 0.86, dirZ * 4.2);
    slope.rotation.x = -dirZ * roofSlopeAngle;
    slope.castShadow = true;
    slope.receiveShadow = true;
    officeRoofGroup.add(slope);
  }

  // West & East Gable Triangular Pediments (x = -15.3 and x = 33.3)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-8.4, 0);
  gableShape.lineTo(8.4, 0);
  gableShape.lineTo(0, 1.72);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.28, bevelEnabled: false });
  for (const gx of [-15.25, 33.0]) {
    const gable = new THREE.Mesh(gableGeo, warmWallMat);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, 3.97, 0);
    gable.castShadow = true;
    officeRoofGroup.add(gable);
  }

  // Ridge Beam + Solo Joglo Crown Tier above central lobby/corridor
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(50.2, 0.24, 0.38), teakEavesMat);
  ridgeCap.position.set(9, 5.71, 0);
  officeRoofGroup.add(ridgeCap);

  const jogloBase = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.42, 7.6), teakEavesMat);
  jogloBase.position.set(9, 5.3, 0);
  const jogloLowerRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 1.45, 4), gentengMat);
  jogloLowerRoof.rotation.y = Math.PI / 4;
  jogloLowerRoof.scale.set(1.4, 1, 1.02);
  jogloLowerRoof.position.set(9, 6.1, 0);
  jogloLowerRoof.castShadow = true;
  const jogloUpperRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.55, 4), gentengMat);
  jogloUpperRoof.rotation.y = Math.PI / 4;
  jogloUpperRoof.scale.set(1.25, 1, 1.0);
  jogloUpperRoof.position.set(9, 7.1, 0);
  jogloUpperRoof.castShadow = true;
  const mustakaFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.65, 8), brassStripMat);
  mustakaFinial.position.set(9, 8.07, 0);
  officeRoofGroup.add(jogloBase, jogloLowerRoof, jogloUpperRoof, mustakaFinial);

  // Exterior Roof Pediment Signage ("PT. NETOPS NUSANTARA · SOLO")
  const roofSignCanvas = document.createElement('canvas');
  roofSignCanvas.width = 640;
  roofSignCanvas.height = 112;
  const rsCtx = roofSignCanvas.getContext('2d')!;
  rsCtx.fillStyle = '#0f172a';
  rsCtx.fillRect(0, 0, 640, 112);
  rsCtx.strokeStyle = '#d4af37';
  rsCtx.lineWidth = 6;
  rsCtx.strokeRect(5, 5, 630, 102);
  rsCtx.fillStyle = '#f8fafc';
  rsCtx.font = '700 36px "Chakra Petch", sans-serif';
  rsCtx.textAlign = 'center';
  rsCtx.textBaseline = 'middle';
  rsCtx.fillText('PT. NETOPS NUSANTARA', 320, 58);
  const roofSignTex = new THREE.CanvasTexture(roofSignCanvas);
  roofSignTex.colorSpace = THREE.SRGBColorSpace;
  roofSignTex.anisotropy = maxAnisotropy;
  const roofFasciaSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.95, 0.22),
    new THREE.MeshStandardMaterial({ map: roofSignTex, roughness: 0.35 })
  );
  roofFasciaSign.position.set(-12, 3.97, 8.22);
  officeRoofGroup.add(roofFasciaSign);

  // Expanded Reception West Lobby Wing Ceiling, Teak Eaves & Pitched Terracotta Roof (x = -19.6..-14.8, z = 0.8..8.0)
  const recWingCeiling = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 6.3), ceilingMat);
  recWingCeiling.rotation.x = Math.PI / 2;
  recWingCeiling.position.set(-17.1, 3.79, 4.4);
  const recWingLed = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.52),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, side: THREE.DoubleSide })
  );
  recWingLed.rotation.x = Math.PI / 2;
  recWingLed.position.set(-17.1, 3.78, 4.4);
  const recWingEaves = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 7.6), teakEavesMat);
  recWingEaves.position.set(-17.25, 3.89, 4.4);
  recWingEaves.castShadow = true;
  const recWingSlopeAngle = Math.atan2(1.18, 3.85);
  const recWingSlopeLen = Math.hypot(3.85, 1.18);
  for (const dirZ of [-1, 1]) {
    const rwSlope = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.15, recWingSlopeLen), gentengMat);
    rwSlope.position.set(-17.25, 3.97 + 0.59, 4.4 + dirZ * 1.92);
    rwSlope.rotation.x = -dirZ * recWingSlopeAngle;
    rwSlope.castShadow = true;
    rwSlope.receiveShadow = true;
    officeRoofGroup.add(rwSlope);
  }
  const rwRidge = new THREE.Mesh(new THREE.BoxGeometry(5.25, 0.2, 0.32), teakEavesMat);
  rwRidge.position.set(-17.25, 5.15, 4.4);
  const rwGableShape = new THREE.Shape();
  rwGableShape.moveTo(-3.8, 0);
  rwGableShape.lineTo(3.8, 0);
  rwGableShape.lineTo(0, 1.18);
  rwGableShape.closePath();
  const rwGable = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rwGableShape, { depth: 0.24, bevelEnabled: false }),
    warmWallMat
  );
  rwGable.rotation.y = Math.PI / 2;
  rwGable.position.set(-19.45, 3.97, 4.4);
  rwGable.castShadow = true;
  officeRoofGroup.add(recWingCeiling, recWingLed, recWingEaves, rwRidge, rwGable);

  officeRoofGroup.visible = true;
  group.add(officeRoofGroup);

  const solidOpaqueWallPanelMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.84,
    metalness: 0.02,
  });
  const musholaTrimMat = new THREE.MeshStandardMaterial({ color: 0xc99362, roughness: 0.54 });
  const bossWallTrimMat = new THREE.MeshStandardMaterial({ color: 0xc99362, roughness: 0.54 });
  const bossBrassMat = new THREE.MeshStandardMaterial({ color: 0xb6a36e, roughness: 0.28, metalness: 0.72 });

  // 3. Inter-Room Solid Partitions (North & South, 3.78m height; R.05 Meeting widened to x=8.4..15.6)
  for (const px of [-9, -3, 3, 8.4, 15.6, 21, 27]) {
    const solidDiv = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.78, 6.2), warmWallMat);
    solidDiv.position.set(px, 1.89, -4.4);
    solidDiv.castShadow = true;
    solidDiv.receiveShadow = true;
    const divPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 6.2), warmWallMat);
    divPlinth.position.set(px, 0.045, -4.4);
    group.add(solidDiv, divPlinth);
  }

  for (const px of [-9, -3, 3, 9, 15, 21, 27]) {
    const solidDivS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.78, 6.2), warmWallMat);
    solidDivS.position.set(px, 1.89, 4.4);
    solidDivS.castShadow = true;
    solidDivS.receiveShadow = true;
    const divPlinthS = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 6.2), warmWallMat);
    divPlinthS.position.set(px, 0.045, 4.4);
    group.add(solidDivS, divPlinthS);
  }

  OFFICE_ROOMS.forEach((rm) => {
    const wallZ = rm.z < 0 ? -1.3 : 1.3;
    const isNorth = rm.z < 0;
    const isBoss = rm.id === 'r15_boss';
    const isMushola = rm.id === 'r13_mushola';
    const isClosedTechRoom =
      rm.id === 'r01_server' ||
      rm.id === 'r02_noc' ||
      rm.id === 'r03_storage' ||
      rm.id === 'r05_meeting';

    const roomMinX =
      rm.id === 'r05_meeting'
        ? 8.4
        : rm.id === 'r11_kitchen'
          ? 15.6
          : rm.x - 3.0;
    const roomMaxX =
      rm.id === 'r04_lab'
        ? 8.4
        : rm.id === 'r05_meeting'
          ? 15.6
          : rm.x + 3.0;
    const roomWidth = roomMaxX - roomMinX;
    const roomSpanCenter = (roomMinX + roomMaxX) / 2;

    const leftWallEnd = rm.x - 1.13;
    const rightWallStart = rm.x + 1.13;
    const segSpecs = [
      { minX: roomMinX, maxX: leftWallEnd, side: -1 },
      { minX: rightWallStart, maxX: roomMaxX, side: 1 },
    ];

    const roomDoorFrameMat =
      isBoss || rm.id === 'r06_reception'
        ? bossWallTrimMat
        : isMushola
          ? musholaTrimMat
          : slateFrameMat;

    for (const segSpec of segSpecs) {
      const segW = Math.max(0.2, segSpec.maxX - segSpec.minX);
      const segCx = (segSpec.minX + segSpec.maxX) / 2;
      const solidSeg = new THREE.Mesh(new THREE.BoxGeometry(segW, 3.78, 0.14), warmWallMat);
      solidSeg.position.set(segCx, 1.89, wallZ);
      solidSeg.castShadow = true;
      solidSeg.receiveShadow = true;
      const segPlinth = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.09, 0.17), warmWallMat);
      segPlinth.position.set(segCx, 0.045, wallZ);
      const doorJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.38, 0.18), roomDoorFrameMat);
      doorJamb.position.set(rm.x + segSpec.side * 1.12, 1.19, wallZ);
      doorJamb.castShadow = true;
      group.add(solidSeg, segPlinth, doorJamb);
    }

    const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.14, 0.18), roomDoorFrameMat);
    doorLintel.position.set(rm.x, 2.32, wallZ);
    doorLintel.castShadow = true;
    group.add(doorLintel);

    if (isBoss || isClosedTechRoom) {
      const leafMat = isBoss ? bossWallTrimMat : slateFrameMat;
      const handleMat = isBoss ? bossBrassMat : handleSteelMat;
      const paneMat = glassMat;

      const tagRoomDoor = (obj: THREE.Object3D) => {
        obj.userData.roomDoorId = rm.id;
        doorInteractables.push(obj);
      };

      const leftPivot = new THREE.Group();
      leftPivot.position.set(rm.x - 1.065, 0, wallZ);
      const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.24, 0.06), leafMat);
      leftLeaf.position.set(0.53, 1.12, 0);
      leftLeaf.castShadow = true;
      tagRoomDoor(leftLeaf);
      const leftGlass = new THREE.Mesh(
        new THREE.BoxGeometry(isBoss ? 0.46 : 0.28, isBoss ? 1.56 : 1.24, 0.07),
        paneMat
      );
      leftGlass.position.set(0.56, 1.24, 0);
      tagRoomDoor(leftGlass);
      const leftHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.15), handleMat);
      leftHandle.position.set(0.92, 1.04, 0);
      tagRoomDoor(leftHandle);
      leftPivot.add(leftLeaf, leftGlass, leftHandle);
      group.add(leftPivot);

      const rightPivot = new THREE.Group();
      rightPivot.position.set(rm.x + 1.065, 0, wallZ);
      const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.24, 0.06), leafMat);
      rightLeaf.position.set(-0.53, 1.12, 0);
      rightLeaf.castShadow = true;
      tagRoomDoor(rightLeaf);
      const rightGlass = new THREE.Mesh(
        new THREE.BoxGeometry(isBoss ? 0.46 : 0.28, isBoss ? 1.56 : 1.24, 0.07),
        paneMat
      );
      rightGlass.position.set(-0.56, 1.24, 0);
      tagRoomDoor(rightGlass);
      const rightHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.15), handleMat);
      rightHandle.position.set(-0.92, 1.04, 0);
      tagRoomDoor(rightHandle);
      rightPivot.add(rightLeaf, rightGlass, rightHandle);
      group.add(rightPivot);

      roomDoors[rm.id as RoomDoorId] = { leftPivot, rightPivot };
    }

    const header = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth, 0.34, 0.14),
      warmWallMat
    );
    header.position.set(roomSpanCenter, 2.55, wallZ);
    group.add(header);

    // Upper corridor wall infill from header top (2.72m) up to 3.79m ceiling
    const upperHeaderWall = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth, 1.08, 0.14),
      warmWallMat
    );
    upperHeaderWall.position.set(roomSpanCenter, 3.26, wallZ);
    upperHeaderWall.castShadow = true;
    upperHeaderWall.receiveShadow = true;
    group.add(upperHeaderWall);

    // Garis/bingkai gelap hanya pada tulisan ruangan saja
    const plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.45, 0.15),
      isBoss || rm.id === 'r06_reception' ? bossWallTrimMat : slateFrameMat
    );
    plaqueBacking.position.set(rm.x, 2.55, wallZ);
    group.add(plaqueBacking);

    const ledLine = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.025, 0.16),
      isBoss || rm.id === 'r06_reception'
        ? bossBrassMat
        : new THREE.MeshBasicMaterial({ color: isMushola ? 0xb6a36e : 0x38bdf8 })
    );
    ledLine.position.set(rm.x, 2.315, wallZ);
    group.add(ledLine);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 0.4),
      new THREE.MeshBasicMaterial({
        map: createRoomPlaqueTexture(rm.code, rm.label, maxAnisotropy),
        side: THREE.DoubleSide,
      })
    );
    plaque.position.set(rm.x, 2.55, wallZ + (isNorth ? 0.082 : -0.082));
    if (!isNorth) plaque.rotation.y = Math.PI;
    group.add(plaque);

    // Pasang Split AC Dinding di setiap ruangan (Ruang Bos dipasang 2 unit AC)
    const acAccent = isBoss || isMushola ? 0xb6a36e : 0x38bdf8;
    const splitAc = buildWallACUnit(acAccent);
    if (!isNorth) {
      // Semua 8 ruang selatan: terpasang rapi di dinding atas koridor menghadap selatan
      splitAc.position.set(rm.x + 2.08, 2.96, 1.44);
      splitAc.rotation.y = 0;
    } else if (rm.id === 'r01_server') {
      splitAc.position.set(-9.15, 2.86, -5.2);
      splitAc.rotation.y = -Math.PI / 2;
    } else if (rm.id === 'r02_noc') {
      splitAc.position.set(-8.84, 2.86, -4.1);
      splitAc.rotation.y = Math.PI / 2;
    } else if (rm.id === 'r03_storage') {
      splitAc.position.set(2.84, 2.86, -3.2);
      splitAc.rotation.y = -Math.PI / 2;
    } else if (rm.id === 'r04_lab') {
      splitAc.position.set(8.24, 2.86, -3.6);
      splitAc.rotation.y = -Math.PI / 2;
    } else if (rm.id === 'r05_meeting') {
      splitAc.position.set(15.44, 2.86, -6.0);
      splitAc.rotation.y = -Math.PI / 2;
    } else if (rm.id === 'r11_kitchen') {
      splitAc.position.set(20.84, 2.86, -4.0);
      splitAc.rotation.y = -Math.PI / 2;
    } else if (rm.id === 'r13_mushola') {
      splitAc.position.set(21.16, 2.86, -3.6);
      splitAc.rotation.y = Math.PI / 2;
    } else if (rm.id === 'r15_boss') {
      splitAc.position.set(32.8, 2.98, -2.52);
      splitAc.rotation.y = -Math.PI / 2;
      const bossAc2 = buildWallACUnit(acAccent);
      bossAc2.position.set(27.16, 2.98, -5.45);
      bossAc2.rotation.y = Math.PI / 2;
      group.add(bossAc2);
    }
    group.add(splitAc);
  });

  // Overhead Corridor Network Cable Tray + Live Glowing Backbone
  const overheadTray = new THREE.Mesh(
    new THREE.BoxGeometry(25.2, 0.04, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 })
  );
  overheadTray.position.set(-1.5, 3.42, 0);
  group.add(overheadTray);

  const overheadBackbone = new THREE.Mesh(
    new THREE.BoxGeometry(24.6, 0.022, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
  );
  overheadBackbone.position.set(-1.5, 3.45, 0);
  group.add(overheadBackbone);

  [-9, -3, 3, 9, 15, 21, 27].forEach((px, idx) => {
    const plant = buildPlantPot(0.95, true, idx);
    plant.position.set(px, 0, -1.0);
    group.add(plant);
  });

  // ==================== ROOM 01: SERVER ROOM (x=-12, z=-4.4) ====================
  const r01 = new THREE.Group();
  r01.position.set(-12, 0, -4.4);
  const bladeTex = createServerBladeTexture(maxAnisotropy);
  const bladeMat = new THREE.MeshStandardMaterial({
    map: bladeTex,
    roughness: 0.4,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.5,
  });

  const serverGroup = new THREE.Group();
  for (const rx of [-1.4, 0, 1.4]) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 0.9), darkHardwareMat);
    rack.position.set(rx, 1.125, -1.8);
    rack.castShadow = true;
    serverGroup.add(rack);

    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.0), bladeMat);
    front.position.set(rx, 1.125, -1.34);
    serverGroup.add(front);

    const rackGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.06), glassMat);
    rackGlass.position.set(rx, 1.125, -1.32);
    serverGroup.add(rackGlass);
  }
  const serverStatusMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
  });
  const serverHeaderBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), serverStatusMat);
  serverHeaderBar.position.set(0, 2.32, -1.36);
  serverGroup.add(serverHeaderBar);
  tagInteractable(serverGroup, 'server_rack');
  interactables.push(serverGroup);
  r01.add(serverGroup);

  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.7), lightDeskMat);
  acUnit.position.set(-2.35, 1.05, 0.2);
  acUnit.castShadow = true;
  const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.52), darkHardwareMat);
  acVent.position.set(-1.91, 1.55, 0.2);
  const upsTower = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 0.75), darkHardwareMat);
  upsTower.position.set(2.35, 0.675, -0.3);
  upsTower.castShadow = true;
  const upsDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  upsDisplay.position.set(2.35, 1.05, 0.08);
  const mcbPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.6), slateFrameMat);
  mcbPanel.position.set(2.85, 1.45, 0.9);

  const wR01 = buildOfficeWorkerNPC({
    shirtHex: 0x0f766e,
    hairHex: 0x1c1917,
    seated: false,
    holdingTablet: true,
  });
  wR01.group.position.set(-1.6, 0, 1.4);
  wR01.group.rotation.y = 0.45;
  registerAskingNpc(wR01, 'npc_r01_arif');
  workers.push(wR01);

  const frameR01 = buildWallFrame('CORE INFRASTRUCTURE', '#38bdf8', 'server', maxAnisotropy, 0.9, 0.68);
  frameR01.position.set(2.88, 1.72, -1.65);
  frameR01.rotation.y = -Math.PI / 2;

  r01.add(acUnit, acVent, upsTower, upsDisplay, mcbPanel, frameR01, wR01.group);
  group.add(r01);

  // ==================== ROOM 02: RUANG NOC (x=-6, z=-4.4) ====================
  const r02 = new THREE.Group();
  r02.position.set(-6, 0, -4.4);

  const vwFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.35, 0.08), darkHardwareMat);
  vwFrame.position.set(0, 1.75, -2.85);
  r02.add(vwFrame);
  for (let i = -1; i <= 1; i++) {
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.15),
      new THREE.MeshBasicMaterial({
        map: createDisplayPanelTexture(
          i === 0 ? 'NOC TOPOLOGY' : i === -1 ? 'TRAFFIC MONITOR' : 'ALERT LOGS',
          [
            { text: 'CORE-SW-01 : UP', color: '#34d399' },
            { text: 'LATENCY    : 1.1ms', color: '#38bdf8' },
            { text: '16 RUANG   : AKTIF', color: '#fbbf24' },
          ],
          '#09101c',
          maxAnisotropy
        ),
      })
    );
    scr.position.set(i * 1.42, 1.75, -2.8);
    r02.add(scr);
  }

  const nocDesk = new THREE.Group();
  nocDesk.position.set(-0.35, 0, -0.5);
  const nocTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.95), woodDeskMat);
  nocTop.position.y = 0.76;
  nocTop.castShadow = true;
  nocDesk.add(nocTop);
  for (const lx of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.75), slateFrameMat);
    leg.position.set(lx, 0.37, 0);
    nocDesk.add(leg);
  }
  const nocMonitorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.04), darkHardwareMat);
  nocMonitorFrame.position.set(0, 1.22, -0.2);
  nocDesk.add(nocMonitorFrame);

  const nocCanvas = document.createElement('canvas');
  nocCanvas.width = 1024;
  nocCanvas.height = 576;
  const nocTex = new THREE.CanvasTexture(nocCanvas);
  nocTex.colorSpace = THREE.SRGBColorSpace;
  nocTex.anisotropy = maxAnisotropy;
  const nocScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 0.56),
    new THREE.MeshBasicMaterial({ map: nocTex })
  );
  nocScreen.position.set(0, 1.22, -0.175);
  nocDesk.add(nocScreen);

  const nocKb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.16), darkHardwareMat);
  nocKb.position.set(0, 0.8, 0.14);
  const nocMug = buildCoffeeMug(0x38bdf8);
  nocMug.position.set(-0.72, 0.79, 0.12);
  const nocVase = buildFlowerVase(0x38bdf8);
  nocVase.position.set(0.8, 0.79, -0.22);
  const nocMouse = buildMouseAndPad(0x0f172a);
  nocMouse.position.set(0.38, 0.79, 0.15);
  const nocPhone = buildSmartphoneProp({ caseColor: 0x0f172a, screenColor: 0x38bdf8, onStand: true });
  nocPhone.position.set(0.66, 0.79, 0.06);
  nocPhone.rotation.y = -0.72;
  const nocTumbler = buildTumblerProp({ bodyColor: 0x1e3a8a, lidColor: 0x0f172a, withStraw: false });
  nocTumbler.position.set(-0.56, 0.79, -0.05);
  const nocChair = buildOfficeChair(0x334155);
  nocChair.position.set(-0.35, 0, 0.18);
  nocChair.rotation.y = Math.PI;
  tagSeat(nocChair, 'seat_noc');
  seatInteractables.push(nocChair);
  nocDesk.add(nocKb, nocMug, nocVase, nocMouse, nocPhone, nocTumbler);
  tagInteractable(nocDesk, 'cli_monitor');
  interactables.push(nocDesk);
  const nocBag = buildWorkBagProp({ kind: 'backpack', colorHex: 0x1e293b, accentHex: 0x0284c7 });
  nocBag.position.set(0.55, 0, -0.32);
  nocBag.rotation.y = 0.45;
  r02.add(nocDesk, nocChair, nocBag);

  const nocSideDesk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.74, 1.3), lightDeskMat);
  nocSideDesk.position.set(2.15, 0.37, -1.2);
  const nocSideMon = buildDesktopMonitor(0x38bdf8, undefined, 'noc_dashboard');
  nocSideMon.position.set(2.22, 0.75, -1.2);
  nocSideMon.rotation.y = -Math.PI / 2;
  const rakaMouse = buildMouseAndPad(0x0f172a);
  rakaMouse.position.set(2.0, 0.74, -0.92);
  rakaMouse.rotation.y = -Math.PI / 2;
  const rakaPhone = buildSmartphoneProp({ caseColor: 0x1e293b, screenColor: 0x34d399 });
  rakaPhone.position.set(1.86, 0.74, -0.68);
  rakaPhone.rotation.y = -2.56;
  const rakaTumbler = buildTumblerProp({ bodyColor: 0xb45309, lidColor: 0x1e293b, withStraw: true });
  rakaTumbler.position.set(2.24, 0.74, -0.66);
  const rakaNotebook = buildDeskNotebookAndPen(0x0f766e);
  rakaNotebook.position.set(1.96, 0.74, -1.62);
  rakaNotebook.rotation.y = -Math.PI / 2 + 0.18;
  const rakaEarbuds = buildEarbudsCase(0xf8fafc);
  rakaEarbuds.position.set(1.82, 0.74, -1.56);
  const rakaBag = buildWorkBagProp({ kind: 'backpack', colorHex: 0x3f6212, accentHex: 0x1c1917 });
  rakaBag.position.set(2.05, 0, -1.98);
  rakaBag.rotation.y = -0.35;
  const nocWorkerChair = buildOfficeChair(0x334155);
  nocWorkerChair.position.set(1.5, 0, -1.2);
  nocWorkerChair.rotation.y = -Math.PI / 2;
  const w02 = buildOfficeWorkerNPC({
    shirtHex: 0x0f766e,
    hairHex: 0x1c1917,
    seated: true,
    activity: 'work_pc',
  });
  w02.group.position.set(1.55, 0, -1.2);
  w02.group.rotation.y = Math.PI / 2;
  registerAskingNpc(w02, 'npc_r02_raka');
  workers.push(w02);
  const frameR02 = buildWallFrame('NOC SLA · 99.9%', '#38bdf8', 'quotes', maxAnisotropy, 0.9, 0.68);
  frameR02.position.set(-2.88, 1.65, -1.05);
  frameR02.rotation.y = Math.PI / 2;
  r02.add(
    nocSideDesk,
    nocSideMon,
    rakaMouse,
    rakaPhone,
    rakaTumbler,
    rakaNotebook,
    rakaEarbuds,
    rakaBag,
    nocWorkerChair,
    frameR02,
    w02.group
  );
  group.add(r02);

  // ==================== ROOM 03: GUDANG KABEL (x=0, z=-4.4) ====================
  const r03 = new THREE.Group();
  r03.position.set(0, 0, -4.4);

  const spoolRack = new THREE.Group();
  spoolRack.position.set(-0.9, 0, -1.6);
  for (const rx of [-1.0, 1.0]) {
    for (const rz of [-0.35, 0.35]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.0, 0.07), darkHardwareMat);
      post.position.set(rx, 1.0, rz);
      post.castShadow = true;
      spoolRack.add(post);
    }
  }
  for (const sy of [0.35, 1.0, 1.65]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.78), slateFrameMat);
    shelf.position.y = sy;
    shelf.castShadow = true;
    spoolRack.add(shelf);
  }
  [0x0284c7, 0xf59e0b, 0x10b981, 0x0284c7].forEach((col, i) => {
    const spool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.24, 18),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
    );
    spool.position.set(-0.68 + i * 0.45, 1.15, 0);
    spool.castShadow = true;
    spoolRack.add(spool);
  });
  // Extra networking gear on R.03 storage rack: 24-port switches, RJ45 plug jar, & patch cord coils
  const rackSwitch1 = buildNetworkEquipUnit('switch');
  rackSwitch1.position.set(-0.55, 1.675, 0);
  const rackPatchPanel = buildNetworkEquipUnit('patch_panel');
  rackPatchPanel.position.set(0.12, 1.675, 0);
  const rackRj45Jar = buildNetworkEquipUnit('rj45_jar');
  rackRj45Jar.position.set(0.68, 1.675, 0.05);
  const rackCoil1 = buildNetworkEquipUnit('cable_coil', 0x0ea5e9);
  rackCoil1.position.set(-0.55, 0.375, 0);
  const rackCoil2 = buildNetworkEquipUnit('cable_coil', 0xfbbf24);
  rackCoil2.position.set(-0.18, 0.375, 0);
  const rackSplicerCase = buildNetworkEquipUnit('splicer_case');
  rackSplicerCase.position.set(0.42, 0.375, 0);
  spoolRack.add(rackSwitch1, rackPatchPanel, rackRj45Jar, rackCoil1, rackCoil2, rackSplicerCase);

  tagInteractable(spoolRack, 'utp_spool');
  interactables.push(spoolRack);
  r03.add(spoolRack);

  const toolbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.45, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  toolbox.position.set(1.45, 0.225, -1.65);
  toolbox.castShadow = true;
  const supplyBox1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.55, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xb9936c, roughness: 0.82 })
  );
  supplyBox1.position.set(1.55, 0.275, -0.82);
  supplyBox1.castShadow = true;

  const supplyBox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.36, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xcba175, roughness: 0.84 })
  );
  supplyBox2.position.set(1.52, 0.73, -0.85);
  supplyBox2.rotation.y = 0.16;
  supplyBox2.castShadow = true;

  const supplyBox3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xb0895e, roughness: 0.84 })
  );
  supplyBox3.position.set(0.85, 0.17, -0.78);
  supplyBox3.castShadow = true;

  // Kardus terbuka berisi router-router jaringan baru di Gudang R.03
  const r03RouterBox1 = buildOpenRouterBox();
  r03RouterBox1.position.set(0.85, 0.34, -0.78);
  r03RouterBox1.rotation.y = -0.18;

  const r03RouterBox2 = buildOpenRouterBox();
  r03RouterBox2.position.set(2.18, 0.3, -1.45);
  r03RouterBox2.rotation.y = -0.35;
  const r03Pallet = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.3, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xb9936c, roughness: 0.84 })
  );
  r03Pallet.position.set(2.18, 0.15, -1.45);
  r03Pallet.castShadow = true;
  const r03ExtraSwitch = buildNetworkEquipUnit('switch');
  r03ExtraSwitch.position.set(1.45, 0.45, -1.65);

  const ladderRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 1.65, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 })
  );
  ladderRail.position.set(-2.2, 0.82, -0.5);
  ladderRail.rotation.z = -0.18;
  ladderRail.castShadow = true;
  const frameR03 = buildWallFrame('PATCH SPEC T568B', '#38bdf8', 'server', maxAnisotropy);
  frameR03.position.set(2.42, 1.68, -2.95);

  const wR03 = buildOfficeWorkerNPC({
    shirtHex: 0x0284c7,
    hairHex: 0x241812,
    female: true,
    seated: false,
    holdingTablet: false,
    activity: 'organize_boxes',
  });
  wR03.group.position.set(1.45, 0, 0.05);
  wR03.group.rotation.y = Math.PI;
  registerAskingNpc(wR03, 'npc_r03_maya');
  workers.push(wR03);

  const frameR03W = buildWallFrame('CLEAN CABLING', '#0ea5e9', 'abstract_arch', maxAnisotropy, 0.86, 0.64);
  frameR03W.position.set(-2.88, 1.68, 0.85);
  frameR03W.rotation.y = Math.PI / 2;

  r03.add(
    toolbox,
    supplyBox1,
    supplyBox2,
    supplyBox3,
    r03RouterBox1,
    r03Pallet,
    r03RouterBox2,
    r03ExtraSwitch,
    ladderRail,
    frameR03,
    frameR03W,
    wR03.group
  );
  group.add(r03);

  // ==================== ROOM 04: LAB FIBER & CRIMPING (x=+6, z=-4.4) ====================
  const r04 = new THREE.Group();
  r04.position.set(6, 0, -4.4);

  const labBench = new THREE.Group();
  labBench.position.set(-0.2, 0, -1.2);
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.95), lightDeskMat);
  benchTop.position.y = 0.78;
  benchTop.castShadow = true;
  labBench.add(benchTop);
  for (const lx of [-1.15, 1.15]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.8), slateFrameMat);
    leg.position.set(lx, 0.375, 0);
    labBench.add(leg);
  }
  const esdPad = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.012, 0.65),
    new THREE.MeshStandardMaterial({ map: createDeskMatTexture(maxAnisotropy), roughness: 0.9 })
  );
  esdPad.position.set(0, 0.815, 0.05);
  labBench.add(esdPad);

  const splicer = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.22, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  splicer.position.set(-0.65, 0.92, -0.1);
  const pliers = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.03, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  pliers.position.set(0.15, 0.84, 0.15);
  const tester = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.05, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
  );
  tester.position.set(0.55, 0.84, 0.08);
  const benchOpm = buildNetworkEquipUnit('opm');
  benchOpm.position.set(-0.02, 0.81, 0.16);
  const benchRj45 = buildNetworkEquipUnit('rj45_jar');
  benchRj45.position.set(0.95, 0.81, -0.2);
  const benchFiberCoil = buildNetworkEquipUnit('cable_coil', 0xfacc15);
  benchFiberCoil.position.set(0.95, 0.81, 0.18);
  const benchPatchPanel = buildNetworkEquipUnit('patch_panel');
  benchPatchPanel.position.set(0.18, 0.81, -0.26);

  const labChair = buildOfficeChair(0x0284c7);
  labChair.position.set(-0.65, 0, 0.72);
  labChair.rotation.y = Math.PI;
  const nadiaLaptop = buildDeskLaptop(0xa78bfa, undefined, 'lab_topology');
  nadiaLaptop.position.set(-0.66, 0.818, 0.22);
  const nadiaMouse = buildMouseAndPad(0x334155);
  nadiaMouse.position.set(-0.36, 0.818, 0.27);
  const nadiaPhone = buildSmartphoneProp({ caseColor: 0x334155, screenColor: 0xa78bfa });
  nadiaPhone.position.set(-1.14, 0.81, 0.14);
  nadiaPhone.rotation.y = 0.7;
  const nadiaTumbler = buildTumblerProp({ bodyColor: 0x5b8c7a, lidColor: 0xf8fafc, withStraw: true });
  nadiaTumbler.position.set(-1.16, 0.81, -0.18);
  const nadiaNotebook = buildDeskNotebookAndPen(0x334155);
  nadiaNotebook.position.set(-0.96, 0.81, 0.26);
  nadiaNotebook.rotation.y = 0.12;
  labBench.add(
    splicer,
    pliers,
    tester,
    benchOpm,
    benchRj45,
    benchFiberCoil,
    benchPatchPanel,
    nadiaLaptop,
    nadiaMouse,
    nadiaPhone,
    nadiaTumbler,
    nadiaNotebook,
    labChair
  );
  tagInteractable(labBench, 'crimper_tool');
  interactables.push(labBench);
  const nadiaBag = buildWorkBagProp({ kind: 'tote', colorHex: 0xd6c7b2, accentHex: 0x78350f });
  nadiaBag.position.set(-1.62, 0, -1.28);
  nadiaBag.rotation.y = Math.PI / 2 - 0.2;

  // Side Equipment Rack & Kardus Isi Router in R.04 Fiber Lab
  const labEquipCart = new THREE.Group();
  labEquipCart.position.set(1.65, 0, -1.25);
  const cartTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.95), lightDeskMat);
  cartTop.position.y = 0.74;
  cartTop.castShadow = true;
  const cartMid = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.92), slateFrameMat);
  cartMid.position.y = 0.34;
  for (const [cx, cz] of [
    [-0.46, -0.4],
    [0.46, -0.4],
    [-0.46, 0.4],
    [0.46, 0.4],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), slateFrameMat);
    leg.position.set(cx, 0.36, cz);
    labEquipCart.add(leg);
  }
  const r04RouterBox = buildOpenRouterBox();
  r04RouterBox.position.set(0, 0.765, -0.14);
  const r04Switch = buildNetworkEquipUnit('switch');
  r04Switch.position.set(0, 0.36, -0.18);
  const r04SplicerCase = buildNetworkEquipUnit('splicer_case');
  r04SplicerCase.position.set(0, 0.36, 0.22);
  const r04Coil = buildNetworkEquipUnit('cable_coil', 0x22d3ee);
  r04Coil.position.set(-0.22, 0.765, 0.24);
  const r04Rj45 = buildNetworkEquipUnit('rj45_jar');
  r04Rj45.position.set(0.24, 0.765, 0.24);
  labEquipCart.add(cartTop, cartMid, r04RouterBox, r04Switch, r04SplicerCase, r04Coil, r04Rj45);

  const w04 = buildOfficeWorkerNPC({
    shirtHex: 0x334155,
    hairHex: 0x292524,
    female: true,
    seated: true,
    activity: 'work_pc',
  });
  w04.group.position.set(-0.85, 0, -0.48);
  w04.group.rotation.y = Math.PI;
  registerAskingNpc(w04, 'npc_r04_nadia');
  workers.push(w04);

  const frameR04 = buildWallFrame('FIBER OPTIC CORE', '#34d399', 'topology', maxAnisotropy);
  frameR04.position.set(2.31, 1.72, -1.25);
  frameR04.rotation.y = -Math.PI / 2;
  const frameR04N = buildWallFrame('BOTANICAL STUDIO', '#10b981', 'monstera', maxAnisotropy, 0.78, 0.62);
  frameR04N.position.set(1.92, 1.68, -2.95);
  const plantR04 = buildPlantPot(0.9);
  plantR04.position.set(1.75, 0, -2.2);
  r04.add(labBench, nadiaBag, labEquipCart, w04.group, frameR04, frameR04N, plantR04);
  group.add(r04);

  // ==================== ROOM 05: RUANG RAPAT (x=+12, widened x=8.4..15.6, z=-4.4) ====================
  const r05 = new THREE.Group();
  r05.position.set(12, 0, -4.4);

  const meetRug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 3.3),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 })
  );
  meetRug.rotation.x = -Math.PI / 2;
  meetRug.position.set(0, 0.008, -0.2);
  meetRug.receiveShadow = true;
  r05.add(meetRug);

  const meetTable = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.07, 1.32), woodDeskMat);
  meetTable.position.set(0, 0.76, -0.2);
  meetTable.castShadow = true;
  r05.add(meetTable);
  const meetBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.45), slateFrameMat);
  meetBase.position.set(0, 0.36, -0.2);
  r05.add(meetBase);

  const meetVase = buildFlowerVase(0xf59e0b);
  meetVase.position.set(0, 0.795, -0.18);
  const meetLapScreen = createLiveScreenHandle(maxAnisotropy);
  meetLapScreen.update(
    'wifi_disabled',
    'Laptop Presentasi',
    'Wi-Fi Adapter Disabled',
    'Cek Device Manager -> Enable'
  );
  const meetLap1 = buildDeskLaptop(0xf59e0b, meetLapScreen.texture);
  meetLap1.position.set(-1.45, 0.795, -0.45);
  const meetLap1Hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.55, 0.65),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  meetLap1Hit.position.y = 0.2;
  meetLap1.add(meetLap1Hit);
  tagInteractable(meetLap1, 'employee_pc_meeting');
  interactables.push(meetLap1);

  const meetLap2 = buildDeskLaptop(0x10b981, undefined, 'meeting_slides');
  meetLap2.position.set(1.45, 0.795, 0.22);
  meetLap2.rotation.y = 0;

  const budiTumbler = buildTumblerProp({ bodyColor: 0x1e293b, lidColor: 0x475569, withStraw: false });
  budiTumbler.position.set(-1.74, 0.795, -0.42);
  const citraPhone = buildSmartphoneProp({ caseColor: 0xf472b6, screenColor: 0xfdf2f8 });
  citraPhone.position.set(1.74, 0.795, 0.06);
  citraPhone.rotation.y = -0.47;
  r05.add(meetVase, meetLap1, meetLap2, budiTumbler, citraPhone);

  for (const cx of [-1.45, -0.5, 0.5, 1.45]) {
    const c1 = buildOfficeChair(0x334155);
    c1.position.set(cx, 0, -1.15);
    if (cx === 0.5) {
      tagSeat(c1, 'seat_meet_nm');
      seatInteractables.push(c1);
    } else if (cx === 1.45) {
      tagSeat(c1, 'seat_meet_ne');
      seatInteractables.push(c1);
    }
    const c2 = buildOfficeChair(0x334155);
    c2.position.set(cx, 0, 0.75);
    c2.rotation.y = Math.PI;
    if (cx === -1.45) {
      tagSeat(c2, 'seat_meet_sw');
      seatInteractables.push(c2);
    } else if (cx === -0.5) {
      tagSeat(c2, 'seat_meet_sm');
      seatInteractables.push(c2);
    } else if (cx === 0.5) {
      tagSeat(c2, 'seat_meet_se');
      seatInteractables.push(c2);
    }
    r05.add(c1, c2);
  }

  const w05 = buildOfficeWorkerNPC({
    shirtHex: 0x1d4ed8,
    hairHex: 0x171717,
    seated: true,
    activity: 'work_pc',
  });
  w05.group.position.set(-1.45, 0, -1.15);
  registerAskingNpc(w05, 'npc_r05_budi');
  const w06 = buildOfficeWorkerNPC({
    shirtHex: 0x7c3aed,
    hairHex: 0x292524,
    female: true,
    seated: true,
    activity: 'work_pc',
  });
  w06.group.position.set(1.45, 0, 0.75);
  w06.group.rotation.y = Math.PI;
  registerChatNpc(w06, 'npc_r05_citra');
  const budiBriefcase = buildWorkBagProp({ kind: 'briefcase', colorHex: 0x78350f, accentHex: 0x451a03 });
  budiBriefcase.position.set(-2.02, 0, -1.2);
  budiBriefcase.rotation.y = 0.45;
  const citraTote = buildWorkBagProp({ kind: 'tote', colorHex: 0x881337, accentHex: 0x4c0519 });
  citraTote.position.set(2.02, 0, 0.78);
  citraTote.rotation.y = -0.35;
  r05.add(budiBriefcase, citraTote);
  workers.push(w05, w06);

  // Smart TV 75" Conference Display on West Wall (R.05 Meeting Room) + Soundbar, Webcam, Media Console & Remote
  const smartTvGroup = new THREE.Group();
  smartTvGroup.position.set(-3.46, 1.72, -0.2);
  smartTvGroup.rotation.y = Math.PI / 2;

  const tvChassis = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.3, 0.045), darkHardwareMat);
  tvChassis.castShadow = true;
  const tvMount = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.05), slateFrameMat);
  tvMount.position.z = -0.04;
  const smartTvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.18, 1.2),
    new THREE.MeshBasicMaterial({ map: createSmartTvTexture(maxAnisotropy) })
  );
  smartTvScreen.position.z = 0.025;
  const tvStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.012, 0.014),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  tvStatusLed.position.set(0, -0.635, 0.024);

  // Top 4K Conference Camera Bar
  const confCamBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.055), darkHardwareMat);
  confCamBar.position.set(0, 0.675, 0.01);
  const confCamLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.018, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  confCamLens.rotation.x = Math.PI / 2;
  confCamLens.position.set(0, 0.675, 0.038);

  // Sleek Soundbar below Smart TV
  const soundbar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.075, 0.085), darkHardwareMat);
  soundbar.position.set(0, -0.78, 0.02);
  soundbar.castShadow = true;
  const soundbarLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.01, 0.01),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  soundbarLed.position.set(0, -0.78, 0.064);

  smartTvGroup.add(tvChassis, tvMount, smartTvScreen, tvStatusLed, confCamBar, confCamLens, soundbar, soundbarLed);
  r05.add(smartTvGroup);

  // Low Wooden Media Console under Smart TV & Remote on Meeting Table
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 2.0), woodDeskMat);
  tvConsole.position.set(-3.34, 0.21, -0.2);
  tvConsole.castShadow = true;
  tvConsole.receiveShadow = true;
  const tvSetTopBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.26), darkHardwareMat);
  tvSetTopBox.position.set(-3.3, 0.44, -0.45);
  const tvRemote = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.014, 0.16), darkHardwareMat);
  tvRemote.position.set(0.28, 0.802, -0.32);
  tvRemote.rotation.y = 0.22;
  r05.add(tvConsole, tvSetTopBox, tvRemote);

  const frameR05East = buildWallFrame('COLLABORATION', '#0284c7', 'quotes', maxAnisotropy, 0.96, 0.68);
  frameR05East.position.set(3.46, 1.72, -0.2);
  frameR05East.rotation.y = -Math.PI / 2;
  const frameR05NL = buildWallFrame('HORIZON ARCH', '#38bdf8', 'landscape', maxAnisotropy, 0.86, 0.64);
  frameR05NL.position.set(-2.55, 1.68, -2.95);
  const plantR05 = buildPlantPot(1.1);
  plantR05.position.set(-2.75, 0, -2.25);
  r05.add(w05.group, w06.group, frameR05East, frameR05NL, plantR05);
  group.add(r05);

  // ==================== ROOM 06: RESEPSIONIS LUAS (x=-19.2..-9.0, z=+1.3..+7.5) ====================
  const r06 = new THREE.Group();
  r06.position.set(-12, 0, 4.4);

  // Ruang Bos-matched blush-ivory walls, taupe baseboards, striped terracotta rug, cream/walnut/brass backdrop & walnut counter
  const recWallBlushMat = new THREE.MeshStandardMaterial({ color: 0xfdf2ef, roughness: 0.86 });
  const recBaseTaupeMat = new THREE.MeshStandardMaterial({ color: 0xd8c8c5, roughness: 0.62 });
  const recCreamPanelMat = new THREE.MeshStandardMaterial({ color: 0xfbf6f0, roughness: 0.72 });
  const recWalnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.28, metalness: 0.05 });
  const recWalnutInlayMat = new THREE.MeshStandardMaterial({ color: 0x3b1e0e, roughness: 0.56, metalness: 0.03 });
  const recHoneyOakMat = new THREE.MeshStandardMaterial({ color: 0xc99362, roughness: 0.46, metalness: 0.04 });
  const recCreamLeatherMat = new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.44, metalness: 0.04 });
  const recTerracottaMat = new THREE.MeshStandardMaterial({ color: 0xc97e63, roughness: 0.68 });
  const recChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.88 });

  // Inner blush-ivory wall cladding & warm taupe baseboards on solid partition walls in R06
  const recEastClad = new THREE.Mesh(new THREE.BoxGeometry(0.025, 3.78, 6.08), recWallBlushMat);
  recEastClad.position.set(2.915, 1.89, 0);
  const recEastBase = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.1, 6.08), recBaseTaupeMat);
  recEastBase.position.set(2.9, 0.05, 0);
  const recNorthLeftClad = new THREE.Mesh(new THREE.BoxGeometry(5.94, 3.78, 0.025), recWallBlushMat);
  recNorthLeftClad.position.set(-4.15, 1.89, -2.995);
  recNorthLeftClad.receiveShadow = true;
  const recNorthLeftBase = new THREE.Mesh(new THREE.BoxGeometry(5.94, 0.1, 0.04), recBaseTaupeMat);
  recNorthLeftBase.position.set(-4.15, 0.05, -2.98);
  const recNorthRightClad = new THREE.Mesh(new THREE.BoxGeometry(1.74, 3.78, 0.025), recWallBlushMat);
  recNorthRightClad.position.set(2.05, 1.89, -3.015);
  recNorthRightClad.receiveShadow = true;
  const recNorthRightBase = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 0.04), recBaseTaupeMat);
  recNorthRightBase.position.set(2.05, 0.05, -3.0);
  const recNorthDoorHeaderClad = new THREE.Mesh(new THREE.BoxGeometry(2.36, 1.38, 0.025), recWallBlushMat);
  recNorthDoorHeaderClad.position.set(0, 3.09, -3.015);
  r06.add(
    recEastClad,
    recEastBase,
    recNorthLeftClad,
    recNorthLeftBase,
    recNorthRightClad,
    recNorthRightBase,
    recNorthDoorHeaderClad
  );

  const recDarkBrownSofaMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.44, metalness: 0.04 });

  // Clean smooth Reception Backdrop Panel + Enlarged NETOPS CORP HQ Sign + 3 Framed Company Certificates below
  const recBackdrop = new THREE.Group();
  recBackdrop.position.set(-3.4, 0, -2.96);
  const recCenterPanel = new THREE.Mesh(new THREE.BoxGeometry(3.85, 3.36, 0.05), recCreamPanelMat);
  recCenterPanel.position.set(0, 1.68, 0);
  recCenterPanel.castShadow = true;
  recCenterPanel.receiveShadow = true;
  recBackdrop.add(recCenterPanel);

  const corpSignFrame = new THREE.Mesh(new THREE.BoxGeometry(3.48, 1.0, 0.036), recWalnutMat);
  corpSignFrame.position.set(-3.4, 2.58, -2.925);
  corpSignFrame.castShadow = true;
  const corpSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.38, 0.9),
    new THREE.MeshBasicMaterial({ map: createCompanySignTexture(maxAnisotropy) })
  );
  corpSign.position.set(-3.4, 2.58, -2.905);
  corpSign.rotation.y = 0;

  const certSpecs: Array<{ x: number; kind: 'iso' | 'legal' | 'accredit'; frameHex: number }> = [
    { x: -4.45, kind: 'iso', frameHex: 0x5c3018 },
    { x: -3.4, kind: 'legal', frameHex: 0xb6a36e },
    { x: -2.35, kind: 'accredit', frameHex: 0x5c3018 },
  ];
  const recCertificates = certSpecs.map((spec) => {
    const cert = buildOrnateFigura(
      createCompanyCertificateTexture(spec.kind, maxAnisotropy),
      0.88,
      0.62,
      spec.frameHex,
      0xfdf8f0
    );
    cert.position.set(spec.x, 1.64, -2.93);
    return cert;
  });

  // Reception Desk matching Ruang Bos Desk (Cream body, Dark Walnut top & inset, Brass trim)
  const recCounter = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.05, 0.82), recCreamPanelMat);
  recCounter.position.set(-3.2, 0.525, -0.75);
  recCounter.castShadow = true;
  const recCounterPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 0.84), recWalnutInlayMat);
  recCounterPlinth.position.set(-3.2, 0.04, -0.75);
  const recAccentPanel = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.64, 0.045), recWalnutMat);
  recAccentPanel.position.set(-3.2, 0.54, -0.32);
  const recAccentBrassTop = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.022, 0.055), bossBrassMat);
  recAccentBrassTop.position.set(-3.2, 0.87, -0.32);
  const recAccentBrassBot = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.022, 0.055), bossBrassMat);
  recAccentBrassBot.position.set(-3.2, 0.21, -0.32);
  const recTop = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.06, 0.92), recWalnutMat);
  recTop.position.set(-3.2, 1.08, -0.75);
  recTop.castShadow = true;
  const recPcScreen = createLiveScreenHandle(maxAnisotropy);
  recPcScreen.update(
    'no_internet',
    'PC Resepsionis',
    'ERR_NAME_NOT_RESOLVED',
    'IP 169.254.12.4 · Cek DNS/DHCP'
  );
  const recPc = buildDesktopMonitor(0xb6a36e, recPcScreen.texture);
  recPc.position.set(-3.26, 1.11, -0.94);
  recPc.rotation.y = Math.PI;
  const recPcHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.75, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  recPcHit.position.y = 0.25;
  recPc.add(recPcHit);
  tagInteractable(recPc, 'employee_pc_reception');
  interactables.push(recPc);

  // Clean minimalist Reception Desk accessories (organized, matching Ruang Bos floral rose-blush palette)
  const recVase = buildFlowerVase(0xf9a8d4);
  recVase.position.set(-1.92, 1.11, -0.88);

  // Helper: Botol Air Mineral & Toples Cemilan Kaca untuk Meja Tamu
  const petBottleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.04,
    transparent: true,
    opacity: 0.62,
    clearcoat: 0.9,
  });
  const waterFillMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.18,
    transparent: true,
    opacity: 0.52,
  });
  const bottleLabelMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
  const bottleLabelStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const bottleCapMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.35 });
  const jarGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36,
    clearcoat: 0.95,
    depthWrite: false,
  });
  const jarLidMat = new THREE.MeshStandardMaterial({ color: 0x9a6324, roughness: 0.45, metalness: 0.1 });
  const snackGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.68 });
  const snackBiscuitMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
  const snackChocoMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const trayWoodMat = new THREE.MeshStandardMaterial({ color: 0x784a2a, roughness: 0.55 });

  const buildMineralWaterBottle = () => {
    const b = new THREE.Group();
    const waterCore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.135, 12), waterFillMat);
    waterCore.position.y = 0.072;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.155, 14), petBottleMat);
    body.position.y = 0.078;
    body.castShadow = true;
    const labelBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0435, 0.0435, 0.052, 14), bottleLabelMat);
    labelBand.position.y = 0.082;
    const labelStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.0442, 0.0442, 0.016, 14), bottleLabelStripeMat);
    labelStripe.position.y = 0.082;
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.042, 0.046, 14), petBottleMat);
    shoulder.position.y = 0.178;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.018, 12), petBottleMat);
    neck.position.y = 0.21;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.024, 12), bottleCapMat);
    cap.position.y = 0.228;
    b.add(waterCore, body, labelBand, labelStripe, shoulder, neck, cap);
    return b;
  };

  const buildSnackJar = (variant: 'cookies' | 'choco' | 'wafer') => {
    const j = new THREE.Group();
    const glassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.086, 0.175, 16), jarGlassMat);
    glassBody.position.y = 0.09;
    const jarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.084, 0.012, 16), jarGlassMat);
    jarBase.position.y = 0.006;
    const labelColor =
      variant === 'choco' ? 0x7c2d12 : variant === 'wafer' ? 0xbe185d : 0xd97706;
    const jarLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.089, 0.089, 0.042, 16, 1, true, -0.65, 1.3),
      new THREE.MeshStandardMaterial({ color: labelColor, roughness: 0.45, side: THREE.DoubleSide })
    );
    jarLabel.position.y = 0.088;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.026, 16), jarLidMat);
    lid.position.y = 0.186;
    lid.castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), bossBrassMat);
    knob.position.y = 0.21;
    j.add(jarBase, glassBody, jarLabel, lid, knob);

    const cookieCoords: Array<[number, number, number, number]> = [
      [-0.032, 0.032, -0.02, 0],
      [0.032, 0.034, -0.022, 1],
      [0.0, 0.033, 0.035, 2],
      [-0.038, 0.068, 0.024, 1],
      [0.034, 0.072, 0.026, 0],
      [0.0, 0.074, -0.036, 2],
      [-0.024, 0.106, -0.024, 0],
      [0.028, 0.11, -0.018, 2],
      [0.0, 0.112, 0.032, 1],
      [-0.018, 0.142, 0.012, 0],
      [0.022, 0.145, -0.014, 1],
      [-0.026, 0.052, 0.0, 2],
      [0.026, 0.092, 0.008, 0],
    ];
    const waferPinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.68 });
    cookieCoords.forEach(([cx, cy, cz, kind]) => {
      const mat =
        variant === 'choco'
          ? kind === 0
            ? snackChocoMat
            : snackBiscuitMat
          : variant === 'wafer'
            ? kind === 2
              ? snackGoldMat
              : waferPinkMat
            : kind === 2
              ? snackChocoMat
              : snackGoldMat;
      const piece =
        variant === 'cookies'
          ? new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 7), mat)
          : variant === 'wafer'
            ? new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.02, 0.026), mat)
            : new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 9), mat);
      if (variant === 'cookies') {
        piece.scale.set(1.05, 0.62, 1.05);
      }
      piece.position.set(cx, cy, cz);
      piece.rotation.set(kind * 0.45, kind * 0.9, kind * 0.3);
      j.add(piece);
    });
    return j;
  };

  // Receptionist Chair (Brown Leather) & Sari behind the counter
  const recChair = buildOfficeChair(0x4a2917);
  recChair.position.set(-3.2, 0, -1.62);
  recChair.rotation.y = 0;
  const w07 = buildOfficeWorkerNPC({
    shirtHex: 0x0369a1,
    hairHex: 0x1c1917,
    female: true,
    seated: true,
    activity: 'work_counter',
  });
  w07.group.position.set(-3.2, 0, -1.62);
  w07.group.rotation.y = 0;
  registerAskingNpc(w07, 'npc_r06_sari');
  workers.push(w07);

  // 2 Guest Chairs in front of Reception Desk (Rich Brown Leather & Chrome Frame)
  const guestChairFabricMat = new THREE.MeshStandardMaterial({ color: 0x5c341d, roughness: 0.44, metalness: 0.04 });
  const guestChairFrameMat = recChromeMat;
  const buildReceptionGuestChair = () => {
    const cg = new THREE.Group();
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), guestChairFabricMat);
    cushion.position.set(0, 0.44, 0);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.07), guestChairFabricMat);
    backrest.position.set(0, 0.69, -0.2);
    backrest.castShadow = true;

    const seatPad = buildPlushChairPillow(0.41, 0.38, 0.04, 0x7c4a2d, 0x3b2214);
    seatPad.rotation.x = -Math.PI / 2;
    seatPad.position.set(0, 0.495, 0.015);
    const backPillow = buildPlushChairPillow(0.35, 0.24, 0.06, 0x6b3e23, 0x3b2214);
    backPillow.position.set(0, 0.64, -0.135);
    backPillow.rotation.x = -0.14;
    cg.add(seatPad, backPillow);

    for (const lx of [-0.21, 0.21]) {
      for (const lz of [-0.19, 0.19]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.42, 8), guestChairFrameMat);
        leg.position.set(lx, 0.21, lz);
        leg.castShadow = true;
        cg.add(leg);
      }
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.032), guestChairFrameMat);
      armPost.position.set(lx * 1.12, 0.52, -0.02);
      const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.032, 0.34), guestChairFrameMat);
      armRest.position.set(lx * 1.12, 0.61, -0.03);
      armRest.castShadow = true;
      cg.add(armPost, armRest);
    }
    cg.add(cushion, backrest);
    return cg;
  };
  const recGuestChair1 = buildReceptionGuestChair();
  recGuestChair1.position.set(-3.65, 0, 0.26);
  recGuestChair1.rotation.y = Math.PI;
  tagSeat(recGuestChair1, 'seat_rec_guest1');
  seatInteractables.push(recGuestChair1);

  const recGuestChair2 = buildReceptionGuestChair();
  recGuestChair2.position.set(-2.75, 0, 0.26);
  recGuestChair2.rotation.y = Math.PI;
  tagSeat(recGuestChair2, 'seat_rec_guest2');
  seatInteractables.push(recGuestChair2);

  // North-East Waiting Sofa (Dark Brown Leather & Walnut Plinth with Cream & Terracotta Cushions)
  const sofaPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.76), recWalnutInlayMat);
  sofaPlinth.position.set(1.65, 0.03, -1.65);
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.39, 0.82), recDarkBrownSofaMat);
  sofa.position.set(1.65, 0.255, -1.65);
  sofa.castShadow = true;
  tagSeat(sofa, 'seat_rec_sofa');
  seatInteractables.push(sofa);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.45, 0.2), recDarkBrownSofaMat);
  sofaBack.position.set(1.65, 0.58, -1.97);
  tagSeat(sofaBack, 'seat_rec_sofa');
  const neSofaPillowL = buildPlushChairPillow(0.36, 0.34, 0.09, 0xf7f2ea, 0xc97e63);
  neSofaPillowL.position.set(1.04, 0.58, -1.78);
  neSofaPillowL.rotation.set(-0.22, 0.22, 0.08);
  const neSofaPillowR = buildPlushChairPillow(0.36, 0.34, 0.09, 0xc97e63, 0xb6a36e);
  neSofaPillowR.position.set(2.26, 0.58, -1.78);
  neSofaPillowR.rotation.set(-0.22, -0.22, -0.08);

  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.045, 0.66), recWalnutMat);
  coffeeTable.position.set(1.65, 0.38, -0.68);
  coffeeTable.castShadow = true;
  const coffeeTableBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.36), recWalnutInlayMat);
  coffeeTableBase.position.set(1.65, 0.18, -0.68);
  const coffeeTableVase = buildFlowerVase(0xf9a8d4);
  coffeeTableVase.position.set(1.16, 0.4, -0.68);

  // Tidy Beverage & Varied Pastry/Fruit Platter on Reception Waiting Coffee Table
  const neTableTray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.38), bossBrassMat);
  neTableTray.position.set(1.94, 0.409, -0.68);
  const neWater1 = buildMineralWaterBottle();
  neWater1.position.set(2.04, 0.418, -0.78);
  const neWater2 = buildMineralWaterBottle();
  neWater2.position.set(2.04, 0.418, -0.58);
  const neJarCookies = buildSnackJar('cookies');
  neJarCookies.position.set(1.83, 0.418, -0.68);
  const neFoodPlatter = buildVariedFoodPlatter('reception');
  neFoodPlatter.position.set(1.5, 0.4, -0.58);
  const neFruitBowl = buildFruitBowl();
  neFruitBowl.position.set(1.5, 0.4, -0.86);

  // West Lounge Guest Waiting Sofa (Dark Brown Leather & Walnut Plinth with Cream & Terracotta Cushions)
  const westSofaPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.88), recWalnutInlayMat);
  westSofaPlinth.position.set(-6.35, 0.03, 0.55);
  const westSofa = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.39, 1.95), recDarkBrownSofaMat);
  westSofa.position.set(-6.35, 0.255, 0.55);
  westSofa.castShadow = true;
  tagSeat(westSofa, 'seat_rec_west');
  seatInteractables.push(westSofa);
  const westSofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 1.95), recDarkBrownSofaMat);
  westSofaBack.position.set(-6.67, 0.58, 0.55);
  tagSeat(westSofaBack, 'seat_rec_west');
  const westSofaPillowN = buildPlushChairPillow(0.36, 0.34, 0.09, 0xf7f2ea, 0xc97e63);
  westSofaPillowN.position.set(-6.48, 0.58, -0.1);
  westSofaPillowN.rotation.set(-0.08, Math.PI / 2 - 0.2, 0.22);
  const westSofaPillowS = buildPlushChairPillow(0.36, 0.34, 0.09, 0xc97e63, 0xb6a36e);
  westSofaPillowS.position.set(-6.48, 0.58, 1.2);
  westSofaPillowS.rotation.set(0.08, Math.PI / 2 + 0.2, 0.22);

  const westSideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 18), recWalnutMat);
  westSideTable.position.set(-6.35, 0.44, 2.05);
  westSideTable.castShadow = true;
  const westSideTableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.42, 10), recWalnutInlayMat);
  westSideTableLeg.position.set(-6.35, 0.21, 2.05);
  const westSideVase = buildFlowerVase(0xfda4af);
  westSideVase.position.set(-6.54, 0.46, 2.14);
  const westMiniPlatter = buildVariedFoodPlatter('mini');
  westMiniPlatter.position.set(-6.2, 0.46, 2.22);
  const westJarCookies = buildSnackJar('wafer');
  westJarCookies.position.set(-6.45, 0.46, 1.85);
  const westWater = buildMineralWaterBottle();
  westWater.position.set(-6.14, 0.46, 1.92);

  const recMiniLib = buildMiniLibrary('compact', maxAnisotropy);
  recMiniLib.position.set(-6.62, 0, -2.15);
  recMiniLib.rotation.y = Math.PI / 2;
  const plantR06 = buildPlantPot(1.1);
  plantR06.position.set(-6.5, 0, -0.85);
  const plantR06SE = buildPlantPot(1.0);
  plantR06SE.position.set(2.45, 0, 2.45);
  const sariPhone = buildSmartphoneProp({
    caseColor: 0xfda4af,
    screenColor: 0xf43f5e,
    onStand: true,
    standColor: 0xe2e8f0,
  });
  sariPhone.position.set(-3.92, 1.11, -0.84);
  sariPhone.rotation.y = 2.45;
  const sariMouse = buildMouseAndPad(0x334155);
  sariMouse.position.set(-3.56, 1.11, -1.12);
  sariMouse.rotation.y = Math.PI;
  const sariLogbook = buildDeskNotebookAndPen(0xbe123c);
  sariLogbook.position.set(-2.52, 1.11, -0.62);
  sariLogbook.rotation.y = 0;
  const sariTote = buildWorkBagProp({ kind: 'tote', colorHex: 0xe7d8c9, accentHex: 0x9f1239 });
  sariTote.position.set(-4.35, 0, -1.48);
  sariTote.rotation.y = 0.25;
  r06.add(
    recBackdrop,
    recCounter,
    recCounterPlinth,
    recAccentPanel,
    recAccentBrassTop,
    recAccentBrassBot,
    recTop,
    recPc,
    recVase,
    sariPhone,
    sariMouse,
    sariLogbook,
    sariTote,
    corpSignFrame,
    corpSign,
    ...recCertificates,
    recChair,
    recGuestChair1,
    recGuestChair2,
    w07.group,
    sofaPlinth,
    sofa,
    sofaBack,
    neSofaPillowL,
    neSofaPillowR,
    coffeeTable,
    coffeeTableBase,
    coffeeTableVase,
    neTableTray,
    neWater1,
    neWater2,
    neJarCookies,
    neFoodPlatter,
    neFruitBowl,
    westSofaPlinth,
    westSofa,
    westSofaBack,
    westSofaPillowN,
    westSofaPillowS,
    westSideTable,
    westSideTableLeg,
    westSideVase,
    westMiniPlatter,
    westJarCookies,
    westWater,
    recMiniLib,
    plantR06,
    plantR06SE
  );
  group.add(r06);

  const buildMinimalWallClock = (bezelHex = 0x334155, handHex = 0x0f172a) => {
    const cg = new THREE.Group();
    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.032, 24),
      new THREE.MeshStandardMaterial({ color: bezelHex, roughness: 0.35, metalness: 0.45 })
    );
    bezel.rotation.x = Math.PI / 2;
    bezel.castShadow = true;
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.156, 0.156, 0.035, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
    );
    dial.rotation.x = Math.PI / 2;
    const handMat = new THREE.MeshStandardMaterial({ color: handHex, roughness: 0.35 });
    const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.085, 0.008), handMat);
    hHand.position.set(0.024, 0.025, 0.02);
    hHand.rotation.z = -0.78;
    const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.115, 0.008), handMat);
    mHand.position.set(-0.028, 0.036, 0.021);
    mHand.rotation.z = 0.62;
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.012, 10),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.7, roughness: 0.25 })
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.z = 0.022;
    for (let t = 0; t < 4; t++) {
      const ta = (t / 4) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.024, 0.006), handMat);
      tick.position.set(Math.sin(ta) * 0.128, Math.cos(ta) * 0.128, 0.019);
      tick.rotation.z = -ta;
      cg.add(tick);
    }
    cg.add(bezel, dial, hHand, mHand, pin);
    return cg;
  };

  const buildClientFloorLamp = (poleHex = 0x334155, shadeHex = 0xfff8eb) => {
    const lg = new THREE.Group();
    const poleMat = new THREE.MeshStandardMaterial({ color: poleHex, roughness: 0.36, metalness: 0.58 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.028, 16), poleMat);
    base.position.y = 0.014;
    base.castShadow = true;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.46, 10), poleMat);
    pole.position.y = 0.74;
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.26, 18),
      new THREE.MeshStandardMaterial({ color: shadeHex, emissive: 0xffe8c2, emissiveIntensity: 0.28, roughness: 0.55 })
    );
    shade.position.y = 1.5;
    shade.castShadow = true;
    lg.add(base, pole, shade);
    return lg;
  };

  // ==================== ROOM 07: KERJA KLIEN A (x=-6, z=+4.4) ====================
  const r07 = new THREE.Group();
  r07.position.set(-6, 0, 4.4);

  const rugR07 = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.55),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92 })
  );
  rugR07.rotation.x = -Math.PI / 2;
  rugR07.position.set(0, 0.007, 0.22);
  rugR07.receiveShadow = true;
  r07.add(rugR07);

  const deskA = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.3), woodDeskMat);
  deskA.position.set(0, 0.75, 0.2);
  deskA.castShadow = true;
  r07.add(deskA);
  for (const lx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.73, 1.1), slateFrameMat);
    leg.position.set(lx, 0.365, 0.2);
    r07.add(leg);
  }

  const vaseA = buildFlowerVase(0x38bdf8);
  vaseA.position.set(0.05, 0.78, 0.55);
  r07.add(vaseA);

  const pc1ScreenHandle = createLiveScreenHandle(maxAnisotropy);
  pc1ScreenHandle.update(
    'no_cable',
    'Workstation PC-01',
    'Network Cable Unplugged',
    'Ambil Cat6 di R.03 & colok RJ45'
  );
  const pc1Group = new THREE.Group();
  pc1Group.position.set(-0.75, 0.78, -0.05);
  const pc1Frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.4, 0.04), darkHardwareMat);
  pc1Frame.position.set(0, 0.28, 0);
  const pc1Stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), darkHardwareMat);
  pc1Stand.position.set(0, 0.08, 0.01);
  const pc1PortBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), darkHardwareMat);
  pc1PortBox.position.set(0.42, 0.04, 0);
  const pc1ScreenMat = new THREE.MeshStandardMaterial({
    map: pc1ScreenHandle.texture,
    emissiveMap: pc1ScreenHandle.texture,
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.65,
  });
  const pc1Screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), pc1ScreenMat);
  pc1Screen.position.set(0, 0.28, -0.025);
  pc1Screen.rotation.y = Math.PI;
  const pc1Hit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  pc1Hit.position.y = 0.35;
  pc1Group.add(pc1Frame, pc1Stand, pc1PortBox, pc1Screen, pc1Hit);
  tagInteractable(pc1Group, 'client_pc_1');
  interactables.push(pc1Group);

  const pc1LedMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
  const switchA = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.25), darkHardwareMat);
  switchA.position.set(0.65, 0.82, -0.05);
  const ledA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.04), pc1LedMat);
  ledA.position.set(0.65, 0.83, -0.18);

  const pc1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.65, 0.8, -0.05),
    new THREE.Vector3(0, 0.8, 0.22),
    new THREE.Vector3(-0.33, 0.82, -0.05),
  ]);
  const pc1Cable = new THREE.Mesh(
    new THREE.TubeGeometry(pc1Curve, 16, 0.015, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  pc1Cable.visible = false;

  const chairA = buildOfficeChair(0x334155);
  chairA.position.set(-0.75, 0, -0.78);
  tagSeat(chairA, 'seat_client_a');
  seatInteractables.push(chairA);

  const osPcScreen = createLiveScreenHandle(maxAnisotropy);
  osPcScreen.update(
    'bsod',
    'PC Karyawan Divisi A',
    'BSOD: INACCESSIBLE_BOOT',
    'Install Ulang Windows & Driver'
  );
  const staffMonA1 = buildDesktopMonitor(0x2563eb, osPcScreen.texture);
  staffMonA1.position.set(0.75, 0.78, 0.48);
  const osPcHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.7, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  osPcHit.position.y = 0.25;
  staffMonA1.add(osPcHit);
  tagInteractable(staffMonA1, 'employee_pc_os');
  interactables.push(staffMonA1);

  const chairStaffA1 = buildOfficeChair(0x334155);
  chairStaffA1.position.set(0.75, 0, 1.15);
  chairStaffA1.rotation.y = Math.PI;
  const w08 = buildOfficeWorkerNPC({
    shirtHex: 0x475569,
    hairHex: 0x18181b,
    seated: true,
    activity: 'work_pc',
  });
  w08.group.position.set(0.75, 0, 1.15);
  w08.group.rotation.y = Math.PI;
  registerAskingNpc(w08, 'npc_r07_fajar');

  const staffMonA2 = buildDesktopMonitor(0x10b981, undefined, 'code_editor');
  staffMonA2.position.set(-0.75, 0.78, 0.48);
  const chairStaffA2 = buildOfficeChair(0x334155);
  chairStaffA2.position.set(-0.75, 0, 1.15);
  chairStaffA2.rotation.y = Math.PI;
  const w09 = buildOfficeWorkerNPC({
    shirtHex: 0x0284c7,
    hairHex: 0x292524,
    female: true,
    seated: true,
    activity: 'work_pc',
  });
  w09.group.position.set(-0.75, 0, 1.15);
  w09.group.rotation.y = Math.PI;
  registerAskingNpc(w09, 'npc_r07_laras');
  workers.push(w08, w09);

  const fajarPhone = buildSmartphoneProp({ caseColor: 0x0f172a, screenColor: 0x3b82f6 });
  fajarPhone.position.set(1.16, 0.78, 0.54);
  fajarPhone.rotation.y = -0.59;
  const fajarTumbler = buildTumblerProp({ bodyColor: 0x1d4ed8, lidColor: 0x0f172a, withStraw: false, withHandle: true });
  fajarTumbler.position.set(1.22, 0.78, 0.26);
  const fajarNotebook = buildDeskNotebookAndPen(0x1e40af);
  fajarNotebook.position.set(0.32, 0.78, 0.54);
  fajarNotebook.rotation.y = Math.PI + 0.12;
  const fajarMouse = buildMouseAndPad(0x1e293b);
  fajarMouse.position.set(1.04, 0.78, 0.7);
  const fajarBackpack = buildWorkBagProp({ kind: 'backpack', colorHex: 0x1e293b, accentHex: 0x3b82f6 });
  fajarBackpack.position.set(1.52, 0, 0.62);
  fajarBackpack.rotation.y = -Math.PI / 2 + 0.3;

  const larasPhone = buildSmartphoneProp({
    caseColor: 0x99f6e4,
    screenColor: 0x38bdf8,
    onStand: true,
    standColor: 0xf1f5f9,
  });
  larasPhone.position.set(-1.14, 0.78, 0.52);
  larasPhone.rotation.y = 0.55;
  const larasTumbler = buildTumblerProp({ bodyColor: 0xfb7185, lidColor: 0xf8fafc, withStraw: true });
  larasTumbler.position.set(-1.22, 0.78, 0.24);
  const larasEarbuds = buildEarbudsCase(0xfef2f2);
  larasEarbuds.position.set(-0.38, 0.78, 0.58);
  const larasMouse = buildMouseAndPad(0x334155);
  larasMouse.position.set(-0.46, 0.78, 0.7);
  const larasTote = buildWorkBagProp({ kind: 'tote', colorHex: 0xc29b61, accentHex: 0x78350f });
  larasTote.position.set(-1.52, 0, 0.62);
  larasTote.rotation.y = Math.PI / 2 - 0.25;
  const deskANote = buildDeskNotebookAndPen(0x0284c7);
  deskANote.position.set(-0.32, 0.78, -0.2);
  deskANote.rotation.y = -0.22;

  const lockerA = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.5), slateFrameMat);
  lockerA.position.set(2.3, 0.75, 1.9);
  lockerA.castShadow = true;

  // Decor on top of lockerA (decorative ceramic jar + stacked office folders)
  const lockerJarA = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.36 })
  );
  lockerJarA.position.set(2.18, 1.57, 1.88);
  const lockerBooksA = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.07, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 })
  );
  lockerBooksA.position.set(2.42, 1.535, 1.9);

  // Figuras, Mini Bookcase, Plants, Clock & Floor Lamp for R07
  const frameR07W1 = buildWallFrame('WORKSTATION · DIVISI A', '#0284c7', 'topology', maxAnisotropy, 0.92, 0.68);
  frameR07W1.position.set(-2.89, 1.82, -0.75);
  frameR07W1.rotation.y = Math.PI / 2;
  const frameR07W2 = buildWallFrame('BOTANICAL CALM', '#10b981', 'botanical', maxAnisotropy, 0.92, 0.68);
  frameR07W2.position.set(-2.89, 1.82, 0.45);
  frameR07W2.rotation.y = Math.PI / 2;
  const frameR07E1 = buildWallFrame('FOCUS & RELIABILITY', '#0ea5e9', 'quotes', maxAnisotropy, 0.96, 0.68);
  frameR07E1.position.set(2.89, 1.82, -0.25);
  frameR07E1.rotation.y = -Math.PI / 2;
  const frameR07E2 = buildWallFrame('HORIZON ARCH', '#d97706', 'abstract_arch', maxAnisotropy, 0.84, 0.64);
  frameR07E2.position.set(2.89, 1.82, 0.92);
  frameR07E2.rotation.y = -Math.PI / 2;
  const frameR07N = buildWallFrame('CLEAN WORKSPACE', '#0284c7', 'landscape', maxAnisotropy, 0.88, 0.64);
  frameR07N.position.set(-2.06, 1.72, -3.01);

  const libR07 = buildMiniLibrary('compact', maxAnisotropy);
  libR07.position.set(2.6, 0, -1.65);
  libR07.rotation.y = -Math.PI / 2;
  const plantR07SW = buildPlantPot(1.05, true, 1);
  plantR07SW.position.set(-2.45, 0, 2.25);
  const plantR07NW = buildPlantPot(0.9);
  plantR07NW.position.set(-2.45, 0, -2.35);
  const clockR07 = buildMinimalWallClock(0x334155, 0x0284c7);
  clockR07.position.set(2.06, 1.98, -3.01);
  const lampR07 = buildClientFloorLamp(0x334155, 0xfff8eb);
  lampR07.position.set(2.42, 0, 2.52);

  r07.add(
    pc1Group,
    switchA,
    ledA,
    pc1Cable,
    chairA,
    staffMonA1,
    chairStaffA1,
    w08.group,
    staffMonA2,
    chairStaffA2,
    w09.group,
    fajarPhone,
    fajarTumbler,
    fajarNotebook,
    fajarMouse,
    fajarBackpack,
    larasPhone,
    larasTumbler,
    larasEarbuds,
    larasMouse,
    larasTote,
    deskANote,
    lockerA,
    lockerJarA,
    lockerBooksA,
    frameR07W1,
    frameR07W2,
    frameR07E1,
    frameR07E2,
    frameR07N,
    libR07,
    plantR07SW,
    plantR07NW,
    clockR07,
    lampR07
  );
  group.add(r07);

  // ==================== ROOM 08: KERJA KLIEN B (x=0, z=+4.4) ====================
  const r08 = new THREE.Group();
  r08.position.set(0, 0, 4.4);

  const rugR08 = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.55),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.92 })
  );
  rugR08.rotation.x = -Math.PI / 2;
  rugR08.position.set(0, 0.007, 0.22);
  rugR08.receiveShadow = true;
  r08.add(rugR08);

  const deskB = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.3), woodDeskMat);
  deskB.position.set(0, 0.75, 0.2);
  deskB.castShadow = true;
  r08.add(deskB);
  for (const lx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.73, 1.1), slateFrameMat);
    leg.position.set(lx, 0.365, 0.2);
    r08.add(leg);
  }

  const vaseB = buildFlowerVase(0xa78bfa);
  vaseB.position.set(0.0, 0.78, 0.52);
  r08.add(vaseB);

  const pc2ScreenHandle = createLiveScreenHandle(maxAnisotropy);
  pc2ScreenHandle.update(
    'no_cable',
    'Workstation PC-02',
    'Network Cable Unplugged',
    'Ambil Cat6 di R.03 & colok RJ45'
  );
  const pc2Group = new THREE.Group();
  pc2Group.position.set(0.65, 0.78, -0.05);
  const pc2Frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.4, 0.04), darkHardwareMat);
  pc2Frame.position.set(0, 0.28, 0);
  const pc2Stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), darkHardwareMat);
  pc2Stand.position.set(0, 0.08, 0.01);
  const pc2PortBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), darkHardwareMat);
  pc2PortBox.position.set(-0.42, 0.04, 0);
  const pc2ScreenMat = new THREE.MeshStandardMaterial({
    map: pc2ScreenHandle.texture,
    emissiveMap: pc2ScreenHandle.texture,
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.65,
  });
  const pc2Screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), pc2ScreenMat);
  pc2Screen.position.set(0, 0.28, -0.025);
  pc2Screen.rotation.y = Math.PI;
  const pc2Hit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  pc2Hit.position.y = 0.35;
  pc2Group.add(pc2Frame, pc2Stand, pc2PortBox, pc2Screen, pc2Hit);
  tagInteractable(pc2Group, 'client_pc_2');
  interactables.push(pc2Group);

  const pc2LedMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
  const switchB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.25), darkHardwareMat);
  switchB.position.set(-0.65, 0.82, -0.05);
  const ledB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.04), pc2LedMat);
  ledB.position.set(-0.65, 0.83, -0.18);

  const pc2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 0.8, -0.05),
    new THREE.Vector3(0, 0.8, 0.22),
    new THREE.Vector3(0.23, 0.82, -0.05),
  ]);
  const pc2Cable = new THREE.Mesh(
    new THREE.TubeGeometry(pc2Curve, 16, 0.015, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  pc2Cable.visible = false;

  const chairB = buildOfficeChair(0x334155);
  chairB.position.set(0.65, 0, -0.78);
  tagSeat(chairB, 'seat_client_b');
  seatInteractables.push(chairB);

  const staffMonB1 = buildDesktopMonitor(0x10b981, undefined, 'spreadsheet');
  staffMonB1.position.set(-0.75, 0.78, 0.48);
  const chairStaffB1 = buildOfficeChair(0x334155);
  chairStaffB1.position.set(-0.75, 0, 1.15);
  chairStaffB1.rotation.y = Math.PI;
  const w10 = buildOfficeWorkerNPC({
    shirtHex: 0x0f766e,
    hairHex: 0x292524,
    female: true,
    seated: true,
    activity: 'work_pc',
  });
  w10.group.position.set(-0.75, 0, 1.15);
  w10.group.rotation.y = Math.PI;
  registerChatNpc(w10, 'npc_r08_putri');

  const staffMonB2 = buildDesktopMonitor(0x38bdf8, undefined, 'ticket_portal');
  staffMonB2.position.set(0.75, 0.78, 0.48);
  const chairStaffB2 = buildOfficeChair(0x334155);
  chairStaffB2.position.set(0.75, 0, 1.15);
  chairStaffB2.rotation.y = Math.PI;
  const w11 = buildOfficeWorkerNPC({
    shirtHex: 0x1d4ed8,
    hairHex: 0x171717,
    seated: true,
    activity: 'work_pc',
  });
  w11.group.position.set(0.75, 0, 1.15);
  w11.group.rotation.y = Math.PI;
  registerAskingNpc(w11, 'npc_r08_dimas');
  workers.push(w10, w11);

  const putriPhone = buildSmartphoneProp({ caseColor: 0xc4b5fd, screenColor: 0xa78bfa });
  putriPhone.position.set(-1.14, 0.78, 0.52);
  putriPhone.rotation.y = 0.55;
  const putriTumbler = buildTumblerProp({ bodyColor: 0x10b981, lidColor: 0xf8fafc, withStraw: true });
  putriTumbler.position.set(-1.22, 0.78, 0.24);
  const putriNotebook = buildDeskNotebookAndPen(0x0f766e);
  putriNotebook.position.set(-0.32, 0.78, 0.54);
  putriNotebook.rotation.y = Math.PI - 0.14;
  const putriMouse = buildMouseAndPad(0x334155);
  putriMouse.position.set(-0.46, 0.78, 0.7);
  const putriTote = buildWorkBagProp({ kind: 'tote', colorHex: 0xf5ebe0, accentHex: 0x0f766e });
  putriTote.position.set(-1.52, 0, 0.62);
  putriTote.rotation.y = Math.PI / 2 - 0.2;

  const dimasPhone = buildSmartphoneProp({ caseColor: 0x0f172a, screenColor: 0x38bdf8, onStand: true });
  dimasPhone.position.set(1.14, 0.78, 0.5);
  dimasPhone.rotation.y = -0.54;
  const dimasTumbler = buildTumblerProp({ bodyColor: 0x334155, lidColor: 0x0f172a, withStraw: false });
  dimasTumbler.position.set(1.22, 0.78, 0.24);
  const dimasHeadphones = buildHeadphonesProp(0x1e293b);
  dimasHeadphones.position.set(0.32, 0.78, 0.24);
  dimasHeadphones.rotation.y = 0.45;
  const dimasMouse = buildMouseAndPad(0x0f172a);
  dimasMouse.position.set(1.04, 0.78, 0.7);
  const dimasBackpack = buildWorkBagProp({ kind: 'backpack', colorHex: 0x0f172a, accentHex: 0x475569 });
  dimasBackpack.position.set(1.52, 0, 0.62);
  dimasBackpack.rotation.y = -Math.PI / 2 + 0.25;

  const printer = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.55), lightDeskMat);
  printer.position.set(-2.2, 0.275, 1.9);
  printer.castShadow = true;
  const paperTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.04, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
  );
  paperTray.position.set(-2.2, 0.57, 1.85);

  // Figuras, Mini Bookcase, Plants, Clock, Floor Lamp & Desk Accent for R08
  const frameR08W1 = buildWallFrame('DATA & PRECISION', '#10b981', 'monstera', maxAnisotropy, 0.92, 0.68);
  frameR08W1.position.set(-2.89, 1.82, -0.65);
  frameR08W1.rotation.y = Math.PI / 2;
  const frameR08W2 = buildWallFrame('TEAMWORK · DIVISI B', '#8b5cf6', 'quotes', maxAnisotropy, 0.92, 0.68);
  frameR08W2.position.set(-2.89, 1.82, 0.55);
  frameR08W2.rotation.y = Math.PI / 2;
  const frameR08E1 = buildWallFrame('SERENE HORIZON', '#0284c7', 'landscape', maxAnisotropy, 0.94, 0.68);
  frameR08E1.position.set(2.89, 1.82, -0.25);
  frameR08E1.rotation.y = -Math.PI / 2;
  const frameR08E2 = buildWallFrame('MODERN ARCH', '#f59e0b', 'abstract_arch', maxAnisotropy, 0.84, 0.64);
  frameR08E2.position.set(2.89, 1.82, 0.92);
  frameR08E2.rotation.y = -Math.PI / 2;
  const frameR08N = buildWallFrame('NETWORK STUDIO', '#7c3aed', 'topology', maxAnisotropy, 0.88, 0.64);
  frameR08N.position.set(-2.06, 1.72, -3.01);

  const libR08 = buildMiniLibrary('compact', maxAnisotropy);
  libR08.position.set(-2.6, 0, -1.78);
  libR08.rotation.y = Math.PI / 2;
  const plantR08SE = buildPlantPot(1.05, true, 3);
  plantR08SE.position.set(2.42, 0, 2.25);
  const plantR08NE = buildPlantPot(0.9);
  plantR08NE.position.set(2.42, 0, -2.32);
  const clockR08 = buildMinimalWallClock(0x334155, 0x7c3aed);
  clockR08.position.set(2.06, 1.98, -3.01);
  const lampR08 = buildClientFloorLamp(0x475569, 0xfff8eb);
  lampR08.position.set(2.46, 0, 1.35);

  r08.add(
    pc2Group,
    switchB,
    ledB,
    pc2Cable,
    chairB,
    staffMonB1,
    chairStaffB1,
    w10.group,
    staffMonB2,
    chairStaffB2,
    w11.group,
    putriPhone,
    putriTumbler,
    putriNotebook,
    putriMouse,
    putriTote,
    dimasPhone,
    dimasTumbler,
    dimasHeadphones,
    dimasMouse,
    dimasBackpack,
    printer,
    paperTray,
    frameR08W1,
    frameR08W2,
    frameR08E1,
    frameR08E2,
    frameR08N,
    libR08,
    plantR08SE,
    plantR08NE,
    clockR08,
    lampR08
  );
  group.add(r08);

  // ==================== ROOM 09: RUANG WI-FI & ACCESS POINT (x=+6, z=+4.4) ====================
  const r09 = new THREE.Group();
  r09.position.set(6, 0, 4.4);

  const apStandGroup = new THREE.Group();
  apStandGroup.position.set(0, 0, 0.6);
  const apPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.0, 12), darkHardwareMat);
  apPole.position.y = 1.0;
  apPole.castShadow = true;
  const apDish = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 20), lightDeskMat);
  apDish.position.y = 2.02;
  apDish.castShadow = true;
  const apRingMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
  });
  const apRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 24), apRingMat);
  apRing.rotation.x = Math.PI / 2;
  apRing.position.y = 2.08;
  const apHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
  apHit.position.y = 1.1;
  apStandGroup.add(apPole, apDish, apRing, apHit);
  tagInteractable(apStandGroup, 'ap_mount');
  interactables.push(apStandGroup);

  // Expanding Wi-Fi Signal Wave Rings (animated when AP is active)
  const wifiWaveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.32 + i * 0.14, 0.014, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55 })
    );
    wave.rotation.x = Math.PI / 2;
    wave.position.set(0, 2.15 + i * 0.12, 0.6);
    wave.visible = false;
    wifiWaveRings.push(wave);
    r09.add(wave);
  }

  // Bagus's PoE & Wireless Engineering Desk positioned so Bagus sits behind it facing North (-Z) toward the door
  const poeBench = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.75, 0.76), lightDeskMat);
  poeBench.position.set(-1.65, 0.375, 0.42);
  poeBench.castShadow = true;
  const poeMon = buildDesktopMonitor(0x38bdf8, undefined, 'wifi_analyzer');
  poeMon.position.set(-1.73, 0.75, 0.45);
  poeMon.rotation.y = 0;

  // Bagus personal belongings facing him on poeBench
  const bagusPhone = buildSmartphoneProp({ caseColor: 0x1e293b, screenColor: 0x38bdf8, onStand: true });
  bagusPhone.position.set(-1.34, 0.75, 0.34);
  bagusPhone.rotation.y = -0.38;
  const bagusTumbler = buildTumblerProp({ bodyColor: 0x0284c7, lidColor: 0x0f172a, withStraw: false });
  bagusTumbler.position.set(-2.38, 0.75, 0.42);
  const bagusNotebook = buildDeskNotebookAndPen(0x1d4ed8);
  bagusNotebook.position.set(-2.12, 0.75, 0.48);
  bagusNotebook.rotation.y = -0.14;
  const bagusMouse = buildMouseAndPad(0x1e293b);
  bagusMouse.position.set(-1.37, 0.75, 0.67);
  bagusMouse.rotation.y = 0;
  const bagusBackpack = buildWorkBagProp({ kind: 'backpack', colorHex: 0x334155, accentHex: 0x0284c7 });
  bagusBackpack.position.set(-2.58, 0, 1.04);
  bagusBackpack.rotation.y = Math.PI / 2 - 0.25;

  // Wi-Fi & PoE Equipment on poeBench
  const testRouter = new THREE.Group();
  testRouter.position.set(-1.02, 0.75, 0.22);
  const testRouterBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.22), darkHardwareMat);
  testRouterBody.position.y = 0.0275;
  testRouterBody.castShadow = true;
  const testRouterLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.014, 0.012),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  testRouterLed.position.set(0, 0.032, 0.112);
  testRouter.add(testRouterBody, testRouterLed);
  for (const ax of [-0.14, -0.05, 0.05, 0.14]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.22, 8), darkHardwareMat);
    ant.position.set(ax, 0.15, -0.09);
    ant.rotation.x = -0.14;
    testRouter.add(ant);
  }

  const poeSwitchDesk = buildNetworkEquipUnit('switch');
  poeSwitchDesk.scale.set(0.82, 0.85, 0.82);
  poeSwitchDesk.position.set(-1.02, 0.75, 0.54);
  const rfAnalyzerDesk = buildNetworkEquipUnit('opm');
  rfAnalyzerDesk.position.set(-2.34, 0.75, 0.64);
  rfAnalyzerDesk.rotation.y = Math.PI + 0.22;

  // PoE Ethernet Cable running from poeBench across floor to AP Pole Stand
  const r09PoeCord = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 0.02, 0.56),
        new THREE.Vector3(-0.42, 0.018, 0.62),
        new THREE.Vector3(0, 0.02, 0.6),
      ]),
      14,
      0.014,
      8,
      false
    ),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
  );

  // Chair & Bagus seated behind desk facing North (-Z / Math.PI) straight toward the room door
  const poeChair = buildOfficeChair(0x334155);
  poeChair.position.set(-1.65, 0, 1.12);
  poeChair.rotation.y = Math.PI;
  const w12 = buildOfficeWorkerNPC({
    shirtHex: 0x2563eb,
    hairHex: 0x1c1917,
    seated: true,
    activity: 'work_pc',
  });
  w12.group.position.set(-1.65, 0, 1.12);
  w12.group.rotation.y = Math.PI;
  registerAskingNpc(w12, 'npc_r09_bagus');
  workers.push(w12);

  // East Wireless & PoE Equipment Rack (2-Tier Steel Rack with Routers, Sector Antenna, Switch, UPS & Survey Case)
  const r09EquipRack = new THREE.Group();
  r09EquipRack.position.set(2.22, 0, -0.45);
  for (const [rx, rz] of [
    [-0.42, -0.56],
    [0.42, -0.56],
    [-0.42, 0.56],
    [0.42, 0.56],
  ]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.94, 0.05), slateFrameMat);
    post.position.set(rx, 0.47, rz);
    post.castShadow = true;
    r09EquipRack.add(post);
  }
  for (const sy of [0.12, 0.5, 0.9]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 1.2), lightDeskMat);
    shelf.position.y = sy;
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    r09EquipRack.add(shelf);
  }
  const r09RouterBox = buildOpenRouterBox();
  r09RouterBox.scale.set(0.92, 0.92, 0.92);
  r09RouterBox.position.set(0, 0.92, -0.25);
  r09RouterBox.rotation.y = -Math.PI / 2;

  // Outdoor Sector / Point-to-Point Dish CPE Antenna on tabletop tripod stand
  const sectorCpe = new THREE.Group();
  sectorCpe.position.set(0.08, 0.92, 0.34);
  sectorCpe.rotation.y = -0.5;
  const cpeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.03, 12), slateFrameMat);
  cpeBase.position.y = 0.015;
  const cpeMast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.24, 10), slateFrameMat);
  cpeMast.position.y = 0.14;
  const cpePanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.18), lightDeskMat);
  cpePanel.position.set(0, 0.28, 0);
  cpePanel.castShadow = true;
  const cpeLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.05, 0.014),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  cpeLed.position.set(-0.032, 0.24, 0);
  sectorCpe.add(cpeBase, cpeMast, cpePanel, cpeLed);

  const r09Rj45Jar = buildNetworkEquipUnit('rj45_jar');
  r09Rj45Jar.position.set(-0.24, 0.92, 0.36);

  const r09MidSwitch = buildNetworkEquipUnit('switch');
  r09MidSwitch.position.set(0, 0.52, -0.32);
  r09MidSwitch.rotation.y = -Math.PI / 2;
  const r09MidPatch = buildNetworkEquipUnit('patch_panel');
  r09MidPatch.position.set(0, 0.52, 0.04);
  r09MidPatch.rotation.y = -Math.PI / 2;
  const r09SurveyCase = buildNetworkEquipUnit('splicer_case');
  r09SurveyCase.position.set(0, 0.52, 0.36);
  r09SurveyCase.rotation.y = -Math.PI / 2;

  const r09CoilCyan = buildNetworkEquipUnit('cable_coil', 0x38bdf8);
  r09CoilCyan.position.set(-0.16, 0.14, -0.26);
  const r09CoilYellow = buildNetworkEquipUnit('cable_coil', 0xfacc15);
  r09CoilYellow.position.set(-0.16, 0.14, 0.16);
  const r09Ups = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.34), darkHardwareMat);
  r09Ups.position.set(0.2, 0.28, 0.24);
  r09Ups.castShadow = true;
  const r09UpsLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.05, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  r09UpsLed.position.set(0.075, 0.33, 0.24);

  r09EquipRack.add(
    r09RouterBox,
    sectorCpe,
    r09Rj45Jar,
    r09MidSwitch,
    r09MidPatch,
    r09SurveyCase,
    r09CoilCyan,
    r09CoilYellow,
    r09Ups,
    r09UpsLed
  );

  // Portable Mesh Wi-Fi Test Tripod in South-West Corner
  const r09MeshTripod = new THREE.Group();
  r09MeshTripod.position.set(-2.35, 0, 2.25);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.95, 8), darkHardwareMat);
    tLeg.position.set(Math.cos(a) * 0.14, 0.45, Math.sin(a) * 0.14);
    tLeg.rotation.z = Math.cos(a) * 0.28;
    tLeg.rotation.x = -Math.sin(a) * 0.28;
    r09MeshTripod.add(tLeg);
  }
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.65, 10), darkHardwareMat);
  tStem.position.y = 1.15;
  const meshNode = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 16), lightDeskMat);
  meshNode.position.y = 1.56;
  meshNode.castShadow = true;
  const meshRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.012, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  meshRing.rotation.x = Math.PI / 2;
  meshRing.position.y = 1.685;
  r09MeshTripod.add(tStem, meshNode, meshRing);

  // Wall-mounted RF Channel Plan Screen (West wall) & Wall AP Enclosure (East wall)
  const r09RfBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.95, 0.05),
    darkHardwareMat
  );
  r09RfBoard.position.set(-2.88, 1.7, -0.65);
  r09RfBoard.rotation.y = Math.PI / 2;
  const r09RfScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.84),
    new THREE.MeshBasicMaterial({
      map: createDisplayPanelTexture(
        'WIFI 6 · RF CHANNEL PLAN',
        [
          { text: '2.4 GHz : CH 1 / 6 / 11', color: '#38bdf8' },
          { text: '5.0 GHz : CH 36 / 149', color: '#34d399' },
          { text: 'POE+    : 802.3at AKTIF', color: '#fbbf24' },
        ],
        '#09101c',
        maxAnisotropy
      ),
    })
  );
  r09RfScreen.position.set(-2.85, 1.7, -0.65);
  r09RfScreen.rotation.y = Math.PI / 2;

  const r09WallApBox = new THREE.Group();
  r09WallApBox.position.set(2.84, 1.78, 1.15);
  r09WallApBox.rotation.y = -Math.PI / 2;
  const wallApEnclosure = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.14), lightDeskMat);
  wallApEnclosure.castShadow = true;
  const wallApLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.025, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  wallApLed.position.set(0, -0.1, 0.075);
  for (const ax of [-0.18, 0.18]) {
    const wAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 8), darkHardwareMat);
    wAnt.position.set(ax, 0.3, 0);
    r09WallApBox.add(wAnt);
  }
  r09WallApBox.add(wallApEnclosure, wallApLed);

  const plantR09 = buildPlantPot(0.95);
  plantR09.position.set(2.1, 0, 1.8);
  r09.add(
    apStandGroup,
    poeBench,
    poeMon,
    testRouter,
    poeSwitchDesk,
    rfAnalyzerDesk,
    r09PoeCord,
    bagusPhone,
    bagusTumbler,
    bagusNotebook,
    bagusMouse,
    bagusBackpack,
    poeChair,
    w12.group,
    r09EquipRack,
    r09MeshTripod,
    r09RfBoard,
    r09RfScreen,
    r09WallApBox,
    plantR09
  );
  group.add(r09);

  // ==================== ROOM 10: PANTRY & LOUNGE (x=+12, z=+4.4) ====================
  const r10 = new THREE.Group();
  r10.position.set(12, 0, 4.4);

  const loungeRug = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 })
  );
  loungeRug.rotation.x = -Math.PI / 2;
  loungeRug.position.set(0, 0.008, -0.2);
  loungeRug.receiveShadow = true;
  r10.add(loungeRug);

  const kitchenBar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.75), lightDeskMat);
  kitchenBar.position.set(0.8, 0.45, 2.1);
  kitchenBar.castShadow = true;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.05, 0.8), woodDeskMat);
  barTop.position.set(0.8, 0.925, 2.1);
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.35), darkHardwareMat);
  espresso.position.set(0.3, 1.15, 2.1);
  const espressoLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.04, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  espressoLed.position.set(0.3, 1.24, 1.92);
  const barMug1 = buildCoffeeMug(0xf8fafc);
  barMug1.position.set(1.1, 0.95, 2.05);
  const barMug2 = buildCoffeeMug(0xf59e0b);
  barMug2.position.set(1.26, 0.95, 2.12);

  // Water Dispenser with Blue 19L Bottle
  const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.98, 0.36), lightDeskMat);
  dispenser.position.set(-1.1, 0.49, 2.1);
  dispenser.castShadow = true;
  const gallon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 })
  );
  gallon.position.set(-1.1, 1.19, 2.1);

  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.75), slateFrameMat);
  fridge.position.set(-1.9, 0.925, 2.1);
  fridge.castShadow = true;
  const cafeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 20), woodDeskMat);
  cafeTable.position.set(0, 0.74, -0.2);
  const cafeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.72, 12), darkHardwareMat);
  cafeStem.position.set(0, 0.36, -0.2);

  const cafeVase = buildFlowerVase(0xfbbf24);
  cafeVase.position.set(0, 0.765, -0.2);
  const cafeMug = buildCoffeeMug(0x38bdf8);
  cafeMug.position.set(0.28, 0.765, -0.1);
  const rezaPhone = buildSmartphoneProp({ caseColor: 0x1e293b, screenColor: 0xfbbf24 });
  rezaPhone.position.set(0.34, 0.765, -0.34);
  rezaPhone.rotation.y = 1.26;
  const rezaTumbler = buildTumblerProp({ bodyColor: 0x475569, lidColor: 0x0f172a, withStraw: false });
  rezaTumbler.position.set(-0.34, 0.765, -0.24);
  const rezaLunch = buildBentoLunchBox(0x0ea5e9, 0xf8fafc);
  rezaLunch.position.set(-0.18, 0.765, 0.08);
  rezaLunch.rotation.y = 0.25;
  const barTumbler = buildTumblerProp({ bodyColor: 0x059669, lidColor: 0xf8fafc, withStraw: true });
  barTumbler.position.set(1.62, 0.95, 2.08);
  const barLunch = buildBentoLunchBox(0xf59e0b, 0xfef3c7);
  barLunch.position.set(1.88, 0.95, 2.12);
  const rezaBag = buildWorkBagProp({ kind: 'backpack', colorHex: 0x475569, accentHex: 0x1e293b });
  rezaBag.position.set(0.95, 0, 0.34);
  rezaBag.rotation.y = -2.2;

  const cafeChair = buildOfficeChair(0x475569);
  cafeChair.position.set(0.78, 0, -0.2);
  cafeChair.rotation.y = -Math.PI / 2;
  const cafeChairWest = buildOfficeChair(0x475569);
  cafeChairWest.position.set(-0.78, 0, -0.2);
  cafeChairWest.rotation.y = Math.PI / 2;
  tagSeat(cafeChairWest, 'seat_pantry_west');
  seatInteractables.push(cafeChairWest);

  const cafeChairNorth = buildOfficeChair(0x475569);
  cafeChairNorth.position.set(0, 0, -0.98);
  cafeChairNorth.rotation.y = 0;
  tagSeat(cafeChairNorth, 'seat_pantry_north');
  seatInteractables.push(cafeChairNorth);

  const cafeChairSouth = buildOfficeChair(0x475569);
  cafeChairSouth.position.set(0, 0, 0.58);
  cafeChairSouth.rotation.y = Math.PI;
  tagSeat(cafeChairSouth, 'seat_pantry_south');
  seatInteractables.push(cafeChairSouth);

  const pantryBarStool1 = buildBarStool(0x1e293b, 0x475569);
  pantryBarStool1.position.set(0.3, 0, 1.42);
  pantryBarStool1.rotation.y = 0;
  tagSeat(pantryBarStool1, 'seat_pantry_bar1');
  seatInteractables.push(pantryBarStool1);

  const pantryBarStool2 = buildBarStool(0x1e293b, 0x475569);
  pantryBarStool2.position.set(1.18, 0, 1.42);
  pantryBarStool2.rotation.y = 0;
  tagSeat(pantryBarStool2, 'seat_pantry_bar2');
  seatInteractables.push(pantryBarStool2);

  const barGlass1 = buildDrinkingGlass(0xfbbf24);
  barGlass1.position.set(0.84, 0.95, 2.02);
  const barPlate1 = buildVariedFoodPlatter('mini');
  barPlate1.position.set(0.6, 0.95, 2.04);
  const cafeFoodPlatter = buildVariedFoodPlatter('cafe');
  cafeFoodPlatter.position.set(0.06, 0.765, -0.46);
  const cafeFruitBowl = buildFruitBowl();
  cafeFruitBowl.position.set(-0.28, 0.765, -0.48);

  const w13 = buildOfficeWorkerNPC({
    shirtHex: 0x3b82f6,
    hairHex: 0x171717,
    seated: true,
    activity: 'relax_seated',
  });
  w13.group.position.set(0.78, 0, -0.2);
  w13.group.rotation.y = -Math.PI / 2;
  registerChatNpc(w13, 'npc_r10_reza');
  workers.push(w13);

  const frameR10 = buildWallFrame('BREAK & RECHARGE', '#10b981', 'botanical', maxAnisotropy);
  frameR10.position.set(2.85, 1.68, -1.0);
  frameR10.rotation.y = -Math.PI / 2;
  const plantR10 = buildPlantPot(1.1);
  plantR10.position.set(2.3, 0, -0.5);
  r10.add(
    kitchenBar,
    barTop,
    espresso,
    espressoLed,
    barMug1,
    barMug2,
    barGlass1,
    barPlate1,
    barTumbler,
    barLunch,
    dispenser,
    gallon,
    fridge,
    cafeTable,
    cafeStem,
    cafeVase,
    cafeMug,
    cafeFoodPlatter,
    cafeFruitBowl,
    rezaPhone,
    rezaTumbler,
    rezaLunch,
    rezaBag,
    cafeChair,
    cafeChairWest,
    cafeChairNorth,
    cafeChairSouth,
    pantryBarStool1,
    pantryBarStool2,
    w13.group,
    frameR10,
    plantR10
  );

  const pantryHitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  const addPantryHitbox = (
    hx: number,
    hy: number,
    hz: number,
    hw: number,
    hh: number,
    hd: number,
    action: 'eat' | 'drink',
    label: string,
    spotId: SupplySpotId
  ) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), pantryHitboxMat);
    box.position.set(hx, hy, hz);
    box.userData.homeAction = action;
    box.userData.homeLabel = label;
    box.userData.supplySpotId = spotId;
    r10.add(box);
    supplyInteractables.push(box);
  };
  addPantryHitbox(
    -0.15,
    0.88,
    2.1,
    2.7,
    1.65,
    0.9,
    'drink',
    'Dispenser & Mesin Kopi Pantry (R.10)',
    'pantry_drink'
  );
  addPantryHitbox(
    0,
    0.72,
    -0.2,
    1.28,
    0.95,
    1.28,
    'eat',
    'Meja Snack & Buah Pantry (R.10)',
    'pantry_eat'
  );

  group.add(r10);

  // ==================== ROOM 11: DAPUR KARYAWAN (x=+18, z=-4.4) ====================
  const r11 = new THREE.Group();
  r11.position.set(18, 0, -4.4);

  const kitCounter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.88, 0.78), lightDeskMat);
  kitCounter.position.set(-0.2, 0.44, -2.45);
  kitCounter.castShadow = true;
  kitCounter.receiveShadow = true;
  const kitPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.08, 0.72), darkHardwareMat);
  kitPlinth.position.set(-0.2, 0.04, -2.45);
  const kitTop = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.06, 0.84), woodDeskMat);
  kitTop.position.set(-0.2, 0.91, -2.45);
  kitTop.receiveShadow = true;

  // Lower Kitchen Set Cabinetry Doors, Drawers & Stainless Handles
  const cabDoorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.05 });
  const cabTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.82 });
  const cabWoodDoorMat = new THREE.MeshStandardMaterial({ color: 0xd6b892, roughness: 0.55 });
  for (let i = 0; i < 5; i++) {
    const cx = -1.56 + i * 0.68;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.024), cabDoorMat);
    door.position.set(cx, 0.36, -2.055);
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.024), cabDoorMat);
    drawer.position.set(cx, 0.74, -2.055);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.02), cabTrimMat);
    doorHandle.position.set(cx, 0.56, -2.035);
    const drawerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.02), cabTrimMat);
    drawerHandle.position.set(cx, 0.74, -2.035);
    r11.add(door, drawer, doorHandle, drawerHandle);
  }

  // Kitchen Backsplash Tile Wall
  const backsplashTex = createKitchenTileTexture(maxAnisotropy);
  const kitBacksplash = new THREE.Mesh(
    new THREE.BoxGeometry(3.56, 0.92, 0.025),
    new THREE.MeshStandardMaterial({ map: backsplashTex, roughness: 0.24, metalness: 0.06 })
  );
  kitBacksplash.position.set(-0.2, 1.4, -2.86);
  kitBacksplash.receiveShadow = true;

  // Upper Hanging Kitchen Set Cabinets (Kabinet Gantung) + LED Under-Light
  const upperCabSpecs: Array<{ x: number; w: number; doors: number }> = [
    { x: -1.36, w: 1.16, doors: 2 },
    { x: -0.14, w: 1.24, doors: 2 },
  ];
  upperCabSpecs.forEach((uc) => {
    const cabBox = new THREE.Mesh(new THREE.BoxGeometry(uc.w, 0.6, 0.36), cabDoorMat);
    cabBox.position.set(uc.x, 2.08, -2.68);
    cabBox.castShadow = true;
    r11.add(cabBox);
    const dw = (uc.w - 0.06) / uc.doors;
    for (let d = 0; d < uc.doors; d++) {
      const dx = uc.x - uc.w / 2 + 0.03 + dw * (d + 0.5);
      const uDoor = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.02, 0.54, 0.022), cabWoodDoorMat);
      uDoor.position.set(dx, 2.08, -2.495);
      const uHandle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.018), cabTrimMat);
      uHandle.position.set(dx + (d === 0 ? dw * 0.34 : -dw * 0.34), 1.96, -2.478);
      r11.add(uDoor, uHandle);
    }
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(uc.w - 0.12, 0.012, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    ledStrip.position.set(uc.x, 1.775, -2.62);
    r11.add(ledStrip);
  });

  // Cooker Range Hood above 2-Burner Stove (right zone)
  const rangeHoodCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.48), cabTrimMat);
  rangeHoodCanopy.position.set(1.02, 1.88, -2.58);
  rangeHoodCanopy.castShadow = true;
  const rangeHoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.88, 0.24), cabTrimMat);
  rangeHoodFlue.position.set(1.02, 2.86, -2.68);
  const rangeHoodLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.012, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  rangeHoodLight.position.set(1.02, 1.815, -2.52);

  // 2-Burner Induction Cooktop & Skillet
  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.022, 0.46), darkHardwareMat);
  cooktop.position.set(1.02, 0.951, -2.42);
  for (const bx of [0.84, 1.2]) {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.006, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(bx, 0.964, -2.42);
    r11.add(burner);
  }
  const skillet = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.042, 18), darkHardwareMat);
  skillet.position.set(1.2, 0.985, -2.42);
  const skilletHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.15), slateFrameMat);
  skilletHandle.position.set(1.2, 0.995, -2.23);

  // Detailed Wastafel (Recessed Sink Basin, Drainboard, Gooseneck Faucet, Soap & Sponge)
  const wastafel = buildGooseneckSink();
  wastafel.position.set(-0.98, 0.94, -2.43);

  // Dish Drying Rack with Upright Plates & Clean Glasses (left of wastafel)
  const dishRack = buildDishDryingRack();
  dishRack.position.set(-1.66, 0.94, -2.44);

  // Plate Stack & Drinking Glasses on Countertop
  const counterPlateStack = buildPlateStack(4, 0.125);
  counterPlateStack.position.set(-0.44, 0.94, -2.26);
  const counterGlass1 = buildDrinkingGlass(0xbae6fd);
  counterGlass1.position.set(-0.24, 0.94, -2.22);
  const counterGlass2 = buildDrinkingGlass();
  counterGlass2.position.set(-0.24, 0.94, -2.35);

  const microwave = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.36), darkHardwareMat);
  microwave.position.set(0.06, 1.1, -2.56);
  const mwGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  mwGlass.position.set(0.0, 1.1, -2.375);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.23, 14), slateFrameMat);
  kettle.position.set(0.5, 1.055, -2.52);
  const kitMug = buildCoffeeMug(0xf59e0b);
  kitMug.position.set(0.48, 0.94, -2.24);

  const kitFridge = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.92, 0.78), slateFrameMat);
  kitFridge.position.set(2.25, 0.96, -2.42);
  kitFridge.castShadow = true;
  const fridgeDoorLine = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.02, 0.02), lightDeskMat);
  fridgeDoorLine.position.set(2.25, 1.28, -2.02);
  const fridgeUpperHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.03), cabTrimMat);
  fridgeUpperHandle.position.set(1.94, 1.56, -2.01);
  const fridgeLowerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.34, 0.03), cabTrimMat);
  fridgeLowerHandle.position.set(1.94, 0.96, -2.01);

  const islandTable = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.76, 0.88), woodDeskMat);
  islandTable.position.set(-0.2, 0.38, 0.25);
  islandTable.castShadow = true;
  islandTable.receiveShadow = true;
  const islandMug = buildCoffeeMug(0x38bdf8);
  islandMug.position.set(-0.88, 0.76, 0.02);

  // Helper Dapur: Mie Instan, Pop Mie Cup, dan Cemilan Kemasan
  const buildInstantNoodlePack = (variant: 'goreng' | 'soto' | 'ayam_bawang') => {
    const p = new THREE.Group();
    const baseCol = variant === 'goreng' ? 0xf8fafc : variant === 'soto' ? 0x16a34a : 0xea580c;
    const bandCol = variant === 'goreng' ? 0xdc2626 : variant === 'soto' ? 0xfacc15 : 0xfef3c7;
    const accentCol = variant === 'goreng' ? 0x16a34a : variant === 'soto' ? 0xf8fafc : 0xb91c1c;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.135, 0.036, 0.105),
      new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.45 })
    );
    body.position.y = 0.018;
    body.castShadow = true;
    const labelBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.038, 0.108),
      new THREE.MeshStandardMaterial({ color: bandCol, roughness: 0.4 })
    );
    labelBand.position.y = 0.018;
    const accentStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.039, 0.022),
      new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.4 })
    );
    accentStripe.position.set(0, 0.018, 0.028);
    for (const sx of [-0.072, 0.072]) {
      const crimp = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.01, 0.106),
        new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.5 })
      );
      crimp.position.set(sx, 0.018, 0);
      p.add(crimp);
    }
    p.add(body, labelBand, accentStripe);
    return p;
  };

  const buildPopMieCup = (variant: 'ayam' | 'baso' | 'pedas') => {
    const c = new THREE.Group();
    const cupHex = variant === 'ayam' ? 0xdc2626 : variant === 'baso' ? 0xea580c : 0x991b1b;
    const bandHex = variant === 'ayam' ? 0xfacc15 : variant === 'baso' ? 0xfef08a : 0xf97316;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.041, 0.115, 14),
      new THREE.MeshStandardMaterial({ color: cupHex, roughness: 0.46 })
    );
    cup.position.y = 0.058;
    cup.castShadow = true;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0525, 0.0465, 0.044, 14),
      new THREE.MeshStandardMaterial({ color: bandHex, roughness: 0.42 })
    );
    band.position.y = 0.064;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.006, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.115;
    const foilLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054, 0.054, 0.005, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.32 })
    );
    foilLid.position.y = 0.116;
    c.add(cup, band, rim, foilLid);
    return c;
  };

  const buildSnackBag = (bagHex: number, stripeHex: number) => {
    const s = new THREE.Group();
    const bagMat = new THREE.MeshStandardMaterial({ color: bagHex, roughness: 0.38 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.36 });
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.155, 0.048), bagMat);
    pouch.position.y = 0.082;
    pouch.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.117, 0.046, 0.05), stripeMat);
    band.position.y = 0.09;
    for (const sy of [0.006, 0.16]) {
      const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.012, 0.014), bagMat);
      crimp.position.y = sy;
      s.add(crimp);
    }
    s.add(pouch, band);
    return s;
  };

  // 1. Rak Dinding Terbuka di bawah Kabinet Gantung (stok Mie Instan, Pop Mie & Cemilan)
  const kitchenWallShelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.045, 0.3), woodDeskMat);
  kitchenWallShelf.position.set(-0.55, 1.44, -2.72);
  kitchenWallShelf.castShadow = true;
  r11.add(kitchenWallShelf);
  for (const bx of [-1.42, 0.32]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.24), slateFrameMat);
    bracket.position.set(bx, 1.35, -2.75);
    r11.add(bracket);
  }

  // Keranjang & 6 bungkus Mie Instan di Rak Dinding
  const noodleBasket = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.24), trayWoodMat);
  noodleBasket.position.set(-1.18, 1.485, -2.71);
  r11.add(noodleBasket);
  const shelfNoodleSpecs: Array<{ x: number; y: number; z: number; v: 'goreng' | 'soto' | 'ayam_bawang'; rotY: number }> = [
    { x: -1.35, y: 1.515, z: -2.71, v: 'goreng', rotY: 0.06 },
    { x: -1.35, y: 1.553, z: -2.71, v: 'goreng', rotY: -0.05 },
    { x: -1.18, y: 1.515, z: -2.71, v: 'soto', rotY: -0.04 },
    { x: -1.18, y: 1.553, z: -2.71, v: 'soto', rotY: 0.07 },
    { x: -1.01, y: 1.515, z: -2.71, v: 'ayam_bawang', rotY: 0.05 },
    { x: -1.01, y: 1.553, z: -2.71, v: 'goreng', rotY: -0.08 },
  ];
  shelfNoodleSpecs.forEach((n) => {
    const pack = buildInstantNoodlePack(n.v);
    pack.position.set(n.x, n.y, n.z);
    pack.rotation.y = n.rotY;
    r11.add(pack);
  });

  // 4 Cup Pop Mie berjajar di tengah Rak Dinding
  const shelfPopMieVariants: Array<'ayam' | 'baso' | 'pedas' | 'ayam'> = ['ayam', 'baso', 'pedas', 'ayam'];
  shelfPopMieVariants.forEach((v, idx) => {
    const cup = buildPopMieCup(v);
    cup.position.set(-0.62 + idx * 0.145, 1.462, -2.71);
    r11.add(cup);
  });

  // 3 Bungkus Cemilan warna-warni di kanan Rak Dinding
  const shelfSnacks: Array<{ bag: number; stripe: number }> = [
    { bag: 0x0284c7, stripe: 0xfacc15 },
    { bag: 0xf97316, stripe: 0xfef3c7 },
    { bag: 0x16a34a, stripe: 0xfde047 },
  ];
  shelfSnacks.forEach((sn, idx) => {
    const bag = buildSnackBag(sn.bag, sn.stripe);
    bag.position.set(0.06 + idx * 0.15, 1.462, -2.71);
    bag.rotation.x = -0.14;
    bag.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.08;
    r11.add(bag);
  });

  // 2. Pop Mie siap seduh di samping kompor & ketel (kanan Meja Counter, kitTop y=0.94)
  const counterPopMies: Array<{ x: number; z: number; v: 'ayam' | 'baso' | 'pedas' }> = [
    { x: 0.44, z: -2.38, v: 'ayam' },
    { x: 0.59, z: -2.36, v: 'baso' },
    { x: 1.46, z: -2.32, v: 'pedas' },
  ];
  counterPopMies.forEach((pm) => {
    const cup = buildPopMieCup(pm.v);
    cup.position.set(pm.x, 0.94, pm.z);
    r11.add(cup);
  });

  // 3. Nampan Meja Island Dapur (digeser sedikit ke Utara agar sisi Selatan rapi untuk piring & gelas makan)
  const islandTray = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.018, 0.48), trayWoodMat);
  islandTray.position.set(0.22, 0.769, 0.08);
  const islandJar1 = buildSnackJar('cookies');
  islandJar1.position.set(-0.04, 0.778, 0.0);
  const islandJar2 = buildSnackJar('choco');
  islandJar2.position.set(0.22, 0.778, 0.0);
  const islandPop1 = buildPopMieCup('ayam');
  islandPop1.position.set(0.45, 0.778, -0.02);
  const islandPop2 = buildPopMieCup('baso');
  islandPop2.position.set(0.55, 0.778, 0.12);
  const islandNoodle1 = buildInstantNoodlePack('goreng');
  islandNoodle1.position.set(-0.04, 0.778, 0.2);
  islandNoodle1.rotation.y = 0.1;
  const islandNoodle2 = buildInstantNoodlePack('soto');
  islandNoodle2.position.set(-0.04, 0.815, 0.2);
  islandNoodle2.rotation.y = -0.08;
  const islandSnackBag1 = buildSnackBag(0xf97316, 0xfef3c7);
  islandSnackBag1.position.set(0.22, 0.778, 0.21);
  islandSnackBag1.rotation.x = -0.55;
  const islandSnackBag2 = buildSnackBag(0x0284c7, 0xfacc15);
  islandSnackBag2.position.set(0.4, 0.778, 0.21);
  islandSnackBag2.rotation.x = -0.52;

  // 4. Piring Makan Berisi Aneka Bentuk Makanan, Sendok/Garpu & Gelas Minum di Meja Island Dapur
  const islandPlate1 = buildKitchenPlate(0.13, 0xbae6fd, 0xffffff);
  islandPlate1.position.set(-0.56, 0.76, 0.48);
  const ip1Croissant = buildCroissant();
  ip1Croissant.position.set(-0.04, 0.014, -0.02);
  const ip1Cake = buildCakeSlice();
  ip1Cake.position.set(0.035, 0.014, 0.028);
  islandPlate1.add(ip1Croissant, ip1Cake);
  const islandGlass1 = buildDrinkingGlass(0x38bdf8);
  islandGlass1.position.set(-0.36, 0.76, 0.46);

  const islandPlate2 = buildKitchenPlate(0.13, 0xfde68a, 0xffffff);
  islandPlate2.position.set(0.24, 0.76, 0.48);
  const ip2Sandwich = buildSandwich();
  ip2Sandwich.position.set(-0.036, 0.014, -0.015);
  const ip2Donut = buildDonut(0x78350f);
  ip2Donut.position.set(0.042, 0.014, 0.022);
  islandPlate2.add(ip2Sandwich, ip2Donut);
  const islandGlass2 = buildDrinkingGlass(0xf59e0b);
  islandGlass2.position.set(0.44, 0.76, 0.46);
  const islandCutleryMat = cabTrimMat;
  for (const cx of [-0.71, -0.41, 0.09, 0.39]) {
    const utensil = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.16), islandCutleryMat);
    utensil.position.set(cx, 0.764, 0.48);
    r11.add(utensil);
  }

  r11.add(
    islandTray,
    islandJar1,
    islandJar2,
    islandPop1,
    islandPop2,
    islandNoodle1,
    islandNoodle2,
    islandSnackBag1,
    islandSnackBag2,
    islandPlate1,
    islandGlass1,
    islandPlate2,
    islandGlass2
  );

  // 5. Kitchen Seats (Kursi Bar Dapur Berbantalan & Sandaran Nyaman)
  const stool1 = buildBarStool(0x1e293b, 0x475569);
  stool1.position.set(-0.55, 0, 1.05);
  stool1.rotation.y = Math.PI;
  tagSeat(stool1, 'seat_kitchen_1');
  seatInteractables.push(stool1);
  const stool2 = buildBarStool(0x1e293b, 0x475569);
  stool2.position.set(0.25, 0, 1.05);
  stool2.rotation.y = Math.PI;
  tagSeat(stool2, 'seat_kitchen_2');
  seatInteractables.push(stool2);
  const stool3 = buildBarStool(0x1e293b, 0x0f766e);
  stool3.position.set(0.96, 0, 0.25);
  stool3.rotation.y = -Math.PI / 2;
  tagSeat(stool3, 'seat_kitchen_3');
  seatInteractables.push(stool3);

  const frameR11 = buildWallFrame('DAPUR KARYAWAN', '#f59e0b', 'botanical', maxAnisotropy);
  frameR11.position.set(-2.31, 1.65, -0.8);
  frameR11.rotation.y = Math.PI / 2;
  const frameR11E1 = buildWallFrame('MONSTERA LEAF', '#059669', 'monstera', maxAnisotropy, 0.84, 0.64);
  frameR11E1.position.set(2.88, 1.65, -0.2);
  frameR11E1.rotation.y = -Math.PI / 2;
  const frameR11E2 = buildWallFrame('WARM MINIMAL', '#d97706', 'abstract_arch', maxAnisotropy, 0.84, 0.64);
  frameR11E2.position.set(2.88, 1.65, 0.88);
  frameR11E2.rotation.y = -Math.PI / 2;
  const frameR11N = buildWallFrame('MORNING VIEW', '#0284c7', 'landscape', maxAnisotropy, 0.8, 0.62);
  frameR11N.position.set(-1.92, 1.68, -2.95);

  // Employee activity: making coffee / drink at the kitchen counter
  const wKitchen = buildOfficeWorkerNPC({
    shirtHex: 0xd97706,
    hairHex: 0x1c1917,
    female: true,
    seated: false,
    activity: 'pantry_coffee',
  });
  wKitchen.group.position.set(0.65, 0, -1.62);
  wKitchen.group.rotation.y = Math.PI;
  registerChatNpc(wKitchen, 'npc_r11_tina');
  workers.push(wKitchen);

  const tinaPhone = buildSmartphoneProp({ caseColor: 0xfef3c7, screenColor: 0xf59e0b });
  tinaPhone.position.set(-0.62, 0.76, -0.02);
  tinaPhone.rotation.y = 0.25;
  const tinaTumbler = buildTumblerProp({ bodyColor: 0xf97316, lidColor: 0xf8fafc, withStraw: true });
  tinaTumbler.position.set(-0.4, 0.76, -0.02);
  const tinaBento = buildBentoLunchBox(0x10b981, 0xf8fafc);
  tinaBento.position.set(-0.84, 0.76, 0.28);
  tinaBento.rotation.y = -0.15;
  const tinaTote = buildWorkBagProp({ kind: 'tote', colorHex: 0xd97706, accentHex: 0x78350f });
  tinaTote.position.set(-1.26, 0, 0.25);
  tinaTote.rotation.y = Math.PI / 2;

  r11.add(
    kitCounter,
    kitPlinth,
    kitTop,
    kitBacksplash,
    rangeHoodCanopy,
    rangeHoodFlue,
    rangeHoodLight,
    cooktop,
    skillet,
    skilletHandle,
    wastafel,
    dishRack,
    counterPlateStack,
    counterGlass1,
    counterGlass2,
    microwave,
    mwGlass,
    kettle,
    kitMug,
    kitFridge,
    fridgeDoorLine,
    fridgeUpperHandle,
    fridgeLowerHandle,
    islandTable,
    islandMug,
    tinaPhone,
    tinaTumbler,
    tinaBento,
    tinaTote,
    stool1,
    stool2,
    stool3,
    frameR11,
    frameR11E1,
    frameR11E2,
    frameR11N,
    wKitchen.group
  );

  const kitchenHitboxMat = new THREE.MeshBasicMaterial({ visible: false });
  const addKitchenHitbox = (
    hx: number,
    hy: number,
    hz: number,
    hw: number,
    hh: number,
    hd: number,
    action: 'eat' | 'drink',
    label: string,
    spotId: SupplySpotId
  ) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), kitchenHitboxMat);
    box.position.set(hx, hy, hz);
    box.userData.homeAction = action;
    box.userData.homeLabel = label;
    box.userData.supplySpotId = spotId;
    r11.add(box);
    supplyInteractables.push(box);
  };
  addKitchenHitbox(
    -0.08,
    0.78,
    0.24,
    1.72,
    0.95,
    1.05,
    'eat',
    'Meja Makanan Dapur (R.11)',
    'kitchen_eat'
  );
  addKitchenHitbox(
    0.85,
    0.98,
    -2.35,
    2.25,
    1.75,
    0.82,
    'drink',
    'Kulkas & Ketel Dapur (R.11)',
    'kitchen_drink'
  );

  group.add(r11);

  // ==================== ROOM 12: TOILET (x=+18, z=+4.4) ====================
  const r12 = new THREE.Group();
  r12.position.set(18, 0, 4.4);

  const toiletMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const stallWallMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 });
  const stallDoorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45 });

  // Two clean restroom cubicles along the south wall
  for (const [idx, sx] of [-1.75, 0.05].entries()) {
    const divL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.75), stallWallMat);
    divL.position.set(sx - 0.85, 1.0, 1.95);
    const divR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.75), stallWallMat);
    divR.position.set(sx + 0.85, 1.0, 1.95);
    const stallDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.88, 0.06), stallDoorMat);
    stallDoor.position.set(sx, 0.96, 1.1);
    const doorSign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.14),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x38bdf8 : 0xf472b6 })
    );
    doorSign.position.set(sx, 1.48, 1.06);
    doorSign.rotation.y = Math.PI;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 14), toiletMat);
    bowl.position.set(sx, 0.21, 2.2);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.45, 0.2), toiletMat);
    tank.position.set(sx, 0.62, 2.55);
    r12.add(divL, divR, stallDoor, doorSign, bowl, tank);
  }

  // Double sink vanity + wall mirror along east partition
  const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.82, 2.2), lightDeskMat);
  vanity.position.set(2.45, 0.41, 0.1);
  vanity.castShadow = true;
  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.9, 1.95),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.78, roughness: 0.12 })
  );
  mirror.position.set(2.85, 1.42, 0.1);
  for (const sz of [-0.45, 0.65]) {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.12, 16), toiletMat);
    basin.position.set(2.42, 0.86, sz);
    const tap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), slateFrameMat);
    tap.position.set(2.68, 0.95, sz);
    r12.add(basin, tap);
  }
  const plantR12 = buildPlantPot(0.95);
  plantR12.position.set(-2.2, 0, -0.8);

  // Employee activity: washing hands calmly at sink
  const wToilet = buildOfficeWorkerNPC({
    shirtHex: 0x0f766e,
    hairHex: 0x18181b,
    female: false,
    seated: false,
    activity: 'wash_hands',
  });
  wToilet.group.position.set(1.72, 0, -0.45);
  wToilet.group.rotation.y = Math.PI / 2;
  registerChatNpc(wToilet, 'npc_r12_andi');
  workers.push(wToilet);

  r12.add(vanity, mirror, plantR12, wToilet.group);
  group.add(r12);

  // ==================== ROOM 13: MUSHOLA ESTETIK NUANSA RUANG BOS (x=+24, z=-4.4) ====================
  const r13 = new THREE.Group();
  r13.position.set(24, 0, -4.4);

  const musholaWallBlushMat = new THREE.MeshStandardMaterial({ color: 0xfdf2ef, roughness: 0.86 });
  const musholaBaseTaupeMat = new THREE.MeshStandardMaterial({ color: 0xd8c8c5, roughness: 0.62 });
  const mihrabWoodMat = new THREE.MeshStandardMaterial({ color: 0xc97e42, roughness: 0.48, metalness: 0.04 });
  const goldAccentMat = new THREE.MeshStandardMaterial({ color: 0xb6a36e, roughness: 0.28, metalness: 0.72 });
  const musholaRugMat = new THREE.MeshStandardMaterial({ color: 0xf7edea, roughness: 0.92 });
  const musholaWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.56 });

  // Soft blush-ivory inner wall accents + warm taupe baseboards matching Ruang Bos (3.78m height)
  const r13WestWall = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.78, 6.1), musholaWallBlushMat);
  r13WestWall.position.set(-2.915, 1.89, 0);
  const r13WestBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 6.1), musholaBaseTaupeMat);
  r13WestBase.position.set(-2.91, 0.05, 0);
  const r13EastWall = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.78, 6.1), musholaWallBlushMat);
  r13EastWall.position.set(2.915, 1.89, 0);
  const r13EastBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 6.1), musholaBaseTaupeMat);
  r13EastBase.position.set(2.91, 0.05, 0);
  r13.add(r13WestWall, r13WestBase, r13EastWall, r13EastBase);
  for (const side of [-1, 1]) {
    const r13NorthFlank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.78, 0.03), musholaWallBlushMat);
    r13NorthFlank.position.set(side * 2.38, 1.89, -2.97);
    const r13SouthInner = new THREE.Mesh(new THREE.BoxGeometry(1.84, 3.76, 0.03), musholaWallBlushMat);
    r13SouthInner.position.set(side * 2.08, 1.88, 3.01);
    const r13SouthBase = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.1, 0.04), musholaBaseTaupeMat);
    r13SouthBase.position.set(side * 2.08, 0.05, 3.0);
    r13.add(r13NorthFlank, r13SouthInner, r13SouthBase);
  }
  const r13NorthSillWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.78, 0.03), musholaWallBlushMat);
  r13NorthSillWall.position.set(0, 0.39, -2.97);
  const r13NorthAboveWin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.6, 0.03), musholaWallBlushMat);
  r13NorthAboveWin.position.set(0, 3.48, -2.97);
  const r13NorthBase = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.1, 0.04), musholaBaseTaupeMat);
  r13NorthBase.position.set(0, 0.05, -2.96);
  r13.add(r13NorthSillWall, r13NorthAboveWin, r13NorthBase);

  // Plush cream/blush-ivory mosque carpet with sage-teal & brass trim border matching Ruang Bos
  const musholaCarpet = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.014, 5.15), musholaRugMat);
  musholaCarpet.position.set(0, 0.009, -0.2);
  musholaCarpet.receiveShadow = true;
  const carpetGoldOuter = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.016, 4.95),
    new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.85 })
  );
  carpetGoldOuter.position.set(0, 0.009, -0.2);
  const carpetInner = new THREE.Mesh(
    new THREE.BoxGeometry(4.74, 0.018, 4.79),
    new THREE.MeshStandardMaterial({ color: 0xf4ebe7, roughness: 0.92 })
  );
  carpetInner.position.set(0, 0.01, -0.2);
  carpetInner.receiveShadow = true;
  r13.add(musholaCarpet, carpetGoldOuter, carpetInner);

  // Aesthetic Honey-Oak & Cream Mihrab with brushed-brass arch & warm lanterns
  const mihrabBack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.45, 0.14), mihrabWoodMat);
  mihrabBack.position.set(0, 1.22, -2.86);
  const mihrabPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 2.18),
    new THREE.MeshBasicMaterial({ map: createIslamicMihrabTexture(maxAnisotropy) })
  );
  mihrabPanel.position.set(0, 1.2, -2.78);
  const mihrabArchRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.042, 8, 24, Math.PI),
    goldAccentMat
  );
  mihrabArchRing.position.set(0, 1.48, -2.75);
  for (const lx of [-1.05, 1.05]) {
    const sconceMount = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.08), mihrabWoodMat);
    sconceMount.position.set(lx, 1.65, -2.76);
    const lanternGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.045, 0.18, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfff3d6,
        emissiveIntensity: 0.85,
      })
    );
    lanternGlow.position.set(lx, 1.65, -2.68);
    r13.add(sconceMount, lanternGlow);
  }
  r13.add(mihrabBack, mihrabPanel, mihrabArchRing);

  // Aesthetic ornate prayer mats (Sajadah) in Ruang Bos Sage-Teal, Dusty Rose & Cream
  for (const [idx, mx] of [-0.95, 0.95].entries()) {
    const sajadah = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.016, 1.48),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x6b9094 : 0xc27d87, roughness: 0.9 })
    );
    sajadah.position.set(mx, 0.022, -1.25);
    const sajadahBorder = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 1.36), goldAccentMat);
    sajadahBorder.position.set(mx, 0.023, -1.25);
    const sajadahInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.02, 1.26),
      new THREE.MeshStandardMaterial({ color: 0xfbeae5, roughness: 0.9 })
    );
    sajadahInner.position.set(mx, 0.024, -1.25);
    r13.add(sajadah, sajadahBorder, sajadahInner);
  }

  // Honey-Oak & White Rak Buku Al-Qur'an matching Ruang Bos bookcase
  const quranCabinet = new THREE.Group();
  quranCabinet.position.set(2.58, 0, -1.5);
  for (const sz of [-0.58, 0.58]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.48, 0.05), mihrabWoodMat);
    side.position.set(0, 0.74, sz);
    side.castShadow = true;
    quranCabinet.add(side);
  }
  const cabinetBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.48, 1.2), musholaWhiteMat);
  cabinetBack.position.set(0.18, 0.74, 0);
  quranCabinet.add(cabinetBack);

  const quranColors = [0x6b9094, 0xc27d87, 0xdf9780, 0xb5a846, 0x5c7c48, 0x8b6f6a];
  for (const [tierIdx, sy] of [0.16, 0.56, 0.96, 1.42].entries()) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 1.18), mihrabWoodMat);
    plank.position.set(0, sy, 0);
    quranCabinet.add(plank);
    if (tierIdx < 3) {
      for (let b = 0; b < 5; b++) {
        const qBook = buildQuranBook(quranColors[(tierIdx * 2 + b) % quranColors.length], false);
        qBook.rotation.z = Math.PI / 2;
        qBook.rotation.y = Math.PI / 2;
        qBook.position.set(-0.02, sy + 0.13, -0.38 + b * 0.07);
        quranCabinet.add(qBook);
      }
      const flatQ1 = buildQuranBook(quranColors[(tierIdx + 1) % quranColors.length], false);
      flatQ1.position.set(-0.02, sy + 0.04, 0.28);
      const flatQ2 = buildQuranBook(quranColors[(tierIdx + 3) % quranColors.length], false);
      flatQ2.position.set(-0.02, sy + 0.078, 0.28);
      flatQ2.rotation.y = 0.08;
      quranCabinet.add(flatQ1, flatQ2);
    }
  }
  r13.add(quranCabinet);

  // Honey-Oak Rehal (Al-Qur'an stand) with open Mushaf + stacked Qur'ans
  const rehalTable = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.42), mihrabWoodMat);
  rehalTable.position.set(-1.95, 0.13, -1.55);
  rehalTable.castShadow = true;
  const openQuran = buildQuranBook(0x6b9094, true);
  openQuran.position.set(-1.95, 0.26, -1.55);
  const stackQ1 = buildQuranBook(0xc27d87, false);
  stackQ1.position.set(-1.95, 0.036, -0.98);
  const stackQ2 = buildQuranBook(0xb5a846, false);
  stackQ2.position.set(-1.95, 0.074, -0.98);
  stackQ2.rotation.y = 0.14;
  r13.add(rehalTable, openQuran, stackQ1, stackQ2);

  // Figura Kaligrafi & Geometri Islami bernuansa Ruang Bos
  const figMusholaL = buildOrnateFigura(
    createCalligraphyPlaqueTexture('tauhid', maxAnisotropy),
    0.72,
    0.92,
    0xc97e42,
    0xfdf4f1
  );
  figMusholaL.position.set(-1.82, 1.68, -2.86);
  const figMusholaR = buildOrnateFigura(
    createCalligraphyPlaqueTexture('doa', maxAnisotropy),
    0.72,
    0.92,
    0xc97e42,
    0xfdf4f1
  );
  figMusholaR.position.set(1.82, 1.68, -2.86);

  const figMusholaWest = buildOrnateFigura(
    createCalligraphyPlaqueTexture('geom', maxAnisotropy),
    0.82,
    1.0,
    0xc97e42,
    0x6b9094
  );
  figMusholaWest.position.set(-2.86, 1.65, -1.15);
  figMusholaWest.rotation.y = Math.PI / 2;

  const figMusholaEast1 = buildOrnateFigura(
    createCalligraphyPlaqueTexture('tauhid', maxAnisotropy),
    0.66,
    0.82,
    0xc97e42,
    0xfdf4f1
  );
  figMusholaEast1.position.set(2.85, 1.96, -1.5);
  figMusholaEast1.rotation.y = -Math.PI / 2;

  const figMusholaEast2 = buildOrnateFigura(
    createCalligraphyPlaqueTexture('geom', maxAnisotropy),
    0.66,
    0.82,
    0xc97e42,
    0xfdf4f1
  );
  figMusholaEast2.position.set(2.85, 1.72, 0.25);
  figMusholaEast2.rotation.y = -Math.PI / 2;

  // Monstera in Terracotta-Peach Pot matching Ruang Bos
  const plantR13 = buildMonsteraPeachPot(1.12);
  plantR13.position.set(-2.4, 0, -2.45);
  r13.add(figMusholaL, figMusholaR, figMusholaWest, figMusholaEast1, figMusholaEast2, plantR13);

  // Rak Sandal & Sandal Jepit bernuansa hangat Ruang Bos
  const sandalRackMat = mihrabWoodMat;
  const sandalRack = new THREE.Group();
  sandalRack.position.set(-1.55, 0, 3.28);
  for (const rx of [-0.52, 0.52]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.34), sandalRackMat);
    leg.position.set(rx, 0.26, 0);
    leg.castShadow = true;
    sandalRack.add(leg);
  }
  for (const ry of [0.12, 0.34, 0.52]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.035, 0.34), musholaWhiteMat);
    shelf.position.y = ry;
    shelf.castShadow = true;
    sandalRack.add(shelf);
  }
  const rSandal1 = buildSandalJepit(0x6b9094, 0xf8fafc);
  rSandal1.position.set(-0.26, 0.36, 0);
  const rSandal2 = buildSandalJepit(0xc27d87, 0xfdf4f1);
  rSandal2.position.set(0.24, 0.36, 0);
  const rSandal3 = buildSandalJepit(0xb5a846, 0xf7edea);
  rSandal3.position.set(-0.24, 0.14, 0);
  const rSandal4 = buildSandalJepit(0xdf9780, 0xf8fafc);
  rSandal4.position.set(0.26, 0.14, 0);
  sandalRack.add(rSandal1, rSandal2, rSandal3, rSandal4);
  r13.add(sandalRack);

  // Welcome Mat + Pairs of Sandal Jepit right in front of the Mushola doorway
  const musholaMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.015, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x6b9094, roughness: 0.92 })
  );
  musholaMat.position.set(0, 0.008, 3.28);
  const doorSandal1 = buildSandalJepit(0x6b9094, 0xffffff);
  doorSandal1.position.set(-0.42, 0.016, 3.34);
  doorSandal1.rotation.y = Math.PI + 0.08;
  const doorSandal2 = buildSandalJepit(0xdf9780, 0xfdf4f1);
  doorSandal2.position.set(0.45, 0.016, 3.32);
  doorSandal2.rotation.y = Math.PI - 0.12;
  r13.add(musholaMat, doorSandal1, doorSandal2);

  // Employee activity: praying / reading calmly on the sajadah
  const wMushola = buildOfficeWorkerNPC({
    shirtHex: 0xf8fafc,
    hairHex: 0x171717,
    female: false,
    seated: true,
    activity: 'pray',
  });
  wMushola.group.position.set(0.95, -0.34, -0.95);
  wMushola.group.rotation.y = Math.PI;
  registerChatNpc(wMushola, 'npc_r13_hilman');
  workers.push(wMushola);
  r13.add(wMushola.group);
  group.add(r13);

  // ==================== ROOM 14: TEMPAT WUDHU KHUSUS (x=+24, z=+4.4) ====================
  const r14 = new THREE.Group();
  r14.position.set(24, 0, 4.4);

  const wudhuTileMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.25 });
  const wudhuWetZone = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xe8d7be, roughness: 0.28 })
  );
  wudhuWetZone.rotation.x = -Math.PI / 2;
  wudhuWetZone.position.set(1.7, 0.008, 0.5);
  r14.add(wudhuWetZone);

  const wudhuWall = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 4.1), wudhuTileMat);
  wudhuWall.position.set(2.6, 0.36, 0.45);
  const wudhuTrough = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 4.1), slateFrameMat);
  wudhuTrough.position.set(2.12, 0.07, 0.45);
  for (const wz of [-0.9, 0.0, 0.9, 1.8]) {
    const tapPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10), slateFrameMat);
    tapPipe.rotation.z = Math.PI / 2;
    tapPipe.position.set(2.28, 0.58, wz);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), slateFrameMat);
    nozzle.position.set(2.18, 0.54, wz);
    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.38), woodDeskMat);
    stool.position.set(1.56, 0.14, wz);
    stool.castShadow = true;
    r14.add(tapPipe, nozzle, stool);
  }
  const towelStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, 1.1), lightDeskMat);
  towelStand.position.set(-2.5, 0.475, 0.6);
  const wudhuMirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.85, 1.35),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.75, roughness: 0.12 })
  );
  wudhuMirror.position.set(-2.85, 1.48, 0.6);
  const frameR14 = buildWallFrame('TEMPAT WUDHU', '#0ea5e9', 'botanical', maxAnisotropy);
  frameR14.position.set(-2.88, 1.65, -1.2);
  frameR14.rotation.y = Math.PI / 2;
  const plantR14 = buildPlantPot(0.9);
  plantR14.position.set(-2.2, 0, 2.25);

  r14.add(wudhuWall, wudhuTrough, towelStand, wudhuMirror, frameR14, plantR14);
  group.add(r14);

  // ==================== ROOM 15: RUANG BOS EXECUTIVE SUITE (x=+30, z=-4.4) ====================
  const r15 = new THREE.Group();
  r15.position.set(30, 0, -4.4);

  const bossWallBlushMat = new THREE.MeshStandardMaterial({ color: 0xfdf2ef, roughness: 0.86 });
  const bossBaseTaupeMat = new THREE.MeshStandardMaterial({ color: 0xd8c8c5, roughness: 0.62 });
  const bossOakMat = new THREE.MeshStandardMaterial({ color: 0xc97e42, roughness: 0.48, metalness: 0.04 });
  const bossWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.56 });
  const bossWalnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.28, metalness: 0.05 });
  const bossWalnutInlayMat = new THREE.MeshStandardMaterial({ color: 0x3b1e0e, roughness: 0.56, metalness: 0.03 });
  const bossCreamLeatherMat = new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.44, metalness: 0.04 });
  const bossChromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb6a36e, roughness: 0.28, metalness: 0.76 });
  const bossTintGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  // Wide Seamless Blush-Ivory Inner Walls & Warm Taupe Baseboards (No Glass on North Wall)
  const r15EastWall = new THREE.Mesh(new THREE.BoxGeometry(0.025, 3.78, 6.1), bossWallBlushMat);
  r15EastWall.position.set(2.885, 1.89, 0);
  const r15EastBase = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.1, 6.1), bossBaseTaupeMat);
  r15EastBase.position.set(2.87, 0.05, 0);
  const r15WestWall = new THREE.Mesh(new THREE.BoxGeometry(0.025, 3.78, 6.1), bossWallBlushMat);
  r15WestWall.position.set(-2.925, 1.89, 0);
  const r15WestBase = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.1, 6.1), bossBaseTaupeMat);
  r15WestBase.position.set(-2.915, 0.05, 0);
  const r15NorthWall = new THREE.Mesh(new THREE.BoxGeometry(5.84, 3.78, 0.03), bossWallBlushMat);
  r15NorthWall.position.set(0, 1.89, -2.97);
  r15NorthWall.receiveShadow = true;
  const r15NorthBase = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.1, 0.04), bossBaseTaupeMat);
  r15NorthBase.position.set(0, 0.05, -2.955);
  r15.add(r15EastWall, r15EastBase, r15WestWall, r15WestBase, r15NorthWall, r15NorthBase);

  // Wide Glass-Free Executive North Backdrop Wall (Fluted Honey-Oak Wings + Illuminated Cream Center Panel + Awards & Aesthetic Shelves)
  const bossBackdrop = new THREE.Group();
  bossBackdrop.position.set(0, 0, -2.95);
  const bossBackdropCreamMat = new THREE.MeshStandardMaterial({ color: 0xfbf6f0, roughness: 0.72 });
  const bossBackdropSlatMat = new THREE.MeshStandardMaterial({ color: 0xc99362, roughness: 0.46, metalness: 0.04 });
  const bossBackdropWarmLedMat = new THREE.MeshBasicMaterial({ color: 0xfff3d1 });
  const bossCeramicMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.34, metalness: 0.05 });
  const bossTerracottaMat = new THREE.MeshStandardMaterial({ color: 0xc97e63, roughness: 0.68 });
  const bossSageLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f7a4d, roughness: 0.52, side: THREE.DoubleSide });
  const bossCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });

  // Wide center recessed ivory panel (x = -1.62 .. +1.30 => 2.92m wide, clean & bright)
  const centerBackdropPanel = new THREE.Mesh(new THREE.BoxGeometry(2.94, 3.56, 0.032), bossBackdropCreamMat);
  centerBackdropPanel.position.set(-0.16, 1.86, 0.015);
  centerBackdropPanel.receiveShadow = true;
  bossBackdrop.add(centerBackdropPanel);

  // Crisp brushed brass frame molding around wide center backdrop
  for (const fy of [0.16, 3.58]) {
    const hTrim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.032, 0.046), brassMat);
    hTrim.position.set(-0.16, fy, 0.026);
    bossBackdrop.add(hTrim);
  }
  for (const fx of [-1.62, 1.30]) {
    const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.032, 3.44, 0.046), brassMat);
    vTrim.position.set(fx, 1.87, 0.026);
    bossBackdrop.add(vTrim);
  }
  // Subtle warm top cove glow washing the wide backdrop
  const backdropTopGlow = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.024, 0.028), bossBackdropWarmLedMat);
  backdropTopGlow.position.set(-0.16, 3.545, 0.036);
  bossBackdrop.add(backdropTopGlow);

  // Left & right wide fluted wood slat wings spanning full North wall width (-2.80..+2.34)
  const buildFlutedWing = (startX: number, endX: number, slatCount: number) => {
    const wingW = endX - startX;
    const cx = (startX + endX) / 2;
    const wingBack = new THREE.Mesh(new THREE.BoxGeometry(wingW, 3.56, 0.02), bossBaseTaupeMat);
    wingBack.position.set(cx, 1.86, 0.01);
    bossBackdrop.add(wingBack);
    for (let i = 0; i < slatCount; i++) {
      const sx = startX + ((i + 0.5) / slatCount) * wingW;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.038, 3.54, 0.032), bossBackdropSlatMat);
      slat.position.set(sx, 1.86, 0.028);
      slat.castShadow = true;
      slat.receiveShadow = true;
      bossBackdrop.add(slat);
    }
  };
  buildFlutedWing(-2.80, -1.66, 13);
  buildFlutedWing(1.34, 2.34, 12);

  // Executive Crest & Company Title Plaque above boss (refined medium scale)
  const crestFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.48, 0.036), brassMat);
  crestFrame.position.set(-0.16, 2.74, 0.038);
  crestFrame.castShadow = true;
  const crestFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.42),
    new THREE.MeshBasicMaterial({ map: createBossBackdropCrestTexture(maxAnisotropy) })
  );
  crestFace.position.set(-0.16, 2.74, 0.059);
  bossBackdrop.add(crestFrame, crestFace);

  // Warm brass wall sconces flanking the center crest
  for (const sx of [-1.14, 0.82]) {
    const sconceBack = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 12), brassMat);
    sconceBack.rotation.x = Math.PI / 2;
    sconceBack.position.set(sx, 2.74, 0.035);
    const sconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.09), brassMat);
    sconceArm.position.set(sx, 2.74, 0.075);
    const sconceShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.062, 0.16, 14),
      new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffe4b5, emissiveIntensity: 0.45, roughness: 0.4 })
    );
    sconceShade.position.set(sx, 2.81, 0.11);
    bossBackdrop.add(sconceBack, sconceArm, sconceShade);
  }

  // Framed Corporate Awards mounted on Left & Right Fluted Wings
  const figNorthAwardL = buildOrnateFigura(
    createBossAwardPlaqueTexture('BEST IT INFRASTRUCTURE', 'NATIONAL ENTERPRISE 2025', '#c97e42', maxAnisotropy),
    0.66,
    0.50,
    0xb6a36e,
    0xfdf8f0
  );
  figNorthAwardL.position.set(-2.22, 2.08, 0.045);
  const figNorthAwardR = buildOrnateFigura(
    createBossAwardPlaqueTexture('TOP CYBER RELIABILITY', 'EXCELLENCE IN NETWORK OPS', '#6b9094', maxAnisotropy),
    0.66,
    0.50,
    0xb6a36e,
    0xfdf8f0
  );
  figNorthAwardR.position.set(1.84, 2.08, 0.045);
  bossBackdrop.add(figNorthAwardL, figNorthAwardR);

  // Reusable Trophy & Award Builders (Grounded on Shelves / Credenza)
  const buildGoldenCupTrophy = () => {
    const tg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.11), bossWalnutMat);
    base.position.y = 0.0225;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.024, 0.01), brassMat);
    plaque.position.set(0, 0.022, 0.056);
    const cup = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.042, 0),
          new THREE.Vector2(0.015, 0.05),
          new THREE.Vector2(0.014, 0.10),
          new THREE.Vector2(0.062, 0.19),
          new THREE.Vector2(0.068, 0.25),
          new THREE.Vector2(0.056, 0.25),
          new THREE.Vector2(0, 0.22),
        ],
        16
      ),
      brassMat
    );
    cup.position.y = 0.045;
    cup.castShadow = true;
    for (const hSide of [-1, 1]) {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 14, Math.PI), brassMat);
      handle.position.set(hSide * 0.054, 0.23, 0);
      handle.rotation.z = hSide * -Math.PI / 2;
      tg.add(handle);
    }
    tg.add(base, plaque, cup);
    return tg;
  };

  const buildCrystalStarAward = () => {
    const cg = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.09), bossWalnutInlayMat);
    ped.position.y = 0.02;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.022, 12), brassMat);
    collar.position.y = 0.05;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), bossCrystalMat);
    gem.scale.set(0.85, 1.45, 0.42);
    gem.position.y = 0.16;
    cg.add(ped, collar, gem);
    return cg;
  };

  const buildShieldAward = () => {
    const sg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.08), bossWalnutMat);
    base.position.y = 0.015;
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 0);
    shieldShape.lineTo(0.068, 0.06);
    shieldShape.lineTo(0.062, 0.17);
    shieldShape.lineTo(0, 0.19);
    shieldShape.lineTo(-0.062, 0.17);
    shieldShape.lineTo(-0.068, 0.06);
    shieldShape.closePath();
    const shield = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shieldShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }),
      brassMat
    );
    shield.position.set(0, 0.03, -0.009);
    shield.rotation.x = -0.1;
    sg.add(base, shield);
    return sg;
  };

  const buildRibbedVaseWithStems = (scale = 1) => {
    const vg = new THREE.Group();
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(0.042, 0),
          new THREE.Vector2(0.062, 0.08),
          new THREE.Vector2(0.052, 0.16),
          new THREE.Vector2(0.028, 0.21),
          new THREE.Vector2(0.034, 0.23),
          new THREE.Vector2(0.024, 0.23),
        ],
        16
      ),
      bossCeramicMat
    );
    vase.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0038, 8, 16), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.212;
    vg.add(vase, collar);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.3;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.18, 6), bossSageLeafMat);
      stem.position.set(Math.cos(ang) * 0.014, 0.28, Math.sin(ang) * 0.014);
      stem.rotation.z = Math.cos(ang) * -0.22;
      stem.rotation.x = Math.sin(ang) * 0.22;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), bossSageLeafMat);
      leaf.scale.set(1.3, 0.3, 0.72);
      leaf.position.set(Math.cos(ang) * 0.03, 0.29, Math.sin(ang) * 0.03);
      leaf.rotation.y = -ang;
      const orchid = createSculptedPeonyBloom(i % 2 === 0 ? 0xfdf2f8 : 0xfbcfe8, 0.62);
      orchid.position.set(Math.cos(ang) * 0.034, 0.36 + (i % 2) * 0.018, Math.sin(ang) * 0.034);
      vg.add(stem, leaf, orchid);
    }
    vg.scale.setScalar(scale);
    return vg;
  };

  // Floating Backlit Award & Aesthetic Display Shelves on Wide North Backdrop (Left & Right of Boss)
  for (const shelfSide of [-1, 1]) {
    const sx = shelfSide < 0 ? -1.16 : 0.86;
    for (const sy of [1.32, 1.94]) {
      const shelfWood = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.032, 0.22), bossWalnutMat);
      shelfWood.position.set(sx, sy, 0.13);
      shelfWood.castShadow = true;
      shelfWood.receiveShadow = true;
      const shelfBrassEdge = new THREE.Mesh(new THREE.BoxGeometry(0.765, 0.014, 0.014), brassMat);
      shelfBrassEdge.position.set(sx, sy, 0.24);
      const shelfLed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.012, 0.018), bossBackdropWarmLedMat);
      shelfLed.position.set(sx, sy - 0.02, 0.11);
      bossBackdrop.add(shelfWood, shelfBrassEdge, shelfLed);
    }
  }

  // Populate Upper Left Shelf (y = 1.956): Golden Cup Trophy + Mini Clock + Succulent
  const cupAwardL = buildGoldenCupTrophy();
  cupAwardL.position.set(-1.32, 1.956, 0.13);
  const laurelGlobe = new THREE.Group();
  laurelGlobe.position.set(-1.00, 1.956, 0.13);
  const lgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.032, 12), bossWalnutInlayMat);
  lgBase.position.y = 0.016;
  const lgRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 8, 18), brassMat);
  lgRing.position.y = 0.115;
  const lgCore = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), brassMat);
  lgCore.position.y = 0.115;
  laurelGlobe.add(lgBase, lgRing, lgCore);
  bossBackdrop.add(cupAwardL, laurelGlobe);

  // Populate Lower Left Shelf (y = 1.336): Shield Award + Ceramic Vase + Stacked Aesthetic Books
  const shieldAwardL = buildShieldAward();
  shieldAwardL.position.set(-1.34, 1.336, 0.13);
  const shelfVaseL = buildRibbedVaseWithStems(0.85);
  shelfVaseL.position.set(-1.02, 1.336, 0.13);
  bossBackdrop.add(shieldAwardL, shelfVaseL);

  // Populate Upper Right Shelf (y = 1.956): Crystal Star Award + Brass Abstract Knot
  const crystalAwardR = buildCrystalStarAward();
  crystalAwardR.position.set(0.72, 1.956, 0.13);
  const knotAwardR = new THREE.Group();
  knotAwardR.position.set(1.02, 1.956, 0.13);
  const knotPed = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.028, 0.09), bossWalnutMat);
  knotPed.position.y = 0.014;
  const knotMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.044, 0.012, 36, 8), brassMat);
  knotMesh.position.y = 0.095;
  knotAwardR.add(knotPed, knotMesh);
  bossBackdrop.add(crystalAwardR, knotAwardR);

  // Populate Lower Right Shelf (y = 1.336): Stacked Art Books + Ceramic Vase
  const bookStackR = new THREE.Group();
  bookStackR.position.set(0.74, 1.336, 0.13);
  for (const [bi, col] of [
    [0, 0x5c3018],
    [1, 0xd8c8c5],
    [2, 0xb6a36e],
  ] as const) {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.032, 0.15),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    bk.position.y = 0.016 + bi * 0.032;
    bk.rotation.y = (bi - 1) * 0.06;
    bookStackR.add(bk);
  }
  const shelfVaseR = buildRibbedVaseWithStems(0.78);
  shelfVaseR.position.set(1.06, 1.336, 0.13);
  bossBackdrop.add(bookStackR, shelfVaseR);

  r15.add(bossBackdrop);

  // Tall Aesthetic Ribbed Ceramic Floor Planter (NW Corner)
  const nwPlanter = new THREE.Group();
  nwPlanter.position.set(-2.36, 0, -2.42);
  const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 20), brassMat);
  standRing.rotation.x = Math.PI / 2;
  standRing.position.y = 0.18;
  for (let li = 0; li < 4; li++) {
    const ang = (li / 4) * Math.PI * 2 + Math.PI / 4;
    const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), brassMat);
    sLeg.position.set(Math.cos(ang) * 0.175, 0.17, Math.sin(ang) * 0.175);
    nwPlanter.add(sLeg);
  }
  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.38, 18), bossCeramicMat);
  potMesh.position.y = 0.31;
  potMesh.castShadow = true;
  const potSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.175, 0.02, 14),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.94 })
  );
  potSoil.position.y = 0.495;
  nwPlanter.add(standRing, potMesh, potSoil);
  for (let bi = 0; bi < 7; bi++) {
    const ang = (bi / 7) * Math.PI * 2;
    const stemH = 0.42 + (bi % 3) * 0.18;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, stemH, 6), bossSageLeafMat);
    stem.position.set(Math.cos(ang) * 0.06, 0.48 + stemH * 0.45, Math.sin(ang) * 0.06);
    stem.rotation.z = Math.cos(ang) * -0.24;
    stem.rotation.x = Math.sin(ang) * 0.24;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bossSageLeafMat);
    leaf.scale.set(1.42, 0.16, 0.85);
    leaf.position.set(Math.cos(ang) * 0.16, 0.52 + stemH * 0.85, Math.sin(ang) * 0.16);
    leaf.rotation.y = -ang;
    leaf.rotation.z = -0.35;
    leaf.castShadow = true;
    nwPlanter.add(stem, leaf);
  }
  // Arching ivory & blush orchid blooms rising gracefully above the NW ceramic planter
  for (let oi = 0; oi < 3; oi++) {
    const oa = (oi / 3) * Math.PI * 2 + 0.5;
    const oH = 0.72 + (oi % 2) * 0.12;
    const ox = Math.cos(oa) * 0.09;
    const oz = Math.sin(oa) * 0.09;
    const oStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, oH - 0.48, 6), bossSageLeafMat);
    oStem.position.set(ox * 0.5, (0.48 + oH) * 0.5, oz * 0.5);
    oStem.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(ox, oH - 0.48, oz).normalize()
    );
    const orchidHead = createSculptedPeonyBloom(oi === 1 ? 0xf9a8d4 : 0xfff8eb, 1.35);
    orchidHead.position.set(ox, oH, oz);
    orchidHead.rotation.z = -ox * 1.4;
    orchidHead.rotation.x = oz * 1.4;
    nwPlanter.add(oStem, orchidHead);
  }
  r15.add(nwPlanter);

  // Built-in Dark Walnut Illuminated Display Vitrine Showcase (East Wall)
  const bossVitrine = new THREE.Group();
  bossVitrine.position.set(2.64, 0, -1.42);
  const vitBase = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.86, 1.94), bossWalnutMat);
  vitBase.position.set(0, 0.43, 0);
  vitBase.castShadow = true;
  vitBase.receiveShadow = true;
  const vitBaseSeam = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.025, 1.88), bossWalnutInlayMat);
  vitBaseSeam.position.set(-0.005, 0.44, 0);
  const vitHeader = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 1.94), bossWalnutMat);
  vitHeader.position.set(0, 2.68, 0);
  vitHeader.castShadow = true;
  for (const sz of [-0.84, 0.84]) {
    const vitSide = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.62, 0.26), bossWalnutMat);
    vitSide.position.set(0, 1.66, sz);
    vitSide.castShadow = true;
    bossVitrine.add(vitSide);
  }
  const vitBackMirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 1.62, 1.44),
    new THREE.MeshStandardMaterial({ color: 0x3b2c25, roughness: 0.14, metalness: 0.65 })
  );
  vitBackMirror.position.set(0.21, 1.66, 0);
  const vitLightBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.025, 1.38),
    new THREE.MeshBasicMaterial({ color: 0xfff3cc })
  );
  vitLightBar.position.set(-0.02, 2.455, 0);
  bossVitrine.add(vitBase, vitBaseSeam, vitHeader, vitBackMirror, vitLightBar);

  for (const sy of [1.38, 1.92]) {
    const gShelf = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 1.42), bossTintGlassMat);
    gShelf.position.set(0, sy, 0);
    bossVitrine.add(gShelf);
  }
  const vitMirrorArt = buildOrnateFigura(
    createBossMonochromePhotoTexture('horizon', maxAnisotropy),
    0.52,
    0.58,
    0x3b1e0e,
    0xf5f2eb
  );
  vitMirrorArt.position.set(0.17, 1.68, 0.28);
  vitMirrorArt.rotation.y = -Math.PI / 2;
  bossVitrine.add(vitMirrorArt);

  for (const bz of [-0.46, -0.26]) {
    const birdSculpt = new THREE.Group();
    birdSculpt.position.set(-0.02, 0.87, bz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.11), bossWalnutInlayMat);
    plinth.position.y = 0.0125;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.11, 8), bossChromeMat);
    leg.position.y = 0.07;
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), bossChromeMat);
    torso.scale.set(0.9, 0.72, 1.55);
    torso.position.set(0, 0.145, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.12, 8), bossChromeMat);
    neck.position.set(0, 0.215, 0.045);
    neck.rotation.x = 0.35;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), bossChromeMat);
    head.position.set(0, 0.27, 0.068);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.045, 6), bossChromeMat);
    beak.rotation.x = Math.PI / 2 + 0.15;
    beak.position.set(0, 0.265, 0.098);
    birdSculpt.add(plinth, leg, torso, neck, head, beak);
    bossVitrine.add(birdSculpt);
  }
  const abstractLoop = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 22), brassMat);
  abstractLoop.position.set(-0.02, 1.0, 0.34);
  abstractLoop.rotation.y = Math.PI / 2;
  const trophyUpper1 = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.055, 0),
    new THREE.Vector2(0.02, 0.06),
    new THREE.Vector2(0.065, 0.22),
    new THREE.Vector2(0.045, 0.26),
    new THREE.Vector2(0, 0.26),
  ], 14), bossChromeMat);
  trophyUpper1.position.set(-0.02, 1.39, -0.34);
  const trophyUpper2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), brassMat);
  trophyUpper2.position.set(-0.02, 2.01, -0.1);
  const vitExtraCup = buildGoldenCupTrophy();
  vitExtraCup.scale.setScalar(0.86);
  vitExtraCup.position.set(-0.02, 1.93, 0.34);
  const vitExtraCrystal = buildCrystalStarAward();
  vitExtraCrystal.scale.setScalar(0.85);
  vitExtraCrystal.position.set(-0.02, 1.39, 0.04);
  bossVitrine.add(abstractLoop, trophyUpper1, trophyUpper2, vitExtraCup, vitExtraCrystal);
  r15.add(bossVitrine);

  // Low Dark Walnut Credenza Sideboard (SE Foreground) + Awards, Vase & Framed Certificates
  const bossCredenza = new THREE.Group();
  bossCredenza.position.set(2.62, 0, 1.88);
  const credBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.76, 1.28), bossWalnutMat);
  credBody.position.y = 0.38;
  credBody.castShadow = true;
  credBody.receiveShadow = true;
  const credTop = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.036, 1.32), bossWalnutMat);
  credTop.position.y = 0.778;
  credTop.castShadow = true;
  const credSeam = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.02, 1.22), bossWalnutInlayMat);
  credSeam.position.set(-0.005, 0.42, 0);
  // Aesthetic Credenza Top Props: Vase, Cup Trophy & Stacked Books
  const credVase = buildRibbedVaseWithStems(1.05);
  credVase.position.set(0, 0.796, -0.40);
  const credAward = buildGoldenCupTrophy();
  credAward.position.set(0, 0.796, 0.02);
  for (const [bi, col] of [
    [0, 0x3b1e0e],
    [1, 0xf5efe6],
  ] as const) {
    const cBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.035, 0.28),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    cBook.position.set(0, 0.813 + bi * 0.035, 0.40);
    cBook.rotation.y = bi * 0.08;
    bossCredenza.add(cBook);
  }
  bossCredenza.add(credBody, credTop, credSeam, credVase, credAward);
  const figBossCert = buildOrnateFigura(
    createExecutiveFiguraTexture('iso', maxAnisotropy),
    0.72,
    0.54,
    0xc97e42,
    0xfdf4f1
  );
  figBossCert.position.set(2.85, 1.54, 1.48);
  figBossCert.rotation.y = -Math.PI / 2;
  const figBossVisionEast = buildOrnateFigura(
    createExecutiveFiguraTexture('vision', maxAnisotropy),
    0.66,
    0.50,
    0xb6a36e,
    0xfdf8f0
  );
  figBossVisionEast.position.set(2.85, 1.54, 2.30);
  figBossVisionEast.rotation.y = -Math.PI / 2;
  const figBossAward = buildOrnateFigura(
    createExecutiveFiguraTexture('award', maxAnisotropy),
    0.68,
    0.52,
    0xc97e42,
    0xfbeae5
  );
  figBossAward.position.set(-2.86, 1.78, -1.65);
  figBossAward.rotation.y = Math.PI / 2;
  const figBossWestArt1 = buildOrnateFigura(
    createBossMonochromePhotoTexture('horizon', maxAnisotropy),
    0.56,
    0.56,
    0xc97e42,
    0xf5f2eb
  );
  figBossWestArt1.position.set(-2.86, 1.76, 0.88);
  figBossWestArt1.rotation.y = Math.PI / 2;
  const figBossWestArt2 = buildOrnateFigura(
    createBossMonochromePhotoTexture('trees', maxAnisotropy),
    0.56,
    0.56,
    0xc97e42,
    0xf5f2eb
  );
  figBossWestArt2.position.set(-2.86, 1.76, 1.62);
  figBossWestArt2.rotation.y = Math.PI / 2;
  r15.add(bossCredenza, figBossCert, figBossVisionEast, figBossAward, figBossWestArt1, figBossWestArt2);

  // Executive Desk (Original White Top + Warm Honey-Oak Pedestals & Modesty + Brushed Brass Trim)
  const execDesk = new THREE.Group();
  execDesk.position.set(0.35, 0, -1.16);
  const execTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.065, 0.98), bossWhiteMat);
  execTop.position.y = 0.78;
  execTop.castShadow = true;
  execTop.receiveShadow = true;
  const execBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(2.17, 0.024, 1.0), brassMat);
  execBrassTrim.position.y = 0.748;
  const execModesty = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.72, 0.1), bossOakMat);
  execModesty.position.set(0, 0.37, 0.39);
  execModesty.castShadow = true;
  for (const lx of [-0.92, 0.92]) {
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.74, 0.84), bossOakMat);
    pedestal.position.set(lx, 0.37, 0);
    pedestal.castShadow = true;
    execDesk.add(pedestal);
  }
  execDesk.add(execTop, execBrassTrim, execModesty);

  // Desk Blotter & PC / Laptop Oriented Directly Toward Her (wBoss at -Z looking +Z)
  const deskBlotter = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.01, 0.44), bossBaseTaupeMat);
  deskBlotter.position.set(0, 0.818, -0.14);
  const bossLaptop = buildDeskLaptop(0xb6a36e, undefined, 'exec_dashboard');
  bossLaptop.position.set(-0.42, 0.822, -0.04);
  bossLaptop.rotation.y = Math.PI - 0.28;
  const bossMon = buildDesktopMonitor(0xb6a36e, undefined, 'exec_docs');
  bossMon.position.set(0.36, 0.812, 0.14);
  bossMon.rotation.y = Math.PI + 0.22;
  const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.145, 0.08), brassMat);
  nameplate.position.set(-0.50, 0.88, 0.38);
  const nameplateFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.60, 0.125),
    new THREE.MeshBasicMaterial({ map: createBossNameplateTexture(maxAnisotropy) })
  );
  nameplateFace.position.set(-0.50, 0.88, 0.422);
  const bossPhone = buildSmartphoneProp({
    caseColor: 0x292524,
    screenColor: 0xfbbf24,
    onStand: true,
    standColor: 0xb6a36e,
  });
  bossPhone.position.set(-0.68, 0.813, 0.04);
  bossPhone.rotation.y = Math.PI - 0.45;
  const bossTumbler = buildTumblerProp({ bodyColor: 0x1c1917, lidColor: 0xb6a36e, withStraw: false });
  bossTumbler.position.set(0.76, 0.813, -0.12);
  const bossNotebook = buildDeskNotebookAndPen(0x451a03);
  bossNotebook.position.set(-0.12, 0.818, -0.16);
  bossNotebook.rotation.y = Math.PI - 0.12;
  const bossMouse = buildMouseAndPad(0x451a03);
  bossMouse.position.set(0.08, 0.823, -0.12);
  bossMouse.rotation.y = Math.PI;

  // Aesthetic Designer Brass & Cream Desk Lamp
  const deskLamp = new THREE.Group();
  deskLamp.position.set(-0.85, 0.813, -0.22);
  const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.022, 14), brassMat);
  dlBase.position.y = 0.011;
  const dlStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(-0.02, 0.24, -0.02),
    new THREE.Vector3(0.06, 0.38, 0.04),
    new THREE.Vector3(0.11, 0.34, 0.07),
  ]);
  const dlStem = new THREE.Mesh(new THREE.TubeGeometry(dlStemCurve, 14, 0.008, 8, false), brassMat);
  const dlShade = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.095, 14, 1, true), bossCreamLeatherMat);
  dlShade.position.set(0.11, 0.31, 0.07);
  dlShade.rotation.z = -0.25;
  const dlBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff3cc })
  );
  dlBulb.position.set(0.11, 0.285, 0.07);
  deskLamp.add(dlBase, dlStem, dlShade, dlBulb);

  // Walnut & Brass Pen Cup Holder + Mini Succulent on Desk
  const deskPenHolder = new THREE.Group();
  deskPenHolder.position.set(0.84, 0.813, 0.14);
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.095, 12), bossWalnutMat);
  penCup.position.y = 0.0475;
  const penRim = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 12), brassMat);
  penRim.position.y = 0.092;
  deskPenHolder.add(penCup, penRim);
  for (const [px, pz, rz] of [
    [-0.01, 0.005, 0.14],
    [0.012, -0.006, -0.18],
  ]) {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), brassMat);
    pen.position.set(px, 0.075, pz);
    pen.rotation.z = rz;
    deskPenHolder.add(pen);
  }
  const deskMiniPlant = new THREE.Group();
  deskMiniPlant.position.set(-0.84, 0.813, 0.22);
  const dmpPot = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.032, 0),
        new THREE.Vector2(0.048, 0.036),
        new THREE.Vector2(0.042, 0.068),
        new THREE.Vector2(0.034, 0.068),
      ],
      14
    ),
    bossCeramicMat
  );
  dmpPot.castShadow = true;
  const dmpRim = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.003, 6, 14), brassMat);
  dmpRim.rotation.x = Math.PI / 2;
  dmpRim.position.y = 0.066;
  deskMiniPlant.add(dmpPot, dmpRim);
  for (let ri = 0; ri < 5; ri++) {
    const ra = (ri / 5) * Math.PI * 2;
    const rLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 7, 6), bossSageLeafMat);
    rLeaf.scale.set(1.35, 0.28, 0.72);
    rLeaf.position.set(Math.cos(ra) * 0.022, 0.072, Math.sin(ra) * 0.022);
    rLeaf.rotation.y = -ra;
    rLeaf.rotation.z = -0.35;
    deskMiniPlant.add(rLeaf);
  }
  const dmpBloom = createSculptedPeonyBloom(0xf9a8d4, 0.65);
  dmpBloom.position.set(0, 0.095, 0);
  deskMiniPlant.add(dmpBloom);

  const execDeskHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.3, 1.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  execDeskHit.position.set(0, 0.65, 0);
  execDesk.add(
    deskBlotter,
    bossLaptop,
    bossMon,
    nameplate,
    nameplateFace,
    bossPhone,
    bossTumbler,
    bossNotebook,
    bossMouse,
    deskLamp,
    deskPenHolder,
    deskMiniPlant,
    execDeskHit
  );
  tagInteractable(execDesk, 'boss_report');
  interactables.push(execDesk);
  const bossBriefcase = buildWorkBagProp({ kind: 'tote', colorHex: 0x92400e, accentHex: 0x451a03 });
  bossBriefcase.position.set(-0.84, 0, -1.25);
  bossBriefcase.rotation.y = Math.PI / 2 - 0.2;
  r15.add(execDesk, bossBriefcase);

  // Dark Brown Leather Executive Director Chair + Cream Leather Visitor Chairs (Chrome Frame)
  const bossDarkBrownLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2214,
    roughness: 0.42,
    metalness: 0.05,
  });
  const buildExecLeatherChair = (
    highBack: boolean,
    leatherMat: THREE.Material = bossCreamLeatherMat
  ): THREE.Group => {
    const cg = new THREE.Group();
    const baseHub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.14, 10), bossChromeMat);
    baseHub.position.y = 0.25;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.24, 10), bossChromeMat);
    stem.position.y = 0.34;
    cg.add(baseHub, stem);

    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.26), bossChromeMat);
      leg.position.set(Math.sin(ang) * 0.13, 0.085, Math.cos(ang) * 0.13);
      leg.rotation.y = ang;
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 10), bossWalnutInlayMat);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(Math.sin(ang) * 0.24, 0.024, Math.cos(ang) * 0.24);
      cg.add(leg, caster);
    }

    const seatShape = new THREE.Shape();
    seatShape.moveTo(-0.22, -0.22);
    seatShape.lineTo(0.22, -0.22);
    seatShape.quadraticCurveTo(0.25, 0, 0.22, 0.22);
    seatShape.lineTo(-0.22, 0.22);
    seatShape.quadraticCurveTo(-0.25, 0, -0.22, -0.22);
    const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    const seat = new THREE.Mesh(seatGeo, leatherMat);
    seat.rotation.x = Math.PI / 2;
    seat.position.y = 0.49;
    seat.castShadow = true;
    cg.add(seat);

    const backH = highBack ? 0.64 : 0.48;
    const backShape = new THREE.Shape();
    backShape.moveTo(-0.21, 0);
    backShape.lineTo(0.21, 0);
    backShape.quadraticCurveTo(0.23, backH * 0.6, 0.19, backH);
    backShape.lineTo(-0.19, backH);
    backShape.quadraticCurveTo(-0.23, backH * 0.6, -0.21, 0);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    const backrest = new THREE.Mesh(backGeo, leatherMat);
    backrest.position.set(0, 0.48, -0.23);
    backrest.rotation.x = -0.1;
    backrest.castShadow = true;
    cg.add(backrest);

    // Chrome loop armrests with leather top pads
    for (const side of [-1, 1]) {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.225, 0.45, -0.18),
        new THREE.Vector3(side * 0.245, 0.64, -0.12),
        new THREE.Vector3(side * 0.245, 0.64, 0.14),
        new THREE.Vector3(side * 0.225, 0.46, 0.14),
      ]);
      const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.013, 8, false), bossChromeMat);
      armTube.castShadow = true;
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.018, 0.22), leatherMat);
      armPad.position.set(side * 0.245, 0.652, 0.01);
      cg.add(armTube, armPad);
    }
    return cg;
  };

  const bossChair = buildExecLeatherChair(true, bossDarkBrownLeatherMat);
  bossChair.position.set(0.35, 0, -1.92);
  bossChair.scale.set(1.06, 1.08, 1.06);

  const guestChair1 = buildExecLeatherChair(false);
  guestChair1.position.set(-0.24, 0, -0.25);
  guestChair1.rotation.y = Math.PI - 0.14;
  tagSeat(guestChair1, 'seat_boss_guest1');
  seatInteractables.push(guestChair1);

  const guestChair2 = buildExecLeatherChair(false);
  guestChair2.position.set(0.94, 0, -0.25);
  guestChair2.rotation.y = Math.PI + 0.12;
  tagSeat(guestChair2, 'seat_boss_guest2');
  seatInteractables.push(guestChair2);
  r15.add(bossChair, guestChair1, guestChair2);

  // Left/SW Lounge Zone: Striped Beige-Terracotta Rug + Cream 2-Seater Sofa + Matching Cream Armchair + Two-Tier Walnut & Glass Coffee Table + Brass Floor Lamp
  const bossLoungeRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.012, 2.38),
    new THREE.MeshStandardMaterial({ map: createStripedTerracottaRugTexture(maxAnisotropy), roughness: 0.9 })
  );
  bossLoungeRug.position.set(-1.76, 0.008, 1.04);
  bossLoungeRug.receiveShadow = true;
  r15.add(bossLoungeRug);

  const buildModernCreamSeat = (twoSeater: boolean): THREE.Group => {
    const sg = new THREE.Group();
    const bodyW = twoSeater ? 1.56 : 0.78;
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.06, 0.06, 0.72), bossWalnutInlayMat);
    basePlinth.position.y = 0.03;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.22, 0.78), bossCreamLeatherMat);
    deck.position.y = 0.17;
    deck.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.62, 0.18), bossCreamLeatherMat);
    back.position.set(0, 0.44, -0.3);
    back.castShadow = true;
    sg.add(basePlinth, deck, back);

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.76), bossCreamLeatherMat);
      arm.position.set(side * (bodyW / 2 - 0.07), 0.34, 0);
      arm.castShadow = true;
      sg.add(arm);
    }

    const seatOffsets = twoSeater ? [-0.32, 0.32] : [0];
    const cushW = twoSeater ? 0.61 : 0.48;
    seatOffsets.forEach((cx, ci) => {
      const seatCush = new THREE.Mesh(new THREE.BoxGeometry(cushW, 0.12, 0.58), bossCreamLeatherMat);
      seatCush.position.set(cx, 0.33, 0.04);
      seatCush.castShadow = true;
      const backCush = new THREE.Mesh(new THREE.BoxGeometry(cushW, 0.34, 0.12), bossCreamLeatherMat);
      backCush.position.set(cx, 0.52, -0.17);
      backCush.rotation.x = -0.1;
      backCush.castShadow = true;
      const throwPillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.22, 0.08),
        ci % 2 === 0 ? bossTerracottaMat : brassMat
      );
      throwPillow.position.set(cx + (twoSeater ? (ci === 0 ? -0.16 : 0.16) : 0.08), 0.48, -0.07);
      throwPillow.rotation.set(-0.22, ci % 2 === 0 ? 0.18 : -0.18, 0);
      throwPillow.castShadow = true;
      sg.add(seatCush, backCush, throwPillow);
    });
    return sg;
  };

  const vipSofa = buildModernCreamSeat(true);
  vipSofa.position.set(-2.42, 0, 1.35);
  vipSofa.rotation.y = Math.PI / 2;
  const vipSofaHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.75, 0.82),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  vipSofaHit.position.y = 0.38;
  vipSofa.add(vipSofaHit);
  tagSeat(vipSofa, 'seat_boss_vip');
  seatInteractables.push(vipSofa);

  const vipArmchair = buildModernCreamSeat(false);
  vipArmchair.position.set(-1.44, 0, -0.02);
  vipArmchair.rotation.y = 0;

  // Slim Brass & Cream Drum Standing Floor Lamp next to SW Sofa
  const loungeFloorLamp = new THREE.Group();
  loungeFloorLamp.position.set(-2.54, 0, 2.38);
  const flBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.032, 16), brassMat);
  flBase.position.y = 0.016;
  const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.48, 10), brassMat);
  flPole.position.y = 0.76;
  const flShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.21, 0.28, 18),
    new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffe4b5, emissiveIntensity: 0.32, roughness: 0.55 })
  );
  flShade.position.y = 1.54;
  flShade.castShadow = true;
  loungeFloorLamp.add(flBase, flPole, flShade);

  // Sculptural Two-Tier Interlocking Dark Walnut Coffee Table with Recessed Glass Top, Tray, Snack Jars & Bottled Water
  const vipCoffeeTable = new THREE.Group();
  vipCoffeeTable.position.set(-1.35, 0, 1.28);
  const ctLowerSlab = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.075, 0.74), bossWalnutMat);
  ctLowerSlab.position.y = 0.04;
  ctLowerSlab.castShadow = true;
  const ctMidPillar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.2, 0.16), bossWalnutMat);
  ctMidPillar.position.set(0, 0.17, -0.22);
  ctMidPillar.castShadow = true;
  const ctUpperTier = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.11, 0.38), bossWalnutMat);
  ctUpperTier.position.set(0, 0.32, 0.16);
  ctUpperTier.castShadow = true;
  // Upper walnut tray frame with glass inset center
  const ctTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.34), bossWalnutMat);
  ctTopFrame.position.set(0, 0.28, -0.17);
  ctTopFrame.castShadow = true;
  const ctGlassCenter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.24), bossTintGlassMat);
  ctGlassCenter.position.set(0, 0.315, -0.17);
  const ctTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.24), brassMat);
  ctTray.position.set(-0.19, 0.382, 0.16);
  for (const cx of [-0.26, -0.12]) {
    const mug = buildCoffeeMug(0xfdf8f0);
    mug.scale.setScalar(0.85);
    mug.position.set(cx, 0.389, 0.16);
    vipCoffeeTable.add(mug);
  }
  // Two bottled waters on the right side of the upper walnut tier + Two crystal snack jars on the recessed glass tier
  for (const [bx, bz] of [
    [0.14, 0.14],
    [0.28, 0.21],
  ] as Array<[number, number]>) {
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.006, 14), brassMat);
    coaster.position.set(bx, 0.378, bz);
    const vipWater = buildMineralWaterBottle();
    vipWater.position.set(bx, 0.381, bz);
    vipCoffeeTable.add(coaster, vipWater);
  }
  const vipJarCookies = buildSnackJar('cookies');
  vipJarCookies.position.set(-0.16, 0.3225, -0.17);
  const vipJarChoco = buildSnackJar('choco');
  vipJarChoco.position.set(0.15, 0.3225, -0.17);
  vipCoffeeTable.add(
    ctLowerSlab,
    ctMidPillar,
    ctUpperTier,
    ctTopFrame,
    ctGlassCenter,
    ctTray,
    vipJarCookies,
    vipJarChoco
  );

  r15.add(vipSofa, vipArmchair, loungeFloorLamp, vipCoffeeTable);

  // Female Boss NPC (Ibu Direktur Utama Nadira Aprilia) — Soft Pink Executive Suit, White Shirt, Dusty-Rose Tie, Unique Voluminous Chestnut Hair & Expressive Face
  const wBoss = buildOfficeWorkerNPC({
    shirtHex: 0xffffff,
    hairHex: 0x8f4e27,
    female: true,
    seated: true,
    activity: 'work_pc',
    presetIndex: 0,
    styleOverrides: {
      skinHex: 0xfbe0cc,
      hairHex: 0x8f4e27,
      hairStyle: 'executive_wave',
      faceVariant: 'executive_boss',
      outfitStyle: 'suit_tie',
      shirtHex: 0xffffff,
      overshirtHex: 0xf4b8c5,
      lapelHex: 0xe698aa,
      tieHex: 0xd9738c,
      accentHex: 0xf9a8d4,
      pantsHex: 0xe9a3b3,
      shoeHex: 0xc26d82,
      glasses: false,
      headset: false,
      earrings: true,
      skirt: false,
      irisHex: '#1d6fd8',
      lipHex: '#d95c78',
      browStyle: 'arched',
      expression: 'warm_smile',
      beautyMark: true,
      idBadgeHex: '#ec4899',
      idRoleLabel: 'DIREKTUR',
      jawScale: 0.85,
    },
  });
  wBoss.group.position.set(0.35, 0, -1.92);
  const bossHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.5, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bossHit.position.y = 0.9;
  wBoss.group.add(bossHit);
  tagInteractable(wBoss.group, 'boss_report');
  interactables.push(wBoss.group);

  const bossReportBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createBossReportPopupTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  bossReportBadge.position.set(0, 1.72, 0);
  bossReportBadge.scale.set(0.92, 0.38, 1);
  bossReportBadge.visible = false;
  wBoss.group.add(bossReportBadge);

  workers.push(wBoss);
  r15.add(wBoss.group);
  group.add(r15);

  // ==================== ROOM 16: RUANG SANTAI KARYAWAN (x=+30, z=+4.4) ====================
  const r16 = new THREE.Group();
  r16.position.set(30, 0, 4.4);

  const loungeRugR16 = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 })
  );
  loungeRugR16.rotation.x = -Math.PI / 2;
  loungeRugR16.position.set(0.15, 0.008, 0.35);
  loungeRugR16.receiveShadow = true;
  r16.add(loungeRugR16);

  // Plush 3-Seater Lounge Sofa + Cushions
  const loungeSofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const cushionSkyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.78 });
  const cushionAmberMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.78 });
  const loungeSofaSeat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.4, 0.85), loungeSofaMat);
  loungeSofaSeat.position.set(0.85, 0.2, 1.95);
  loungeSofaSeat.castShadow = true;
  tagSeat(loungeSofaSeat, 'seat_lounge_sofa_l');
  seatInteractables.push(loungeSofaSeat);
  const loungeSofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.52, 0.18), loungeSofaMat);
  loungeSofaBack.position.set(0.85, 0.52, 2.28);
  tagSeat(loungeSofaBack, 'seat_lounge_sofa_r');
  seatInteractables.push(loungeSofaBack);
  const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.14), cushionSkyMat);
  pillow1.position.set(-0.14, 0.54, 2.08);
  pillow1.rotation.z = 0.18;
  const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.14), cushionAmberMat);
  pillow2.position.set(1.84, 0.54, 2.08);
  pillow2.rotation.z = -0.18;
  r16.add(loungeSofaSeat, loungeSofaBack, pillow1, pillow2);

  // Low Wooden Coffee Table with Mugs (shifted slightly north so corridor in front of sofa is roomy)
  const loungeCoffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.72), woodDeskMat);
  loungeCoffeeTable.position.set(0.85, 0.4, 0.25);
  loungeCoffeeTable.castShadow = true;
  for (const [lx, lz] of [
    [-0.55, -0.26],
    [0.55, -0.26],
    [-0.55, 0.26],
    [0.55, 0.26],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.38, 8), darkHardwareMat);
    leg.position.set(0.85 + lx, 0.19, 0.25 + lz);
    r16.add(leg);
  }
  const loungeMug1 = buildCoffeeMug(0xf59e0b);
  loungeMug1.position.set(0.55, 0.43, 0.2);
  const loungeMug2 = buildCoffeeMug(0x38bdf8);
  loungeMug2.position.set(1.05, 0.43, 0.32);
  const loungeVase = buildFlowerVase(0x10b981);
  loungeVase.position.set(0.82, 0.43, 0.22);
  const loungeFoodPlatter = buildVariedFoodPlatter('lounge');
  loungeFoodPlatter.position.set(1.16, 0.43, 0.16);
  const loungeJarCookies = buildSnackJar('cookies');
  loungeJarCookies.position.set(0.46, 0.43, 0.02);
  const loungeJarChoco = buildSnackJar('wafer');
  loungeJarChoco.position.set(0.74, 0.43, 0.01);
  const loungeWater1 = buildMineralWaterBottle();
  loungeWater1.position.set(0.98, 0.43, 0.02);
  const loungeWater2 = buildMineralWaterBottle();
  loungeWater2.position.set(1.38, 0.43, 0.05);
  const rinaPhone = buildSmartphoneProp({ caseColor: 0xfda4af, screenColor: 0x34d399 });
  rinaPhone.position.set(0.34, 0.43, 0.34);
  rinaPhone.rotation.y = 0.35;
  const rinaTumbler = buildTumblerProp({ bodyColor: 0x34d399, lidColor: 0xf8fafc, withStraw: true });
  rinaTumbler.position.set(1.38, 0.43, 0.34);
  const rinaNotebook = buildDeskNotebookAndPen(0x059669);
  rinaNotebook.position.set(0.76, 0.43, 0.44);
  rinaNotebook.rotation.y = -0.18;
  const rinaTote = buildWorkBagProp({ kind: 'tote', colorHex: 0xfef3c7, accentHex: 0x059669 });
  rinaTote.position.set(-0.46, 0, 1.88);
  rinaTote.rotation.y = 0.42;
  r16.add(
    loungeCoffeeTable,
    loungeMug1,
    loungeMug2,
    loungeVase,
    loungeFoodPlatter,
    loungeJarCookies,
    loungeJarChoco,
    loungeWater1,
    loungeWater2,
    rinaPhone,
    rinaTumbler,
    rinaNotebook,
    rinaTote
  );

  // Two Cozy Beanbag Chairs (low floor cushion profile so seated character sits clearly on top)
  const beanbag1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.88 })
  );
  beanbag1.scale.set(1.15, 0.48, 1.15);
  beanbag1.position.set(-1.35, 0.18, 0.35);
  beanbag1.castShadow = true;
  tagSeat(beanbag1, 'seat_beanbag_1');
  seatInteractables.push(beanbag1);
  const beanbag2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 })
  );
  beanbag2.scale.set(1.15, 0.48, 1.15);
  beanbag2.position.set(-1.55, 0.18, 1.65);
  beanbag2.castShadow = true;
  tagSeat(beanbag2, 'seat_beanbag_2');
  seatInteractables.push(beanbag2);
  r16.add(beanbag1, beanbag2);

  // Cozy Lounge Perpustakaan Mini (West & East Bookcases) + Gallery Figura Hiasan + Plant
  const loungeShelf = buildMiniLibrary('compact', maxAnisotropy);
  loungeShelf.position.set(-2.58, 0, -0.65);
  loungeShelf.rotation.y = Math.PI / 2;

  const eastMiniLibrary = buildMiniLibrary('full', maxAnisotropy);
  eastMiniLibrary.position.set(2.64, 0, 0.65);
  eastMiniLibrary.rotation.y = -Math.PI / 2;

  const plantR16 = buildPlantPot(1.1);
  plantR16.position.set(2.35, 0, -1.55);

  const frameR16 = buildWallFrame('RUANG SANTAI', '#10b981', 'botanical', maxAnisotropy);
  frameR16.position.set(-2.88, 1.65, 0.9);
  frameR16.rotation.y = Math.PI / 2;

  const frameR16E1 = buildWallFrame('GALERI BACA', '#0284c7', 'landscape', maxAnisotropy, 0.84, 0.64);
  frameR16E1.position.set(2.88, 1.68, -0.82);
  frameR16E1.rotation.y = -Math.PI / 2;

  const frameR16E2 = buildWallFrame('IDE & INSPIRASI', '#d97706', 'abstract_arch', maxAnisotropy, 0.84, 0.64);
  frameR16E2.position.set(2.88, 1.68, 2.12);
  frameR16E2.rotation.y = -Math.PI / 2;

  const frameR16E3 = buildWallFrame('READ · LEARN · RELAX', '#10b981', 'quotes', maxAnisotropy, 0.88, 0.6);
  frameR16E3.position.set(2.88, 2.28, 0.65);
  frameR16E3.rotation.y = -Math.PI / 2;

  r16.add(loungeShelf, eastMiniLibrary, plantR16, frameR16, frameR16E1, frameR16E2, frameR16E3);

  // 1 Employee relaxing calmly on the lounge sofa
  const wLounge = buildOfficeWorkerNPC({
    shirtHex: 0x10b981,
    hairHex: 0x292524,
    female: true,
    seated: true,
    activity: 'relax_seated',
  });
  wLounge.group.position.set(0.85, 0, 1.72);
  wLounge.group.rotation.y = Math.PI;
  registerChatNpc(wLounge, 'npc_r16_rina');
  workers.push(wLounge);
  r16.add(wLounge.group);
  group.add(r16);

  // ==================== ADDITIONAL SEATED COLLEAGUE (Meeting Room R.05) ====================
  const w14 = buildOfficeWorkerNPC({
    shirtHex: 0x0284c7,
    hairHex: 0x1c1917,
    seated: true,
    activity: 'work_pc',
  });
  w14.group.position.set(11.5, 0, -5.55); // Seated in widened Meeting Room (R.05) north chair
  registerChatNpc(w14, 'npc_r05_farhan');
  workers.push(w14);
  group.add(w14.group);

  // ==================== CORRIDOR MESSY CABLES (x=-2.6, z=0) ====================
  const messyCablesGroup = new THREE.Group();
  messyCablesGroup.position.set(-2.6, 0.01, 0);
  const tidiedCablesGroup = new THREE.Group();
  tidiedCablesGroup.position.set(-2.6, 0.01, 0);
  tidiedCablesGroup.visible = false;

  const cableColors = [0xf59e0b, 0x0284c7, 0x64748b];
  const cablePaths = [
    [
      new THREE.Vector3(-0.9, 0.02, -0.5),
      new THREE.Vector3(-0.2, 0.05, 0.25),
      new THREE.Vector3(0.6, 0.02, -0.35),
      new THREE.Vector3(1.0, 0.02, 0.3),
    ],
    [
      new THREE.Vector3(-0.8, 0.02, 0.45),
      new THREE.Vector3(0, 0.05, -0.25),
      new THREE.Vector3(0.7, 0.02, 0.4),
    ],
  ];
  cablePaths.forEach((pts, idx) => {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.022, 8, false),
      new THREE.MeshStandardMaterial({ color: cableColors[idx], roughness: 0.48 })
    );
    tube.castShadow = true;
    messyCablesGroup.add(tube);
  });
  const cableHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.3, 1.3),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  cableHit.position.y = 0.12;
  messyCablesGroup.add(cableHit);
  tagInteractable(messyCablesGroup, 'messy_cables');
  interactables.push(messyCablesGroup);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.035, 0.2), darkHardwareMat);
  tray.position.set(0, 0.02, 0.85);
  tidiedCablesGroup.add(tray);

  const wCorr = buildOfficeWorkerNPC({
    shirtHex: 0x475569,
    hairHex: 0x18181b,
    seated: false,
    holdingTablet: false,
  });
  wCorr.group.position.set(-1.35, 0, 0.78);
  wCorr.group.rotation.y = -2.13;
  registerAskingNpc(wCorr, 'npc_corr_hendra');
  workers.push(wCorr);

  group.add(messyCablesGroup, tidiedCablesGroup, wCorr.group);

  // ==================== GROUNDED FLOOR TARGET RINGS (Clean, Zero Above-Head Clutter) ====================
  const beaconCoords: Record<WorkstationTargetId, [number, number, number, number]> = {
    server_rack: [-11.4, 0.022, -4.4, 0xf59e0b],
    cli_monitor: [-6.35, 0.022, -3.55, 0x38bdf8],
    utp_spool: [-0.9, 0.022, -4.75, 0x38bdf8],
    crimper_tool: [5.8, 0.022, -4.1, 0x10b981],
    client_pc_1: [-6.75, 0.022, 3.1, 0xf59e0b],
    client_pc_2: [0.65, 0.022, 3.1, 0xf59e0b],
    ap_mount: [6.0, 0.022, 4.0, 0xf59e0b],
    messy_cables: [-2.6, 0.022, 0.0, 0xf59e0b],
    employee_pc_reception: [-15.26, 0.022, 4.65, 0xf43f5e],
    employee_pc_os: [-4.9, 0.022, 6.2, 0x3b82f6],
    employee_pc_meeting: [11.1, 0.022, -3.2, 0xf59e0b],
    boss_report: [30.35, 0.022, -4.15, 0xb6a36e],
  };
  const beacons = {} as Record<WorkstationTargetId, THREE.Group>;
  (Object.keys(beaconCoords) as WorkstationTargetId[]).forEach((key) => {
    const [bx, by, bz, col] = beaconCoords[key];
    const b = buildObjectiveBeacon(col);
    b.position.set(bx, by, bz);
    if (key === 'crimper_tool' || key === 'boss_report') b.visible = false;
    beacons[key] = b;
    group.add(b);
  });

  // ==================== OVERHEAD CABLE TRAY DATA PULSES (Strictly along physical tray) ====================
  const packetChannels: Array<{
    channel: DataPacketVisual['channel'];
    pts: THREE.Vector3[];
    color: number;
  }> = [
    {
      channel: 'core',
      pts: [
        new THREE.Vector3(-12, 2.72, 0),
        new THREE.Vector3(-6, 2.72, 0),
      ],
      color: 0x38bdf8,
    },
    {
      channel: 'wired1',
      pts: [
        new THREE.Vector3(-6, 2.72, 0),
        new THREE.Vector3(-2, 2.72, 0),
      ],
      color: 0x10b981,
    },
    {
      channel: 'wired2',
      pts: [
        new THREE.Vector3(-6, 2.72, 0),
        new THREE.Vector3(0, 2.72, 0),
      ],
      color: 0x10b981,
    },
    {
      channel: 'wifi',
      pts: [
        new THREE.Vector3(0, 2.72, 0),
        new THREE.Vector3(6, 2.72, 0),
      ],
      color: 0x34d399,
    },
  ];
  const dataPackets: DataPacketVisual[] = [];
  packetChannels.forEach((ch) => {
    const curve = new THREE.CatmullRomCurve3(ch.pts);
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 8, 8),
        new THREE.MeshBasicMaterial({ color: ch.color })
      );
      mesh.visible = false;
      group.add(mesh);
      dataPackets.push({
        mesh,
        curve,
        offset: i / 2,
        speed: 0.36,
        channel: ch.channel,
      });
    }
  });

  const stationScreenHandles = {
    client_pc_1: pc1ScreenHandle,
    client_pc_2: pc2ScreenHandle,
    employee_pc_reception: recPcScreen,
    employee_pc_os: osPcScreen,
    employee_pc_meeting: meetLapScreen,
  };

  return {
    group,
    officeRoofGroup,
    officeSouthFacadeGroup,
    exitDoors,
    exitDoorInteractables,
    serverStatusMat,
    apRingMat,
    pc1ScreenMat,
    pc2ScreenMat,
    pc1LedMat,
    pc2LedMat,
    pc1Cable,
    pc2Cable,
    messyCablesGroup,
    tidiedCablesGroup,
    workers,
    npcWorkers,
    bossWorker: wBoss,
    npcInteractables,
    beacons,
    bossReportBadge,
    wifiWaveRings,
    dataPackets,
    updateNocMonitor: (state: MonitorScreenState) => {
      drawLiveMonitorScreen(nocCanvas, state);
      nocTex.needsUpdate = true;
    },
    updateStationScreen: (id, theme, title, subtitle, detail) => {
      stationScreenHandles[id].update(theme, title, subtitle, detail);
    },
    interactables,
    supplyInteractables,
    seatInteractables,
    doorInteractables,
    roomDoors,
  };
}
