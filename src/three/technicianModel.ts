import * as THREE from 'three';
import {
  DEFAULT_TECHNICIAN_APPEARANCE,
  TECHNICIAN_COLORWAYS,
  TECHNICIAN_HAIR_COLORS,
  TechnicianAppearance,
} from '../types/game';
import { buildHumanCharacter, OfficeOutfitStyle } from './humanCharacterBuilder';

export interface DetailedTechnicianRig {
  group: THREE.Group;
  shadow: THREE.Mesh;
  hips: THREE.Group;
  pelvis: THREE.Mesh;
  hasSkirt: boolean;
  torso: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  headGroup: THREE.Group;
  heldCableGroup: THREE.Group;
  heldFoodGroup: THREE.Group;
  heldDrinkGroup: THREE.Group;
  sleepZzzGroup: THREE.Group;
}

function createSleepZzzSprite(char: string, sizePx: number, opacity: number): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.font = `800 ${sizePx}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeText(char, 32, 34);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText(char, 32, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthTest: false,
  });
  return new THREE.Sprite(mat);
}

export function buildDetailedTechnician(
  appearance: TechnicianAppearance = DEFAULT_TECHNICIAN_APPEARANCE
): DetailedTechnicianRig {
  const palette =
    TECHNICIAN_COLORWAYS.find((c) => c.id === appearance.colorway) ?? TECHNICIAN_COLORWAYS[0];
  const hairPalette =
    TECHNICIAN_HAIR_COLORS.find((h) => h.id === appearance.hairColor) ?? TECHNICIAN_HAIR_COLORS[0];
  const isFemale = appearance.gender === 'female';

  const outfitMap: Record<TechnicianAppearance['outfit'], OfficeOutfitStyle> = {
    tech_jacket: 'tech_jacket',
    street_hoodie: 'street_hoodie',
    smart_vest: 'smart_vest',
    suit_tie: 'suit_tie',
    blazer_blouse: 'blazer_blouse',
  };

  // For female character in suit_tie or blazer_blouse, allow tailored skirt or trousers
  const useSkirt = isFemale && appearance.skirt;

  // Contrast inner shirt for hoodie vs crisp light shirt for tailored looks
  const innerShirtHex =
    appearance.outfit === 'street_hoodie' ? 0xe2e8f0 : palette.shirtHex;

  const human = buildHumanCharacter({
    skinHex: isFemale ? 0xf9d8be : 0xf5cca8,
    hairHex: hairPalette.hex,
    shirtHex: innerShirtHex,
    overshirtHex: palette.outerHex,
    tieHex: palette.tieOrAccentHex,
    accentHex: palette.tieOrAccentHex,
    pantsHex: palette.pantsHex,
    shoeHex: palette.shoeHex,
    hairStyle: appearance.hairStyle,
    outfitStyle: outfitMap[appearance.outfit],
    female: isFemale,
    skirt: useSkirt,
    earrings: isFemale,
    idBadgeHex: palette.badgeHex,
    idRoleLabel: 'IT LEAD',
    glasses: appearance.glasses,
    headset: appearance.headset,
    watch: true,
    lanyard: appearance.outfit !== 'blazer_blouse',
    irisHex: '#2b1712',
    lipHex: isFemale ? '#e6584f' : '#a45b48',
    browStyle: isFemale ? 'arched' : 'straight',
    expression: 'warm_smile',
    beautyMark: false,
    jawScale: isFemale ? 0.96 : 0.94,
    seated: false,
  });

  // Soft ground contact shadow under feet
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 24),
    new THREE.MeshBasicMaterial({
      color: 0x090d14,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  human.group.add(shadow);

  // Carried Cat6 Cable Spool & RJ45 Plug in Right Hand
  const heldCableGroup = new THREE.Group();
  heldCableGroup.visible = false;

  const cableCoil = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.014, 8, 22),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.44 })
  );
  cableCoil.rotation.y = Math.PI / 2;
  heldCableGroup.add(cableCoil);

  const plugHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.02, 0.036),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
  );
  plugHead.position.set(0, 0.03, 0.08);
  heldCableGroup.add(plugHead);
  human.heldAnchor.add(heldCableGroup);

  // Held Food Snack / Pastry Plate for Eating Animation
  const heldFoodGroup = new THREE.Group();
  heldFoodGroup.visible = false;
  const foodPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.062, 0.014, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 })
  );
  const foodBun = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.62 })
  );
  foodBun.scale.set(1.25, 0.72, 0.9);
  foodBun.position.set(0, 0.024, 0);
  const foodBerry = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
  );
  foodBerry.position.set(0.026, 0.03, 0.018);
  heldFoodGroup.add(foodPlate, foodBun, foodBerry);
  human.heldAnchor.add(heldFoodGroup);

  // Held Ceramic Mug / Tumbler for Drinking Animation
  const heldDrinkGroup = new THREE.Group();
  heldDrinkGroup.visible = false;
  const mugCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.031, 0.095, 14),
    new THREE.MeshStandardMaterial({ color: 0xf2b5c4, roughness: 0.32 })
  );
  mugCup.position.set(0, 0.02, 0.01);
  const mugDrinkTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.033, 0.033, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.24 })
  );
  mugDrinkTop.position.set(0, 0.064, 0.01);
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.038, 0.02, 0.01);
  heldDrinkGroup.add(mugCup, mugDrinkTop, mugHandle);
  human.heldAnchor.add(heldDrinkGroup);

  // Floating Zzz Group shown while sleeping
  const sleepZzzGroup = new THREE.Group();
  sleepZzzGroup.visible = false;
  const z1 = createSleepZzzSprite('Z', 36, 0.92);
  z1.scale.set(0.24, 0.24, 1);
  const z2 = createSleepZzzSprite('z', 30, 0.8);
  z2.scale.set(0.19, 0.19, 1);
  const z3 = createSleepZzzSprite('z', 24, 0.68);
  z3.scale.set(0.15, 0.15, 1);
  sleepZzzGroup.add(z1, z2, z3);
  human.group.add(sleepZzzGroup);

  return {
    group: human.group,
    shadow,
    hips: human.hips,
    pelvis: human.pelvis,
    hasSkirt: human.hasSkirt,
    torso: human.torso,
    leftLeg: human.leftLeg!,
    leftShin: human.leftShin!,
    rightLeg: human.rightLeg!,
    rightShin: human.rightShin!,
    leftArm: human.leftArm,
    leftForearm: human.leftForearm,
    rightArm: human.rightArm,
    rightForearm: human.rightForearm,
    headGroup: human.headGroup,
    heldCableGroup,
    heldFoodGroup,
    heldDrinkGroup,
    sleepZzzGroup,
  };
}
