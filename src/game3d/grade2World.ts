import * as THREE from 'three';
import { createLabelCanvasTexture, createWoodenBridge } from './models';
import { LocalRegionId, ReligionId, SubjectId } from './inventoryData';
import { Grade1SeatSpot } from './characterAnimation';
import { Grade1DoorTrigger } from './grade1OpenWorldLayout';
import { Grade1EaselTarget, Grade1InteractiveNode } from './grade1WorldBuilders';
import { NpcDefinition } from './worldData';
import {
  BoxCollider,
  CircleCollider,
  getRawTerrainHeight,
  getRoadCenterZ,
  getRoadTangentYaw,
  GRADE2_BRIDGE,
} from './terrain';

export type CropType = 'wortel' | 'jagung' | 'kubis' | 'tomat';

export interface Grade2SimState {
  cropsInBag: Record<CropType, number>;
  feedBag: number;
  cakeBag: number;
  fertilizerBag: number;
  eggsAndMilk: number;
  cropsStoredInGudang: number;
  totalHarvested: number;
  animalsFedCount: number;
  portionsShared: number;
  housesVisited: string[];
  measuredItems: string[];
  shapesInspected: string[];
  plotStages: Record<string, 0 | 1 | 2>;
}

const G2_SIM_STORAGE_KEY = 'jelajah_ilmu_g2_sim_v1';

export const DEFAULT_GRADE2_SIM: Grade2SimState = {
  cropsInBag: { wortel: 1, jagung: 0, kubis: 0, tomat: 0 },
  feedBag: 4,
  cakeBag: 3,
  fertilizerBag: 1,
  eggsAndMilk: 0,
  cropsStoredInGudang: 12,
  totalHarvested: 0,
  animalsFedCount: 0,
  portionsShared: 0,
  housesVisited: [],
  measuredItems: [],
  shapesInspected: [],
  plotStages: {
    'plot-wortel': 2,
    'plot-jagung': 1,
    'plot-kubis': 0,
    'plot-tomat': 0,
  },
};

export function loadGrade2SimState(): Grade2SimState {
  try {
    const raw = localStorage.getItem(G2_SIM_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_GRADE2_SIM);
    const p = JSON.parse(raw) as Partial<Grade2SimState>;
    return {
      ...DEFAULT_GRADE2_SIM,
      ...p,
      cropsInBag: {
        ...DEFAULT_GRADE2_SIM.cropsInBag,
        ...(p.cropsInBag ?? {}),
      },
      housesVisited: Array.isArray(p.housesVisited) ? p.housesVisited : [],
      measuredItems: Array.isArray(p.measuredItems) ? p.measuredItems : [],
      shapesInspected: Array.isArray(p.shapesInspected) ? p.shapesInspected : [],
      plotStages: {
        ...DEFAULT_GRADE2_SIM.plotStages,
        ...(p.plotStages ?? {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_GRADE2_SIM);
  }
}

export function saveGrade2SimState(state: Grade2SimState): void {
  try {
    localStorage.setItem(G2_SIM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export interface Grade2LocationMeta {
  bab: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  chapterId: string;
  name: string;
  shortLabel: string;
  x: number;
  z: number;
  yaw: number;
}

export const GRADE2_LOCATIONS: Grade2LocationMeta[] = [
  { bab: 1, chapterId: 'g2-mat-1', name: 'Desa Bilangan sampai 100', shortLabel: 'Bab 1 · Desa Bilangan', x: -114, z: getRoadCenterZ(-114, 2), yaw: Math.PI * 0.5 },
  { bab: 2, chapterId: 'g2-mat-2', name: 'Kebun Nilai Tempat', shortLabel: 'Bab 2 · Kebun & Sawah', x: -82, z: getRoadCenterZ(-82, 2), yaw: Math.PI * 0.5 },
  { bab: 3, chapterId: 'g2-mat-3', name: 'Pasar Penjumlahan', shortLabel: 'Bab 3 · Pasar Desa', x: -50, z: getRoadCenterZ(-50, 2), yaw: Math.PI * 0.5 },
  { bab: 4, chapterId: 'g2-mat-4', name: 'Gudang Pengurangan', shortLabel: 'Bab 4 · Gudang Panen', x: -4, z: getRoadCenterZ(-4, 2), yaw: Math.PI * 0.5 },
  { bab: 5, chapterId: 'g2-mat-5', name: 'Peternakan Perkalian', shortLabel: 'Bab 5 · Peternakan', x: 42, z: getRoadCenterZ(42, 2), yaw: Math.PI * 0.5 },
  { bab: 6, chapterId: 'g2-mat-6', name: 'Dapur Pembagian', shortLabel: 'Bab 6 · Dapur Desa', x: 68, z: getRoadCenterZ(68, 2), yaw: Math.PI * 0.5 },
  { bab: 7, chapterId: 'g2-mat-7', name: 'Bengkel Pengukuran', shortLabel: 'Bab 7 · Bengkel Ukur', x: 92, z: getRoadCenterZ(92, 2), yaw: Math.PI * 0.5 },
  { bab: 8, chapterId: 'g2-mat-8', name: 'Taman Bangun Datar & Ruang', shortLabel: 'Bab 8 · Taman Geometri', x: 116, z: getRoadCenterZ(116, 2), yaw: Math.PI * 0.5 },
];

export type Grade2NodeKind =
  | 'house-number'
  | 'farm-plot'
  | 'place-value-table'
  | 'market-stall'
  | 'gudang-store'
  | 'hay-feed'
  | 'animal-pen'
  | 'kitchen-share'
  | 'workshop-measure'
  | 'shape-pedestal';

export interface Grade2InteractiveNode {
  id: string;
  kind: Grade2NodeKind;
  bab: number;
  x: number;
  z: number;
  radius: number;
  cropType?: CropType;
  animalKind?: 'sapi' | 'kambing' | 'ayam';
  houseNumber?: number;
  measureAnswer?: string;
  shapeInfo?: string;
  label: string;
  stageMeshes?: THREE.Group[]; // For farm plots (0: empty, 1: sprout, 2: ripe)
  statusMesh?: THREE.Mesh;
  plateGroups?: THREE.Group[]; // For kitchen share plates
  growTimer?: number;
}

export interface Grade2AnimatedAnimal {
  group: THREE.Group;
  homeX: number;
  homeZ: number;
  kind: 'sapi' | 'kambing' | 'ayam';
  phase: number;
  happyTimer: number;
}

export interface Grade2WorldContext {
  subjectId?: SubjectId;
  religion?: ReligionId;
  localRegion?: LocalRegionId;
  savedArtworks?: Array<{ id: string; title: string; dataUrl: string }>;
}

export interface Grade2WorldRuntime {
  root: THREE.Group;
  nodes: Grade2InteractiveNode[];
  animals: Grade2AnimatedAnimal[];
  doorTriggers: Grade1DoorTrigger[];
  exteriorSeats: Grade1SeatSpot[];
  customNodes: Grade1InteractiveNode[];
  easelTargets: Grade1EaselTarget[];
  extraNpcs: NpcDefinition[];
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
}

function makeSignMesh(
  title: string,
  sub: string,
  bgHex: string,
  w: number,
  h: number,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const tex = createLabelCanvasTexture(title, sub, bgHex, '#ffffff', maxAniso);
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  disposables.push(tex, geo, mat);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

function buildLocationBanner(
  title: string,
  sub: string,
  bgHex: string,
  x: number,
  z: number,
  rotY: number,
  woodTex: THREE.CanvasTexture,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  circleColliders: CircleCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const y = getRawTerrainHeight(x, z, 2);
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const postMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
  disposables.push(postMat);
  [-1.65, 1.65].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.0, 8), postMat);
    post.position.set(px, 1.5, 0);
    post.castShadow = true;
    g.add(post);
    const wx = x + Math.cos(rotY) * px;
    const wz = z - Math.sin(rotY) * px;
    circleColliders.push({ x: wx, z: wz, radius: 0.3 });
  });

  const banner = makeSignMesh(title, sub, bgHex, 3.5, 1.08, maxAniso, disposables);
  banner.position.set(0, 2.7, 0);
  g.add(banner);
  return g;
}

function buildVillageHouseWithNumber(
  num: number,
  wallHex: number,
  roofHex: number,
  x: number,
  z: number,
  rotY: number,
  woodTex: THREE.CanvasTexture,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();
  const y = getRawTerrainHeight(x, z, 2);
  g.position.set(x, y - 0.08, z);
  g.rotation.y = rotY;

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 });
  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
  });
  disposables.push(plinthMat, wallMat, roofMat, woodMat, winMat);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 4.6), plinthMat);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.4, 4.0), wallMat);
  body.position.y = 1.65;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.1, 4), roofMat);
  roof.position.y = 3.85;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.14), woodMat);
  door.position.set(0, 1.35, 2.02);

  [-1.4, 1.4].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.14), winMat);
    win.position.set(wx, 1.75, 2.02);
    g.add(win);
  });

  const numSign = makeSignMesh(
    `Rumah No. ${num}`,
    'Desa Bilangan',
    '#059669',
    2.2,
    0.72,
    maxAniso,
    disposables
  );
  numSign.position.set(0, 2.55, 2.1);

  g.add(plinth, body, roof, door, numSign);
  return g;
}

function buildSekolahDesa(
  x: number,
  z: number,
  woodTex: THREE.CanvasTexture,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();
  const y = getRawTerrainHeight(x, z, 2);
  g.position.set(x, y - 0.08, z);
  g.rotation.y = Math.PI; // Faces north toward South Village avenue

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
  disposables.push(wallMat, roofMat, trimMat, woodMat);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 5.2), trimMat);
  deck.position.y = 0.25;
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 4.4), wallMat);
  body.position.y = 1.9;
  body.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), roofMat);
  roof.position.y = 4.4;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 0.16), woodMat);
  door.position.set(0, 1.5, 2.22);

  // Flagpole outside school
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 4.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 })
  );
  pole.position.set(3.2, 2.1, 2.8);
  const flagRed = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.3, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xdc2626 })
  );
  flagRed.position.set(3.68, 3.95, 2.8);
  const flagWhite = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.3, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  flagWhite.position.set(3.68, 3.65, 2.8);

  const sign = makeSignMesh(
    'SEKOLAH DESA CERIA',
    'SDN Nusantara 02 · No. 95',
    '#0284c7',
    3.8,
    1.05,
    maxAniso,
    disposables
  );
  sign.position.set(0, 2.85, 2.3);

  g.add(deck, body, roof, door, pole, flagRed, flagWhite, sign);
  return g;
}

function buildFarmPlot3D(
  crop: CropType,
  x: number,
  z: number,
  woodTex: THREE.CanvasTexture,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>
): { group: THREE.Group; stageMeshes: THREE.Group[] } {
  const group = new THREE.Group();
  const y = getRawTerrainHeight(x, z, 2);
  group.position.set(x, y, z);

  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.95 });
  const frameMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  disposables.push(soilMat, frameMat, leafMat);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 3.0), soilMat);
  soil.position.y = 0.11;
  soil.receiveShadow = true;
  group.add(soil);

  // Wooden raised bed border
  [
    [0, 1.52, 3.16, 0.14],
    [0, -1.52, 3.16, 0.14],
  ].forEach(([bx, bz, w, d]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), frameMat);
    rail.position.set(bx, 0.15, bz);
    group.add(rail);
  });
  [-1.52, 1.52].forEach((bx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 3.0), frameMat);
    rail.position.set(bx, 0.15, 0);
    group.add(rail);
  });

  // Label sign on corner
  const cropTitle =
    crop === 'wortel'
      ? 'Kebun Wortel'
      : crop === 'jagung'
      ? 'Kebun Jagung'
      : crop === 'kubis'
      ? 'Kebun Kubis'
      : 'Kebun Tomat';
  const sign = makeSignMesh(cropTitle, 'Tanam · Siram · Panen', '#15803d', 1.65, 0.56, maxAniso, disposables);
  sign.position.set(0, 1.05, -1.55);
  group.add(sign);

  // Stage 0: Fresh plowed mounds (empty)
  const stage0 = new THREE.Group();
  for (let r = -1; r <= 1; r += 2) {
    for (let c = -1; c <= 1; c += 2) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), soilMat);
      mound.scale.set(1.2, 0.45, 1.2);
      mound.position.set(r * 0.68, 0.22, c * 0.68);
      stage0.add(mound);
    }
  }

  // Stage 1: Tender green sprouts
  const stage1 = new THREE.Group();
  for (let r = -1; r <= 1; r += 2) {
    for (let c = -1; c <= 1; c += 2) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.36, 6), leafMat);
      stem.position.set(r * 0.68, 0.38, c * 0.68);
      const leafA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.12), leafMat);
      leafA.position.set(r * 0.68 + 0.1, 0.54, c * 0.68);
      leafA.rotation.z = 0.3;
      stage1.add(stem, leafA);
    }
  }

  // Stage 2: Full ripe vegetables ready to harvest!
  const stage2 = new THREE.Group();
  const cropHex =
    crop === 'wortel'
      ? 0xf97316
      : crop === 'jagung'
      ? 0xfacc15
      : crop === 'kubis'
      ? 0x4ade80
      : 0xef4444;
  const vegMat = new THREE.MeshStandardMaterial({ color: cropHex, roughness: 0.42 });
  disposables.push(vegMat);

  for (let r = -1; r <= 1; r += 2) {
    for (let c = -1; c <= 1; c += 2) {
      const px = r * 0.68;
      const pz = c * 0.68;
      if (crop === 'wortel') {
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 8), vegMat);
        body.rotation.x = Math.PI;
        body.position.set(px, 0.38, pz);
        const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 6), leafMat);
        top.position.set(px, 0.68, pz);
        stage2.add(body, top);
      } else if (crop === 'jagung') {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), leafMat);
        stalk.position.set(px, 0.72, pz);
        const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.3, 4, 8), vegMat);
        cob.position.set(px + 0.12, 0.82, pz);
        cob.rotation.z = -0.3;
        stage2.add(stalk, cob);
      } else if (crop === 'kubis') {
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), vegMat);
        head.position.set(px, 0.38, pz);
        const outer = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 6, 10), leafMat);
        outer.rotation.x = Math.PI / 2;
        outer.position.set(px, 0.32, pz);
        stage2.add(head, outer);
      } else {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat);
        bush.position.set(px, 0.56, pz);
        const tom1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), vegMat);
        tom1.position.set(px + 0.16, 0.64, pz + 0.14);
        const tom2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), vegMat);
        tom2.position.set(px - 0.14, 0.5, pz + 0.18);
        stage2.add(bush, tom1, tom2);
      }
    }
  }

  group.add(stage0, stage1, stage2);
  return { group, stageMeshes: [stage0, stage1, stage2] };
}

function buildSawahTerraces(
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();
  const y = getRawTerrainHeight(x, z, 2);
  g.position.set(x, y, z);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    transparent: true,
    opacity: 0.72,
  });
  const bundMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.9 });
  const riceMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.78 });
  disposables.push(waterMat, bundMat, riceMat);

  // Two terraced flooded rice paddies
  [-1.9, 1.9].forEach((tz, tIdx) => {
    const bund = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 3.2), bundMat);
    bund.position.set(0, 0.08 + tIdx * 0.12, tz);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.7), waterMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.2 + tIdx * 0.12, tz);
    g.add(bund, pool);

    for (let px = -3.6; px <= 3.6; px += 0.9) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), riceMat);
      tuft.position.set(px, 0.38 + tIdx * 0.12, tz + (px % 1.8 === 0 ? 0.5 : -0.5));
      g.add(tuft);
    }
  });

  // Cute farmer scarecrow in the rice paddy
  const scPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 6), bundMat);
  scPost.position.set(0, 0.95, 0);
  const scCross = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), bundMat);
  scCross.position.set(0, 1.45, 0);
  const scHat = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.8 })
  );
  scHat.position.set(0, 1.92, 0);
  g.add(scPost, scCross, scHat);

  return g;
}

function buildFarmAnimal(
  kind: 'sapi' | 'kambing' | 'ayam',
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'sapi') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.6 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    disposables.push(bodyMat, spotMat, noseMat, hornMat);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 1.45), bodyMat);
    torso.position.y = 0.85;
    torso.castShadow = true;
    const spot = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.42, 0.58), spotMat);
    spot.position.set(0, 0.92, -0.15);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.52), bodyMat);
    head.position.set(0, 1.05, 0.92);
    head.castShadow = true;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.16), noseMat);
    snout.position.set(0, 0.94, 1.2);
    [-0.18, 0.18].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), hornMat);
      horn.position.set(hx, 1.35, 0.88);
      g.add(horn);
    });
    [
      [-0.28, -0.52],
      [0.28, -0.52],
      [-0.28, 0.52],
      [0.28, 0.52],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.52, 8), spotMat);
      leg.position.set(lx, 0.26, lz);
      leg.castShadow = true;
      g.add(leg);
    });
    g.add(torso, spot, head, snout);
  } else if (kind === 'kambing') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
    disposables.push(coatMat, hoofMat);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 1.05), coatMat);
    torso.position.y = 0.62;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.42), coatMat);
    head.position.set(0, 0.85, 0.64);
    head.castShadow = true;
    [-0.12, 0.12].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), hoofMat);
      horn.position.set(hx, 1.08, 0.6);
      horn.rotation.x = -0.35;
      g.add(horn);
    });
    [
      [-0.18, -0.36],
      [0.18, -0.36],
      [-0.18, 0.36],
      [0.18, 0.36],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.38, 6), hoofMat);
      leg.position.set(lx, 0.19, lz);
      g.add(leg);
    });
    g.add(torso, head);
  } else {
    // Ayam Kampung
    const featherMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72 });
    const combMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    disposables.push(featherMat, combMat, beakMat);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), featherMat);
    body.scale.set(0.95, 0.9, 1.25);
    body.position.y = 0.32;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), featherMat);
    head.position.set(0, 0.54, 0.22);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.14), combMat);
    comb.position.set(0, 0.68, 0.22);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 5), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.52, 0.38);
    g.add(body, head, comb, beak);
  }

  return g;
}

function buildWoodFenceBox(
  cx: number,
  cz: number,
  w: number,
  d: number,
  woodTex: THREE.CanvasTexture,
  disposables: Array<{ dispose: () => void }>,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  const y = getRawTerrainHeight(cx, cz, 2);
  g.position.set(cx, y, cz);
  g.rotation.y = rotY;
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
  disposables.push(woodMat);

  const hw = w / 2;
  const hd = d / 2;
  const corners = [
    [-hw, -hd],
    [hw, -hd],
    [-hw, hd],
    [hw, hd],
  ];
  corners.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.95, 6), woodMat);
    post.position.set(px, 0.475, pz);
    post.castShadow = true;
    g.add(post);
  });
  [0.35, 0.72].forEach((ry) => {
    const north = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), woodMat);
    north.position.set(0, ry, -hd);
    const west = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d), woodMat);
    west.position.set(-hw, ry, 0);
    const east = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d), woodMat);
    east.position.set(hw, ry, 0);
    g.add(north, west, east);
  });

  return g;
}

export function buildGrade2World(
  parentGroup: THREE.Group,
  woodTex: THREE.CanvasTexture,
  roofTex: THREE.CanvasTexture,
  maxAniso: number,
  context?: Grade2WorldContext
): Grade2WorldRuntime {
  const root = new THREE.Group();
  const nodes: Grade2InteractiveNode[] = [];
  const animals: Grade2AnimatedAnimal[] = [];
  const doorTriggers: Grade1DoorTrigger[] = [];
  const exteriorSeats: Grade1SeatSpot[] = [];
  const customNodes: Grade1InteractiveNode[] = [];
  const easelTargets: Grade1EaselTarget[] = [];
  const extraNpcs: NpcDefinition[] = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const religion: ReligionId = context?.religion ?? 'islam';
  const localRegion: LocalRegionId = context?.localRegion ?? 'jawa';
  const savedArtworks = context?.savedArtworks ?? [];

  const rz2 = (x: number, off = 0) => getRoadCenterZ(x, 2) + off;

  // 0. Dedicated East-West Wooden Bridge across Desa Ceria's Central River at (21, roadZ)
  const bridge = createWoodenBridge(woodTex);
  bridge.position.set(GRADE2_BRIDGE.centerX, 0, GRADE2_BRIDGE.centerZ);
  root.add(bridge);

  // ==================== LOKASI 1: DESA BILANGAN SAMPAI 100 ====================
  const b1Banner = buildLocationBanner(
    '1. DESA BILANGAN',
    'Rumah Penduduk 1–100',
    '#059669',
    -114.0,
    rz2(-114.0, -5.5),
    getRoadTangentYaw(-114.0, 2),
    woodTex,
    maxAniso,
    disposables,
    circleColliders
  );
  root.add(b1Banner);

  const houses: Array<{ id: string; num: number; x: number; z: number; rotY: number; wall: number; roof: number; plaqueZ: number }> = [
    { id: 'house-15', num: 15, x: -119.0, z: rz2(-119.0, -10.5), rotY: 0, wall: 0xfef3c7, roof: 0xd97706, plaqueZ: rz2(-119.0, -7.9) },
    { id: 'house-42', num: 42, x: -109.0, z: rz2(-109.0, -10.5), rotY: 0, wall: 0xe0f2fe, roof: 0x0284c7, plaqueZ: rz2(-109.0, -7.9) },
    { id: 'house-68', num: 68, x: -119.0, z: rz2(-119.0, 10.5), rotY: Math.PI, wall: 0xdcfce7, roof: 0x15803d, plaqueZ: rz2(-119.0, 7.9) },
  ];
  houses.forEach((h) => {
    const house = buildVillageHouseWithNumber(
      h.num,
      h.wall,
      h.roof,
      h.x,
      h.z,
      h.rotY,
      woodTex,
      maxAniso,
      disposables
    );
    root.add(house);
    boxColliders.push({
      minX: h.x - 2.9,
      maxX: h.x + 2.9,
      minZ: h.z - 2.4,
      maxZ: h.z + 2.4,
    });
    nodes.push({
      id: h.id,
      kind: 'house-number',
      bab: 1,
      x: h.id === 'house-15' ? h.x - 1.7 : h.x,
      z: h.plaqueZ,
      radius: h.id === 'house-15' ? 1.85 : 2.6,
      houseNumber: h.num,
      label: `Cek Rumah No. ${h.num}`,
    });
  });

  // Hinged swinging front door on Rumah No. 15 -> enters 3D Interior 'rumah-ceria'
  {
    const h15Z = rz2(-119.0, -8.3);
    const dy = getRawTerrainHeight(-119.0, h15Z, 2);
    const pivot = new THREE.Group();
    pivot.position.set(-119.0 - 0.55, dy + 0.08, rz2(-119.0, -8.28));
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.82, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
    );
    leaf.position.set(0.56, 1.25, 0);
    pivot.add(leaf);
    root.add(pivot);
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.9, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(-119.0, dy + 0.08, rz2(-119.0, -7.6));
    root.add(glowRing);
    doorTriggers.push({
      id: 'rumah-ceria',
      label: 'Masuk Rumah No. 15',
      subtitle: 'Interior 3D Keluarga & Ruang Belajar',
      accentHex: '#EA580C',
      entryX: -119.0,
      entryZ: rz2(-119.0, -7.6),
      radius: 2.1,
      returnX: -119.0,
      returnZ: rz2(-119.0, -6.5),
      returnYaw: 0,
      glowRing,
      doorLeafGroup: pivot,
    });
  }

  // Sekolah Desa Ceria (No. 95)
  const schoolX = -108.0;
  const schoolZ = rz2(schoolX, 11.2);
  const school = buildSekolahDesa(schoolX, schoolZ, woodTex, maxAniso, disposables);
  root.add(school);
  boxColliders.push({
    minX: schoolX - 3.6,
    maxX: schoolX + 3.6,
    minZ: schoolZ - 2.6,
    maxZ: schoolZ + 2.6,
  });
  nodes.push({
    id: 'house-95',
    kind: 'house-number',
    bab: 1,
    x: schoolX - 2.4,
    z: rz2(schoolX, 8.1),
    radius: 2.0,
    houseNumber: 95,
    label: 'Cek Sekolah No. 95',
  });

  // Hinged swinging front door on Sekolah Desa Ceria -> enters 3D Classroom 'sekolah-nusantara'
  {
    const dy = getRawTerrainHeight(schoolX, rz2(schoolX, 8.5), 2);
    const pivot = new THREE.Group();
    pivot.position.set(schoolX + 0.7, dy + 0.08, rz2(schoolX, 8.88));
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.0, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    leaf.position.set(-0.7, 1.4, 0);
    pivot.add(leaf);
    root.add(pivot);
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.98, 24),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(schoolX, dy + 0.08, rz2(schoolX, 8.05));
    root.add(glowRing);
    doorTriggers.push({
      id: 'sekolah-nusantara',
      label: 'Masuk Ruang Kelas 2 (Sekolah No. 95)',
      subtitle: 'Papan Tulis, Bangku Siswa & Berhitung',
      accentHex: '#0284C7',
      entryX: schoolX,
      entryZ: rz2(schoolX, 8.05),
      radius: 2.2,
      returnX: schoolX,
      returnZ: rz2(schoolX, 6.6),
      returnYaw: 0,
      glowRing,
      doorLeafGroup: pivot,
    });
  }

  // ==================== LOKASI 2: KEBUN NILAI TEMPAT, SAWAH & PENGOLAHAN PANEN ====================
  const b2Banner = buildLocationBanner(
    '2. KEBUN NILAI TEMPAT',
    'Tanam & Panen Puluhan',
    '#15803d',
    -82.0,
    rz2(-82.0, -4.5),
    getRoadTangentYaw(-82.0, 2),
    woodTex,
    maxAniso,
    disposables,
    circleColliders
  );
  root.add(b2Banner);

  // Sawah Padi Berundak
  const sawah = buildSawahTerraces(-82.0, rz2(-82.0, -16.5), disposables);
  root.add(sawah);

  // Area Pengolahan Hasil Panen (penggilingan padi & tampah pengering)
  {
    const px = -71.5;
    const pz = rz2(px, -11.5);
    const py = getRawTerrainHeight(px, pz, 2);
    const millGroup = new THREE.Group();
    millGroup.position.set(px, py, pz);
    const shedBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.25, 3.0),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 })
    );
    shedBase.position.y = 0.125;
    const millRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 1.5, 4),
      new THREE.MeshStandardMaterial({ map: roofTex, color: 0xd97706, roughness: 0.65 })
    );
    millRoof.position.y = 3.1;
    millRoof.rotation.y = Math.PI / 4;
    [-1.4, 1.4].forEach((cx) => {
      [-1.1, 1.1].forEach((cz) => {
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.1, 2.3, 6),
          new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 })
        );
        p.position.set(cx, 1.25, cz);
        millGroup.add(p);
      });
    });
    const huller = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.62, 1.05, 10),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.55 })
    );
    huller.position.set(-0.6, 0.78, 0);
    const dryingMat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 })
    );
    dryingMat.position.set(0.85, 0.32, 0.2);
    const millOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.35 })
    );
    millOrb.position.set(0, 1.75, 0);
    const millSign = makeSignMesh('PENGOLAHAN PANEN', 'Jemur & Giling Padi', '#15803d', 2.4, 0.72, maxAniso, disposables);
    millSign.position.set(0, 2.55, 1.35);
    millGroup.add(shedBase, millRoof, huller, dryingMat, millOrb, millSign);
    root.add(millGroup);
    boxColliders.push({ minX: px - 1.9, maxX: px + 1.9, minZ: pz - 1.6, maxZ: pz + 1.6 });
    customNodes.push({
      id: 'g2-harvest-mill',
      category: 'learn-spot',
      label: 'Area Pengolahan Hasil Panen',
      sublabel: 'Pelajari Cara Menjemur & Menggiling Gabah',
      x: px,
      z: pz + 2.0,
      radius: 2.6,
      detailText: 'Setelah panen di sawah & kebun, warga Desa Ceria menjemur gabah hingga kering dan menggilingnya menjadi beras bersih siap jual di Pasar Desa!',
      mesh: millGroup,
      statusMesh: millOrb,
    });
  }

  // Pos Dokter Desa & Kesehatan Warga (terletak antara Kebun & Pasar Desa)
  {
    const dx = -65.0;
    const dz = rz2(dx, 10.6);
    const dy = getRawTerrainHeight(dx, dz, 2);
    const clinic = new THREE.Group();
    clinic.position.set(dx, dy - 0.06, dz);
    clinic.rotation.y = Math.PI;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.4, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 })
    );
    base.position.y = 0.2;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.5, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68 })
    );
    wall.position.y = 1.65;
    wall.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 1.8, 4),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.58 })
    );
    roof.position.y = 3.8;
    roof.rotation.y = Math.PI / 4;
    const crossMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.14), crossMat);
    crossH.position.set(0, 2.5, 1.78);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.14), crossMat);
    crossV.position.set(0, 2.5, 1.78);
    const clinicSign = makeSignMesh('POS DOKTER DESA', 'Cek Kesehatan & Gizi', '#dc2626', 2.8, 0.85, maxAniso, disposables);
    clinicSign.position.set(0, 1.55, 1.82);
    const clinicOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4 })
    );
    clinicOrb.position.set(0, 2.25, 2.55);
    clinic.add(base, wall, roof, crossH, crossV, clinicSign, clinicOrb);
    root.add(clinic);
    boxColliders.push({ minX: dx - 2.6, maxX: dx + 2.6, minZ: dz - 2.0, maxZ: dz + 2.0 });
    customNodes.push({
      id: 'g2-pos-dokter',
      category: 'learn-spot',
      label: 'Pos Dokter Desa Ceria',
      sublabel: 'Periksa Kesehatan & Gizi Seimbang',
      x: dx,
      z: dz - 2.6,
      radius: 2.6,
      detailText: 'Dokter Rina mengingatkan warga agar mencuci tangan pakai sabun, minum air matang, dan makan sayur segar dari kebun desa!',
      mesh: clinic,
      statusMesh: clinicOrb,
    });
  }

  const plots: Array<{ id: string; crop: CropType; x: number; z: number; label: string }> = [
    { id: 'plot-wortel', crop: 'wortel', x: -86.5, z: rz2(-86.5, -8.5), label: 'Kebun Wortel' },
    { id: 'plot-jagung', crop: 'jagung', x: -77.5, z: rz2(-77.5, -8.5), label: 'Kebun Jagung' },
    { id: 'plot-kubis', crop: 'kubis', x: -86.5, z: rz2(-86.5, 8.5), label: 'Kebun Kubis' },
    { id: 'plot-tomat', crop: 'tomat', x: -77.5, z: rz2(-77.5, 8.5), label: 'Kebun Tomat' },
  ];
  plots.forEach((p) => {
    const built = buildFarmPlot3D(p.crop, p.x, p.z, woodTex, maxAniso, disposables);
    root.add(built.group);
    nodes.push({
      id: p.id,
      kind: 'farm-plot',
      bab: 2,
      x: p.x,
      z: p.z,
      radius: 2.7,
      cropType: p.crop,
      label: p.label,
      stageMeshes: built.stageMeshes,
      growTimer: 0,
    });
  });

  // Meja Hitung Nilai Tempat at (-74.0, rz2(-74.0, 6.2))
  const pvX = -74.0;
  const pvZ = rz2(pvX, 6.2);
  const pvY = getRawTerrainHeight(pvX, pvZ, 2);
  const pvTable = new THREE.Group();
  pvTable.position.set(pvX, pvY, pvZ);
  const tableMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.95, 1.4),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
  );
  tableMesh.position.y = 0.475;
  tableMesh.castShadow = true;
  const pvSign = makeSignMesh(
    'MEJA NILAI TEMPAT',
    'Hitung Ikatan 10 & Satuan',
    '#16a34a',
    2.4,
    0.78,
    maxAniso,
    disposables
  );
  pvSign.position.set(0, 1.7, 0);
  pvTable.add(tableMesh, pvSign);
  root.add(pvTable);
  circleColliders.push({ x: pvX, z: pvZ, radius: 1.0 });
  nodes.push({
    id: 'pv-table',
    kind: 'place-value-table',
    bab: 2,
    x: pvX,
    z: pvZ,
    radius: 2.8,
    label: 'Hitung Hasil Panen',
  });

  // ==================== LOKASI 3: PASAR PENJUMLAHAN ====================
  const mktX = -53.0;
  const mktZ = rz2(mktX, -9.2);
  const mktY = getRawTerrainHeight(mktX, mktZ, 2);
  const market = new THREE.Group();
  market.position.set(mktX, mktY, mktZ);

  const counterMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
  const awningMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
  disposables.push(counterMat, awningMat, stripeMat);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 2.2), counterMat);
  counter.position.y = 0.525;
  counter.castShadow = true;
  market.add(counter);

  [-2.3, 2.3].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.8, 8), counterMat);
    post.position.set(px, 1.4, 0.9);
    market.add(post);
  });

  const roofA = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 2.8), awningMat);
  roofA.position.set(0, 2.75, 0.25);
  roofA.rotation.x = 0.22;
  roofA.castShadow = true;
  const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 2.84), stripeMat);
  roofStripe.position.set(0, 2.76, 0.25);
  roofStripe.rotation.x = 0.22;
  const mktSign = makeSignMesh(
    '3. PASAR PENJUMLAHAN',
    'Jual Panen & Beli Pakan',
    '#ea580c',
    3.6,
    1.0,
    maxAniso,
    disposables
  );
  mktSign.position.set(0, 3.65, 0.4);
  market.add(roofA, roofStripe, mktSign);

  // Market display fruit crates
  [0xef4444, 0x22c55e, 0xfacc15].forEach((cHex, idx) => {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.45, 0.8),
      new THREE.MeshStandardMaterial({ color: cHex, roughness: 0.5 })
    );
    crate.position.set(-1.5 + idx * 1.5, 1.25, 0.2);
    market.add(crate);
  });

  root.add(market);
  boxColliders.push({
    minX: mktX - 2.7,
    maxX: mktX + 2.7,
    minZ: mktZ - 1.2,
    maxZ: mktZ + 1.2,
  });
  nodes.push({
    id: 'market-main',
    kind: 'market-stall',
    bab: 3,
    x: mktX,
    z: mktZ + 1.9,
    radius: 3.1,
    label: 'Buka Pasar Tradisional',
  });

  // ==================== LOKASI 4: GUDANG PENGURANGAN ====================
  const gdX = -8.0;
  const gdZ = rz2(gdX, -11.5);
  const gdY = getRawTerrainHeight(gdX, gdZ, 2);
  const gudang = new THREE.Group();
  gudang.position.set(gdX, gdY - 0.08, gdZ);

  const barnBody = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.8, 4.6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 })
  );
  barnBody.position.y = 1.45;
  barnBody.castShadow = true;
  const barnRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.5, 2.4, 4),
    new THREE.MeshStandardMaterial({ map: roofTex, color: 0xb45309, roughness: 0.65 })
  );
  barnRoof.position.y = 4.05;
  barnRoof.rotation.y = Math.PI / 4;
  barnRoof.castShadow = true;
  const silo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.0, 3.8, 12),
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65 })
  );
  silo.position.set(3.1, 1.9, -0.5);
  silo.castShadow = true;
  const gdDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.1, 0.14),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 })
  );
  gdDoor.position.set(0, 1.1, 2.32);
  const gdSign = makeSignMesh(
    '4. GUDANG PENGURANGAN',
    'Simpan & Kurangi Stok',
    '#b45309',
    3.8,
    1.05,
    maxAniso,
    disposables
  );
  gdSign.position.set(0, 2.75, 2.42);
  gudang.add(barnBody, barnRoof, silo, gdDoor, gdSign);
  root.add(gudang);

  boxColliders.push({
    minX: gdX - 3.0,
    maxX: gdX + 3.8,
    minZ: gdZ - 2.4,
    maxZ: gdZ + 2.4,
  });
  nodes.push({
    id: 'gudang-main',
    kind: 'gudang-store',
    bab: 4,
    x: gdX,
    z: gdZ + 3.2,
    radius: 3.1,
    label: 'Simpan & Cek Stok Gudang',
  });

  // ==================== LOKASI 5: PETERNAKAN PERKALIAN (SAPI, AYAM, KAMBING) ====================
  const b5Banner = buildLocationBanner(
    '5. PETERNAKAN PERKALIAN',
    'Beri Makan Sapi, Kambing & Ayam',
    '#7c3aed',
    42.0,
    rz2(42.0, -4.5),
    getRoadTangentYaw(42.0, 2),
    woodTex,
    maxAniso,
    disposables,
    circleColliders
  );
  root.add(b5Banner);

  // Free Hay Feed Pile (so player never gets stuck without animal feed!)
  const hayX = 36.0;
  const hayZ = rz2(hayX, -7.8);
  const hayY = getRawTerrainHeight(hayX, hayZ, 2);
  const hayGroup = new THREE.Group();
  hayGroup.position.set(hayX, hayY, hayZ);
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.9 });
  disposables.push(hayMat);
  for (let h = 0; h < 3; h++) {
    const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.88, 10), hayMat);
    bale.rotation.z = Math.PI / 2;
    bale.position.set((h - 1) * 0.45, h === 1 ? 0.8 : 0.42, 0);
    bale.castShadow = true;
    hayGroup.add(bale);
  }
  const haySign = makeSignMesh('Tumpukan Pakan', 'Ambil Rumput Gratis', '#ca8a04', 2.0, 0.68, maxAniso, disposables);
  haySign.position.set(0, 1.7, 0);
  hayGroup.add(haySign);
  root.add(hayGroup);
  circleColliders.push({ x: hayX, z: hayZ, radius: 1.0 });
  nodes.push({
    id: 'hay-feed',
    kind: 'hay-feed',
    bab: 5,
    x: hayX,
    z: hayZ + 1.4,
    radius: 2.5,
    label: 'Ambil Pakan Ternak',
  });

  // Three Animal Pens: Sapi, Kambing, Ayam
  const penSpecs: Array<{
    id: string;
    animalKind: 'sapi' | 'kambing' | 'ayam';
    cx: number;
    cz: number;
    w: number;
    d: number;
    feedZ: number;
    nodeZ: number;
    rotY: number;
    label: string;
  }> = [
    { id: 'pen-sapi', animalKind: 'sapi', cx: 42.0, cz: rz2(42.0, -11.5), w: 5.0, d: 4.5, feedZ: rz2(42.0, -8.6), nodeZ: rz2(42.0, -7.7), rotY: 0, label: 'Beri Makan Sapi' },
    { id: 'pen-kambing', animalKind: 'kambing', cx: 50.0, cz: rz2(50.0, -11.5), w: 4.2, d: 4.0, feedZ: rz2(50.0, -8.8), nodeZ: rz2(50.0, -7.9), rotY: 0, label: 'Beri Makan Kambing' },
    { id: 'pen-ayam', animalKind: 'ayam', cx: 42.0, cz: rz2(42.0, 11.5), w: 4.5, d: 3.8, feedZ: rz2(42.0, 8.8), nodeZ: rz2(42.0, 7.9), rotY: Math.PI, label: 'Beri Makan Ayam' },
  ];

  penSpecs.forEach((pen) => {
    const fence = buildWoodFenceBox(pen.cx, pen.cz, pen.w, pen.d, woodTex, disposables, pen.rotY);
    root.add(fence);
    boxColliders.push({
      minX: pen.cx - pen.w / 2 - 0.18,
      maxX: pen.cx + pen.w / 2 + 0.18,
      minZ: pen.cz - pen.d / 2 - 0.18,
      maxZ: pen.cz + pen.d / 2 + 0.18,
    });
    const troughY = getRawTerrainHeight(pen.cx, pen.feedZ, 2);
    const trough = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.35, 0.55),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })
    );
    trough.position.set(pen.cx, troughY + 0.18, pen.feedZ);
    trough.castShadow = true;
    root.add(trough);

    const count = pen.animalKind === 'ayam' ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const animalMesh = buildFarmAnimal(pen.animalKind, disposables);
      const ax = pen.cx + (i - (count - 1) / 2) * 1.3;
      const az = pen.cz + (i % 2 === 0 ? -0.4 : 0.4);
      animalMesh.position.set(ax, getRawTerrainHeight(ax, az, 2), az);
      animalMesh.rotation.y = i * 1.4;
      root.add(animalMesh);
      animals.push({
        group: animalMesh,
        homeX: ax,
        homeZ: az,
        kind: pen.animalKind,
        phase: i * 1.9,
        happyTimer: 0,
      });
    }

    nodes.push({
      id: pen.id,
      kind: 'animal-pen',
      bab: 5,
      x: pen.cx,
      z: pen.nodeZ,
      radius: 2.7,
      animalKind: pen.animalKind,
      label: pen.label,
    });
  });

  // ==================== LOKASI 6: DAPUR PEMBAGIAN ====================
  const dpX = 68.0;
  const dpZ = rz2(dpX, -11.5);
  const dpY = getRawTerrainHeight(dpX, dpZ, 2);
  const dapur = new THREE.Group();
  dapur.position.set(dpX, dpY, dpZ);

  const dpBase = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.3, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.78 })
  );
  dpBase.position.y = 0.15;
  const dpStove = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.1, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 })
  );
  dpStove.position.set(-1.4, 0.7, -0.9);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.38, 0.45, 12),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 })
  );
  pot.position.set(-1.4, 1.45, -0.9);
  const dpRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.4, 1.8, 4),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 })
  );
  dpRoof.position.y = 3.6;
  dpRoof.rotation.y = Math.PI / 4;
  dpRoof.castShadow = true;
  const dpSign = makeSignMesh(
    '6. DAPUR PEMBAGIAN',
    'Bagikan Sama Rata ke 3 Meja',
    '#db2777',
    3.6,
    1.0,
    maxAniso,
    disposables
  );
  dpSign.position.set(0, 2.55, 1.8);
  dapur.add(dpBase, dpStove, pot, dpRoof, dpSign);

  // 3 Citizen Dining Tables in front of Dapur
  const plateGroups: THREE.Group[] = [];
  [-1.9, 0, 1.9].forEach((tx) => {
    const tbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.75, 12),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 })
    );
    tbl.position.set(tx, 0.52, 2.5);
    tbl.castShadow = true;
    dapur.add(tbl);

    const plates = new THREE.Group();
    plates.position.set(tx, 0.94, 2.5);
    plates.visible = false;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.1, 8),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 })
      );
      cake.position.set(Math.cos(a) * 0.25, 0.05, Math.sin(a) * 0.25);
      plates.add(cake);
    }
    dapur.add(plates);
    plateGroups.push(plates);
  });

  root.add(dapur);
  circleColliders.push({ x: dpX, z: dpZ - 0.8, radius: 1.8 });
  [-1.9, 0, 1.9].forEach((tx) => {
    circleColliders.push({ x: dpX + tx, z: dpZ + 2.5, radius: 0.7 });
  });
  nodes.push({
    id: 'kitchen-main',
    kind: 'kitchen-share',
    bab: 6,
    x: dpX,
    z: dpZ + 3.6,
    radius: 3.1,
    label: 'Bagikan Makanan Adil',
    plateGroups,
  });

  // ==================== LOKASI 7: BENGKEL PENGUKURAN ====================
  const bkX = 92.0;
  const bkZ = rz2(bkX, -13.0);
  const bkY = getRawTerrainHeight(bkX, bkZ, 2);
  const bengkel = new THREE.Group();
  bengkel.position.set(bkX, bkY, bkZ);

  const bkWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 2.6, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xffedd5, roughness: 0.75 })
  );
  bkWall.position.y = 1.3;
  bkWall.castShadow = true;
  const bkRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.3, 1.9, 4),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 })
  );
  bkRoof.position.y = 3.55;
  bkRoof.rotation.y = Math.PI / 4;
  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.55, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  ruler.position.set(0, 4.65, 0);
  const bkSign = makeSignMesh(
    '7. BENGKEL PENGUKURAN',
    'Ukur Meter & Timbang Kg',
    '#0284c7',
    3.8,
    1.05,
    maxAniso,
    disposables
  );
  bkSign.position.set(0, 2.35, 2.18);
  bengkel.add(bkWall, bkRoof, ruler, bkSign);
  root.add(bengkel);
  boxColliders.push({
    minX: bkX - 2.9,
    maxX: bkX + 2.9,
    minZ: bkZ - 2.3,
    maxZ: bkZ + 2.3,
  });

  const measureSpecs: Array<{ id: string; x: number; z: number; label: string; ans: string; hex: number }> = [
    {
      id: 'measure-wood',
      x: 89.5,
      z: rz2(89.5, -9.2),
      label: 'Ukur Papan 2 Meter',
      ans: 'Panjang Papan = 2 m = 200 cm!',
      hex: 0xd97706,
    },
    {
      id: 'measure-rice',
      x: 92.0,
      z: rz2(92.0, -9.2),
      label: 'Timbang Beras 5 kg',
      ans: 'Berat Karung Beras = 5 kg = 5.000 gram!',
      hex: 0x059669,
    },
    {
      id: 'measure-bamboo',
      x: 94.5,
      z: rz2(94.5, -9.2),
      label: 'Ukur Bambu 150 cm',
      ans: 'Panjang Bambu = 150 cm = 1 m 50 cm!',
      hex: 0x0284c7,
    },
  ];
  measureSpecs.forEach((ms) => {
    const my = getRawTerrainHeight(ms.x, ms.z, 2);
    const bench = new THREE.Group();
    bench.position.set(ms.x, my, ms.z);
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.75, 0.9),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
    );
    table.position.y = 0.375;
    const obj = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.35, 0.45),
      new THREE.MeshStandardMaterial({ color: ms.hex, roughness: 0.5 })
    );
    obj.position.y = 0.92;
    const ind = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.5 })
    );
    ind.position.y = 1.65;
    bench.add(table, obj, ind);
    root.add(bench);
    boxColliders.push({
      minX: ms.x - 0.72,
      maxX: ms.x + 0.72,
      minZ: ms.z - 0.5,
      maxZ: ms.z + 0.5,
    });
    nodes.push({
      id: ms.id,
      kind: 'workshop-measure',
      bab: 7,
      x: ms.x,
      z: ms.z,
      radius: 2.3,
      label: ms.label,
      measureAnswer: ms.ans,
      statusMesh: ind,
    });
  });

  // ==================== LOKASI 8: TAMAN BANGUN DATAR DAN RUANG ====================
  const t8X = 115.0;
  const t8Z = rz2(t8X, -12.5);
  const t8Y = getRawTerrainHeight(t8X, t8Z, 2);
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.2, 0.25, 24),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
  );
  plaza.position.set(t8X, t8Y + 0.08, t8Z);
  plaza.receiveShadow = true;
  root.add(plaza);

  const b8Banner = buildLocationBanner(
    '8. TAMAN BANGUN DATAR & RUANG',
    'Kubus · Balok · Limas · Segitiga',
    '#4f46e5',
    115.0,
    rz2(115.0, -6.8),
    getRoadTangentYaw(115.0, 2),
    woodTex,
    maxAniso,
    disposables,
    circleColliders
  );
  root.add(b8Banner);

  const shapeSpecs: Array<{
    id: string;
    x: number;
    z: number;
    label: string;
    info: string;
    geoKind: 'cube' | 'box' | 'pyramid';
    hex: number;
  }> = [
    {
      id: 'shape-kubus',
      x: 111.4,
      z: rz2(111.4, -12.1),
      label: 'Amati Kubus',
      info: 'Kubus memiliki 6 sisi persegi sama luas, 12 rusuk, dan 8 titik sudut!',
      geoKind: 'cube',
      hex: 0xef4444,
    },
    {
      id: 'shape-balok',
      x: 115.0,
      z: rz2(115.0, -15.9),
      label: 'Amati Balok',
      info: 'Balok memiliki 6 sisi datar (3 pasang berhadapan), 12 rusuk, dan 8 titik sudut!',
      geoKind: 'box',
      hex: 0x0284c7,
    },
    {
      id: 'shape-limas',
      x: 118.6,
      z: rz2(118.6, -12.1),
      label: 'Amati Limas Segiempat',
      info: 'Limas Segiempat memiliki 1 alas segiempat, 4 sisi segitiga tegak, 8 rusuk & 5 titik sudut!',
      geoKind: 'pyramid',
      hex: 0x10b981,
    },
  ];
  shapeSpecs.forEach((sp) => {
    const sy = getRawTerrainHeight(sp.x, sp.z, 2);
    const ped = new THREE.Group();
    ped.position.set(sp.x, sy, sp.z);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.75, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    col.position.y = 0.45;
    const shapeGeo =
      sp.geoKind === 'cube'
        ? new THREE.BoxGeometry(1.1, 1.1, 1.1)
        : sp.geoKind === 'box'
        ? new THREE.BoxGeometry(1.5, 0.85, 0.95)
        : new THREE.ConeGeometry(0.88, 1.3, 4);
    const shapeMesh = new THREE.Mesh(
      shapeGeo,
      new THREE.MeshStandardMaterial({ color: sp.hex, roughness: 0.35 })
    );
    shapeMesh.position.y = 1.65;
    if (sp.geoKind === 'pyramid') shapeMesh.rotation.y = Math.PI / 4;
    shapeMesh.castShadow = true;

    const sign = makeSignMesh(sp.label.replace('Amati ', ''), 'Klik [E] Hitung Sisi & Rusuk', '#4f46e5', 2.0, 0.65, maxAniso, disposables);
    sign.position.set(0, 2.75, 0);
    ped.add(col, shapeMesh, sign);
    root.add(ped);
    circleColliders.push({ x: sp.x, z: sp.z, radius: 0.85 });
    nodes.push({
      id: sp.id,
      kind: 'shape-pedestal',
      bab: 8,
      x: sp.x,
      z: sp.z,
      radius: 2.6,
      label: sp.label,
      shapeInfo: sp.info,
      statusMesh: shapeMesh,
    });
  });

  // ==================== EXPANDED GRADE 2 OPEN-WORLD BUILDINGS, SEATS & SUBJECT STATIONS ====================
  // A. Balai Musyawarah & Perpustakaan Desa (-45.0, roadZ + 11.0) facing North (-Z)
  {
    const bx = -45.0;
    const bz = rz2(bx, 11.0);
    const by = getRawTerrainHeight(bx, bz, 2);
    const balai = new THREE.Group();
    balai.position.set(bx, by - 0.08, bz);
    balai.rotation.y = Math.PI;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.45, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7 })
    );
    base.position.y = 0.225;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.7, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.72 })
    );
    wall.position.y = 1.8;
    wall.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.6, 2.1, 4),
      new THREE.MeshStandardMaterial({ map: roofTex, color: 0x0284c7, roughness: 0.62 })
    );
    roof.position.y = 4.2;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.set(0.65, 0.45, 2.02);
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.95, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    doorMesh.position.set(-0.65, 0.98, 0);
    pivot.add(doorMesh);
    const sign = makeSignMesh(
      'BALAI & PERPUSTAKAAN',
      'ADIKSIMBA · S-P-O-K · Musyawarah',
      '#0891b2',
      3.8,
      1.05,
      maxAniso,
      disposables
    );
    sign.position.set(0, 2.85, 2.12);
    balai.add(base, wall, roof, pivot, sign);
    root.add(balai);
    boxColliders.push({ minX: bx - 3.2, maxX: bx + 3.2, minZ: bz - 2.4, maxZ: bz + 2.4 });
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.98, 24),
      new THREE.MeshBasicMaterial({ color: 0x0891b2, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(bx, by + 0.08, rz2(bx, 8.1));
    root.add(glowRing);
    doorTriggers.push({
      id: 'perpustakaan-ceria',
      label: 'Masuk Balai & Perpustakaan Desa',
      subtitle: 'Buku Cerita, Fakta-Opini & Musyawarah',
      accentHex: '#0891B2',
      entryX: bx,
      entryZ: rz2(bx, 8.1),
      radius: 2.2,
      returnX: bx,
      returnZ: rz2(bx, 6.8),
      returnYaw: 0,
      glowRing,
      doorLeafGroup: pivot,
    });
  }

  // B. Sanggar Karya, Seni & Rumah Adat Nusantara (118.0, roadZ + 11.2) facing North (-Z)
  {
    const sx = 118.0;
    const sz = rz2(sx, 11.2);
    const sy = getRawTerrainHeight(sx, sz, 2);
    const sanggar = new THREE.Group();
    sanggar.position.set(sx, sy - 0.08, sz);
    sanggar.rotation.y = Math.PI;
    const isMinangOrBali = localRegion === 'minang' || localRegion === 'toraja';
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.45, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 })
    );
    base.position.y = 0.225;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 2.7, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xfaf5ff, roughness: 0.72 })
    );
    wall.position.y = 1.8;
    wall.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, isMinangOrBali ? 2.45 : 2.0, 4),
      new THREE.MeshStandardMaterial({ color: localRegion === 'jawa' ? 0x92400e : 0x7c3aed, roughness: 0.58 })
    );
    roof.position.y = 4.15;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.set(-0.65, 0.45, 2.02);
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.95, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    doorMesh.position.set(0.65, 0.98, 0);
    pivot.add(doorMesh);
    const sign = makeSignMesh(
      'SANGGAR SENI & UJIAN',
      'Pameran Karya · Adat · Ujian Kelas 2',
      '#7c3aed',
      3.9,
      1.05,
      maxAniso,
      disposables
    );
    sign.position.set(0, 2.85, 2.12);
    sanggar.add(base, wall, roof, pivot, sign);
    root.add(sanggar);
    boxColliders.push({ minX: sx - 3.1, maxX: sx + 3.1, minZ: sz - 2.4, maxZ: sz + 2.4 });
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.98, 24),
      new THREE.MeshBasicMaterial({ color: 0x7c3aed, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(sx, sy + 0.08, rz2(sx, 8.3));
    root.add(glowRing);
    doorTriggers.push({
      id: 'kerajaan-ilmu',
      label: 'Masuk Sanggar Karya & Aula Ujian',
      subtitle: 'Galeri Karya & Ujian Akhir Kelas 2',
      accentHex: '#7C3AED',
      entryX: sx,
      entryZ: rz2(sx, 8.3),
      radius: 2.2,
      returnX: sx,
      returnZ: rz2(sx, 6.8),
      returnYaw: 0,
      glowRing,
      doorLeafGroup: pivot,
    });

    // Playable Music Bars (Do-Re-Mi-Fa-Sol) right outside Sanggar
    const noteColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x0ea5e9];
    const noteNames = ['Do', 'Re', 'Mi', 'Fa', 'Sol'];
    noteNames.forEach((nName, idx) => {
      const mx = 109.5 + idx * 0.75;
      const mz = rz2(mx, 7.2);
      const my = getRawTerrainHeight(mx, mz, 2);
      const barGroup = new THREE.Group();
      barGroup.position.set(mx, my, mz);
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.22, 1.05),
        new THREE.MeshStandardMaterial({ color: noteColors[idx], roughness: 0.4 })
      );
      bar.position.y = 0.11;
      barGroup.add(bar);
      root.add(barGroup);
      customNodes.push({
        id: `g2-music-bar-${idx + 1}`,
        category: 'music-bar',
        label: `Bilah Nada ${nName}`,
        sublabel: 'Injak untuk Bunyi Nada',
        x: mx,
        z: mz,
        radius: 1.4,
        noteIndex: idx,
        detailText: `Nada ${nName} pada alat musik melodis Kelas 2!`,
        mesh: barGroup,
        statusMesh: bar,
      });
    });

    // 3D Art Easel beside Sanggar showing latest saved artwork
    const ex = 113.5;
    const ez = rz2(ex, 11.2);
    const ey = getRawTerrainHeight(ex, ez, 2);
    const easel = new THREE.Group();
    easel.position.set(ex, ey, ez);
    easel.rotation.y = Math.PI - 0.4;
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.9, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 })
    );
    stand.position.y = 1.05;
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.92),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    canvasMesh.position.set(0, 1.38, 0.11);
    const artOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x7e22ce, emissiveIntensity: 0.35 })
    );
    artOrb.position.set(0, 2.35, 0);
    easel.add(stand, canvasMesh, artOrb);
    root.add(easel);
    circleColliders.push({ x: ex, z: ez, radius: 0.85 });
    easelTargets.push({ index: 0, canvasMesh });
    if (savedArtworks.length > 0) {
      const art = savedArtworks[0];
      const img = new Image();
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.needsUpdate = true;
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = canvasMesh.material as THREE.MeshStandardMaterial;
        mat.map = tex;
        mat.needsUpdate = true;
        disposables.push(tex);
      };
      img.src = art.dataUrl;
    }
    customNodes.push({
      id: 'g2-sanggar-easel',
      category: 'art-easel',
      label: 'Studio Kanvas & Kolase Kelas 2',
      sublabel: 'Campur Warna & Gambar Imajinatif',
      x: ex,
      z: ez,
      radius: 2.4,
      detailText: 'Lukis karya imajinatif & campur warna sekunder lalu pajang di Sanggar Desa!',
      mesh: easel,
      statusMesh: artOrb,
    });
  }

  // C. Rumah Ibadah Terisolasi Kelas 2 (3.0, roadZ + 11.2)
  {
    const rx = 3.0;
    const rz = rz2(rx, 11.2);
    const ry = getRawTerrainHeight(rx, rz, 2);
    const sanct = new THREE.Group();
    sanct.position.set(rx, ry - 0.08, rz);
    sanct.rotation.y = Math.PI;
    const relAccent =
      religion === 'islam'
        ? '#0d9488'
        : religion === 'hindu'
        ? '#d97706'
        : religion === 'buddha'
        ? '#ca8a04'
        : religion === 'khonghucu'
        ? '#dc2626'
        : '#4f46e5';
    const wallColor =
      religion === 'islam'
        ? 0xf0fdfa
        : religion === 'khonghucu'
        ? 0xfee2e2
        : 0xfef3c7;
    const roofColor =
      religion === 'islam'
        ? 0x0d9488
        : religion === 'hindu'
        ? 0xb45309
        : religion === 'buddha'
        ? 0xd97706
        : religion === 'khonghucu'
        ? 0xb91c1c
        : 0x4f46e5;
    const sLabel =
      religion === 'islam'
        ? 'MASJID CAHAYA'
        : religion === 'kristen'
        ? 'GEREJA DAMAI'
        : religion === 'katolik'
        ? 'KAPEL DAMAI'
        : religion === 'hindu'
        ? 'PURA AGUNG'
        : religion === 'buddha'
        ? 'VIHARA DHAMMA'
        : 'KLENTENG KEBAJIKAN';

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.42, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 })
    );
    base.position.y = 0.21;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 2.7, 3.8),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.7 })
    );
    wall.position.y = 1.75;
    wall.castShadow = true;
    const roof =
      religion === 'islam' || religion === 'buddha'
        ? new THREE.Mesh(
            new THREE.SphereGeometry(2.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.45 })
          )
        : new THREE.Mesh(
            new THREE.ConeGeometry(4.1, 2.4, 4),
            new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.55 })
          );
    roof.position.y = religion === 'islam' || religion === 'buddha' ? 3.1 : 4.2;
    if (religion !== 'islam' && religion !== 'buddha') roof.rotation.y = Math.PI / 4;
    const pivot = new THREE.Group();
    pivot.position.set(-0.62, 0.42, 1.92);
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 1.9, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
    );
    doorMesh.position.set(0.62, 0.95, 0);
    pivot.add(doorMesh);
    const sign = makeSignMesh(sLabel, 'Rumah Ibadah Kelas 2', relAccent, 3.6, 1.0, maxAniso, disposables);
    sign.position.set(0, 2.85, 2.02);
    sanct.add(base, wall, roof, pivot, sign);
    root.add(sanct);
    boxColliders.push({ minX: rx - 2.9, maxX: rx + 2.9, minZ: rz - 2.3, maxZ: rz + 2.3 });

    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.66, 0.96, 24),
      new THREE.MeshBasicMaterial({ color: roofColor, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(rx, ry + 0.08, rz2(rx, 8.3));
    root.add(glowRing);
    doorTriggers.push({
      id: religion === 'islam' ? 'masjid-cahaya' : 'gereja-damai',
      label: `Masuk ${sLabel}`,
      subtitle: 'Ruang Ibadah, Doa & Budi Pekerti',
      accentHex: relAccent,
      entryX: rx,
      entryZ: rz2(rx, 8.3),
      radius: 2.2,
      returnX: rx,
      returnZ: rz2(rx, 6.8),
      returnYaw: 0,
      glowRing,
      doorLeafGroup: pivot,
    });
  }

  // D. Lapangan Olahraga PJOK & Senam Lantai (92.0, roadZ + 11.5)
  {
    const px = 92.0;
    const pz = rz2(px, 11.5);
    const py = getRawTerrainHeight(px, pz, 2);
    const matrasGroup = new THREE.Group();
    matrasGroup.position.set(px - 1.8, py, pz);
    const matras = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 })
    );
    matras.position.y = 0.07;
    matrasGroup.add(matras);
    root.add(matrasGroup);
    customNodes.push({
      id: 'g2-pjok-coach',
      category: 'pjok-coach',
      label: 'Matras Senam & Gizi PJOK',
      sublabel: 'Latih Senam Lantai & Menu Sehat',
      x: px - 1.8,
      z: pz,
      radius: 2.5,
      detailText: 'Lakukan sikap kapal terbang & susun menu Isi Piringku di Coach PJOK!',
      mesh: matrasGroup,
    });

    [-0.8, 1.8].forEach((ox, idx) => {
      const hx = px + 2.2;
      const hz = pz + ox;
      const hy = getRawTerrainHeight(hx, hz, 2);
      const hg = new THREE.Group();
      hg.position.set(hx, hy, hz);
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.12, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
      );
      bar.position.y = 0.58;
      hg.add(bar);
      root.add(hg);
      customNodes.push({
        id: `g2-pjok-hurdle-${idx + 1}`,
        category: 'hurdle',
        label: `Gawang Kelincahan ${idx + 1}`,
        sublabel: 'Lompati Rintangan PJOK!',
        x: hx,
        z: hz,
        radius: 1.8,
        detailText: 'Lompat tinggi melewati gawang rintangan untuk melatih kelincahan kaki!',
        mesh: hg,
        statusMesh: bar,
      });
    });

    const bx = px - 1.8;
    const bz = pz + 3.2;
    const by = getRawTerrainHeight(bx, bz, 2);
    const beamGroup = new THREE.Group();
    beamGroup.position.set(bx, by, bz);
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.24, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 })
    );
    beam.position.y = 0.12;
    beamGroup.add(beam);
    root.add(beamGroup);
    customNodes.push({
      id: 'g2-pjok-balance',
      category: 'balance-beam',
      label: 'Balok Titian Keseimbangan',
      sublabel: 'Berjalan Seimbang di Atas Balok',
      x: bx,
      z: bz,
      radius: 2.2,
      detailText: 'Berjalanlah di sepanjang balok titian untuk melatih keseimbangan dinamis!',
      mesh: beamGroup,
      statusMesh: beam,
    });
  }

  // E. Outdoor Subject Stations (S-P-O-K, Pancasila Musyawarah, English Cards, Mulok Culture)
  const subjectStationsSpec: Array<{
    id: string;
    category: Grade1InteractiveNode['category'];
    label: string;
    sublabel: string;
    x: number;
    z: number;
    colorHex: number;
    detailText: string;
    englishWord?: string;
    englishTranslation?: string;
  }> = [
    {
      id: 'g2-st-spok',
      category: 'reading-spot',
      label: 'Papan S-P-O-K & ADIKSIMBA',
      sublabel: 'Susun Kalimat & Kata Tanya Bahasa Indonesia',
      x: -50.0,
      z: rz2(-50.0, 7.2),
      colorHex: 0x0284c7,
      detailText: 'Latihan merangkai pola Subjek-Predikat-Objek-Keterangan & tanda koma!',
    },
    {
      id: 'g2-st-pancasila',
      category: 'learn-spot',
      label: 'Pos Musyawarah & Hak-Kewajiban',
      sublabel: 'Praktik Sila ke-1 s.d. ke-5 Pancasila',
      x: -41.0,
      z: rz2(-41.0, 7.2),
      colorHex: 0xdc2626,
      detailText: 'Pilah hak dan kewajiban siswa kelas 2 dan simulasikan musyawarah desa!',
    },
    {
      id: 'g2-st-english',
      category: 'english-object',
      label: 'English Village Stand: Cow & Living Room',
      sublabel: 'Dengarkan Pengucapan Bahasa Inggris',
      x: -55.0,
      z: rz2(-55.0, 7.2),
      colorHex: 0x4f46e5,
      englishWord: 'The cow is near the house',
      englishTranslation: 'Sapi berada di dekat rumah · Rooms & Days',
      detailText: 'Dengarkan kosakata English Kelas 2: Animals, Family, Rooms & Prepositions!',
    },
    {
      id: 'g2-st-mulok',
      category: 'learn-spot',
      label: 'Pendopo Bahasa Daerah & Congklak',
      sublabel: 'Kenali Unggah-Ungguh & Rumah Adat',
      x: 123.5,
      z: rz2(123.5, 7.2),
      colorHex: 0xb45309,
      detailText: 'Pelajari sapaan santun daerah, rumah adat, dan permainan tradisional!',
    },
  ];
  subjectStationsSpec.forEach((st) => {
    const sy = getRawTerrainHeight(st.x, st.z, 2);
    const group = new THREE.Group();
    group.position.set(st.x, sy, st.z);
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 0.9, 12),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
    );
    ped.position.y = 0.45;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: st.colorHex, emissive: st.colorHex, emissiveIntensity: 0.35 })
    );
    orb.position.y = 1.65;
    const sign = makeSignMesh(st.label, 'Tekan [E] Buka Aktivitas', '#0f172a', 2.4, 0.72, maxAniso, disposables);
    sign.position.set(0, 2.35, 0);
    group.add(ped, orb, sign);
    root.add(group);
    circleColliders.push({ x: st.x, z: st.z, radius: 0.72 });
    customNodes.push({
      id: st.id,
      category: st.category,
      label: st.label,
      sublabel: st.sublabel,
      x: st.x,
      z: st.z,
      radius: 2.5,
      englishWord: st.englishWord,
      englishTranslation: st.englishTranslation,
      detailText: st.detailText,
      mesh: group,
      statusMesh: orb,
    });
  });

  // F. Playable Wooden Outdoor Benches (exteriorSeats) across Desa Ceria!
  const benchSpecs: Array<{ id: string; label: string; x: number; z: number; yaw: number }> = [
    { id: 'g2-bench-desa', label: 'Bangku Taman Desa Bilangan', x: -114.0, z: rz2(-114.0, 5.5), yaw: Math.PI },
    { id: 'g2-bench-balai', label: 'Bangku Depan Balai Desa', x: -45.0, z: rz2(-45.0, 5.5), yaw: Math.PI },
    { id: 'g2-bench-pasar', label: 'Bangku Istirahat Pasar Desa', x: -58.0, z: rz2(-58.0, -6.5), yaw: 0 },
    { id: 'g2-bench-taman', label: 'Bangku Taman Geometri', x: 108.0, z: rz2(108.0, -6.5), yaw: 0 },
    { id: 'g2-bench-ibadah', label: 'Bangku Pelataran Ibadah', x: -1.0, z: rz2(-1.0, 5.8), yaw: Math.PI },
  ];
  benchSpecs.forEach((bs) => {
    const by = getRawTerrainHeight(bs.x, bs.z, 2);
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.48, 0.72),
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb45309, roughness: 0.72 })
    );
    bench.position.set(bs.x, by + 0.24, bs.z);
    bench.rotation.y = bs.yaw;
    bench.castShadow = true;
    root.add(bench);
    boxColliders.push({
      minX: bs.x - 1.02,
      maxX: bs.x + 1.02,
      minZ: bs.z - 0.4,
      maxZ: bs.z + 0.4,
      cx: bs.x,
      cz: bs.z,
      halfW: 1.02,
      halfD: 0.4,
      rotY: bs.yaw,
      seatId: bs.id,
    });
    exteriorSeats.push({
      id: bs.id,
      label: bs.label,
      x: bs.x,
      seatTopY: by + 0.48,
      z: bs.z,
      facingYaw: bs.yaw,
      style: 'bench',
      locationContext: 'park',
    });
  });

  // G. Extra Open-World Mentor NPCs around Grade 2 buildings
  extraNpcs.push(
    {
      id: 'g2-npc-ratna',
      name: 'Ibu Ratna',
      role: 'Pustakawan Bahasa Kelas 2',
      roleStyle: 'librarian',
      x: -47.0,
      z: rz2(-47.0, 6.5),
      facingY: Math.PI,
      greeting: 'Selamat datang di Balai & Perpustakaan Desa! Masuklah lewat pintu atau pelajari kalimat S-P-O-K dan kata tanya ADIKSIMBA!',
      story: 'Membaca dengan teliti membantu kita membedakan fakta nyata dan opini pribadi.',
      trivia: {
        question: 'Kata tanya ADIKSIMBA untuk menanyakan ALASAN terjadinya suatu peristiwa adalah...',
        options: ['Mengapa', 'Di mana', 'Kapan'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 100,
        explanation: 'Mengapa menanyakan sebab atau alasan terjadinya peristiwa.',
      },
      colors: { skin: 0xf1c29b, hair: 0x1e1b4b, shirt: 0xffffff, vest: 0x0284c7, pants: 0x1e293b, scarf: 0xfbbf24 },
    },
    {
      id: 'g2-npc-dokter',
      name: 'Dokter Rina',
      role: 'Dokter Pos Kesehatan Desa',
      roleStyle: 'scientist',
      x: -63.0,
      z: rz2(-63.0, 7.6),
      facingY: Math.PI,
      greeting: 'Halo adik hebat! Pos Dokter Desa selalu siap memeriksa kesehatan warga dan menjaga gizi anak-anak desa!',
      story: 'Makan sayur wortel, kubis, dan tomat segar dari kebun membuat tubuh kuat dan mata sehat!',
      trivia: {
        question: 'Kebiasaan sehat sebelum makan yang wajib dilakukan adalah...',
        options: ['Mencuci tangan pakai sabun', 'Langsung tidur', 'Berlari kencang'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 100,
        explanation: 'Mencuci tangan dengan sabun dan air mengalir mencegah kuman masuk ke tubuh.',
      },
      colors: { skin: 0xf5cba7, hair: 0x1e293b, shirt: 0xffffff, vest: 0xef4444, pants: 0x334155, scarf: 0x06b6d4 },
    },
    {
      id: 'g2-npc-tono',
      name: 'Pak Tono',
      role: 'Petani Sawah & Kebun Desa',
      roleStyle: 'merchant',
      x: -89.5,
      z: rz2(-89.5, -5.8),
      facingY: 0,
      greeting: 'Ayo lihat sawah berundak dan area pengolahan panen! Padi dan sayur dihitung dalam ikatan puluhan dan satuan.',
      story: 'Setiap 10 ikat sayur disebut 1 puluhan agar mudah dibawa ke Pasar Desa!',
      trivia: {
        question: 'Jika Pak Tono memanen 3 ikat puluhan dan 4 satuan wortel, jumlah wortelnya adalah...',
        options: ['34 wortel', '43 wortel', '7 wortel'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 100,
        explanation: '3 puluhan (30) + 4 satuan = 34 wortel.',
      },
      colors: { skin: 0xd9a074, hair: 0x334155, shirt: 0xfef3c7, vest: 0x15803d, pants: 0x3f6212, scarf: 0x16a34a, hat: 0xfacc15 },
    },
    {
      id: 'g2-npc-laras',
      name: 'Kak Laras',
      role: 'Seniman & Budayawan Desa',
      roleStyle: 'artist',
      x: 115.5,
      z: rz2(115.5, 7.5),
      facingY: Math.PI,
      greeting: 'Selamat datang di Sanggar Karya & Rumah Adat! Mainkan nada Do-Re-Mi di bilah warna atau masuk untuk pameran karya!',
      story: 'Campuran warna primer kuning dan biru menghasilkan hijau segar seperti sawah Desa Ceria!',
      trivia: {
        question: 'Karya tempel memakai daun kering dan biji-bijian dari alam disebut...',
        options: ['Kolase', 'Patung batu', 'Komik'],
        correctIndex: 0,
        rewardCoins: 20,
        rewardScore: 100,
        explanation: 'Kolase adalah karya tempel kreatif menggunakan bahan alam atau kertas.',
      },
      colors: { skin: 0xf5cba7, hair: 0x1e1b4b, shirt: 0xfaf5ff, vest: 0x9333ea, pants: 0x3b0764, scarf: 0xf43f5e },
    },
    {
      id: 'g2-npc-sari',
      name: 'Ibu Sari',
      role: 'Guru IPAS & Sains Alam',
      roleStyle: 'scientist',
      x: -30.0,
      z: rz2(-30.0, -7.2),
      facingY: 0,
      greeting: 'Selamat datang di Taman Sains & Alam IPAS! Amati bagian tumbuhan, cuaca, wujud benda, dan pilah sampah organik serta anorganik!',
      story: 'Daun hijau memasak makanan dengan bantuan cahaya matahari, sedangkan akar menyerap air dari dalam tanah.',
      trivia: {
        question: 'Bagian tumbuhan yang bertugas menyerap air dan zat hara dari dalam tanah adalah...',
        options: ['Akar', 'Bunga', 'Kulit buah'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 90,
        explanation: 'Akar berada di dalam tanah untuk menyerap air dan mengokohkan tumbuhan.',
      },
      colors: { skin: 0xf5cba7, hair: 0x1e293b, shirt: 0xffffff, vest: 0x10b981, pants: 0x065f46, scarf: 0x34d399 },
    },
    {
      id: 'g2-npc-english',
      name: 'Miss Clara',
      role: 'English Village Teacher',
      roleStyle: 'english',
      x: -55.0,
      z: rz2(-55.0, 5.4),
      facingY: Math.PI,
      greeting: 'Good morning, Explorer! Practice English words for animals, fruits, rooms, and polite words here!',
      story: 'Say "Please" when asking for help and "Thank you" after receiving help.',
      trivia: {
        question: 'In English, what do you say when someone helps you?',
        options: ['Thank you!', 'Goodbye!', 'Excuse me!'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 90,
        explanation: '"Thank you!" adalah ungkapan terima kasih yang sopan.',
      },
      colors: { skin: 0xf5cba7, hair: 0x78350f, shirt: 0xffffff, vest: 0x4f46e5, pants: 0x312e81, scarf: 0x818cf8 },
    },
    {
      id: 'g2-npc-bagus',
      name: 'Pelatih Bagus',
      role: 'Pelatih PJOK & Kesehatan',
      roleStyle: 'coach',
      x: 92.0,
      z: rz2(92.0, 7.6),
      facingY: Math.PI,
      greeting: 'Ayo pemanasan! Lompati gawang ketangkasan, titi balok keseimbangan, dan jaga gizi Isi Piringku!',
      story: 'Olahraga teratur, minum air putih cukup, dan tidur tepat waktu bikin badan kelas 2 bugar!',
      trivia: {
        question: 'Menu makan bergizi seimbang "Isi Piringku" mencakup makanan pokok, lauk, sayur, dan...',
        options: ['Buah-buahan segar', 'Permen warna-warni', 'Minuman bersoda'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 90,
        explanation: 'Buah segar melengkapi kebutuhan vitamin dan serat tubuh kita.',
      },
      colors: { skin: 0xd9a074, hair: 0x0f172a, shirt: 0xffedd5, vest: 0xea580c, pants: 0x1e293b, scarf: 0xf97316 },
    },
    {
      id: 'g2-npc-raras',
      name: 'Mbah Raras',
      role: 'Sesepuh Budaya Daerah',
      roleStyle: 'artist',
      x: 123.5,
      z: rz2(123.5, 5.6),
      facingY: Math.PI,
      greeting: 'Sugeng rawuh cucuku! Kenali sapaan santun daerah, rumah adat Nusantara, dan permainan congklak di Pendopo!',
      story: 'Melestarikan bahasa daerah dan permainan tradisional menjaga kekayaan budaya Indonesia.',
      trivia: {
        question: 'Permainan rakyat tradisional dengan papan berlubang dan biji congklak disebut...',
        options: ['Congklak / Dakon', 'Sepatu roda', 'Gim daring'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 90,
        explanation: 'Congklak atau dakon melatih ketelitian berhitung sekaligus kerja sama.',
      },
      colors: { skin: 0xe5b887, hair: 0xe2e8f0, shirt: 0xfef3c7, vest: 0xb45309, pants: 0x451a03, scarf: 0xd97706 },
    },
    {
      id: 'g2-npc-arman',
      name: 'Pak Lurah Arman',
      role: 'Pembina Musyawarah Pancasila',
      roleStyle: 'royal',
      x: -41.0,
      z: rz2(-41.0, 5.4),
      facingY: Math.PI,
      greeting: 'Selamat pagi warga muda! Mari bermusyawarah dengan tenang dan laksanakan hak serta kewajiban dengan adil.',
      story: 'Lambang Sila ke-4 Pancasila adalah Kepala Banteng yang mengajarkan bermusyawarah mencapai mufakat.',
      trivia: {
        question: 'Simbol Pancasila untuk Sila ke-4 (Kerakyatan / Musyawarah) adalah...',
        options: ['Kepala Banteng', 'Pohon Beringin', 'Bintang Emas'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 90,
        explanation: 'Kepala Banteng melambangkan sila ke-4 tentang musyawarah mufakat.',
      },
      colors: { skin: 0xd9a074, hair: 0x1e293b, shirt: 0xfef2f2, vest: 0xdc2626, pants: 0x1e293b, scarf: 0xfacc15 },
    },
    {
      id: 'g2-npc-teman-taman',
      name: 'Siti Sahabat Taman',
      role: 'Teman Bermain Kelas 2',
      roleStyle: 'librarian',
      x: -22.5,
      z: 22.0,
      facingY: -Math.PI * 0.25,
      greeting: 'Hai! Ayo kita main bergantian di ayunan & perosotan, lalu selesaikan 7 zona misi belajar di Taman Bermain!',
      story: 'Bermain bersama sambil tetap mematuhi giliran membuat Taman Bermain Ceria selalu ramah dan aman.',
      trivia: {
        question: 'Saat ada teman sedang menunggu giliran bermain ayunan, sikap yang baik adalah...',
        options: ['Bergantian bermain dengan adil dan ramah', 'Menguasai ayunan sendirian', 'Berebut sambil berteriak'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Mengantre dan bergantian menjaga persahabatan dan ketertiban taman bermain.',
      },
      colors: { skin: 0xf5cba7, hair: 0x1e1b4b, shirt: 0xfce7f3, vest: 0xdb2777, pants: 0x334155, scarf: 0xf472b6 },
    }
  );

  // H. Dedicated Taman Sains & Alam IPAS Landmark at (-30.0, rz2(-30.0, -11.8))
  {
    const ix = -30.0;
    const iz = rz2(ix, -11.8);
    const iy = getRawTerrainHeight(ix, iz, 2);
    const ipasG = new THREE.Group();
    ipasG.position.set(ix, iy, iz);

    // Botanical study plaza & green gazebo pillars
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.1, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.8 })
    );
    pad.position.y = 0.11;
    pad.receiveShadow = true;
    ipasG.add(pad);

    [
      [-2.1, -1.6],
      [2.1, -1.6],
      [-2.1, 1.6],
      [2.1, 1.6],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 2.7, 8),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 })
      );
      post.position.set(px, 1.45, pz);
      post.castShadow = true;
      ipasG.add(post);
    });

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 1.45, 4),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.55 })
    );
    canopy.position.set(0, 3.35, 0);
    canopy.rotation.y = Math.PI / 4;
    canopy.castShadow = true;

    // Weather vane spire on top of IPAS pavilion
    const vanePole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 1.0, 6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    vanePole.position.set(0, 4.35, 0);
    const vaneBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.1, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
    );
    vaneBar.position.set(0, 4.75, 0);

    // Observation plant planter box + green sprout bushes
    const planter = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.55, 1.1),
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0x78350f, roughness: 0.78 })
    );
    planter.position.set(-1.3, 0.45, 0.2);
    for (let k = -1; k <= 1; k++) {
      const leafBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 })
      );
      leafBall.position.set(-1.3 + k * 0.62, 0.88, 0.2);
      ipasG.add(leafBall);
    }

    // Two Sorting Trash Bins (Green = Organik, Amber = Anorganik)
    const binOrg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.3, 0.82, 12),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 })
    );
    binOrg.position.set(1.25, 0.56, 0.5);
    const binAnorg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.3, 0.82, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
    );
    binAnorg.position.set(2.05, 0.56, 0.5);

    const ipasSign = makeSignMesh('TAMAN SAINS IPAS', 'Pancaindra · Alam · Cuaca · Sampah', '#059669', 3.4, 0.95, maxAniso, disposables);
    ipasSign.position.set(0, 2.75, 2.05);

    const ipasOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3, 0),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45 })
    );
    ipasOrb.position.set(0, 2.1, 2.0);

    ipasG.add(canopy, vanePole, vaneBar, planter, binOrg, binAnorg, ipasSign, ipasOrb);
    root.add(ipasG);
    boxColliders.push({ minX: ix - 2.35, maxX: ix + 2.35, minZ: iz - 1.85, maxZ: iz + 1.85 });

    customNodes.push(
      {
        id: 'g2-st-ipas-lab',
        category: 'learn-spot',
        label: 'Meja Sains IPAS & Cuaca',
        sublabel: 'Buka Lab Pancaindra, Hewan & Benda',
        x: ix,
        z: iz + 2.8,
        radius: 2.8,
        detailText: 'Membuka Lab Sains & Alam IPAS Kelas 2 bersama Ibu Sari!',
        mesh: ipasG,
        statusMesh: ipasOrb,
      },
      {
        id: 'g2-st-ipas-trash',
        category: 'learn-spot',
        label: 'Pilah Sampah Organik & Anorganik',
        sublabel: 'Aksi Kebersihan Desa Ceria',
        x: ix + 2.3,
        z: iz + 1.9,
        radius: 2.4,
        detailText: 'Daun kering masuk tong hijau (organik kompos), botol plastik masuk tong kuning (daur ulang)!',
        mesh: ipasG,
        statusMesh: binAnorg,
      }
    );
  }

  parentGroup.add(root);

  return {
    root,
    nodes,
    animals,
    doorTriggers,
    exteriorSeats,
    customNodes,
    easelTargets,
    extraNpcs,
    boxColliders,
    circleColliders,
    disposables,
  };
}
