import * as THREE from 'three';
import {
  CharacterRig,
  createCartoonCharacter,
  createLabelCanvasTexture,
} from './models';
import { ReligionId } from './inventoryData';
import {
  BoxCollider,
  CircleCollider,
  GRADE1_PIER,
  getRawTerrainHeight,
  getWalkableHeight,
} from './terrain';
import { NpcDefinition } from './worldData';
import {
  Grade1InteractiveNode,
  Grade1PredatorEntity,
  Grade1SafeZone,
} from './grade1WorldBuilders';
import { Grade1InteriorId } from './grade1Interiors';
import { Grade1SeatSpot } from './characterAnimation';
import {
  Grade1PlaygroundGameId,
  Grade1RegionId,
} from './grade1SubjectWorlds';

export interface Grade1DoorTrigger {
  id: Grade1InteriorId;
  regionId?: Grade1RegionId;
  label: string;
  subtitle: string;
  accentHex: string;
  entryX: number;
  entryZ: number;
  radius: number;
  returnX: number;
  returnZ: number;
  returnYaw: number;
  glowRing: THREE.Mesh;
  doorLeafGroup?: THREE.Group;
}

export interface Grade1RegionGateVisual {
  regionId: Grade1RegionId;
  orderNumber: number;
  x: number;
  z: number;
  leftPillar: THREE.Mesh;
  rightPillar: THREE.Mesh;
  beaconOrb: THREE.Mesh;
  statusSign: THREE.Mesh;
  ringMesh: THREE.Mesh;
}

export interface Grade1PlaygroundRuntimeRefs {
  trampoline?: {
    x: number;
    z: number;
    radius: number;
    padMesh: THREE.Mesh;
    bounceAnim: number;
  };
  swingPivot?: THREE.Group;
  swingSeat?: THREE.Mesh;
  swingPos?: { x: number; z: number };
  seesawBeam?: THREE.Group;
  seesaw?: {
    x: number;
    z: number;
    y: number;
    seatLOffsetX: number;
    seatROffsetX: number;
    seatLAnchor?: THREE.Object3D;
    seatRAnchor?: THREE.Object3D;
    buddyRig?: CharacterRig;
    buddyNpcId?: string;
    buddyStandingPos: { x: number; y: number; z: number };
  };
  slideClimbStart?: { x: number; y: number; z: number };
  slideClimbTop?: { x: number; y: number; z: number };
  slideStart?: { x: number; y: number; z: number };
  slideEnd?: { x: number; y: number; z: number };
  carousel?: {
    x: number;
    z: number;
    y: number;
    radius: number;
    seatRadius: number;
    spinGroup: THREE.Group;
    seatAnchor?: THREE.Object3D;
    speed: number;
  };
  tunnel?: {
    x: number;
    z: number;
    radius: number;
    passed: boolean;
    cooldown: number;
  };
  ballPit?: {
    x: number;
    z: number;
    balls: Array<{
      id: string;
      colorLabel: string;
      colorHex: number;
      x: number;
      y: number;
      z: number;
      mesh: THREE.Mesh;
      collected: boolean;
    }>;
    respawnTimer: number;
  };
  climbingWall?: {
    start: { x: number; y: number; z: number };
    top: { x: number; y: number; z: number };
  };
  leverGates?: Array<{
    id: string;
    x: number;
    z: number;
    opened: boolean;
    doorLeaf: THREE.Mesh;
    closedY: number;
    openY: number;
    leverHandle: THREE.Mesh;
    collider: BoxCollider;
  }>;
  movingPlatforms?: Array<{
    id: string;
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    ampX: number;
    ampZ: number;
    speed: number;
    phase: number;
    halfW: number;
    halfD: number;
    topY: number;
  }>;
  sequencePads?: Array<{
    id: string;
    step: number;
    x: number;
    z: number;
    mesh: THREE.Mesh;
    activated: boolean;
  }>;
  targetRings?: Array<{
    id: string;
    x: number;
    z: number;
    hit: boolean;
    mesh: THREE.Mesh;
  }>;
  pondFish?: Array<{
    mesh: THREE.Group;
    centerX: number;
    centerY: number;
    centerZ: number;
    radius: number;
    speed: number;
    phase: number;
  }>;
  obstacles?: Array<{
    id: string;
    kind: 'hurdle' | 'stepping-pad' | 'balance-beam' | 'finish-pad';
    x: number;
    z: number;
    radius: number;
    label: string;
    mesh: THREE.Mesh;
    completed: boolean;
  }>;
  playgroundStars?: Array<{
    id: string;
    index: number;
    x: number;
    y: number;
    z: number;
    mesh: THREE.Group;
    collected: boolean;
  }>;
  soccerBall?: {
    mesh: THREE.Group;
    homeX: number;
    homeZ: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vz: number;
    goalCenterX: number;
    goalCenterZ: number;
    goalHalfWidth: number;
    goalCooldown: number;
  };
}

export interface Grade1OpenWorldAddons {
  root: THREE.Group;
  doorTriggers: Grade1DoorTrigger[];
  interactiveNodes: Grade1InteractiveNode[];
  exteriorSeats: Grade1SeatSpot[];
  predators: Grade1PredatorEntity[];
  safeZones: Grade1SafeZone[];
  extraNpcs: NpcDefinition[];
  regionGates: Grade1RegionGateVisual[];
  playground: Grade1PlaygroundRuntimeRefs;
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
}

function makeBanner(
  title: string,
  subtitle: string,
  bgHex: string,
  w: number,
  h: number,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const tex = createLabelCanvasTexture(title, subtitle, bgHex, '#ffffff', maxAniso);
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });
  disposables.push(tex, geo, mat);
  return new THREE.Mesh(geo, mat);
}

export function makePortalRing(
  colorHex: number,
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>,
  grade = 1
): THREE.Mesh {
  const geo = new THREE.RingGeometry(0.95, 1.32, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  disposables.push(geo, mat);
  const ring = new THREE.Mesh(geo, mat);
  ring.position.set(x, getWalkableHeight(x, z, grade) + 0.08, z);
  return ring;
}

function makeNodeOrb(
  colorHex: number,
  y: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(0.24, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.58,
    roughness: 0.25,
  });
  disposables.push(geo, mat);
  const m = new THREE.Mesh(geo, mat);
  m.position.y = y;
  return m;
}

export function buildEnterableHouse(
  x: number,
  z: number,
  rotY: number,
  wallHex: number,
  roofHex: number,
  trimHex: number,
  bannerTitle: string,
  bannerSub: string,
  bannerBg: string,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  style:
    | 'house'
    | 'school'
    | 'mosque'
    | 'church'
    | 'temple'
    | 'market'
    | 'castle'
    | 'lab'
    | 'cabin' = 'house',
  grade = 1
): { group: THREE.Group; doorLeafGroup: THREE.Group } {
  const g = new THREE.Group();
  const baseY = getRawTerrainHeight(x, z, grade);
  g.position.set(x, baseY - 0.08, z);
  g.rotation.y = rotY;

  const w =
    style === 'castle' ? 7.6 : style === 'school' || style === 'market' ? 6.8 : 5.6;
  const d = style === 'castle' ? 6.4 : 4.8;
  const h = style === 'castle' ? 3.8 : 3.0;

  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.52 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.45 });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x059669,
    emissive: 0x047857,
    emissiveIntensity: 0.25,
    roughness: 0.45,
  });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });
  disposables.push(wallMat, roofMat, trimMat, doorMat, winMat);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  disposables.push(plinthMat);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, d + 0.8), plinthMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = 0.36 + h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), trimMat);
  trim.position.y = 0.36 + h;
  g.add(trim);

  if (style === 'mosque') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      roofMat
    );
    dome.position.y = 0.36 + h;
    dome.castShadow = true;
    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 5.2, 10), wallMat);
    minaret.position.set(w / 2 + 0.45, 2.6, 0);
    minaret.castShadow = true;
    const minaretDome = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.1, 10), roofMat);
    minaretDome.position.set(w / 2 + 0.45, 5.65, 0);
    g.add(dome, minaret, minaretDome);
  } else if (style === 'temple') {
    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.72, 1.3, 4), roofMat);
    tier1.position.y = 0.36 + h + 0.65;
    tier1.rotation.y = Math.PI / 4;
    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.46, 1.25, 4), trimMat);
    tier2.position.y = 0.36 + h + 1.55;
    tier2.rotation.y = Math.PI / 4;
    g.add(tier1, tier2);
  } else if (style === 'castle') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.35, d + 0.2), roofMat);
    roof.position.y = 0.36 + h + 0.18;
    g.add(roof);
    [-w / 2 + 0.4, w / 2 - 0.4].forEach((tx) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 5.6, 12), wallMat);
      tower.position.set(tx, 2.8, d / 2 - 0.4);
      tower.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 12), roofMat);
      spire.position.set(tx, 6.45, d / 2 - 0.4);
      g.add(tower, spire);
    });
  } else if (style === 'lab') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.32, d + 0.2), roofMat);
    roof.position.y = 0.36 + h + 0.16;
    const obsDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      trimMat
    );
    obsDome.position.y = 0.36 + h + 0.3;
    g.add(roof, obsDome);
  } else {
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.1, 4),
      roofMat
    );
    roof.position.y = 0.36 + h + 1.05;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);
    if (style === 'church') {
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), trimMat);
      crossV.position.set(0, 0.36 + h + 2.45, 0);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.16), trimMat);
      crossH.position.set(0, 0.36 + h + 2.6, 0);
      g.add(crossV, crossH);
    }
  }

  const recessMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  disposables.push(recessMat);
  const portalRecess = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.14, 0.08), recessMat);
  portalRecess.position.set(0, 0.36 + 1.07, d / 2 + 0.01);
  g.add(portalRecess);

  const doorLeafGroup = new THREE.Group();
  doorLeafGroup.position.set(-0.725, 0.36 + 1.08, d / 2 + 0.06);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.15, 0.14), doorMat);
  door.position.set(0.725, 0, 0);
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.7,
    roughness: 0.25,
  });
  disposables.push(knobMat);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), knobMat);
  knob.position.set(1.26, -0.05, 0.1);
  doorLeafGroup.add(door, knob);
  g.add(doorLeafGroup);

  [-w * 0.3, w * 0.3].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.14), winMat);
    win.position.set(wx, 0.36 + 1.7, d / 2 + 0.05);
    g.add(win);
  });

  const sign = makeBanner(
    bannerTitle,
    bannerSub,
    bannerBg,
    3.8,
    1.05,
    maxAniso,
    disposables
  );
  sign.position.set(0, 0.36 + h - 0.18, d / 2 + 0.22);
  g.add(sign);

  return { group: g, doorLeafGroup };
}

function buildRegionGate(
  regionId: Grade1RegionId,
  orderNumber: number,
  name: string,
  subtitle: string,
  accentHex: string,
  x: number,
  z: number,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  circleColliders: CircleCollider[]
): Grade1RegionGateVisual {
  const y = getWalkableHeight(x, z, 1);
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const pillarMatL = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
  const pillarMatR = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  disposables.push(pillarMatL, pillarMatR, orbMat, ringMat);

  const leftPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.6, 10), pillarMatL);
  leftPillar.position.set(-3.1, 1.8, 0);
  leftPillar.castShadow = true;

  const rightPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.6, 10), pillarMatR);
  rightPillar.position.set(3.1, 1.8, 0);
  rightPillar.castShadow = true;

  const topArch = makeBanner(
    `${orderNumber > 0 ? `BAB ${orderNumber} · ` : ''}${name.toUpperCase()}`,
    subtitle,
    accentHex,
    5.8,
    1.35,
    maxAniso,
    disposables
  );
  topArch.position.set(0, 3.75, 0);

  const statusSign = makeBanner(
    'AKTIF',
    'Jelajahi Kawasan Ini!',
    '#0284c7',
    2.6,
    0.72,
    maxAniso,
    disposables
  );
  statusSign.position.set(0, 2.72, 0.14);

  const beaconOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), orbMat);
  beaconOrb.position.set(0, 4.7, 0);

  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.9, 24), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.set(0, 0.06, 0);

  g.add(leftPillar, rightPillar, topArch, statusSign, beaconOrb, ringMesh);
  root.add(g);
  circleColliders.push({ x: x - 3.1, z, radius: 0.35 }, { x: x + 3.1, z, radius: 0.35 });

  return {
    regionId,
    orderNumber,
    x,
    z,
    leftPillar,
    rightPillar,
    beaconOrb,
    statusSign,
    ringMesh,
  };
}

function buildRoadSignpost(
  x: number,
  z: number,
  title: string,
  subtitle: string,
  bgHex: string,
  rotY: number,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  circleColliders: CircleCollider[]
): void {
  const y = getWalkableHeight(x, z, 1);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  disposables.push(postMat);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.5, 8), postMat);
  post.position.y = 1.25;
  post.castShadow = true;

  const board = makeBanner(title, subtitle, bgHex, 3.1, 0.9, maxAniso, disposables);
  board.position.set(0, 2.35, 0.12);
  g.add(post, board);
  root.add(g);
  circleColliders.push({ x, z, radius: 0.3 });
}

export function buildGrade1OpenWorldAddons(
  religion: ReligionId,
  maxAniso: number
): Grade1OpenWorldAddons {
  const root = new THREE.Group();
  const doorTriggers: Grade1DoorTrigger[] = [];
  const interactiveNodes: Grade1InteractiveNode[] = [];
  const exteriorSeats: Grade1SeatSpot[] = [];
  const predators: Grade1PredatorEntity[] = [];
  const safeZones: Grade1SafeZone[] = [];
  const extraNpcs: NpcDefinition[] = [];
  const regionGates: Grade1RegionGateVisual[] = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
  const goodAppleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
  const rottenMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 });
  disposables.push(trunkMat, leafMat, goodAppleMat, rottenMat);

  // =========================================================================
  // DIRECTIONAL GUIDEPOSTS ALONG THE STRAIGHT MAIN ROAD (z = 0)
  // =========================================================================
  buildRoadSignpost(-94, -3.5, 'KEBUN AJAIB →', 'Lurus di Jalan Utama', '#16a34a', 0, maxAniso, disposables, root, circleColliders);
  buildRoadSignpost(-58, -3.5, 'SEKOLAH PETUALANG →', 'Ikuti Jalan Lurus', '#4f46e5', 0, maxAniso, disposables, root, circleColliders);
  buildRoadSignpost(-21, 3.6, 'TAMAN BERMAIN CERIA ↓', 'Belok Selatan · Main & Mini-Game', '#ec4899', Math.PI, maxAniso, disposables, root, circleColliders);
  buildRoadSignpost(14, -3.5, 'JEMBATAN PELANGI →', 'Menuju Pantai & Pasar', '#0891b2', 0, maxAniso, disposables, root, circleColliders);
  buildRoadSignpost(60, -3.5, 'PASAR SAHABAT →', 'Jual Buah & Hitung Rupiah', '#d97706', 0, maxAniso, disposables, root, circleColliders);
  buildRoadSignpost(96, -3.5, 'KERAJAAN ILMU →', 'Istana, Lab & Ujian Akhir', '#7c3aed', 0, maxAniso, disposables, root, circleColliders);

  // =========================================================================
  // 1. DESA CERIA (x = -112, z = 0) — Rumah Ceria facing South (+Z)
  // =========================================================================
  regionGates.push(
    buildRegionGate('desa-ceria', 1, 'Desa Ceria', 'Awal Petualangan', '#0284c7', -112, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const rumahCeria = buildEnterableHouse(
    -112,
    -13,
    0,
    0xfffbeb,
    0xea580c,
    0xf59e0b,
    'RUMAH CERIA',
    'Masuk Ruangan [E]',
    '#ea580c',
    maxAniso,
    disposables,
    'house'
  );
  root.add(rumahCeria.group);
  boxColliders.push({ minX: -115.2, maxX: -108.8, minZ: -15.8, maxZ: -10.2 });
  const rumahDoorRing = makePortalRing(0x10b981, -112, -8.8, disposables);
  root.add(rumahDoorRing);
  doorTriggers.push({
    id: 'rumah-ceria',
    regionId: 'desa-ceria',
    label: 'Masuk Rumah Ceria',
    subtitle: 'Ruang Belajar & Kanvas',
    accentHex: '#EA580C',
    entryX: -112,
    entryZ: -8.8,
    radius: 2.2,
    returnX: -112,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: rumahDoorRing,
    doorLeafGroup: rumahCeria.doorLeafGroup,
  });

  // =========================================================================
  // 2. KEBUN AJAIB (x = -76, z = 0) — Enterable Pondok Kebun + Orchard + Well + Plots + Rabbit
  // =========================================================================
  regionGates.push(
    buildRegionGate('kebun-ajaib', 2, 'Kebun Ajaib', 'Petik Buah & Tanam Biji', '#16a34a', -76, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const pondokKebun = buildEnterableHouse(
    -76,
    -13,
    0,
    0xfefce8,
    0x16a34a,
    0x84cc16,
    'PONDOK KEBUN AJAIB',
    'Masuk Pondok [E]',
    '#16a34a',
    maxAniso,
    disposables,
    'cabin'
  );
  root.add(pondokKebun.group);
  boxColliders.push({ minX: -79.2, maxX: -72.8, minZ: -15.8, maxZ: -10.2 });
  const kebunDoorRing = makePortalRing(0x16a34a, -76, -8.8, disposables);
  root.add(kebunDoorRing);
  doorTriggers.push({
    id: 'pondok-kebun',
    regionId: 'kebun-ajaib',
    label: 'Masuk Pondok Kebun Ajaib',
    subtitle: 'Hitung Buah & Tumbuhan',
    accentHex: '#16A34A',
    entryX: -76,
    entryZ: -8.8,
    radius: 2.2,
    returnX: -76,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: kebunDoorRing,
    doorLeafGroup: pondokKebun.doorLeafGroup,
  });

  [
    { id: 'ow-orchard-1', x: -83, z: 7.5, label: 'Pohon Apel Kebun' },
    { id: 'ow-orchard-2', x: -70, z: 7.5, label: 'Pohon Jeruk Manis' },
  ].forEach((treeSpec, idx) => {
    const tg = new THREE.Group();
    tg.position.set(treeSpec.x, getWalkableHeight(treeSpec.x, treeSpec.z, 1), treeSpec.z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 8), trunkMat);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.65, 14, 12), leafMat);
    crown.position.y = 2.85;
    crown.castShadow = true;
    tg.add(trunk, crown);

    const detachableFruits: NonNullable<Grade1InteractiveNode['detachableFruits']> = [];
    for (let f = 0; f < 4; f++) {
      const angle = (f / 4) * Math.PI * 2;
      const isRotten = f === 3 && idx === 1;
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        isRotten ? rottenMat : goodAppleMat
      );
      fruit.position.set(Math.cos(angle) * 1.28, 2.2, Math.sin(angle) * 1.28);
      fruit.castShadow = true;
      tg.add(fruit);
      detachableFruits.push({ mesh: fruit, isRotten, picked: false });
    }

    const orb = makeNodeOrb(0xef4444, 4.7, disposables);
    tg.add(orb);
    root.add(tg);
    circleColliders.push({ x: treeSpec.x, z: treeSpec.z, radius: 0.65 });
    interactiveNodes.push({
      id: treeSpec.id,
      regionId: 'kebun-ajaib',
      category: 'fruit-tree',
      label: treeSpec.label,
      sublabel: 'Petik Buah Segar',
      x: treeSpec.x,
      z: treeSpec.z,
      radius: 2.7,
      detailText: 'Petik buah matang untuk dihitung dan dijual di Pasar Sahabat!',
      mesh: tg,
      statusMesh: orb,
      detachableFruits,
    });
  });

  // Sumur Kebun (-76, 8)
  const wellG = new THREE.Group();
  wellG.position.set(-76, getWalkableHeight(-76, 8, 1), 8);
  const wellRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.05, 0.95, 14),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
  );
  wellRim.position.y = 0.475;
  const wellWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 })
  );
  wellWater.position.y = 0.85;
  const wellOrb = makeNodeOrb(0x38bdf8, 1.9, disposables);
  wellG.add(wellRim, wellWater, wellOrb);
  root.add(wellG);
  circleColliders.push({ x: -76, z: 8, radius: 1.05 });
  interactiveNodes.push({
    id: 'ow-kebun-well',
    regionId: 'kebun-ajaib',
    category: 'water-well',
    label: 'Sumur Air Kebun',
    sublabel: 'Ambil Ember Air Segar',
    x: -76,
    z: 8,
    radius: 2.5,
    detailText: 'Ambil air untuk menyiram tanaman hingga mekar!',
    mesh: wellG,
    statusMesh: wellOrb,
  });

  // 2 Petak Tanaman (-82, 13.5) & (-71, 13.5)
  [
    { id: 'ow-plant-1', x: -82, z: 13.5, label: 'Petak Bunga Matahari' },
    { id: 'ow-plant-2', x: -71, z: 13.5, label: 'Petak Sayur Tomat' },
  ].forEach((ps) => {
    const pg = new THREE.Group();
    pg.position.set(ps.x, getWalkableHeight(ps.x, ps.z, 1), ps.z);
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.22, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 })
    );
    soil.position.y = 0.11;
    const stage0 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.6 })
    );
    stage0.position.y = 0.3;
    const stage1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 1.0, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 })
    );
    stage1.position.y = 0.68;
    stage1.visible = false;
    const stage2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.25 })
    );
    stage2.position.y = 1.15;
    stage2.visible = false;
    const pOrb = makeNodeOrb(0x22c55e, 1.9, disposables);
    pg.add(soil, stage0, stage1, stage2, pOrb);
    root.add(pg);
    interactiveNodes.push({
      id: ps.id,
      regionId: 'kebun-ajaib',
      category: 'plant-plot',
      label: ps.label,
      sublabel: 'Tanam -> Siram -> Mekar!',
      x: ps.x,
      z: ps.z,
      radius: 2.5,
      detailText: 'Tanam benih lalu siram dari sumur agar bunga mekar!',
      mesh: pg,
      statusMesh: pOrb,
      plantStage: 0,
      stageMeshes: [stage0, stage1, stage2],
    });
  });

  // Kelinci Jinak Kebun (-66, 12.5)
  const rabbitG = new THREE.Group();
  rabbitG.position.set(-66, getWalkableHeight(-66, 12.5, 1), 12.5);
  const rabBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
  );
  rabBody.position.y = 0.42;
  const rabHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
  );
  rabHead.position.set(0, 0.72, 0.3);
  const rabOrb = makeNodeOrb(0xf59e0b, 1.6, disposables);
  rabbitG.add(rabBody, rabHead, rabOrb);
  root.add(rabbitG);
  circleColliders.push({ x: -66, z: 12.5, radius: 0.7 });
  interactiveNodes.push({
    id: 'ow-kebun-kelinci',
    regionId: 'kebun-ajaib',
    category: 'animal-feed',
    label: 'Kelinci Jinak Kebun',
    sublabel: 'Beri Makan Wortel',
    x: -66,
    z: 12.5,
    radius: 2.5,
    detailText: 'Sayangi hewan dengan memberi makan sayur segar!',
    mesh: rabbitG,
    statusMesh: rabOrb,
  });

  // Kolam Ikan & Satwa Mini (-61, 10.5)
  const pondX = -61;
  const pondZ = 10.5;
  const pondY = getWalkableHeight(pondX, pondZ, 1);
  const pondGroup = new THREE.Group();
  pondGroup.position.set(pondX, pondY, pondZ);
  const pondRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.28, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 })
  );
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.y = 0.2;
  const pondWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.95, 1.95, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.88 })
  );
  pondWater.position.y = 0.14;
  const pondFishRefs: NonNullable<Grade1PlaygroundRuntimeRefs['pondFish']> = [];
  const fishColors = [0xf97316, 0xfacc15, 0xef4444];
  fishColors.forEach((fColor, fi) => {
    const fg = new THREE.Group();
    const fBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: fColor, roughness: 0.35 })
    );
    fBody.scale.set(0.7, 0.65, 1.5);
    const fTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.18, 4),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
    );
    fTail.rotation.x = Math.PI / 2;
    fTail.position.z = -0.22;
    fg.add(fBody, fTail);
    const angle = (fi / fishColors.length) * Math.PI * 2;
    fg.position.set(Math.cos(angle) * 0.9, 0.24, Math.sin(angle) * 0.9);
    pondGroup.add(fg);
    pondFishRefs.push({
      mesh: fg,
      centerX: 0,
      centerY: 0.24,
      centerZ: 0,
      radius: 0.78 + fi * 0.24,
      speed: 1.1 + fi * 0.25,
      phase: angle,
    });
  });
  const pondOrb = makeNodeOrb(0x0284c7, 1.75, disposables);
  pondGroup.add(pondRim, pondWater, pondOrb);
  root.add(pondGroup);
  circleColliders.push({ x: pondX, z: pondZ, radius: 2.15 });
  interactiveNodes.push({
    id: 'ow-kebun-kolam-ikan',
    regionId: 'kebun-ajaib',
    category: 'pond-fish',
    label: 'Kolam Ikan & Satwa Mini',
    sublabel: 'Beri Makan Ikan Hias',
    x: pondX,
    z: pondZ,
    radius: 3.1,
    detailText: 'Menaburkan pelet makanan ikan di Kolam Satwa Mini Kebun Ajaib!',
    mesh: pondGroup,
    statusMesh: pondOrb,
  });

  extraNpcs.push({
    id: 'g1-ow-pak-tani',
    name: 'Pak Tani Budi',
    role: 'Penjaga Kebun Ajaib',
    roleStyle: 'farmer',
    x: -72,
    z: 3.4,
    facingY: -0.6,
    greeting: 'Selamat datang di Kebun Ajaib! Ayo petik buah dan siram bunga!',
    story: 'Tumbuhan butuh air dan sinar matahari supaya tumbuh sehat.',
    trivia: {
      question: 'Bagian tumbuhan yang menyerap air dari dalam tanah adalah...',
      options: ['Akar', 'Bunga', 'Buah'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 100,
      explanation: 'Akar menyerap air dari dalam tanah.',
      hints: ['Tumbuh di dalam tanah.', 'Tugasnya menyerap air hujan.'],
    },
    colors: { skin: 0xd9a074, hair: 0x334155, shirt: 0xecfccb, vest: 0x15803d, pants: 0x78350f, scarf: 0xfbbf24, hat: 0xd97706 },
  });

  // =========================================================================
  // 3. SEKOLAH PETUALANG (x = -40, z = 0) — Sekolah, Perpustakaan & 1 Active Sanctuary
  // =========================================================================
  regionGates.push(
    buildRegionGate('sekolah-petualang', 3, 'Sekolah Petualang', 'Kelas, Perpus & Ibadah', '#4f46e5', -40, -3.8, maxAniso, disposables, root, circleColliders)
  );

  // Sekolah Nusantara (-40, -13)
  const sekolah = buildEnterableHouse(
    -40,
    -13,
    0,
    0xf8fafc,
    0xdc2626,
    0x0284c7,
    'SEKOLAH NUSANTARA',
    'Masuk Kelas [E]',
    '#0284c7',
    maxAniso,
    disposables,
    'school'
  );
  root.add(sekolah.group);
  boxColliders.push({ minX: -43.6, maxX: -36.4, minZ: -15.7, maxZ: -10.3 });
  const sekolahRing = makePortalRing(0x0284c7, -40, -8.8, disposables);
  root.add(sekolahRing);
  doorTriggers.push({
    id: 'sekolah-nusantara',
    regionId: 'sekolah-petualang',
    label: 'Masuk Sekolah Nusantara',
    subtitle: 'Kelas, Papan Kata & Hitung',
    accentHex: '#0284C7',
    entryX: -40,
    entryZ: -8.8,
    radius: 2.2,
    returnX: -40,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: sekolahRing,
    doorLeafGroup: sekolah.doorLeafGroup,
  });

  // Perpustakaan Ceria (-49, -12)
  const perpusKota = buildEnterableHouse(
    -49,
    -12,
    0,
    0xe0f2fe,
    0x0891b2,
    0xfbbf24,
    'PERPUSTAKAAN CERIA',
    'Masuk Ruangan [E]',
    '#0891b2',
    maxAniso,
    disposables,
    'house'
  );
  root.add(perpusKota.group);
  boxColliders.push({ minX: -52.2, maxX: -45.8, minZ: -14.8, maxZ: -9.2 });
  const perpusRing = makePortalRing(0x0891b2, -49, -7.8, disposables);
  root.add(perpusRing);
  doorTriggers.push({
    id: 'perpustakaan-ceria',
    regionId: 'sekolah-petualang',
    label: 'Masuk Perpustakaan Ceria',
    subtitle: 'Buku Cerita & Suku Kata',
    accentHex: '#0891B2',
    entryX: -49,
    entryZ: -7.8,
    radius: 2.2,
    returnX: -49,
    returnZ: -5.8,
    returnYaw: Math.PI,
    glowRing: perpusRing,
    doorLeafGroup: perpusKota.doorLeafGroup,
  });

  // Strictly Isolated Single-Religion Enterable Sanctuary at (-31, -12)
  const sanctuarySpec: Record<
    ReligionId,
    {
      interiorId: Grade1InteriorId;
      title: string;
      wall: number;
      roof: number;
      trim: number;
      accent: string;
      style: 'mosque' | 'church' | 'temple';
      sub: string;
    }
  > = {
    islam: {
      interiorId: 'masjid-cahaya',
      title: 'MASJID CAHAYA',
      wall: 0xffffff,
      roof: 0x059669,
      trim: 0xfbbf24,
      accent: '#0D9488',
      style: 'mosque',
      sub: 'Wudu & Basmalah',
    },
    kristen: {
      interiorId: 'gereja-damai',
      title: 'GEREJA DAMAI',
      wall: 0xf8fafc,
      roof: 0x4f46e5,
      trim: 0xfbbf24,
      accent: '#4F46E5',
      style: 'church',
      sub: 'Doa & Kasih Sesama',
    },
    katolik: {
      interiorId: 'gereja-damai',
      title: 'KAPEL KASIH',
      wall: 0xfef3c7,
      roof: 0x4338ca,
      trim: 0xfbbf24,
      accent: '#4F46E5',
      style: 'church',
      sub: 'Doa & Keluarga Rukun',
    },
    hindu: {
      interiorId: 'pura-agung',
      title: 'PURA AGUNG SARI',
      wall: 0xfef3c7,
      roof: 0xd97706,
      trim: 0xb45309,
      accent: '#D97706',
      style: 'temple',
      sub: 'Tri Hita Karana',
    },
    buddha: {
      interiorId: 'vihara-teratai',
      title: 'VIHARA TERATAI',
      wall: 0xfffbeb,
      roof: 0xca8a04,
      trim: 0xb45309,
      accent: '#CA8A04',
      style: 'temple',
      sub: 'Cinta Kasih Metta',
    },
    khonghucu: {
      interiorId: 'klenteng-harmoni',
      title: 'KLENTENG HARMONI',
      wall: 0xfef2f2,
      roof: 0xdc2626,
      trim: 0xf59e0b,
      accent: '#DC2626',
      style: 'temple',
      sub: 'Bakti Xiao & Jujur',
    },
  };
  const activeSanctuary = sanctuarySpec[religion];
  const sanctuaryHouse = buildEnterableHouse(
    -31,
    -12,
    0,
    activeSanctuary.wall,
    activeSanctuary.roof,
    activeSanctuary.trim,
    activeSanctuary.title,
    'Masuk Ruangan [E]',
    activeSanctuary.accent,
    maxAniso,
    disposables,
    activeSanctuary.style
  );
  root.add(sanctuaryHouse.group);
  boxColliders.push({ minX: -34.2, maxX: -27.8, minZ: -14.8, maxZ: -9.2 });
  const sancRing = makePortalRing(activeSanctuary.roof, -31, -7.8, disposables);
  root.add(sancRing);
  doorTriggers.push({
    id: activeSanctuary.interiorId,
    regionId: 'sekolah-petualang',
    label: `Masuk ${activeSanctuary.title}`,
    subtitle: activeSanctuary.sub,
    accentHex: activeSanctuary.accent,
    entryX: -31,
    entryZ: -7.8,
    radius: 2.2,
    returnX: -31,
    returnZ: -5.8,
    returnYaw: Math.PI,
    glowRing: sancRing,
    doorLeafGroup: sanctuaryHouse.doorLeafGroup,
  });

  // =========================================================================
  // BONUS HUB: TAMAN BERMAIN CERIA (x = -18, z = 28, connected at z=0..32)
  // Always Unlocked! Free Play (Ayunan, Perosotan, Jungkat-jungkit, Bola, Trampolin, Teman, Bangku) + 5 Mini-Games
  // =========================================================================
  const pgBanner = makeBanner(
    'TAMAN BERMAIN CERIA',
    'Main Bebas & 5 Mini-Game Edukatif',
    '#ec4899',
    5.8,
    1.35,
    maxAniso,
    disposables
  );
  pgBanner.position.set(-18, getWalkableHeight(-18, 12.5, 1) + 2.9, 12.5);
  root.add(pgBanner);

  // Soft pastel playground plaza mat at (-18, 28)
  const pgY = getWalkableHeight(-18, 28, 1);
  const pgPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(19.2, 19.6, 0.14, 36),
    new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.72 })
  );
  pgPlaza.position.set(-18, pgY + 0.04, 28);
  pgPlaza.receiveShadow = true;
  root.add(pgPlaza);

  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  disposables.push(pinkMat, yellowMat, blueMat, redMat, greenMat, frameMat, whiteMat);

  // 1) TRAMPOLIN PELANGI (-24, 22)
  const trX = -24;
  const trZ = 22;
  const trY = getWalkableHeight(trX, trZ, 1);
  const trGroup = new THREE.Group();
  trGroup.position.set(trX, trY, trZ);
  const trRim = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.36, 20), redMat);
  trRim.position.y = 0.24;
  const trPad = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.14, 20), yellowMat);
  trPad.position.y = 0.44;
  trGroup.add(trRim, trPad);
  root.add(trGroup);

  // 2) AYUNAN PELANGI (-26, 28) — Bisa Dinaiki & Duduk Berayun
  const swX = -26;
  const swZ = 28;
  const swY = getWalkableHeight(swX, swZ, 1);
  const swingGroup = new THREE.Group();
  swingGroup.position.set(swX, swY, swZ);
  [-1.35, 1.35].forEach((sx) => {
    const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 8), frameMat);
    legA.position.set(sx, 1.45, -0.55);
    legA.rotation.x = 0.22;
    const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 8), frameMat);
    legB.position.set(sx, 1.45, 0.55);
    legB.rotation.x = -0.22;
    swingGroup.add(legA, legB);
  });
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.1, 10), pinkMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.85;
  swingGroup.add(topBar);

  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 2.85, 0);
  [-0.5, 0.5].forEach((rx) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6), whiteMat);
    rope.position.set(rx, -1.0, 0);
    swingPivot.add(rope);
  });
  const swingSeat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.46), yellowMat);
  swingSeat.position.set(0, -2.02, 0);
  swingPivot.add(swingSeat);
  const swingOrb = makeNodeOrb(0x38bdf8, 3.25, disposables);
  swingGroup.add(swingPivot, swingOrb);
  root.add(swingGroup);
  circleColliders.push({ x: swX - 1.35, z: swZ, radius: 0.35 }, { x: swX + 1.35, z: swZ, radius: 0.35 });
  interactiveNodes.push({
    id: 'pg-swing-ride',
    regionId: 'taman-bermain',
    category: 'swing-ride',
    label: 'Naik Ayunan Pelangi',
    sublabel: 'Duduk & Berayun!',
    x: swX,
    z: swZ + 1.0,
    radius: 2.6,
    detailText: 'Duduk di ayunan, tekan W atau Lompat untuk mengayun lebih tinggi!',
    mesh: swingGroup,
    statusMesh: swingOrb,
  });

  // 3) JUNGKAT-JUNGKIT (-22, 34) — Bisa Dinaiki Bersama Teman
  const ssX = -22;
  const ssZ = 34;
  const ssY = getWalkableHeight(ssX, ssZ, 1);
  const ssGroup = new THREE.Group();
  ssGroup.position.set(ssX, ssY, ssZ);
  const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), blueMat);
  fulcrum.position.y = 0.36;
  fulcrum.rotation.y = Math.PI / 4;
  const seesawBeam = new THREE.Group();
  seesawBeam.position.y = 0.68;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.54), yellowMat);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.58), redMat);
  seatL.position.set(-1.6, 0.1, 0);
  const seatLAnchor = new THREE.Object3D();
  seatLAnchor.position.set(-1.6, 0.17, 0);
  const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.58), greenMat);
  seatR.position.set(1.6, 0.1, 0);
  const seatRAnchor = new THREE.Object3D();
  seatRAnchor.position.set(1.6, 0.17, 0);
  [-1.25, 1.25].forEach((hx) => {
    const handlePost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), frameMat);
    handlePost.position.set(hx, 0.28, 0);
    const handleGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 6), pinkMat);
    handleGrip.rotation.x = Math.PI / 2;
    handleGrip.position.set(hx, 0.48, 0);
    seesawBeam.add(handlePost, handleGrip);
  });
  seesawBeam.add(plank, seatL, seatLAnchor, seatR, seatRAnchor);
  const seesawOrb = makeNodeOrb(0x22c55e, 1.65, disposables);
  ssGroup.add(fulcrum, seesawBeam, seesawOrb);
  root.add(ssGroup);
  circleColliders.push({ x: ssX, z: ssZ, radius: 0.55 });

  // Seesaw companion buddy (stands nearby until hero mounts seatL, then sits opposite on seatR)
  const buddyStandX = ssX + 2.45;
  const buddyStandZ = ssZ + 0.35;
  const buddyStandY = getWalkableHeight(buddyStandX, buddyStandZ, 1);
  const seesawBuddyRig = createCartoonCharacter(
    { skin: 0xf1c29b, hair: 0x3b0764, shirt: 0xfdf2f8, vest: 0xf43f5e, pants: 0x1e293b, scarf: 0xfacc15 },
    { grade: 1, isNpc: true, hasBackpack: false }
  );
  seesawBuddyRig.root.scale.setScalar(0.85);
  seesawBuddyRig.root.position.set(buddyStandX, buddyStandY, buddyStandZ);
  seesawBuddyRig.root.rotation.y = -Math.PI * 0.5;
  root.add(seesawBuddyRig.root);

  interactiveNodes.push({
    id: 'pg-seesaw-ride',
    regionId: 'taman-bermain',
    category: 'seesaw-ride',
    label: 'Naik Jungkat-Jungkit',
    sublabel: 'Main Bersama Teman!',
    x: ssX - 1.55,
    z: ssZ + 0.65,
    radius: 2.55,
    detailText: 'Duduk di jungkat-jungkit dan tekan W/S atau Lompat untuk berjungkat!',
    mesh: ssGroup,
    statusMesh: seesawOrb,
  });

  // 4) PEROSOTAN INTERAKTIF (-12, 23) — Lengkap dengan Tangga Belakang & Peluncur Berpagar
  const slX = -12;
  const slZ = 23;
  const slY = getWalkableHeight(slX, slZ, 1);
  const slGroup = new THREE.Group();
  slGroup.position.set(slX, slY, slZ);
  const slDeck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 1.3), yellowMat);
  slDeck.position.set(0, 2.1, 0);
  slGroup.add(slDeck);
  [
    [-0.52, -0.52],
    [0.52, -0.52],
    [-0.52, 0.52],
    [0.52, 0.52],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.55, 8), redMat);
    post.position.set(px, 1.25, pz);
    slGroup.add(post);
  });
  // Back staircase steps climbing from z = -2.35 up to deck at z = -0.65 (climbable!)
  for (let stepIdx = 0; stepIdx < 5; stepIdx++) {
    const t = (stepIdx + 0.5) / 5;
    const stepY = 0.25 + t * 1.78;
    const stepZ = -2.25 + t * 1.55;
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.36), yellowMat);
    stepMesh.position.set(0, stepY, stepZ);
    stepMesh.castShadow = true;
    slGroup.add(stepMesh);
    boxColliders.push({
      minX: slX - 0.52,
      maxX: slX + 0.52,
      minZ: slZ + stepZ - 0.2,
      maxZ: slZ + stepZ + 0.2,
      topY: slY + stepY + 0.08,
      climbable: true,
    });
  }
  [-0.52, 0.52].forEach((sx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.45, 6), pinkMat);
    rail.position.set(sx, 1.35, -1.45);
    rail.rotation.x = 0.72;
    slGroup.add(rail);
  });
  // Sloped chute with safety side rails
  const chute = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 3.4), blueMat);
  chute.position.set(0, 1.12, 1.9);
  chute.rotation.x = 0.62;
  slGroup.add(chute);
  [-0.56, 0.56].forEach((rx) => {
    const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 3.4), yellowMat);
    cRail.position.set(rx, 1.25, 1.9);
    cRail.rotation.x = 0.62;
    slGroup.add(cRail);
  });
  const slOrb = makeNodeOrb(0xec4899, 2.95, disposables);
  slGroup.add(slOrb);
  root.add(slGroup);
  boxColliders.push({ minX: slX - 0.9, maxX: slX + 0.9, minZ: slZ - 0.9, maxZ: slZ + 0.9 });
  interactiveNodes.push({
    id: 'pg-slide-ride',
    regionId: 'taman-bermain',
    category: 'slide-ride',
    label: 'Naik Tangga & Perosotan',
    sublabel: 'Panjat lalu Meluncur!',
    x: slX,
    z: slZ - 2.4,
    radius: 2.45,
    detailText: 'Panjat tangga belakang perosotan lalu meluncur seru ke bawah!',
    mesh: slGroup,
    statusMesh: slOrb,
  });

  // 5) AREA BERMAIN BOLA (-12, 34) — Bola + Gawang Mini Interaktif
  const ballHomeX = -12.5;
  const ballHomeZ = 31.5;
  const ballY = getWalkableHeight(ballHomeX, ballHomeZ, 1) + 0.36;
  const soccerBallGroup = new THREE.Group();
  soccerBallGroup.position.set(ballHomeX, ballY, ballHomeZ);
  const soccerBallMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
  );
  soccerBallMesh.castShadow = true;
  soccerBallGroup.add(soccerBallMesh);
  root.add(soccerBallGroup);

  // Mini Soccer Goal at (-12.5, 37.5)
  const goalX = -12.5;
  const goalZ = 37.5;
  const goalY = getWalkableHeight(goalX, goalZ, 1);
  const goalG = new THREE.Group();
  goalG.position.set(goalX, goalY, goalZ);
  [-1.6, 1.6].forEach((gx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8), whiteMat);
    post.position.set(gx, 0.8, 0);
    goalG.add(post);
  });
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 8), whiteMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 1.6, 0);
  const netBack = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.5, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true })
  );
  netBack.position.set(0, 0.8, 0.75);
  goalG.add(crossbar, netBack);
  root.add(goalG);
  circleColliders.push({ x: goalX - 1.6, z: goalZ, radius: 0.2 }, { x: goalX + 1.6, z: goalZ, radius: 0.2 });

  const ballOrb = makeNodeOrb(0x22c55e, 1.25, disposables);
  soccerBallGroup.add(ballOrb);
  interactiveNodes.push({
    id: 'pg-soccer-ball',
    regionId: 'taman-bermain',
    category: 'soccer-ball',
    label: 'Tendang Bola ke Gawang!',
    sublabel: 'Area Bermain Bola',
    x: ballHomeX,
    z: ballHomeZ,
    radius: 2.3,
    detailText: 'Tendang bola ke arah gawang mini dan cetak gol!',
    mesh: soccerBallGroup,
    statusMesh: ballOrb,
  });

  // 6) AREA LOMPAT & RINTANGAN SEDERHANA (-20..-14, 18.8..21.5)
  const pgObstacles: NonNullable<Grade1PlaygroundRuntimeRefs['obstacles']> = [];
  const obsTrackBanner = makeBanner('LINTASAN LOMPAT & RINTANGAN', 'Lompati & Titi Baloknya!', '#ea580c', 3.4, 0.75, maxAniso, disposables);
  obsTrackBanner.position.set(-17.0, getWalkableHeight(-17.0, 18.3, 1) + 1.7, 18.3);
  root.add(obsTrackBanner);

  // Two jumpable hurdles
  [
    { id: 'pg-obs-hurdle-1', x: -20.2, z: 19.3, label: 'Rintangan Lompat 1' },
    { id: 'pg-obs-hurdle-2', x: -17.6, z: 19.3, label: 'Rintangan Lompat 2' },
  ].forEach((hd) => {
    const hy = getWalkableHeight(hd.x, hd.z, 1);
    const hg = new THREE.Group();
    hg.position.set(hd.x, hy, hd.z);
    [-0.55, 0.55].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 6), whiteMat);
      leg.position.set(px, 0.27, 0);
      hg.add(leg);
    });
    const barMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    disposables.push(barMat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.16), barMat);
    bar.position.y = 0.48;
    bar.castShadow = true;
    hg.add(bar);
    root.add(hg);
    pgObstacles.push({
      id: hd.id,
      kind: 'hurdle',
      x: hd.x,
      z: hd.z,
      radius: 1.15,
      label: hd.label,
      mesh: bar,
      completed: false,
    });
  });

  // Two colorful stepping pads
  [
    { id: 'pg-obs-pad-1', x: -15.2, z: 19.5, label: 'Bantalan Loncat 1', color: 0x22c55e },
    { id: 'pg-obs-pad-2', x: -14.8, z: 21.3, label: 'Bantalan Loncat 2', color: 0x0284c7 },
  ].forEach((sp) => {
    const sy = getWalkableHeight(sp.x, sp.z, 1);
    const sMat = new THREE.MeshStandardMaterial({ color: sp.color, roughness: 0.45 });
    disposables.push(sMat);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.2, 14), sMat);
    pad.position.set(sp.x, sy + 0.1, sp.z);
    pad.castShadow = true;
    root.add(pad);
    pgObstacles.push({
      id: sp.id,
      kind: 'stepping-pad',
      x: sp.x,
      z: sp.z,
      radius: 1.05,
      label: sp.label,
      mesh: pad,
      completed: false,
    });
  });

  // Elevated balance plank
  const beamY = getWalkableHeight(-17.4, 21.4, 1);
  const beamMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
  disposables.push(beamMat);
  const beamMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 0.55), beamMat);
  beamMesh.position.set(-17.4, beamY + 0.14, 21.4);
  beamMesh.castShadow = true;
  root.add(beamMesh);
  pgObstacles.push({
    id: 'pg-obs-beam',
    kind: 'balance-beam',
    x: -17.4,
    z: 21.4,
    radius: 1.65,
    label: 'Titian Keseimbangan',
    mesh: beamMesh,
    completed: false,
  });

  // Finish bell pad
  const finY = getWalkableHeight(-20.2, 21.4, 1);
  const finMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 });
  disposables.push(finMat);
  const finMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.18, 16), finMat);
  finMesh.position.set(-20.2, finY + 0.09, 21.4);
  root.add(finMesh);
  pgObstacles.push({
    id: 'pg-obs-finish',
    kind: 'finish-pad',
    x: -20.2,
    z: 21.4,
    radius: 1.15,
    label: 'Garis Finis Rintangan',
    mesh: finMesh,
    completed: false,
  });

  // 6b) PERMAINAN MENGUMPULKAN 6 BINTANG TAMAN
  const pgStarMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const pgHaloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  disposables.push(pgStarMat, pgHaloMat);
  const pgStarCoords: Array<[number, number]> = [
    [-23.5, 25.0],
    [-19.2, 24.5],
    [-15.2, 29.0],
    [-25.0, 32.5],
    [-14.5, 34.5],
    [-9.2, 26.5],
  ];
  const playgroundStars: NonNullable<Grade1PlaygroundRuntimeRefs['playgroundStars']> = pgStarCoords.map(([sx, sz], idx) => {
    const sy = getWalkableHeight(sx, sz, 1) + 1.05;
    const sg = new THREE.Group();
    sg.position.set(sx, sy, sz);
    const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), pgStarMat);
    starCore.castShadow = true;
    const starHalo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 18), pgHaloMat);
    sg.add(starCore, starHalo);
    root.add(sg);
    return {
      id: `pg-star-${idx + 1}`,
      index: idx + 1,
      x: sx,
      y: sy,
      z: sz,
      mesh: sg,
      collected: false,
    };
  });

  // 7) 5 BOOTH MINI-GAME EDUKATIF di Taman Bermain Ceria (curve around z=17..26 & x=-30..-6)
  const miniGameSpecs: Array<{
    gameId: Grade1PlaygroundGameId;
    title: string;
    sub: string;
    bgHex: string;
    colorHex: number;
    x: number;
    z: number;
  }> = [
    { gameId: 'math', title: 'MINI-GAME HITUNG', sub: 'Hitung Benda & Tambah', bgHex: '#059669', colorHex: 0x059669, x: -29, z: 21 },
    { gameId: 'indo', title: 'MINI-GAME KATA', sub: 'Susun Huruf & Kata', bgHex: '#0284c7', colorHex: 0x0284c7, x: -30, z: 29 },
    { gameId: 'color-shape', title: 'WARNA & BENTUK', sub: 'Cocokkan Bentuk Cerah', bgHex: '#9333ea', colorHex: 0x9333ea, x: -27, z: 37 },
    { gameId: 'motoric', title: 'LOMPAT MOTORIK', sub: 'Tangkas Lari & Lompat', bgHex: '#ea580c', colorHex: 0xea580c, x: -7, z: 22 },
    { gameId: 'logic', title: 'TEKA-TEKI LOGIKA', sub: 'Pola Gambar & Urutan', bgHex: '#db2777', colorHex: 0xdb2777, x: -6, z: 30 },
  ];

  miniGameSpecs.forEach((mg) => {
    const my = getWalkableHeight(mg.x, mg.z, 1);
    const bg = new THREE.Group();
    bg.position.set(mg.x, my, mg.z);
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.2, 0.9, 14),
      new THREE.MeshStandardMaterial({ color: mg.colorHex, roughness: 0.45 })
    );
    base.position.y = 0.45;
    const sign = makeBanner(mg.title, mg.sub, mg.bgHex, 2.6, 0.82, maxAniso, disposables);
    sign.position.set(0, 1.9, 0);
    const orb = makeNodeOrb(0xfbbf24, 2.75, disposables);
    bg.add(base, sign, orb);
    root.add(bg);
    circleColliders.push({ x: mg.x, z: mg.z, radius: 0.9 });
    interactiveNodes.push({
      id: `pg-mini-${mg.gameId}`,
      regionId: 'taman-bermain',
      category: 'playground-minigame',
      playgroundGameId: mg.gameId,
      label: `Main ${mg.title}`,
      sublabel: mg.sub,
      x: mg.x,
      z: mg.z,
      radius: 2.5,
      detailText: `Mainkan mini-game ${mg.sub} untuk meraih 3 bintang!`,
      mesh: bg,
      statusMesh: orb,
    });
  });

  // 7b) 5 WAHANA BARU GRADE 1: Komidi Putar Kecil, Terowongan Bermain, Kotak Pasir, Area Balok & Kolam Bola
  // Komidi Putar Kecil (-18.2, 28.0)
  const carX = -18.2;
  const carZ = 28.0;
  const carY = getWalkableHeight(carX, carZ, 1);
  const carRoot = new THREE.Group();
  carRoot.position.set(carX, carY, carZ);
  const carSpinGroup = new THREE.Group();
  const carBaseDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.22, 20), yellowMat);
  carBaseDisk.position.y = 0.12;
  const carPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.5, 12), redMat);
  carPole.position.y = 1.35;
  const carCanopy = new THREE.Mesh(new THREE.ConeGeometry(1.95, 0.85, 12), pinkMat);
  carCanopy.position.y = 2.65;
  carSpinGroup.add(carBaseDisk, carPole, carCanopy);
  const seatColors = [redMat, blueMat, greenMat, yellowMat];
  const carSeatAnchor = new THREE.Object3D();
  for (let si = 0; si < 4; si++) {
    const ang = (si / 4) * Math.PI * 2;
    const sx = Math.cos(ang) * 1.18;
    const sz = Math.sin(ang) * 1.18;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.25, 6), whiteMat);
    rod.position.set(sx, 1.25, sz);
    const pony = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.62), seatColors[si]);
    pony.position.set(sx, 0.62, sz);
    pony.rotation.y = Math.PI - ang;
    carSpinGroup.add(rod, pony);
    if (si === 0) {
      carSeatAnchor.position.set(sx, 0.79, sz);
      carSeatAnchor.rotation.y = Math.PI - ang;
      carSpinGroup.add(carSeatAnchor);
    }
  }
  const carOrb = makeNodeOrb(0xfacc15, 3.25, disposables);
  carRoot.add(carSpinGroup, carOrb);
  root.add(carRoot);
  circleColliders.push({ x: carX, z: carZ, radius: 0.45 });
  interactiveNodes.push({
    id: 'pg-carousel-ride',
    regionId: 'taman-bermain',
    category: 'carousel-ride',
    label: 'Naik Komidi Putar Kecil',
    sublabel: 'Duduk & Putar Ceria!',
    x: carX,
    z: carZ,
    radius: 2.65,
    detailText: 'Naik komidi putar warna-warni! Tekan W untuk memutar cepat, Lompat untuk turun.',
    mesh: carRoot,
    statusMesh: carOrb,
  });

  // Terowongan Bermain Pelangi (-18.0, 24.4)
  const tunX = -18.0;
  const tunZ = 24.4;
  const tunY = getWalkableHeight(tunX, tunZ, 1);
  const tunGroup = new THREE.Group();
  tunGroup.position.set(tunX, tunY, tunZ);
  const hoopColors = [redMat, yellowMat, greenMat, blueMat, pinkMat];
  hoopColors.forEach((hMat, hi) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 10, 18, Math.PI), hMat);
    hoop.position.set(0, 0.1, -0.9 + hi * 0.45);
    tunGroup.add(hoop);
  });
  root.add(tunGroup);
  circleColliders.push({ x: tunX - 0.98, z: tunZ, radius: 0.25 }, { x: tunX + 0.98, z: tunZ, radius: 0.25 });

  // Kotak Pasir (-23.2, 40.8)
  const sbX = -23.2;
  const sbZ = 40.8;
  const sbY = getWalkableHeight(sbX, sbZ, 1);
  const sbGroup = new THREE.Group();
  sbGroup.position.set(sbX, sbY, sbZ);
  const sbFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.28, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
  );
  sbFrame.position.y = 0.14;
  const sbSand = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.24, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.92 })
  );
  sbSand.position.y = 0.2;
  const castleStage1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.62, 0.45, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.88 })
  );
  castleStage1.position.set(0, 0.5, 0);
  const castleStage2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 })
  );
  castleStage2.position.set(0, 0.95, 0);
  castleStage2.visible = false;
  const sbBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10), redMat);
  sbBucket.position.set(0.85, 0.42, 0.4);
  const sbOrb = makeNodeOrb(0xf59e0b, 1.75, disposables);
  sbGroup.add(sbFrame, sbSand, castleStage1, castleStage2, sbBucket, sbOrb);
  root.add(sbGroup);
  boxColliders.push({ minX: sbX - 1.55, maxX: sbX + 1.55, minZ: sbZ - 1.2, maxZ: sbZ + 1.2 });
  interactiveNodes.push({
    id: 'pg-kotak-pasir',
    regionId: 'taman-bermain',
    category: 'sandbox-play',
    label: 'Main Kotak Pasir',
    sublabel: 'Bangun Istana Pasir!',
    x: sbX,
    z: sbZ,
    radius: 2.6,
    detailText: 'Aduk pasir dan bangun menara istana pasir bertingkat!',
    mesh: sbGroup,
    statusMesh: sbOrb,
    buildStage: 0,
    buildMeshes: [castleStage1, castleStage2],
  });

  // Area Balok Susun (-7.8, 36.8)
  const blX = -7.8;
  const blZ = 36.8;
  const blY = getWalkableHeight(blX, blZ, 1);
  const blGroup = new THREE.Group();
  blGroup.position.set(blX, blY, blZ);
  const blMat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 2.4), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.65 }));
  blMat.position.y = 0.05;
  const block1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.52, 0.65), redMat);
  block1.position.set(-0.35, 0.36, 0);
  const block2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.52, 0.6), blueMat);
  block2.position.set(0.35, 0.36, 0.1);
  const block3 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.55), yellowMat);
  block3.position.set(0, 0.88, 0.05);
  block3.visible = false;
  const block4 = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 4), greenMat);
  block4.position.set(0, 1.42, 0.05);
  block4.rotation.y = Math.PI / 4;
  block4.visible = false;
  const blOrb = makeNodeOrb(0x0284c7, 1.95, disposables);
  blGroup.add(blMat, block1, block2, block3, block4, blOrb);
  root.add(blGroup);
  circleColliders.push({ x: blX, z: blZ, radius: 0.85 });
  interactiveNodes.push({
    id: 'pg-area-balok',
    regionId: 'taman-bermain',
    category: 'block-area',
    label: 'Susun Menara Balok',
    sublabel: 'Area Balok ABC & Bentuk',
    x: blX,
    z: blZ,
    radius: 2.5,
    detailText: 'Susun balok warna-warni menjadi menara tinggi yang kokoh!',
    mesh: blGroup,
    statusMesh: blOrb,
    buildStage: 0,
    buildMeshes: [block3, block4],
  });

  // Area Mencocokkan Bentuk & Warna 3D di Taman Bermain (-11.6, 39.2)
  const scPgX = -11.6;
  const scPgZ = 39.2;
  const scPgY = getWalkableHeight(scPgX, scPgZ, 1);
  const scPgGroup = new THREE.Group();
  scPgGroup.position.set(scPgX, scPgY, scPgZ);
  const scPgPad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.55, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
  );
  scPgPad.position.y = 0.07;
  const scPgCube = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), redMat);
  scPgCube.position.set(-0.55, 0.4, 0);
  const scPgSphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), blueMat);
  scPgSphere.position.set(0, 0.42, -0.35);
  const scPgCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), yellowMat);
  scPgCone.position.set(0.55, 0.44, 0.12);
  const scPgOrb = makeNodeOrb(0x9333ea, 1.65, disposables);
  scPgGroup.add(scPgPad, scPgCube, scPgSphere, scPgCone, scPgOrb);
  root.add(scPgGroup);
  circleColliders.push({ x: scPgX, z: scPgZ, radius: 0.85 });
  interactiveNodes.push({
    id: 'pg-shape-color-pad',
    regionId: 'taman-bermain',
    category: 'shape-color-pad',
    label: 'Cocokkan Bentuk & Warna',
    sublabel: 'Kubus, Bola, Kerucut & Warna',
    x: scPgX,
    z: scPgZ,
    radius: 2.4,
    detailText: 'Mainkan aktivitas mencocokkan bentuk geometri & warna cerah di taman!',
    mesh: scPgGroup,
    statusMesh: scPgOrb,
  });

  // Kolam Bola Warna-Warni (-17.8, 41.2)
  const bpX = -17.8;
  const bpZ = 41.2;
  const bpY = getWalkableHeight(bpX, bpZ, 1);
  const bpGroup = new THREE.Group();
  bpGroup.position.set(bpX, bpY, bpZ);
  const bpRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.34, 12, 24), blueMat);
  bpRing.rotation.x = Math.PI / 2;
  bpRing.position.y = 0.3;
  const bpFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
  bpFloor.position.y = 0.08;
  bpGroup.add(bpRing, bpFloor);
  // Decorative colorful static floor balls
  const pitDecorSpecs = [
    [-0.9, -0.6, 0xef4444], [0.8, -0.7, 0xfacc15], [-0.4, 0.8, 0x22c55e],
    [0.9, 0.5, 0xec4899], [-1.1, 0.3, 0x38bdf8], [0.1, -1.1, 0xa855f7],
  ];
  pitDecorSpecs.forEach(([bx, bz, bCol]) => {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.35 }));
    bm.position.set(bx, 0.32, bz);
    bpGroup.add(bm);
  });
  const pitTargetsSpec = [
    { id: 'bp-ball-red', label: 'Bola Merah', hex: 0xef4444, ox: -0.65, oz: 0.15 },
    { id: 'bp-ball-yellow', label: 'Bola Kuning', hex: 0xfacc15, ox: 0.65, oz: -0.2 },
    { id: 'bp-ball-blue', label: 'Bola Biru', hex: 0x0284c7, ox: 0.15, oz: 0.72 },
    { id: 'bp-ball-green', label: 'Bola Hijau', hex: 0x22c55e, ox: -0.15, oz: -0.7 },
  ];
  const pitTargetBalls = pitTargetsSpec.map((tb) => {
    const ballM = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      new THREE.MeshStandardMaterial({ color: tb.hex, emissive: tb.hex, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    const wx = bpX + tb.ox;
    const wz = bpZ + tb.oz;
    const wy = bpY + 0.45;
    ballM.position.set(wx, wy, wz);
    root.add(ballM);
    return {
      id: tb.id,
      colorLabel: tb.label,
      colorHex: tb.hex,
      x: wx,
      y: wy,
      z: wz,
      mesh: ballM,
      collected: false,
    };
  });
  const bpOrb = makeNodeOrb(0xec4899, 1.9, disposables);
  bpGroup.add(bpOrb);
  root.add(bpGroup);
  interactiveNodes.push({
    id: 'pg-kolam-bola',
    regionId: 'taman-bermain',
    category: 'ball-pit',
    label: 'Main Kolam Bola Warna',
    sublabel: 'Kumpulkan 4 Bola Warna!',
    x: bpX,
    z: bpZ,
    radius: 2.6,
    detailText: 'Berjalanlah di dalam kolam bola untuk mengumpulkan 4 bola warna cerah!',
    mesh: bpGroup,
    statusMesh: bpOrb,
  });

  // 8) TEMAN BERMAIN PLAYGROUND INTERAKTIF (Budi, Nadia, Tono, Lina, Dina, Edo)
  extraNpcs.push(
    {
      id: 'g1-pg-budi',
      name: 'Budi',
      role: 'Teman Jungkat-Jungkit',
      roleStyle: 'student-friend',
      x: buddyStandX,
      z: buddyStandZ,
      facingY: -Math.PI * 0.5,
      greeting: 'Hai teman! Aku mau main jungkat-jungkit nih, tapi seru kalau ada temannya! Kamu mau main bareng aku?',
      story: 'Kalau kita berjungkat bersama dengan seimbang, rasanya naik-turun seperti terbang pelan!',
      trivia: {
        question: 'Saat bermain jungkat-jungkit berdua agar aman dan seru, kita harus...',
        options: ['Saling bergantian menjaga keseimbangan dan pegangan', 'Melompat mendadak saat teman masih di atas', 'Berdiri di ujung papan'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Berpegangan erat dan menjaga keseimbangan membuat jungkat-jungkit aman dimainkan berdua!',
      },
      colors: { skin: 0xf1c29b, hair: 0x3b0764, shirt: 0xfdf2f8, vest: 0xf43f5e, pants: 0x1e293b, scarf: 0xfacc15 },
    },
    {
      id: 'g1-pg-nadia',
      name: 'Nadia',
      role: 'Teman Bermain Ayunan',
      roleStyle: 'student-friend',
      x: swX + 2.45,
      z: swZ + 1.15,
      facingY: -1.1,
      greeting: 'Wah, ayunan pelanginya sejuk sekali! Mau bergantian naik ayunan denganku atau kuayunkan pelan?',
      story: 'Di taman bermain, kita antre bergantian naik ayunan dengan tertib sambil menghitung ayunan!',
      trivia: {
        question: 'Saat teman sedang duduk di ayunan, posisi kita yang paling aman adalah...',
        options: ['Menunggu di samping sambil menghitung ayunan', 'Berdiri tepat di depan ayunan yang bergerak', 'Menarik tali ayunan dengan keras'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Menunggu di samping menjaga keselamatan diri sendiri dan teman yang sedang berayun.',
      },
      colors: { skin: 0xf5cba7, hair: 0x1e1b4b, shirt: 0xfffbeb, vest: 0xa855f7, pants: 0x334155, scarf: 0x38bdf8 },
    },
    {
      id: 'g1-pg-tono',
      name: 'Tono',
      role: 'Teman Perosotan Ceria',
      roleStyle: 'student-friend',
      x: slX + 2.1,
      z: slZ - 2.15,
      facingY: -1.0,
      greeting: 'Ayo lomba panjat tangga perosotan lalu meluncur ke bawah! Siapa mau meluncur duluan?',
      story: 'Kita harus naik lewat tangga belakang satu per satu dan pastikan bagian bawah perosotan sudah kosong sebelum meluncur!',
      trivia: {
        question: 'Jalan yang benar untuk naik ke atas perosotan adalah...',
        options: ['Memanjat lewat tangga belakang dengan pegangan', 'Merangkak naik lewat papan peluncur', 'Mendorong teman di tangga'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Tangga belakang dibuat khusus agar anak-anak bisa naik dengan aman tanpa bertabrakan.',
      },
      colors: { skin: 0xd9a074, hair: 0x0f172a, shirt: 0xecfeff, vest: 0xf97316, pants: 0x1e293b, scarf: 0xfacc15 },
    },
    {
      id: 'g1-pg-lina',
      name: 'Lina',
      role: 'Ketua Kelompok Rintangan',
      roleStyle: 'student-friend',
      x: -10.8,
      z: 35.6,
      facingY: -0.9,
      greeting: 'Hai! Kami sedang main susun balok, rintangan lompat, dan permainan warna-bentuk! Mau ikut bermain bersama kelompok kami?',
      story: 'Bermain bersama teman melatih kerja sama, keseimbangan tubuh, dan mengenal bentuk-warna!',
      trivia: {
        question: 'Jika ada teman jatuh saat bermain rintangan di taman, kita sebaiknya...',
        options: ['Menolong dan menanyakan keadaannya dengan ramah', 'Menertawakan teman', 'Pura-pura tidak melihat'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Menolong teman adalah contoh sikap rukun dan peduli sesuai Pancasila.',
      },
      colors: { skin: 0xf1c29b, hair: 0x451a03, shirt: 0xf0fdf4, vest: 0x10b981, pants: 0x334155, scarf: 0xf43f5e },
    },
    {
      id: 'g1-pg-dina',
      name: 'Dina',
      role: 'Teman Bermain Taman',
      roleStyle: 'student-friend',
      x: -21.2,
      z: 26.2,
      facingY: 0.4,
      greeting: 'Hai! Ayo naik ayunan, komidi putar, kolam bola, atau coba 5 mini-game seru!',
      story: 'Istirahat sambil bermain membuat badan sehat dan hati gembira!',
      trivia: {
        question: 'Saat bermain ayunan bergantian bersama teman, sikap yang baik adalah...',
        options: ['Antre dengan sabar dan gembira', 'Mendorong teman agar cepat turun', 'Merebut tali ayunan'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Mengantre dengan sabar membuat semua teman senang bermain bersama.',
      },
      colors: { skin: 0xf1c29b, hair: 0x3b0764, shirt: 0xfdf2f8, vest: 0xec4899, pants: 0x334155, scarf: 0xfacc15 },
    },
    {
      id: 'g1-pg-edo',
      name: 'Edo',
      role: 'Teman Main Bola',
      roleStyle: 'student-friend',
      x: -14.8,
      z: 30.2,
      facingY: -0.6,
      greeting: 'Ayo tendang bolanya masuk ke gawang mini! Siapa cepat cetak gol?',
      story: 'Olahraga lari, lompat, dan sepak bola membuat kaki kita kuat!',
      trivia: {
        question: 'Sebelum bermain bola di taman, sebaiknya kita melakukan...',
        options: ['Pemanasan ringan dulu', 'Makan terlalu kenyang lalu lari', 'Tidak memakai alas kaki'],
        correctIndex: 0,
        rewardCoins: 15,
        rewardScore: 80,
        explanation: 'Pemanasan melindungi otot kita supaya tidak cedera.',
      },
      colors: { skin: 0xd9a074, hair: 0x0f172a, shirt: 0xf8fafc, vest: 0x0284c7, pants: 0x1e293b, scarf: 0x22c55e },
    }
  );

  // =========================================================================
  // 4. HUTAN MISTERI (x = 0, z = 0) — Enterable Pos Hutan + Safe Zone + Wolf + Flora
  // =========================================================================
  regionGates.push(
    buildRegionGate('hutan-misteri', 4, 'Hutan Misteri', 'Pos Hutan & Zona Aman', '#059669', 0, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const posHutan = buildEnterableHouse(
    0,
    -13,
    0,
    0xecfdf5,
    0x059669,
    0x34d399,
    'POS PENELITI HUTAN',
    'Masuk Pos [E]',
    '#059669',
    maxAniso,
    disposables,
    'cabin'
  );
  root.add(posHutan.group);
  boxColliders.push({ minX: -3.2, maxX: 3.2, minZ: -15.8, maxZ: -10.2 });
  const posHutanRing = makePortalRing(0x059669, 0, -8.8, disposables);
  root.add(posHutanRing);
  doorTriggers.push({
    id: 'pos-hutan',
    regionId: 'hutan-misteri',
    label: 'Masuk Pos Hutan Misteri',
    subtitle: 'Flora, Satwa & Pancaindra',
    accentHex: '#059669',
    entryX: 0,
    entryZ: -8.8,
    radius: 2.2,
    returnX: 0,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: posHutanRing,
    doorLeafGroup: posHutan.doorLeafGroup,
  });

  // Forest canopy flanking south & outer edges (clear of main road |z| < 4.5)
  const forestCoords: Array<[number, number]> = [
    [-9, 9],
    [9, 9],
    [-11, -11],
    [11, -11],
    [7, 17],
  ];
  forestCoords.forEach(([tx, tz]) => {
    const ty = getRawTerrainHeight(tx, tz, 1);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 2.8, 8), trunkMat);
    trunk.position.set(tx, ty + 1.4, tz);
    trunk.castShadow = true;
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 3.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 })
    );
    crown.position.set(tx, ty + 4.1, tz);
    crown.castShadow = true;
    root.add(trunk, crown);
    circleColliders.push({ x: tx, z: tz, radius: 0.72 });
  });

  // Safe Zone Circle (-5, 11)
  const szY = getWalkableHeight(-5, 11, 1);
  const safeRing = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.75, 28),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  safeRing.rotation.x = -Math.PI / 2;
  safeRing.position.set(-5, szY + 0.08, 11);
  root.add(safeRing);
  safeZones.push({ id: 'ow-hutan-safe', x: -5, z: 11, radius: 2.8, ringMesh: safeRing });

  // Patrolling Forest Wolf around (4, 14)
  const wolfG = new THREE.Group();
  const wx = 4;
  const wz = 14;
  wolfG.position.set(wx, getWalkableHeight(wx, wz, 1), wz);
  const wolfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
  const wolfBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.58, 1.3), wolfMat);
  wolfBody.position.y = 0.65;
  const wolfHead = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.56), wolfMat);
  wolfHead.position.set(0, 0.92, 0.72);
  const legParts: THREE.Object3D[] = [];
  [
    [-0.24, 0.42],
    [0.24, 0.42],
    [-0.24, -0.42],
    [0.24, -0.42],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), wolfMat);
    leg.position.set(lx, 0.23, lz);
    wolfG.add(leg);
    legParts.push(leg);
  });
  wolfG.add(wolfBody, wolfHead);
  root.add(wolfG);
  predators.push({
    group: wolfG,
    legParts,
    homeX: wx,
    homeZ: wz,
    x: wx,
    z: wz,
    yaw: 0,
    chasing: false,
    cooldown: 0,
  });

  // Forest Trash Sort (-2, 8.5)
  const forestTrashG = new THREE.Group();
  forestTrashG.position.set(-2, getWalkableHeight(-2, 8.5, 1), 8.5);
  const leafPile = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 })
  );
  leafPile.position.y = 0.3;
  const fOrb = makeNodeOrb(0x22c55e, 1.5, disposables);
  forestTrashG.add(leafPile, fOrb);
  root.add(forestTrashG);
  interactiveNodes.push({
    id: 'ow-hutan-sampah',
    regionId: 'hutan-misteri',
    category: 'trash-item',
    label: 'Bersihkan Hutan & Pilah Sampah',
    sublabel: 'Organik & Anorganik',
    x: -2,
    z: 8.5,
    radius: 2.5,
    isOrganic: true,
    detailText: 'Bersihkan sampah agar hutan tetap hijau dan asri!',
    mesh: forestTrashG,
    statusMesh: fOrb,
  });

  // =========================================================================
  // 5. PANTAI DAN LAUT (x = 42, z = 0) — Enterable Balai Pantai + Pier + Sailboat + Shape Plaza + PJOK
  // =========================================================================
  regionGates.push(
    buildRegionGate('pantai-dan-laut', 5, 'Pantai dan Laut', 'Balai Pantai, Dermaga & Warna', '#0891b2', 42, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const balaiPantai = buildEnterableHouse(
    42,
    -13,
    0,
    0xf0f9ff,
    0x0891b2,
    0x38bdf8,
    'BALAI PANTAI & WARNA',
    'Masuk Balai [E]',
    '#0891b2',
    maxAniso,
    disposables,
    'house'
  );
  root.add(balaiPantai.group);
  boxColliders.push({ minX: 38.8, maxX: 45.2, minZ: -15.8, maxZ: -10.2 });
  const pantaiDoorRing = makePortalRing(0x0891b2, 42, -8.8, disposables);
  root.add(pantaiDoorRing);
  doorTriggers.push({
    id: 'balai-pantai',
    regionId: 'pantai-dan-laut',
    label: 'Masuk Balai Pantai & Warna',
    subtitle: 'Warna Primer & Bangun 3D',
    accentHex: '#0891B2',
    entryX: 42,
    entryZ: -8.8,
    radius: 2.2,
    returnX: 42,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: pantaiDoorRing,
    doorLeafGroup: balaiPantai.doorLeafGroup,
  });

  const palmCoords: Array<[number, number]> = [
    [34, 10],
    [51, 9],
    [53, 14],
  ];
  palmCoords.forEach(([px, pz]) => {
    const py = getRawTerrainHeight(px, pz, 1);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 4.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
    );
    trunk.position.set(px, py + 2.1, pz);
    trunk.rotation.z = 0.08;
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 1.1, 7),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
    );
    crown.position.set(px - 0.16, py + 4.3, pz);
    root.add(trunk, crown);
    circleColliders.push({ x: px, z: pz, radius: 0.55 });
  });

  // Playable Wooden Pier over GRADE1_PIER (x: 40..46, z: 20..36)
  const pierW = GRADE1_PIER.maxX - GRADE1_PIER.minX;
  const pierL = GRADE1_PIER.maxZ - GRADE1_PIER.minZ;
  const pierCenterX = (GRADE1_PIER.minX + GRADE1_PIER.maxX) / 2;
  const pierCenterZ = (GRADE1_PIER.minZ + GRADE1_PIER.maxZ) / 2;
  const pierDeckMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(pierW, 0.24, pierL), pierDeckMat);
  pierDeck.position.set(pierCenterX, GRADE1_PIER.deckHeight - 0.12, pierCenterZ);
  pierDeck.receiveShadow = true;
  root.add(pierDeck);
  for (let pz = GRADE1_PIER.minZ + 1; pz <= GRADE1_PIER.maxZ - 0.5; pz += 3.5) {
    [GRADE1_PIER.minX + 0.3, GRADE1_PIER.maxX - 0.3].forEach((px) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.4, 8), trunkMat);
      piling.position.set(px, GRADE1_PIER.deckHeight - 0.45, pz);
      root.add(piling);
    });
  }

  // Nusantara Sailboat beside Pier at (50, 32)
  const boatG = new THREE.Group();
  boatG.position.set(50, -0.05, 32);
  boatG.rotation.y = 0.4;
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.75, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
  );
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), trunkMat);
  mast.position.y = 1.8;
  const sail = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.1, 1.9),
    whiteMat
  );
  sail.position.set(0, 2.1, -0.2);
  boatG.add(hull, mast, sail);
  root.add(boatG);

  // Shape & Color Sorting Plaza at Pantai (37, 8)
  const shapePlazaG = new THREE.Group();
  shapePlazaG.position.set(37, getWalkableHeight(37, 8, 1), 8);
  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.85, 0.16, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 })
  );
  padBase.position.y = 0.08;
  const redCube = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), redMat);
  redCube.position.set(-0.65, 0.48, 0);
  const blueSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), blueMat);
  blueSphere.position.set(0, 0.52, -0.45);
  const yellowCone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.75, 4), yellowMat);
  yellowCone.position.set(0.65, 0.54, 0.15);
  const shapeOrb = makeNodeOrb(0x0891b2, 1.75, disposables);
  shapePlazaG.add(padBase, redCube, blueSphere, yellowCone, shapeOrb);
  root.add(shapePlazaG);
  circleColliders.push({ x: 37, z: 8, radius: 1.15 });
  interactiveNodes.push({
    id: 'ow-pantai-shape-color',
    regionId: 'pantai-dan-laut',
    category: 'shape-color-pad',
    label: 'Plaza Bentuk & Warna',
    sublabel: 'Kelompokkan Warna & Bangun 3D',
    x: 37,
    z: 8,
    radius: 2.8,
    detailText: 'Mainkan aktivitas Lingkaran, Segitiga, Persegi, dan Warna!',
    mesh: shapePlazaG,
    statusMesh: shapeOrb,
  });

  // PJOK Beach Exercise Mat at Pantai (49, 8)
  const pjokG = new THREE.Group();
  pjokG.position.set(49, getWalkableHeight(49, 8, 1), 8);
  const matExercise = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.1, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 })
  );
  matExercise.position.y = 0.05;
  const pjokOrb = makeNodeOrb(0xf97316, 1.65, disposables);
  pjokG.add(matExercise, pjokOrb);
  root.add(pjokG);
  interactiveNodes.push({
    id: 'ow-pantai-pjok',
    regionId: 'pantai-dan-laut',
    category: 'pjok-coach',
    label: 'Arena Senam Pantai',
    sublabel: 'Gerak Sehat 3D Bersama Karakter',
    x: 49,
    z: 8,
    radius: 2.5,
    detailText: 'Ikuti gerakan Lompat Bintang dan Peregangan Tangan!',
    mesh: pjokG,
    statusMesh: pjokOrb,
  });

  extraNpcs.push({
    id: 'g1-ow-nelayan-rio',
    name: 'Pak Rio',
    role: 'Pemandu Pantai & Dermaga',
    roleStyle: 'sailor',
    x: 43,
    z: 16,
    facingY: Math.PI,
    greeting: 'Sejuknya angin laut! Jalanlah ke ujung Dermaga Kayu atau Balai Pantai!',
    story: 'Menjaga pantai bersih dari sampah plastik menyelamatkan penyu dan ikan.',
    trivia: {
      question: 'Benda di pantai yang berbentuk bangun ruang BOLA adalah...',
      options: ['Bola pantai bulat', 'Kotak kayu persegi', 'Topi kerucut'],
      correctIndex: 0,
      rewardCoins: 20,
      rewardScore: 100,
      explanation: 'Bola pantai berbentuk bulat sempurna.',
      hints: ['Bentuknya melengkung mulus.', 'Biasa dipantulkan di pantai.'],
    },
    colors: { skin: 0xd9a074, hair: 0x1e293b, shirt: 0xffffff, vest: 0x0891b2, pants: 0x0f172a, scarf: 0xf97316 },
  });

  // =========================================================================
  // 6. PASAR SAHABAT (x = 78, z = 0) — Enterable Market Hall + Rupiah Counter
  // =========================================================================
  regionGates.push(
    buildRegionGate('pasar-sahabat', 6, 'Pasar Sahabat', 'Jual Beli & Koin Rupiah', '#d97706', 78, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const pasar = buildEnterableHouse(
    78,
    -13,
    0,
    0xfef3c7,
    0xd97706,
    0xb45309,
    'PASAR SAHABAT',
    'Masuk Pasar [E]',
    '#d97706',
    maxAniso,
    disposables,
    'market'
  );
  root.add(pasar.group);
  boxColliders.push({ minX: 74.4, maxX: 81.6, minZ: -16.2, maxZ: -9.8 });
  const pasarRing = makePortalRing(0xd97706, 78, -8.8, disposables);
  root.add(pasarRing);
  doorTriggers.push({
    id: 'pasar-sahabat',
    regionId: 'pasar-sahabat',
    label: 'Masuk Pasar Sahabat',
    subtitle: 'Jual Buah & Belanja Rupiah',
    accentHex: '#D97706',
    entryX: 78,
    entryZ: -8.8,
    radius: 2.3,
    returnX: 78,
    returnZ: -6.8,
    returnYaw: Math.PI,
    glowRing: pasarRing,
    doorLeafGroup: pasar.doorLeafGroup,
  });

  // Outdoor Pasar Rupiah Counter (78, 8.5)
  const marketG = new THREE.Group();
  marketG.position.set(78, getWalkableHeight(78, 8.5, 1), 8.5);
  const mTable = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.9, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 })
  );
  mTable.position.y = 0.45;
  const mCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 1.6), redMat);
  mCanopy.position.y = 2.3;
  const mOrb = makeNodeOrb(0xfbbf24, 2.9, disposables);
  marketG.add(mTable, mCanopy, mOrb);
  root.add(marketG);
  boxColliders.push({ minX: 76.6, maxX: 79.4, minZ: 7.7, maxZ: 9.3 });
  interactiveNodes.push({
    id: 'ow-pasar-shop',
    regionId: 'pasar-sahabat',
    category: 'market-shop',
    label: 'Kedai Koin Rupiah',
    sublabel: 'Berbelanja & Hitung Kembalian',
    x: 78,
    z: 8.5,
    radius: 2.6,
    detailText: 'Jual buah dan belanja perlengkapan sekolah dengan koin Rupiah!',
    mesh: marketG,
    statusMesh: mOrb,
  });

  // =========================================================================
  // 7. KERAJAAN ILMU (x = 114, z = 0) — Istana + Lab Ilmuwan Wing + Royal Exam Pedestal
  // =========================================================================
  regionGates.push(
    buildRegionGate('kerajaan-ilmu', 7, 'Kerajaan Ilmu', 'Istana, Lab Sains & Ujian Akhir', '#7c3aed', 110, -3.8, maxAniso, disposables, root, circleColliders)
  );
  const istana = buildEnterableHouse(
    118,
    -13,
    0,
    0xfaf5ff,
    0x7c3aed,
    0xfbbf24,
    'KERAJAAN ILMU',
    'Masuk Istana [E]',
    '#7c3aed',
    maxAniso,
    disposables,
    'castle'
  );
  root.add(istana.group);
  boxColliders.push({ minX: 114.0, maxX: 122.0, minZ: -16.6, maxZ: -9.4 });
  const istanaRing = makePortalRing(0x7c3aed, 118, -8.2, disposables);
  root.add(istanaRing);
  doorTriggers.push({
    id: 'kerajaan-ilmu',
    regionId: 'kerajaan-ilmu',
    label: 'Masuk Istana Kerajaan Ilmu',
    subtitle: 'Galeri Karya & Ujian Akhir',
    accentHex: '#7C3AED',
    entryX: 118,
    entryZ: -8.2,
    radius: 2.4,
    returnX: 118,
    returnZ: -6.2,
    returnYaw: Math.PI,
    glowRing: istanaRing,
    doorLeafGroup: istana.doorLeafGroup,
  });

  // Lab Ilmuwan Muda wing inside Kerajaan Ilmu (106, -13)
  const labBuilding = buildEnterableHouse(
    106,
    -13,
    0,
    0xf8fafc,
    0x0d9488,
    0x38bdf8,
    'LAB ILMUWAN MUDA',
    'Masuk Lab [E]',
    '#0d9488',
    maxAniso,
    disposables,
    'lab'
  );
  root.add(labBuilding.group);
  boxColliders.push({ minX: 102.6, maxX: 109.4, minZ: -16.0, maxZ: -10.0 });
  const labRing = makePortalRing(0x0d9488, 106, -8.4, disposables);
  root.add(labRing);
  doorTriggers.push({
    id: 'laboratorium-ilmuwan',
    regionId: 'kerajaan-ilmu',
    label: 'Masuk Lab Ilmuwan Muda',
    subtitle: 'Eksperimen Sains & Kubus 3D',
    accentHex: '#0D9488',
    entryX: 106,
    entryZ: -8.4,
    radius: 2.2,
    returnX: 106,
    returnZ: -6.2,
    returnYaw: Math.PI,
    glowRing: labRing,
    doorLeafGroup: labBuilding.doorLeafGroup,
  });

  // Outdoor Royal Exam Pedestal at (114, 8)
  const throneExG = new THREE.Group();
  throneExG.position.set(114, getWalkableHeight(114, 8, 1), 8);
  const tBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.4, 0.45, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 })
  );
  tBase.position.y = 0.225;
  const tPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.5, 1.0, 10),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 })
  );
  tPillar.position.y = 0.85;
  const tOrb = makeNodeOrb(0xfbbf24, 2.0, disposables);
  throneExG.add(tBase, tPillar, tOrb);
  root.add(throneExG);
  circleColliders.push({ x: 114, z: 8, radius: 1.1 });
  interactiveNodes.push({
    id: 'ow-kerajaan-exam',
    regionId: 'kerajaan-ilmu',
    category: 'exam-throne',
    label: 'Gerbang Ujian Akhir Kelas 1',
    sublabel: 'Kuis Gabungan Seluruh Mapel',
    x: 114,
    z: 8,
    radius: 2.6,
    detailText: 'Tekan Aksi untuk mengikuti Ujian Akhir Gabungan Kelas 1!',
    mesh: throneExG,
    statusMesh: tOrb,
  });

  // =========================================================================
  // OUTDOOR BENCHES ("Duduk" system works across Desa, Sekolah, Taman Bermain, Pantai)
  // =========================================================================
  const parkBenchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const parkLegMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  disposables.push(parkBenchMat, parkLegMat);

  const benchSpecs: Array<{
    id: string;
    label: string;
    x: number;
    z: number;
    yaw: number;
  }> = [
    { id: 'ext-bench-desa', label: 'Bangku Desa Ceria', x: -106, z: -5.5, yaw: 0 },
    { id: 'ext-bench-sekolah', label: 'Bangku Sekolah Petualang', x: -45, z: 5.5, yaw: Math.PI },
    { id: 'ext-bench-taman-1', label: 'Bangku Istirahat Taman 1', x: -24, z: 16.5, yaw: 0.35 },
    { id: 'ext-bench-taman-2', label: 'Bangku Istirahat Taman 2', x: -12, z: 16.5, yaw: -0.35 },
    { id: 'ext-bench-pantai', label: 'Bangku Pantai & Laut', x: 47, z: 15, yaw: -0.4 },
  ];

  benchSpecs.forEach((bs) => {
    const by = getWalkableHeight(bs.x, bs.z, 1);
    const bg = new THREE.Group();
    bg.position.set(bs.x, by, bs.z);
    bg.rotation.y = bs.yaw;

    const seatPlank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.68), parkBenchMat);
    seatPlank.position.y = 0.42;
    seatPlank.castShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.44, 0.1), parkBenchMat);
    backRest.position.set(0, 0.72, -0.29);
    backRest.castShadow = true;
    [-0.78, 0.78].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.6), parkLegMat);
      leg.position.set(lx, 0.21, 0);
      bg.add(leg);
    });
    root.add(bg);
    boxColliders.push({
      minX: bs.x - 1.05,
      maxX: bs.x + 1.05,
      minZ: bs.z - 0.42,
      maxZ: bs.z + 0.42,
      cx: bs.x,
      cz: bs.z,
      halfW: 1.05,
      halfD: 0.42,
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

  // =========================================================================
  // CLIMBABLE STEPPED ROCKS, WOODEN STAIRS/DECK & SOLID FENCES (GRADE 1 PHYSICS)
  // =========================================================================
  const climbRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const stepWoodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const fenceWoodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
  disposables.push(climbRockMat, stepWoodMat, fenceWoodMat);

  // 1) Batu Undak Desa Ceria (-122, -7.5) — 3 tiered climbable flat rocks
  const rockTiers: Array<{ x: number; z: number; r: number; h: number }> = [
    { x: -120.5, z: -7.5, r: 1.05, h: 0.45 },
    { x: -122.2, z: -7.5, r: 1.1, h: 0.92 },
    { x: -124.0, z: -7.5, r: 1.2, h: 1.4 },
  ];
  rockTiers.forEach((rt) => {
    const baseY = getRawTerrainHeight(rt.x, rt.z, 1);
    const rock = new THREE.Mesh(
      new THREE.CylinderGeometry(rt.r * 0.88, rt.r, rt.h, 8),
      climbRockMat
    );
    rock.position.set(rt.x, baseY + rt.h / 2, rt.z);
    rock.castShadow = true;
    rock.receiveShadow = true;
    root.add(rock);
    circleColliders.push({
      x: rt.x,
      z: rt.z,
      radius: rt.r * 0.92,
      topY: baseY + rt.h,
      climbable: true,
    });
  });

  // 2) Tangga & Dek Pandang Kebun Ajaib (-66, -7.5)
  const deckBaseX = -65.5;
  const deckBaseZ = -8.2;
  const deckGroundY = getRawTerrainHeight(deckBaseX, deckBaseZ, 1);
  [0, 1, 2].forEach((stepIdx) => {
    const h = (stepIdx + 1) * 0.36;
    const sz = deckBaseZ + 2.2 - stepIdx * 0.75;
    const stepM = new THREE.Mesh(new THREE.BoxGeometry(1.9, h, 0.72), stepWoodMat);
    stepM.position.set(deckBaseX, deckGroundY + h / 2, sz);
    stepM.castShadow = true;
    stepM.receiveShadow = true;
    root.add(stepM);
    boxColliders.push({
      minX: deckBaseX - 0.95,
      maxX: deckBaseX + 0.95,
      minZ: sz - 0.36,
      maxZ: sz + 0.36,
      topY: deckGroundY + h,
      climbable: true,
    });
  });
  const topDeckH = 1.15;
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, topDeckH, 2.2), stepWoodMat);
  topDeck.position.set(deckBaseX, deckGroundY + topDeckH / 2, deckBaseZ - 0.65);
  topDeck.castShadow = true;
  topDeck.receiveShadow = true;
  root.add(topDeck);
  boxColliders.push({
    minX: deckBaseX - 1.3,
    maxX: deckBaseX + 1.3,
    minZ: deckBaseZ - 1.75,
    maxZ: deckBaseZ + 0.45,
    topY: deckGroundY + topDeckH,
    climbable: true,
  });

  // 3) Batu Karang Pantai Climbable (35, 16)
  [
    { x: 35.0, z: 15.2, r: 0.95, h: 0.45 },
    { x: 34.4, z: 17.0, r: 1.05, h: 0.9 },
  ].forEach((cr) => {
    const cy = getRawTerrainHeight(cr.x, cr.z, 1);
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(cr.r * 0.85, cr.r, cr.h, 7), climbRockMat);
    cm.position.set(cr.x, cy + cr.h / 2, cr.z);
    cm.castShadow = true;
    cm.receiveShadow = true;
    root.add(cm);
    circleColliders.push({
      x: cr.x,
      z: cr.z,
      radius: cr.r * 0.9,
      topY: cy + cr.h,
      climbable: true,
    });
  });

  // 4) Pagar Kayu Padat di Tepian Desa Ceria & Taman Kebun (Non-climbable solid fences)
  [
    { x: -120.5, z: -12.5, len: 5.5 },
    { x: -103.5, z: -12.5, len: 5.5 },
    { x: -85.0, z: -12.5, len: 5.0 },
  ].forEach((fn) => {
    const fy = getRawTerrainHeight(fn.x, fn.z, 1);
    const fg = new THREE.Group();
    fg.position.set(fn.x, fy, fn.z);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(fn.len, 0.12, 0.14), fenceWoodMat);
    railTop.position.y = 0.78;
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(fn.len, 0.12, 0.14), fenceWoodMat);
    railBot.position.y = 0.4;
    fg.add(railTop, railBot);
    for (let px = -fn.len / 2 + 0.2; px <= fn.len / 2 - 0.15; px += 1.25) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.98, 0.18), fenceWoodMat);
      post.position.set(px, 0.49, 0);
      post.castShadow = true;
      fg.add(post);
    }
    root.add(fg);
    boxColliders.push({
      minX: fn.x - fn.len / 2,
      maxX: fn.x + fn.len / 2,
      minZ: fn.z - 0.22,
      maxZ: fn.z + 0.22,
    });
  });

  return {
    root,
    doorTriggers,
    interactiveNodes,
    exteriorSeats,
    predators,
    safeZones,
    extraNpcs,
    regionGates,
    playground: {
      trampoline: { x: trX, z: trZ, radius: 1.55, padMesh: trPad, bounceAnim: 0 },
      swingPivot,
      swingSeat,
      swingPos: { x: swX, z: swZ },
      seesawBeam,
      seesaw: {
        x: ssX,
        z: ssZ,
        y: ssY,
        seatLOffsetX: -1.6,
        seatROffsetX: 1.6,
        seatLAnchor,
        seatRAnchor,
        buddyRig: seesawBuddyRig,
        buddyNpcId: 'g1-pg-budi',
        buddyStandingPos: { x: buddyStandX, y: buddyStandY, z: buddyStandZ },
      },
      slideClimbStart: { x: slX, y: slY, z: slZ - 2.35 },
      slideClimbTop: { x: slX, y: slY + 2.18, z: slZ - 0.15 },
      slideStart: { x: slX, y: slY + 2.22, z: slZ + 0.35 },
      slideEnd: { x: slX, y: slY, z: slZ + 3.55 },
      carousel: {
        x: carX,
        z: carZ,
        y: carY,
        radius: 1.85,
        seatRadius: 1.18,
        spinGroup: carSpinGroup,
        seatAnchor: carSeatAnchor,
        speed: 0.65,
      },
      tunnel: {
        x: tunX,
        z: tunZ,
        radius: 1.15,
        passed: false,
        cooldown: 0,
      },
      ballPit: {
        x: bpX,
        z: bpZ,
        balls: pitTargetBalls,
        respawnTimer: 0,
      },
      pondFish: pondFishRefs,
      obstacles: pgObstacles,
      playgroundStars,
      soccerBall: {
        mesh: soccerBallGroup,
        homeX: ballHomeX,
        homeZ: ballHomeZ,
        x: ballHomeX,
        y: ballY,
        z: ballHomeZ,
        vx: 0,
        vz: 0,
        goalCenterX: goalX,
        goalCenterZ: goalZ + 0.2,
        goalHalfWidth: 1.5,
        goalCooldown: 0,
      },
    },
    boxColliders,
    circleColliders,
    disposables,
  };
}
