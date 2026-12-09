import * as THREE from 'three';

export interface PlayerScooterRig {
  group: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  steerGroup: THREE.Group;
  paintMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  interactTarget: THREE.Object3D;
  homePos: { x: number; z: number; rotY: number };
  label: string;
}

export function buildPlayerScooter(
  x = 23.15,
  z = 24.75,
  rotY = -0.35,
  options?: { bodyColor?: number; label?: string; index?: number }
): PlayerScooterRig {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  // Varied PBR materials (>= 0.25 roughness/metalness contrast between painted fairing, leather, tire, chrome)
  const paintMat = new THREE.MeshStandardMaterial({
    color: options?.bodyColor ?? 0x38bdf8, // vibrant sky-teal scooter body by default
    roughness: 0.24,
    metalness: 0.28,
  });
  const creamTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf8f3eb,
    roughness: 0.34,
    metalness: 0.08,
  });
  const darkFloorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.84,
    metalness: 0.08,
  });
  const seatLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x7c4a26,
    roughness: 0.62,
    metalness: 0.02,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.88,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.88,
    metalness: 0.04,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    emissive: 0xfef08a,
    emissiveIntensity: 0.45,
    roughness: 0.18,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.35,
    roughness: 0.28,
  });

  // 1. Primary Silhouette: Rear cowling body + step-through floorboard (facing -Z forward in local space)
  const sideProfile = new THREE.Shape();
  sideProfile.moveTo(-0.32, 0.22);
  sideProfile.lineTo(0.2, 0.22);
  sideProfile.lineTo(0.28, 0.45);
  sideProfile.lineTo(0.56, 0.62);
  sideProfile.lineTo(0.52, 0.72);
  sideProfile.lineTo(-0.08, 0.66);
  sideProfile.lineTo(-0.24, 0.34);
  sideProfile.lineTo(-0.32, 0.34);
  sideProfile.closePath();

  const bodyExtrude = new THREE.ExtrudeGeometry(sideProfile, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  bodyExtrude.translate(0, 0, -0.19);
  bodyExtrude.rotateY(-Math.PI / 2); // Align profile along local Z (-Z = front, +Z = rear seat)

  const rearBody = new THREE.Mesh(bodyExtrude, paintMat);
  rearBody.castShadow = true;
  rearBody.receiveShadow = true;
  group.add(rearBody);

  // Floorboard rubber deck
  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56), darkFloorMat);
  floorboard.position.set(0, 0.25, -0.1);
  floorboard.castShadow = true;
  group.add(floorboard);

  // Cream lower side panels
  for (const sx of [-0.21, 0.21]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.64), creamTrimMat);
    trim.position.set(sx, 0.48, 0.24);
    group.add(trim);
  }

  // 2. Ergonomic Stitched Saddle Seat + Chrome Rear Grab Rail
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.62), seatLeatherMat);
  seatBase.position.set(0, 0.72, 0.24);
  seatBase.castShadow = true;
  const seatBolster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.26), seatLeatherMat);
  seatBolster.position.set(0, 0.77, 0.42);
  const grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 16, Math.PI), chromeMat);
  grabRail.rotation.x = Math.PI / 2;
  grabRail.position.set(0, 0.74, 0.54);
  group.add(seatBase, seatBolster, grabRail);

  // 3. Exhaust Pipe & Heat Shield (right side)
  const exhaustBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.54, 10), darkFloorMat);
  exhaustBody.rotation.x = Math.PI / 2;
  exhaustBody.position.set(0.24, 0.25, 0.36);
  const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.08, 10), chromeMat);
  exhaustTip.rotation.x = Math.PI / 2;
  exhaustTip.position.set(0.24, 0.25, 0.66);
  group.add(exhaustBody, exhaustTip);

  // 4. Front Steering Assembly (Legshield, Stem, Handlebar, Mirrors, Headlamp)
  const steerGroup = new THREE.Group();
  steerGroup.position.set(0, 0, -0.44);

  const legShield = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.62, 0.14), paintMat);
  legShield.position.set(0, 0.64, 0.02);
  legShield.rotation.x = 0.22;
  legShield.castShadow = true;

  const frontFender = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    creamTrimMat
  );
  frontFender.rotation.z = Math.PI / 2;
  frontFender.position.set(0, 0.24, -0.02);

  const frontFork = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.54, 8), chromeMat);
  frontFork.position.set(0, 0.44, -0.02);
  frontFork.rotation.x = 0.2;

  const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.2), paintMat);
  cowl.position.set(0, 1.03, 0.06);
  cowl.castShadow = true;

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), chromeMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.04, 0.1);

  for (const sx of [-0.3, 0.3]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 8), darkFloorMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(sx, 1.04, 0.1);

    const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), chromeMat);
    mirrorStem.position.set(sx * 0.72, 1.13, 0.09);
    mirrorStem.rotation.z = sx > 0 ? -0.18 : 0.18;

    const mirrorHead = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.022, 12), chromeMat);
    mirrorHead.rotation.x = Math.PI / 2;
    mirrorHead.position.set(sx * 0.78, 1.21, 0.09);
    steerGroup.add(grip, mirrorStem, mirrorHead);
  }

  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), headlightMat);
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 1.03, -0.05);

  steerGroup.add(legShield, frontFender, frontFork, cowl, handlebar, headlight);
  group.add(steerGroup);

  // 5. Rear Taillight & Plate
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.04), taillightMat);
  taillight.position.set(0, 0.62, 0.6);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.015), darkFloorMat);
  plate.position.set(0, 0.44, 0.6);
  group.add(taillight, plate);

  // 6. Spinning Front & Rear Wheel Groups (r = 0.18m)
  const buildWheel = (wz: number): THREE.Group => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.18, wz);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 18), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.075, 12), chromeMat);
    rim.rotation.z = Math.PI / 2;
    const hubMark = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 0.025), darkFloorMat);
    wg.add(tire, rim, hubMark);
    return wg;
  };
  const frontWheel = buildWheel(-0.46);
  const rearWheel = buildWheel(0.42);
  group.add(frontWheel, rearWheel);

  // 7. Side Kickstand + Ground Contact Shadow
  const kickstand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 6), darkFloorMat);
  kickstand.position.set(-0.2, 0.11, 0.12);
  kickstand.rotation.z = -0.35;
  group.add(kickstand);

  // 8. Invisible Raycast Hitbox for clicking to mount/dismount
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.35, 1.45),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.set(0, 0.68, 0.02);
  hitbox.userData.scooterAction = true;
  hitbox.userData.scooterIndex = options?.index ?? 0;
  group.add(hitbox);

  return {
    group,
    frontWheel,
    rearWheel,
    steerGroup,
    paintMat,
    headlightMat,
    taillightMat,
    interactTarget: hitbox,
    homePos: { x, z, rotY },
    label: options?.label ?? 'Skuter Mbak IT',
  };
}
