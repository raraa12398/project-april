import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { sfx } from '../audio/sfx';
import {
  AnyDoorId,
  CameraAngleId,
  CharacterEmoteId,
  CharacterLifeAction,
  DEFAULT_INTERNET_SETTINGS,
  HomeActionInfo,
  HomeUpgradeState,
  HouseDoorId,
  InternetSettings,
  NearbyDoorInfo,
  NearbyNpcInfo,
  NearbySeatInfo,
  OFFICE_ROOMS,
  OfficeNpcId,
  RoomDoorId,
  RoomId,
  SupplySpotId,
  TECHNICIAN_COLORWAYS,
  TechnicianAppearance,
  TimeOfDayMode,
  TriggerableLifeAction,
  WeatherMode,
  WorkstationStats,
  WorkstationTargetId,
  WorkstationTargetInfo,
} from '../types/game';
import {
  BEDROOM_WALL_COLORS,
  DEFAULT_HOME_UPGRADES,
  SCOOTER_COLORS,
} from '../data/homeDecorCatalog';
import { isNpcTargetSolved, OFFICE_NPC_LIST, OFFICE_NPCS } from '../data/officeNpcs';
import {
  loadSavedPeoplePositionsTxt,
  parsePeoplePositionsTxt,
} from '../data/peoplePositions';
import { buildDetailedTechnician } from '../three/technicianModel';
import { buildOfficeBuilding } from '../three/officeBuildingModels';
import { buildOutdoorWorld } from '../three/outdoorWorldModels';
import { createBatikFabricTexture } from '../three/proceduralTextures';
import { buildFirstPersonArmRig } from '../three/workstationModels';
import {
  getLocalDelta,
  getLocalPointInRect,
  isElementInVirtualLandscape,
} from '../utils/landscapeCoords';

interface RoomDoorDef {
  id: RoomDoorId;
  x: number;
  z: number;
  label: string;
}

const ROOM_DOORS: RoomDoorDef[] = [
  { id: 'r01_server', x: -12, z: -1.3, label: 'Pintu Server Room (R.01)' },
  { id: 'r02_noc', x: -6, z: -1.3, label: 'Pintu Ruang NOC (R.02)' },
  { id: 'r03_storage', x: 0, z: -1.3, label: 'Pintu Gudang Kabel (R.03)' },
  { id: 'r05_meeting', x: 12, z: -1.3, label: 'Pintu Ruang Rapat (R.05)' },
  { id: 'r15_boss', x: 30, z: -1.3, label: 'Pintu Lapor ke Atasan (R.15)' },
];

const ROOM_DOOR_BY_ID: Record<RoomDoorId, RoomDoorDef> = Object.fromEntries(
  ROOM_DOORS.map((d) => [d.id, d])
) as Record<RoomDoorId, RoomDoorDef>;

const ROOM_DOOR_BY_X: Record<number, RoomDoorId> = {
  [-12]: 'r01_server',
  [-6]: 'r02_noc',
  [0]: 'r03_storage',
  [12]: 'r05_meeting',
  [30]: 'r15_boss',
};

interface HomeDoorDef {
  id: HouseDoorId;
  x: number;
  z: number;
  label: string;
}

const HOME_DOORS: HomeDoorDef[] = [
  { id: 'home_front', x: 20.6, z: 25.6, label: 'Pintu Depan Rumah' },
  { id: 'home_bedroom', x: 20.52, z: 29.8, label: 'Pintu Kamar Tidur' },
  { id: 'home_bathroom', x: 22.06, z: 32.6, label: 'Pintu Kamar Mandi' },
];

const HOME_DOOR_BY_ID: Record<HouseDoorId, HomeDoorDef> = Object.fromEntries(
  HOME_DOORS.map((d) => [d.id, d])
) as Record<HouseDoorId, HomeDoorDef>;

const ALL_DOOR_BY_ID: Record<AnyDoorId, { id: AnyDoorId; x: number; z: number; label: string }> = {
  ...ROOM_DOOR_BY_ID,
  ...HOME_DOOR_BY_ID,
};

interface OfficeSeatDef {
  id: string;
  label: string;
  room: RoomId;
  x: number;
  z: number;
  seatY: number;
  facing: number;
  approachX: number;
  approachZ: number;
  standX: number;
  standZ: number;
  isBeanbag?: boolean;
}

const OFFICE_SEATS: OfficeSeatDef[] = [
  {
    id: 'seat_noc',
    label: 'Kursi Operator NOC',
    room: 'r02_noc',
    x: -6.35,
    z: -4.22,
    seatY: 0.58,
    facing: Math.PI,
    approachX: -6.35,
    approachZ: -3.55,
    standX: -6.35,
    standZ: -3.65,
  },
  {
    id: 'seat_meet_nm',
    label: 'Kursi Rapat Utara Tengah',
    room: 'r05_meeting',
    x: 12.5,
    z: -5.55,
    seatY: 0.58,
    facing: 0,
    approachX: 12.5,
    approachZ: -6.08,
    standX: 12.5,
    standZ: -6.08,
  },
  {
    id: 'seat_meet_ne',
    label: 'Kursi Rapat Utara Timur',
    room: 'r05_meeting',
    x: 13.45,
    z: -5.55,
    seatY: 0.58,
    facing: 0,
    approachX: 13.45,
    approachZ: -6.08,
    standX: 13.45,
    standZ: -6.08,
  },
  {
    id: 'seat_meet_sw',
    label: 'Kursi Rapat Selatan Barat',
    room: 'r05_meeting',
    x: 10.55,
    z: -3.65,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 10.55,
    approachZ: -3.2,
    standX: 10.55,
    standZ: -3.2,
  },
  {
    id: 'seat_meet_sm',
    label: 'Kursi Rapat Selatan Tengah',
    room: 'r05_meeting',
    x: 11.5,
    z: -3.65,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 11.5,
    approachZ: -3.2,
    standX: 11.5,
    standZ: -3.2,
  },
  {
    id: 'seat_meet_se',
    label: 'Kursi Rapat Selatan Timur',
    room: 'r05_meeting',
    x: 12.5,
    z: -3.65,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 12.5,
    approachZ: -3.2,
    standX: 12.5,
    standZ: -3.2,
  },
  {
    id: 'seat_rec_sofa',
    label: 'Sofa Tamu Resepsionis',
    room: 'r06_reception',
    x: -10.35,
    z: 2.75,
    seatY: 0.56,
    facing: 0,
    approachX: -11.55,
    approachZ: 2.95,
    standX: -11.55,
    standZ: 2.95,
  },
  {
    id: 'seat_rec_west',
    label: 'Sofa Lounge Barat Resepsionis',
    room: 'r06_reception',
    x: -18.35,
    z: 4.95,
    seatY: 0.56,
    facing: Math.PI / 2,
    approachX: -17.35,
    approachZ: 4.95,
    standX: -17.35,
    standZ: 4.95,
  },
  {
    id: 'seat_rec_guest1',
    label: 'Kursi Tamu Resepsionis 1',
    room: 'r06_reception',
    x: -15.65,
    z: 4.66,
    seatY: 0.56,
    facing: Math.PI,
    approachX: -15.65,
    approachZ: 5.38,
    standX: -15.65,
    standZ: 5.38,
  },
  {
    id: 'seat_rec_guest2',
    label: 'Kursi Tamu Resepsionis 2',
    room: 'r06_reception',
    x: -14.75,
    z: 4.66,
    seatY: 0.56,
    facing: Math.PI,
    approachX: -14.75,
    approachZ: 5.38,
    standX: -14.75,
    standZ: 5.38,
  },
  {
    id: 'seat_client_a',
    label: 'Kursi Kerja PC-01',
    room: 'r07_client_a',
    x: -6.75,
    z: 3.62,
    seatY: 0.58,
    facing: 0,
    approachX: -6.75,
    approachZ: 3.12,
    standX: -6.75,
    standZ: 3.12,
  },
  {
    id: 'seat_client_b',
    label: 'Kursi Kerja PC-02',
    room: 'r08_client_b',
    x: 0.65,
    z: 3.62,
    seatY: 0.58,
    facing: 0,
    approachX: 0.65,
    approachZ: 3.12,
    standX: 0.65,
    standZ: 3.12,
  },
  {
    id: 'seat_pantry_west',
    label: 'Kursi Meja Pantry Barat',
    room: 'r10_pantry',
    x: 11.22,
    z: 4.2,
    seatY: 0.58,
    facing: Math.PI / 2,
    approachX: 10.65,
    approachZ: 4.2,
    standX: 10.65,
    standZ: 4.2,
  },
  {
    id: 'seat_pantry_north',
    label: 'Kursi Meja Pantry Utara',
    room: 'r10_pantry',
    x: 12.0,
    z: 3.42,
    seatY: 0.58,
    facing: 0,
    approachX: 12.0,
    approachZ: 2.86,
    standX: 12.0,
    standZ: 2.86,
  },
  {
    id: 'seat_pantry_south',
    label: 'Kursi Meja Pantry Selatan',
    room: 'r10_pantry',
    x: 12.0,
    z: 4.98,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 12.0,
    approachZ: 5.42,
    standX: 12.0,
    standZ: 5.42,
  },
  {
    id: 'seat_pantry_bar1',
    label: 'Kursi Bar Pantry 1',
    room: 'r10_pantry',
    x: 12.3,
    z: 5.82,
    seatY: 0.56,
    facing: 0,
    approachX: 12.3,
    approachZ: 5.3,
    standX: 12.3,
    standZ: 5.3,
  },
  {
    id: 'seat_pantry_bar2',
    label: 'Kursi Bar Pantry 2',
    room: 'r10_pantry',
    x: 13.18,
    z: 5.82,
    seatY: 0.56,
    facing: 0,
    approachX: 13.18,
    approachZ: 5.3,
    standX: 13.18,
    standZ: 5.3,
  },
  {
    id: 'seat_kitchen_1',
    label: 'Kursi Bar Dapur 1',
    room: 'r11_kitchen',
    x: 17.45,
    z: -3.35,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 17.45,
    approachZ: -2.75,
    standX: 17.45,
    standZ: -2.75,
  },
  {
    id: 'seat_kitchen_2',
    label: 'Kursi Bar Dapur 2',
    room: 'r11_kitchen',
    x: 18.25,
    z: -3.35,
    seatY: 0.58,
    facing: Math.PI,
    approachX: 18.25,
    approachZ: -2.75,
    standX: 18.25,
    standZ: -2.75,
  },
  {
    id: 'seat_kitchen_3',
    label: 'Kursi Bar Dapur Timur',
    room: 'r11_kitchen',
    x: 18.96,
    z: -4.15,
    seatY: 0.58,
    facing: -Math.PI / 2,
    approachX: 19.48,
    approachZ: -4.15,
    standX: 19.48,
    standZ: -4.15,
  },
  {
    id: 'seat_boss_guest1',
    label: 'Kursi Tamu Direktur',
    room: 'r15_boss',
    x: 29.76,
    z: -4.65,
    seatY: 0.54,
    facing: Math.PI - 0.14,
    approachX: 29.76,
    approachZ: -4.02,
    standX: 29.76,
    standZ: -4.02,
  },
  {
    id: 'seat_boss_guest2',
    label: 'Kursi Tamu Direktur',
    room: 'r15_boss',
    x: 30.94,
    z: -4.65,
    seatY: 0.54,
    facing: Math.PI + 0.12,
    approachX: 30.94,
    approachZ: -4.02,
    standX: 30.94,
    standZ: -4.02,
  },
  {
    id: 'seat_boss_vip',
    label: 'Sofa VIP Ruang Atasan',
    room: 'r15_boss',
    x: 27.64,
    z: -3.05,
    seatY: 0.52,
    facing: Math.PI / 2,
    approachX: 28.28,
    approachZ: -2.18,
    standX: 28.28,
    standZ: -2.18,
  },
  {
    id: 'seat_lounge_sofa_l',
    label: 'Sofa Ruang Santai',
    room: 'r16_lounge',
    x: 30.08,
    z: 6.2,
    seatY: 0.54,
    facing: Math.PI,
    approachX: 30.08,
    approachZ: 5.52,
    standX: 30.08,
    standZ: 5.52,
  },
  {
    id: 'seat_lounge_sofa_r',
    label: 'Sofa Ruang Santai',
    room: 'r16_lounge',
    x: 31.62,
    z: 6.2,
    seatY: 0.54,
    facing: Math.PI,
    approachX: 31.62,
    approachZ: 5.52,
    standX: 31.62,
    standZ: 5.52,
  },
  {
    id: 'seat_beanbag_1',
    label: 'Beanbag Biru',
    room: 'r16_lounge',
    x: 28.65,
    z: 4.75,
    seatY: 0.52,
    facing: 0.65,
    approachX: 29.55,
    approachZ: 4.75,
    standX: 29.55,
    standZ: 4.75,
    isBeanbag: true,
  },
  {
    id: 'seat_beanbag_2',
    label: 'Beanbag Oranye',
    room: 'r16_lounge',
    x: 28.45,
    z: 6.05,
    seatY: 0.52,
    facing: 0.85,
    approachX: 29.55,
    approachZ: 6.05,
    standX: 29.55,
    standZ: 6.05,
    isBeanbag: true,
  },
  {
    id: 'seat_home_sofa',
    label: 'Sofa Ruang Tamu Rumah',
    room: 'home',
    x: 18.45,
    z: 28.7,
    seatY: 0.54,
    facing: Math.PI,
    approachX: 18.45,
    approachZ: 28.05,
    standX: 18.45,
    standZ: 28.05,
  },
  {
    id: 'seat_home_dining_w',
    label: 'Kursi Meja Makan Rumah',
    room: 'home',
    x: 21.59,
    z: 27.45,
    seatY: 0.52,
    facing: Math.PI / 2,
    approachX: 21.05,
    approachZ: 27.45,
    standX: 21.05,
    standZ: 27.45,
  },
  {
    id: 'seat_home_dining_e',
    label: 'Kursi Makan Timur Rumah',
    room: 'home',
    x: 22.71,
    z: 27.45,
    seatY: 0.52,
    facing: -Math.PI / 2,
    approachX: 22.55,
    approachZ: 26.85,
    standX: 22.55,
    standZ: 26.85,
  },
  {
    id: 'seat_home_vanity',
    label: 'Kursi Meja Rias Kamar',
    room: 'home',
    x: 19.28,
    z: 30.58,
    seatY: 0.52,
    facing: Math.PI,
    approachX: 19.28,
    approachZ: 31.12,
    standX: 19.28,
    standZ: 31.12,
  },
  {
    id: 'seat_home_desk',
    label: 'Kursi Kerja Remote (Kamar)',
    room: 'home',
    x: 23.02,
    z: 31.15,
    seatY: 0.54,
    facing: Math.PI / 2,
    approachX: 22.38,
    approachZ: 31.15,
    standX: 22.38,
    standZ: 31.15,
  },
  {
    id: 'seat_home_porch_w',
    label: 'Kursi Teras Rumah (Ngopi)',
    room: 'outdoor',
    x: 17.95,
    z: 24.82,
    seatY: 0.52,
    facing: Math.PI,
    approachX: 17.95,
    approachZ: 24.15,
    standX: 17.95,
    standZ: 24.15,
  },
  {
    id: 'seat_home_porch_e',
    label: 'Kursi Teras Rumah Timur',
    room: 'outdoor',
    x: 18.8,
    z: 24.82,
    seatY: 0.52,
    facing: Math.PI,
    approachX: 18.8,
    approachZ: 24.15,
    standX: 18.8,
    standZ: 24.15,
  },
];

const HOME_BED_SPOT = {
  x: 18.02,
  y: 0.56,
  z: 33.95,
  groupX: 18.88,
  groupZ: 33.95,
  approachX: 19.25,
  approachZ: 33.95,
  standX: 19.25,
  standZ: 33.95,
};

const SEAT_MAP: Record<string, OfficeSeatDef> = Object.fromEntries(
  OFFICE_SEATS.map((s) => [s.id, s])
);

interface SupplySpotDef {
  id: SupplySpotId;
  action: TriggerableLifeAction;
  label: string;
  room: RoomId;
  ringX: number;
  ringZ: number;
  approachX: number;
  approachZ: number;
  facing: number;
  seatId?: string;
}

const SUPPLY_SPOTS: Record<SupplySpotId, SupplySpotDef> = {
  home_sleep: {
    id: 'home_sleep',
    action: 'sleep',
    label: 'Kasur Kamar Tidur',
    room: 'home',
    ringX: HOME_BED_SPOT.x,
    ringZ: HOME_BED_SPOT.z,
    approachX: HOME_BED_SPOT.approachX,
    approachZ: HOME_BED_SPOT.approachZ,
    facing: Math.PI / 2,
  },
  home_eat: {
    id: 'home_eat',
    action: 'eat',
    label: 'Meja Makan & Dapur Rumah',
    room: 'home',
    ringX: 22.15,
    ringZ: 27.45,
    approachX: 21.05,
    approachZ: 27.45,
    facing: Math.PI / 2,
    seatId: 'seat_home_dining_w',
  },
  home_drink: {
    id: 'home_drink',
    action: 'drink',
    label: 'Kulkas & Dispenser Rumah',
    room: 'home',
    ringX: 23.3,
    ringZ: 26.3,
    approachX: 22.45,
    approachZ: 26.85,
    facing: Math.PI / 2,
  },
  home_shower: {
    id: 'home_shower',
    action: 'shower',
    label: 'Shower Kamar Mandi',
    room: 'home',
    ringX: 23.25,
    ringZ: 34.48,
    approachX: 22.62,
    approachZ: 34.45,
    facing: Math.PI / 2,
  },
  home_tv: {
    id: 'home_tv',
    action: 'watch_tv',
    label: 'TV Ruang Tamu',
    room: 'home',
    ringX: 18.32,
    ringZ: 26.05,
    approachX: 18.45,
    approachZ: 28.05,
    facing: Math.PI,
    seatId: 'seat_home_sofa',
  },
  home_laptop: {
    id: 'home_laptop',
    action: 'work_laptop',
    label: 'Laptop Kerja Remote (Kamar)',
    room: 'home',
    ringX: 23.72,
    ringZ: 31.15,
    approachX: 22.38,
    approachZ: 31.15,
    facing: Math.PI / 2,
    seatId: 'seat_home_desk',
  },
  pantry_eat: {
    id: 'pantry_eat',
    action: 'eat',
    label: 'Meja Snack & Buah Pantry (R.10)',
    room: 'r10_pantry',
    ringX: 12.0,
    ringZ: 4.2,
    approachX: 10.65,
    approachZ: 4.2,
    facing: Math.PI / 2,
    seatId: 'seat_pantry_west',
  },
  pantry_drink: {
    id: 'pantry_drink',
    action: 'drink',
    label: 'Dispenser & Mesin Kopi Pantry (R.10)',
    room: 'r10_pantry',
    ringX: 11.4,
    ringZ: 6.45,
    approachX: 11.2,
    approachZ: 5.7,
    facing: 0,
  },
  kitchen_eat: {
    id: 'kitchen_eat',
    action: 'eat',
    label: 'Meja Makanan Dapur (R.11)',
    room: 'r11_kitchen',
    ringX: 17.92,
    ringZ: -4.16,
    approachX: 17.45,
    approachZ: -2.75,
    facing: Math.PI,
    seatId: 'seat_kitchen_1',
  },
  kitchen_drink: {
    id: 'kitchen_drink',
    action: 'drink',
    label: 'Kulkas & Ketel Dapur (R.11)',
    room: 'r11_kitchen',
    ringX: 18.85,
    ringZ: -6.75,
    approachX: 18.85,
    approachZ: -5.95,
    facing: Math.PI,
  },
};

const SUPPLY_SPOT_LIST = Object.values(SUPPLY_SPOTS);

export interface CliAndInternetUpdate {
  vlan10?: boolean;
  vlan20?: boolean;
  dhcp?: boolean;
  apConfigured?: boolean;
  internetSettings?: InternetSettings;
}

export interface WorkstationControllerBridge {
  startSession: () => void;
  restartSession: () => void;
  applyCliConfig: (updates: CliAndInternetUpdate) => void;
  completeCrimping: () => void;
  resolveCaseStudy: (targetId: WorkstationTargetId, firstTryCorrect: number, totalAttempts: number) => void;
  recordNpcConsultation: (npcId: OfficeNpcId, firstTryCorrect: number, totalAttempts: number) => void;
  previewCaseStudyStage: (targetId: WorkstationTargetId, stage: 'installing' | 'enabling') => void;
  setCameraAngle: (angle: CameraAngleId) => void;
  adjustCameraZoom: (delta: number) => void;
  setTechnicianAppearance: (appearance: TechnicianAppearance) => void;
  walkToRoom: (roomId: RoomId) => void;
  walkToTarget: (targetId: WorkstationTargetId) => void;
  walkToNpc: (npcId: OfficeNpcId) => void;
  walkToMinimarket: () => void;
  submitBossReport: () => void;
  toggleSit: () => void;
  toggleScooter: (targetIndex?: number) => void;
  honkScooter: () => void;
  toggleDoor: (doorId?: AnyDoorId) => void;
  triggerLifeAction: (action: TriggerableLifeAction | 'wake', spotId?: SupplySpotId) => void;
  skipSleepToMorning: () => void;
  triggerEmote: (emote: CharacterEmoteId) => void;
  walkToServerUps: () => void;
  capturePhoto: () => string | null;
  consumeBagSupply: (action: 'eat' | 'drink', itemName: string) => void;
  setMoveInput: (x: number, z: number) => void;
  turnAround: () => void;
  applyPeoplePositions: (
    rawTxt: string,
    options?: { movePlayer?: boolean }
  ) => { appliedCount: number; errors: string[] };
  getPlayerPosition: () => { x: number; y: number; z: number; rot: number };
}

interface ITOfficeSimulationCanvasProps {
  phase: 'ready' | 'playing' | 'ended';
  cameraAngle: CameraAngleId;
  appearance: TechnicianAppearance;
  customizerOpen: boolean;
  modalPaused: boolean;
  showOfficeRoof?: boolean;
  followCursorEnabled?: boolean;
  timeOfDayMode?: TimeOfDayMode;
  weatherMode?: WeatherMode;
  homeUpgrades?: HomeUpgradeState;
  powerOutageActive?: boolean;
  isBatikFriday?: boolean;
  zoomTarget: WorkstationTargetId | null;
  activeNpcId: OfficeNpcId | null;
  onStatsChange: (stats: WorkstationStats) => void;
  onCameraAngleChange: (angle: CameraAngleId) => void;
  onHoverChange: (target: WorkstationTargetInfo | null) => void;
  onHoverNpcChange: (npc: NearbyNpcInfo | null) => void;
  onHoverHomeActionChange?: (info: HomeActionInfo | null) => void;
  onNearbyHomeActionChange?: (info: HomeActionInfo | null) => void;
  onNearbyNpcChange: (npc: NearbyNpcInfo | null) => void;
  onNearbySeatChange: (seat: NearbySeatInfo | null) => void;
  onSeatedChange: (seated: boolean) => void;
  onNearbyDoorChange: (door: NearbyDoorInfo | null) => void;
  onNearbyMinimarketChange?: (near: boolean) => void;
  onNearbyScooterChange?: (near: boolean) => void;
  onTimePhaseLabelChange?: (clockLabel: string) => void;
  onAfterHoursChange?: (afterHours: boolean) => void;
  onAdvanceDay?: (reason: 'sleep' | 'midnight') => void;
  onEarnMoney?: (amountRp: number, message: string) => void;
  onLunchRushChange?: (active: boolean) => void;
  onNoticeChange: (notice: string | null) => void;
  onOpenCli: () => void;
  onOpenCrimping: () => void;
  onOpenCaseStudy: (targetId: WorkstationTargetId) => void;
  onOpenNpcQuestion: (npcId: OfficeNpcId) => void;
  onOpenBossReport: () => void;
  onOpenMinimarketShop?: () => void;
  controllerRef: React.MutableRefObject<WorkstationControllerBridge | null>;
}

const SESSION_DURATION_SEC = 300;

function getRoomAtPos(x: number, z: number): RoomId {
  if (x >= 16.9 && x <= 24.3 && z >= 25.6 && z <= 35.2) return 'home';
  if (x >= -19.2 && x < -9 && z >= 1.3 && z <= 7.5) return 'r06_reception';
  if (x < -15 || x > 33 || z < -7.5 || z > 7.5) return 'outdoor';
  if (Math.abs(z) < 1.3) return 'corridor';
  const isNorth = z < 0;
  if (x < -9) return isNorth ? 'r01_server' : 'r06_reception';
  if (x < -3) return isNorth ? 'r02_noc' : 'r07_client_a';
  if (x < 3) return isNorth ? 'r03_storage' : 'r08_client_b';
  if (isNorth) {
    if (x < 8.4) return 'r04_lab';
    if (x < 15.6) return 'r05_meeting';
    if (x < 21) return 'r11_kitchen';
    if (x < 27) return 'r13_mushola';
    return 'r15_boss';
  }
  if (x < 9) return 'r09_wifi';
  if (x < 15) return 'r10_pantry';
  if (x < 21) return 'r12_toilet';
  if (x < 27) return 'r14_wudhu';
  return 'r16_lounge';
}

function getBayCenterX(x: number): number {
  if (x < -9) return -12;
  if (x < -3) return -6;
  if (x < 3) return 0;
  if (x < 9) return 6;
  if (x < 15) return 12;
  if (x < 21) return 18;
  if (x < 27) return 24;
  return 30;
}

export const ITOfficeSimulationCanvas: React.FC<ITOfficeSimulationCanvasProps> = ({
  phase,
  cameraAngle,
  appearance,
  customizerOpen,
  modalPaused,
  showOfficeRoof = true,
  followCursorEnabled = false,
  timeOfDayMode = 'auto',
  weatherMode = 'cerah',
  homeUpgrades = DEFAULT_HOME_UPGRADES,
  powerOutageActive = false,
  isBatikFriday = false,
  zoomTarget,
  activeNpcId,
  onStatsChange,
  onCameraAngleChange,
  onHoverChange,
  onHoverNpcChange,
  onHoverHomeActionChange,
  onNearbyHomeActionChange,
  onNearbyNpcChange,
  onNearbySeatChange,
  onSeatedChange,
  onNearbyDoorChange,
  onNearbyMinimarketChange,
  onNearbyScooterChange,
  onTimePhaseLabelChange,
  onAfterHoursChange,
  onAdvanceDay,
  onEarnMoney,
  onLunchRushChange,
  onNoticeChange,
  onOpenCli,
  onOpenCrimping,
  onOpenCaseStudy,
  onOpenNpcQuestion,
  onOpenBossReport,
  onOpenMinimarketShop,
  controllerRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const phaseRef = useRef(phase);
  const angleRef = useRef(cameraAngle);
  const appearanceRef = useRef(appearance);
  const customizerOpenRef = useRef(customizerOpen);
  const modalPausedRef = useRef(modalPaused);
  const showOfficeRoofRef = useRef(showOfficeRoof);
  const followCursorRef = useRef(followCursorEnabled);
  const timeOfDayModeRef = useRef(timeOfDayMode);
  const weatherModeRef = useRef(weatherMode);
  const homeUpgradesRef = useRef(homeUpgrades);
  const powerOutageRef = useRef(powerOutageActive);
  const isBatikFridayRef = useRef(isBatikFriday);
  const zoomTargetRef = useRef(zoomTarget);
  const activeNpcIdRef = useRef(activeNpcId);
  const onStatsRef = useRef(onStatsChange);
  const onAngleRef = useRef(onCameraAngleChange);
  const onHoverRef = useRef(onHoverChange);
  const onHoverNpcRef = useRef(onHoverNpcChange);
  const onHoverHomeActionRef = useRef(onHoverHomeActionChange);
  const onNearbyHomeActionRef = useRef(onNearbyHomeActionChange);
  const onNearbyNpcRef = useRef(onNearbyNpcChange);
  const onNearbySeatRef = useRef(onNearbySeatChange);
  const onSeatedRef = useRef(onSeatedChange);
  const onNearbyDoorRef = useRef(onNearbyDoorChange);
  const onNearbyMinimarketRef = useRef(onNearbyMinimarketChange);
  const onNearbyScooterRef = useRef(onNearbyScooterChange);
  const onTimePhaseLabelRef = useRef(onTimePhaseLabelChange);
  const onAfterHoursRef = useRef(onAfterHoursChange);
  const onAdvanceDayRef = useRef(onAdvanceDay);
  const onEarnMoneyRef = useRef(onEarnMoney);
  const onLunchRushRef = useRef(onLunchRushChange);
  const onNoticeRef = useRef(onNoticeChange);
  const onOpenCliRef = useRef(onOpenCli);
  const onOpenCrimpingRef = useRef(onOpenCrimping);
  const onOpenCaseStudyRef = useRef(onOpenCaseStudy);
  const onOpenNpcRef = useRef(onOpenNpcQuestion);
  const onOpenBossReportRef = useRef(onOpenBossReport);
  const onOpenMinimarketRef = useRef(onOpenMinimarketShop);

  phaseRef.current = phase;
  angleRef.current = cameraAngle;
  appearanceRef.current = appearance;
  customizerOpenRef.current = customizerOpen;
  modalPausedRef.current = modalPaused;
  showOfficeRoofRef.current = showOfficeRoof;
  followCursorRef.current = followCursorEnabled;
  timeOfDayModeRef.current = timeOfDayMode;
  weatherModeRef.current = weatherMode;
  homeUpgradesRef.current = homeUpgrades;
  powerOutageRef.current = powerOutageActive;
  isBatikFridayRef.current = isBatikFriday;
  zoomTargetRef.current = zoomTarget;
  activeNpcIdRef.current = activeNpcId;
  onStatsRef.current = onStatsChange;
  onAngleRef.current = onCameraAngleChange;
  onHoverRef.current = onHoverChange;
  onHoverNpcRef.current = onHoverNpcChange;
  onHoverHomeActionRef.current = onHoverHomeActionChange;
  onNearbyHomeActionRef.current = onNearbyHomeActionChange;
  onNearbyNpcRef.current = onNearbyNpcChange;
  onNearbySeatRef.current = onNearbySeatChange;
  onSeatedRef.current = onSeatedChange;
  onNearbyDoorRef.current = onNearbyDoorChange;
  onNearbyMinimarketRef.current = onNearbyMinimarketChange;
  onNearbyScooterRef.current = onNearbyScooterChange;
  onTimePhaseLabelRef.current = onTimePhaseLabelChange;
  onAfterHoursRef.current = onAfterHoursChange;
  onAdvanceDayRef.current = onAdvanceDay;
  onEarnMoneyRef.current = onEarnMoney;
  onLunchRushRef.current = onLunchRushChange;
  onNoticeRef.current = onNoticeChange;
  onOpenCliRef.current = onOpenCli;
  onOpenCrimpingRef.current = onOpenCrimping;
  onOpenCaseStudyRef.current = onOpenCaseStudy;
  onOpenNpcRef.current = onOpenNpcQuestion;
  onOpenBossReportRef.current = onOpenBossReport;
  onOpenMinimarketRef.current = onOpenMinimarketShop;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const dbg = probe.getExtension('WEBGL_debug_renderer_info');
        const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || '');
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // 1. Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL tidak tersedia pada peramban ini.');
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Konteks WebGL terputus. Muat ulang halaman untuk memulihkan tampilan 3D.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.97;
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // 2. Crisp Daylight White & Natural Oak Corporate IT Office + Outdoor City Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa6d8f2);
    scene.fog = new THREE.Fog(0xa6d8f2, 155, 390);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.6;

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.96);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaf2, 1.38);
    sunLight.position.set(22, 28, 22);
    sunLight.target.position.set(16, 0, 6);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -50;
    sunLight.shadow.camera.right = 74;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.camera.far = 130;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const skyFill = new THREE.DirectionalLight(0xe2e8f0, 0.62);
    skyFill.position.set(-14, 12, -10);
    scene.add(skyFill);

    const rimLight = new THREE.DirectionalLight(0xf8fafc, 0.35);
    rimLight.position.set(-8, 6, 18);
    scene.add(rimLight);

    // 3. Camera (adaptive vertical FOV so mobile portrait keeps a wide horizontal framing)
    const getResponsiveFov = (aspect: number) => {
      if (aspect >= 1.25) return 50;
      const baseHalfTan = Math.tan(THREE.MathUtils.degToRad(50) / 2);
      const scale = Math.max(0.56, aspect / 1.25);
      const rad = 2 * Math.atan(baseHalfTan / scale);
      return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(rad), 50, 76);
    };
    let currentAspect = width / Math.max(1, height);
    const camera = new THREE.PerspectiveCamera(getResponsiveFov(currentAspect), currentAspect, 0.05, 520);
    scene.add(camera);

    // 4. Build 16-Room Aesthetic Office, Outdoor Street World & Detailed Technician
    const officeRefs = buildOfficeBuilding(maxAnisotropy);
    scene.add(officeRefs.group);

    const outdoorRefs = buildOutdoorWorld(maxAnisotropy);
    scene.add(outdoorRefs.group);

    // Pooled warm interior corridor lights for Dusk/Night mode
    const officeNightLights: THREE.PointLight[] = [];
    for (const ox of [-10, 4, 22]) {
      const pLight = new THREE.PointLight(0xffedd5, 0, 19, 1.45);
      pLight.position.set(ox, 2.75, 0);
      scene.add(pLight);
      officeNightLights.push(pLight);
    }

    // Emergency amber/red lighting + Server Room UPS pulsing ring for random Power Outage event
    const officeEmergencyLight = new THREE.PointLight(0xf97316, 0, 26, 1.4);
    officeEmergencyLight.position.set(-12, 2.55, -2.8);
    scene.add(officeEmergencyLight);
    const upsBeaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 28),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    upsBeaconRing.rotation.x = -Math.PI / 2;
    upsBeaconRing.position.set(-12.0, 0.045, -4.65);
    upsBeaconRing.visible = false;
    scene.add(upsBeaconRing);

    // Procedural Solo Batik textures & original employee shirt material backup for Jumat Batik
    const batikTextures = [
      createBatikFabricTexture('sogan'),
      createBatikFabricTexture('indigo'),
      createBatikFabricTexture('emerald'),
    ];
    const workerBatikBackups: Array<{
      mat: THREE.MeshStandardMaterial;
      origMap: THREE.Texture | null;
      origColor: number;
      variantIdx: number;
    }> = [];
    const seenWorkerMats = new Set<THREE.Material>();
    officeRefs.workers.forEach((w, wIdx) => {
      w.torso.children.forEach((child, cIdx) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          // Recolor only torso main shirt/jacket meshes (first mesh + Lathe jacket overlays), skip tiny belts/buckles
          if (cIdx === 0 || child.geometry instanceof THREE.LatheGeometry) {
            if (!seenWorkerMats.has(child.material)) {
              seenWorkerMats.add(child.material);
              workerBatikBackups.push({
                mat: child.material,
                origMap: child.material.map,
                origColor: child.material.color.getHex(),
                variantIdx: wIdx % batikTextures.length,
              });
            }
          }
        }
      });
    });
    let appliedBatikState: boolean | null = null;
    const syncBatikFridayOutfits = (enable: boolean) => {
      if (appliedBatikState === enable) return;
      appliedBatikState = enable;
      for (const b of workerBatikBackups) {
        if (enable) {
          b.mat.map = batikTextures[b.variantIdx];
          b.mat.color.setHex(0xffffff);
        } else {
          b.mat.map = b.origMap;
          b.mat.color.setHex(b.origColor);
        }
        b.mat.needsUpdate = true;
      }
    };

    // Home Decor, Bedroom Paint Color & Scooter Paint Color live sync
    let lastUpgradesSig = '';
    const syncHomeUpgrades = (up: HomeUpgradeState) => {
      const sig = `${up.enabledDecor.join(',')}|${up.activeWallColor}|${up.activeScooterColor}`;
      if (sig === lastUpgradesSig) return;
      lastUpgradesSig = sig;
      const ex = outdoorRefs.houseExtras;
      ex.decorGroups.monstera_plants.visible = up.enabledDecor.includes('monstera_plants');
      ex.decorGroups.aesthetic_lamps.visible = up.enabledDecor.includes('aesthetic_lamps');
      ex.decorGroups.wall_gallery.visible = up.enabledDecor.includes('wall_gallery');
      ex.decorGroups.sofa_cat.visible = up.enabledDecor.includes('sofa_cat');
      const wallMeta =
        BEDROOM_WALL_COLORS.find((c) => c.id === up.activeWallColor) ?? BEDROOM_WALL_COLORS[0];
      ex.bedroomWallMats.upper.color.setHex(wallMeta.upperHex);
      ex.bedroomWallMats.wainscot.color.setHex(wallMeta.wainscotHex);
      const scooterMeta =
        SCOOTER_COLORS.find((c) => c.id === up.activeScooterColor) ?? SCOOTER_COLORS[0];
      outdoorRefs.scooters.forEach((sc) => {
        sc.paintMat.color.setHex(scooterMeta.bodyHex);
      });
    };
    syncHomeUpgrades(homeUpgradesRef.current);

    // 3D Rain Particle System (renders falling rain streaks outdoors only)
    const RAIN_COUNT = 820;
    const rainPosArray = new Float32Array(RAIN_COUNT * 6);
    const rainOffsetsX = new Float32Array(RAIN_COUNT);
    const rainOffsetsY = new Float32Array(RAIN_COUNT);
    const rainOffsetsZ = new Float32Array(RAIN_COUNT);
    const rainSpeeds = new Float32Array(RAIN_COUNT);
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainOffsetsX[i] = (Math.random() - 0.5) * 46;
      rainOffsetsY[i] = Math.random() * 18;
      rainOffsetsZ[i] = (Math.random() - 0.5) * 46;
      rainSpeeds[i] = 17 + Math.random() * 7;
    }
    const rainGeo = new THREE.BufferGeometry();
    const rainPosAttr = new THREE.BufferAttribute(rainPosArray, 3);
    rainPosAttr.setUsage(THREE.DynamicDrawUsage);
    rainGeo.setAttribute('position', rainPosAttr);
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.frustumCulled = false;
    rainLines.visible = false;
    scene.add(rainLines);

    const walkFloorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(168, 96),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    walkFloorPlane.rotation.x = -Math.PI / 2;
    walkFloorPlane.position.set(14, 0.01, 6);
    scene.add(walkFloorPlane);

    const destRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.3, 24),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    destRing.rotation.x = -Math.PI / 2;
    destRing.position.y = 0.025;
    destRing.visible = false;
    scene.add(destRing);

    const hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.56, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    hoverRing.rotation.x = -Math.PI / 2;
    hoverRing.position.y = 0.028;
    hoverRing.visible = false;
    scene.add(hoverRing);

    const burstRingMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const burstRing = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.52, 32), burstRingMat);
    burstRing.rotation.x = -Math.PI / 2;
    burstRing.position.y = 0.035;
    burstRing.visible = false;
    scene.add(burstRing);

    let techRig = buildDetailedTechnician(appearanceRef.current);
    techRig.group.position.set(0, 0, 0);
    scene.add(techRig.group);

    const fpArmRig = buildFirstPersonArmRig();
    fpArmRig.root.position.set(0.24, -0.24, -0.42);
    fpArmRig.root.rotation.set(0.06, -0.16, 0.04);
    fpArmRig.root.visible = false;
    camera.add(fpArmRig.root);

    const syncFpArmColors = (cfg: TechnicianAppearance) => {
      const pal = TECHNICIAN_COLORWAYS.find((c) => c.id === cfg.colorway) ?? TECHNICIAN_COLORWAYS[0];
      const sleeve = cfg.outfit === 'smart_vest' ? pal.shirtHex : pal.outerHex;
      const skin = cfg.gender === 'female' ? 0xf7cfa9 : 0xf5c8a0;
      fpArmRig.updateAppearance(sleeve, pal.tieOrAccentHex, skin);
    };
    syncFpArmColors(appearanceRef.current);

    const STATION_STAND_POS: Record<WorkstationTargetId, { x: number; z: number; room: RoomId }> = {
      server_rack: { x: -11.4, z: -4.2, room: 'r01_server' },
      cli_monitor: { x: -6.35, z: -3.55, room: 'r02_noc' },
      utp_spool: { x: -0.9, z: -4.6, room: 'r03_storage' },
      crimper_tool: { x: 5.8, z: -4.1, room: 'r04_lab' },
      client_pc_1: { x: -6.75, z: 3.1, room: 'r07_client_a' },
      client_pc_2: { x: 0.65, z: 3.1, room: 'r08_client_b' },
      ap_mount: { x: 6.0, z: 3.8, room: 'r09_wifi' },
      messy_cables: { x: -2.6, z: 0, room: 'corridor' },
      employee_pc_reception: { x: -15.25, z: 5.45, room: 'r06_reception' },
      employee_pc_os: { x: -4.1, z: 5.1, room: 'r07_client_a' },
      employee_pc_meeting: { x: 10.55, z: -3.25, room: 'r05_meeting' },
      boss_report: { x: 30.35, z: -3.65, room: 'r15_boss' },
    };

    const STATION_RING_POS: Record<WorkstationTargetId, { x: number; z: number }> = {
      server_rack: { x: -12.0, z: -5.8 },
      cli_monitor: { x: -6.35, z: -4.9 },
      utp_spool: { x: -0.9, z: -6.0 },
      crimper_tool: { x: 5.8, z: -5.6 },
      client_pc_1: { x: -6.75, z: 4.6 },
      client_pc_2: { x: 0.65, z: 4.6 },
      ap_mount: { x: 6.0, z: 5.0 },
      messy_cables: { x: -2.6, z: 0.0 },
      employee_pc_reception: { x: -15.26, z: 3.46 },
      employee_pc_os: { x: -5.25, z: 4.88 },
      employee_pc_meeting: { x: 10.55, z: -4.85 },
      boss_report: { x: 30.35, z: -4.15 },
    };

    const STATION_ZOOM_POSE: Record<
      WorkstationTargetId,
      { camPos: [number, number, number]; lookAt: [number, number, number] }
    > = {
      server_rack: { camPos: [-11.3, 1.5, -3.9], lookAt: [-11.8, 1.2, -6.1] },
      cli_monitor: { camPos: [-6.15, 1.38, -4.15], lookAt: [-6.35, 1.2, -5.1] },
      utp_spool: { camPos: [-0.6, 1.4, -4.45], lookAt: [-0.9, 1.12, -6.0] },
      crimper_tool: { camPos: [5.95, 1.55, -4.45], lookAt: [5.8, 0.84, -5.6] },
      client_pc_1: { camPos: [-5.75, 1.42, 3.15], lookAt: [-6.25, 0.96, 4.35] },
      client_pc_2: { camPos: [0.35, 1.42, 3.15], lookAt: [0.15, 0.96, 4.35] },
      ap_mount: { camPos: [6.4, 2.28, 3.65], lookAt: [6.0, 1.98, 5.0] },
      messy_cables: { camPos: [-2.15, 1.18, 1.5], lookAt: [-2.6, 0.08, 0.0] },
      employee_pc_reception: { camPos: [-14.55, 1.56, 2.38], lookAt: [-15.26, 1.32, 3.46] },
      employee_pc_os: { camPos: [-4.55, 1.56, 5.75], lookAt: [-5.25, 1.04, 4.88] },
      employee_pc_meeting: { camPos: [10.87, 1.38, -3.86], lookAt: [10.55, 0.92, -4.85] },
      boss_report: { camPos: [30.25, 1.54, -3.65], lookAt: [30.35, 1.15, -6.2] },
    };

    const OBSTACLES = [
      { minX: -14.1, maxX: -9.9, minZ: -6.7, maxZ: -5.5 },
      { minX: -7.4, maxX: -5.2, minZ: -5.4, maxZ: -4.3 },
      { minX: -2.0, maxX: 0.2, minZ: -6.4, maxZ: -5.5 },
      { minX: 0.55, maxX: 2.55, minZ: -6.3, maxZ: -4.85 }, // R.03 stacked cardboard & router boxes
      { minX: 4.5, maxX: 7.1, minZ: -6.1, maxZ: -5.0 },
      { minX: 7.1, maxX: 8.2, minZ: -6.2, maxZ: -5.1 }, // R.04 lab utility cart & router box
      { minX: 10.0, maxX: 14.0, minZ: -5.4, maxZ: -3.8 }, // R.05 widened conference table
      { minX: 8.48, maxX: 8.9, minZ: -5.62, maxZ: -3.58 }, // R.05 smart TV media console
      { minX: -16.85, maxX: -13.55, minZ: 2.35, maxZ: 4.18 }, // R.06 reception desk & backdrop
      { minX: -15.91, maxX: -15.39, minZ: 4.4, maxZ: 4.92 }, // R.06 reception guest chair 1
      { minX: -15.01, maxX: -14.49, minZ: 4.4, maxZ: 4.92 }, // R.06 reception guest chair 2
      { minX: -11.3, maxX: -9.4, minZ: 2.25, maxZ: 4.08 }, // R.06 NE waiting sofa & coffee table
      { minX: -7.5, maxX: -4.5, minZ: 3.9, maxZ: 5.3 },
      { minX: -1.5, maxX: 1.5, minZ: 3.9, maxZ: 5.3 },
      { minX: 11.42, maxX: 12.58, minZ: 3.62, maxZ: 4.78 }, // R.10 pantry cafe round table
      { minX: 9.72, maxX: 14.24, minZ: 6.12, maxZ: 6.92 }, // R.10 pantry kitchen bar, dispenser & fridge
      { minX: 16.0, maxX: 20.68, minZ: -7.3, maxZ: -6.4 }, // R.11 kitchen counter & fridge
      { minX: 16.92, maxX: 18.68, minZ: -4.6, maxZ: -3.7 }, // R.11 dining island
      { minX: 15.4, maxX: 18.9, minZ: 5.45, maxZ: 7.3 }, // R.12 toilet stalls
      { minX: 20.1, maxX: 20.8, minZ: 3.4, maxZ: 5.6 }, // R.12 sink vanity
      { minX: 26.35, maxX: 26.82, minZ: -6.52, maxZ: -5.28 }, // R.13 quran cabinet
      { minX: 21.75, maxX: 22.35, minZ: -6.2, maxZ: -5.2 }, // R.13 rehal stand & stacked qurans
      { minX: 21.88, maxX: 23.02, minZ: -1.32, maxZ: -0.92 }, // R.13 sandal rack outside entrance
      { minX: 25.86, maxX: 26.86, minZ: 2.8, maxZ: 6.9 }, // R.14 wudhu wall & trough
      { minX: 21.25, maxX: 21.75, minZ: 4.45, maxZ: 5.55 }, // R.14 towel stand
      { minX: 29.24, maxX: 31.46, minZ: -6.12, maxZ: -5.06 }, // R.15 boss dark walnut executive desk
      { minX: 32.36, maxX: 32.92, minZ: -6.82, maxZ: -4.82 }, // R.15 east dark walnut display vitrine
      { minX: 32.35, maxX: 32.92, minZ: -3.22, maxZ: -1.85 }, // R.15 east dark walnut credenza
      { minX: 27.18, maxX: 28.05, minZ: -3.85, maxZ: -2.25 }, // R.15 lounge cream sofa
      { minX: 27.28, maxX: 28.02, minZ: -7.18, maxZ: -6.46 }, // R.15 NW indoor ceramic planter
      { minX: 28.14, maxX: 28.98, minZ: -4.84, maxZ: -4.0 }, // R.15 lounge cream armchair
      { minX: 28.32, maxX: 28.98, minZ: -3.48, maxZ: -2.78 }, // R.15 lounge dark walnut & glass coffee table
      { minX: 29.7, maxX: 32.0, minZ: 5.9, maxZ: 6.8 }, // R.16 lounge sofa
      { minX: 30.15, maxX: 31.55, minZ: 4.28, maxZ: 5.02 }, // R.16 lounge coffee table
      { minX: 28.15, maxX: 29.15, minZ: 4.25, maxZ: 5.25 }, // R.16 beanbag 1
      { minX: 27.95, maxX: 28.95, minZ: 5.55, maxZ: 6.55 }, // R.16 beanbag 2
      { minX: 27.18, maxX: 27.66, minZ: 3.15, maxZ: 4.35 }, // R.16 lounge west mini library
      { minX: 32.38, maxX: 32.92, minZ: 4.08, maxZ: 6.02 }, // R.16 lounge east perpustakaan mini
      { minX: -19.05, maxX: -18.32, minZ: 1.62, maxZ: 2.88 }, // R.06 reception compact mini library
      { minX: -18.88, maxX: -17.85, minZ: 3.9, maxZ: 6.78 }, // R.06 West lounge sofa & side table
      { minX: 3.42, maxX: 5.28, minZ: 4.38, maxZ: 5.25 }, // R.09 Bagus PoE & wireless desk
      { minX: 7.72, maxX: 8.78, minZ: 3.28, maxZ: 4.62 }, // R.09 East wireless & PoE equipment rack
    ];

    // 5. Simulation State
    const simState = {
      timeRemaining: SESSION_DURATION_SEC,
      hasCableInHand: false,
      port1Connected: false,
      port2Connected: false,
      cablesTidied: false,
      apConfigured: false,
      rackChecked: false,
      dhcpActive: false,
      vlan10Active: false,
      vlan20Active: false,
      crimpingVerified: false,
      receptionPcFixed: false,
      osReinstalled: false,
      meetingLaptopFixed: false,
      bossReported: false,
      doorOpen: {
        r01_server: false,
        r02_noc: false,
        r03_storage: false,
        r05_meeting: false,
        r15_boss: false,
      } as Record<RoomDoorId, boolean>,
      homeDoorOpen: {
        home_front: true,
        home_bedroom: true,
        home_bathroom: true,
      } as Record<HouseDoorId, boolean>,
      bossReadyNotified: false,
      learningCorrectCount: 0,
      learningAttemptsCount: 0,
      consultedNpcs: [] as OfficeNpcId[],
      internetSettings: { ...DEFAULT_INTERNET_SETTINGS },
      victory: false,
    };

    const playerState = {
      x: 0,
      y: 0,
      z: 0,
      facing: 0,
      turnTargetFacing: null as number | null,
      speed: 4.7,
      walkCycle: 0,
      moving: false,
      waypoints: [] as Array<{ x: number; z: number }>,
      pendingInteract: null as WorkstationTargetId | null,
      pendingNpcInteract: null as OfficeNpcId | null,
      pendingSeatId: null as string | null,
      pendingDoorToggle: null as AnyDoorId | null,
      pendingMinimarketShop: false,
      pendingLifeAction: null as TriggerableLifeAction | null,
      pendingSupplySpotId: null as SupplySpotId | null,
      seatedSeat: null as OfficeSeatDef | null,
      lifeAction: 'none' as CharacterLifeAction,
      lifeActionTimer: 0,
      remoteWorkEarnTimer: 0,
      activeEmote: 'none' as CharacterEmoteId,
      emoteTimer: 0,
      interactAnimTimer: 0,
      ridingScooter: false,
      pendingMountScooter: false,
      activeScooterIndex: 0,
      pendingScooterIndex: 0,
    };

    const scooterStates = outdoorRefs.scooters.map((sc) => ({
      x: sc.homePos.x,
      z: sc.homePos.z,
      facing: sc.homePos.rotY + Math.PI,
      lean: 0,
      steerAngle: 0,
      wheelSpin: 0,
    }));

    const getNearestScooter = (maxDist = Infinity) => {
      let bestIdx = -1;
      let bestDist = maxDist;
      for (let i = 0; i < scooterStates.length; i++) {
        const d = Math.hypot(playerState.x - scooterStates[i].x, playerState.z - scooterStates[i].z);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return { index: bestIdx, dist: bestDist };
    };

    type DynamicNpcPose = {
      room: RoomId;
      worldPos: { x: number; z: number };
      standPos: { x: number; z: number };
      viaPos?: { x: number; z: number };
      zoomPose: { camPos: [number, number, number]; lookAt: [number, number, number] };
    };
    const npcDynamicPose = Object.fromEntries(
      OFFICE_NPC_LIST.map((npc) => [
        npc.id,
        {
          room: npc.room,
          worldPos: { ...npc.worldPos },
          standPos: { ...npc.standPos },
          viaPos: npc.viaPos ? { ...npc.viaPos } : undefined,
          zoomPose: {
            camPos: [...npc.zoomPose.camPos] as [number, number, number],
            lookAt: [...npc.zoomPose.lookAt] as [number, number, number],
          },
        },
      ])
    ) as Record<OfficeNpcId, DynamicNpcPose>;

    type WorkerCommutePhase =
      | 'at_office'
      | 'leaving'
      | 'gone'
      | 'returning'
      | 'lunch_out'
      | 'at_lunch'
      | 'lunch_back';
    type OfficeWorkerRig = (typeof officeRefs.workers)[number];
    interface WorkerCommuteState {
      worker: OfficeWorkerRig;
      index: number;
      offsetX: number;
      offsetY: number;
      offsetZ: number;
      homeWorldX: number;
      homeWorldY: number;
      homeWorldZ: number;
      homeRotY: number;
      worldX: number;
      worldZ: number;
      phase: WorkerCommutePhase;
      waypoints: Array<{ x: number; z: number }>;
      walkCycle: number;
      delayTimer: number;
      outsideSpot: { x: number; z: number };
      lunchSpot?: { x: number; z: number; rotY: number };
    }

    const isAfterHoursClock = (clock: number) => clock >= 17.25 || clock < 6.5;
    const isLunchClock = (clock: number) => clock >= 12.0 && clock < 13.25;
    let lastAfterHours = false;
    let lastLunchRush = false;

    const workerCommutes: WorkerCommuteState[] = officeRefs.workers.map((w, idx) => {
      const parent = w.group.parent;
      const offsetX = parent && parent !== officeRefs.group ? parent.position.x : 0;
      const offsetY = parent && parent !== officeRefs.group ? parent.position.y : 0;
      const offsetZ = parent && parent !== officeRefs.group ? parent.position.z : 0;
      const homeWorldX = offsetX + w.group.position.x;
      const homeWorldY = offsetY + w.group.position.y;
      const homeWorldZ = offsetZ + w.group.position.z;
      const goWest = idx % 4 === 3;
      const outsideSpot = goWest
        ? { x: -32.5 - (idx % 3) * 1.1, z: 11.2 }
        : {
            x: 46.6 + (idx % 4) * 0.95,
            z: 24.9 + Math.floor((idx % 8) / 4) * 0.45,
          };
      return {
        worker: w,
        index: idx,
        offsetX,
        offsetY,
        offsetZ,
        homeWorldX,
        homeWorldY,
        homeWorldZ,
        homeRotY: w.baseRotationY,
        worldX: homeWorldX,
        worldZ: homeWorldZ,
        phase: 'at_office',
        waypoints: [],
        walkCycle: 0,
        delayTimer: 0,
        outsideSpot,
      };
    });

    const workerCommuteByNpcId = new Map<OfficeNpcId, WorkerCommuteState>();
    workerCommutes.forEach((wc) => {
      if (wc.worker.npcId) {
        workerCommuteByNpcId.set(wc.worker.npcId, wc);
      }
    });
    const bossCommuteState =
      workerCommutes.find((wc) => wc.worker === officeRefs.bossWorker) ?? null;

    const getRoomBayExitX = (x: number, z: number) => {
      if (z < 0 && x >= 8.4 && x < 15.6) return 12;
      return getBayCenterX(x);
    };

    const routeWorkerInsideToHome = (
      fromX: number,
      fromZ: number,
      homeX: number,
      homeZ: number
    ): Array<{ x: number; z: number }> => {
      const pts: Array<{ x: number; z: number }> = [];
      if (fromZ > 7.4) {
        pts.push({ x: -12.0, z: 6.2 });
      }
      const inReceptionFromStart = fromX < -14.2 && fromZ >= 1.3;
      const homeInReception = homeX < -14.2 && homeZ >= 1.3;
      const homeInCorridor = Math.abs(homeZ) < 1.3;
      if (homeInReception && fromZ >= 1.3 && fromX <= -9.0) {
        pts.push({ x: -12.6, z: 3.1 });
        pts.push({ x: homeX, z: homeZ });
        return pts;
      }
      if (inReceptionFromStart) {
        pts.push({ x: -12.6, z: 3.1 });
        pts.push({ x: -12.0, z: 0 });
      } else if (Math.abs(fromZ) >= 1.3) {
        if (fromX >= -8.8 && fromX <= -3.2 && fromZ > 5.0) {
          pts.push({ x: -4.1, z: 3.1 });
        } else if (fromX >= 27.0 && fromZ < -5.2) {
          pts.push({ x: 31.8, z: -5.6 });
        }
        const fromBayX = getRoomBayExitX(fromX, fromZ);
        pts.push({ x: fromBayX, z: fromZ < 0 ? -1.45 : 1.45 });
        pts.push({ x: fromBayX, z: 0 });
      }
      if (homeInCorridor) {
        pts.push({ x: homeX, z: homeZ });
        return pts;
      }
      const bayX = getRoomBayExitX(homeX, homeZ);
      pts.push({ x: bayX, z: 0 });
      pts.push({ x: bayX, z: homeZ < 0 ? -1.55 : 1.55 });
      if (homeX >= -8.8 && homeX <= -3.2 && homeZ > 5.0) {
        pts.push({ x: -4.1, z: 3.1 });
      } else if (homeX >= 27.0 && homeZ < -5.2) {
        pts.push({ x: 31.8, z: -5.6 });
      }
      if (homeInReception) {
        pts.push({ x: -12.6, z: 3.1 });
      }
      pts.push({ x: homeX, z: homeZ });
      return pts;
    };

    const buildWorkerCommuteOutPath = (
      fromX: number,
      fromZ: number,
      outsideSpot: { x: number; z: number }
    ): Array<{ x: number; z: number }> => {
      const pts: Array<{ x: number; z: number }> = [];
      if (fromZ <= 8.5) {
        if (fromX < -14.2 && fromZ >= 1.3) {
          pts.push({ x: -12.6, z: 3.1 });
          pts.push({ x: -12.0, z: 6.2 });
          pts.push({ x: -12.0, z: 11.2 });
        } else if (Math.abs(fromZ) < 1.3) {
          pts.push({ x: -12.0, z: 0 });
          pts.push({ x: -12.0, z: 6.2 });
          pts.push({ x: -12.0, z: 11.2 });
        } else {
          if (fromX >= -8.8 && fromX <= -3.2 && fromZ > 5.0) {
            pts.push({ x: -4.1, z: 3.1 });
          } else if (fromX >= 27.0 && fromZ < -5.2) {
            pts.push({ x: 31.8, z: -5.6 });
          }
          const bayX = getRoomBayExitX(fromX, fromZ);
          pts.push({ x: bayX, z: fromZ < 0 ? -1.45 : 1.45 });
          pts.push({ x: bayX, z: 0 });
          pts.push({ x: -12.0, z: 0 });
          pts.push({ x: -12.0, z: 6.2 });
          pts.push({ x: -12.0, z: 11.2 });
        }
      }
      if (outsideSpot.x >= 0) {
        if (fromZ <= 12.2) {
          pts.push({ x: outsideSpot.x, z: 11.2 });
        }
        pts.push({ x: outsideSpot.x, z: outsideSpot.z });
      } else {
        if (fromZ > 12.2) {
          pts.push({ x: fromX, z: 11.2 });
        }
        pts.push({ x: outsideSpot.x, z: outsideSpot.z });
      }
      return pts;
    };

    const buildWorkerCommuteInPath = (
      fromX: number,
      fromZ: number,
      homeX: number,
      homeZ: number,
      outsideSpot: { x: number; z: number }
    ): Array<{ x: number; z: number }> => {
      if (fromZ <= 7.5) {
        return routeWorkerInsideToHome(fromX, fromZ, homeX, homeZ);
      }
      const pts: Array<{ x: number; z: number }> = [];
      if (fromZ > 12.2) {
        pts.push({ x: fromX, z: 11.2 });
      } else if (outsideSpot.x >= 0 && fromX > 20) {
        pts.push({ x: fromX, z: 11.2 });
      }
      pts.push({ x: -12.0, z: 11.2 });
      pts.push({ x: -12.0, z: 6.2 });
      if (homeX < -14.2 && homeZ >= 1.3) {
        pts.push({ x: -12.6, z: 3.1 });
        pts.push({ x: homeX, z: homeZ });
        return pts;
      }
      pts.push({ x: -12.0, z: 0 });
      if (Math.abs(homeZ) < 1.3) {
        pts.push({ x: homeX, z: homeZ });
        return pts;
      }
      const bayX = getRoomBayExitX(homeX, homeZ);
      pts.push({ x: bayX, z: 0 });
      pts.push({ x: bayX, z: homeZ < 0 ? -1.55 : 1.55 });
      if (homeX >= -8.8 && homeX <= -3.2 && homeZ > 5.0) {
        pts.push({ x: -4.1, z: 3.1 });
      } else if (homeX >= 27.0 && homeZ < -5.2) {
        pts.push({ x: 31.8, z: -5.6 });
      }
      pts.push({ x: homeX, z: homeZ });
      return pts;
    };

    const resetWorkerToOffice = (wc: WorkerCommuteState) => {
      wc.phase = 'at_office';
      wc.waypoints = [];
      wc.delayTimer = 0;
      wc.walkCycle = 0;
      wc.worldX = wc.homeWorldX;
      wc.worldZ = wc.homeWorldZ;
      wc.worker.group.visible = true;
      wc.worker.group.position.set(
        wc.homeWorldX - wc.offsetX,
        wc.homeWorldY - wc.offsetY,
        wc.homeWorldZ - wc.offsetZ
      );
      wc.worker.group.rotation.y = wc.homeRotY;
      wc.worker.leftArm.rotation.set(0, 0, 0);
      wc.worker.rightArm.rotation.set(0, 0, 0);
      wc.worker.leftForearm.rotation.set(0, 0, 0);
      wc.worker.rightForearm.rotation.set(0, 0, 0);
      wc.worker.torso.rotation.x = 0;
      if (wc.worker.seated) {
        wc.worker.hips.position.y = 0.56;
        if (wc.worker.leftLeg) wc.worker.leftLeg.rotation.x = -Math.PI / 2;
        if (wc.worker.rightLeg) wc.worker.rightLeg.rotation.x = -Math.PI / 2;
        if (wc.worker.leftShin) wc.worker.leftShin.rotation.x = Math.PI / 2;
        if (wc.worker.rightShin) wc.worker.rightShin.rotation.x = Math.PI / 2;
      } else {
        wc.worker.hips.position.y = 0.86;
        if (wc.worker.leftLeg) wc.worker.leftLeg.rotation.x = 0;
        if (wc.worker.rightLeg) wc.worker.rightLeg.rotation.x = 0;
        if (wc.worker.leftShin) wc.worker.leftShin.rotation.x = 0;
        if (wc.worker.rightShin) wc.worker.rightShin.rotation.x = 0;
      }
    };

    const applyPositionsToScene = (
      rawTxt: string,
      movePlayer = true
    ): { appliedCount: number; errors: string[] } => {
      const parsed = parsePeoplePositionsTxt(rawTxt);
      let appliedCount = 0;

      const setWorkerWorldPose = (
        workerGroup: THREE.Group,
        x: number,
        y: number,
        z: number,
        rotDeg: number
      ) => {
        const parent = workerGroup.parent;
        const offsetX = parent && parent !== officeRefs.group ? parent.position.x : 0;
        const offsetY = parent && parent !== officeRefs.group ? parent.position.y : 0;
        const offsetZ = parent && parent !== officeRefs.group ? parent.position.z : 0;
        workerGroup.position.set(x - offsetX, y - offsetY, z - offsetZ);
        const rad = THREE.MathUtils.degToRad(rotDeg);
        workerGroup.rotation.y = rad;
        return rad;
      };

      const techEntry = parsed.entries.teknisi;
      if (techEntry && movePlayer) {
        if (playerState.seatedSeat) {
          playerState.seatedSeat = null;
          onSeatedRef.current(false);
        }
        playerState.x = techEntry.x;
        playerState.y = techEntry.y;
        playerState.z = techEntry.z;
        playerState.facing = THREE.MathUtils.degToRad(techEntry.rot);
        playerState.waypoints = [];
        playerState.pendingInteract = null;
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        destRing.visible = false;
        appliedCount += 1;
      }

      const bossEntry = parsed.entries.boss_direktur;
      if (bossEntry) {
        const rad = setWorkerWorldPose(
          officeRefs.bossWorker.group,
          bossEntry.x,
          bossEntry.y,
          bossEntry.z,
          bossEntry.rot
        );
        officeRefs.bossWorker.baseRotationY = rad;
        if (bossCommuteState) {
          bossCommuteState.homeWorldX = bossEntry.x;
          bossCommuteState.homeWorldY = bossEntry.y;
          bossCommuteState.homeWorldZ = bossEntry.z;
          bossCommuteState.homeRotY = rad;
          if (bossCommuteState.phase === 'at_office') {
            bossCommuteState.worldX = bossEntry.x;
            bossCommuteState.worldZ = bossEntry.z;
          }
        }
        const fwdX = Math.sin(rad);
        const fwdZ = Math.cos(rad);
        const standX = THREE.MathUtils.clamp(bossEntry.x + fwdX * 1.65, -14.4, 32.4);
        const standZ = THREE.MathUtils.clamp(bossEntry.z + fwdZ * 1.65, -6.8, 6.8);
        STATION_STAND_POS.boss_report = {
          x: standX,
          z: standZ,
          room: getRoomAtPos(bossEntry.x, bossEntry.z),
        };
        STATION_RING_POS.boss_report = { x: bossEntry.x, z: bossEntry.z };
        STATION_ZOOM_POSE.boss_report = {
          camPos: [
            bossEntry.x + fwdX * 1.9,
            bossEntry.y + 1.54,
            bossEntry.z + fwdZ * 1.9,
          ],
          lookAt: [bossEntry.x, bossEntry.y + 1.15, bossEntry.z],
        };
        officeRefs.beacons.boss_report.position.set(bossEntry.x, bossEntry.y + 1.92, bossEntry.z);
        appliedCount += 1;
      }

      OFFICE_NPC_LIST.forEach((npc) => {
        const entry = parsed.entries[npc.id];
        const worker = officeRefs.npcWorkers[npc.id];
        if (!entry || !worker) return;
        const rad = setWorkerWorldPose(worker.group, entry.x, entry.y, entry.z, entry.rot);
        worker.baseRotationY = rad;
        const wc = workerCommuteByNpcId.get(npc.id);
        if (wc) {
          wc.homeWorldX = entry.x;
          wc.homeWorldY = entry.y;
          wc.homeWorldZ = entry.z;
          wc.homeRotY = rad;
          if (wc.phase === 'at_office') {
            wc.worldX = entry.x;
            wc.worldZ = entry.z;
          }
        }

        const movedFromDefault =
          Math.hypot(entry.x - npc.worldPos.x, entry.z - npc.worldPos.z) > 0.08;
        if (movedFromDefault) {
          const fwdX = Math.sin(rad);
          const fwdZ = Math.cos(rad);
          const standX = THREE.MathUtils.clamp(entry.x + fwdX * 1.15, -18.6, 32.4);
          const standZ = THREE.MathUtils.clamp(entry.z + fwdZ * 1.15, -6.8, 6.8);
          npcDynamicPose[npc.id] = {
            room: getRoomAtPos(entry.x, entry.z),
            worldPos: { x: entry.x, z: entry.z },
            standPos: { x: standX, z: standZ },
            viaPos: undefined,
            zoomPose: {
              camPos: [
                entry.x + fwdX * 1.45,
                entry.y + 1.48,
                entry.z + fwdZ * 1.45,
              ],
              lookAt: [entry.x, entry.y + 1.15, entry.z],
            },
          };
        } else {
          npcDynamicPose[npc.id] = {
            room: npc.room,
            worldPos: { ...npc.worldPos },
            standPos: { ...npc.standPos },
            viaPos: npc.viaPos ? { ...npc.viaPos } : undefined,
            zoomPose: {
              camPos: [...npc.zoomPose.camPos] as [number, number, number],
              lookAt: [...npc.zoomPose.lookAt] as [number, number, number],
            },
          };
        }
        appliedCount += 1;
      });

      return { appliedCount, errors: parsed.errors };
    };

    const cameraOrbit = {
      yaw: 0.22,
      pitch: 0.14,
      zoom: 0.72,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };

    const fpReach = { active: false, timer: 0, duration: 0.36 };
    const burstAnim = { active: false, timer: 0 };
    let hoveredId: WorkstationTargetId | null = null;
    let hoveredNpcId: OfficeNpcId | null = null;
    let hoveredHomeActionKey: string | null = null;
    let lastNearbyHomeActionKey = '';
    let lastNearbyNpcId: OfficeNpcId | null = null;
    let lastNearbySeatId: string | null = null;
    let lastNearbyDoorKey = '';
    let lastNearbyMinimarket = false;
    let lastNearbyScooter = false;
    let dayClock = 9.5;
    let lastClockLabel = '';
    const doorAngles: Record<RoomDoorId, number> = {
      r01_server: 0,
      r02_noc: 0,
      r03_storage: 0,
      r05_meeting: 0,
      r15_boss: 0,
    };
    const homeDoorOpenAmt: Record<HouseDoorId, number> = {
      home_front: 1,
      home_bedroom: 1,
      home_bathroom: 1,
    };
    const exitDoorOpenAmt: Record<string, number> = {
      exit_front: 0,
      exit_patio: 0,
      exit_west: 0,
      exit_east: 0,
    };
    let noticeTimer = 0;

    const triggerBurstAt = (x: number, z: number) => {
      burstRing.position.set(x, 0.035, z);
      burstRing.scale.setScalar(1);
      burstRingMat.opacity = 0.92;
      burstRing.visible = true;
      burstAnim.active = true;
      burstAnim.timer = 0;
    };

    const buildStatsSnapshot = (currentPhase: 'ready' | 'playing' | 'ended'): WorkstationStats => ({
      phase: currentPhase,
      currentRoom: getRoomAtPos(playerState.x, playerState.z),
      timeRemaining: simState.timeRemaining,
      totalTime: SESSION_DURATION_SEC,
      hasCableInHand: simState.hasCableInHand,
      port1Connected: simState.port1Connected,
      port2Connected: simState.port2Connected,
      cablesTidied: simState.cablesTidied,
      apConfigured: simState.apConfigured,
      rackChecked: simState.rackChecked,
      dhcpActive: simState.dhcpActive,
      vlan10Active: simState.vlan10Active,
      vlan20Active: simState.vlan20Active,
      crimpingVerified: simState.crimpingVerified,
      receptionPcFixed: simState.receptionPcFixed,
      osReinstalled: simState.osReinstalled,
      meetingLaptopFixed: simState.meetingLaptopFixed,
      bossReported: simState.bossReported,
      learningCorrectCount: simState.learningCorrectCount,
      learningAttemptsCount: simState.learningAttemptsCount,
      consultedNpcs: [...simState.consultedNpcs],
      internetSettings: { ...simState.internetSettings },
      victory: simState.victory,
      lifeAction: playerState.lifeAction,
      activeEmote: playerState.activeEmote,
      isRidingScooter: playerState.ridingScooter,
      nearServerUps:
        getRoomAtPos(playerState.x, playerState.z) === 'r01_server' ||
        Math.hypot(playerState.x - -12.0, playerState.z - -4.65) < 3.4,
    });

    const areAllTechTasksDone = () =>
      simState.port1Connected &&
      simState.port2Connected &&
      simState.cablesTidied &&
      simState.apConfigured &&
      simState.rackChecked &&
      simState.dhcpActive &&
      simState.receptionPcFixed &&
      simState.osReinstalled &&
      simState.meetingLaptopFixed;

    const getNpcInfo = (npcId: OfficeNpcId): NearbyNpcInfo => {
      const npc = OFFICE_NPCS[npcId];
      const pose = npcDynamicPose[npcId];
      const snapshot = buildStatsSnapshot(phaseRef.current);
      return {
        npcId,
        name: npc.name,
        role: npc.role,
        room: pose ? pose.room : npc.room,
        teaser: npc.shortTeaser,
        answered: simState.consultedNpcs.includes(npcId),
        taskDone: isNpcTargetSolved(npc.targetId, snapshot),
        targetId: npc.targetId,
      };
    };

    const pushStats = (overridePhase?: 'ready' | 'playing' | 'ended') => {
      const currentPhase = overridePhase ?? phaseRef.current;
      onStatsRef.current(buildStatsSnapshot(currentPhase));

      officeRefs.updateNocMonitor({
        port1Connected: simState.port1Connected,
        port2Connected: simState.port2Connected,
        cablesTidied: simState.cablesTidied,
        rackChecked: simState.rackChecked,
        dhcpActive: simState.dhcpActive,
        vlan10Active: simState.vlan10Active,
        hasCableInHand: simState.hasCableInHand,
        phase: currentPhase,
        victory: simState.victory,
        dnsPrimary: simState.internetSettings.dnsPrimary,
        wifiSsid: simState.internetSettings.wifiSsid,
        apConfigured: simState.apConfigured,
      });
    };

    const syncVisuals = () => {
      const busyLife =
        playerState.lifeAction === 'eat' ||
        playerState.lifeAction === 'drink' ||
        playerState.lifeAction === 'shower' ||
        playerState.lifeAction === 'work_laptop' ||
        playerState.activeEmote === 'coffee';
      techRig.heldCableGroup.visible = simState.hasCableInHand && !busyLife;
      techRig.heldFoodGroup.visible = playerState.lifeAction === 'eat';
      techRig.heldDrinkGroup.visible =
        playerState.lifeAction === 'drink' || playerState.activeEmote === 'coffee';
      techRig.sleepZzzGroup.visible = playerState.lifeAction === 'sleep';
      techRig.shadow.visible = playerState.lifeAction !== 'sleep';
      fpArmRig.heldCableGroup.visible = simState.hasCableInHand;

      // Living room TV screen ON during watch_tv
      const tvOn = playerState.lifeAction === 'watch_tv';
      const ex = outdoorRefs.houseExtras;
      if (tvOn) {
        ex.tvScreenMat.map = ex.tvShowTex;
        ex.tvScreenMat.color.setHex(0xffffff);
        ex.tvScreenMat.emissive.setHex(0xffffff);
        ex.tvScreenMat.emissiveMap = ex.tvShowTex;
        ex.tvScreenMat.emissiveIntensity = 0.72;
      } else {
        ex.tvScreenMat.map = null;
        ex.tvScreenMat.emissiveMap = null;
        ex.tvScreenMat.color.setHex(0x090b0f);
        ex.tvScreenMat.emissive.setHex(0x000000);
        ex.tvScreenMat.emissiveIntensity = 0;
      }
      ex.tvScreenMat.needsUpdate = true;
      ex.tvGlowLight.intensity = tvOn ? 1.1 : 0;
      ex.showerFxGroup.visible = playerState.lifeAction === 'shower';

      officeRefs.pc1Cable.visible = simState.port1Connected;
      officeRefs.pc2Cable.visible = simState.port2Connected;

      officeRefs.pc1LedMat.color.setHex(simState.port1Connected ? 0x10b981 : 0xf59e0b);
      officeRefs.pc1LedMat.emissive.setHex(simState.port1Connected ? 0x10b981 : 0xf59e0b);
      officeRefs.pc2LedMat.color.setHex(simState.port2Connected ? 0x10b981 : 0xf59e0b);
      officeRefs.pc2LedMat.emissive.setHex(simState.port2Connected ? 0x10b981 : 0xf59e0b);

      officeRefs.updateStationScreen(
        'client_pc_1',
        simState.port1Connected ? 'online' : 'no_cable',
        'Workstation PC-01',
        simState.port1Connected ? 'CAT6 LINK UP · 1000 Mbps' : 'Network Cable Unplugged',
        simState.port1Connected
          ? simState.dhcpActive
            ? 'IP 192.168.10.101 · Internet OK'
            : 'Kabel OK · Aktifkan DHCP di R.02'
          : 'Ambil Cat6 di R.03 & colok RJ45'
      );

      officeRefs.updateStationScreen(
        'client_pc_2',
        simState.port2Connected ? 'online' : 'no_cable',
        'Workstation PC-02',
        simState.port2Connected ? 'CAT6 LINK UP · 1000 Mbps' : 'Network Cable Unplugged',
        simState.port2Connected
          ? simState.dhcpActive
            ? 'IP 192.168.10.102 · Internet OK'
            : 'Kabel OK · Aktifkan DHCP di R.02'
          : 'Ambil Cat6 di R.03 & colok RJ45'
      );

      officeRefs.updateStationScreen(
        'employee_pc_reception',
        simState.receptionPcFixed ? 'online' : 'no_internet',
        'PC Resepsionis',
        simState.receptionPcFixed ? 'CONNECTED · DNS 1.1.1.1' : 'ERR_NAME_NOT_RESOLVED',
        simState.receptionPcFixed
          ? 'DHCP Renew & Flush DNS Berhasil'
          : 'IP 169.254.12.4 · Cek DNS/DHCP'
      );

      officeRefs.updateStationScreen(
        'employee_pc_os',
        simState.osReinstalled ? 'online' : 'bsod',
        'PC Karyawan Divisi A',
        simState.osReinstalled ? 'WINDOWS 11 PRO · READY' : 'BSOD: INACCESSIBLE_BOOT',
        simState.osReinstalled
          ? 'OS C: Baru + Driver LAN/VGA OK'
          : 'Install Ulang Windows & Driver'
      );

      officeRefs.updateStationScreen(
        'employee_pc_meeting',
        simState.meetingLaptopFixed ? 'online' : 'wifi_disabled',
        'Laptop Presentasi',
        simState.meetingLaptopFixed ? `Wi-Fi: ${simState.internetSettings.wifiSsid}` : 'Wi-Fi Adapter Disabled',
        simState.meetingLaptopFixed
          ? 'Driver Adapter OK · WPA3 Terhubung'
          : 'Cek Device Manager -> Enable'
      );

      officeRefs.serverStatusMat.color.setHex(simState.rackChecked ? 0x10b981 : 0xf59e0b);
      officeRefs.serverStatusMat.emissive.setHex(simState.rackChecked ? 0x10b981 : 0xf59e0b);

      officeRefs.apRingMat.color.setHex(simState.apConfigured ? 0x10b981 : 0xf59e0b);
      officeRefs.apRingMat.emissive.setHex(simState.apConfigured ? 0x10b981 : 0xf59e0b);

      officeRefs.messyCablesGroup.visible = !simState.cablesTidied;
      officeRefs.tidiedCablesGroup.visible = simState.cablesTidied;

      // Objective Floating Beacons visibility
      const needCable = !simState.port1Connected || !simState.port2Connected;
      officeRefs.beacons.utp_spool.visible = needCable && !simState.hasCableInHand;
      officeRefs.beacons.client_pc_1.visible = !simState.port1Connected;
      officeRefs.beacons.client_pc_2.visible = !simState.port2Connected;
      officeRefs.beacons.messy_cables.visible = !simState.cablesTidied;
      officeRefs.beacons.ap_mount.visible = !simState.apConfigured;
      officeRefs.beacons.server_rack.visible = !simState.rackChecked;
      officeRefs.beacons.cli_monitor.visible = !simState.dhcpActive;
      officeRefs.beacons.employee_pc_reception.visible = !simState.receptionPcFixed;
      officeRefs.beacons.employee_pc_os.visible = !simState.osReinstalled;
      officeRefs.beacons.employee_pc_meeting.visible = !simState.meetingLaptopFixed;
      const allTechDone = areAllTechTasksDone();
      officeRefs.beacons.boss_report.visible = allTechDone && !simState.bossReported;
      officeRefs.bossReportBadge.visible = allTechDone && !simState.bossReported;

      // Wi-Fi Signal Rings
      officeRefs.wifiWaveRings.forEach((ring) => {
        ring.visible = simState.apConfigured;
      });

      // Employee Help Pop-up Badges (visible for employees at office who still need help)
      const snapshot = buildStatsSnapshot(phaseRef.current);
      OFFICE_NPC_LIST.forEach((npc) => {
        const w = officeRefs.npcWorkers[npc.id];
        if (w?.helpBadge) {
          const wc = workerCommuteByNpcId.get(npc.id);
          const atOffice = !wc || wc.phase === 'at_office';
          const taskDone = isNpcTargetSolved(npc.targetId, snapshot);
          w.helpBadge.visible = atOffice && !taskDone;
        }
      });
    };

    const showNotice = (msg: string, durationSec = 2.8) => {
      onNoticeRef.current(msg);
      noticeTimer = durationSec;
    };

    const checkVictory = () => {
      if (simState.victory) return;
      const allTechDone = areAllTechTasksDone();
      if (allTechDone && !simState.bossReported) {
        if (!simState.bossReadyNotified) {
          simState.bossReadyNotified = true;
          sfx.playPowerRestore();
          showNotice(
            'Semua 9 tugas selesai! Silakan menuju R.15 Lapor ke Atasan.',
            5.0
          );
        }
        return;
      }
      if (allTechDone && simState.bossReported) {
        simState.victory = true;
        sfx.playVictory();
        pushStats('ended');
      }
    };

    const isClosedDoorRoom = (roomId: RoomId): roomId is RoomDoorId =>
      roomId === 'r01_server' ||
      roomId === 'r02_noc' ||
      roomId === 'r03_storage' ||
      roomId === 'r05_meeting' ||
      roomId === 'r15_boss';

    const isRoomClosed = (roomId: RoomId): roomId is RoomDoorId =>
      isClosedDoorRoom(roomId) && !simState.doorOpen[roomId];

    const isBoundaryClosed = (fromRoom: RoomId, toRoom: RoomId): boolean =>
      fromRoom !== toRoom && (isRoomClosed(fromRoom) || isRoomClosed(toRoom));

    const isInsideMinimarket = (x: number, z: number) =>
      x >= 8.2 && x <= 16.2 && z >= 25.4 && z <= 32.2;

    const isInsideMbakItHouse = (x: number, z: number) =>
      x >= 16.9 && x <= 24.3 && z >= 25.6 && z <= 35.2;

    const buildCorridorPathTo = (
      targetX: number,
      targetZ: number,
      targetId?: WorkstationTargetId,
      viaPos?: { x: number; z: number },
      quiet = false
    ): { blockedDoor?: AnyDoorId; stopPos?: { x: number; z: number } } => {
      const points: Array<{ x: number; z: number }> = [];
      const startRoom = getRoomAtPos(playerState.x, playerState.z);
      const endRoom = getRoomAtPos(targetX, targetZ);
      const startInMinimarket = isInsideMinimarket(playerState.x, playerState.z);
      const endInMinimarket = isInsideMinimarket(targetX, targetZ);
      const startInHouse = isInsideMbakItHouse(playerState.x, playerState.z);
      const endInHouse = isInsideMbakItHouse(targetX, targetZ);

      if (startInMinimarket && !endInMinimarket) {
        points.push({ x: 12.2, z: 26.2 });
        points.push({ x: 12.2, z: 24.3 });
      }
      if (startInHouse && !endInHouse) {
        if (playerState.x >= 21.5 && playerState.z >= 32.6) {
          if (!simState.homeDoorOpen.home_bathroom) {
            const stopPos = { x: 22.06, z: 33.18 };
            playerState.waypoints = [stopPos];
            if (!quiet) showNotice('Pintu Kamar Mandi tertutup · Klik pintu atau tekan [G] untuk keluar.', 2.6);
            return { blockedDoor: 'home_bathroom', stopPos };
          }
          points.push({ x: 22.05, z: 33.1 });
          points.push({ x: 22.05, z: 32.0 });
        }
        if (playerState.z > 29.8) {
          if (!simState.homeDoorOpen.home_bedroom) {
            const stopPos = { x: 20.52, z: 30.38 };
            points.push(stopPos);
            playerState.waypoints = points;
            if (!quiet) showNotice('Pintu Kamar Tidur tertutup · Klik pintu atau tekan [G] untuk keluar.', 2.6);
            return { blockedDoor: 'home_bedroom', stopPos };
          }
          points.push({ x: 20.55, z: 29.8 });
        }
        if (!simState.homeDoorOpen.home_front) {
          const stopPos = { x: 20.6, z: 26.2 };
          points.push(stopPos);
          playerState.waypoints = points;
          if (!quiet) showNotice('Pintu Depan Rumah tertutup · Klik pintu atau tekan [G] untuk keluar.', 2.6);
          return { blockedDoor: 'home_front', stopPos };
        }
        points.push({ x: 20.6, z: 26.4 });
        points.push({ x: 20.6, z: 24.3 });
      }

      const startOutsideOffice = startRoom === 'outdoor' || startRoom === 'home';
      const endOutsideOffice = endRoom === 'outdoor' || endRoom === 'home';

      if (startRoom !== endRoom) {
        if (isRoomClosed(startRoom)) {
          const def = ROOM_DOOR_BY_ID[startRoom];
          const stopPos = { x: def.x, z: def.z - 0.56 };
          playerState.waypoints = [stopPos];
          if (!quiet) showNotice(`${def.label} tertutup · Buka pintu [G] untuk keluar.`, 2.6);
          return { blockedDoor: startRoom, stopPos };
        }

        if (startOutsideOffice && !endOutsideOffice) {
          // Always enter cleanly through the unified Main Entrance & Exit Portal (x = -12, z = 7.5)
          const routeZ = startInMinimarket || startInHouse ? 24.3 : playerState.z;
          const routeX = startInMinimarket ? 12.2 : startInHouse ? 20.6 : playerState.x;
          if (routeZ < 8.5) {
            if (routeX >= 33) {
              points.push({ x: 34.8, z: 9.2 });
            } else if (routeX <= -15) {
              points.push({ x: -20.6, z: 9.2 });
            } else if (routeZ < -7.5) {
              points.push({ x: routeX < 9 ? -20.6 : 34.8, z: -9.0 });
              points.push({ x: routeX < 9 ? -20.6 : 34.8, z: 9.2 });
            }
          }
          points.push({ x: -12, z: 9.0 });
          points.push({ x: -12, z: 6.2 });
          if (endRoom !== 'r06_reception') {
            points.push({ x: -12, z: 0 });
          }
        } else if (startRoom !== 'corridor' && !startOutsideOffice) {
          if (!(startRoom === 'r06_reception' && endOutsideOffice)) {
            const exitX = getBayCenterX(playerState.x);
            points.push({ x: exitX, z: playerState.z < 0 ? -1.45 : 1.45 });
            points.push({ x: exitX, z: 0 });
          }
        }

        if (endOutsideOffice) {
          // Always exit cleanly through the unified Main Entrance & Exit Portal (x = -12, z = 7.5)
          if (!startOutsideOffice) {
            if (startRoom !== 'r06_reception') {
              points.push({ x: -12, z: 0 });
            }
            points.push({ x: -12, z: 6.2 });
            points.push({ x: -12, z: 9.0 });
          }
          if (targetZ < 8.5) {
            if (targetX <= -15) {
              points.push({ x: -20.6, z: 9.2 });
            } else if (targetX >= 33) {
              points.push({ x: 34.8, z: 9.2 });
            } else if (targetZ < -7.5) {
              points.push({ x: targetX < 9 ? -20.6 : 34.8, z: 9.2 });
              points.push({ x: targetX < 9 ? -20.6 : 34.8, z: -9.0 });
            }
          }
        } else {
          if (isRoomClosed(endRoom)) {
            const def = ROOM_DOOR_BY_ID[endRoom];
            const stopPos = { x: def.x, z: def.z + 0.56 };
            points.push({ x: def.x, z: 0 });
            points.push(stopPos);
            playerState.waypoints = points;
            if (!quiet) showNotice(`${def.label} tertutup · Klik pintu atau tekan [G] untuk masuk.`, 2.6);
            return { blockedDoor: endRoom, stopPos };
          }
          if (endRoom !== 'corridor' && !(startOutsideOffice && endRoom === 'r06_reception')) {
            const enterX = getBayCenterX(targetX);
            points.push({ x: enterX, z: 0 });
            points.push({ x: enterX, z: targetZ < 0 ? -1.55 : 1.55 });
          }
        }
      }
      if (viaPos) {
        points.push(viaPos);
      } else if (targetId === 'employee_pc_os') {
        points.push({ x: -4.1, z: 3.1 });
      }
      if (!startInMinimarket && endInMinimarket) {
        points.push({ x: 12.2, z: 24.3 });
        points.push({ x: 12.2, z: 26.2 });
      }
      if (!startInHouse && endInHouse) {
        if (!simState.homeDoorOpen.home_front) {
          const stopPos = { x: 20.6, z: 24.95 };
          points.push({ x: 20.6, z: 24.3 });
          points.push(stopPos);
          playerState.waypoints = points;
          if (!quiet) showNotice('Pintu Depan Rumah tertutup · Klik pintu atau tekan [G] untuk masuk.', 2.6);
          return { blockedDoor: 'home_front', stopPos };
        }
        points.push({ x: 20.6, z: 24.3 });
        points.push({ x: 20.6, z: 26.4 });
      }
      if (endInHouse) {
        const startZ = startInHouse ? playerState.z : 26.4;
        const startX = startInHouse ? playerState.x : 20.6;
        const inBathNow = startInHouse && startX >= 21.5 && startZ >= 32.6;
        const targetInBath = targetX >= 21.5 && targetZ >= 32.6;
        if (inBathNow && !targetInBath) {
          if (!simState.homeDoorOpen.home_bathroom) {
            const stopPos = { x: 22.06, z: 33.18 };
            playerState.waypoints = [stopPos];
            if (!quiet) showNotice('Pintu Kamar Mandi tertutup · Klik pintu atau tekan [G] untuk keluar.', 2.6);
            return { blockedDoor: 'home_bathroom', stopPos };
          }
          points.push({ x: 22.05, z: 33.1 });
          points.push({ x: 22.05, z: 32.0 });
        }
        if ((startZ < 29.8 && targetZ > 29.8) || (startZ > 29.8 && targetZ < 29.8)) {
          if (!simState.homeDoorOpen.home_bedroom) {
            const stopPos = { x: 20.52, z: startZ < 29.8 ? 29.2 : 30.38 };
            points.push(stopPos);
            playerState.waypoints = points;
            if (!quiet) showNotice('Pintu Kamar Tidur tertutup · Klik pintu atau tekan [G] untuk buka.', 2.6);
            return { blockedDoor: 'home_bedroom', stopPos };
          }
          points.push({ x: 20.55, z: 29.8 });
        }
        if (!inBathNow && targetInBath) {
          if (!simState.homeDoorOpen.home_bathroom) {
            const stopPos = { x: 22.06, z: 32.0 };
            points.push(stopPos);
            playerState.waypoints = points;
            if (!quiet) showNotice('Pintu Kamar Mandi tertutup · Klik pintu atau tekan [G] untuk masuk.', 2.6);
            return { blockedDoor: 'home_bathroom', stopPos };
          }
          points.push({ x: 22.05, z: 32.0 });
          points.push({ x: 22.05, z: 33.1 });
        }
      }
      points.push({ x: targetX, z: targetZ });
      playerState.waypoints = points;
      return {};
    };

    const isHouseDoorId = (id: AnyDoorId): id is HouseDoorId =>
      id === 'home_front' || id === 'home_bedroom' || id === 'home_bathroom';

    const isAnyDoorOpen = (id: AnyDoorId): boolean =>
      isHouseDoorId(id) ? simState.homeDoorOpen[id] : simState.doorOpen[id];

    const getNearestDoor = (maxDist = 2.35): { id: AnyDoorId; x: number; z: number; label: string } | null => {
      let best: { id: AnyDoorId; x: number; z: number; label: string } | null = null;
      let bestDist = maxDist;
      for (const d of [...ROOM_DOORS, ...HOME_DOORS]) {
        const dist = Math.hypot(playerState.x - d.x, playerState.z - d.z);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      }
      return best;
    };

    const setRoomDoorOpen = (doorId: AnyDoorId, nextOpen: boolean, announce = true) => {
      const def = ALL_DOOR_BY_ID[doorId];
      if (!def) return;
      if (isHouseDoorId(doorId)) {
        if (simState.homeDoorOpen[doorId] === nextOpen) return;
        simState.homeDoorOpen[doorId] = nextOpen;
        if (
          !nextOpen &&
          Math.abs(playerState.x - def.x) < 1.05 &&
          Math.abs(playerState.z - def.z) < 0.52
        ) {
          playerState.z = playerState.z <= def.z ? def.z - 0.56 : def.z + 0.56;
        }
      } else {
        if (simState.doorOpen[doorId] === nextOpen) return;
        simState.doorOpen[doorId] = nextOpen;
        if (
          !nextOpen &&
          Math.abs(playerState.x - def.x) < 1.15 &&
          Math.abs(playerState.z - def.z) < 0.52
        ) {
          playerState.z = playerState.z <= def.z ? def.z - 0.56 : def.z + 0.56;
        }
      }
      if (!nextOpen) {
        const currentRoomNow = getRoomAtPos(playerState.x, playerState.z);
        const lastWp = playerState.waypoints[playerState.waypoints.length - 1];
        if (lastWp && (isHouseDoorId(doorId) || getRoomAtPos(lastWp.x, lastWp.z) !== currentRoomNow)) {
          playerState.waypoints = [];
          playerState.pendingInteract = null;
          playerState.pendingNpcInteract = null;
          playerState.pendingSeatId = null;
          destRing.visible = false;
        }
      }
      playerState.interactAnimTimer = 0.28;
      fpReach.active = true;
      fpReach.timer = 0;
      sfx.playPickup();

      const near = getNearestDoor(2.35);
      if (near && near.id === doorId) {
        lastNearbyDoorKey = `${doorId}:${nextOpen ? 1 : 0}`;
        onNearbyDoorRef.current({ id: doorId, label: near.label, open: nextOpen });
      }
      if (announce) {
        showNotice(
          nextOpen ? `${def.label} dibuka.` : `${def.label} ditutup rapat.`,
          2.0
        );
      }
    };

    const sitOnSeat = (seat: OfficeSeatDef) => {
      playerState.waypoints = [];
      playerState.pendingInteract = null;
      playerState.pendingNpcInteract = null;
      playerState.pendingSeatId = null;
      playerState.pendingDoorToggle = null;
      playerState.moving = false;
      destRing.visible = false;
      playerState.seatedSeat = seat;
      playerState.x = seat.x;
      playerState.z = seat.z;
      playerState.facing = seat.facing;
      lastNearbySeatId = null;
      onNearbySeatRef.current(null);
      onSeatedRef.current(true);
      sfx.playPickup();
      showNotice(`Duduk di ${seat.label} · Tekan [F] atau WASD untuk berdiri`, 2.6);
    };

    const standUpFromSeat = () => {
      const seat = playerState.seatedSeat;
      if (!seat) return;
      playerState.seatedSeat = null;
      playerState.x = seat.standX;
      playerState.z = seat.standZ;
      onSeatedRef.current(false);
    };

    const stopLifeAction = (quiet = false) => {
      const prev = playerState.lifeAction;
      if (prev === 'none') return;
      playerState.lifeAction = 'none';
      playerState.lifeActionTimer = 0;
      playerState.remoteWorkEarnTimer = 0;
      if (prev === 'sleep') {
        techRig.group.rotation.order = 'XYZ';
        techRig.group.rotation.x = 0;
        techRig.group.rotation.z = 0;
        playerState.x = HOME_BED_SPOT.standX;
        playerState.y = 0;
        playerState.z = HOME_BED_SPOT.standZ;
        playerState.facing = Math.PI / 2;
        if (!quiet) showNotice('Bangun dari tidur.', 2.0);
      } else if (prev === 'shower') {
        if (!quiet) showNotice('Selesai mandi · Badan terasa segar kembali!', 2.4);
      } else if (prev === 'watch_tv') {
        if (!quiet) showNotice('TV dimatikan.', 1.8);
      } else if (prev === 'work_laptop') {
        if (!quiet) showNotice('Selesai sesi kerja remote di kamar.', 2.0);
      } else if (!quiet) {
        showNotice(prev === 'eat' ? 'Selesai makan.' : 'Selesai minum.', 1.8);
      }
      syncVisuals();
      pushStats();
    };

    const startLifeAction = (
      action: TriggerableLifeAction,
      customNotice?: string
    ) => {
      playerState.waypoints = [];
      playerState.pendingInteract = null;
      playerState.pendingNpcInteract = null;
      playerState.pendingSeatId = null;
      playerState.pendingDoorToggle = null;
      playerState.pendingMinimarketShop = false;
      playerState.pendingLifeAction = null;
      playerState.pendingSupplySpotId = null;
      playerState.moving = false;
      playerState.activeEmote = 'none';
      playerState.emoteTimer = 0;
      destRing.visible = false;

      if (action === 'sleep') {
        standUpFromSeat();
        playerState.lifeAction = 'sleep';
        playerState.lifeActionTimer = 0;
        playerState.x = HOME_BED_SPOT.x;
        playerState.y = HOME_BED_SPOT.y;
        playerState.z = HOME_BED_SPOT.z;
        playerState.facing = Math.PI / 2;
        sfx.playPickup();
        showNotice(
          customNotice ?? 'Mbak IT sedang tidur · Klik "Skip ke Pagi (06:30)" atau Bangun.',
          3.2
        );
      } else if (action === 'shower') {
        standUpFromSeat();
        playerState.lifeAction = 'shower';
        playerState.lifeActionTimer = 9.0;
        playerState.x = SUPPLY_SPOTS.home_shower.approachX;
        playerState.z = SUPPLY_SPOTS.home_shower.approachZ;
        playerState.facing = SUPPLY_SPOTS.home_shower.facing;
        sfx.playShowerSplash();
        showNotice(
          customNotice ?? 'Sedang mandi air hangat di shower... (uap & air menyala)',
          3.0
        );
      } else if (action === 'watch_tv') {
        if (SEAT_MAP.seat_home_sofa && playerState.seatedSeat?.id !== 'seat_home_sofa') {
          sitOnSeat(SEAT_MAP.seat_home_sofa);
        }
        playerState.lifeAction = 'watch_tv';
        playerState.lifeActionTimer = 0;
        sfx.playPickup();
        showNotice(customNotice ?? 'Nonton Solo Chill TV santai di sofa...', 2.8);
      } else if (action === 'work_laptop') {
        if (SEAT_MAP.seat_home_desk && playerState.seatedSeat?.id !== 'seat_home_desk') {
          sitOnSeat(SEAT_MAP.seat_home_desk);
        }
        playerState.lifeAction = 'work_laptop';
        playerState.lifeActionTimer = 0;
        playerState.remoteWorkEarnTimer = 5.5;
        sfx.playCliCommand();
        showNotice(
          customNotice ?? 'Membuka laptop kerja remote · Honor tiket WFH masuk otomatis!',
          3.0
        );
      } else if (action === 'eat') {
        playerState.lifeAction = 'eat';
        playerState.lifeActionTimer = 4.2;
        sfx.playPickup();
        showNotice(customNotice ?? 'Mengambil makanan & sedang makan...', 2.6);
      } else {
        playerState.lifeAction = 'drink';
        playerState.lifeActionTimer = 3.2;
        sfx.playPickup();
        showNotice(customNotice ?? 'Mengambil minuman & sedang minum...', 2.4);
      }
      syncVisuals();
      pushStats();
    };

    const resolveClosestSupplySpot = (action: TriggerableLifeAction): SupplySpotDef => {
      if (action === 'sleep') return SUPPLY_SPOTS.home_sleep;
      if (action === 'shower') return SUPPLY_SPOTS.home_shower;
      if (action === 'watch_tv') return SUPPLY_SPOTS.home_tv;
      if (action === 'work_laptop') return SUPPLY_SPOTS.home_laptop;
      const inOrNearHome = playerState.x >= 13 && playerState.z >= 15;
      if (inOrNearHome) {
        return action === 'eat' ? SUPPLY_SPOTS.home_eat : SUPPLY_SPOTS.home_drink;
      }
      const candidates = SUPPLY_SPOT_LIST.filter(
        (s) => s.action === action && s.room !== 'home'
      );
      let best = candidates[0];
      let bestDist = Infinity;
      for (const spot of candidates) {
        const d = Math.hypot(playerState.x - spot.approachX, playerState.z - spot.approachZ);
        if (d < bestDist) {
          bestDist = d;
          best = spot;
        }
      }
      return best;
    };

    const triggerLifeAction = (
      action: TriggerableLifeAction | 'wake',
      requestedSpotId?: SupplySpotId
    ) => {
      if (action === 'wake') {
        stopLifeAction(false);
        return;
      }
      if (playerState.lifeAction === action) {
        if (action === 'sleep' || action === 'watch_tv' || action === 'work_laptop' || action === 'shower') {
          stopLifeAction(false);
        }
        return;
      }
      if (playerState.lifeAction !== 'none') {
        stopLifeAction(true);
      }

      const spot =
        requestedSpotId && SUPPLY_SPOTS[requestedSpotId]?.action === action
          ? SUPPLY_SPOTS[requestedSpotId]
          : resolveClosestSupplySpot(action);

      if (action === 'sleep') {
        standUpFromSeat();
        const distBed = Math.hypot(
          playerState.x - spot.approachX,
          playerState.z - spot.approachZ
        );
        if (distBed < 2.2 && isInsideMbakItHouse(playerState.x, playerState.z)) {
          startLifeAction('sleep');
          return;
        }
        const route = buildCorridorPathTo(spot.approachX, spot.approachZ);
        if (route.stopPos) {
          playerState.pendingLifeAction = null;
          playerState.pendingSupplySpotId = null;
          destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
          destRing.visible = true;
          return;
        }
        playerState.pendingLifeAction = 'sleep';
        playerState.pendingSupplySpotId = spot.id;
        destRing.position.set(spot.approachX, 0.025, spot.approachZ);
        destRing.visible = true;
        showNotice('Menuju kasur kamar tidur Rumah Mbak IT untuk tidur...', 2.4);
        return;
      }

      const needsSeat = action === 'eat' || action === 'watch_tv' || action === 'work_laptop';
      const alreadyAtSeat =
        needsSeat && Boolean(spot.seatId && playerState.seatedSeat?.id === spot.seatId);
      const distSpot = Math.hypot(
        playerState.x - spot.approachX,
        playerState.z - spot.approachZ
      );
      if (
        alreadyAtSeat ||
        (distSpot < 1.55 && !isBoundaryClosed(getRoomAtPos(playerState.x, playerState.z), spot.room))
      ) {
        if (needsSeat && spot.seatId && SEAT_MAP[spot.seatId] && !playerState.seatedSeat) {
          sitOnSeat(SEAT_MAP[spot.seatId]);
        } else if (!playerState.seatedSeat) {
          playerState.facing = spot.facing;
        }
        startLifeAction(
          action,
          action === 'eat'
            ? `Ambil makanan di ${spot.label} · Sedang makan...`
            : action === 'drink'
              ? `Ambil minuman di ${spot.label} · Sedang minum...`
              : undefined
        );
        return;
      }

      standUpFromSeat();
      const route = buildCorridorPathTo(spot.approachX, spot.approachZ);
      if (route.stopPos) {
        playerState.pendingLifeAction = null;
        playerState.pendingSupplySpotId = null;
        playerState.pendingSeatId = null;
        destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
        destRing.visible = true;
        return;
      }
      playerState.pendingSeatId = needsSeat && spot.seatId ? spot.seatId : null;
      playerState.pendingLifeAction = action;
      playerState.pendingSupplySpotId = spot.id;
      destRing.position.set(spot.approachX, 0.025, spot.approachZ);
      destRing.visible = true;
      const walkMsg =
        action === 'eat'
          ? `Menuju ${spot.label} untuk ambil makanan...`
          : action === 'drink'
            ? `Menuju ${spot.label} untuk ambil minuman...`
            : action === 'shower'
              ? 'Menuju shower kamar mandi...'
              : action === 'watch_tv'
                ? 'Menuju sofa ruang tamu untuk nonton TV...'
                : 'Menuju meja kerja kamar untuk buka laptop remote...';
      showNotice(walkMsg, 2.2);
    };

    const resetSimulation = (nextPhase: 'ready' | 'playing') => {
      simState.timeRemaining = SESSION_DURATION_SEC;
      simState.hasCableInHand = false;
      simState.port1Connected = false;
      simState.port2Connected = false;
      simState.cablesTidied = false;
      simState.apConfigured = false;
      simState.rackChecked = false;
      simState.dhcpActive = false;
      simState.vlan10Active = false;
      simState.vlan20Active = false;
      simState.crimpingVerified = false;
      simState.receptionPcFixed = false;
      simState.osReinstalled = false;
      simState.meetingLaptopFixed = false;
      simState.bossReported = false;
      simState.doorOpen = {
        r01_server: false,
        r02_noc: false,
        r03_storage: false,
        r05_meeting: false,
        r15_boss: false,
      };
      simState.homeDoorOpen = {
        home_front: true,
        home_bedroom: true,
        home_bathroom: true,
      };
      simState.bossReadyNotified = false;
      simState.learningCorrectCount = 0;
      simState.learningAttemptsCount = 0;
      simState.consultedNpcs = [];
      simState.internetSettings = { ...DEFAULT_INTERNET_SETTINGS };
      simState.victory = false;

      const savedTech = parsePeoplePositionsTxt(loadSavedPeoplePositionsTxt()).entries.teknisi;
      playerState.x = savedTech ? savedTech.x : 0;
      playerState.y = savedTech ? savedTech.y : 0;
      playerState.z = savedTech ? savedTech.z : 0;
      playerState.facing = savedTech ? THREE.MathUtils.degToRad(savedTech.rot) : 0;
      playerState.waypoints = [];
      playerState.pendingInteract = null;
      playerState.pendingNpcInteract = null;
      playerState.pendingSeatId = null;
      playerState.pendingDoorToggle = null;
      playerState.pendingMinimarketShop = false;
      playerState.pendingLifeAction = null;
      playerState.pendingSupplySpotId = null;
      playerState.seatedSeat = null;
      playerState.lifeAction = 'none';
      playerState.lifeActionTimer = 0;
      playerState.remoteWorkEarnTimer = 0;
      playerState.activeEmote = 'none';
      playerState.emoteTimer = 0;
      playerState.ridingScooter = false;
      playerState.pendingMountScooter = false;
      playerState.activeScooterIndex = 0;
      playerState.pendingScooterIndex = 0;
      outdoorRefs.scooters.forEach((sc, idx) => {
        const st = scooterStates[idx];
        st.x = sc.homePos.x;
        st.z = sc.homePos.z;
        st.facing = sc.homePos.rotY + Math.PI;
        st.lean = 0;
        st.steerAngle = 0;
        st.wheelSpin = 0;
        sc.group.position.set(st.x, 0, st.z);
        sc.group.rotation.set(0, sc.homePos.rotY, 0);
        sc.steerGroup.rotation.y = 0;
      });
      dayClock = 9.5;
      lastClockLabel = '';
      lastAfterHours = false;
      lastLunchRush = false;
      onAfterHoursRef.current?.(false);
      workerCommutes.forEach(resetWorkerToOffice);
      techRig.group.rotation.order = 'XYZ';
      techRig.group.rotation.x = 0;
      techRig.group.rotation.z = 0;
      lastNearbyNpcId = null;
      lastNearbySeatId = null;
      lastNearbyDoorKey = '';
      lastNearbyHomeActionKey = '';
      lastNearbyMinimarket = false;
      lastNearbyScooter = false;
      onNearbyScooterRef.current?.(false);
      (Object.keys(doorAngles) as RoomDoorId[]).forEach((id) => {
        doorAngles[id] = 0;
        const pivots = officeRefs.roomDoors[id];
        if (pivots) {
          pivots.leftPivot.rotation.y = 0;
          pivots.rightPivot.rotation.y = 0;
        }
      });
      (Object.keys(homeDoorOpenAmt) as HouseDoorId[]).forEach((id) => {
        homeDoorOpenAmt[id] = 1;
        const hd = outdoorRefs.homeDoors[id];
        if (hd) {
          if (hd.leftPivot) hd.leftPivot.rotation.y = hd.openAngleLeft;
          if (hd.rightPivot) hd.rightPivot.rotation.y = hd.openAngleRight;
        }
      });
      onNearbyNpcRef.current(null);
      onNearbySeatRef.current(null);
      onSeatedRef.current(false);
      onNearbyDoorRef.current(null);
      onNearbyMinimarketRef.current?.(false);
      onHoverNpcRef.current(null);
      onHoverHomeActionRef.current?.(null);
      onNearbyHomeActionRef.current?.(null);
      destRing.visible = false;

      noticeTimer = 0;
      onNoticeRef.current(null);
      syncVisuals();
      pushStats(nextPhase);
    };

    const resolveCollision = (nx: number, nz: number, oldX: number, oldZ: number) => {
      const r = 0.34;
      const wallMargin = r + 0.08;
      let rx = THREE.MathUtils.clamp(nx, -46.5, 76.5);
      let rz = THREE.MathUtils.clamp(nz, -16.4, 37.8);

      // North building back wall (z = -7.5) across building width [-15.1, 33.1]
      if ((rx >= -15.2 && rx <= 33.2) || (oldX >= -15.2 && oldX <= 33.2)) {
        const crossedBack =
          (oldZ <= -7.5 && rz > -7.5 - wallMargin) ||
          (oldZ >= -7.5 && rz < -7.5 + wallMargin);
        if (Math.abs(rz - -7.5) < wallMargin || crossedBack) {
          rz = oldZ <= -7.5 ? -7.5 - wallMargin : -7.5 + wallMargin;
        }
      }

      // West (-15 for North/corridor wing) & East (33) building side walls
      for (const sx of [-15, 33]) {
        const zLimit = sx === -15 ? 1.32 : 7.6;
        if ((rz >= -7.6 && rz <= zLimit) && (oldZ >= -7.6 && oldZ <= zLimit)) {
          const crossedSide =
            (oldX <= sx && rx > sx - wallMargin) ||
            (oldX >= sx && rx < sx + wallMargin);
          if (Math.abs(rx - sx) < wallMargin || crossedSide) {
            rx = oldX <= sx ? sx - wallMargin : sx + wallMargin;
          }
        }
      }

      // Expanded Reception West Wing Outer West Wall (x = -19.2 along z = 1.25..7.6) & North Wall (z = 1.3 along x = -19.3..-15.0)
      if ((rz >= 1.25 && rz <= 7.6) || (oldZ >= 1.25 && oldZ <= 7.6)) {
        const crossedRecWest =
          (oldX <= -19.2 && rx > -19.2 - wallMargin) ||
          (oldX >= -19.2 && rx < -19.2 + wallMargin);
        if (Math.abs(rx - -19.2) < wallMargin || crossedRecWest) {
          rx = oldX <= -19.2 ? -19.2 - wallMargin : -19.2 + wallMargin;
        }
      }
      if ((rx >= -19.3 && rx <= -15.0) || (oldX >= -19.3 && oldX <= -15.0)) {
        const crossedRecNorth =
          (oldZ <= 1.3 && rz > 1.3 - wallMargin) ||
          (oldZ >= 1.3 && rz < 1.3 + wallMargin);
        if (Math.abs(rz - 1.3) < wallMargin || crossedRecNorth) {
          rz = oldZ <= 1.3 ? 1.3 - wallMargin : 1.3 + wallMargin;
        }
      }

      // South building perimeter (z = 7.5), open ONLY at the unified Main Entrance & Exit (x = -12)
      if ((rx >= -19.3 && rx <= 33.2) || (oldX >= -19.3 && oldX <= 33.2)) {
        const inMainPortal = Math.abs(rx - -12) < 1.18 && Math.abs(oldX - -12) < 1.18;
        if (!inMainPortal) {
          const crossedSouthPerim =
            (oldZ <= 7.5 && rz > 7.5 - wallMargin) ||
            (oldZ >= 7.5 && rz < 7.5 + wallMargin);
          if (Math.abs(rz - 7.5) < wallMargin || crossedSouthPerim) {
            rz = oldZ <= 7.5 ? 7.5 - wallMargin : 7.5 + wallMargin;
          }
        }
      }

      // Indoor room dividers & corridor glass partitions: ONLY active while inside building footprint
      const nearBuildingFootprint =
        (rx > -14.95 && rx < 32.95 && rz > -7.45 && rz < 7.45) ||
        (oldX > -14.95 && oldX < 32.95 && oldZ > -7.45 && oldZ < 7.45);
      if (nearBuildingFootprint) {
        const dividerXs =
          rz < 0 ? [-9, -3, 3, 8.4, 15.6, 21, 27] : [-9, -3, 3, 9, 15, 21, 27];
        if (Math.abs(rz) > 1.25 || Math.abs(oldZ) > 1.25) {
          for (const wx of dividerXs) {
            const crossed =
              (oldX <= wx && rx > wx - wallMargin) ||
              (oldX >= wx && rx < wx + wallMargin);
            if (Math.abs(rx - wx) < wallMargin || crossed) {
              rx = oldX <= wx ? wx - wallMargin : wx + wallMargin;
            }
          }
        }

        const checkCenterX = Math.abs(oldZ) > 1.3 ? oldX : rx;
        const doorCenter = getBayCenterX(checkCenterX);
        const inDoorway = Math.abs(rx - doorCenter) < 1.02 && Math.abs(oldX - doorCenter) < 1.02;
        const doorIdAtCenter = ROOM_DOOR_BY_X[doorCenter];
        const doorBlocked = Boolean(doorIdAtCenter && !simState.doorOpen[doorIdAtCenter]);
        if (!inDoorway || doorBlocked) {
          const crossedNorth =
            (oldZ <= -1.3 && rz > -1.3 - wallMargin) ||
            (oldZ >= -1.3 && rz < -1.3 + wallMargin);
          if (Math.abs(rz - -1.3) < wallMargin || crossedNorth) {
            rz = oldZ <= -1.3 ? -1.3 - wallMargin : -1.3 + wallMargin;
          }
        }
        if (!inDoorway) {
          const crossedSouth =
            (oldZ <= 1.3 && rz > 1.3 - wallMargin) ||
            (oldZ >= 1.3 && rz < 1.3 + wallMargin);
          if (Math.abs(rz - 1.3) < wallMargin || crossedSouth) {
            rz = oldZ <= 1.3 ? 1.3 - wallMargin : 1.3 + wallMargin;
          }
        }

        if (Math.abs(rz) > 1.25) {
          const clampDividers =
            rz < 0 ? [-9, -3, 3, 8.4, 15.6, 21, 27] : [-9, -3, 3, 9, 15, 21, 27];
          for (const wx of clampDividers) {
            if (Math.abs(rx - wx) < wallMargin) {
              rx = oldX <= wx ? wx - wallMargin : wx + wallMargin;
            }
          }
        }
      }

      for (const box of OBSTACLES) {
        if (rx > box.minX - r && rx < box.maxX + r && rz > box.minZ - r && rz < box.maxZ + r) {
          const dxL = Math.abs(rx - (box.minX - r));
          const dxR = Math.abs(box.maxX + r - rx);
          const dzT = Math.abs(rz - (box.minZ - r));
          const dzB = Math.abs(box.maxZ + r - rz);
          const m = Math.min(dxL, dxR, dzT, dzB);
          if (m === dxL) rx = box.minX - r;
          else if (m === dxR) rx = box.maxX + r;
          else if (m === dzT) rz = box.minZ - r;
          else rz = box.maxZ + r;
        }
      }

      for (const box of outdoorRefs.obstacles) {
        if (rx > box.minX - r && rx < box.maxX + r && rz > box.minZ - r && rz < box.maxZ + r) {
          const dxL = Math.abs(rx - (box.minX - r));
          const dxR = Math.abs(box.maxX + r - rx);
          const dzT = Math.abs(rz - (box.minZ - r));
          const dzB = Math.abs(box.maxZ + r - rz);
          const m = Math.min(dxL, dxR, dzT, dzB);
          if (m === dxL) rx = box.minX - r;
          else if (m === dxR) rx = box.maxX + r;
          else if (m === dzT) rz = box.minZ - r;
          else rz = box.maxZ + r;
        }
      }

      // Parked scooters dynamic obstacles when walking on foot
      if (!playerState.ridingScooter) {
        const sr = 0.56;
        for (const scState of scooterStates) {
          const sdx = rx - scState.x;
          const sdz = rz - scState.z;
          const sDist = Math.hypot(sdx, sdz);
          if (sDist > 0.001 && sDist < sr) {
            rx = scState.x + (sdx / sDist) * sr;
            rz = scState.z + (sdz / sDist) * sr;
          }
        }
      }

      // Closed House Door Dynamic Barriers (Rumah Mbak IT front, bedroom, bathroom doors)
      const houseDoorPlanes: Array<{ open: boolean; minX: number; maxX: number; z: number }> = [
        { open: simState.homeDoorOpen.home_front, minX: 19.65, maxX: 21.55, z: 25.6 },
        { open: simState.homeDoorOpen.home_bedroom, minX: 19.9, maxX: 21.14, z: 29.8 },
        { open: simState.homeDoorOpen.home_bathroom, minX: 21.52, maxX: 22.6, z: 32.6 },
      ];
      for (const hdp of houseDoorPlanes) {
        if (hdp.open) continue;
        if ((rx >= hdp.minX && rx <= hdp.maxX) || (oldX >= hdp.minX && oldX <= hdp.maxX)) {
          const crossed =
            (oldZ <= hdp.z && rz > hdp.z - wallMargin) ||
            (oldZ >= hdp.z && rz < hdp.z + wallMargin);
          if (Math.abs(rz - hdp.z) < wallMargin || crossed) {
            rz = oldZ <= hdp.z ? hdp.z - wallMargin : hdp.z + wallMargin;
          }
        }
      }

      // Hard containment invariant for closed-door rooms:
      // Anyone inside stays strictly inside; anyone outside stays strictly outside.
      const startRoom = getRoomAtPos(oldX, oldZ);
      if (isRoomClosed(startRoom)) {
        const def = ROOM_DOOR_BY_ID[startRoom];
        rz = Math.min(rz, def.z - wallMargin);
        const minWallX = startRoom === 'r05_meeting' ? 8.4 : def.x - 3;
        const maxWallX = startRoom === 'r05_meeting' ? 15.6 : def.x + 3;
        if (def.x > -12) rx = Math.max(minWallX + wallMargin, rx);
        if (def.x < 30) rx = Math.min(maxWallX - wallMargin, rx);
      } else {
        const destRoom = getRoomAtPos(rx, rz);
        if (destRoom !== startRoom && isRoomClosed(destRoom)) {
          const def = ROOM_DOOR_BY_ID[destRoom];
          rz = Math.max(rz, def.z + wallMargin);
        }
      }

      return { x: rx, z: rz };
    };

    const resolveScooterCollision = (nx: number, nz: number) => {
      const r = 0.46;
      let rx = THREE.MathUtils.clamp(nx, -45.5, 92.0);
      let rz = THREE.MathUtils.clamp(nz, -16.2, 40.5);

      const indoorKeepOut = [
        { minX: -19.8, maxX: 33.6, minZ: -8.1, maxZ: 8.1 }, // Office building footprint
        { minX: 7.7, maxX: 16.7, minZ: 24.9, maxZ: 32.7 }, // Solo Mart 24J
        { minX: 16.5, maxX: 24.7, minZ: 25.2, maxZ: 35.6 }, // Rumah Mbak IT
      ];
      for (const box of [...indoorKeepOut, ...outdoorRefs.obstacles]) {
        if (rx > box.minX - r && rx < box.maxX + r && rz > box.minZ - r && rz < box.maxZ + r) {
          const dxL = Math.abs(rx - (box.minX - r));
          const dxR = Math.abs(box.maxX + r - rx);
          const dzT = Math.abs(rz - (box.minZ - r));
          const dzB = Math.abs(box.maxZ + r - rz);
          const m = Math.min(dxL, dxR, dzT, dzB);
          if (m === dxL) rx = box.minX - r;
          else if (m === dxR) rx = box.maxX + r;
          else if (m === dzT) rz = box.minZ - r;
          else rz = box.maxZ + r;
        }
      }
      // Avoid bumping right through other parked scooters
      for (let i = 0; i < scooterStates.length; i++) {
        if (i === playerState.activeScooterIndex) continue;
        const other = scooterStates[i];
        const sdx = rx - other.x;
        const sdz = rz - other.z;
        const sDist = Math.hypot(sdx, sdz);
        if (sDist > 0.001 && sDist < 0.85) {
          rx = other.x + (sdx / sDist) * 0.85;
          rz = other.z + (sdz / sDist) * 0.85;
        }
      }
      return { x: rx, z: rz };
    };

    const dismountScooter = (quiet = false) => {
      if (!playerState.ridingScooter) return;
      const idx = playerState.activeScooterIndex;
      const st = scooterStates[idx];
      const rig = outdoorRefs.scooters[idx];
      playerState.ridingScooter = false;
      playerState.pendingMountScooter = false;
      if (st && rig) {
        st.lean = 0;
        st.steerAngle = 0;
        rig.group.rotation.set(0, st.facing + Math.PI, 0);
        rig.steerGroup.rotation.y = 0;
        const sideX = st.x - Math.cos(st.facing) * 0.72;
        const sideZ = st.z + Math.sin(st.facing) * 0.72;
        const safe = resolveCollision(sideX, sideZ, sideX, sideZ);
        playerState.x = safe.x;
        playerState.y = 0;
        playerState.z = safe.z;
      }
      playerState.moving = false;
      if (!quiet) {
        sfx.playPickup();
        showNotice('Turun dari skuter · Skuter terparkir aman.', 2.0);
      }
      syncVisuals();
      pushStats();
    };

    const mountScooter = (targetIndex?: number) => {
      if (playerState.ridingScooter) return;
      const idx =
        targetIndex !== undefined && scooterStates[targetIndex]
          ? targetIndex
          : playerState.activeScooterIndex;
      const st = scooterStates[idx];
      const rig = outdoorRefs.scooters[idx];
      if (!st || !rig) return;

      stopLifeAction(true);
      standUpFromSeat();
      playerState.waypoints = [];
      playerState.pendingInteract = null;
      playerState.pendingNpcInteract = null;
      playerState.pendingSeatId = null;
      playerState.pendingDoorToggle = null;
      playerState.pendingMinimarketShop = false;
      playerState.pendingLifeAction = null;
      playerState.pendingMountScooter = false;
      destRing.visible = false;

      playerState.activeScooterIndex = idx;
      playerState.ridingScooter = true;
      playerState.facing = st.facing;
      playerState.x = st.x - Math.sin(st.facing) * 0.18;
      playerState.z = st.z - Math.cos(st.facing) * 0.18;
      sfx.playScooterStart();
      showNotice(`Mengendarai ${rig.label} · WASD / Joystick jalan · [H] Klakson · [F] Turun`, 3.0);
      syncVisuals();
      pushStats();
    };

    const honkScooter = () => {
      sfx.playHorn();
      showNotice('Tin-tin! 🛵', 1.4);
    };

    const executeInteraction = (id: WorkstationTargetId) => {
      playerState.interactAnimTimer = 0.42;
      fpReach.active = true;
      fpReach.timer = 0;

      if (id === 'cli_monitor') {
        sfx.playCliCommand();
        onOpenCliRef.current();
        return;
      }

      if (id === 'crimper_tool') {
        sfx.playCrimpClick();
        onOpenCrimpingRef.current();
        return;
      }

      if (id === 'boss_report') {
        sfx.playCliCommand();
        onOpenBossReportRef.current();
        return;
      }

      sfx.playCliCommand();
      onOpenCaseStudyRef.current(id);
    };

    const executeNpcInteraction = (npcId: OfficeNpcId) => {
      const npc = OFFICE_NPCS[npcId];
      const pose = npcDynamicPose[npcId];
      if (!npc || !pose) return;
      playerState.facing = Math.atan2(
        pose.worldPos.x - playerState.x,
        pose.worldPos.z - playerState.z
      );
      sfx.playCliCommand();
      onOpenNpcRef.current(npcId);
    };

    const applyCaseStudyResolution = (
      id: WorkstationTargetId,
      firstTryCorrect: number,
      totalAttempts: number
    ) => {
      simState.learningCorrectCount += firstTryCorrect;
      simState.learningAttemptsCount += totalAttempts;

      const ringPos = STATION_RING_POS[id];
      playerState.interactAnimTimer = 0.45;
      fpReach.active = true;
      fpReach.timer = 0;

      switch (id) {
        case 'utp_spool': {
          simState.hasCableInHand = true;
          sfx.playPickup();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Kabel Cat6 Straight-Through diambil dari Gudang (R.03).');
          break;
        }
        case 'client_pc_1': {
          simState.port1Connected = true;
          simState.hasCableInHand = false;
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Kabel Cat6 tercolok ke port RJ45 PC-01 & Switch Hub (LED Hijau).');
          break;
        }
        case 'client_pc_2': {
          simState.port2Connected = true;
          simState.hasCableInHand = false;
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Kabel Cat6 tercolok ke port RJ45 PC-02 & Switch Hub (LED Hijau).');
          break;
        }
        case 'messy_cables': {
          simState.cablesTidied = true;
          sfx.playPickup();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Kabel koridor dirapikan ke dalam floor cable tray sesuai standar K3.');
          break;
        }
        case 'ap_mount': {
          simState.apConfigured = true;
          simState.internetSettings = {
            ...simState.internetSettings,
            wifiEnabled: true,
          };
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice(`Access Point PoE aktif · SSID "${simState.internetSettings.wifiSsid}" (WPA3).`);
          break;
        }
        case 'server_rack': {
          simState.rackChecked = true;
          sfx.playPowerRestore();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Rak Server 42U, suhu AC & baterai UPS terverifikasi normal.');
          break;
        }
        case 'employee_pc_reception': {
          simState.receptionPcFixed = true;
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('PC Resepsionis (R.06) pulih — IP DHCP & DNS 1.1.1.1 aktif kembali.');
          break;
        }
        case 'employee_pc_os': {
          simState.osReinstalled = true;
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Windows 11 Pro & Driver PC Karyawan (R.07) selesai diinstal tanpa hapus Data D:.');
          break;
        }
        case 'employee_pc_meeting': {
          simState.meetingLaptopFixed = true;
          sfx.playLaptopConnected();
          triggerBurstAt(ringPos.x, ringPos.z);
          showNotice('Driver Wi-Fi Laptop Rapat (R.05) aktif & terhubung ke jaringan kantor.');
          break;
        }
      }

      syncVisuals();
      pushStats();
      checkVictory();
    };

    controllerRef.current = {
      startSession: () => resetSimulation('playing'),
      restartSession: () => resetSimulation('playing'),
      resolveCaseStudy: (targetId, firstTryCorrect, totalAttempts) => {
        applyCaseStudyResolution(targetId, firstTryCorrect, totalAttempts);
      },
      recordNpcConsultation: (npcId, firstTryCorrect, totalAttempts) => {
        simState.learningCorrectCount += firstTryCorrect;
        simState.learningAttemptsCount += totalAttempts;
        if (!simState.consultedNpcs.includes(npcId)) {
          simState.consultedNpcs.push(npcId);
        }
        const npc = OFFICE_NPCS[npcId];
        const pose = npcDynamicPose[npcId];
        if (npc && pose) {
          triggerBurstAt(pose.worldPos.x, pose.worldPos.z);
          showNotice(`Pertanyaan ${npc.name} terjawab!`);
        }
        syncVisuals();
        pushStats();
      },
      previewCaseStudyStage: (targetId, stage) => {
        if (targetId === 'employee_pc_os' && stage === 'installing') {
          officeRefs.updateStationScreen(
            'employee_pc_os',
            'installing_os',
            'Windows Setup (UEFI)',
            'Installing Windows 11...',
            'Menyalin file ke Partisi C: (Data D: Aman)'
          );
        } else if (targetId === 'employee_pc_meeting' && stage === 'enabling') {
          officeRefs.updateStationScreen(
            'employee_pc_meeting',
            'installing_os',
            'Control Panel · Network',
            'Wi-Fi Adapter Enabled',
            'Update driver & pilih SSID kantor...'
          );
        }
      },
      setCameraAngle: (angle: CameraAngleId) => {
        angleRef.current = angle;
        if (angle === 'follow_back') {
          cameraOrbit.yaw = 0.22;
          cameraOrbit.pitch = 0.16;
          cameraOrbit.zoom = 0.86;
        } else if (angle === 'follow_side') {
          cameraOrbit.yaw = 1.42;
          cameraOrbit.pitch = 0.24;
          cameraOrbit.zoom = 1.05;
        } else if (angle === 'overview') {
          cameraOrbit.yaw = 0;
          cameraOrbit.pitch = 0.62;
          cameraOrbit.zoom = 1.25;
        } else if (angle === 'wide_city') {
          cameraOrbit.yaw = 0.08;
          cameraOrbit.pitch = 0.66;
          cameraOrbit.zoom = 1.0;
        } else if (angle === 'first_person') {
          cameraOrbit.yaw = 0;
          cameraOrbit.pitch = 0.16;
        }
      },
      adjustCameraZoom: (delta: number) => {
        cameraOrbit.zoom = THREE.MathUtils.clamp(cameraOrbit.zoom + delta, 0.42, 3.8);
      },
      setTechnicianAppearance: (nextAppearance: TechnicianAppearance) => {
        appearanceRef.current = nextAppearance;
        const oldGroup = techRig.group;
        const nextRig = buildDetailedTechnician(nextAppearance);
        nextRig.group.position.copy(oldGroup.position);
        nextRig.group.rotation.copy(oldGroup.rotation);
        nextRig.group.visible = oldGroup.visible;
        nextRig.heldCableGroup.visible = simState.hasCableInHand;
        scene.remove(oldGroup);
        oldGroup.traverse((obj) => {
          if ((obj as THREE.Sprite).isSprite) {
            const spr = obj as THREE.Sprite;
            spr.material.map?.dispose();
            spr.material.dispose();
          } else if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach((mat) => mat?.dispose());
          }
        });
        techRig = nextRig;
        scene.add(techRig.group);
        syncVisuals();
        syncFpArmColors(nextAppearance);
      },
      walkToRoom: (roomId: RoomId) => {
        if (playerState.ridingScooter) dismountScooter(true);
        stopLifeAction(true);
        playerState.pendingLifeAction = null;
        if (roomId === 'home') {
          standUpFromSeat();
          const homeTarget = { x: 20.9, z: 27.6 };
          const route = buildCorridorPathTo(homeTarget.x, homeTarget.z);
          playerState.pendingInteract = null;
          playerState.pendingNpcInteract = null;
          playerState.pendingSeatId = null;
          playerState.pendingDoorToggle = null;
          playerState.pendingMinimarketShop = false;
          if (route.stopPos) {
            destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
            destRing.visible = true;
            return;
          }
          destRing.position.set(homeTarget.x, 0.025, homeTarget.z);
          destRing.visible = true;
          showNotice('Berjalan pulang menuju Home · Rumah Mbak IT', 2.5);
          return;
        }
        if (roomId === 'outdoor') {
          standUpFromSeat();
          const outTarget = playerState.x > 16 ? { x: 30, z: 10.2 } : { x: -12, z: 10.6 };
          const route = buildCorridorPathTo(outTarget.x, outTarget.z);
          playerState.pendingInteract = null;
          playerState.pendingNpcInteract = null;
          playerState.pendingSeatId = null;
          playerState.pendingDoorToggle = null;
          playerState.pendingMinimarketShop = false;
          if (route.stopPos) {
            destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
            destRing.visible = true;
            return;
          }
          destRing.position.set(outTarget.x, 0.025, outTarget.z);
          destRing.visible = true;
          showNotice('Menuju Luar Gedung · Trotoar & Jalan Raya');
          return;
        }
        const meta = OFFICE_ROOMS.find((r) => r.id === roomId);
        if (!meta) return;
        standUpFromSeat();
        const route = buildCorridorPathTo(meta.x, meta.z);
        playerState.pendingInteract = null;
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        playerState.pendingMinimarketShop = false;
        if (route.stopPos) {
          destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
          destRing.visible = true;
          return;
        }
        destRing.position.set(meta.x, 0.025, meta.z);
        destRing.visible = true;
        showNotice(`Menuju ${meta.code} · ${meta.label}`);
      },
      walkToTarget: (targetId: WorkstationTargetId) => {
        if (playerState.ridingScooter) dismountScooter(true);
        const anchor = STATION_STAND_POS[targetId];
        standUpFromSeat();
        const startRoom = getRoomAtPos(playerState.x, playerState.z);
        const targetRoom = getRoomAtPos(anchor.x, anchor.z);
        const dist = Math.hypot(playerState.x - anchor.x, playerState.z - anchor.z);
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        playerState.pendingMinimarketShop = false;
        if (dist < 1.85 && !isBoundaryClosed(startRoom, targetRoom)) {
          playerState.waypoints = [];
          playerState.pendingInteract = null;
          executeInteraction(targetId);
        } else {
          const route = buildCorridorPathTo(anchor.x, anchor.z, targetId);
          if (route.stopPos) {
            playerState.pendingInteract = null;
            destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
            destRing.visible = true;
            return;
          }
          playerState.pendingInteract = targetId;
          destRing.position.set(anchor.x, 0.025, anchor.z);
          destRing.visible = true;
        }
      },
      walkToNpc: (npcId: OfficeNpcId) => {
        if (playerState.ridingScooter) dismountScooter(true);
        const npc = OFFICE_NPCS[npcId];
        const pose = npcDynamicPose[npcId];
        if (!npc || !pose) return;
        const wc = workerCommuteByNpcId.get(npcId);
        if (wc && wc.phase !== 'at_office') {
          showNotice(
            `${npc.name} sedang di luar jam kerja (${wc.phase === 'gone' ? 'sudah pulang ke rumah' : 'dalam perjalanan'}).`,
            2.5
          );
          return;
        }
        standUpFromSeat();
        const startRoom = getRoomAtPos(playerState.x, playerState.z);
        const dist = Math.hypot(playerState.x - pose.standPos.x, playerState.z - pose.standPos.z);
        playerState.pendingInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        playerState.pendingMinimarketShop = false;
        if (dist < 1.7 && !isBoundaryClosed(startRoom, pose.room)) {
          playerState.waypoints = [];
          playerState.pendingNpcInteract = null;
          executeNpcInteraction(npcId);
        } else {
          const route = buildCorridorPathTo(pose.standPos.x, pose.standPos.z, undefined, pose.viaPos);
          if (route.stopPos) {
            playerState.pendingNpcInteract = null;
            destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
            destRing.visible = true;
            return;
          }
          playerState.pendingNpcInteract = npcId;
          destRing.position.set(pose.standPos.x, 0.025, pose.standPos.z);
          destRing.visible = true;
          showNotice(`Menghampiri ${npc.name} (${npc.role})`);
        }
      },
      walkToMinimarket: () => {
        if (playerState.ridingScooter) dismountScooter(true);
        standUpFromSeat();
        const checkoutX = 10.85;
        const checkoutZ = 27.9;
        const dist = Math.hypot(playerState.x - checkoutX, playerState.z - checkoutZ);
        playerState.pendingInteract = null;
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        if (dist < 2.1 && isInsideMinimarket(playerState.x, playerState.z)) {
          playerState.waypoints = [];
          playerState.pendingMinimarketShop = false;
          playerState.facing = -Math.PI / 2;
          sfx.playCliCommand();
          onOpenMinimarketRef.current?.();
          return;
        }
        const route = buildCorridorPathTo(checkoutX, checkoutZ);
        if (route.stopPos) {
          playerState.pendingMinimarketShop = false;
          destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
          destRing.visible = true;
          return;
        }
        playerState.pendingMinimarketShop = true;
        destRing.position.set(checkoutX, 0.025, checkoutZ);
        destRing.visible = true;
        showNotice('Menuju Kasir Solo Mart 24J (Mbak Sari)', 2.4);
      },
      applyCliConfig: (updates) => {
        if (updates.internetSettings) {
          simState.internetSettings = { ...updates.internetSettings };
          simState.dhcpActive = updates.internetSettings.dhcpEnabled;
          simState.vlan10Active = updates.internetSettings.vlan10Enabled;
          simState.vlan20Active = updates.internetSettings.vlan20Enabled;
          simState.apConfigured = updates.internetSettings.wifiEnabled;
          if (updates.internetSettings.dhcpEnabled) {
            triggerBurstAt(STATION_RING_POS.cli_monitor.x, STATION_RING_POS.cli_monitor.z);
          }
          if (updates.internetSettings.wifiEnabled) {
            triggerBurstAt(STATION_RING_POS.ap_mount.x, STATION_RING_POS.ap_mount.z);
          }
          showNotice(
            `Setting Internet diperbarui · DNS ${updates.internetSettings.dnsPrimary} · Wi-Fi ${
              updates.internetSettings.wifiEnabled ? updates.internetSettings.wifiSsid : 'Off'
            }`
          );
        } else {
          if (typeof updates.vlan10 === 'boolean') {
            simState.vlan10Active = updates.vlan10;
            simState.internetSettings.vlan10Enabled = updates.vlan10;
          }
          if (typeof updates.vlan20 === 'boolean') {
            simState.vlan20Active = updates.vlan20;
            simState.internetSettings.vlan20Enabled = updates.vlan20;
          }
          if (typeof updates.dhcp === 'boolean') {
            simState.dhcpActive = updates.dhcp;
            simState.internetSettings.dhcpEnabled = updates.dhcp;
            if (updates.dhcp) {
              triggerBurstAt(STATION_RING_POS.cli_monitor.x, STATION_RING_POS.cli_monitor.z);
            }
          }
          if (typeof updates.apConfigured === 'boolean') {
            simState.apConfigured = updates.apConfigured;
            simState.internetSettings.wifiEnabled = updates.apConfigured;
            if (updates.apConfigured) {
              triggerBurstAt(STATION_RING_POS.ap_mount.x, STATION_RING_POS.ap_mount.z);
            }
          }
        }
        syncVisuals();
        pushStats();
        checkVictory();
      },
      completeCrimping: () => {
        simState.crimpingVerified = true;
        simState.hasCableInHand = true;
        triggerBurstAt(STATION_RING_POS.crimper_tool.x, STATION_RING_POS.crimper_tool.z);
        syncVisuals();
        showNotice('Kabel Cat6 teruji di Lab (T568B OK) & siap dipasang ke PC Klien.');
        pushStats();
      },
      submitBossReport: () => {
        if (!areAllTechTasksDone()) return;
        simState.bossReported = true;
        triggerBurstAt(STATION_RING_POS.boss_report.x, STATION_RING_POS.boss_report.z);
        syncVisuals();
        pushStats();
        checkVictory();
      },
      toggleSit: () => {
        if (playerState.ridingScooter) {
          dismountScooter();
          return;
        }
        if (playerState.seatedSeat) {
          standUpFromSeat();
          showNotice('Berdiri dari kursi', 1.4);
          return;
        }
        if (lastNearbySeatId && SEAT_MAP[lastNearbySeatId]) {
          sitOnSeat(SEAT_MAP[lastNearbySeatId]);
        }
      },
      toggleScooter: (targetIndex?: number) => {
        if (playerState.ridingScooter) {
          dismountScooter();
          return;
        }
        const chosenIdx =
          targetIndex !== undefined && scooterStates[targetIndex]
            ? targetIndex
            : getNearestScooter().index;
        const st = scooterStates[chosenIdx] ?? scooterStates[0];
        const rig = outdoorRefs.scooters[chosenIdx] ?? outdoorRefs.scooters[0];
        if (!st || !rig) return;
        const dist = Math.hypot(playerState.x - st.x, playerState.z - st.z);
        if (dist < 2.6 && getRoomAtPos(playerState.x, playerState.z) === 'outdoor') {
          mountScooter(chosenIdx);
        } else {
          stopLifeAction(true);
          standUpFromSeat();
          const targetX = st.x - Math.cos(st.facing) * 0.9;
          const targetZ = st.z + Math.sin(st.facing) * 0.9;
          const route = buildCorridorPathTo(targetX, targetZ);
          playerState.pendingInteract = null;
          playerState.pendingNpcInteract = null;
          playerState.pendingSeatId = null;
          playerState.pendingDoorToggle = null;
          playerState.pendingMinimarketShop = false;
          playerState.pendingLifeAction = null;
          if (!route.stopPos) {
            playerState.pendingMountScooter = true;
            playerState.pendingScooterIndex = chosenIdx;
          }
          const rp = route.stopPos ?? { x: targetX, z: targetZ };
          destRing.position.set(rp.x, 0.025, rp.z);
          destRing.visible = true;
          showNotice(`Menghampiri ${rig.label}...`, 2.0);
        }
      },
      honkScooter: () => {
        if (playerState.ridingScooter) {
          honkScooter();
        }
      },
      toggleDoor: (doorId?: AnyDoorId) => {
        stopLifeAction(true);
        playerState.pendingLifeAction = null;
        const targetId = doorId ?? getNearestDoor(2.35)?.id ?? 'r15_boss';
        const def = ALL_DOOR_BY_ID[targetId];
        if (!def) return;
        const dist = Math.hypot(playerState.x - def.x, playerState.z - def.z);
        if (dist < 2.35) {
          setRoomDoorOpen(def.id, !isAnyDoorOpen(def.id));
          return;
        }
        standUpFromSeat();
        const currentRoom = getRoomAtPos(playerState.x, playerState.z);
        const doorSideZ = isHouseDoorId(def.id)
          ? playerState.z <= def.z
            ? def.z - 0.62
            : def.z + 0.62
          : currentRoom === def.id
            ? def.z - 0.72
            : def.z + 0.72;
        const route = buildCorridorPathTo(def.x, doorSideZ);
        playerState.pendingInteract = null;
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        if (route.stopPos) {
          playerState.pendingDoorToggle = null;
          destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
          destRing.visible = true;
          return;
        }
        playerState.pendingDoorToggle = def.id;
        destRing.position.set(def.x, 0.025, doorSideZ);
        destRing.visible = true;
        showNotice(`Menuju ${def.label}`, 1.8);
      },
      triggerLifeAction: (
        action: TriggerableLifeAction | 'wake',
        spotId?: SupplySpotId
      ) => {
        triggerLifeAction(action, spotId);
      },
      skipSleepToMorning: () => {
        // Jump directly to 06:30 Pagi, advance day, wake player beside bed, trigger employee commute back to office
        dayClock = 6.52;
        lastAfterHours = true; // force morning transition next tick so employees walk in cleanly
        lastLunchRush = false;
        if (playerState.lifeAction === 'sleep') {
          stopLifeAction(true);
        }
        // Reset workers to outside starting spots so they visibly stroll back in at 06:30
        workerCommutes.forEach((wc) => {
          wc.phase = 'gone';
          wc.worldX = wc.outsideSpot.x;
          wc.worldZ = wc.outsideSpot.z;
          wc.worker.group.position.set(
            wc.worldX - wc.offsetX,
            wc.homeWorldY - wc.offsetY,
            wc.worldZ - wc.offsetZ
          );
          wc.worker.group.visible = false;
        });
        onAdvanceDayRef.current?.('sleep');
        sfx.playLaptopConnected();
        showNotice('Selamat pagi (06:30)! Karyawan mulai berangkat kembali ke kantor.', 3.4);
        syncVisuals();
        pushStats();
      },
      triggerEmote: (emote: CharacterEmoteId) => {
        if (playerState.lifeAction === 'sleep' || playerState.ridingScooter) {
          showNotice('Keluar dari tidur / turun dari skuter dulu untuk pose ekspresi.', 2.0);
          return;
        }
        if (emote === 'none' || playerState.activeEmote === emote) {
          playerState.activeEmote = 'none';
          playerState.emoteTimer = 0;
          syncVisuals();
          pushStats();
          return;
        }
        if (playerState.lifeAction !== 'none' && playerState.lifeAction !== 'watch_tv') {
          stopLifeAction(true);
        }
        playerState.activeEmote = emote;
        playerState.emoteTimer = emote === 'coffee' || emote === 'chill' ? 0 : 4.5;
        sfx.playPickup();
        const label =
          emote === 'wave'
            ? 'Melambaikan tangan'
            : emote === 'chill'
              ? 'Pose santai'
              : emote === 'coffee'
                ? 'Menikmati kopi santai'
                : 'Pose semangat / hore!';
        showNotice(`Ekspresi: ${label}`, 1.8);
        syncVisuals();
        pushStats();
      },
      walkToServerUps: () => {
        if (playerState.ridingScooter) dismountScooter(true);
        if (playerState.lifeAction !== 'none') stopLifeAction(true);
        standUpFromSeat();
        if (!simState.doorOpen.r01_server) {
          simState.doorOpen.r01_server = true;
        }
        const route = buildCorridorPathTo(-12.0, -4.45);
        if (route.stopPos) {
          destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
          destRing.visible = true;
          return;
        }
        destRing.position.set(-12.0, 0.025, -4.45);
        destRing.visible = true;
        showNotice('Menuju Ruang Server (R.01) untuk menyalakan UPS/Genset!', 2.6);
      },
      capturePhoto: () => {
        try {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        } catch {
          return null;
        }
      },
      consumeBagSupply: (action: 'eat' | 'drink', itemName: string) => {
        if (playerState.lifeAction !== 'none') {
          stopLifeAction(true);
        }
        startLifeAction(
          action,
          action === 'eat'
            ? `Ambil ${itemName} dari tas · Sedang makan...`
            : `Ambil ${itemName} dari tas · Sedang minum...`
        );
      },
      setMoveInput: (x: number, z: number) => {
        virtualMoveInput.x = THREE.MathUtils.clamp(x, -1, 1);
        virtualMoveInput.z = THREE.MathUtils.clamp(z, -1, 1);
      },
      turnAround: () => {
        if (playerState.seatedSeat) {
          standUpFromSeat();
        }
        const baseFacing =
          playerState.turnTargetFacing !== null ? playerState.turnTargetFacing : playerState.facing;
        let nextFacing = baseFacing + Math.PI;
        while (nextFacing > Math.PI) nextFacing -= Math.PI * 2;
        while (nextFacing < -Math.PI) nextFacing += Math.PI * 2;
        playerState.turnTargetFacing = nextFacing;
        if (angleRef.current === 'follow_back' || angleRef.current === 'follow_side') {
          cameraOrbit.yaw += Math.PI;
          while (cameraOrbit.yaw > Math.PI) cameraOrbit.yaw -= Math.PI * 2;
          while (cameraOrbit.yaw < -Math.PI) cameraOrbit.yaw += Math.PI * 2;
        }
      },
      applyPeoplePositions: (rawTxt: string, options?: { movePlayer?: boolean }) => {
        const res = applyPositionsToScene(rawTxt, options?.movePlayer ?? true);
        if (res.appliedCount > 0) {
          showNotice(`Posisi ${res.appliedCount} orang diperbarui dari Notepad.`);
        }
        return res;
      },
      getPlayerPosition: () => ({
        x: Number(playerState.x.toFixed(2)),
        y: Number(playerState.y.toFixed(2)),
        z: Number(playerState.z.toFixed(2)),
        rot: Number(THREE.MathUtils.radToDeg(playerState.facing).toFixed(1)),
      }),
    };

    applyPositionsToScene(loadSavedPeoplePositionsTxt(), true);
    syncVisuals();
    pushStats(phaseRef.current);

    const getTargetInfo = (id: WorkstationTargetId): WorkstationTargetInfo => {
      switch (id) {
        case 'utp_spool':
          return {
            id,
            room: 'r03_storage',
            title: 'Rak Gulungan Kabel (Ruang 03)',
            actionHint: simState.hasCableInHand
              ? 'Kabel sudah dibawa · Pasang ke PC-01 / PC-02'
              : 'Klik untuk zoom & pilih kabel jaringan yang tepat',
            ready: !simState.hasCableInHand,
          };
        case 'client_pc_1':
          return {
            id,
            room: 'r07_client_a',
            title: 'Workstation PC-01 (Ruang 07)',
            actionHint: simState.port1Connected
              ? 'PC-01 sudah terpasang kabel'
              : simState.hasCableInHand
                ? 'Klik untuk zoom & hubungkan kabel ke PC-01'
                : 'Ambil gulungan kabel dari Gudang (Ruang 03)',
            ready: !simState.port1Connected && simState.hasCableInHand,
          };
        case 'client_pc_2':
          return {
            id,
            room: 'r08_client_b',
            title: 'Workstation PC-02 (Ruang 08)',
            actionHint: simState.port2Connected
              ? 'PC-02 sudah terpasang kabel'
              : simState.hasCableInHand
                ? 'Klik untuk zoom & hubungkan kabel ke PC-02'
                : 'Ambil gulungan kabel dari Gudang (Ruang 03)',
            ready: !simState.port2Connected && simState.hasCableInHand,
          };
        case 'messy_cables':
          return {
            id,
            room: 'corridor',
            title: 'Kabel Lantai Acak (Koridor Utama)',
            actionHint: simState.cablesTidied
              ? 'Kabel koridor sudah tertata aman'
              : 'Klik untuk zoom & tangani kabel berantakan',
            ready: !simState.cablesTidied,
          };
        case 'ap_mount':
          return {
            id,
            room: 'r09_wifi',
            title: 'Access Point Wi-Fi (Ruang 09)',
            actionHint: simState.apConfigured
              ? 'Access Point Wi-Fi aktif'
              : 'Klik untuk zoom & konfigurasi Access Point',
            ready: !simState.apConfigured,
          };
        case 'server_rack':
          return {
            id,
            room: 'r01_server',
            title: 'Rak Server Utama 42U (Ruang 01)',
            actionHint: simState.rackChecked
              ? 'Rak Server & UPS sudah OK'
              : 'Klik untuk zoom & inspeksi Rak Server',
            ready: !simState.rackChecked,
          };
        case 'cli_monitor':
          return {
            id,
            room: 'r02_noc',
            title: 'Meja Operator CLI NOC (Ruang 02)',
            actionHint: simState.dhcpActive
              ? 'DHCP aktif · Klik untuk buka terminal SSH'
              : 'Klik untuk zoom & aktifkan DHCP di terminal',
            ready: true,
          };
        case 'crimper_tool':
          return {
            id,
            room: 'r04_lab',
            title: 'Lab Crimping & Fiber (Ruang 04)',
            actionHint: 'Klik untuk zoom & uji urutan pinout kabel (opsional)',
            ready: true,
          };
        case 'employee_pc_reception':
          return {
            id,
            room: 'r06_reception',
            title: 'PC Resepsionis — Keluhan Internet (Ruang 06)',
            actionHint: simState.receptionPcFixed
              ? 'Internet PC Resepsionis sudah normal'
              : 'Klik untuk zoom & diagnosa keluhan tidak bisa internet',
            ready: !simState.receptionPcFixed,
          };
        case 'employee_pc_os':
          return {
            id,
            room: 'r07_client_a',
            title: 'PC Karyawan Divisi A — Blue Screen (Ruang 07)',
            actionHint: simState.osReinstalled
              ? 'Sistem & Driver sudah pulih'
              : 'Klik untuk zoom & diagnosa PC Blue Screen',
            ready: !simState.osReinstalled,
          };
        case 'employee_pc_meeting':
          return {
            id,
            room: 'r05_meeting',
            title: 'Laptop Ruang Rapat — Wi-Fi Hilang (Ruang 05)',
            actionHint: simState.meetingLaptopFixed
              ? 'Wi-Fi Laptop Rapat sudah tersambung'
              : 'Klik untuk zoom & diagnosa keluhan koneksi nirkabel',
            ready: !simState.meetingLaptopFixed,
          };
        case 'boss_report': {
          const allTechDone = areAllTechTasksDone();
          return {
            id,
            room: 'r15_boss',
            title: 'Meja Direktur Utama (R.15 Lapor ke Atasan)',
            actionHint: simState.bossReported
              ? 'Laporan akhir sudah diserahkan ke Atasan'
              : allTechDone
                ? 'Klik untuk melapor selesai ke Atasan!'
                : 'Selesaikan semua 9 tugas teknisi lalu lapor ke Atasan',
            ready: allTechDone && !simState.bossReported,
          };
        }
      }
    };

    // Input Listeners
    const keysDown = new Set<string>();
    const virtualMoveInput = { x: 0, z: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const activeTouches = new Map<number, { x: number; y: number }>();
    let touchState: {
      active: boolean;
      pointerId: number;
      startX: number;
      startY: number;
      lastX: number;
      lastY: number;
      moved: boolean;
      pinching: boolean;
      lastPinchDist: number;
    } = {
      active: false,
      pointerId: -1,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: false,
      pinching: false,
      lastPinchDist: 0,
    };

    const lastCursorFollow = { x: 0, z: 0, time: 0 };

    const executeSceneTapAt = (clientX: number, clientY: number) => {
      if (modalPausedRef.current || phaseRef.current !== 'playing') return;

      const rect = renderer.domElement.getBoundingClientRect();
      const localPt = getLocalPointInRect(
        rect,
        clientX,
        clientY,
        isElementInVirtualLandscape(renderer.domElement)
      );
      pointerNdc.x = (localPt.x / localPt.width) * 2 - 1;
      pointerNdc.y = -(localPt.y / localPt.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(
        [
          ...outdoorRefs.scooterInteractables,
          ...officeRefs.npcInteractables,
          ...officeRefs.interactables,
          ...officeRefs.supplyInteractables,
          ...officeRefs.doorInteractables,
          ...outdoorRefs.homeDoorInteractables,
          ...officeRefs.exitDoorInteractables,
          ...officeRefs.seatInteractables,
          ...outdoorRefs.minimarketInteractables,
          ...outdoorRefs.homeInteractables,
        ],
        true
      );
      for (const hit of hits) {
        if (hit.object.userData.scooterAction) {
          const sIdx =
            typeof hit.object.userData.scooterIndex === 'number'
              ? hit.object.userData.scooterIndex
              : undefined;
          controllerRef.current?.toggleScooter(sIdx);
          return;
        }
        const homeDoorIdHit = hit.object.userData.homeDoorId as HouseDoorId | undefined;
        if (homeDoorIdHit && HOME_DOOR_BY_ID[homeDoorIdHit]) {
          if (playerState.ridingScooter) dismountScooter(true);
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          playerState.pendingSupplySpotId = null;
          controllerRef.current?.toggleDoor(homeDoorIdHit);
          return;
        }
        const homeAct = hit.object.userData.homeAction as TriggerableLifeAction | undefined;
        if (homeAct) {
          if (playerState.ridingScooter) dismountScooter(true);
          const spotId = hit.object.userData.supplySpotId as SupplySpotId | undefined;
          triggerLifeAction(homeAct, spotId);
          return;
        }
        if (hit.object.userData.minimarketShop) {
          if (playerState.ridingScooter) dismountScooter(true);
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          controllerRef.current?.walkToMinimarket();
          return;
        }
        const npcIdHit = hit.object.userData.npcId as OfficeNpcId | undefined;
        if (npcIdHit) {
          const wc = workerCommuteByNpcId.get(npcIdHit);
          if (wc && wc.phase !== 'at_office') continue;
          if (playerState.ridingScooter) dismountScooter(true);
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          controllerRef.current?.walkToNpc(npcIdHit);
          onHoverNpcRef.current(getNpcInfo(npcIdHit));
          return;
        }
        const id = hit.object.userData.interactId as WorkstationTargetId | undefined;
        if (id) {
          if (playerState.ridingScooter) dismountScooter(true);
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          controllerRef.current?.walkToTarget(id);
          onHoverRef.current(getTargetInfo(id));
          return;
        }
        const doorIdHit = hit.object.userData.roomDoorId as RoomDoorId | undefined;
        if (doorIdHit && ROOM_DOOR_BY_ID[doorIdHit]) {
          if (playerState.ridingScooter) dismountScooter(true);
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          controllerRef.current?.toggleDoor(doorIdHit);
          return;
        }
        const exitDoorIdHit = hit.object.userData.exitDoorId as
          | 'exit_front'
          | 'exit_patio'
          | 'exit_west'
          | 'exit_east'
          | undefined;
        if (exitDoorIdHit) {
          if (playerState.ridingScooter) dismountScooter(true);
          const ed = officeRefs.exitDoors.find((item) => item.id === exitDoorIdHit);
          if (ed) {
            stopLifeAction(true);
            standUpFromSeat();
            const roomNow = getRoomAtPos(playerState.x, playerState.z);
            const currentlyOutside = roomNow === 'outdoor' || roomNow === 'home';
            const destX = ed.x;
            const destZ = currentlyOutside ? 6.0 : 9.2;
            const route = buildCorridorPathTo(destX, destZ);
            playerState.pendingInteract = null;
            playerState.pendingNpcInteract = null;
            playerState.pendingSeatId = null;
            playerState.pendingDoorToggle = null;
            playerState.pendingMinimarketShop = false;
            playerState.pendingLifeAction = null;
            const ringPos = route.stopPos ?? { x: destX, z: destZ };
            destRing.position.set(ringPos.x, 0.025, ringPos.z);
            destRing.visible = true;
            showNotice(
              currentlyOutside ? 'Masuk ke Dalam Kantor (Pintu Utama)' : 'Keluar Kantor menuju Area Luar',
              2.0
            );
            return;
          }
        }
        const seatIdHit = hit.object.userData.seatId as string | undefined;
        if (seatIdHit && SEAT_MAP[seatIdHit]) {
          if (playerState.ridingScooter) dismountScooter(true);
          const seat = SEAT_MAP[seatIdHit];
          stopLifeAction(true);
          playerState.pendingLifeAction = null;
          if (playerState.seatedSeat?.id === seat.id) {
            standUpFromSeat();
            return;
          }
          standUpFromSeat();
          playerState.pendingDoorToggle = null;
          playerState.pendingMinimarketShop = false;
          const startRoom = getRoomAtPos(playerState.x, playerState.z);
          const dist = Math.hypot(
            playerState.x - seat.approachX,
            playerState.z - seat.approachZ
          );
          if (dist < 1.25 && !isBoundaryClosed(startRoom, seat.room)) {
            sitOnSeat(seat);
          } else {
            const route = buildCorridorPathTo(seat.approachX, seat.approachZ);
            playerState.pendingInteract = null;
            playerState.pendingNpcInteract = null;
            if (route.stopPos) {
              playerState.pendingSeatId = null;
              destRing.position.set(route.stopPos.x, 0.025, route.stopPos.z);
              destRing.visible = true;
              return;
            }
            playerState.pendingSeatId = seat.id;
            destRing.position.set(seat.approachX, 0.025, seat.approachZ);
            destRing.visible = true;
            showNotice(`Menuju ${seat.label}`, 1.8);
          }
          return;
        }
      }

      if (playerState.ridingScooter) {
        showNotice('Mengendarai Skuter · Gunakan WASD / Joystick, [H] Klakson, atau [F] Turun', 2.0);
        return;
      }

      const floorHits = raycaster.intersectObject(walkFloorPlane);
      if (floorHits.length > 0) {
        stopLifeAction(false);
        standUpFromSeat();
        const pt = floorHits[0].point;
        const cx = THREE.MathUtils.clamp(pt.x, -46.0, 76.0);
        const cz = THREE.MathUtils.clamp(pt.z, -16.0, 37.4);
        const route = buildCorridorPathTo(cx, cz);
        playerState.pendingInteract = null;
        playerState.pendingNpcInteract = null;
        playerState.pendingSeatId = null;
        playerState.pendingDoorToggle = null;
        playerState.pendingMinimarketShop = false;
        playerState.pendingLifeAction = null;
        playerState.pendingMountScooter = false;
        const ringPos = route.stopPos ?? { x: cx, z: cz };
        destRing.position.set(ringPos.x, 0.025, ringPos.z);
        destRing.visible = true;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size >= 2) {
          const pts = Array.from(activeTouches.values());
          const pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (touchState.pinching && touchState.lastPinchDist > 0) {
            const delta = touchState.lastPinchDist - pinchDist;
            cameraOrbit.zoom = THREE.MathUtils.clamp(cameraOrbit.zoom + delta * 0.0055, 0.42, 3.8);
          }
          touchState.pinching = true;
          touchState.moved = true;
          touchState.lastPinchDist = pinchDist;
          return;
        }
        if (touchState.active && touchState.pointerId === e.pointerId && !modalPausedRef.current) {
          const rawDx = e.clientX - touchState.lastX;
          const rawDy = e.clientY - touchState.lastY;
          const { dx, dy } = getLocalDelta(
            rawDx,
            rawDy,
            isElementInVirtualLandscape(renderer.domElement)
          );
          if (Math.hypot(e.clientX - touchState.startX, e.clientY - touchState.startY) > 7) {
            touchState.moved = true;
          }
          if (touchState.moved) {
            const curMode = angleRef.current;
            const minPitch = curMode === 'first_person' ? -0.78 : curMode === 'overview' || curMode === 'wide_city' ? 0.06 : -0.42;
            const maxPitch = curMode === 'first_person' ? 1.15 : 1.28;
            cameraOrbit.yaw -= dx * 0.013;
            cameraOrbit.pitch = THREE.MathUtils.clamp(cameraOrbit.pitch + dy * 0.0055, minPitch, maxPitch);
          }
          touchState.lastX = e.clientX;
          touchState.lastY = e.clientY;
        }
        return;
      }

      if (cameraOrbit.dragging) {
        const rawDx = e.clientX - cameraOrbit.lastX;
        const rawDy = e.clientY - cameraOrbit.lastY;
        const { dx, dy } = getLocalDelta(
          rawDx,
          rawDy,
          isElementInVirtualLandscape(renderer.domElement)
        );
        cameraOrbit.lastX = e.clientX;
        cameraOrbit.lastY = e.clientY;
        const curMode = angleRef.current;
        const minPitch = curMode === 'first_person' ? -0.78 : curMode === 'overview' || curMode === 'wide_city' ? 0.06 : -0.42;
        const maxPitch = curMode === 'first_person' ? 1.15 : 1.28;
        cameraOrbit.yaw -= dx * 0.0065;
        cameraOrbit.pitch = THREE.MathUtils.clamp(cameraOrbit.pitch + dy * 0.0045, minPitch, maxPitch);
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      if (modalPausedRef.current) {
        if (hoveredId !== null) {
          hoveredId = null;
          onHoverRef.current(null);
        }
        if (hoveredNpcId !== null) {
          hoveredNpcId = null;
          onHoverNpcRef.current(null);
        }
        if (hoveredHomeActionKey !== null) {
          hoveredHomeActionKey = null;
          onHoverHomeActionRef.current?.(null);
        }
        hoverRing.visible = false;
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      const localPt = getLocalPointInRect(
        rect,
        e.clientX,
        e.clientY,
        isElementInVirtualLandscape(renderer.domElement)
      );
      pointerNdc.x = (localPt.x / localPt.width) * 2 - 1;
      pointerNdc.y = -(localPt.y / localPt.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(
        [
          ...outdoorRefs.scooterInteractables,
          ...officeRefs.npcInteractables,
          ...officeRefs.interactables,
          ...officeRefs.supplyInteractables,
          ...officeRefs.doorInteractables,
          ...outdoorRefs.homeDoorInteractables,
          ...officeRefs.exitDoorInteractables,
          ...officeRefs.seatInteractables,
          ...outdoorRefs.minimarketInteractables,
          ...outdoorRefs.homeInteractables,
        ],
        true
      );
      let nextId: WorkstationTargetId | null = null;
      let nextNpcId: OfficeNpcId | null = null;
      let nextSeatId: string | null = null;
      let nextDoorHoverId: AnyDoorId | null = null;
      let nextExitDoorId: 'exit_front' | 'exit_patio' | 'exit_west' | 'exit_east' | null = null;
      let nextShopHover = false;
      let nextScooterHoverIndex: number | null = null;
      let nextHomeAction: HomeActionInfo | null = null;
      for (const hit of hits) {
        if (hit.object.userData.scooterAction) {
          nextScooterHoverIndex =
            typeof hit.object.userData.scooterIndex === 'number'
              ? hit.object.userData.scooterIndex
              : 0;
          break;
        }
        const homeDoorIdHit = hit.object.userData.homeDoorId as HouseDoorId | undefined;
        if (homeDoorIdHit && HOME_DOOR_BY_ID[homeDoorIdHit]) {
          nextDoorHoverId = homeDoorIdHit;
          break;
        }
        const homeAct = hit.object.userData.homeAction as TriggerableLifeAction | undefined;
        if (homeAct) {
          nextHomeAction = {
            action: homeAct,
            label: (hit.object.userData.homeLabel as string) || 'Aktivitas Rumah',
            spotId: hit.object.userData.supplySpotId as SupplySpotId | undefined,
          };
          break;
        }
        if (hit.object.userData.minimarketShop) {
          nextShopHover = true;
          break;
        }
        const npcIdHit = hit.object.userData.npcId as OfficeNpcId | undefined;
        if (npcIdHit) {
          const wc = workerCommuteByNpcId.get(npcIdHit);
          if (wc && wc.phase !== 'at_office') continue;
          nextNpcId = npcIdHit;
          break;
        }
        const id = hit.object.userData.interactId as WorkstationTargetId | undefined;
        if (id) {
          nextId = id;
          break;
        }
        const doorIdHit = hit.object.userData.roomDoorId as RoomDoorId | undefined;
        if (doorIdHit && ROOM_DOOR_BY_ID[doorIdHit]) {
          nextDoorHoverId = doorIdHit;
          break;
        }
        const exitDoorIdHit = hit.object.userData.exitDoorId as
          | 'exit_front'
          | 'exit_patio'
          | 'exit_west'
          | 'exit_east'
          | undefined;
        if (exitDoorIdHit) {
          nextExitDoorId = exitDoorIdHit;
          break;
        }
        const seatIdHit = hit.object.userData.seatId as string | undefined;
        if (seatIdHit && SEAT_MAP[seatIdHit]) {
          nextSeatId = seatIdHit;
          break;
        }
      }

      renderer.domElement.style.cursor =
        nextScooterHoverIndex !== null ||
        nextHomeAction ||
        nextShopHover ||
        nextNpcId ||
        nextId ||
        nextDoorHoverId ||
        nextExitDoorId ||
        nextSeatId
          ? 'pointer'
          : 'default';
      if (nextScooterHoverIndex !== null && scooterStates[nextScooterHoverIndex]) {
        const scHover = scooterStates[nextScooterHoverIndex];
        hoverRing.position.set(scHover.x, 0.04, scHover.z);
        hoverRing.visible = true;
      } else if (nextHomeAction) {
        const spotRing = nextHomeAction.spotId ? SUPPLY_SPOTS[nextHomeAction.spotId] : null;
        const pos = spotRing
          ? { x: spotRing.ringX, z: spotRing.ringZ }
          : {
              sleep: { x: HOME_BED_SPOT.x, z: HOME_BED_SPOT.z },
              eat: { x: 22.15, z: 27.45 },
              drink: { x: 23.3, z: 26.3 },
              shower: { x: SUPPLY_SPOTS.home_shower.ringX, z: SUPPLY_SPOTS.home_shower.ringZ },
              watch_tv: { x: SUPPLY_SPOTS.home_tv.ringX, z: SUPPLY_SPOTS.home_tv.ringZ },
              work_laptop: { x: SUPPLY_SPOTS.home_laptop.ringX, z: SUPPLY_SPOTS.home_laptop.ringZ },
            }[nextHomeAction.action];
        hoverRing.position.set(pos.x, 0.055, pos.z);
        hoverRing.visible = true;
      } else if (nextShopHover) {
        hoverRing.position.set(10.85, 0.028, 27.9);
        hoverRing.visible = true;
      } else if (nextNpcId) {
        const wp = OFFICE_NPCS[nextNpcId].worldPos;
        hoverRing.position.set(wp.x, 0.028, wp.z);
        hoverRing.visible = true;
      } else if (nextId) {
        const rp = STATION_RING_POS[nextId];
        hoverRing.position.set(rp.x, 0.028, rp.z);
        hoverRing.visible = true;
      } else if (nextDoorHoverId) {
        const dp = ALL_DOOR_BY_ID[nextDoorHoverId];
        hoverRing.position.set(dp.x, 0.055, dp.z);
        hoverRing.visible = true;
      } else if (nextExitDoorId) {
        const ed = officeRefs.exitDoors.find((item) => item.id === nextExitDoorId);
        if (ed) {
          hoverRing.position.set(ed.x, 0.028, ed.z);
          hoverRing.visible = true;
        } else {
          hoverRing.visible = false;
        }
      } else if (nextSeatId) {
        const sp = SEAT_MAP[nextSeatId];
        hoverRing.position.set(sp.x, 0.028, sp.z);
        hoverRing.visible = true;
      } else {
        hoverRing.visible = false;
      }

      const nextHomeKey = nextHomeAction ? `${nextHomeAction.action}:${nextHomeAction.label}` : null;
      if (nextHomeKey !== hoveredHomeActionKey) {
        hoveredHomeActionKey = nextHomeKey;
        onHoverHomeActionRef.current?.(nextHomeAction);
      }

      if (nextNpcId !== hoveredNpcId) {
        hoveredNpcId = nextNpcId;
        onHoverNpcRef.current(nextNpcId ? getNpcInfo(nextNpcId) : null);
      } else if (nextNpcId) {
        onHoverNpcRef.current(getNpcInfo(nextNpcId));
      }

      if (nextId !== hoveredId) {
        hoveredId = nextId;
        onHoverRef.current(nextId ? getTargetInfo(nextId) : null);
      } else if (nextId) {
        onHoverRef.current(getTargetInfo(nextId));
      }

      // Live Cursor-Follow: when the mouse cursor is placed anywhere on the floor/ground,
      // Mbak IT walks smoothly toward the cursor position unless locked in a deliberate action or POV mode.
      const hasPendingClickAction = Boolean(
        playerState.pendingInteract ||
          playerState.pendingNpcInteract ||
          playerState.pendingSeatId ||
          playerState.pendingDoorToggle ||
          playerState.pendingMinimarketShop ||
          playerState.pendingLifeAction ||
          playerState.pendingMountScooter
      );
      if (
        followCursorRef.current &&
        phaseRef.current === 'playing' &&
        angleRef.current !== 'first_person' &&
        !playerState.ridingScooter &&
        !playerState.seatedSeat &&
        playerState.lifeAction === 'none' &&
        !hasPendingClickAction
      ) {
        const floorHits = raycaster.intersectObject(walkFloorPlane);
        if (floorHits.length > 0) {
          const pt = floorHits[0].point;
          const cx = THREE.MathUtils.clamp(pt.x, -46.0, 76.0);
          const cz = THREE.MathUtils.clamp(pt.z, -16.0, 37.4);
          const nowMs = performance.now();
          const movedTarget = Math.hypot(cx - lastCursorFollow.x, cz - lastCursorFollow.z);
          const distFromPlayer = Math.hypot(cx - playerState.x, cz - playerState.z);
          if (
            distFromPlayer > 0.38 &&
            nowMs - lastCursorFollow.time > 65 &&
            (movedTarget > 0.25 || playerState.waypoints.length === 0)
          ) {
            const route = buildCorridorPathTo(cx, cz, undefined, undefined, true);
            const ringPos = route.stopPos ?? { x: cx, z: cz };
            destRing.position.set(ringPos.x, 0.025, ringPos.z);
            destRing.visible = true;
            lastCursorFollow.x = cx;
            lastCursorFollow.z = cz;
            lastCursorFollow.time = nowMs;
          }
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (modalPausedRef.current) return;

      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 1) {
          touchState = {
            active: true,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            moved: false,
            pinching: false,
            lastPinchDist: 0,
          };
        } else if (activeTouches.size >= 2) {
          const pts = Array.from(activeTouches.values());
          touchState.pinching = true;
          touchState.moved = true;
          touchState.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
        return;
      }

      if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
        cameraOrbit.dragging = true;
        cameraOrbit.lastX = e.clientX;
        cameraOrbit.lastY = e.clientY;
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      if (e.button !== 0 || phaseRef.current !== 'playing') return;
      executeSceneTapAt(e.clientX, e.clientY);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        const wasTap =
          touchState.active &&
          touchState.pointerId === e.pointerId &&
          !touchState.moved &&
          !touchState.pinching;
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) {
          touchState.pinching = false;
          touchState.lastPinchDist = 0;
        }
        if (activeTouches.size === 0) {
          touchState.active = false;
          touchState.pointerId = -1;
        }
        if (wasTap) {
          executeSceneTapAt(e.clientX, e.clientY);
        }
        return;
      }

      if (cameraOrbit.dragging) {
        cameraOrbit.dragging = false;
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handleWheel = (e: WheelEvent) => {
      cameraOrbit.zoom = THREE.MathUtils.clamp(cameraOrbit.zoom + e.deltaY * 0.0012, 0.42, 3.8);
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalPausedRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        e.preventDefault();
      }
      keysDown.add(key);

      if (key === '-' || key === '_') {
        cameraOrbit.zoom = THREE.MathUtils.clamp(cameraOrbit.zoom + 0.25, 0.42, 3.8);
        return;
      }
      if (key === '=' || key === '+') {
        cameraOrbit.zoom = THREE.MathUtils.clamp(cameraOrbit.zoom - 0.25, 0.42, 3.8);
        return;
      }

      const angleMap: Record<string, CameraAngleId> = {
        '1': 'follow_back',
        '2': 'follow_side',
        '3': 'overview',
        '4': 'first_person',
        '5': 'wide_city',
      };
      if (angleMap[key]) {
        const nextAngle = angleMap[key];
        controllerRef.current?.setCameraAngle(nextAngle);
        onAngleRef.current(nextAngle);
      }

      if (key === 'f' && phaseRef.current === 'playing') {
        if (playerState.ridingScooter) {
          dismountScooter();
          return;
        }
        const nearestScooter =
          getRoomAtPos(playerState.x, playerState.z) === 'outdoor'
            ? getNearestScooter(2.45)
            : { index: -1, dist: Infinity };
        if (nearestScooter.index !== -1) {
          mountScooter(nearestScooter.index);
          return;
        }
        controllerRef.current?.toggleSit();
        return;
      }

      if (key === 'h' && phaseRef.current === 'playing' && playerState.ridingScooter) {
        honkScooter();
        return;
      }

      if (key === 'g' && phaseRef.current === 'playing') {
        const nearDoor = getNearestDoor(2.35);
        if (nearDoor) {
          controllerRef.current?.toggleDoor(nearDoor.id);
        }
        return;
      }

      if (key === 't' && phaseRef.current === 'playing') {
        if (lastNearbyNpcId) {
          executeNpcInteraction(lastNearbyNpcId);
          return;
        }
        if (
          getRoomAtPos(playerState.x, playerState.z) === 'r15_boss' &&
          Math.hypot(playerState.x - 30.35, playerState.z - -4.3) < 2.75
        ) {
          executeInteraction('boss_report');
          return;
        }
      }

      if ((key === 'e' || key === ' ') && phaseRef.current === 'playing') {
        if (key === ' ') e.preventDefault();
        if (
          isInsideMinimarket(playerState.x, playerState.z) &&
          Math.hypot(playerState.x - 10.85, playerState.z - 27.9) < 2.25
        ) {
          sfx.playCliCommand();
          onOpenMinimarketRef.current?.();
          return;
        }
        const currentRoom = getRoomAtPos(playerState.x, playerState.z);
        let bestId: WorkstationTargetId | null = null;
        let bestDist = 2.25;
        (Object.keys(STATION_STAND_POS) as WorkstationTargetId[]).forEach((id) => {
          const pos = STATION_STAND_POS[id];
          const targetRoom = getRoomAtPos(pos.x, pos.z);
          if (isBoundaryClosed(currentRoom, targetRoom)) return;
          const d = Math.hypot(playerState.x - pos.x, playerState.z - pos.z);
          if (d < bestDist) {
            bestDist = d;
            bestId = id;
          }
        });
        if (bestId) {
          executeInteraction(bestId);
        } else {
          const nearDoor = getNearestDoor(2.35);
          if (nearDoor) {
            controllerRef.current?.toggleDoor(nearDoor.id);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => keysDown.delete(e.key.toLowerCase());
    const handleWindowBlur = () => {
      keysDown.clear();
      virtualMoveInput.x = 0;
      virtualMoveInput.z = 0;
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: true });
    renderer.domElement.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      currentAspect = w / Math.max(1, h);
      camera.fov = getResponsiveFov(currentAspect);
      camera.aspect = currentAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    const cleanupResizeObserver = () => {
      resizeObserver?.disconnect();
    };

    // 6. Main Loop
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    let lastRoom = getRoomAtPos(playerState.x, playerState.z);
    let wasInMinimarket = isInsideMinimarket(playerState.x, playerState.z);
    let wasInMbakItHouse = isInsideMbakItHouse(playerState.x, playerState.z);
    const desiredCamPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const smoothCamPos = new THREE.Vector3(0.48, 1.5, 2.15);
    const smoothLook = new THREE.Vector3(0, 1.22, 0);
    const _pktPos = new THREE.Vector3();
    const _skyColor = new THREE.Color();
    const _sunColor = new THREE.Color();
    const _hemiSky = new THREE.Color();
    const _hemiGround = new THREE.Color();
    const _daySky = new THREE.Color(0xa6d8f2);
    const _dawnSky = new THREE.Color(0xfdba74);
    const _duskSky = new THREE.Color(0xf97316);
    const _nightSky = new THREE.Color(0x0b152a);
    const _rainSky = new THREE.Color(0x64748b);
    const _rainNightSky = new THREE.Color(0x091122);
    const _sunDay = new THREE.Color(0xfffaf2);
    const _sunWarm = new THREE.Color(0xfb923c);
    const _sunMoon = new THREE.Color(0x93c5fd);
    const _hemiDaySky = new THREE.Color(0xffffff);
    const _hemiNightSky = new THREE.Color(0x3b4d71);
    const _hemiDayGround = new THREE.Color(0x94a3b8);
    const _hemiNightGround = new THREE.Color(0x1e293b);
    const armPose = {
      lArmX: -0.05,
      lArmY: 0.06,
      lArmZ: -0.11,
      lForeX: -0.34,
      rArmX: -0.05,
      rArmY: -0.06,
      rArmZ: 0.11,
      rForeX: -0.34,
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let moveX = 0;
      let moveZ = 0;
      let isManualInput = false;
      let isBackpedaling = false;
      if (phaseRef.current === 'playing' && !modalPausedRef.current) {
        if (keysDown.has('w') || keysDown.has('arrowup')) moveZ -= 1;
        if (keysDown.has('s') || keysDown.has('arrowdown')) moveZ += 1;
        if (keysDown.has('a') || keysDown.has('arrowleft')) moveX -= 1;
        if (keysDown.has('d') || keysDown.has('arrowright')) moveX += 1;

        moveX += virtualMoveInput.x;
        moveZ += virtualMoveInput.z;
        moveX = THREE.MathUtils.clamp(moveX, -1, 1);
        moveZ = THREE.MathUtils.clamp(moveZ, -1, 1);

        if (moveX !== 0 || moveZ !== 0) {
          isManualInput = true;
          if (playerState.lifeAction !== 'none') {
            stopLifeAction(false);
          }
          if (playerState.seatedSeat) {
            standUpFromSeat();
          }
          playerState.waypoints = [];
          playerState.pendingInteract = null;
          playerState.pendingNpcInteract = null;
          playerState.pendingSeatId = null;
          playerState.pendingDoorToggle = null;
          playerState.pendingMinimarketShop = false;
          playerState.pendingLifeAction = null;
          destRing.visible = false;

          const rawZ = moveZ;
          const rawX = moveX;
          isBackpedaling =
            angleRef.current === 'first_person' &&
            rawZ > 0 &&
            rawZ >= Math.abs(rawX);

          const len = Math.hypot(moveX, moveZ);
          moveX /= len;
          moveZ /= len;

          if (angleRef.current === 'first_person') {
            const lookYaw = playerState.facing + cameraOrbit.yaw;
            const sinL = Math.sin(lookYaw);
            const cosL = Math.cos(lookYaw);
            const rx = -moveZ * sinL - moveX * cosL;
            const rz = -moveZ * cosL + moveX * sinL;
            moveX = rx;
            moveZ = rz;
          } else if (angleRef.current !== 'overview') {
            const sinY = Math.sin(cameraOrbit.yaw);
            const cosY = Math.cos(cameraOrbit.yaw);
            const rx = moveX * cosY + moveZ * sinY;
            const rz = -moveX * sinY + moveZ * cosY;
            moveX = rx;
            moveZ = rz;
          }
        } else if (playerState.waypoints.length > 0) {
          const wp = playerState.waypoints[0];
          const dx = wp.x - playerState.x;
          const dz = wp.z - playerState.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.16) {
                playerState.waypoints.shift();
            if (playerState.waypoints.length === 0) {
              destRing.visible = false;
              if (playerState.pendingMountScooter) {
                playerState.pendingMountScooter = false;
                mountScooter(playerState.pendingScooterIndex);
              } else if (playerState.pendingMinimarketShop) {
                playerState.pendingMinimarketShop = false;
                playerState.facing = -Math.PI / 2;
                sfx.playCliCommand();
                onOpenMinimarketRef.current?.();
              } else if (playerState.pendingInteract) {
                const targetId = playerState.pendingInteract;
                playerState.pendingInteract = null;
                executeInteraction(targetId);
              } else if (playerState.pendingNpcInteract) {
                const npcId = playerState.pendingNpcInteract;
                playerState.pendingNpcInteract = null;
                executeNpcInteraction(npcId);
              } else if (playerState.pendingSeatId && playerState.pendingLifeAction) {
                const seat = SEAT_MAP[playerState.pendingSeatId];
                const nextLife = playerState.pendingLifeAction;
                const spot = playerState.pendingSupplySpotId
                  ? SUPPLY_SPOTS[playerState.pendingSupplySpotId]
                  : null;
                playerState.pendingSeatId = null;
                playerState.pendingLifeAction = null;
                playerState.pendingSupplySpotId = null;
                if (seat) sitOnSeat(seat);
                startLifeAction(
                  nextLife,
                  spot && (nextLife === 'eat' || nextLife === 'drink')
                    ? nextLife === 'eat'
                      ? `Ambil makanan di ${spot.label} · Sedang makan...`
                      : `Ambil minuman di ${spot.label} · Sedang minum...`
                    : undefined
                );
              } else if (playerState.pendingLifeAction) {
                const nextLife = playerState.pendingLifeAction;
                const spot = playerState.pendingSupplySpotId
                  ? SUPPLY_SPOTS[playerState.pendingSupplySpotId]
                  : null;
                playerState.pendingLifeAction = null;
                playerState.pendingSupplySpotId = null;
                if (spot && !playerState.seatedSeat) {
                  playerState.facing = spot.facing;
                }
                startLifeAction(
                  nextLife,
                  spot && (nextLife === 'eat' || nextLife === 'drink')
                    ? nextLife === 'eat'
                      ? `Ambil makanan di ${spot.label} · Sedang makan...`
                      : `Ambil minuman di ${spot.label} · Sedang minum...`
                    : undefined
                );
              } else if (playerState.pendingSeatId) {
                const seat = SEAT_MAP[playerState.pendingSeatId];
                playerState.pendingSeatId = null;
                if (seat) sitOnSeat(seat);
              } else if (playerState.pendingDoorToggle) {
                const doorId = playerState.pendingDoorToggle;
                playerState.pendingDoorToggle = null;
                setRoomDoorOpen(doorId, !isAnyDoorOpen(doorId));
              }
            }
          } else {
            moveX = dx / dist;
            moveZ = dz / dist;
          }
        }
      }

      // Update Life Action Timer (Eat / Drink / Shower / Remote Work WFH Payout) & Emote Timer
      if (phaseRef.current === 'playing' && !modalPausedRef.current) {
        if (
          playerState.lifeAction === 'eat' ||
          playerState.lifeAction === 'drink' ||
          playerState.lifeAction === 'shower'
        ) {
          playerState.lifeActionTimer -= dt;
          if (playerState.lifeActionTimer <= 0) {
            stopLifeAction(false);
          }
        } else if (playerState.lifeAction === 'work_laptop') {
          playerState.remoteWorkEarnTimer -= dt;
          if (playerState.remoteWorkEarnTimer <= 0) {
            playerState.remoteWorkEarnTimer = 7.5;
            sfx.playCashEarned();
            onEarnMoneyRef.current?.(35_000, 'Kerja remote selesai 1 tugas! +Rp 35.000');
          }
        }

        if (playerState.activeEmote !== 'none' && playerState.emoteTimer > 0) {
          playerState.emoteTimer -= dt;
          if (playerState.emoteTimer <= 0) {
            playerState.activeEmote = 'none';
            syncVisuals();
            pushStats();
          }
        }
      }

      const isRiding = playerState.ridingScooter;
      const activeScooterSt = scooterStates[playerState.activeScooterIndex] ?? scooterStates[0];
      const activeScooterRig =
        outdoorRefs.scooters[playerState.activeScooterIndex] ?? outdoorRefs.scooters[0];
      playerState.moving = (moveX !== 0 || moveZ !== 0) && playerState.lifeAction === 'none';
      if (playerState.moving && playerState.activeEmote !== 'none' && playerState.activeEmote !== 'coffee') {
        playerState.activeEmote = 'none';
        playerState.emoteTimer = 0;
        syncVisuals();
      }
      if (isRiding && activeScooterSt && activeScooterRig) {
        let targetLean = 0;
        let targetSteer = 0;
        if (playerState.moving) {
          const rideSpeed = 10.8;
          const nextSX = activeScooterSt.x + moveX * rideSpeed * dt;
          const nextSZ = activeScooterSt.z + moveZ * rideSpeed * dt;
          const resolvedS = resolveScooterCollision(nextSX, nextSZ);
          const movedDist = Math.hypot(
            resolvedS.x - activeScooterSt.x,
            resolvedS.z - activeScooterSt.z
          );
          activeScooterSt.x = resolvedS.x;
          activeScooterSt.z = resolvedS.z;

          const targetHeading = Math.atan2(moveX, moveZ);
          let diff = targetHeading - activeScooterSt.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          activeScooterSt.facing += diff * Math.min(1, 10 * dt);
          targetLean = THREE.MathUtils.clamp(-diff * 0.35, -0.22, 0.22);
          targetSteer = THREE.MathUtils.clamp(diff * 0.45, -0.35, 0.35);
          activeScooterSt.wheelSpin -= movedDist / 0.18;
        }
        activeScooterSt.lean = THREE.MathUtils.damp(activeScooterSt.lean, targetLean, 10, dt);
        activeScooterSt.steerAngle = THREE.MathUtils.damp(
          activeScooterSt.steerAngle,
          targetSteer,
          12,
          dt
        );

        activeScooterRig.group.position.set(activeScooterSt.x, 0, activeScooterSt.z);
        activeScooterRig.group.rotation.order = 'YXZ';
        activeScooterRig.group.rotation.set(
          0,
          activeScooterSt.facing + Math.PI,
          activeScooterSt.lean
        );
        activeScooterRig.steerGroup.rotation.y = activeScooterSt.steerAngle;
        activeScooterRig.frontWheel.rotation.x = activeScooterSt.wheelSpin;
        activeScooterRig.rearWheel.rotation.x = activeScooterSt.wheelSpin;

        playerState.facing = activeScooterSt.facing;
        playerState.x = activeScooterSt.x - Math.sin(activeScooterSt.facing) * 0.18;
        playerState.z = activeScooterSt.z - Math.cos(activeScooterSt.facing) * 0.18;
      } else if (playerState.moving) {
        const moveSpeed = isBackpedaling ? playerState.speed * 0.78 : playerState.speed;
        const nextX = playerState.x + moveX * moveSpeed * dt;
        const nextZ = playerState.z + moveZ * moveSpeed * dt;
        const resolved = resolveCollision(nextX, nextZ, playerState.x, playerState.z);
        playerState.x = resolved.x;
        playerState.z = resolved.z;

        if (!(angleRef.current === 'first_person' && isManualInput)) {
          playerState.turnTargetFacing = null;
          const targetFacing = isBackpedaling
            ? Math.atan2(-moveX, -moveZ)
            : Math.atan2(moveX, moveZ);
          let diff = targetFacing - playerState.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerState.facing += diff * Math.min(1, 14 * dt);
        }

        playerState.walkCycle += (isBackpedaling ? -9.5 : 11) * dt;
      } else {
        playerState.walkCycle *= 0.85;
      }

      if (!isRiding && playerState.turnTargetFacing !== null) {
        let diff = playerState.turnTargetFacing - playerState.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 0.015) {
          playerState.facing = playerState.turnTargetFacing;
          playerState.turnTargetFacing = null;
        } else {
          playerState.facing += diff * Math.min(1, 14 * dt);
        }
      }

      // Detailed Technician Animation (Standing / Walking / Seated / Riding Scooter / Sleeping / Eating / Drinking)
      const isSleeping = playerState.lifeAction === 'sleep';
      const isEating = playerState.lifeAction === 'eat';
      const isDrinking = playerState.lifeAction === 'drink';
      if (isSleeping) {
        techRig.group.rotation.order = 'YXZ';
        techRig.group.position.set(HOME_BED_SPOT.groupX, HOME_BED_SPOT.y, HOME_BED_SPOT.groupZ);
        techRig.group.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
        // Float gentle Zzz bubbles above sleeping head (world x~17.45, y~0.95..1.55)
        techRig.sleepZzzGroup.children.forEach((child, idx) => {
          const cycle = ((now * 0.00075 + idx * 0.33) % 1);
          child.position.set(
            Math.sin(now * 0.002 + idx) * 0.08,
            0.35 + cycle * 0.35,
            0.72 + cycle * 0.52
          );
        });
      } else if (isRiding && activeScooterSt) {
        techRig.group.rotation.order = 'YXZ';
        techRig.group.position.set(playerState.x, 0, playerState.z);
        techRig.group.rotation.set(0, activeScooterSt.facing, -activeScooterSt.lean);
      } else {
        techRig.group.rotation.order = 'XYZ';
        techRig.group.position.set(playerState.x, playerState.y, playerState.z);
        techRig.group.rotation.set(0, playerState.facing, 0);
      }

      const stride = !isRiding && playerState.moving ? Math.sin(playerState.walkCycle) : 0;
      const breath = Math.sin(now * (isSleeping ? 0.0014 : 0.0022));
      const sway = Math.sin(now * 0.0014);
      const activeSeat = playerState.seatedSeat;
      const bounce = !isRiding && playerState.moving
        ? -Math.abs(stride) * 0.024
        : breath * 0.004;

      const targetHipY = isSleeping
        ? 0.858 + breath * 0.003
        : isRiding
          ? 0.91 + breath * 0.003
          : activeSeat
            ? activeSeat.seatY + breath * 0.003
            : 0.858 + bounce;
      const targetLegX = isSleeping
        ? -0.06
        : isRiding
          ? -1.24
          : activeSeat
            ? activeSeat.isBeanbag
              ? -1.32
              : -1.56
            : stride * 0.52;
      const targetRightLegX = isSleeping
        ? -0.04
        : isRiding
          ? -1.24
          : activeSeat
            ? activeSeat.isBeanbag
              ? -1.32
              : -1.56
            : -stride * 0.52;
      const targetLeftShinX = isSleeping
        ? 0.1
        : isRiding
          ? 1.28
          : activeSeat
            ? activeSeat.isBeanbag
              ? 1.12
              : 1.52
            : Math.max(0, -stride * 0.48);
      const targetRightShinX = isSleeping
        ? 0.08
        : isRiding
          ? 1.28
          : activeSeat
            ? activeSeat.isBeanbag
              ? 1.12
              : 1.52
            : Math.max(0, stride * 0.48);

      techRig.hips.position.y = THREE.MathUtils.damp(techRig.hips.position.y, targetHipY, 14, dt);
      techRig.leftLeg.rotation.x = THREE.MathUtils.damp(techRig.leftLeg.rotation.x, targetLegX, 14, dt);
      techRig.rightLeg.rotation.x = THREE.MathUtils.damp(techRig.rightLeg.rotation.x, targetRightLegX, 14, dt);
      techRig.leftShin.rotation.x = THREE.MathUtils.damp(techRig.leftShin.rotation.x, targetLeftShinX, 14, dt);
      techRig.rightShin.rotation.x = THREE.MathUtils.damp(techRig.rightShin.rotation.x, targetRightShinX, 14, dt);

      if (techRig.hasSkirt) {
        techRig.pelvis.rotation.x = THREE.MathUtils.damp(
          techRig.pelvis.rotation.x,
          activeSeat || isRiding ? -1.28 : 0,
          14,
          dt
        );
        techRig.pelvis.scale.y = THREE.MathUtils.damp(
          techRig.pelvis.scale.y,
          activeSeat || isRiding ? 0.72 : 1.0,
          14,
          dt
        );
        techRig.pelvis.scale.z = THREE.MathUtils.damp(
          techRig.pelvis.scale.z,
          activeSeat || isRiding ? 0.92 : 0.68,
          14,
          dt
        );
      }

      const isShowering = playerState.lifeAction === 'shower';
      const isWatchingTv = playerState.lifeAction === 'watch_tv';
      const isWorkingLaptop = playerState.lifeAction === 'work_laptop';
      const curEmote = playerState.activeEmote;

      techRig.torso.rotation.y =
        isSleeping || isRiding
          ? 0
          : curEmote === 'chill'
            ? 0.14 + sway * 0.03
            : isWatchingTv
              ? sway * 0.03
              : activeSeat
                ? sway * 0.025
                : stride * 0.07;
      techRig.torso.rotation.x = isSleeping
        ? breath * 0.018
        : isRiding
          ? 0.14
          : isWorkingLaptop
            ? 0.09 + breath * 0.012
            : isWatchingTv
              ? -0.09 + breath * 0.014
              : curEmote === 'cheer'
                ? -0.06 + Math.sin(now * 0.009) * 0.04
                : playerState.moving
                  ? 0.055
                  : activeSeat
                    ? -0.04 + breath * 0.014
                    : breath * 0.015;
      techRig.headGroup.rotation.y = isSleeping || isRiding
        ? 0
        : curEmote === 'wave'
          ? Math.sin(now * 0.004) * 0.14
          : isShowering
            ? Math.sin(now * 0.003) * 0.12
            : isWorkingLaptop
              ? Math.sin(now * 0.0018) * 0.06
              : playerState.moving
                ? -stride * 0.04
                : Math.sin(now * 0.0009) * 0.07;
      techRig.headGroup.rotation.x = isSleeping
        ? 0.06 + breath * 0.02
        : isEating
          ? 0.12 + Math.sin(now * 0.007) * 0.08
          : isDrinking || curEmote === 'coffee'
            ? -0.16 + Math.sin(now * 0.0035) * 0.07
            : isShowering
              ? -0.22 + Math.sin(now * 0.004) * 0.06
              : isWorkingLaptop
                ? 0.14 + breath * 0.02
                : isRiding
                  ? -0.05
                  : playerState.moving
                    ? -0.04
                    : breath * 0.018;

      // Natural relaxed arm & wrist targets damped smoothly (never robotic snapping)
      const isStudioPreview = customizerOpenRef.current;
      let targetLArmX = isSleeping
        ? -0.14 + breath * 0.018
        : isRiding
          ? -0.78
          : isEating || isDrinking
            ? -0.42 + breath * 0.02
            : isWorkingLaptop
              ? -0.72 + Math.sin(now * 0.016) * 0.045
              : isShowering
                ? -1.15 + Math.sin(now * 0.007) * 0.14
                : playerState.moving
                  ? -stride * 0.42 - 0.04
                  : activeSeat
                    ? -0.34 + breath * 0.02
                    : isStudioPreview
                      ? -0.14 + breath * 0.025
                      : -0.05 + breath * 0.024;
      let targetLArmY = isSleeping ? 0.05 : isRiding ? 0.12 : playerState.moving ? 0.04 : 0.08 + sway * 0.03;
      let targetLArmZ = isSleeping ? -0.18 : isRiding ? -0.16 : playerState.moving ? -0.11 : -0.12 - breath * 0.012;
      let targetLForeX = isSleeping
        ? -0.36
        : isRiding
          ? -0.38
          : isEating || isDrinking
            ? -0.78
            : isWorkingLaptop
              ? -0.82 + Math.sin(now * 0.018 + 1.2) * 0.09
              : isShowering
                ? -1.25 + Math.cos(now * 0.007) * 0.15
                : playerState.moving
                  ? -0.32 - Math.max(0, -stride * 0.24)
                  : activeSeat
                    ? -0.68 + breath * 0.02
                    : isStudioPreview
                      ? -0.44 + breath * 0.03
                      : -0.34 + breath * 0.025;

      if (curEmote === 'cheer') {
        targetLArmX = -2.45 + Math.sin(now * 0.009) * 0.18;
        targetLArmY = 0.2;
        targetLArmZ = -0.34;
        targetLForeX = -0.25;
      } else if (curEmote === 'chill') {
        targetLArmX = -0.24;
        targetLArmY = 0.25;
        targetLArmZ = -0.42;
        targetLForeX = -1.05;
      }

      let targetRArmX: number;
      let targetRArmY: number;
      let targetRArmZ: number;
      let targetRForeX: number;

      if (isSleeping) {
        targetRArmX = -0.18 + breath * 0.02;
        targetRArmY = -0.05;
        targetRArmZ = 0.18;
        targetRForeX = -0.46;
      } else if (isRiding) {
        targetRArmX = -0.78;
        targetRArmY = -0.12;
        targetRArmZ = 0.16;
        targetRForeX = -0.38;
      } else if (curEmote === 'wave') {
        const waveOsc = Math.sin(now * 0.01);
        targetRArmX = -2.35;
        targetRArmY = -0.12;
        targetRArmZ = 0.42 + waveOsc * 0.34;
        targetRForeX = -0.55 + waveOsc * 0.18;
      } else if (curEmote === 'cheer') {
        targetRArmX = -2.45 - Math.sin(now * 0.009) * 0.18;
        targetRArmY = -0.2;
        targetRArmZ = 0.34;
        targetRForeX = -0.25;
      } else if (curEmote === 'coffee') {
        const sipWave = Math.max(0, Math.sin(now * 0.0022));
        targetRArmX = -0.72 - sipWave * 0.48;
        targetRArmY = -0.1 - sipWave * 0.06;
        targetRArmZ = 0.08;
        targetRForeX = -0.82 - sipWave * 0.65;
      } else if (curEmote === 'chill') {
        targetRArmX = -0.95 + breath * 0.03;
        targetRArmY = -0.18;
        targetRArmZ = 0.32;
        targetRForeX = -0.92;
      } else if (isShowering) {
        targetRArmX = -1.18 + Math.cos(now * 0.0075) * 0.16;
        targetRArmY = -0.18;
        targetRArmZ = 0.22;
        targetRForeX = -1.28 + Math.sin(now * 0.0075) * 0.15;
      } else if (isWorkingLaptop) {
        targetRArmX = -0.72 + Math.cos(now * 0.016) * 0.045;
        targetRArmY = -0.08;
        targetRArmZ = 0.08;
        targetRForeX = -0.82 + Math.cos(now * 0.019) * 0.09;
      } else if (isEating) {
        const biteWave = (Math.sin(now * 0.0055) + 1) * 0.5;
        targetRArmX = -0.78 - biteWave * 0.42;
        targetRArmY = -0.14 - biteWave * 0.08;
        targetRArmZ = 0.08;
        targetRForeX = -0.72 - biteWave * 0.68;
      } else if (isDrinking) {
        const sipWave = (Math.sin(now * 0.004) + 1) * 0.5;
        targetRArmX = -0.95 - sipWave * 0.36;
        targetRArmY = -0.12 - sipWave * 0.06;
        targetRArmZ = 0.06;
        targetRForeX = -0.98 - sipWave * 0.62;
      } else if (playerState.interactAnimTimer > 0) {
        playerState.interactAnimTimer -= dt;
        targetRArmX = -0.92;
        targetRArmY = -0.12;
        targetRArmZ = 0.1;
        targetRForeX = -0.58;
      } else if (simState.hasCableInHand) {
        targetRArmX = -0.46 + breath * 0.02;
        targetRArmY = -0.14;
        targetRArmZ = 0.09;
        targetRForeX = -0.72;
      } else if (activeSeat) {
        targetRArmX = -0.34 - breath * 0.02;
        targetRArmY = -0.08 - sway * 0.02;
        targetRArmZ = 0.12;
        targetRForeX = -0.68 - breath * 0.02;
      } else if (isStudioPreview) {
        // Warm natural relaxed posture when customizing look
        targetRArmX = -0.18 + breath * 0.025;
        targetRArmY = -0.12;
        targetRArmZ = 0.14 + sway * 0.015;
        targetRForeX = -0.48 - breath * 0.025;
      } else {
        targetRArmX = playerState.moving ? stride * 0.42 - 0.04 : -0.05 - breath * 0.022;
        targetRArmY = playerState.moving ? -0.04 : -0.08 - sway * 0.03;
        targetRArmZ = playerState.moving ? 0.11 : 0.12 + breath * 0.012;
        targetRForeX = playerState.moving
          ? -0.32 - Math.max(0, stride * 0.24)
          : -0.34 - breath * 0.025;
      }

      const armLambda =
        playerState.interactAnimTimer > 0 ||
        isEating ||
        isDrinking ||
        isWorkingLaptop ||
        curEmote !== 'none'
          ? 15
          : 10;
      armPose.lArmX = THREE.MathUtils.damp(armPose.lArmX, targetLArmX, armLambda, dt);
      armPose.lArmY = THREE.MathUtils.damp(armPose.lArmY, targetLArmY, armLambda, dt);
      armPose.lArmZ = THREE.MathUtils.damp(armPose.lArmZ, targetLArmZ, armLambda, dt);
      armPose.lForeX = THREE.MathUtils.damp(armPose.lForeX, targetLForeX, armLambda, dt);

      armPose.rArmX = THREE.MathUtils.damp(armPose.rArmX, targetRArmX, armLambda, dt);
      armPose.rArmY = THREE.MathUtils.damp(armPose.rArmY, targetRArmY, armLambda, dt);
      armPose.rArmZ = THREE.MathUtils.damp(armPose.rArmZ, targetRArmZ, armLambda, dt);
      armPose.rForeX = THREE.MathUtils.damp(armPose.rForeX, targetRForeX, armLambda, dt);

      techRig.leftArm.rotation.set(armPose.lArmX, armPose.lArmY, armPose.lArmZ);
      techRig.leftForearm.rotation.set(armPose.lForeX, 0.12, 0.04);
      techRig.rightArm.rotation.set(armPose.rArmX, armPose.rArmY, armPose.rArmZ);
      techRig.rightForearm.rotation.set(armPose.rForeX, -0.12, -0.04);

      if (fpReach.active) {
        fpReach.timer += dt;
        const t = Math.min(1, fpReach.timer / fpReach.duration);
        const w = Math.sin(t * Math.PI);
        fpArmRig.root.position.set(0.24 - w * 0.08, -0.24 + w * 0.08, -0.42 - w * 0.16);
        if (t >= 1) fpReach.active = false;
      } else {
        fpArmRig.root.position.set(
          0.24 + Math.sin(now * 0.0014) * 0.003,
          -0.24 + Math.sin(now * 0.002) * 0.004,
          -0.42
        );
      }

      // Active Staff Animations & Day-Night Commute
      const sec = now * 0.001;
      const focusedNpcId = activeNpcIdRef.current;
      const commutePaused = phaseRef.current !== 'playing' || modalPausedRef.current;
      for (const wc of workerCommutes) {
        const w = wc.worker;
        if (wc.phase === 'gone') {
          w.group.visible = false;
          continue;
        }
        if (wc.phase === 'at_lunch') {
          w.group.visible = true;
          w.hips.position.y = 0.86;
          if (w.leftLeg) w.leftLeg.rotation.x = 0;
          if (w.rightLeg) w.rightLeg.rotation.x = 0;
          if (w.leftShin) w.leftShin.rotation.x = 0;
          if (w.rightShin) w.rightShin.rotation.x = 0;
          const chatOsc = Math.sin(sec * 2.2 + wc.index * 1.4);
          w.torso.rotation.x = 0.02 + Math.sin(sec * 1.6 + wc.index) * 0.015;
          w.headGroup.rotation.set(0.03 * chatOsc, Math.sin(sec * 1.3 + wc.index) * 0.18, 0);
          w.leftArm.rotation.set(-0.22, 0, -0.08);
          w.rightArm.rotation.set(-0.32 + Math.max(0, chatOsc) * 0.18, 0, 0.08);
          w.leftForearm.rotation.set(-0.48, 0, 0);
          w.rightForearm.rotation.set(-0.68 - Math.max(0, chatOsc) * 0.22, 0, 0);
          if (wc.lunchSpot) {
            let diff = wc.lunchSpot.rotY - w.group.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            w.group.rotation.y += diff * Math.min(1, dt * 5);
          }
          continue;
        }
        if (
          wc.phase === 'leaving' ||
          wc.phase === 'returning' ||
          wc.phase === 'lunch_out' ||
          wc.phase === 'lunch_back'
        ) {
          if (!commutePaused) {
            if (wc.delayTimer > 0) {
              wc.delayTimer = Math.max(0, wc.delayTimer - dt);
              if (wc.phase === 'returning' && wc.worldZ > 11.5) {
                w.group.visible = false;
                continue;
              }
              w.group.visible = true;
              if (wc.phase === 'returning') {
                continue;
              }
              // For leaving / lunch_out with delayTimer > 0, continue brief desk animation
            } else {
              w.group.visible = true;
              // Stand upright smoothly & step along waypoints
              w.hips.position.y = 0.86;
              if (wc.waypoints.length > 0) {
                const target = wc.waypoints[0];
                const dx = target.x - wc.worldX;
                const dz = target.z - wc.worldZ;
                const dist = Math.hypot(dx, dz);
                const walkSpeed = 1.88 + (wc.index % 3) * 0.14;
                if (dist <= walkSpeed * dt + 0.04) {
                  wc.worldX = target.x;
                  wc.worldZ = target.z;
                  wc.waypoints.shift();
                } else {
                  wc.worldX += (dx / dist) * walkSpeed * dt;
                  wc.worldZ += (dz / dist) * walkSpeed * dt;
                  const targetRot = Math.atan2(dx, dz);
                  let diff = targetRot - w.group.rotation.y;
                  while (diff > Math.PI) diff -= Math.PI * 2;
                  while (diff < -Math.PI) diff += Math.PI * 2;
                  w.group.rotation.y += diff * Math.min(1, dt * 10);
                }
                w.group.position.set(
                  wc.worldX - wc.offsetX,
                  wc.homeWorldY - wc.offsetY,
                  wc.worldZ - wc.offsetZ
                );
                wc.walkCycle += dt * 7.6;
                const s = Math.sin(wc.walkCycle);
                const c = Math.cos(wc.walkCycle);
                w.torso.rotation.x = 0.04;
                w.hips.position.y = 0.86 + Math.abs(c) * 0.022;
                if (w.leftLeg) w.leftLeg.rotation.x = s * 0.52;
                if (w.rightLeg) w.rightLeg.rotation.x = -s * 0.52;
                if (w.leftShin) w.leftShin.rotation.x = Math.max(0, -s * 0.58);
                if (w.rightShin) w.rightShin.rotation.x = Math.max(0, s * 0.58);
                w.leftArm.rotation.set(-s * 0.44, 0, -0.04);
                w.rightArm.rotation.set(s * 0.44, 0, 0.04);
                w.leftForearm.rotation.set(-0.24 - Math.max(0, -s) * 0.18, 0, 0);
                w.rightForearm.rotation.set(-0.24 - Math.max(0, s) * 0.18, 0, 0);
                w.headGroup.rotation.set(0.02, Math.sin(wc.walkCycle * 0.5) * 0.06, 0);
                continue;
              } else {
                if (wc.phase === 'leaving') {
                  wc.phase = 'gone';
                  w.group.visible = false;
                } else if (wc.phase === 'lunch_out') {
                  wc.phase = 'at_lunch';
                } else {
                  resetWorkerToOffice(wc);
                  syncVisuals();
                }
                continue;
              }
            }
          } else {
            continue;
          }
        }

        const p = sec * 3.4 + w.phaseOffset;
        const b = Math.sin(sec * 1.8 + w.phaseOffset);
        const isFocused = Boolean(w.npcId && w.npcId === focusedNpcId);

        if (w.activity === 'organize_boxes') {
          const lift = Math.sin(sec * 1.9 + w.phaseOffset);
          w.torso.rotation.x = 0.2 + lift * 0.045;
          w.leftArm.rotation.x = -0.72 + lift * 0.06;
          w.rightArm.rotation.x = -0.72 + lift * 0.06;
          w.leftForearm.rotation.x = -0.74;
          w.rightForearm.rotation.x = -0.74;
          w.headGroup.rotation.y = isFocused
            ? Math.sin(sec * 1.4) * 0.08
            : Math.sin(sec * 0.8 + w.phaseOffset) * 0.12;
          w.headGroup.rotation.x = isFocused
            ? 0.04 + Math.sin(sec * 2.6) * 0.06
            : 0.24 + Math.sin(sec * 1.1 + w.phaseOffset) * 0.04;
        } else if (w.activity === 'pantry_coffee') {
          const stir = Math.sin(sec * 3.0 + w.phaseOffset);
          w.torso.rotation.x = 0.08 + b * 0.015;
          w.leftArm.rotation.x = -0.26 + b * 0.02;
          w.rightArm.rotation.x = -0.48 + stir * 0.05;
          w.leftForearm.rotation.x = -0.45;
          w.rightForearm.rotation.x = -0.68 + Math.cos(sec * 3.0 + w.phaseOffset) * 0.12;
          w.headGroup.rotation.y = Math.sin(sec * 0.7 + w.phaseOffset) * 0.12;
          w.headGroup.rotation.x = 0.16 + b * 0.03;
        } else if (w.activity === 'wash_hands') {
          const scrub = Math.sin(sec * 4.2 + w.phaseOffset);
          w.torso.rotation.x = 0.12 + b * 0.015;
          w.leftArm.rotation.x = -0.52 + scrub * 0.04;
          w.rightArm.rotation.x = -0.52 - scrub * 0.04;
          w.leftForearm.rotation.x = -0.68 + scrub * 0.08;
          w.rightForearm.rotation.x = -0.68 - scrub * 0.08;
          w.headGroup.rotation.y = Math.sin(sec * 0.6 + w.phaseOffset) * 0.08;
          w.headGroup.rotation.x = 0.22 + b * 0.02;
        } else if (w.activity === 'pray') {
          const calm = Math.sin(sec * 0.9 + w.phaseOffset);
          w.torso.rotation.x = 0.08 + calm * 0.035;
          w.leftArm.rotation.x = -0.26;
          w.rightArm.rotation.x = -0.26;
          w.leftForearm.rotation.x = -0.76 + calm * 0.03;
          w.rightForearm.rotation.x = -0.76 + calm * 0.03;
          w.headGroup.rotation.y = 0;
          w.headGroup.rotation.x = 0.22 + calm * 0.03;
        } else if (w.activity === 'work_pc' || w.activity === 'work_counter') {
          const isCounter = w.activity === 'work_counter';
          const mouseSweep = Math.sin(sec * 1.85 + w.phaseOffset) * 0.042;
          const mousePush = Math.cos(sec * 1.35 + w.phaseOffset) * 0.024;
          const mouseClick = Math.max(0, Math.sin(sec * 4.5 + w.phaseOffset) - 0.82) * 0.16;
          const kbDrift = Math.sin(p * 0.85) * 0.048;
          const kbReach = Math.cos(p * 1.1) * 0.026;
          const kbTap = Math.sin(p * 2.15) * 0.058;

          w.torso.rotation.x = (isCounter ? 0.1 : 0.12) + b * 0.012;
          // Anatomical right arm (-X local = leftArm): pronated palm-down holding & moving mouse
          w.leftArm.rotation.set((isCounter ? -0.68 : -0.56) + mousePush, 0, -0.16 + mouseSweep);
          w.leftForearm.rotation.set((isCounter ? -1.24 : -1.04) + mouseClick, 1.38, 0);
          // Anatomical left arm (+X local = rightArm): pronated palm-down typing on keyboard
          w.rightArm.rotation.set((isCounter ? -0.7 : -0.58) + kbReach, 0, -0.26 + kbDrift);
          w.rightForearm.rotation.set((isCounter ? -1.22 : -1.02) + kbTap, -1.38, 0);

          w.headGroup.rotation.y = isFocused
            ? Math.sin(sec * 1.4) * 0.12
            : Math.sin(sec * 0.65 + w.phaseOffset) * 0.11;
          w.headGroup.rotation.x = isFocused
            ? Math.sin(sec * 2.4) * 0.06
            : 0.08 + Math.sin(sec * 1.05 + w.phaseOffset) * 0.035;
        } else if (w.activity === 'relax_seated') {
          w.torso.rotation.x = 0.04 + b * 0.014;
          w.leftArm.rotation.set(-0.34 + b * 0.02, 0, -0.04);
          w.leftForearm.rotation.set(-0.88 + Math.sin(sec * 1.4 + w.phaseOffset) * 0.03, 0.7, 0);
          w.rightArm.rotation.set(-0.34 - b * 0.02, 0, 0.04);
          w.rightForearm.rotation.set(-0.88 + Math.cos(sec * 1.4 + w.phaseOffset) * 0.03, -0.7, 0);
          w.headGroup.rotation.y = isFocused
            ? Math.sin(sec * 1.4) * 0.12
            : Math.sin(sec * 0.62 + w.phaseOffset) * 0.18;
          w.headGroup.rotation.x = isFocused
            ? Math.sin(sec * 2.4) * 0.06
            : 0.04 + Math.sin(sec * 0.95 + w.phaseOffset) * 0.04;
        } else {
          w.torso.rotation.x = w.seated ? 0.06 + b * 0.015 : b * 0.018;
          if (w.seated) {
            w.leftArm.rotation.x = -0.44 + Math.sin(p) * 0.06;
            w.rightArm.rotation.x = -0.44 + Math.cos(p * 1.12) * 0.06;
            w.leftForearm.rotation.x = -0.95 + Math.sin(p * 1.5) * 0.05;
            w.rightForearm.rotation.x = -0.95 + Math.cos(p * 1.5) * 0.05;
          } else {
            w.leftArm.rotation.x = -0.22 + b * 0.03;
            w.rightArm.rotation.x = isFocused ? -0.42 + Math.sin(sec * 3) * 0.08 : -0.22 - b * 0.03;
            w.leftForearm.rotation.x = w.holdingTablet ? -0.92 : -0.32;
            w.rightForearm.rotation.x = w.holdingTablet ? -0.92 : isFocused ? -0.68 : -0.32;
          }
          w.headGroup.rotation.y = isFocused
            ? Math.sin(sec * 1.4) * 0.1
            : Math.sin(sec * 0.72 + w.phaseOffset) * 0.18;
          w.headGroup.rotation.x = isFocused
            ? Math.sin(sec * 2.6) * 0.07
            : 0.05 + Math.sin(sec * 1.05 + w.phaseOffset) * 0.05;
        }

        if (w.helpBadge && w.helpBadge.visible) {
          const baseY = w.seated ? 1.66 : 2.02;
          w.helpBadge.position.y = baseY + Math.sin(sec * 2.6 + w.phaseOffset) * 0.04;
          const pulse = 1 + Math.sin(sec * 3.2 + w.phaseOffset) * 0.04;
          w.helpBadge.scale.set(0.82 * pulse, 0.34 * pulse, 1);
        }
      }

      if (officeRefs.bossReportBadge.visible) {
        officeRefs.bossReportBadge.position.y = 1.72 + Math.sin(sec * 2.8) * 0.045;
        const bossPulse = 1 + Math.sin(sec * 3.4) * 0.045;
        officeRefs.bossReportBadge.scale.set(0.92 * bossPulse, 0.38 * bossPulse, 1);
      }

      // Grounded Floor Target Rings gentle pulse
      (Object.keys(officeRefs.beacons) as WorkstationTargetId[]).forEach((key, idx) => {
        const b = officeRefs.beacons[key];
        if (!b.visible) return;
        const pulse = 1 + Math.sin(sec * 3.4 + idx) * 0.08;
        b.scale.set(pulse, 1, pulse);
      });

      // Wi-Fi Signal Rings animation compactly around AP dish when active
      if (simState.apConfigured) {
        officeRefs.wifiWaveRings.forEach((ring, idx) => {
          const t = (sec * 0.85 + idx * 0.33) % 1;
          ring.scale.setScalar(0.55 + t * 0.75);
          ring.position.y = 2.08 + t * 0.14;
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.55;
        });
      }

      // Overhead Network Data Packets Animation
      for (const pkt of officeRefs.dataPackets) {
        const active =
          (pkt.channel === 'core' && (simState.rackChecked || simState.dhcpActive)) ||
          (pkt.channel === 'wired1' && simState.port1Connected) ||
          (pkt.channel === 'wired2' && simState.port2Connected) ||
          (pkt.channel === 'wifi' && simState.apConfigured);
        pkt.mesh.visible = active;
        if (active) {
          const t = (sec * pkt.speed + pkt.offset) % 1;
          pkt.curve.getPointAt(t, _pktPos);
          pkt.mesh.position.copy(_pktPos);
        }
      }

      // Outdoor Road Traffic Animation (cars brake politely when player is crossing directly ahead)
      for (const car of outdoorRefs.cars) {
        const cx = car.axis === 'x' ? car.pos : car.laneCoord;
        const cz = car.axis === 'x' ? car.laneCoord : car.pos;
        const playerAhead =
          car.axis === 'x'
            ? Math.abs(playerState.z - cz) < 1.7 &&
              (car.dir === 1
                ? playerState.x - cx > 0 && playerState.x - cx < 4.6
                : cx - playerState.x > 0 && cx - playerState.x < 4.6)
            : Math.abs(playerState.x - cx) < 1.7 &&
              (car.dir === 1
                ? playerState.z - cz > 0 && playerState.z - cz < 4.6
                : cz - playerState.z > 0 && cz - playerState.z < 4.6);

        if (!playerAhead) {
          car.pos += car.dir * car.speed * dt;
          if (car.dir === 1 && car.pos > car.maxPos) car.pos = car.minPos;
          if (car.dir === -1 && car.pos < car.minPos) car.pos = car.maxPos;
          for (const w of car.wheels) {
            w.rotation.x += car.speed * dt * 2.8;
          }
        }
        if (car.axis === 'x') {
          car.group.position.x = car.pos;
        } else {
          car.group.position.z = car.pos;
        }
      }

      // Outdoor Pedestrians / Jogger Animation (pause politely if player stands right in their path)
      for (const w of outdoorRefs.walkers) {
        const curX = THREE.MathUtils.lerp(w.startX, w.endX, w.t);
        const curZ = THREE.MathUtils.lerp(w.startZ, w.endZ, w.t);
        const distToPlayer = Math.hypot(playerState.x - curX, playerState.z - curZ);
        if (distToPlayer < 0.85) {
          w.pauseTimer = 0.35;
        } else if (w.pauseTimer > 0) {
          w.pauseTimer = Math.max(0, w.pauseTimer - dt);
        }

        const span = Math.max(0.5, Math.hypot(w.endX - w.startX, w.endZ - w.startZ));
        const moving = w.pauseTimer <= 0;
        if (moving) {
          w.t += (w.dir * w.speed * dt) / span;
          if (w.t >= 1) {
            w.t = 1;
            w.dir = -1;
          } else if (w.t <= 0) {
            w.t = 0;
            w.dir = 1;
          }
        }

        const nx = THREE.MathUtils.lerp(w.startX, w.endX, w.t);
        const nz = THREE.MathUtils.lerp(w.startZ, w.endZ, w.t);
        w.rig.group.position.x = nx;
        w.rig.group.position.z = nz;

        const targetRot =
          w.axis === 'x'
            ? w.dir === 1
              ? Math.PI / 2
              : -Math.PI / 2
            : w.dir === 1
              ? 0
              : Math.PI;
        let angleDiff = targetRot - w.rig.group.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        w.rig.group.rotation.y += angleDiff * Math.min(1, dt * 8);

        const freq = w.isJogger ? 9.5 : 5.4;
        const amp = moving ? (w.isJogger ? 0.62 : 0.42) : 0;
        const swing = Math.sin(sec * freq + w.phase) * amp;
        const bounce = moving ? Math.abs(Math.sin(sec * freq + w.phase)) * (w.isJogger ? 0.045 : 0.018) : 0;
        w.rig.hips.position.y = 0.86 + bounce;

        if (w.rig.leftLeg && w.rig.rightLeg) {
          w.rig.leftLeg.rotation.x = swing;
          w.rig.rightLeg.rotation.x = -swing;
        }
        if (w.rig.leftShin && w.rig.rightShin) {
          w.rig.leftShin.rotation.x = moving ? Math.max(0, -swing * 0.65) : 0;
          w.rig.rightShin.rotation.x = moving ? Math.max(0, swing * 0.65) : 0;
        }
        w.rig.leftArm.rotation.x = w.isJogger ? -0.55 - swing * 0.7 : -swing * 0.65;
        w.rig.rightArm.rotation.x = w.isJogger ? -0.55 + swing * 0.7 : swing * 0.65;
        w.rig.leftForearm.rotation.x = w.isJogger ? -0.95 : -0.25 - Math.max(0, -swing * 0.35);
        w.rig.rightForearm.rotation.x = w.isJogger ? -0.95 : -0.25 - Math.max(0, swing * 0.35);
      }

      // Outdoor Idle Humans (Painter brushing canvas, Vendors greeting, Cafe & Park visitors chatting)
      for (const h of outdoorRefs.idleHumans) {
        const wave = Math.sin(sec * 2.1 + h.phase);
        const slow = Math.sin(sec * 1.15 + h.phase * 1.3);
        h.rig.headGroup.rotation.y = h.baseHeadY + slow * 0.14;
        h.rig.headGroup.rotation.x = Math.sin(sec * 1.5 + h.phase) * 0.04;
        if (h.role === 'painter') {
          h.rig.rightArm.rotation.x = h.baseRArmX + Math.sin(sec * 4.2 + h.phase) * 0.12;
          h.rig.rightArm.rotation.y = Math.cos(sec * 2.8 + h.phase) * 0.12;
        } else if (h.role === 'vendor') {
          h.rig.rightArm.rotation.x = h.baseRArmX + wave * 0.1;
          h.rig.leftArm.rotation.x = h.baseLArmX - wave * 0.06;
        } else {
          h.rig.rightArm.rotation.x = h.baseRArmX + slow * 0.06;
          h.rig.leftArm.rotation.x = h.baseLArmX - slow * 0.04;
        }
      }

      // Hover & Completion Burst Rings
      if (hoverRing.visible) {
        const pulse = 1 + Math.sin(sec * 6) * 0.08;
        hoverRing.scale.setScalar(pulse);
      }
      if (burstAnim.active) {
        burstAnim.timer += dt;
        const t = Math.min(1, burstAnim.timer / 0.65);
        burstRing.scale.setScalar(1 + t * 2.2);
        burstRingMat.opacity = (1 - t) * 0.9;
        if (t >= 1) {
          burstAnim.active = false;
          burstRing.visible = false;
        }
      }

      // Multi-POV Camera Controller (with smooth close-up Zoom & mobile aspect framing)
      const mode = angleRef.current;
      const activeZoomTarget = zoomTargetRef.current;
      const isPortraitNarrow = currentAspect < 0.9;
      const mobileDistScale = isPortraitNarrow ? 1.32 : currentAspect < 1.25 ? 1.14 : 1.0;
      const currentRoom = getRoomAtPos(playerState.x, playerState.z);
      const showExteriorShell =
        mode !== 'overview' &&
        (showOfficeRoofRef.current ||
          currentRoom === 'outdoor' ||
          currentRoom === 'home' ||
          mode === 'first_person' ||
          mode === 'wide_city');

      const inMbakItHouse = isInsideMbakItHouse(playerState.x, playerState.z);
      // Always keep Rumah Mbak IT roof, interior plafon, and bedroom/bathroom rear walls visible
      const showHouseShell = true;

      const getRoomCameraBounds = (
        roomId: RoomId,
        focusX: number,
        focusZ: number
      ): { minX: number; maxX: number; minZ: number; maxZ: number; cx: number; cz: number } | null => {
        if (roomId === 'outdoor') return null;
        if (roomId === 'home') {
          if (focusZ < 29.8) {
            return { minX: 17.32, maxX: 23.88, minZ: 26.02, maxZ: 29.42, cx: 20.6, cz: 27.72 };
          }
          if (focusX >= 21.5 && focusZ >= 32.6) {
            return { minX: 21.86, maxX: 23.88, minZ: 32.94, maxZ: 34.82, cx: 22.86, cz: 33.88 };
          }
          if (focusX >= 21.5 && focusZ < 32.6) {
            return { minX: 17.32, maxX: 23.88, minZ: 30.18, maxZ: 32.24, cx: 22.2, cz: 31.2 };
          }
          if (focusX < 21.5 && focusZ >= 32.6) {
            return { minX: 17.32, maxX: 21.14, minZ: 30.18, maxZ: 34.82, cx: 19.35, cz: 32.7 };
          }
          return { minX: 17.32, maxX: 23.88, minZ: 30.18, maxZ: 34.82, cx: 19.7, cz: 31.8 };
        }
        if (roomId === 'corridor') {
          return { minX: -14.62, maxX: 32.62, minZ: -1.02, maxZ: 1.02, cx: 9, cz: 0 };
        }
        if (roomId === 'r06_reception') {
          return { minX: -18.82, maxX: -9.38, minZ: 1.65, maxZ: 7.12, cx: -14.1, cz: 4.4 };
        }
        const rm = OFFICE_ROOMS.find((r) => r.id === roomId);
        if (!rm) return null;
        return {
          minX: rm.x - 2.62,
          maxX: rm.x + 2.62,
          minZ: rm.z < 0 ? -7.12 : 1.65,
          maxZ: rm.z < 0 ? -1.65 : 7.12,
          cx: rm.x,
          cz: rm.z,
        };
      };

      const clampCameraInsideRoom = (
        roomId: RoomId,
        rawX: number,
        rawY: number,
        rawZ: number,
        focusX: number,
        focusZ: number,
        preferredDist: number
      ): [number, number, number] => {
        const shellActive = roomId === 'home' ? showHouseShell : showExteriorShell;
        if (!shellActive) return [rawX, rawY, rawZ];
        const bounds = getRoomCameraBounds(roomId, focusX, focusZ);
        if (!bounds) {
          const underOfficeRoof = rawX >= -19.5 && rawX <= 33.2 && rawZ >= -7.7 && rawZ <= 7.7;
          const underHouseRoof =
            showHouseShell && rawX >= 16.5 && rawX <= 24.7 && rawZ >= 25.2 && rawZ <= 35.6;
          return [
            rawX,
            underOfficeRoof ? Math.min(rawY, 2.7) : underHouseRoof ? Math.min(rawY, 2.48) : rawY,
            rawZ,
          ];
        }

        let cx = THREE.MathUtils.clamp(rawX, bounds.minX, bounds.maxX);
        let cz = THREE.MathUtils.clamp(rawZ, bounds.minZ, bounds.maxZ);
        const inBedroomNorthWest = roomId === 'home' && focusZ >= 29.8 && focusX < 21.5 && focusZ < 32.6;
        if (inBedroomNorthWest && cx > 21.14 && cz > 32.24) {
          if (cx - 21.14 < cz - 32.24) cx = 21.14;
          else cz = 32.24;
        }
        const wasClamped = cx !== rawX || cz !== rawZ;

        if (wasClamped) {
          const d = Math.hypot(cx - focusX, cz - focusZ);
          const inBathroom = roomId === 'home' && focusX >= 21.5 && focusZ >= 32.6;
          const minClearDist = Math.min(
            preferredDist * 0.9,
            inBathroom ? 1.25 : roomId === 'home' ? 1.8 : roomId === 'corridor' ? 2.05 : 2.15
          );
          if (d < minClearDist) {
            let dirX: number;
            let dirZ: number;
            if (roomId === 'corridor') {
              const sinY = Math.sin(cameraOrbit.yaw);
              const preferX =
                Math.abs(sinY) > 0.08
                  ? Math.sign(sinY)
                  : focusX > 29
                    ? -1
                    : 1;
              dirX = preferX;
              dirZ = Math.abs(cz - focusZ) > 0.05 ? (cz - focusZ) * 0.25 : 0.25;
            } else {
              dirX = bounds.cx - focusX;
              dirZ = bounds.cz - focusZ;
            }
            const dirLen = Math.hypot(dirX, dirZ) || 1;
            const targetX = THREE.MathUtils.clamp(
              focusX + (dirX / dirLen) * minClearDist,
              bounds.minX,
              bounds.maxX
            );
            const targetZ = THREE.MathUtils.clamp(
              focusZ + (dirZ / dirLen) * minClearDist,
              bounds.minZ,
              bounds.maxZ
            );
            const blend = THREE.MathUtils.clamp((minClearDist - d) / 1.25, 0, 1);
            cx = THREE.MathUtils.lerp(cx, targetX, blend);
            cz = THREE.MathUtils.lerp(cz, targetZ, blend);
            if (inBedroomNorthWest && cx > 21.14 && cz > 32.24) {
              if (cx - 21.14 < cz - 32.24) cx = 21.14;
              else cz = 32.24;
            }
          }
        }

        const inBathroomRoom = roomId === 'home' && focusX >= 21.5 && focusZ >= 32.6;
        const maxCamY = inBathroomRoom ? 2.4 : roomId === 'home' ? 2.48 : 2.7;
        return [cx, THREE.MathUtils.clamp(rawY, 0.68, maxCamY), cz];
      };

      if (focusedNpcId && npcDynamicPose[focusedNpcId]) {
        const pose = npcDynamicPose[focusedNpcId].zoomPose;
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const lookY = isPortraitNarrow ? pose.lookAt[1] - 0.25 : pose.lookAt[1];
        desiredLook.set(pose.lookAt[0], lookY, pose.lookAt[2]);
        const zoomScale = isPortraitNarrow ? 1.28 : 1.0;
        const rawX = pose.lookAt[0] + (pose.camPos[0] - pose.lookAt[0]) * zoomScale;
        const rawY = pose.lookAt[1] + (pose.camPos[1] - pose.lookAt[1]) * zoomScale;
        const rawZ = pose.lookAt[2] + (pose.camPos[2] - pose.lookAt[2]) * zoomScale;
        const targetRoom = getRoomAtPos(pose.lookAt[0], pose.lookAt[2]);
        const [cx, cy, cz] = clampCameraInsideRoom(
          targetRoom,
          rawX,
          rawY,
          rawZ,
          pose.lookAt[0],
          pose.lookAt[2],
          1.4
        );
        desiredCamPos.set(cx, cy, cz);
      } else if (activeZoomTarget) {
        const pose = STATION_ZOOM_POSE[activeZoomTarget];
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const lookY = isPortraitNarrow ? pose.lookAt[1] - 0.28 : pose.lookAt[1];
        desiredLook.set(pose.lookAt[0], lookY, pose.lookAt[2]);
        const zoomScale = isPortraitNarrow ? 1.25 : 1.0;
        const rawX = pose.lookAt[0] + (pose.camPos[0] - pose.lookAt[0]) * zoomScale;
        const rawY = pose.lookAt[1] + (pose.camPos[1] - pose.lookAt[1]) * zoomScale;
        const rawZ = pose.lookAt[2] + (pose.camPos[2] - pose.lookAt[2]) * zoomScale;
        const targetRoom = getRoomAtPos(pose.lookAt[0], pose.lookAt[2]);
        const [cx, cy, cz] = clampCameraInsideRoom(
          targetRoom,
          rawX,
          rawY,
          rawZ,
          pose.lookAt[0],
          pose.lookAt[2],
          1.4
        );
        desiredCamPos.set(cx, cy, cz);
      } else if (customizerOpenRef.current && mode !== 'overview') {
        // Showcase studio framing; lift character into upper half on mobile portrait
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const previewAngle = playerState.facing + 0.34;
        const previewDist = isPortraitNarrow ? 2.45 : 2.05;
        const rawX = playerState.x + Math.sin(previewAngle) * previewDist;
        const rawY = isPortraitNarrow ? 1.32 : 1.28;
        const rawZ = playerState.z + Math.cos(previewAngle) * previewDist;
        const [cx, cy, cz] = clampCameraInsideRoom(
          currentRoom,
          rawX,
          rawY,
          rawZ,
          playerState.x,
          playerState.z,
          previewDist
        );
        desiredCamPos.set(cx, cy, cz);
        desiredLook.set(
          isPortraitNarrow ? playerState.x : playerState.x + 0.28,
          isPortraitNarrow ? 0.72 : 1.02,
          playerState.z
        );
      } else if (mode === 'first_person') {
        techRig.group.visible = false;
        fpArmRig.root.visible = false;
        const eyeY = activeSeat ? (activeSeat.isBeanbag ? 1.04 : 1.18) : 1.56;
        desiredCamPos.set(playerState.x, eyeY, playerState.z);
        const lookYaw = playerState.facing + cameraOrbit.yaw;
        desiredLook.set(
          playerState.x + Math.sin(lookYaw) * 2.2,
          (eyeY - 0.08) - (cameraOrbit.pitch - 0.2) * 1.85,
          playerState.z + Math.cos(lookYaw) * 2.2
        );
      } else if (mode === 'overview') {
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const dist = 28.0 * cameraOrbit.zoom * mobileDistScale;
        const overviewPitch = Math.max(0.06, cameraOrbit.pitch);
        desiredCamPos.set(
          9 + Math.sin(cameraOrbit.yaw) * dist * 0.72,
          (11.5 + overviewPitch * 9.5) * cameraOrbit.zoom * mobileDistScale,
          Math.cos(cameraOrbit.yaw) * dist * 0.88
        );
        desiredLook.set(9, 0.5, 0);
      } else if (mode === 'wide_city') {
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const dist = 48.0 * cameraOrbit.zoom * mobileDistScale;
        const widePitch = Math.max(0.06, cameraOrbit.pitch);
        desiredCamPos.set(
          14 + Math.sin(cameraOrbit.yaw) * dist * 0.82,
          (16.0 + widePitch * 15.0) * cameraOrbit.zoom * mobileDistScale,
          6 + Math.cos(cameraOrbit.yaw) * dist * 0.86
        );
        desiredLook.set(14, 0.8, 6);
      } else {
        techRig.group.visible = true;
        fpArmRig.root.visible = false;
        const isInHome = currentRoom === 'home';
        const progressiveZoom =
          cameraOrbit.zoom <= 1.15 ? cameraOrbit.zoom : 1.15 + (cameraOrbit.zoom - 1.15) * 3.1;
        const dist = (mode === 'follow_side' ? 3.5 : 3.2) * progressiveZoom * mobileDistScale;
        const baseCamH = isSleeping
          ? 0.96
          : activeSeat
            ? activeSeat.isBeanbag
              ? 0.94
              : 1.04
            : isInHome
              ? 1.08
              : mode === 'follow_side'
                ? 1.16
                : 1.24;
        const rawX = playerState.x + Math.sin(cameraOrbit.yaw) * dist;
        const rawZ = playerState.z + Math.cos(cameraOrbit.yaw) * dist;
        const pitchLiftScale = isInHome ? 1.1 : 2.1;
        const rawY = Math.max(
          0.7,
          baseCamH + cameraOrbit.pitch * pitchLiftScale * progressiveZoom * mobileDistScale
        );
        const [cx, cy, cz] = clampCameraInsideRoom(
          currentRoom,
          rawX,
          rawY,
          rawZ,
          playerState.x,
          playerState.z,
          dist
        );
        desiredCamPos.set(cx, cy, cz);
        const upwardLookBoost = Math.max(0, -cameraOrbit.pitch) * 2.4;
        const baseLookY = isInHome
          ? isSleeping
            ? 0.88
            : activeSeat
              ? 1.2
              : 1.52
          : isSleeping
            ? 0.65
            : activeSeat
              ? 0.94
              : 1.22;
        desiredLook.set(playerState.x, baseLookY + upwardLookBoost, playerState.z);
      }

      const camLerp = focusedNpcId || activeZoomTarget ? Math.min(1, 6.5 * dt) : Math.min(1, 8.5 * dt);
      const lookLerp = focusedNpcId || activeZoomTarget ? Math.min(1, 7.5 * dt) : Math.min(1, 10 * dt);
      smoothCamPos.lerp(desiredCamPos, camLerp);
      smoothLook.lerp(desiredLook, lookLerp);
      camera.position.copy(smoothCamPos);
      camera.lookAt(smoothLook);

      if (noticeTimer > 0) {
        noticeTimer -= dt;
        if (noticeTimer <= 0) onNoticeRef.current(null);
      }

      if (currentRoom !== lastRoom) {
        lastRoom = currentRoom;
        pushStats();
      }
      const inMinimarket = isInsideMinimarket(playerState.x, playerState.z);
      if (inMinimarket !== wasInMinimarket) {
        wasInMinimarket = inMinimarket;
        if (inMinimarket) {
          showNotice('Masuk ke Minimarket Solo Mart 24J · Dekati kasir untuk belanja', 2.4);
        }
      }
      if (inMbakItHouse !== wasInMbakItHouse) {
        wasInMbakItHouse = inMbakItHouse;
        if (inMbakItHouse) {
          showNotice('Masuk ke Rumah Mbak IT', 2.4);
        }
      }

      // Keep Office Solo Limasan/Joglo Roof & South Facade attached when enabled,
      // except in 'overview' (Sudut 16 Ruangan) so all 16 rooms inside are clearly visible.
      officeRefs.officeRoofGroup.visible = showExteriorShell;
      officeRefs.officeSouthFacadeGroup.visible = showExteriorShell;

      // Always keep Rumah Mbak IT roof, interior plafon & South rear wall attached
      // so bedroom/bathroom walls and ceiling are always visible inside and outside.
      const showHouseRoof = showHouseShell;
      const showHouseSouthWall = showHouseShell;
      outdoorRefs.houseRoofGroup.visible = showHouseRoof;
      outdoorRefs.houseSouthWallGroup.visible = showHouseSouthWall;

      // Smooth animation for all closed-room double doors (Server R.01, NOC R.02, Meeting R.05, Boss R.15)
      for (const d of ROOM_DOORS) {
        const targetAngle = simState.doorOpen[d.id] ? 1.46 : 0;
        doorAngles[d.id] = THREE.MathUtils.damp(doorAngles[d.id], targetAngle, 9, dt);
        const pivots = officeRefs.roomDoors[d.id];
        if (pivots) {
          pivots.leftPivot.rotation.y = doorAngles[d.id];
          pivots.rightPivot.rotation.y = -doorAngles[d.id];
        }
      }

      // Smooth animation for Rumah Mbak IT doors (Front double door, Bedroom door, Bathroom door)
      for (const hd of HOME_DOORS) {
        const targetAmt = simState.homeDoorOpen[hd.id] ? 1 : 0;
        homeDoorOpenAmt[hd.id] = THREE.MathUtils.damp(homeDoorOpenAmt[hd.id], targetAmt, 9, dt);
        const rig = outdoorRefs.homeDoors[hd.id];
        if (rig) {
          const amt = homeDoorOpenAmt[hd.id];
          if (rig.leftPivot) rig.leftPivot.rotation.y = amt * rig.openAngleLeft;
          if (rig.rightPivot) rig.rightPivot.rotation.y = amt * rig.openAngleRight;
        }
      }

      // Automatic Sliding Glass Exit Doors (open smoothly as player or commuting staff approaches)
      for (const ed of officeRefs.exitDoors) {
        const nearPlayer = Math.hypot(playerState.x - ed.x, playerState.z - ed.z) < 3.0;
        const nearWaypoint = playerState.waypoints.some(
          (wp) => Math.hypot(wp.x - ed.x, wp.z - ed.z) < 2.2
        );
        const nearWorker = workerCommutes.some(
          (wc) =>
            (wc.phase === 'leaving' || wc.phase === 'returning') &&
            Math.hypot(wc.worldX - ed.x, wc.worldZ - ed.z) < 2.7
        );
        const targetAmt = nearPlayer || nearWaypoint || nearWorker ? 1 : 0;
        const amt = THREE.MathUtils.damp(exitDoorOpenAmt[ed.id] ?? 0, targetAmt, 9, dt);
        exitDoorOpenAmt[ed.id] = amt;
        if (ed.axis === 'z') {
          ed.leftLeaf.position.x = ed.closedLeftPos - amt * ed.openOffset;
          ed.rightLeaf.position.x = ed.closedRightPos + amt * ed.openOffset;
        } else {
          ed.leftLeaf.position.z = ed.closedLeftPos - amt * ed.openOffset;
          ed.rightLeaf.position.z = ed.closedRightPos + amt * ed.openOffset;
        }
      }

      if (phaseRef.current === 'playing' && !modalPausedRef.current && !simState.victory) {
        const snapshot = buildStatsSnapshot('playing');
        let closestNpcId: OfficeNpcId | null = null;
        let closestScore = 2.65;
        for (const npc of OFFICE_NPC_LIST) {
          const pose = npcDynamicPose[npc.id];
          const wc = workerCommuteByNpcId.get(npc.id);
          if (!pose || (wc && wc.phase !== 'at_office') || isBoundaryClosed(currentRoom, pose.room)) {
            continue;
          }
          const d = Math.hypot(
            playerState.x - pose.worldPos.x,
            playerState.z - pose.worldPos.z
          );
          if (d >= 2.5) continue;
          const answered = simState.consultedNpcs.includes(npc.id);
          const taskDone = isNpcTargetSolved(npc.targetId, snapshot);
          const score = answered || taskDone ? d + 0.65 : d;
          if (score < closestScore) {
            closestScore = score;
            closestNpcId = npc.id;
          }
        }
        if (closestNpcId !== lastNearbyNpcId) {
          lastNearbyNpcId = closestNpcId;
          onNearbyNpcRef.current(closestNpcId ? getNpcInfo(closestNpcId) : null);
        }

        // Detect nearest empty seat when standing near any chair, sofa, stool, or beanbag
        let closestSeat: OfficeSeatDef | null = null;
        if (!activeSeat) {
          let closestSeatDist = 1.45;
          for (const seat of OFFICE_SEATS) {
            if (isBoundaryClosed(currentRoom, seat.room)) continue;
            const dSeat = Math.hypot(playerState.x - seat.x, playerState.z - seat.z);
            const dApp = Math.hypot(playerState.x - seat.approachX, playerState.z - seat.approachZ);
            const d = Math.min(dSeat, dApp);
            if (d < closestSeatDist) {
              closestSeatDist = d;
              closestSeat = seat;
            }
          }
        }
        const nextNearbySeatId = closestSeat ? closestSeat.id : null;
        if (nextNearbySeatId !== lastNearbySeatId) {
          lastNearbySeatId = nextNearbySeatId;
          onNearbySeatRef.current(
            closestSeat ? { id: closestSeat.id, label: closestSeat.label, room: closestSeat.room } : null
          );
        }

        const nearDoor = getNearestDoor(2.35);
        const nearDoorIsOpen = nearDoor ? isAnyDoorOpen(nearDoor.id) : false;
        const nextDoorKey = nearDoor ? `${nearDoor.id}:${nearDoorIsOpen ? 1 : 0}` : '';
        if (nextDoorKey !== lastNearbyDoorKey) {
          lastNearbyDoorKey = nextDoorKey;
          onNearbyDoorRef.current(
            nearDoor
              ? {
                  id: nearDoor.id,
                  label: nearDoor.label,
                  open: nearDoorIsOpen,
                }
              : null
          );
        }

        const nearMinimarketNow =
          !playerState.ridingScooter &&
          inMinimarket &&
          Math.hypot(playerState.x - 10.85, playerState.z - 27.9) < 2.25;
        if (nearMinimarketNow !== lastNearbyMinimarket) {
          lastNearbyMinimarket = nearMinimarketNow;
          onNearbyMinimarketRef.current?.(nearMinimarketNow);
        }

        const nearScooterNow =
          !playerState.ridingScooter &&
          currentRoom === 'outdoor' &&
          getNearestScooter(2.45).index !== -1;
        if (nearScooterNow !== lastNearbyScooter) {
          lastNearbyScooter = nearScooterNow;
          onNearbyScooterRef.current?.(nearScooterNow);
        }

        // Detect nearby food/drink/sleep pickup station
        let closestSupply: SupplySpotDef | null = null;
        if (playerState.lifeAction === 'none' && !playerState.ridingScooter) {
          let bestSupplyDist = 1.65;
          for (const spot of SUPPLY_SPOT_LIST) {
            if (isBoundaryClosed(currentRoom, spot.room)) continue;
            if (spot.id === 'home_sleep' && !isInsideMbakItHouse(playerState.x, playerState.z)) continue;
            const dApp = Math.hypot(playerState.x - spot.approachX, playerState.z - spot.approachZ);
            const dRing = Math.hypot(playerState.x - spot.ringX, playerState.z - spot.ringZ);
            const d = Math.min(dApp, dRing);
            if (d < bestSupplyDist) {
              bestSupplyDist = d;
              closestSupply = spot;
            }
          }
        }
        const nextSupplyKey = closestSupply ? closestSupply.id : '';
        if (nextSupplyKey !== lastNearbyHomeActionKey) {
          lastNearbyHomeActionKey = nextSupplyKey;
          onNearbyHomeActionRef.current?.(
            closestSupply
              ? {
                  action: closestSupply.action,
                  label: closestSupply.label,
                  spotId: closestSupply.id,
                }
              : null
          );
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.4) {
          hudSyncAccum = 0;
          pushStats('playing');
        }
      } else {
        if (lastNearbyNpcId !== null) {
          lastNearbyNpcId = null;
          onNearbyNpcRef.current(null);
        }
        if (lastNearbySeatId !== null) {
          lastNearbySeatId = null;
          onNearbySeatRef.current(null);
        }
        if (lastNearbyDoorKey !== '') {
          lastNearbyDoorKey = '';
          onNearbyDoorRef.current(null);
        }
        if (lastNearbyMinimarket) {
          lastNearbyMinimarket = false;
          onNearbyMinimarketRef.current?.(false);
        }
        if (lastNearbyScooter) {
          lastNearbyScooter = false;
          onNearbyScooterRef.current?.(false);
        }
        if (lastNearbyHomeActionKey !== '') {
          lastNearbyHomeActionKey = '';
          onNearbyHomeActionRef.current?.(null);
        }
      }

      // --- Dynamic Day-Night Cycle + Weather Lighting & 3D Rain Particles ---
      const timeMode = timeOfDayModeRef.current;
      if (timeMode === 'auto') {
        if (phaseRef.current === 'playing' && !modalPausedRef.current) {
          const prevDayClock = dayClock;
          dayClock = (dayClock + dt * 0.1) % 24;
          if (prevDayClock > 22 && dayClock < 2) {
            onAdvanceDayRef.current?.('midnight');
          }
        }
      } else {
        const targetHour =
          timeMode === 'pagi'
            ? 7.5
            : timeMode === 'siang'
              ? 12.8
              : timeMode === 'sore'
                ? 17.5
                : 21.5;
        let diffH = targetHour - dayClock;
        if (diffH > 12) diffH -= 24;
        if (diffH < -12) diffH += 24;
        dayClock = (dayClock + diffH * Math.min(1, dt * 3.5) + 24) % 24;
      }

      const rainMix = weatherModeRef.current === 'hujan' ? 1 : 0;
      const sunNorm = Math.sin(((dayClock - 6) / 12) * Math.PI); // +1 noon, -1 midnight
      const dayFactor = THREE.MathUtils.clamp((sunNorm + 0.18) / 0.48, 0, 1);
      const nightFactor = 1 - dayFactor;
      const goldenFactor = THREE.MathUtils.clamp(1 - Math.abs(sunNorm) * 2.4, 0, 1);

      if (dayClock < 12) {
        _skyColor.copy(_nightSky).lerp(_dawnSky, goldenFactor).lerp(_daySky, dayFactor);
      } else {
        _skyColor.copy(_nightSky).lerp(_duskSky, goldenFactor).lerp(_daySky, dayFactor);
      }
      if (rainMix > 0) {
        _skyColor.lerp(nightFactor > 0.5 ? _rainNightSky : _rainSky, 0.58 * rainMix);
      }
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_skyColor);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(_skyColor);
        scene.fog.near = rainMix ? 58 : THREE.MathUtils.lerp(155, 85, nightFactor);
        scene.fog.far = rainMix ? 210 : THREE.MathUtils.lerp(390, 245, nightFactor);
      }

      // Sun arc from east (+X) to west (-X) during daylight, soft cool moonlight at night
      const sunTheta = ((dayClock - 6) / 12) * Math.PI;
      if (sunNorm > -0.1) {
        sunLight.position.set(
          16 + Math.cos(sunTheta) * 34,
          Math.max(8, Math.sin(sunTheta) * 34),
          14 + (1 - dayFactor) * 10
        );
      } else {
        sunLight.position.set(-18, 24, 18);
      }
      _sunColor.copy(_sunMoon).lerp(_sunWarm, goldenFactor).lerp(_sunDay, dayFactor);
      sunLight.color.copy(_sunColor);
      sunLight.intensity =
        (THREE.MathUtils.lerp(0.28, 1.38, dayFactor) + goldenFactor * 0.15) * (1 - 0.34 * rainMix);

      _hemiSky.copy(_hemiNightSky).lerp(_hemiDaySky, dayFactor);
      _hemiGround.copy(_hemiNightGround).lerp(_hemiDayGround, dayFactor);
      hemiLight.color.copy(_hemiSky);
      hemiLight.groundColor.copy(_hemiGround);
      hemiLight.intensity = THREE.MathUtils.lerp(0.38, 0.96, dayFactor) * (1 - 0.18 * rainMix);
      skyFill.intensity = THREE.MathUtils.lerp(0.25, 0.62, dayFactor);
      scene.environmentIntensity = THREE.MathUtils.lerp(0.26, 0.6, dayFactor) * (1 - 0.2 * rainMix);

      const lampBoost = THREE.MathUtils.clamp(nightFactor + rainMix * 0.35, 0, 1);
      outdoorRefs.streetLampMat.emissiveIntensity = 0.28 + lampBoost * 2.55;
      for (const sl of outdoorRefs.nightStreetLights) {
        sl.intensity = lampBoost * 2.4;
      }
      for (const hl of outdoorRefs.houseLights) {
        hl.intensity = 1.15 + lampBoost * 1.2;
      }
      for (const ol of officeNightLights) {
        ol.intensity = lampBoost * 1.75;
      }
      outdoorRefs.scooters.forEach((sc, idx) => {
        const activeRiding = playerState.ridingScooter && idx === playerState.activeScooterIndex;
        sc.headlightMat.emissiveIntensity = (activeRiding ? 0.95 : 0.25) + lampBoost * 2.4;
        sc.taillightMat.emissiveIntensity = (activeRiding ? 0.85 : 0.28) + lampBoost * 1.65;
      });

      // Sync live Home Upgrades, Scooter Color & Friday Batik Outfits
      syncHomeUpgrades(homeUpgradesRef.current);
      syncBatikFridayOutfits(isBatikFridayRef.current);

      // Animate Shower water droplets & rising steam puffs when showering
      const hEx = outdoorRefs.houseExtras;
      if (hEx.showerFxGroup.visible) {
        for (const d of hEx.showerDrops) {
          const p = (sec * d.speed + d.phase) % 1;
          d.mesh.position.set(d.ox, 1.88 - p * 1.82, d.oz);
        }
        for (const st of hEx.showerSteams) {
          const p = (sec * st.speed + st.phase) % 1;
          st.mesh.position.set(
            st.ox + Math.sin(sec * 1.4 + st.phase * 6) * 0.08,
            0.22 + p * 1.95,
            st.oz + Math.cos(sec * 1.1 + st.phase * 5) * 0.06
          );
          const sc = 0.65 + p * 1.35;
          st.mesh.scale.setScalar(sc);
        }
      }

      // Gentle breathing & tail twitch for unlocked Sleeping Sofa Cat
      if (hEx.decorGroups.sofa_cat.visible) {
        const catBreath = Math.sin(sec * 2.1);
        hEx.sofaCatAnim.body.scale.set(1 + catBreath * 0.025, 1 + catBreath * 0.055, 1 + catBreath * 0.02);
        hEx.sofaCatAnim.tail.rotation.y = Math.sin(sec * 1.25) * 0.16;
      }

      // Dynamic aesthetic floor lamp glow when unlocked & enabled
      hEx.aestheticLampLight.intensity = hEx.decorGroups.aesthetic_lamps.visible
        ? 0.65 + lampBoost * 0.95
        : 0;

      // Subtle living-room TV flicker while watching TV
      if (playerState.lifeAction === 'watch_tv') {
        hEx.tvGlowLight.intensity = 0.95 + Math.sin(sec * 5.2) * 0.14;
      }

      // Power Outage Emergency Lighting Effect (dims office lights + orange pulse in Server Room R.01)
      const outageNow = powerOutageRef.current;
      const inOfficeRoom = currentRoom !== 'outdoor' && currentRoom !== 'home';
      if (outageNow) {
        const pulse = (Math.sin(sec * 5.8) + 1) * 0.5;
        officeEmergencyLight.intensity = 1.1 + pulse * 1.9;
        upsBeaconRing.visible = true;
        upsBeaconRing.scale.setScalar(0.88 + pulse * 0.34);
        for (const ol of officeNightLights) {
          ol.intensity = 0.08;
        }
        if (inOfficeRoom) {
          hemiLight.intensity *= 0.38;
          sunLight.intensity *= 0.35;
          scene.environmentIntensity *= 0.35;
        }
      } else {
        officeEmergencyLight.intensity = 0;
        upsBeaconRing.visible = false;
      }

      // Formatted clock label ("HH:MM · Pagi/Siang/Sore/Malam")
      const wholeH = Math.floor(dayClock) % 24;
      const wholeM = Math.floor((dayClock - Math.floor(dayClock)) * 60);
      const phaseName =
        wholeH >= 5 && wholeH < 11
          ? 'Pagi'
          : wholeH >= 11 && wholeH < 15
            ? 'Siang'
            : wholeH >= 15 && wholeH < 18
              ? 'Sore'
              : 'Malam';
      const nextLabel = `${String(wholeH).padStart(2, '0')}:${String(wholeM).padStart(2, '0')} · ${phaseName}`;
      if (nextLabel !== lastClockLabel) {
        lastClockLabel = nextLabel;
        onTimePhaseLabelRef.current?.(nextLabel);
      }

      // Employee Day-Night Commute Trigger (Evening: go home; Morning: return to office)
      const isAfterHours = isAfterHoursClock(dayClock);
      if (isAfterHours !== lastAfterHours) {
        lastAfterHours = isAfterHours;
        if (phaseRef.current === 'playing') {
          onAfterHoursRef.current?.(isAfterHours);
        }
        workerCommutes.forEach((wc, idx) => {
          wc.delayTimer = (idx % 6) * 0.28 + Math.floor(idx / 6) * 0.16;
          if (isAfterHours) {
            if (
              wc.phase === 'at_office' ||
              wc.phase === 'returning' ||
              wc.phase === 'lunch_out' ||
              wc.phase === 'at_lunch' ||
              wc.phase === 'lunch_back'
            ) {
              wc.phase = 'leaving';
              wc.waypoints = buildWorkerCommuteOutPath(wc.worldX, wc.worldZ, wc.outsideSpot);
            }
          } else {
            if (wc.phase === 'gone' || wc.phase === 'leaving') {
              if (wc.phase === 'gone') {
                wc.worldX = wc.outsideSpot.x;
                wc.worldZ = wc.outsideSpot.z;
                wc.worker.group.position.set(
                  wc.worldX - wc.offsetX,
                  wc.homeWorldY - wc.offsetY,
                  wc.worldZ - wc.offsetZ
                );
                wc.worker.group.visible = true;
              }
              wc.phase = 'returning';
              wc.waypoints = buildWorkerCommuteInPath(
                wc.worldX,
                wc.worldZ,
                wc.homeWorldX,
                wc.homeWorldZ,
                wc.outsideSpot
              );
            }
          }
        });
        syncVisuals();
      }

      // Employee Lunch Rush (12:00 - 13:15): selected staff gather at Pantry (R.10) & Solo Mart 24J
      const lunchNow = !isAfterHours && isLunchClock(dayClock);
      if (lunchNow !== lastLunchRush) {
        lastLunchRush = lunchNow;
        if (phaseRef.current === 'playing') {
          onLunchRushRef.current?.(lunchNow);
        }
        const pantrySpots = [
          { x: 10.6, z: 3.4, rotY: 0.6 },
          { x: 13.3, z: 3.5, rotY: -0.7 },
          { x: 11.2, z: 5.5, rotY: 0.1 },
          { x: 12.9, z: 5.4, rotY: -0.2 },
        ];
        const martSpots = [
          { x: 10.6, z: 24.4, rotY: 0.25 },
          { x: 12.2, z: 24.2, rotY: -0.35 },
          { x: 13.8, z: 24.5, rotY: -0.6 },
        ];
        let lunchIdx = 0;
        workerCommutes.forEach((wc) => {
          if (wc.worker === officeRefs.bossWorker) return;
          if (lunchNow) {
            if (wc.phase === 'at_office' && wc.index % 2 === 0 && lunchIdx < pantrySpots.length + martSpots.length) {
              const useMart = lunchIdx >= pantrySpots.length;
              const spot = useMart
                ? martSpots[lunchIdx - pantrySpots.length]
                : pantrySpots[lunchIdx];
              lunchIdx++;
              wc.lunchSpot = spot;
              wc.delayTimer = (lunchIdx % 4) * 0.45;
              wc.phase = 'lunch_out';
              wc.waypoints = useMart
                ? buildWorkerCommuteOutPath(wc.worldX, wc.worldZ, { x: spot.x, z: spot.z })
                : routeWorkerInsideToHome(wc.worldX, wc.worldZ, spot.x, spot.z);
            }
          } else if (wc.phase === 'lunch_out' || wc.phase === 'at_lunch') {
            wc.delayTimer = (wc.index % 4) * 0.35;
            wc.phase = 'lunch_back';
            wc.waypoints =
              wc.worldZ > 8.5
                ? buildWorkerCommuteInPath(
                    wc.worldX,
                    wc.worldZ,
                    wc.homeWorldX,
                    wc.homeWorldZ,
                    { x: wc.worldX, z: wc.worldZ }
                  )
                : routeWorkerInsideToHome(wc.worldX, wc.worldZ, wc.homeWorldX, wc.homeWorldZ);
          }
        });
      }

      // 3D Rain streaks outdoors only
      if (rainMix > 0) {
        rainLines.visible = true;
        for (let i = 0; i < RAIN_COUNT; i++) {
          let ry = rainOffsetsY[i] - rainSpeeds[i] * dt;
          if (ry < 0) ry += 18;
          rainOffsetsY[i] = ry;

          const rx = playerState.x + rainOffsetsX[i];
          const rz = playerState.z + rainOffsetsZ[i];
          const underOfficeRoof =
            showOfficeRoofRef.current && rx >= -19.5 && rx <= 33.4 && rz >= -7.7 && rz <= 7.7;
          const underHouseRoof =
            showHouseRoof && rx >= 16.6 && rx <= 24.6 && rz >= 25.3 && rz <= 35.5;
          const underMartRoof = rx >= 7.9 && rx <= 16.5 && rz >= 25.1 && rz <= 32.5;
          const base = i * 6;
          if (underOfficeRoof || underHouseRoof || underMartRoof) {
            rainPosArray[base] = rx;
            rainPosArray[base + 1] = -2;
            rainPosArray[base + 2] = rz;
            rainPosArray[base + 3] = rx;
            rainPosArray[base + 4] = -2;
            rainPosArray[base + 5] = rz;
          } else {
            rainPosArray[base] = rx;
            rainPosArray[base + 1] = ry;
            rainPosArray[base + 2] = rz;
            rainPosArray[base + 3] = rx - 0.14;
            rainPosArray[base + 4] = ry + 0.68;
            rainPosArray[base + 5] = rz - 0.08;
          }
        }
        rainPosAttr.needsUpdate = true;
      } else {
        rainLines.visible = false;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => {
          rafId = window.requestAnimationFrame(tick);
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      cleanupResizeObserver();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      envTarget.dispose();
      pmrem.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Sprite).isSprite) {
          const sprite = obj as THREE.Sprite;
          sprite.material.map?.dispose();
          sprite.material.dispose();
        }
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (!m) return;
            const std = m as THREE.MeshStandardMaterial;
            if (std.map && !std.map.userData?.sharedFabric) {
              std.map.dispose();
            }
            std.emissiveMap?.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [controllerRef]);

  return (
    <div className="relative h-full w-full select-none touch-none">
      <div ref={mountRef} className="h-full w-full touch-none" />
      {webglError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#090d14] p-6 text-slate-100">
          <div className="max-w-md rounded-lg border border-slate-700 bg-[#0b1017] p-5 text-center shadow-xl">
            <h2 className="text-sm font-semibold text-white">Tampilan 3D Tidak Dapat Dimuat</h2>
            <p className="mt-1.5 text-xs text-slate-400">{webglError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
