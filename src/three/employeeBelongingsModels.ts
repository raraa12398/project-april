import * as THREE from 'three';

export type WorkBagKind = 'backpack' | 'briefcase' | 'tote';

export interface SmartphoneOptions {
  caseColor?: number;
  screenColor?: number;
  onStand?: boolean;
  standColor?: number;
}

export function buildSmartphoneProp(options: SmartphoneOptions = {}): THREE.Group {
  const {
    caseColor = 0x1e293b,
    screenColor = 0x38bdf8,
    onStand = false,
    standColor = 0x475569,
  } = options;

  const group = new THREE.Group();
  const phoneGroup = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: caseColor,
    roughness: 0.35,
    metalness: 0.45,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x090d14,
    emissive: screenColor,
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.25,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.15,
    metalness: 0.8,
  });

  // Phone body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.009, 0.154), bodyMat);
  chassis.position.y = 0.0045;
  chassis.castShadow = true;
  phoneGroup.add(chassis);

  // Display glass on top
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), glassMat);
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = 0.0094;
  phoneGroup.add(screen);

  // Subtle status notification bar (top of screen)
  const notifBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.048, 0.016),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  notifBar.rotation.x = -Math.PI / 2;
  notifBar.position.set(0, 0.0097, -0.044);
  phoneGroup.add(notifBar);

  // Mid screen message/dashboard card
  const appCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.052, 0.036),
    new THREE.MeshBasicMaterial({ color: screenColor })
  );
  appCard.rotation.x = -Math.PI / 2;
  appCard.position.set(0, 0.0096, -0.004);
  phoneGroup.add(appCard);

  // Bottom navigation / dock bar (bottom edge closest to user)
  const dockBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.038, 0.006),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  dockBar.rotation.x = -Math.PI / 2;
  dockBar.position.set(0, 0.0097, 0.054);
  phoneGroup.add(dockBar);

  // Rear camera bump (visible on stand or angled)
  const camIsland = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.003, 0.028), lensMat);
  camIsland.position.set(-0.018, -0.001, -0.052);
  phoneGroup.add(camIsland);

  if (onStand) {
    const standMat = new THREE.MeshStandardMaterial({
      color: standColor,
      roughness: 0.38,
      metalness: 0.6,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.008, 0.082), standMat);
    base.position.set(0, 0.004, 0);
    base.castShadow = true;

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.068, 0.01), standMat);
    neck.position.set(0, 0.038, -0.016);
    neck.rotation.x = 0.25;

    const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.01, 0.018), standMat);
    cradle.position.set(0, 0.024, 0.012);

    phoneGroup.rotation.x = Math.PI / 2 - 0.35;
    phoneGroup.position.set(0, 0.088, 0.002);
    group.add(base, neck, cradle, phoneGroup);
  } else {
    group.add(phoneGroup);
  }

  return group;
}

export interface TumblerOptions {
  bodyColor?: number;
  lidColor?: number;
  withStraw?: boolean;
  withHandle?: boolean;
}

export function buildTumblerProp(options: TumblerOptions = {}): THREE.Group {
  const {
    bodyColor = 0x0f766e,
    lidColor = 0x1e293b,
    withStraw = true,
    withHandle = false,
  } = options;

  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.36,
    metalness: 0.25,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  });
  const lidMat = new THREE.MeshStandardMaterial({
    color: lidColor,
    roughness: 0.45,
    metalness: 0.15,
  });

  // Lower tapered base (fits car/desk cup holders)
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.06, 14), bodyMat);
  lower.position.y = 0.03;
  lower.castShadow = true;

  // Main insulated body
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.04, 0.132, 14), bodyMat);
  upper.position.y = 0.126;
  upper.castShadow = true;

  // Brushed stainless steel top collar
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.0435, 0.016, 14), steelMat);
  rim.position.y = 0.198;

  // Lid cap
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.016, 14), lidMat);
  lid.position.y = 0.212;
  lid.castShadow = true;

  group.add(lower, upper, rim, lid);

  if (withStraw) {
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.055, 8), steelMat);
    straw.position.set(0.01, 0.242, 0);
    straw.rotation.z = -0.14;
    group.add(straw);
  } else {
    // Flip carry loop
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 12, Math.PI), lidMat);
    loop.position.set(0, 0.22, 0);
    group.add(loop);
  }

  if (withHandle) {
    const handleMat = bodyMat;
    const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.012, 0.014), handleMat);
    hTop.position.set(0.052, 0.165, 0);
    const hVert = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.088, 0.014), handleMat);
    hVert.position.set(0.066, 0.125, 0);
    const hBot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.012, 0.014), handleMat);
    hBot.position.set(0.052, 0.085, 0);
    group.add(hTop, hVert, hBot);
  }

  return group;
}

export interface WorkBagOptions {
  kind?: WorkBagKind;
  colorHex?: number;
  accentHex?: number;
}

export function buildWorkBagProp(options: WorkBagOptions = {}): THREE.Group {
  const {
    kind = 'backpack',
    colorHex = 0x334155,
    accentHex = 0x0f172a,
  } = options;

  const group = new THREE.Group();
  const mainMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.72,
    metalness: 0.06,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.55,
    metalness: 0.25,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.25,
    metalness: 0.85,
  });

  if (kind === 'briefcase') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.105), mainMat);
    body.position.y = 0.135;
    body.castShadow = true;

    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.386, 0.125, 0.014), trimMat);
    flap.position.set(0, 0.198, 0.056);
    flap.castShadow = true;

    for (const bx of [-0.1, 0.1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.145, 0.018), trimMat);
      strap.position.set(bx, 0.165, 0.057);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.022), metalMat);
      clasp.position.set(bx, 0.125, 0.059);
      group.add(strap, clasp);
    }

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 6, 12, Math.PI), trimMat);
    handle.position.set(0, 0.265, 0);

    // Side feet
    for (const fx of [-0.15, 0.15]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.095), trimMat);
      foot.position.set(fx, 0.005, 0);
      group.add(foot);
    }

    group.add(body, flap, handle);
    return group;
  }

  if (kind === 'tote') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.155, 0.27, 4),
      mainMat
    );
    body.rotation.y = Math.PI / 4;
    body.scale.set(1.22, 1, 0.56);
    body.position.y = 0.14;
    body.castShadow = true;

    // Top trim band
    const topBand = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.026, 0.14), trimMat);
    topBand.position.y = 0.268;

    // Front pocket
    const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.014), trimMat);
    frontPocket.position.set(0, 0.135, 0.072);

    // Dual arched shoulder handles
    for (const sz of [-0.055, 0.055]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0085, 6, 14, Math.PI), trimMat);
      strap.position.set(0, 0.275, sz);
      group.add(strap);
    }

    group.add(body, topBand, frontPocket);
    return group;
  }

  // Default: Backpack
  const mainPack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.39, 0.16), mainMat);
  mainPack.position.y = 0.2;
  mainPack.castShadow = true;

  // Rounded top hood
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.30, 10), mainMat);
  hood.rotation.z = Math.PI / 2;
  hood.position.set(0, 0.38, 0);
  hood.castShadow = true;

  // Front zip pocket
  const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.048), trimMat);
  frontPocket.position.set(0, 0.14, 0.095);
  frontPocket.castShadow = true;

  // Zipper accent bar
  const zipLine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.012), metalMat);
  zipLine.position.set(0, 0.225, 0.12);

  // Side bottle mesh pocket
  const sidePocket = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.13, 10), trimMat);
  sidePocket.position.set(0.16, 0.1, 0);

  // Top grab handle
  const grabHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12, Math.PI), trimMat);
  grabHandle.position.set(0, 0.45, -0.02);

  // Dual padded back straps
  for (const sx of [-0.078, 0.078]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.29, 0.018), trimMat);
    strap.position.set(sx, 0.21, -0.088);
    strap.rotation.x = 0.08;
    group.add(strap);
  }

  group.add(mainPack, hood, frontPocket, zipLine, sidePocket, grabHandle);
  return group;
}

export function buildDeskNotebookAndPen(coverHex = 0x1e3a8a): THREE.Group {
  const group = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.65 });
  const pagesMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
  const penMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 });
  const clipMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.85 });

  const coverBot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.004, 0.22), coverMat);
  coverBot.position.y = 0.002;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.012, 0.212), pagesMat);
  pages.position.y = 0.01;
  const coverTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.004, 0.22), coverMat);
  coverTop.position.y = 0.018;
  coverTop.castShadow = true;

  // Pen resting diagonally on top
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0042, 0.145, 8), penMat);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.42;
  pen.position.set(0.01, 0.0245, 0);

  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.0042, 0.014, 8), clipMat);
  penTip.rotation.z = -Math.PI / 2;
  penTip.rotation.y = 0.42;
  penTip.position.set(0.078, 0.0245, -0.03);

  group.add(coverBot, pages, coverTop, pen, penTip);
  return group;
}

export function buildMouseAndPad(padHex = 0x1e293b): THREE.Group {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.004, 0.19),
    new THREE.MeshStandardMaterial({ color: padHex, roughness: 0.88 })
  );
  pad.position.y = 0.002;

  const mouseBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.2 })
  );
  mouseBody.scale.set(0.85, 0.65, 1.38);
  mouseBody.position.set(0, 0.005, 0);
  mouseBody.castShadow = true;

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.006, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.7 })
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.024, -0.022);

  group.add(pad, mouseBody, wheel);
  return group;
}

export function buildEarbudsCase(colorHex = 0xf8fafc): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.25,
    metalness: 0.15,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.024, 0.046), mat);
  body.position.y = 0.012;
  body.castShadow = true;
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.002, 0.047),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 })
  );
  seam.position.y = 0.017;
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, 0.003, 0.003),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  led.position.set(0, 0.012, 0.024);
  group.add(body, seam, led);
  return group;
}

export function buildHeadphonesProp(colorHex = 0x1e293b): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, metalness: 0.3 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.01, 6, 16, Math.PI), mat);
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.028, 0);

  for (const sx of [-0.088, 0.088]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), mat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx, 0.022, 0.02);
    cup.castShadow = true;
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.014, 12), padMat);
    cushion.rotation.z = Math.PI / 2;
    cushion.position.set(sx > 0 ? sx - 0.012 : sx + 0.012, 0.022, 0.02);
    group.add(cup, cushion);
  }

  group.add(band);
  return group;
}

export function buildBentoLunchBox(boxColor = 0xf59e0b, lidColor = 0xf8fafc): THREE.Group {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.45 });
  const lidMat = new THREE.MeshStandardMaterial({ color: lidColor, roughness: 0.35 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.044, 0.115), boxMat);
  tier1.position.y = 0.022;
  tier1.castShadow = true;
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.038, 0.11), lidMat);
  tier2.position.y = 0.063;
  tier2.castShadow = true;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.012, 0.116), boxMat);
  topCap.position.y = 0.086;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.12), strapMat);
  band.position.y = 0.048;

  group.add(tier1, tier2, topCap, band);
  return group;
}

export function buildIdLanyardProp(strapColor = 0x0284c7): THREE.Group {
  const group = new THREE.Group();
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.005, 6, 16),
    new THREE.MeshStandardMaterial({ color: strapColor, roughness: 0.65 })
  );
  strap.rotation.x = Math.PI / 2;
  strap.scale.set(0.8, 1.35, 1);
  strap.position.set(0, 0.005, -0.025);

  const badgeHolder = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.004, 0.084),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  badgeHolder.position.set(0, 0.004, 0.058);

  const badgeHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.005, 0.018),
    new THREE.MeshStandardMaterial({ color: strapColor, roughness: 0.4 })
  );
  badgeHeader.position.set(0, 0.0045, 0.025);

  group.add(strap, badgeHolder, badgeHeader);
  return group;
}
