import * as THREE from 'three';

export function createOfficeFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm bright cream/sand studio tile base (matches isometric reference)
  ctx.fillStyle = '#e7dfd3';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle alternating warm tile checker
  ctx.fillStyle = '#dfd5c6';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillRect(256, 256, 256, 256);

  // Clean tile grout lines
  ctx.strokeStyle = '#c8bca9';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(258, 2, 252, 252);
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(258, 258, 252, 252);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createServerFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#8494a8';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 125, 125);
  ctx.strokeRect(129.5, 1.5, 125, 125);
  ctx.strokeRect(1.5, 129.5, 125, 125);
  ctx.strokeRect(129.5, 129.5, 125, 125);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createStorageFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d4b48c';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#c8a57b';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 30);
  }
  ctx.strokeStyle = '#ad8b62';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWallSignTexture(
  title: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = '#f8fafc';
  drawRoundedRect(ctx, 10, 10, 492, 108, 16);
  ctx.fill();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 44px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createZoneLabelTexture(
  title: string,
  subtitle: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  drawRoundedRect(ctx, 8, 8, 496, 144, 18);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = '700 42px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 74);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createServerBladeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);

  for (let row = 0; row < 10; row++) {
    const y = 16 + row * 48;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, y, 228, 38);

    // Ventilation slots
    ctx.fillStyle = '#020617';
    for (let v = 0; v < 8; v++) {
      ctx.fillRect(24 + v * 14, y + 10, 8, 18);
    }

    // Glowing LEDs
    ctx.fillStyle = row % 3 === 0 ? '#06b6d4' : '#10b981';
    ctx.fillRect(162, y + 14, 10, 10);
    ctx.fillStyle = row % 2 === 0 ? '#22d3ee' : '#f59e0b';
    ctx.fillRect(182, y + 14, 10, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(202, y + 14, 24, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createHoloScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#041421';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('SW-CORE-01# show vlan brief', 24, 48);

  ctx.fillStyle = '#34d399';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('VLAN 10  PANITIA   active', 24, 92);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('VLAN 20  TAMU      active', 24, 126);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('DHCP POOL: 192.168.10.0/24', 24, 166);
  ctx.fillText('PRESS [E] TO OPEN CLI', 24, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStatusSpriteTexture(
  symbol: string,
  label: string,
  bgHex: string,
  borderHex: string,
  textHex = '#ffffff'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 96);
  ctx.fillStyle = bgHex;
  drawRoundedRect(ctx, 12, 10, 232, 72, 16);
  ctx.fill();

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.font = '700 28px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${symbol} ${label}`, 128, 47);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDeskWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte dark smoked slate-walnut finish
  ctx.fillStyle = '#1e242d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(15, 19, 25, 0.36)' : 'rgba(51, 65, 85, 0.16)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + ((i % 5) - 2) * 3, 340, y - ((i % 4) - 1.5) * 3, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDeskMatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Charcoal technical felt surface
  ctx.fillStyle = '#11161f';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle weave pattern
  ctx.fillStyle = 'rgba(148, 163, 184, 0.03)';
  for (let y = 0; y < 256; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 4) {
    ctx.fillRect(x, 0, 1, 256);
  }

  // Minimalist perimeter stitch line
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 236);

  // Subtle corner technical spec label
  ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('NETOPS WORKSTATION // ESD MAT', 22, 234);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createAcousticWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep slate felt backing
  ctx.fillStyle = '#0f141c';
  ctx.fillRect(0, 0, 512, 512);

  // Clean vertical architectural slats
  const slatWidth = 24;
  const gap = 8;
  for (let x = 0; x < 512; x += slatWidth + gap) {
    ctx.fillStyle = '#1a212c';
    ctx.fillRect(x, 0, slatWidth, 512);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x + slatWidth - 2, 0, 2, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface MonitorScreenState {
  port1Connected: boolean;
  port2Connected: boolean;
  cablesTidied: boolean;
  rackChecked?: boolean;
  dhcpActive: boolean;
  vlan10Active: boolean;
  hasCableInHand: boolean;
  phase: 'ready' | 'playing' | 'ended';
  victory: boolean;
  dnsPrimary?: string;
  wifiSsid?: string;
  apConfigured?: boolean;
}

export function drawLiveMonitorScreen(
  canvas: HTMLCanvasElement,
  state: MonitorScreenState
): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#0b1017';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#111824';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 46, w, 1);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('ssh admin@sw-core-01  —  NetOps Multi-Room Console', 24, 30);

  const statusText = state.victory
    ? 'ALL ROOMS ONLINE'
    : state.phase === 'ended'
      ? 'SESSION TIMEOUT'
      : 'DIAGNOSTIC MODE';
  ctx.fillStyle = state.victory ? '#34d399' : state.dhcpActive ? '#38bdf8' : '#fbbf24';
  ctx.textAlign = 'right';
  ctx.fillText(statusText, w - 24, 30);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#0f1621';
  ctx.fillRect(24, 68, 590, 480);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 68, 590, 480);

  const dnsLabel = state.dnsPrimary || '1.1.1.1';
  const ssidLabel = state.wifiSsid || 'NetOps-Office-5G';

  const lines: Array<{ text: string; color: string }> = [
    { text: 'SW-CORE-01# show client-room interfaces', color: '#38bdf8' },
    {
      text: `  PC-01 (R.07 Klien) ${state.port1Connected ? 'link-up       Cat6 OK' : 'no-cable      offline'}`,
      color: state.port1Connected ? '#34d399' : '#94a3b8',
    },
    {
      text: `  PC-02 (R.08 Klien) ${state.port2Connected ? 'link-up       Cat6 OK' : 'no-cable      offline'}`,
      color: state.port2Connected ? '#34d399' : '#94a3b8',
    },
    { text: '', color: '#94a3b8' },
    { text: 'SW-CORE-01# show internet & wlan', color: '#38bdf8' },
    {
      text: `  DNS: ${dnsLabel.padEnd(15, ' ')}  Wi-Fi: ${state.apConfigured ? ssidLabel : 'AP Offline'}`,
      color: state.apConfigured ? '#34d399' : '#fbbf24',
    },
    {
      text: state.rackChecked
        ? '  [OK] Core Rack uplink verified (R.01)'
        : '  [WARN] Cek Rak Server di R.01',
      color: state.rackChecked ? '#34d399' : '#fbbf24',
    },
    {
      text: state.cablesTidied
        ? '  [OK] Floor cable tray secured (Koridor)'
        : '  [WARN] Kabel lantai berantakan di koridor',
      color: state.cablesTidied ? '#34d399' : '#fbbf24',
    },
    { text: '', color: '#94a3b8' },
    { text: 'SW-CORE-01# show ip dhcp pool', color: '#38bdf8' },
    {
      text: state.dhcpActive
        ? '  [OK] Pool KLIEN 192.168.10.0/24 ACTIVE'
        : '  [ERR] DHCP Pool offline — Setting Internet / CLI',
      color: state.dhcpActive ? '#34d399' : '#f87171',
    },
    { text: '', color: '#94a3b8' },
    {
      text: state.victory
        ? 'SW-CORE-01# Seluruh 10 ruangan terselesaikan.'
        : 'SW-CORE-01(config)# _  [Klik meja / Setting Internet]',
      color: state.victory ? '#34d399' : '#e2e8f0',
    },
  ];

  ctx.font = '500 16px "JetBrains Mono", monospace';
  lines.forEach((line, idx) => {
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, 44, 108 + idx * 35);
  });

  ctx.fillStyle = '#0f1621';
  ctx.fillRect(636, 68, 364, 480);
  ctx.strokeStyle = '#1e293b';
  ctx.strokeRect(636, 68, 364, 480);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('STUDI KASUS 10 RUANGAN', 660, 108);

  const items = [
    {
      label: 'PC-01 & PC-02 (R.07/08)',
      done: state.port1Connected && state.port2Connected,
      detail: `${(state.port1Connected ? 1 : 0) + (state.port2Connected ? 1 : 0)}/2 terpasang`,
    },
    {
      label: 'Kabel Koridor (Koridor)',
      done: state.cablesTidied,
      detail: state.cablesTidied ? 'Rapi di tray' : 'Belum dirapikan',
    },
    {
      label: 'Cek Rak Server (R.01)',
      done: Boolean(state.rackChecked),
      detail: state.rackChecked ? 'Uplink OK' : 'Klik Rak Server',
    },
    {
      label: 'DHCP Server (R.02)',
      done: state.dhcpActive,
      detail: state.dhcpActive ? '192.168.10.0/24' : 'Ketik "dhcp"',
    },
  ];

  items.forEach((item, idx) => {
    const y = 145 + idx * 92;
    ctx.fillStyle = item.done ? 'rgba(16, 185, 129, 0.12)' : 'rgba(30, 41, 59, 0.45)';
    ctx.fillRect(660, y, 316, 74);
    ctx.strokeStyle = item.done ? '#10b981' : '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(660, y, 316, 74);

    ctx.fillStyle = item.done ? '#34d399' : '#e2e8f0';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${item.done ? '✓' : '○'}  ${item.label}`, 678, y + 30);

    ctx.fillStyle = item.done ? '#6ee7b7' : '#94a3b8';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(item.detail, 678, y + 55);
  });
}

export type EmployeeScreenTheme =
  | 'no_internet'
  | 'bsod'
  | 'installing_os'
  | 'wifi_disabled'
  | 'no_cable'
  | 'online';

export function drawEmployeeScreen(
  canvas: HTMLCanvasElement,
  opts: {
    theme: EmployeeScreenTheme;
    title: string;
    subtitle: string;
    detail: string;
  }
): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const palettes: Record<
    EmployeeScreenTheme,
    { bg: string; header: string; accent: string; badge: string; text: string }
  > = {
    no_internet: {
      bg: '#1c1215',
      header: '#3b151c',
      accent: '#fb7185',
      badge: 'NO INTERNET',
      text: '#fecdd3',
    },
    bsod: {
      bg: '#0c3b82',
      header: '#124ca3',
      accent: '#93c5fd',
      badge: 'WINDOWS RECOVERY',
      text: '#eff6ff',
    },
    installing_os: {
      bg: '#0d223d',
      header: '#123159',
      accent: '#38bdf8',
      badge: 'WINDOWS SETUP',
      text: '#e0f2fe',
    },
    wifi_disabled: {
      bg: '#231a0d',
      header: '#3d2c12',
      accent: '#fbbf24',
      badge: 'ADAPTER OFF',
      text: '#fef3c7',
    },
    no_cable: {
      bg: '#1e1318',
      header: '#381822',
      accent: '#f87171',
      badge: 'CABLE UNPLUGGED',
      text: '#fee2e2',
    },
    online: {
      bg: '#08261e',
      header: '#0d3b2e',
      accent: '#34d399',
      badge: 'ONLINE · OK',
      text: '#d1fae5',
    },
  };

  const p = palettes[opts.theme];

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = p.header;
  ctx.fillRect(0, 0, w, 58);

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.fillStyle = p.accent;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(p.badge, 24, 38);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(opts.title, 24, 115);

  ctx.fillStyle = p.text;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(opts.subtitle, 24, 162);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(opts.detail, 24, 212);

  // Subtle status progress/signal bar at bottom
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(24, h - 42, w - 48, 12);
  ctx.fillStyle = p.accent;
  ctx.fillRect(
    24,
    h - 42,
    opts.theme === 'online' ? w - 48 : opts.theme === 'installing_os' ? (w - 48) * 0.68 : 96,
    12
  );
}

export type DesktopDisplayPreset =
  | 'noc_dashboard'
  | 'lab_topology'
  | 'meeting_slides'
  | 'code_editor'
  | 'spreadsheet'
  | 'ticket_portal'
  | 'wifi_analyzer'
  | 'exec_dashboard'
  | 'exec_docs';

export function createDesktopDisplayTexture(
  preset: DesktopDisplayPreset,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const isLight =
    preset === 'spreadsheet' ||
    preset === 'meeting_slides' ||
    preset === 'ticket_portal' ||
    preset === 'exec_docs';

  // OS Desktop Background
  ctx.fillStyle = isLight ? '#f1f5f9' : '#0b1220';
  ctx.fillRect(0, 0, w, h);

  // Top App Window Titlebar
  ctx.fillStyle = isLight ? '#e2e8f0' : '#162033';
  ctx.fillRect(0, 0, w, 30);

  // Window traffic-light dots
  const dotCols = ['#ef4444', '#f59e0b', '#10b981'];
  dotCols.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(16 + i * 16, 15, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bottom Taskbar
  ctx.fillStyle = isLight ? '#cbd5e1' : '#070c16';
  ctx.fillRect(0, h - 24, w, 24);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 0 ? '#0284c7' : isLight ? '#64748b' : '#334155';
    ctx.fillRect(14 + i * 24, h - 18, 14, 12);
  }
  ctx.fillStyle = isLight ? '#334155' : '#94a3b8';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('10:42 WIB', w - 12, h - 8);
  ctx.textAlign = 'left';

  const drawWindowTitle = (title: string) => {
    ctx.fillStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(title, 72, 19);
  };

  if (preset === 'noc_dashboard') {
    drawWindowTitle('NetOps Monitor · Traffic & Ping');
    // Left sidebar
    ctx.fillStyle = '#111a2e';
    ctx.fillRect(0, 30, 108, h - 54);
    ['Overview', 'Core Switch', 'VLAN 10/20', 'Latency', 'Alerts (0)'].forEach((item, idx) => {
      ctx.fillStyle = idx === 0 ? '#0284c7' : 'transparent';
      ctx.fillRect(8, 42 + idx * 32, 92, 24);
      ctx.fillStyle = idx === 0 ? '#ffffff' : '#94a3b8';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item, 16, 58 + idx * 32);
    });

    // Live Throughput Chart
    ctx.fillStyle = '#131f36';
    ctx.fillRect(122, 42, 374, 108);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(122, 42, 374, 108);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('RX/TX BANDWIDTH  ·  842 Mbps', 134, 62);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const pts = [125, 118, 95, 108, 84, 92, 78, 88, 72, 80, 74, 68];
    pts.forEach((py, idx) => {
      const px = 136 + idx * 31;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((py, idx) => {
      const px = 136 + idx * 31;
      const y2 = py + 18 + (idx % 2) * 5;
      if (idx === 0) ctx.moveTo(px, y2);
      else ctx.lineTo(px, y2);
    });
    ctx.stroke();

    // Bottom Terminal Log
    ctx.fillStyle = '#09101d';
    ctx.fillRect(122, 162, 374, 90);
    ctx.font = '500 11px "JetBrains Mono", monospace';
    [
      { t: '[OK] gw-core-01 ping 1.1.1.1 time=1.2ms', c: '#34d399' },
      { t: '[OK] Gi0/1-24 trunk active · 0 drops', c: '#38bdf8' },
      { t: '[INFO] DHCP lease pool 72% allocated', c: '#cbd5e1' },
    ].forEach((l, idx) => {
      ctx.fillStyle = l.c;
      ctx.fillText(l.t, 134, 186 + idx * 24);
    });
  } else if (preset === 'lab_topology') {
    drawWindowTitle('OTDR Fiber & Cable Tester v4.2');
    // Node Topology Map
    ctx.fillStyle = '#111b2e';
    ctx.fillRect(14, 42, 286, 208);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(14, 42, 286, 208);

    const nodes = [
      { x: 64, y: 92, label: 'OLT-01', col: '#a78bfa' },
      { x: 160, y: 92, label: 'ODP-A', col: '#38bdf8' },
      { x: 250, y: 92, label: 'PATCH', col: '#34d399' },
      { x: 112, y: 185, label: 'UTP-A', col: '#fbbf24' },
      { x: 210, y: 185, label: 'UTP-B', col: '#34d399' },
    ];
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 92);
    ctx.lineTo(250, 92);
    ctx.moveTo(160, 92);
    ctx.lineTo(112, 185);
    ctx.moveTo(160, 92);
    ctx.lineTo(210, 185);
    ctx.stroke();

    nodes.forEach((n) => {
      ctx.fillStyle = n.col;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 30);
    });
    ctx.textAlign = 'left';

    // Right Wiremap Test Panel
    ctx.fillStyle = '#141f35';
    ctx.fillRect(312, 42, 184, 208);
    ctx.fillStyle = '#a78bfa';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('CAT6 WIREMAP', 324, 66);
    for (let p = 1; p <= 8; p++) {
      const py = 78 + p * 19;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`PIN ${p}`, 324, py);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(374, py - 9, 70, 8);
      ctx.fillText('PASS', 452, py);
    }
  } else if (preset === 'meeting_slides') {
    drawWindowTitle('Presentasi_Infrastruktur_Q4.pptx');
    // Left thumbnail strip
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 30, 108, h - 54);
    for (let s = 0; s < 4; s++) {
      ctx.fillStyle = s === 1 ? '#ffffff' : '#f8fafc';
      ctx.fillRect(12, 42 + s * 50, 84, 42);
      ctx.strokeStyle = s === 1 ? '#0284c7' : '#cbd5e1';
      ctx.lineWidth = s === 1 ? 2.5 : 1;
      ctx.strokeRect(12, 42 + s * 50, 84, 42);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 9px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Slide ${s + 1}`, 20, 66 + s * 50);
    }

    // Active Main Slide Canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(124, 44, 372, 204);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(124, 44, 372, 204);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Upgrade Backbone & Wi-Fi 6E', 144, 76);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(144, 86, 86, 4);

    // Slide Bar Chart
    const bars = [
      { h: 52, col: '#38bdf8', lbl: 'Q1' },
      { h: 74, col: '#0284c7', lbl: 'Q2' },
      { h: 92, col: '#10b981', lbl: 'Q3' },
      { h: 108, col: '#059669', lbl: 'Q4' },
    ];
    bars.forEach((b, idx) => {
      const bx = 158 + idx * 46;
      ctx.fillStyle = b.col;
      ctx.fillRect(bx, 212 - b.h, 28, b.h);
      ctx.fillStyle = '#475569';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(b.lbl, bx + 5, 228);
    });

    // Slide Bullet Notes
    ctx.fillStyle = '#334155';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ['• Uptime 99.94%', '• VLAN Terisolasi', '• Dual-Band AP'].forEach((b, idx) => {
      ctx.fillText(b, 356, 134 + idx * 28);
    });
  } else if (preset === 'code_editor') {
    drawWindowTitle('network-config.ts — VS Code');
    // File Explorer Sidebar
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 30, 118, h - 54);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText('EXPLORER', 12, 48);
    ['vlanConfig.ts', 'dhcpPool.ts', 'firewall.yml', 'routes.json', 'monitor.tsx'].forEach((f, idx) => {
      ctx.fillStyle = idx === 0 ? '#1e293b' : 'transparent';
      ctx.fillRect(4, 56 + idx * 24, 110, 20);
      ctx.fillStyle = idx === 0 ? '#38bdf8' : '#cbd5e1';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(f, 14, 70 + idx * 24);
    });

    // Code lines with syntax highlight blocks
    const codeRows = [
      ['#c084fc', 38, '#38bdf8', 78, '#fbbf24', 56],
      ['#94a3b8', 24, '#34d399', 110, '#e2e8f0', 42],
      ['#38bdf8', 54, '#f472b6', 68, '#a7f3d0', 76],
      ['#fbbf24', 44, '#e2e8f0', 96, '#38bdf8', 50],
      ['#34d399', 62, '#94a3b8', 82, '#c084fc', 44],
      ['#e2e8f0', 30, '#38bdf8', 114, '#fbbf24', 36],
    ];
    codeRows.forEach((row, rIdx) => {
      const y = 50 + rIdx * 21;
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(`${rIdx + 1}`, 128, y + 8);
      let cx = 148;
      for (let k = 0; k < row.length; k += 2) {
        ctx.fillStyle = row[k] as string;
        const bw = row[k + 1] as number;
        ctx.fillRect(cx, y, bw, 9);
        cx += bw + 10;
      }
    });

    // Bottom Terminal Panel
    ctx.fillStyle = '#070b13';
    ctx.fillRect(118, 184, w - 118, 80);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(118, 184, w - 118, 80);
    ctx.fillStyle = '#34d399';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('$ npm run net-check  ->  0 errors', 132, 210);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('✓ VLAN 10 & 20 synchronized', 132, 234);
  } else if (preset === 'spreadsheet') {
    drawWindowTitle('Inventaris_Aset_IT_2026.xlsx');
    // Toolbar
    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 30, w, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Data Aset  ·  Sheet 1: Workstation & IP', 14, 46);

    // Table Grid
    const cols = [16, 130, 260, 385, 496];
    const headers = ['HOSTNAME', 'IP ADDRESS', 'RUANGAN', 'STATUS'];
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(16, 66, 480, 26);
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    headers.forEach((hdr, i) => {
      ctx.fillText(hdr, cols[i] + 8, 83);
    });

    const rows = [
      ['PC-CL-01', '192.168.10.11', 'R.07 Klien', 'ONLINE', '#10b981'],
      ['PC-CL-02', '192.168.10.12', 'R.08 Klien', 'ONLINE', '#10b981'],
      ['PC-REC-1', '192.168.10.20', 'R.06 Resep', 'CHECK', '#f59e0b'],
      ['AP-WIFI1', '192.168.20.05', 'R.09 Wi-Fi', 'ONLINE', '#10b981'],
      ['NB-MEET1', '192.168.10.42', 'R.05 Rapat', 'ONLINE', '#10b981'],
    ];
    rows.forEach((r, idx) => {
      const y = 92 + idx * 31;
      ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
      ctx.fillRect(16, y, 480, 31);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(16, y, 480, 31);
      ctx.fillStyle = '#334155';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(r[0], cols[0] + 8, y + 20);
      ctx.fillText(r[1], cols[1] + 8, y + 20);
      ctx.fillText(r[2], cols[2] + 8, y + 20);
      ctx.fillStyle = r[4];
      ctx.fillRect(cols[3] + 8, y + 7, 74, 17);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(r[3], cols[3] + 22, y + 19);
    });
  } else if (preset === 'ticket_portal') {
    drawWindowTitle('Helpdesk IT · Antrean Tiket');
    // Left Queue Column
    const tickets = [
      { id: '#1042', title: 'Cek IP Gateway Divisi B', tag: 'OPEN', col: '#0284c7' },
      { id: '#1041', title: 'Reset Printer Ruang Rapat', tag: 'DONE', col: '#10b981' },
      { id: '#1040', title: 'Pasang Patch Cord Cat6', tag: 'PROG', col: '#f59e0b' },
    ];
    tickets.forEach((t, idx) => {
      const y = 44 + idx * 68;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(16, y, 250, 58);
      ctx.strokeStyle = idx === 0 ? '#0284c7' : '#cbd5e1';
      ctx.lineWidth = idx === 0 ? 2 : 1;
      ctx.strokeRect(16, y, 250, 58);

      ctx.fillStyle = t.col;
      ctx.fillRect(26, y + 10, 48, 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(t.tag, 35, y + 22);

      ctx.fillStyle = '#64748b';
      ctx.fillText(t.id, 84, y + 22);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(t.title, 26, y + 44);
    });

    // Right Ticket Detail Chat
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(280, 44, 216, 198);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(280, 44, 216, 198);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Detail Tiket #1042', 294, 70);

    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(294, 88, 172, 46);
    ctx.fillStyle = '#0369a1';
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Koneksi PC sudah dicek,', 302, 106);
    ctx.fillText('sedang verifikasi DHCP.', 302, 124);

    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(310, 148, 172, 42);
    ctx.fillStyle = '#047857';
    ctx.fillText('Siap, kabel sudah rapi.', 318, 173);
  } else if (preset === 'wifi_analyzer') {
    drawWindowTitle('Wi-Fi 6E RF Spectrum · R.09');
    // Spectrum Graph Box
    ctx.fillStyle = '#0f1a2e';
    ctx.fillRect(16, 42, 320, 152);
    ctx.strokeStyle = '#1e3a5f';
    ctx.strokeRect(16, 42, 320, 152);

    // Channel Bell Curves
    const curves = [
      { cx: 92, w: 58, h: 98, col: '#38bdf8', lbl: 'CH 36 (5G)' },
      { cx: 196, w: 64, h: 112, col: '#34d399', lbl: 'CH 149' },
      { cx: 280, w: 46, h: 74, col: '#fbbf24', lbl: 'CH 6' },
    ];
    curves.forEach((c) => {
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c.cx - c.w, 182);
      ctx.quadraticCurveTo(c.cx, 182 - c.h * 1.4, c.cx + c.w, 182);
      ctx.stroke();

      ctx.fillStyle = c.col;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.lbl, c.cx, 182 - c.h * 0.72);
    });
    ctx.textAlign = 'left';

    // PoE Power Budget & RSSI Side Panel
    ctx.fillStyle = '#132038';
    ctx.fillRect(348, 42, 148, 208);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('POE+ SWITCH', 360, 66);
    [
      { k: 'RSSI', v: '-46 dBm', c: '#34d399' },
      { k: 'PoE Load', v: '48.2 W', c: '#fbbf24' },
      { k: 'Clients', v: '24 Active', c: '#38bdf8' },
      { k: 'Channel', v: '80 MHz', c: '#e2e8f0' },
    ].forEach((m, i) => {
      const y = 98 + i * 38;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(m.k, 360, y);
      ctx.fillStyle = m.c;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(m.v, 360, y + 16);
    });

    // Bottom Status Strip
    ctx.fillStyle = '#132038';
    ctx.fillRect(16, 204, 320, 46);
    ctx.fillStyle = '#34d399';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('SSID: NetOps-Office-5G · WPA3-Enterprise', 28, 231);
  } else if (preset === 'exec_dashboard') {
    drawWindowTitle('Executive KPI · PT. NetOps Nusantara');
    // Top 3 Metric Cards
    const cards = [
      { label: 'SLA UPTIME', val: '99.94%', col: '#34d399' },
      { label: 'PROYEK AKTIF', val: '12 Unit', col: '#38bdf8' },
      { label: 'EFISIENSI IT', val: '+18.4%', col: '#fbbf24' },
    ];
    cards.forEach((c, idx) => {
      const cx = 16 + idx * 162;
      ctx.fillStyle = '#151e30';
      ctx.fillRect(cx, 42, 152, 68);
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx, 42, 152, 68);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(c.label, cx + 12, 64);
      ctx.fillStyle = c.col;
      ctx.font = '700 20px "Chakra Petch", sans-serif';
      ctx.fillText(c.val, cx + 12, 92);
    });

    // Lower Trend Line & Donut Chart
    ctx.fillStyle = '#151e30';
    ctx.fillRect(16, 122, 304, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Performa Operasional Tahunan', 28, 144);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    [224, 212, 205, 192, 184, 174, 162, 154].forEach((py, idx) => {
      const px = 32 + idx * 38;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Right Donut Gauge
    ctx.fillStyle = '#151e30';
    ctx.fillRect(332, 122, 164, 130);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(414, 186, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#b6a36e';
    ctx.beginPath();
    ctx.arc(414, 186, 36, -Math.PI / 2, Math.PI * 1.15);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('86%', 414, 191);
    ctx.textAlign = 'left';
  } else {
    // exec_docs
    drawWindowTitle('Laporan_Direksi_Q4.pdf & Agenda');
    // Document Page Preview
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 42, 280, 208);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(18, 42, 280, 208);
    ctx.fillStyle = '#b6a36e';
    ctx.fillRect(34, 58, 248, 6);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Ringkasan Audit Infrastruktur', 34, 86);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#94a3b8' : '#cbd5e1';
      ctx.fillRect(34, 106 + i * 18, i === 5 ? 160 : 238, 7);
    }
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(34, 214, 238, 24);
    ctx.fillStyle = '#047857';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText('STATUS: SIAP DITANDATANGANI', 44, 230);

    // Right Agenda Widget
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(310, 42, 186, 208);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(310, 42, 186, 208);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Jadwal Direktur', 324, 68);
    [
      { t: '09:30 Brief NOC', c: '#0284c7' },
      { t: '11:00 Review SLA', c: '#10b981' },
      { t: '14:00 Rapat R.05', c: '#b6a36e' },
      { t: '16:00 TTD Laporan', c: '#f59e0b' },
    ].forEach((ag, idx) => {
      const y = 86 + idx * 38;
      ctx.fillStyle = ag.c;
      ctx.fillRect(324, y, 5, 24);
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(ag.t, 338, y + 16);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBatikFabricTexture(variant: 'sogan' | 'indigo' | 'emerald'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const palette =
    variant === 'sogan'
      ? { bg: '#4a2614', stripe: '#703d1f', motif: '#e3b974', dot: '#fff4da' }
      : variant === 'indigo'
        ? { bg: '#1b2d4d', stripe: '#2a4573', motif: '#d9c39e', dot: '#f8fafc' }
        : { bg: '#153b31', stripe: '#1e5446', motif: '#e2c07d', dot: '#f4f1de' };

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal Parang-inspired rhythmic bands
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-Math.PI / 4);
  for (let y = -260; y <= 260; y += 36) {
    ctx.fillStyle = palette.stripe;
    ctx.fillRect(-260, y, 520, 14);
    ctx.strokeStyle = palette.motif;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = -240; x <= 240; x += 28) {
      ctx.moveTo(x, y + 7);
      ctx.quadraticCurveTo(x + 7, y - 4, x + 14, y + 7);
      ctx.quadraticCurveTo(x + 21, y + 18, x + 28, y + 7);
    }
    ctx.stroke();

    // Kawung/cecek diamond dots between stripes
    for (let x = -226; x <= 240; x += 28) {
      ctx.fillStyle = palette.motif;
      ctx.beginPath();
      ctx.moveTo(x, y + 20);
      ctx.lineTo(x + 6, y + 25);
      ctx.lineTo(x, y + 30);
      ctx.lineTo(x - 6, y + 25);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = palette.dot;
      ctx.beginPath();
      ctx.arc(x, y + 25, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  return tex;
}

export function createLivingTvShowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;

  // Cozy animated-style scenic cinema / travel show backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, 195);
  sky.addColorStop(0, '#1e3a8a');
  sky.addColorStop(0.55, '#f97316');
  sky.addColorStop(1, '#fde68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 288);

  // Glowing sunset sun
  ctx.fillStyle = '#fff7d6';
  ctx.beginPath();
  ctx.arc(348, 122, 34, 0, Math.PI * 2);
  ctx.fill();

  // Layered distant Merapi silhouette
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(0, 196);
  ctx.lineTo(130, 118);
  ctx.lineTo(240, 178);
  ctx.lineTo(360, 128);
  ctx.lineTo(512, 186);
  ctx.lineTo(512, 288);
  ctx.lineTo(0, 288);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(0, 224);
  ctx.quadraticCurveTo(150, 168, 290, 212);
  ctx.quadraticCurveTo(410, 182, 512, 218);
  ctx.lineTo(512, 288);
  ctx.lineTo(0, 288);
  ctx.closePath();
  ctx.fill();

  // Subtle cozy channel title overlay at bottom
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(18, 224, 248, 42);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(18, 224, 5, 42);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SOLO CHILL TV · SENJA', 32, 244);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Musik Lofi & Wisata Jawa Tengah', 32, 259);

  // Corner HD live pill
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(430, 18, 62, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('LIVE HD', 440, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
