import * as THREE from 'three';
import { createCartoonCharacter, createLabelCanvasTexture } from './models';
import {
  BoxCollider,
  CircleCollider,
  getPlaygroundAnchor,
  getRoadCenterZ,
  getRoadTangentYaw,
  getStationCoords,
  getWalkableHeight,
} from './terrain';
import { Grade1InteractiveNode } from './grade1WorldBuilders';
import { Grade1SeatSpot } from './characterAnimation';
import { Grade1PlaygroundGameId } from './grade1SubjectWorlds';
import {
  buildEnterableHouse,
  Grade1DoorTrigger,
  Grade1PlaygroundRuntimeRefs,
  makePortalRing,
} from './grade1OpenWorldLayout';
import { GRADE2_LOCATIONS } from './grade2World';
import { GRADE3_LOCATIONS } from './grade3World';
import { GRADE4_LOCATIONS } from './grade4World';
import { GRADE5_LOCATIONS } from './grade5World';
import { GRADE6_LOCATIONS } from './grade6World';

export interface LinearGateVisual {
  bab: number;
  x: number;
  z: number;
  leftPillar: THREE.Mesh;
  rightPillar: THREE.Mesh;
  beaconOrb: THREE.Mesh;
  statusSign: THREE.Mesh;
  ringMesh: THREE.Mesh;
}

export interface LinearRoadExtrasRuntime {
  root: THREE.Group;
  regionGates: LinearGateVisual[];
  doorTriggers: Grade1DoorTrigger[];
  interactiveNodes: Grade1InteractiveNode[];
  exteriorSeats: Grade1SeatSpot[];
  playground: Grade1PlaygroundRuntimeRefs;
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
}

interface GradeHubTheme {
  hubTitle: string;
  hubSubtitle: string;
  signTitle: string;
  signSub: string;
  accentHex: string;
  plazaHex: number;
  primaryHex: number;
  secondaryHex: number;
  accentMatHex: number;
  frameHex: number;
  gateColorHex: number;
}

const HUB_THEME_BY_GRADE: Record<2 | 3 | 4 | 5 | 6, GradeHubTheme> = {
  2: {
    hubTitle: 'TAMAN PETUALANGAN DESA',
    hubSubtitle: 'Rumah Pohon, Jembatan Tali, Kotak Pasir & Panen Buah',
    signTitle: 'TAMAN DESA ↓',
    signSub: 'Belok Selatan · Bermain & Belajar',
    accentHex: '#059669',
    plazaHex: 0xecfdf5,
    primaryHex: 0x16a34a,
    secondaryHex: 0xf59e0b,
    accentMatHex: 0x0284c7,
    frameHex: 0x78350f,
    gateColorHex: 0x059669,
  },
  3: {
    hubTitle: 'HUTAN KETANGKASAN',
    hubSubtitle: 'Jembatan Gantung, Menara Tali, Target & Relik Rimba',
    signTitle: 'HUTAN KETANGKASAN ↓',
    signSub: 'Jalur Rimba · Latihan Penjelajah',
    accentHex: '#0d9488',
    plazaHex: 0xd1fae5,
    primaryHex: 0x047857,
    secondaryHex: 0xd97706,
    accentMatHex: 0x0891b2,
    frameHex: 0x5c3415,
    gateColorHex: 0x0d9488,
  },
  4: {
    hubTitle: 'ARENA EKSPEDISI',
    hubSubtitle: 'Dinding Panjat, Rintangan Bergerak, Tuas Gerbang & Labirin',
    signTitle: 'ARENA EKSPEDISI ↓',
    signSub: 'Belok Selatan · Tantangan Navigator',
    accentHex: '#0284c7',
    plazaHex: 0xe0f2fe,
    primaryHex: 0x0284c7,
    secondaryHex: 0xf59e0b,
    accentMatHex: 0x06b6d4,
    frameHex: 0x1e3a8a,
    gateColorHex: 0x0284c7,
  },
  5: {
    hubTitle: 'ARENA STRATEGI & INOVASI',
    hubSubtitle: 'Labirin Energi, Robot Mini, Bola Target & Urutan 1-2-3',
    signTitle: 'ARENA INOVASI ↓',
    signSub: 'Jalur Riset · Uji Logika & Gerak',
    accentHex: '#4f46e5',
    plazaHex: 0xeef2ff,
    primaryHex: 0x4f46e5,
    secondaryHex: 0x0ea5e9,
    accentMatHex: 0x10b981,
    frameHex: 0x334155,
    gateColorHex: 0x4f46e5,
  },
  6: {
    hubTitle: 'ARENA TANTANGAN JUARA',
    hubSubtitle: 'Parkour Bertingkat, Jembatan Emas, Labirin & Kompetisi',
    signTitle: 'ARENA JUARA ↓',
    signSub: 'Jalur Selatan · Arena Penjaga Ilmu',
    accentHex: '#7c3aed',
    plazaHex: 0xf5f3ff,
    primaryHex: 0x7c3aed,
    secondaryHex: 0xfbbf24,
    accentMatHex: 0x059669,
    frameHex: 0x312e81,
    gateColorHex: 0x7c3aed,
  },
};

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
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function makeNodeOrb(
  colorHex: number,
  y: number,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(0.26, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  disposables.push(geo, mat);
  const orb = new THREE.Mesh(geo, mat);
  orb.position.y = y;
  return orb;
}

function buildLinearGate(
  grade: 2 | 3 | 4 | 5 | 6,
  bab: number,
  name: string,
  subtitle: string,
  accentHex: string,
  pillarColorHex: number,
  x: number,
  z: number,
  rotY: number,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  circleColliders: CircleCollider[]
): LinearGateVisual {
  const y = getWalkableHeight(x, z, grade);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const pillarGeo = new THREE.CylinderGeometry(0.22, 0.28, 3.6, 10);
  const orbGeo = new THREE.OctahedronGeometry(0.36, 0);
  const ringGeo = new THREE.RingGeometry(1.5, 1.9, 24);
  const pillarMatL = new THREE.MeshStandardMaterial({ color: pillarColorHex, roughness: 0.45 });
  const pillarMatR = new THREE.MeshStandardMaterial({ color: pillarColorHex, roughness: 0.45 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: pillarColorHex,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: pillarColorHex,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  disposables.push(pillarGeo, orbGeo, ringGeo, pillarMatL, pillarMatR, orbMat, ringMat);

  const leftPillar = new THREE.Mesh(pillarGeo, pillarMatL);
  leftPillar.position.set(-3.1, 1.8, 0);
  leftPillar.castShadow = true;

  const rightPillar = new THREE.Mesh(pillarGeo, pillarMatR);
  rightPillar.position.set(3.1, 1.8, 0);
  rightPillar.castShadow = true;

  const topArch = makeBanner(
    `BAB ${bab} · ${name.toUpperCase()}`,
    subtitle,
    accentHex,
    5.8,
    1.35,
    maxAniso,
    disposables
  );
  topArch.position.set(0, 3.75, 0);

  const statusSign = makeBanner(
    bab === 1 ? 'TERBUKA' : `ZONA BAB ${bab}`,
    'Jelajahi & Selesaikan Misi!',
    accentHex,
    2.7,
    0.72,
    maxAniso,
    disposables
  );
  statusSign.position.set(0, 2.72, 0.14);

  const beaconOrb = new THREE.Mesh(orbGeo, orbMat);
  beaconOrb.position.set(0, 4.7, 0);

  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.set(0, 0.06, 0);

  g.add(leftPillar, rightPillar, topArch, statusSign, beaconOrb, ringMesh);
  root.add(g);

  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  circleColliders.push(
    { x: x - 3.1 * cos, z: z + 3.1 * sin, radius: 0.35 },
    { x: x + 3.1 * cos, z: z - 3.1 * sin, radius: 0.35 }
  );

  return {
    bab,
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
  grade: 2 | 3 | 4 | 5 | 6,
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
  const y = getWalkableHeight(x, z, grade);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const postGeo = new THREE.CylinderGeometry(0.11, 0.14, 2.5, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  disposables.push(postGeo, postMat);
  const post = new THREE.Mesh(postGeo, postMat);
  post.position.y = 1.25;
  post.castShadow = true;

  const board = makeBanner(title, subtitle, bgHex, 3.1, 0.9, maxAniso, disposables);
  board.position.set(0, 2.35, 0.12);
  g.add(post, board);
  root.add(g);
  circleColliders.push({ x, z, radius: 0.3 });
}

function getLocationsForGrade(grade: 2 | 3 | 4 | 5 | 6): Array<{
  bab: number;
  name: string;
  shortLabel: string;
}> {
  if (grade === 2) return GRADE2_LOCATIONS;
  if (grade === 3) return GRADE3_LOCATIONS;
  if (grade === 4) return GRADE4_LOCATIONS;
  if (grade === 5) return GRADE5_LOCATIONS;
  return GRADE6_LOCATIONS;
}

function addPlaygroundStarsAndBooths(
  grade: 2 | 3 | 4 | 5 | 6,
  pgX: number,
  pgZ: number,
  boothLabels: Array<{ gameId: Grade1PlaygroundGameId; title: string; sub: string; bgHex: string; colorHex: number }>,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  circleColliders: CircleCollider[],
  interactiveNodes: Grade1InteractiveNode[]
): NonNullable<Grade1PlaygroundRuntimeRefs['playgroundStars']> {
  const pgStarMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const pgHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  disposables.push(pgStarMat, pgHaloMat);

  const starOffsets: Array<[number, number]> =
    grade === 2
      ? []
      : [
          [-5.5, -3.5],
          [0.5, -4.5],
          [5.2, -1.2],
          [-6.2, 4.2],
          [1.8, 5.5],
          [8.2, 2.5],
        ];
  const playgroundStars = starOffsets.map(([ox, oz], idx) => {
    const sx = pgX + ox;
    const sz = pgZ + oz;
    const sy = getWalkableHeight(sx, sz, grade) + 1.05;
    const sg = new THREE.Group();
    sg.position.set(sx, sy, sz);
    sg.add(
      new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), pgStarMat),
      new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 18), pgHaloMat)
    );
    root.add(sg);
    return { id: `pg-star-${idx + 1}`, index: idx + 1, x: sx, y: sy, z: sz, mesh: sg, collected: false };
  });

  const boothCoords: Array<[number, number]> = [
    [pgX - 13, pgZ - 7],
    [pgX - 14, pgZ + 1],
    [pgX - 10.5, pgZ + 10],
    [pgX + 13, pgZ - 6],
    [pgX + 14, pgZ + 2],
    [pgX + 10.5, pgZ + 10],
    [pgX - 3.5, pgZ + 12.2],
  ];
  boothLabels.forEach((mg, idx) => {
    const coord = boothCoords[idx];
    if (!coord) return;
    const [bx, bz] = coord;
    const my = getWalkableHeight(bx, bz, grade);
    const bg = new THREE.Group();
    bg.position.set(bx, my, bz);
    const baseMat = new THREE.MeshStandardMaterial({ color: mg.colorHex, roughness: 0.45 });
    disposables.push(baseMat);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.9, 14), baseMat);
    base.position.y = 0.45;
    const sign = makeBanner(mg.title, mg.sub, mg.bgHex, 2.6, 0.82, maxAniso, disposables);
    sign.position.set(0, 1.9, 0);
    const orb = makeNodeOrb(0xfbbf24, 2.75, disposables);
    bg.add(base, sign, orb);
    root.add(bg);
    circleColliders.push({ x: bx, z: bz, radius: 0.9 });
    interactiveNodes.push({
      id: grade === 2 ? `g2-pg-zone-${idx + 1}-${mg.gameId}` : `pg-mini-${mg.gameId}`,
      regionId: 'taman-bermain',
      category: 'playground-minigame',
      playgroundGameId: mg.gameId,
      label: `Misi ${mg.title}`,
      sublabel: mg.sub,
      x: bx,
      z: bz,
      radius: 2.5,
      detailText: `Selesaikan tantangan ${mg.sub} untuk meraih bintang dan nilai terbaik!`,
      mesh: bg,
      statusMesh: orb,
    });
  });

  return playgroundStars;
}

function addPlaygroundBenches(
  grade: 2 | 3 | 4 | 5 | 6,
  pgX: number,
  pgZ: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  boxColliders: BoxCollider[],
  exteriorSeats: Grade1SeatSpot[]
) {
  const parkBenchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const parkLegMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  disposables.push(parkBenchMat, parkLegMat);

  [
    { id: `g${grade}-bench-taman-1`, label: 'Bangku Istirahat 1', x: pgX - 6.5, z: pgZ - 13.0, yaw: 0.35 },
    { id: `g${grade}-bench-taman-2`, label: 'Bangku Istirahat 2', x: pgX + 6.5, z: pgZ - 13.0, yaw: -0.35 },
  ].forEach((bs) => {
    const by = getWalkableHeight(bs.x, bs.z, grade);
    const bg = new THREE.Group();
    bg.position.set(bs.x, by, bs.z);
    bg.rotation.y = bs.yaw;

    const seatPlank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.68), parkBenchMat);
    seatPlank.position.y = 0.42;
    seatPlank.castShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.44, 0.1), parkBenchMat);
    backRest.position.set(0, 0.72, -0.29);
    backRest.castShadow = true;
    bg.add(seatPlank, backRest);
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
}

function buildCollectibleItemsRing(
  grade: 2 | 3 | 4 | 5 | 6,
  cx: number,
  cz: number,
  ringColor: number,
  items: Array<{ id: string; label: string; hex: number; ox: number; oz: number }>,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  interactiveNodes: Grade1InteractiveNode[],
  nodeId: string,
  nodeLabel: string,
  nodeSub: string,
  nodeDetail: string
): NonNullable<Grade1PlaygroundRuntimeRefs['ballPit']> {
  const cy = getWalkableHeight(cx, cz, grade);
  const g = new THREE.Group();
  g.position.set(cx, cy, cz);
  const ringMat = new THREE.MeshStandardMaterial({ color: ringColor, roughness: 0.6 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
  disposables.push(ringMat, padMat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.22, 10, 24), ringMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.22;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.12, 24), padMat);
  pad.position.y = 0.06;
  const orb = makeNodeOrb(ringColor, 1.85, disposables);
  g.add(rim, pad, orb);
  root.add(g);

  const balls = items.map((it) => {
    const mat = new THREE.MeshStandardMaterial({
      color: it.hex,
      emissive: it.hex,
      emissiveIntensity: 0.35,
      roughness: 0.28,
    });
    disposables.push(mat);
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), mat);
    const wx = cx + it.ox;
    const wz = cz + it.oz;
    const wy = getWalkableHeight(wx, wz, grade) + 0.48;
    bm.position.set(wx, wy, wz);
    root.add(bm);
    return {
      id: it.id,
      colorLabel: it.label,
      colorHex: it.hex,
      x: wx,
      y: wy,
      z: wz,
      mesh: bm,
      collected: false,
    };
  });

  interactiveNodes.push({
    id: nodeId,
    regionId: 'taman-bermain',
    category: 'ball-pit',
    label: nodeLabel,
    sublabel: nodeSub,
    x: cx,
    z: cz,
    radius: 2.7,
    detailText: nodeDetail,
    mesh: g,
    statusMesh: orb,
  });

  return { x: cx, z: cz, balls, respawnTimer: 0 };
}

function buildSoccerField(
  grade: 2 | 3 | 4 | 5 | 6,
  ballHomeX: number,
  ballHomeZ: number,
  goalX: number,
  goalZ: number,
  goalColor: number,
  whiteMat: THREE.MeshStandardMaterial,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  circleColliders: CircleCollider[],
  interactiveNodes: Grade1InteractiveNode[]
): NonNullable<Grade1PlaygroundRuntimeRefs['soccerBall']> {
  const ballY = getWalkableHeight(ballHomeX, ballHomeZ, grade) + 0.36;
  const soccerBallGroup = new THREE.Group();
  soccerBallGroup.position.set(ballHomeX, ballY, ballHomeZ);
  const soccerBallMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), whiteMat);
  soccerBallMesh.castShadow = true;
  soccerBallGroup.add(soccerBallMesh);

  const goalY = getWalkableHeight(goalX, goalZ, grade);
  const goalG = new THREE.Group();
  goalG.position.set(goalX, goalY, goalZ);
  const postMat = new THREE.MeshStandardMaterial({ color: goalColor, roughness: 0.4 });
  const netMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true });
  disposables.push(postMat, netMat);
  [-1.6, 1.6].forEach((gx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8), postMat);
    post.position.set(gx, 0.8, 0);
    goalG.add(post);
  });
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.3, 8), postMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 1.6, 0);
  const netBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 0.08), netMat);
  netBack.position.set(0, 0.8, 0.75);
  goalG.add(crossbar, netBack);
  root.add(goalG, soccerBallGroup);
  circleColliders.push({ x: goalX - 1.6, z: goalZ, radius: 0.2 }, { x: goalX + 1.6, z: goalZ, radius: 0.2 });

  const ballOrb = makeNodeOrb(0x22c55e, 1.25, disposables);
  soccerBallGroup.add(ballOrb);
  interactiveNodes.push({
    id: 'pg-soccer-ball',
    regionId: 'taman-bermain',
    category: 'soccer-ball',
    label: 'Tendang Bola ke Target!',
    sublabel: 'Lintasan Bola Target',
    x: ballHomeX,
    z: ballHomeZ,
    radius: 2.3,
    detailText: 'Tendang bola tepat ke arah gawang target dan cetak gol!',
    mesh: soccerBallGroup,
    statusMesh: ballOrb,
  });

  return {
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
  };
}

function buildClimbingTower(
  grade: 2 | 3 | 4 | 5 | 6,
  cx: number,
  cz: number,
  height: number,
  towerColor: number,
  rungColor: number,
  style: 'treehouse' | 'rope-tower' | 'rock-wall' | 'parkour-tower',
  label: string,
  sublabel: string,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  boxColliders: BoxCollider[],
  interactiveNodes: Grade1InteractiveNode[]
): { start: { x: number; y: number; z: number }; top: { x: number; y: number; z: number } } {
  const cy = getWalkableHeight(cx, cz, grade);
  const g = new THREE.Group();
  g.position.set(cx, cy, cz);
  const tMat = new THREE.MeshStandardMaterial({ color: towerColor, roughness: 0.65 });
  const rMat = new THREE.MeshStandardMaterial({ color: rungColor, roughness: 0.45 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
  disposables.push(tMat, rMat, leafMat);

  if (style === 'treehouse') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, height + 0.4, 10), tMat);
    trunk.position.y = (height + 0.4) / 2;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.8), rMat);
    deck.position.y = height;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.5, 8), leafMat);
    roof.position.y = height + 1.55;
    g.add(trunk, deck, roof);
  } else if (style === 'rock-wall') {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, height, 0.7), tMat);
    wall.position.y = height / 2;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.6), rMat);
    deck.position.set(0, height, -0.45);
    g.add(wall, deck);
    const gripColors = [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8];
    for (let i = 0; i < 8; i++) {
      const gm = new THREE.MeshStandardMaterial({ color: gripColors[i % gripColors.length], roughness: 0.4 });
      disposables.push(gm);
      const grip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), gm);
      grip.position.set((i % 2 === 0 ? -0.55 : 0.55) + (i % 3) * 0.12, 0.55 + i * ((height - 0.8) / 8), 0.38);
      g.add(grip);
    }
  } else {
    [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, height + 0.6, 8), tMat);
      post.position.set(px, (height + 0.6) / 2, pz);
      g.add(post);
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.2), rMat);
    deck.position.y = height;
    g.add(deck);
  }

  // Front climbing rungs along +Z face
  for (let i = 0; i < 6; i++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 6), rMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.45 + i * ((height - 0.5) / 5), style === 'treehouse' ? 1.42 : 0.95);
    g.add(rung);
  }

  const orb = makeNodeOrb(rungColor, height + 1.1, disposables);
  g.add(orb);
  root.add(g);
  boxColliders.push({ minX: cx - 1.35, maxX: cx + 1.35, minZ: cz - 1.15, maxZ: cz + 1.15 });

  interactiveNodes.push({
    id: `pg-climb-${style}`,
    regionId: 'taman-bermain',
    category: 'climb-wall',
    label,
    sublabel,
    x: cx,
    z: cz + 2.0,
    radius: 2.6,
    detailText: `Panjat ${label} hingga ke puncak untuk meraih bonus!`,
    mesh: g,
    statusMesh: orb,
  });

  return {
    start: { x: cx, y: cy, z: cz + 1.75 },
    top: { x: cx, y: cy + height + 0.15, z: cz },
  };
}

function addGradeThemedClassroomAndLibrary(
  grade: 3 | 4 | 5 | 6,
  maxAniso: number,
  disposables: Array<{ dispose: () => void }>,
  root: THREE.Group,
  boxColliders: BoxCollider[],
  doorTriggers: Grade1DoorTrigger[]
) {
  const specs: Record<
    3 | 4 | 5 | 6,
    {
      schoolX: number;
      schoolTitle: string;
      schoolSub: string;
      schoolWall: number;
      schoolRoof: number;
      schoolAccent: string;
      libX: number;
      libTitle: string;
      libSub: string;
      libWall: number;
      libRoof: number;
      libAccent: string;
    }
  > = {
    3: {
      schoolX: -64,
      schoolTitle: 'RUANG KELAS 3 RIMBA',
      schoolSub: 'Masuk Kelas 3 [E]',
      schoolWall: 0xf8fafc,
      schoolRoof: 0x0d9488,
      schoolAccent: '#0d9488',
      libX: -16,
      libTitle: 'PERPUSTAKAAN HUTAN',
      libSub: 'Masuk Perpus [E]',
      libWall: 0xecfdf5,
      libRoof: 0x059669,
      libAccent: '#059669',
    },
    4: {
      schoolX: -99,
      schoolTitle: 'RUANG KELAS 4 PULAU',
      schoolSub: 'Masuk Kelas 4 [E]',
      schoolWall: 0xf0f9ff,
      schoolRoof: 0x0284c7,
      schoolAccent: '#0284c7',
      libX: -56,
      libTitle: 'PERPUSTAKAAN EKSPEDISI',
      libSub: 'Masuk Perpus [E]',
      libWall: 0xe0f2fe,
      libRoof: 0x0891b2,
      libAccent: '#0891b2',
    },
    5: {
      schoolX: -98,
      schoolTitle: 'RUANG KELAS 5 SAINS',
      schoolSub: 'Masuk Kelas 5 [E]',
      schoolWall: 0xf8fafc,
      schoolRoof: 0x4f46e5,
      schoolAccent: '#4f46e5',
      libX: -26,
      libTitle: 'PERPUSTAKAAN RISET',
      libSub: 'Masuk Perpus [E]',
      libWall: 0xeef2ff,
      libRoof: 0x0ea5e9,
      libAccent: '#0ea5e9',
    },
    6: {
      schoolX: -98,
      schoolTitle: 'AKADEMI KELAS 6 JUARA',
      schoolSub: 'Masuk Kelas 6 [E]',
      schoolWall: 0xfaf5ff,
      schoolRoof: 0x7c3aed,
      schoolAccent: '#7c3aed',
      libX: -26,
      libTitle: 'PERPUSTAKAAN KERAJAAN',
      libSub: 'Masuk Perpus [E]',
      libWall: 0xfefce8,
      libRoof: 0xd97706,
      libAccent: '#d97706',
    },
  };

  const s = specs[grade];
  const sz = getRoadCenterZ(s.schoolX, grade) - 10.5;
  const school = buildEnterableHouse(
    s.schoolX,
    sz,
    0,
    s.schoolWall,
    s.schoolRoof,
    0xfbbf24,
    s.schoolTitle,
    s.schoolSub,
    s.schoolAccent,
    maxAniso,
    disposables,
    'school',
    grade
  );
  root.add(school.group);
  boxColliders.push({ minX: s.schoolX - 3.6, maxX: s.schoolX + 3.6, minZ: sz - 2.7, maxZ: sz + 2.7 });
  const schoolRing = makePortalRing(s.schoolRoof, s.schoolX, sz + 4.1, disposables, grade);
  root.add(schoolRing);
  doorTriggers.push({
    id: 'sekolah-nusantara',
    label: `Masuk Ruang Kelas ${grade}`,
    subtitle: `Pelajaran & Papan Tulis Kelas ${grade}`,
    accentHex: s.schoolAccent,
    entryX: s.schoolX,
    entryZ: sz + 4.1,
    radius: 2.3,
    returnX: s.schoolX,
    returnZ: sz + 6.1,
    returnYaw: Math.PI,
    glowRing: schoolRing,
    doorLeafGroup: school.doorLeafGroup,
  });

  const lz = getRoadCenterZ(s.libX, grade) - 10.5;
  const library = buildEnterableHouse(
    s.libX,
    lz,
    0,
    s.libWall,
    s.libRoof,
    0xfbbf24,
    s.libTitle,
    s.libSub,
    s.libAccent,
    maxAniso,
    disposables,
    'house',
    grade
  );
  root.add(library.group);
  boxColliders.push({ minX: s.libX - 3.1, maxX: s.libX + 3.1, minZ: lz - 2.7, maxZ: lz + 2.7 });
  const libRing = makePortalRing(s.libRoof, s.libX, lz + 4.1, disposables, grade);
  root.add(libRing);
  doorTriggers.push({
    id: 'perpustakaan-ceria',
    label: `Masuk Perpustakaan Kelas ${grade}`,
    subtitle: `Rak Cerita & Ensiklopedia Kelas ${grade}`,
    accentHex: s.libAccent,
    entryX: s.libX,
    entryZ: lz + 4.1,
    radius: 2.3,
    returnX: s.libX,
    returnZ: lz + 6.1,
    returnYaw: Math.PI,
    glowRing: libRing,
    doorLeafGroup: library.doorLeafGroup,
  });
}

export function buildLinearRoadExtras(
  grade: 2 | 3 | 4 | 5 | 6,
  maxAniso: number
): LinearRoadExtrasRuntime {
  const root = new THREE.Group();
  const regionGates: LinearGateVisual[] = [];
  const doorTriggers: Grade1DoorTrigger[] = [];
  const interactiveNodes: Grade1InteractiveNode[] = [];
  const exteriorSeats: Grade1SeatSpot[] = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const stations = getStationCoords(grade);
  const locations = getLocationsForGrade(grade);
  const theme = HUB_THEME_BY_GRADE[grade];

  // 1. Sequential BAB 1..8 Road Gate Arches placed along each grade's curved road
  locations.forEach((loc, idx) => {
    const st = stations[idx] ?? {
      bab: loc.bab,
      x: loc.bab * 28 - 120,
      z: getRoadCenterZ(loc.bab * 28 - 120, grade),
    };
    const cleanShort = loc.shortLabel.replace(/^(Bab\s*\d+\s*·\s*|\d+\.\s*)/i, '');
    const rotY = getRoadTangentYaw(st.x, grade);
    regionGates.push(
      buildLinearGate(
        grade,
        loc.bab,
        cleanShort,
        loc.name,
        theme.accentHex,
        theme.gateColorHex,
        st.x,
        st.z - 3.8,
        rotY,
        maxAniso,
        disposables,
        root,
        circleColliders
      )
    );
  });

  // 1b. Enterable Ruang Kelas & Perpustakaan for Grades 3..6 (Grade 2 has its own inside grade2World)
  if (grade >= 3) {
    addGradeThemedClassroomAndLibrary(
      grade as 3 | 4 | 5 | 6,
      maxAniso,
      disposables,
      root,
      boxColliders,
      doorTriggers
    );
  }

  // 2. Directional Main-Road Signposts & Activity Hub Signpost along curved path
  const pg = getPlaygroundAnchor(grade);
  const pgX = pg.x;
  const pgZ = pg.z;
  const pgRoadZ = getRoadCenterZ(pgX - 3.2, grade);
  buildRoadSignpost(
    grade,
    pgX - 3.2,
    pgRoadZ + 3.4,
    theme.signTitle,
    theme.signSub,
    theme.accentHex,
    Math.PI,
    maxAniso,
    disposables,
    root,
    circleColliders
  );

  const guideSignSpecs: Array<{ x: number; title: string; sub: string; bg: string }> =
    grade === 2
      ? [
          { x: -98, title: 'SAWAH & KEBUN →', sub: 'Pengolahan Hasil Panen', bg: '#16a34a' },
          { x: -66, title: 'PASAR TRADISIONAL →', sub: 'Jual Beli & Warga', bg: '#ea580c' },
          { x: 10, title: 'JEMBATAN DESA →', sub: 'Menuju Peternakan & Klinik', bg: '#0284c7' },
          { x: 80, title: 'POS DOKTER & BENGKEL →', sub: 'Ukur & Cek Kesehatan', bg: '#0d9488' },
          { x: 105, title: 'SANGGAR & GEOMETRI →', sub: 'Kawasan Akhir Desa Ceria', bg: '#7c3aed' },
        ]
      : grade === 3
      ? [
          { x: -98, title: 'SUNGAI & JEMBATAN →', sub: 'Jalur Rimba Zamrud', bg: '#0d9488' },
          { x: -66, title: 'JEJAK HEWAN & RIMBA →', sub: 'Amati Ekosistem Hutan', bg: '#15803d' },
          { x: 10, title: 'DANAU & AIR TERJUN →', sub: 'Seberangi Jembatan Kayu', bg: '#0284c7' },
          { x: 80, title: 'MENARA PANDANG →', sub: 'Lab Alam & Kemah', bg: '#b45309' },
          { x: 105, title: 'KUIL PENGETAHUAN →', sub: 'Ujian Akhir Hutan Misteri', bg: '#7c3aed' },
        ]
      : grade === 4
      ? [
          { x: -98, title: 'LABIRIN ANGKA →', sub: 'Dari Pelabuhan & Mercusuar', bg: '#0284c7' },
          { x: -56, title: 'JEMBATAN MEKANIK →', sub: 'Menyeberang ke Pulau Timur', bg: '#d97706' },
          { x: 1, title: 'TUAS JEMBATAN →', sub: 'Aktifkan Roda Gigi Bab 3', bg: '#b45309' },
          { x: 31, title: 'PEGUNUNGAN & KRISTAL →', sub: 'Pulau Teka-Teki Timur', bg: '#0891b2' },
          { x: 72, title: 'MENARA & KUIL →', sub: 'Buka 2 Pintu Rahasia', bg: '#7c3aed' },
          { x: 109, title: 'ISTANA PENGETAHUAN →', sub: 'Ujian Akhir Kelas 4', bg: '#1e1b4b' },
        ]
      : grade === 5
      ? [
          { x: -98, title: 'LAB KIMIA & TAKARAN →', sub: 'Jalur Pusat Riset', bg: '#0284c7' },
          { x: -66, title: 'RUMAH KACA & KEBUN →', sub: 'Kebun Percobaan Biologi', bg: '#16a34a' },
          { x: 12, title: 'PEMBANGKIT ENERGI →', sub: 'Panel Surya & Kincir Angin', bg: '#0ea5e9' },
          { x: 56, title: 'BENGKEL ROBOT →', sub: 'Pusat Teknologi & Magnet', bg: '#4f46e5' },
          { x: 104, title: 'OBSERVATORIUM & ALTAR →', sub: 'Stasiun Cuaca & Ujian Akhir', bg: '#7c3aed' },
        ]
      : [
          { x: -98, title: 'PERPUSTAKAAN BESAR →', sub: 'Kota Kerajaan Nusantara', bg: '#7c3aed' },
          { x: -66, title: 'AULA PERTEMUAN →', sub: 'Bazar & Musyawarah', bg: '#d97706' },
          { x: 10, title: 'TAMAN & AKADEMI →', sub: 'Lintasi Jembatan Benteng', bg: '#059669' },
          { x: 80, title: 'RUANG STRATEGI →', sub: 'Artefak & Menara Pengawas', bg: '#4f46e5' },
          { x: 104, title: 'KASTIL UTAMA →', sub: 'Istana Bawah Tanah & Ujian', bg: '#1e1b4b' },
        ];

  guideSignSpecs.forEach((gs) => {
    const rz = getRoadCenterZ(gs.x, grade);
    buildRoadSignpost(
      grade,
      gs.x,
      rz - 3.6,
      gs.title,
      gs.sub,
      gs.bg,
      getRoadTangentYaw(gs.x, grade),
      maxAniso,
      disposables,
      root,
      circleColliders
    );
  });

  // 3. DISTINCT GRADE-THEMED PLAYGROUND / TRAINING HUB at (pgX, pgZ)
  const pgY = getWalkableHeight(pgX, pgZ, grade);
  const bannerZ = (pgRoadZ + pgZ) * 0.5;
  const pgBanner = makeBanner(
    theme.hubTitle,
    theme.hubSubtitle,
    theme.accentHex,
    6.6,
    1.4,
    maxAniso,
    disposables
  );
  pgBanner.position.set(pgX, getWalkableHeight(pgX, bannerZ, grade) + 2.9, bannerZ);
  root.add(pgBanner);

  const pgPlazaGeo = new THREE.CylinderGeometry(18.5, 19.0, 0.14, 34);
  const pgPlazaMat = new THREE.MeshStandardMaterial({ color: theme.plazaHex, roughness: 0.72 });
  const primaryMat = new THREE.MeshStandardMaterial({ color: theme.primaryHex, roughness: 0.45 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: theme.secondaryHex, roughness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: theme.accentMatHex, roughness: 0.42 });
  const frameMat = new THREE.MeshStandardMaterial({ color: theme.frameHex, roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  disposables.push(pgPlazaGeo, pgPlazaMat, primaryMat, secondaryMat, accentMat, frameMat, whiteMat);

  const pgPlaza = new THREE.Mesh(pgPlazaGeo, pgPlazaMat);
  pgPlaza.position.set(pgX, pgY + 0.04, pgZ);
  pgPlaza.receiveShadow = true;
  root.add(pgPlaza);

  const playgroundRefs: Grade1PlaygroundRuntimeRefs = {};
  const pgObstacles: NonNullable<Grade1PlaygroundRuntimeRefs['obstacles']> = [];

  if (grade === 2) {
    // GRADE 2: TAMAN PETUALANGAN DESA (Rumah Pohon, Jembatan Tali, Kotak Pasir, Papan Titian, Panen Buah, Ayunan Tali)
    playgroundRefs.climbingWall = buildClimbingTower(
      2,
      pgX - 7.5,
      pgZ - 4.5,
      2.6,
      0x78350f,
      0xd97706,
      'treehouse',
      'Panjat Rumah Pohon Desa',
      'Tangga Kayu & Dek Pohon',
      disposables,
      root,
      boxColliders,
      interactiveNodes
    );

    // Rope Swing on Tree Branch at (pgX + 7.5, pgZ - 4.5)
    const swX = pgX + 7.5;
    const swZ = pgZ - 4.5;
    const swY = getWalkableHeight(swX, swZ, 2);
    const swGroup = new THREE.Group();
    swGroup.position.set(swX, swY, swZ);
    [-1.4, 1.4].forEach((ox) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.2, 8), frameMat);
      post.position.set(ox, 1.6, 0);
      swGroup.add(post);
    });
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.3, 8), frameMat);
    branch.rotation.z = Math.PI / 2;
    branch.position.y = 3.0;
    const swingPivot = new THREE.Group();
    swingPivot.position.set(0, 3.0, 0);
    [-0.5, 0.5].forEach((rx) => {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.15, 6), secondaryMat);
      rope.position.set(rx, -1.07, 0);
      swingPivot.add(rope);
    });
    const swingSeat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.48), primaryMat);
    swingSeat.position.set(0, -2.12, 0);
    swingPivot.add(swingSeat);
    const swOrb = makeNodeOrb(0x059669, 3.4, disposables);
    swGroup.add(branch, swingPivot, swOrb);
    root.add(swGroup);
    circleColliders.push({ x: swX - 1.4, z: swZ, radius: 0.3 }, { x: swX + 1.4, z: swZ, radius: 0.3 });
    interactiveNodes.push({
      id: 'pg-swing-ride',
      regionId: 'taman-bermain',
      category: 'swing-ride',
      label: 'Naik Ayunan Tali Desa',
      sublabel: 'Duduk & Berayun!',
      x: swX,
      z: swZ + 1.0,
      radius: 2.6,
      detailText: 'Duduk di ayunan tali kayu dan tekan W untuk mengayun tinggi!',
      mesh: swGroup,
      statusMesh: swOrb,
    });
    playgroundRefs.swingPivot = swingPivot;
    playgroundRefs.swingSeat = swingSeat;
    playgroundRefs.swingPos = { x: swX, z: swZ };

    // Jembatan Tali Desa & Papan Titian (pgX - 2 .. pgX + 4, pgZ - 8.5)
    for (let i = 0; i < 3; i++) {
      const px = pgX - 2.2 + i * 2.2;
      const pz = pgZ - 8.5;
      const py = getWalkableHeight(px, pz, 2);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 1.0), frameMat);
      plank.position.set(px, py + 0.18 + (i === 1 ? 0.12 : 0), pz);
      root.add(plank);
      pgObstacles.push({
        id: `g2-rope-plank-${i}`,
        kind: 'balance-beam',
        x: px,
        z: pz,
        radius: 1.25,
        label: i === 1 ? 'Papan Titian Desa' : `Jembatan Tali ${i + 1}`,
        mesh: plank,
        completed: false,
      });
    }

    // Kotak Pasir Desa (pgX - 8.5, pgZ + 3.5)
    const sbX = pgX - 8.5;
    const sbZ = pgZ + 3.5;
    const sbG = new THREE.Group();
    sbG.position.set(sbX, getWalkableHeight(sbX, sbZ, 2), sbZ);
    const sbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 2.5), frameMat);
    sbFrame.position.y = 0.14;
    const sbSand = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.24, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.92 })
    );
    sbSand.position.y = 0.2;
    const dome1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.45, 10), secondaryMat);
    dome1.position.y = 0.5;
    const dome2 = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.55, 8), primaryMat);
    dome2.position.y = 0.95;
    dome2.visible = false;
    const sbOrb = makeNodeOrb(0xf59e0b, 1.75, disposables);
    sbG.add(sbFrame, sbSand, dome1, dome2, sbOrb);
    root.add(sbG);
    boxColliders.push({ minX: sbX - 1.55, maxX: sbX + 1.55, minZ: sbZ - 1.2, maxZ: sbZ + 1.2 });
    interactiveNodes.push({
      id: 'g2-kotak-pasir',
      regionId: 'taman-bermain',
      category: 'sandbox-play',
      label: 'Main Kotak Pasir Desa',
      sublabel: 'Bentuk Miniatur Sawah',
      x: sbX,
      z: sbZ,
      radius: 2.6,
      detailText: 'Membentuk istana pasir dan bukit desa di Kotak Pasir!',
      mesh: sbG,
      statusMesh: sbOrb,
      buildStage: 0,
      buildMeshes: [dome1, dome2],
    });

    // Arena Panen & Sortir Buah Desa (pgX + 0.5, pgZ + 6.5)
    playgroundRefs.ballPit = buildCollectibleItemsRing(
      2,
      pgX + 0.5,
      pgZ + 6.5,
      0x16a34a,
      [
        { id: 'g2-fruit-1', label: 'Apel Merah', hex: 0xef4444, ox: -0.7, oz: 0.2 },
        { id: 'g2-fruit-2', label: 'Jeruk Manis', hex: 0xf97316, ox: 0.7, oz: -0.2 },
        { id: 'g2-fruit-3', label: 'Pisang Emas', hex: 0xfacc15, ox: 0.1, oz: 0.75 },
        { id: 'g2-fruit-4', label: 'Melon Segar', hex: 0x22c55e, ox: -0.1, oz: -0.75 },
      ],
      disposables,
      root,
      interactiveNodes,
      'g2-arena-panen',
      'Arena Panen & Sortir Buah',
      'Kumpulkan 4 Buah Segar!',
      'Kumpulkan keempat buah desa untuk belajar pengelompokan & hitungan!'
    );

    // Perosotan Ceria Desa at (pgX - 1.5, pgZ - 1.2)
    {
      const slX = pgX - 1.5;
      const slZ = pgZ - 1.2;
      const slY = getWalkableHeight(slX, slZ, 2);
      const slG = new THREE.Group();
      slG.position.set(slX, slY, slZ);
      const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.25), frameMat);
      ladder.position.set(-1.1, 1.05, 0);
      const chute = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 0.88), primaryMat);
      chute.position.set(0.15, 1.05, 0);
      chute.rotation.z = -0.58;
      const slideOrb = makeNodeOrb(0x38bdf8, 2.55, disposables);
      slG.add(ladder, chute, slideOrb);
      root.add(slG);
      boxColliders.push({ minX: slX - 1.5, maxX: slX + 1.5, minZ: slZ - 0.6, maxZ: slZ + 0.6 });
      interactiveNodes.push({
        id: 'g2-perosotan-ceria',
        regionId: 'taman-bermain',
        category: 'slide-ride',
        label: 'Meluncur di Perosotan Ceria',
        sublabel: 'Bermain Bebas & Antre Tertib',
        x: slX + 1.2,
        z: slZ + 1.2,
        radius: 2.4,
        detailText: 'Meluncur dengan riang di Perosotan Ceria Desa!',
        mesh: slG,
        statusMesh: slideOrb,
      });
    }

    // Jungkat-Jungkit Ceria at (pgX + 5.2, pgZ + 2.0)
    {
      const ssX = pgX + 5.2;
      const ssZ = pgZ + 2.0;
      const ssY = getWalkableHeight(ssX, ssZ, 2);
      const ssG = new THREE.Group();
      ssG.position.set(ssX, ssY, ssZ);
      const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), frameMat);
      fulcrum.position.y = 0.36;
      const seesawBeamGroup = new THREE.Group();
      seesawBeamGroup.position.y = 0.76;
      const plankBeam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 0.62), accentMat);
      seesawBeamGroup.add(plankBeam);
      const ssOrb = makeNodeOrb(0xf59e0b, 2.2, disposables);
      ssG.add(fulcrum, seesawBeamGroup, ssOrb);
      root.add(ssG);
      boxColliders.push({ minX: ssX - 1.65, maxX: ssX + 1.65, minZ: ssZ - 0.5, maxZ: ssZ + 0.5 });
      interactiveNodes.push({
        id: 'g2-jungkat-jungkit',
        regionId: 'taman-bermain',
        category: 'seesaw-ride',
        label: 'Main Jungkat-Jungkit',
        sublabel: 'Keseimbangan Bersama Teman',
        x: ssX,
        z: ssZ + 1.3,
        radius: 2.5,
        detailText: 'Bermain jungkat-jungkit seimbang bersama sahabat taman!',
        mesh: ssG,
        statusMesh: ssOrb,
      });
      playgroundRefs.seesawBeam = seesawBeamGroup;
    }

    playgroundRefs.playgroundStars = addPlaygroundStarsAndBooths(
      2,
      pgX,
      pgZ,
      [
        { gameId: 'math', title: 'ANGKA & LOGIKA', sub: 'Hitung Panen & Perkalian', bgHex: '#059669', colorHex: 0x059669 },
        { gameId: 'indo', title: 'BAHASA & CERITA', sub: 'Kalimat S-P-O-K & ADIKSIMBA', bgHex: '#0284c7', colorHex: 0x0284c7 },
        { gameId: 'color-shape', title: 'KREATIVITAS & SENI', sub: 'Bangun Datar & Warna', bgHex: '#9333ea', colorHex: 0x9333ea },
        { gameId: 'motoric', title: 'PJOK & TANGKAS', sub: 'Gerak Sehat & Keseimbangan', bgHex: '#ea580c', colorHex: 0xea580c },
        { gameId: 'logic', title: 'ALAM & IPAS', sub: 'Pancaindra, Tumbuhan & Cuaca', bgHex: '#10b981', colorHex: 0x10b981 },
        { gameId: 'math', title: 'PERMAINAN TRADISI', sub: 'Congklak & Budaya Daerah', bgHex: '#b45309', colorHex: 0xb45309 },
        { gameId: 'indo', title: 'KERJA SAMA & KARAKTER', sub: 'Musyawarah & Antre Adil', bgHex: '#db2777', colorHex: 0xdb2777 },
      ],
      maxAniso,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );
  } else if (grade === 3) {
    // GRADE 3: HUTAN KETANGKASAN (Jembatan Gantung, Menara Panjat Tali, Target Panahan Aman, Cari Benda Tersembunyi, Komidi Kayu)
    playgroundRefs.climbingWall = buildClimbingTower(
      3,
      pgX - 8.0,
      pgZ - 2.0,
      3.0,
      0x5c3415,
      0xd97706,
      'rope-tower',
      'Menara Panjat Tali Hutan',
      'Panjat Menara Rimba!',
      disposables,
      root,
      boxColliders,
      interactiveNodes
    );

    // Jembatan Gantung Hutan (pgX - 4.5 .. pgX + 4.5, pgZ - 8.0)
    for (let i = 0; i < 4; i++) {
      const px = pgX - 3.6 + i * 2.4;
      const pz = pgZ - 8.0;
      const py = getWalkableHeight(px, pz, 3);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.15), frameMat);
      plank.position.set(px, py + 0.28 + Math.sin(i * 0.9) * 0.14, pz);
      root.add(plank);
      pgObstacles.push({
        id: `g3-bridge-${i}`,
        kind: 'balance-beam',
        x: px,
        z: pz,
        radius: 1.25,
        label: `Jembatan Gantung ${i + 1}`,
        mesh: plank,
        completed: false,
      });
    }

    // Komidi Putar Kayu Rimba (pgX + 0.5, pgZ + 0.5)
    const carX = pgX + 0.5;
    const carZ = pgZ + 0.5;
    const carY = getWalkableHeight(carX, carZ, 3);
    const carRoot = new THREE.Group();
    carRoot.position.set(carX, carY, carZ);
    const carSpinGroup = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.95, 0.22, 16), frameMat);
    disk.position.y = 0.12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 2.5, 10), primaryMat);
    pole.position.y = 1.35;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.85, 8), secondaryMat);
    canopy.position.y = 2.65;
    carSpinGroup.add(disk, pole, canopy);
    const carSeatAnchorG3 = new THREE.Object3D();
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const sx = Math.cos(ang) * 1.22;
      const sz = Math.sin(ang) * 1.22;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.58), i % 2 === 0 ? primaryMat : accentMat);
      seat.position.set(sx, 0.55, sz);
      seat.rotation.y = Math.PI - ang;
      carSpinGroup.add(seat);
      if (i === 0) {
        carSeatAnchorG3.position.set(sx, 0.72, sz);
        carSeatAnchorG3.rotation.y = Math.PI - ang;
        carSpinGroup.add(carSeatAnchorG3);
      }
    }
    const carOrb = makeNodeOrb(0x0d9488, 3.25, disposables);
    carRoot.add(carSpinGroup, carOrb);
    root.add(carRoot);
    circleColliders.push({ x: carX, z: carZ, radius: 0.45 });
    interactiveNodes.push({
      id: 'pg-carousel-ride',
      regionId: 'taman-bermain',
      category: 'carousel-ride',
      label: 'Naik Putaran Rimba',
      sublabel: 'Duduk & Berputar!',
      x: carX,
      z: carZ,
      radius: 2.65,
      detailText: 'Berputar di wahana kayu rimba! Tekan W untuk berputar cepat, Lompat untuk turun.',
      mesh: carRoot,
      statusMesh: carOrb,
    });
    playgroundRefs.carousel = {
      x: carX,
      z: carZ,
      y: carY,
      radius: 1.9,
      seatRadius: 1.22,
      spinGroup: carSpinGroup,
      seatAnchor: carSeatAnchorG3,
      speed: 0.72,
    };

    // Area Panahan / Target Aman (3 Target Rings at pgX + 7.5, pgZ + 1.5)
    const targetRings: NonNullable<Grade1PlaygroundRuntimeRefs['targetRings']> = [];
    [0, 1, 2].forEach((ti) => {
      const tx = pgX + 6.5 + ti * 1.8;
      const tz = pgZ + 0.5 + (ti % 2) * 1.6;
      const ty = getWalkableHeight(tx, tz, 3);
      const tg = new THREE.Group();
      tg.position.set(tx, ty, tz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), frameMat);
      post.position.y = 0.7;
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
      disposables.push(ringMat);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 16), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.35;
      const orb = makeNodeOrb(0xf59e0b, 2.35, disposables);
      tg.add(post, ring, orb);
      root.add(tg);
      circleColliders.push({ x: tx, z: tz, radius: 0.4 });
      targetRings.push({ id: `g3-target-${ti + 1}`, x: tx, z: tz, hit: false, mesh: ring });
      interactiveNodes.push({
        id: `g3-target-hit-${ti + 1}`,
        regionId: 'taman-bermain',
        category: 'target-hit',
        label: `Bidik Target Aman #${ti + 1}`,
        sublabel: 'Latihan Fokus Panahan Busa',
        x: tx,
        z: tz,
        radius: 2.5,
        detailText: `Tepat sasaran! Kamu membidik Target Aman #${ti + 1}!`,
        mesh: tg,
        statusMesh: orb,
      });
    });
    playgroundRefs.targetRings = targetRings;

    // Cari Benda Tersembunyi Rimba (pgX - 3.5, pgZ + 7.0)
    playgroundRefs.ballPit = buildCollectibleItemsRing(
      3,
      pgX - 3.5,
      pgZ + 7.0,
      0x047857,
      [
        { id: 'g3-relic-1', label: 'Kompas Kayu', hex: 0xfbbf24, ox: -0.7, oz: 0.2 },
        { id: 'g3-relic-2', label: 'Daun Zamrud', hex: 0x10b981, ox: 0.7, oz: -0.2 },
        { id: 'g3-relic-3', label: 'Lentera Rimba', hex: 0xf97316, ox: 0.15, oz: 0.75 },
        { id: 'g3-relic-4', label: 'Batu Sungai', hex: 0x06b6d4, ox: -0.15, oz: -0.75 },
      ],
      disposables,
      root,
      interactiveNodes,
      'g3-benda-rimba',
      'Cari Benda Tersembunyi Rimba',
      'Temukan 4 Benda Ekosistem!',
      'Temukan 4 benda petualang hutan yang tersembunyi!'
    );

    playgroundRefs.playgroundStars = addPlaygroundStarsAndBooths(
      3,
      pgX,
      pgZ,
      [
        { gameId: 'math', title: 'PECAHAN & HITUNG', sub: 'Perkalian & Pembagian', bgHex: '#059669', colorHex: 0x059669 },
        { gameId: 'indo', title: 'PARAGRAF RIMBA', sub: 'Ide Pokok & Kosakata', bgHex: '#0284c7', colorHex: 0x0284c7 },
        { gameId: 'color-shape', title: 'SIMETRI & SUDUT', sub: 'Bentuk & Pola Hutan', bgHex: '#9333ea', colorHex: 0x9333ea },
        { gameId: 'motoric', title: 'TANGKAS RIMBA', sub: 'Lompat & Keseimbangan', bgHex: '#ea580c', colorHex: 0xea580c },
        { gameId: 'logic', title: 'EKOSISTEM LOGIS', sub: 'Rantai Makhluk Hidup', bgHex: '#db2777', colorHex: 0xdb2777 },
      ],
      maxAniso,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );
  } else if (grade === 4) {
    // GRADE 4: ARENA EKSPEDISI (Dinding Panjat, Rintangan Bergerak, Tuas Pembuka Gerbang, Labirin Mini, Jungkat Mekanik)
    playgroundRefs.climbingWall = buildClimbingTower(
      4,
      pgX - 8.5,
      pgZ - 4.0,
      3.4,
      0x1e3a8a,
      0xf59e0b,
      'rock-wall',
      'Panjat Dinding Ekspedisi',
      'Tebing Pegangan Warna!',
      disposables,
      root,
      boxColliders,
      interactiveNodes
    );

    // Jalur Rintangan Bergerak (2 Moving Platforms at pgX - 2 .. +4, pgZ - 7.5)
    const platMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35 });
    disposables.push(platMat);
    const movingPlatforms: NonNullable<Grade1PlaygroundRuntimeRefs['movingPlatforms']> = [
      { id: 'g4-mp-1', bx: pgX - 2.0, bz: pgZ - 7.5, ampX: 1.8, ampZ: 0, speed: 1.5, phase: 0 },
      { id: 'g4-mp-2', bx: pgX + 3.2, bz: pgZ - 7.5, ampX: 0, ampZ: 1.6, speed: 1.7, phase: 1.2 },
    ].map((mp) => {
      const py = getWalkableHeight(mp.bx, mp.bz, 4);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 2.2), platMat);
      mesh.position.set(mp.bx, py + 0.22, mp.bz);
      mesh.castShadow = true;
      root.add(mesh);
      return {
        id: mp.id,
        mesh,
        baseX: mp.bx,
        baseY: py + 0.22,
        baseZ: mp.bz,
        ampX: mp.ampX,
        ampZ: mp.ampZ,
        speed: mp.speed,
        phase: mp.phase,
        halfW: 1.1,
        halfD: 1.1,
        topY: py + 0.34,
      };
    });
    playgroundRefs.movingPlatforms = movingPlatforms;

    // Tuas Pembuka Gerbang (pgX + 7.5, pgZ - 3.0)
    const gateX = pgX + 7.5;
    const gateZ = pgZ - 4.2;
    const gateY = getWalkableHeight(gateX, gateZ, 4);
    const gateGroup = new THREE.Group();
    gateGroup.position.set(gateX, gateY, gateZ);
    [-1.4, 1.4].forEach((gx) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.8, 0.4), frameMat);
      p.position.set(gx, 1.4, 0);
      gateGroup.add(p);
    });
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 0.24), secondaryMat);
    gateLeaf.position.set(0, 1.1, 0);
    const leverStand = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.4), primaryMat);
    leverStand.position.set(-2.2, 0.4, 1.5);
    const leverHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), accentMat);
    leverHandle.position.set(-2.2, 1.0, 1.5);
    leverHandle.rotation.z = 0.45;
    const gateOrb = makeNodeOrb(0xf59e0b, 2.0, disposables);
    gateOrb.position.set(-2.2, 1.8, 1.5);
    gateGroup.add(gateLeaf, leverStand, leverHandle, gateOrb);
    root.add(gateGroup);
    const gateCollider: BoxCollider = { minX: gateX - 1.3, maxX: gateX + 1.3, minZ: gateZ - 0.3, maxZ: gateZ + 0.3 };
    boxColliders.push(gateCollider);
    playgroundRefs.leverGates = [
      {
        id: 'g4-expedition-gate',
        x: gateX,
        z: gateZ,
        opened: false,
        doorLeaf: gateLeaf,
        closedY: 1.1,
        openY: 3.1,
        leverHandle,
        collider: gateCollider,
      },
    ];
    interactiveNodes.push({
      id: 'g4-lever-gate-node',
      regionId: 'taman-bermain',
      category: 'lever-gate',
      gateId: 'g4-expedition-gate',
      label: 'Tarik Tuas Gerbang Ekspedisi',
      sublabel: 'Buka / Tutup Gerbang Baja',
      x: gateX - 2.2,
      z: gateZ + 1.5,
      radius: 2.5,
      detailText: 'Tuas ekspedisi ditarik! Gerbang terbuka lebar untuk dilewati!',
      mesh: gateGroup,
      statusMesh: gateOrb,
    });

    // Labirin Mini Ekspedisi (pgX - 3.5, pgZ + 6.5)
    const mzX = pgX - 3.5;
    const mzZ = pgZ + 6.5;
    const mzY = getWalkableHeight(mzX, mzZ, 4);
    const mzWallMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65 });
    disposables.push(mzWallMat);
    [
      { cx: mzX - 3.2, cz: mzZ, w: 0.5, d: 6.4 },
      { cx: mzX + 3.2, cz: mzZ, w: 0.5, d: 6.4 },
      { cx: mzX, cz: mzZ - 3.2, w: 6.4, d: 0.5 },
      { cx: mzX - 0.6, cz: mzZ + 0.2, w: 3.4, d: 0.5 },
    ].forEach((mw) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(mw.w, 1.35, mw.d), mzWallMat);
      m.position.set(mw.cx, mzY + 0.68, mw.cz);
      root.add(m);
      boxColliders.push({ minX: mw.cx - mw.w / 2, maxX: mw.cx + mw.w / 2, minZ: mw.cz - mw.d / 2, maxZ: mw.cz + mw.d / 2 });
    });

    // Rideable Seesaw Mekanik at (pgX + 6.5, pgZ + 5.5)
    const ssX = pgX + 6.5;
    const ssZ = pgZ + 5.5;
    const ssY = getWalkableHeight(ssX, ssZ, 4);
    const ssGroup = new THREE.Group();
    ssGroup.position.set(ssX, ssY, ssZ);
    const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), accentMat);
    fulcrum.position.y = 0.36;
    const seesawBeam = new THREE.Group();
    seesawBeam.position.y = 0.68;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.54), secondaryMat);
    const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.58), primaryMat);
    seatL.position.set(-1.6, 0.1, 0);
    const seatLAnchor = new THREE.Object3D();
    seatLAnchor.position.set(-1.6, 0.17, 0);
    const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.58), accentMat);
    seatR.position.set(1.6, 0.1, 0);
    const seatRAnchor = new THREE.Object3D();
    seatRAnchor.position.set(1.6, 0.17, 0);
    seesawBeam.add(plank, seatL, seatLAnchor, seatR, seatRAnchor);
    const ssOrb = makeNodeOrb(0x0284c7, 1.65, disposables);
    ssGroup.add(fulcrum, seesawBeam, ssOrb);
    root.add(ssGroup);
    circleColliders.push({ x: ssX, z: ssZ, radius: 0.55 });
    const seesawBuddyRig = createCartoonCharacter(
      { skin: 0xf1c29b, hair: 0x1e293b, shirt: 0xf8fafc, vest: 0x0284c7, pants: 0x1e293b, scarf: 0xf59e0b },
      { grade: 4, isNpc: true, hasBackpack: false }
    );
    seesawBuddyRig.root.position.set(ssX + 2.45, ssY, ssZ + 0.35);
    seesawBuddyRig.root.rotation.y = -Math.PI * 0.5;
    root.add(seesawBuddyRig.root);
    interactiveNodes.push({
      id: 'pg-seesaw-ride',
      regionId: 'taman-bermain',
      category: 'seesaw-ride',
      label: 'Naik Jungkat Ekspedisi',
      sublabel: 'Keseimbangan Tim!',
      x: ssX - 1.55,
      z: ssZ + 0.65,
      radius: 2.55,
      detailText: 'Main jungkat-jungkit mekanik! Tekan W/S untuk berjungkat, Lompat untuk turun.',
      mesh: ssGroup,
      statusMesh: ssOrb,
    });
    playgroundRefs.seesawBeam = seesawBeam;
    playgroundRefs.seesaw = {
      x: ssX,
      z: ssZ,
      y: ssY,
      seatLOffsetX: -1.6,
      seatROffsetX: 1.6,
      seatLAnchor,
      seatRAnchor,
      buddyRig: seesawBuddyRig,
      buddyStandingPos: { x: ssX + 2.45, y: ssY, z: ssZ + 0.35 },
    };

    playgroundRefs.playgroundStars = addPlaygroundStarsAndBooths(
      4,
      pgX,
      pgZ,
      [
        { gameId: 'math', title: 'OPERASI & FPB', sub: 'Faktor & Kelipatan', bgHex: '#059669', colorHex: 0x059669 },
        { gameId: 'indo', title: 'TEKS EKSPEDISI', sub: 'Gagasan Pokok & Baku', bgHex: '#0284c7', colorHex: 0x0284c7 },
        { gameId: 'color-shape', title: 'SUDUT & LUAS', sub: 'Ukur Bangun Ekspedisi', bgHex: '#9333ea', colorHex: 0x9333ea },
        { gameId: 'motoric', title: 'KETANGKASAN TIM', sub: 'Lintasan Bergerak', bgHex: '#ea580c', colorHex: 0xea580c },
        { gameId: 'logic', title: 'SANDI EKSPEDISI', sub: 'Pola & Pecahan Senilai', bgHex: '#db2777', colorHex: 0xdb2777 },
      ],
      maxAniso,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );
  } else if (grade === 5) {
    // GRADE 5: ARENA STRATEGI & INOVASI (Labirin Logika Energi, Arena Robot Mini, Lintasan Bola Target, Teka-Teki Urutan 1->2->3)
    // Labirin Logika Energi (pgX - 6.5, pgZ + 5.5)
    const mzX = pgX - 6.5;
    const mzZ = pgZ + 5.5;
    const mzY = getWalkableHeight(mzX, mzZ, 5);
    const eWallMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.45 });
    disposables.push(eWallMat);
    [
      { cx: mzX - 3.4, cz: mzZ, w: 0.45, d: 6.8 },
      { cx: mzX + 3.4, cz: mzZ, w: 0.45, d: 6.8 },
      { cx: mzX, cz: mzZ - 3.4, w: 6.8, d: 0.45 },
      { cx: mzX - 0.8, cz: mzZ + 0.4, w: 3.6, d: 0.45 },
    ].forEach((mw) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(mw.w, 1.4, mw.d), eWallMat);
      m.position.set(mw.cx, mzY + 0.7, mw.cz);
      root.add(m);
      boxColliders.push({ minX: mw.cx - mw.w / 2, maxX: mw.cx + mw.w / 2, minZ: mw.cz - mw.d / 2, maxZ: mw.cz + mw.d / 2 });
    });

    // Teka-Teki Urutan 1 -> 2 -> 3 at (pgX - 1.5, pgZ - 6.5)
    const seqPads: NonNullable<Grade1PlaygroundRuntimeRefs['sequencePads']> = [];
    const padColors = [0xef4444, 0xfacc15, 0x10b981];
    [1, 2, 3].forEach((stepNum, idx) => {
      const px = pgX - 4.2 + idx * 3.0;
      const pz = pgZ - 7.0;
      const py = getWalkableHeight(px, pz, 5);
      const pMat = new THREE.MeshStandardMaterial({ color: padColors[idx], roughness: 0.4 });
      disposables.push(pMat);
      const padGroup = new THREE.Group();
      padGroup.position.set(px, py, pz);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.22, 16), pMat);
      mesh.position.set(0, 0.11, 0);
      const labelSign = makeBanner(`PAD ${stepNum}`, `Langkah #${stepNum}`, '#334155', 1.3, 0.5, maxAniso, disposables);
      labelSign.position.set(0, 1.05, 0);
      padGroup.add(mesh, labelSign);
      root.add(padGroup);
      seqPads.push({ id: `g5-seq-${stepNum}`, step: stepNum, x: px, z: pz, mesh, activated: false });
      interactiveNodes.push({
        id: `g5-seq-node-${stepNum}`,
        regionId: 'taman-bermain',
        category: 'sequence-pad',
        stepIndex: stepNum,
        label: `Injak Pad Urutan #${stepNum}`,
        sublabel: 'Urutan Logika 1 → 2 → 3',
        x: px,
        z: pz,
        radius: 1.85,
        detailText: `Mengaktifkan Pad #${stepNum}! Ikuti urutan 1 → 2 → 3.`,
        mesh: padGroup,
      });
    });
    playgroundRefs.sequencePads = seqPads;

    // Arena Robot Mini + Hover Platform (pgX + 6.5, pgZ - 4.5)
    const carX = pgX + 6.5;
    const carZ = pgZ - 4.5;
    const carY = getWalkableHeight(carX, carZ, 5);
    const carRoot = new THREE.Group();
    carRoot.position.set(carX, carY, carZ);
    const carSpinGroup = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.2, 20), accentMat);
    deck.position.y = 0.12;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 2.3, 12), frameMat);
    hub.position.y = 1.25;
    carSpinGroup.add(deck, hub);
    const carSeatAnchorG5 = new THREE.Object3D();
    for (let ri = 0; ri < 4; ri++) {
      const ang = (ri / 4) * Math.PI * 2;
      const sx = Math.cos(ang) * 1.25;
      const sz = Math.sin(ang) * 1.25;
      const robotBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.65), ri % 2 === 0 ? primaryMat : secondaryMat);
      robotBody.position.set(sx, 0.55, sz);
      robotBody.rotation.y = Math.PI - ang;
      carSpinGroup.add(robotBody);
      if (ri === 0) {
        carSeatAnchorG5.position.set(sx, 0.77, sz);
        carSeatAnchorG5.rotation.y = Math.PI - ang;
        carSpinGroup.add(carSeatAnchorG5);
      }
    }
    const carOrb = makeNodeOrb(0x0ea5e9, 2.8, disposables);
    carRoot.add(carSpinGroup, carOrb);
    root.add(carRoot);
    circleColliders.push({ x: carX, z: carZ, radius: 0.45 });
    interactiveNodes.push({
      id: 'pg-carousel-ride',
      regionId: 'taman-bermain',
      category: 'carousel-ride',
      label: 'Naik Platform Robot Mini',
      sublabel: 'Uji Putaran Giroskop',
      x: carX,
      z: carZ,
      radius: 2.65,
      detailText: 'Berputar bersama robot mini! Tekan W untuk percepat, Lompat untuk turun.',
      mesh: carRoot,
      statusMesh: carOrb,
    });
    playgroundRefs.carousel = {
      x: carX,
      z: carZ,
      y: carY,
      radius: 1.95,
      seatRadius: 1.25,
      spinGroup: carSpinGroup,
      seatAnchor: carSeatAnchorG5,
      speed: 0.8,
    };

    // Lintasan Bola Target (pgX + 5.5, pgZ + 4.5 -> Goal pgX + 5.5, pgZ + 10.5)
    playgroundRefs.soccerBall = buildSoccerField(
      5,
      pgX + 5.5,
      pgZ + 4.0,
      pgX + 5.5,
      pgZ + 10.2,
      0x0ea5e9,
      whiteMat,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );

    playgroundRefs.playgroundStars = addPlaygroundStarsAndBooths(
      5,
      pgX,
      pgZ,
      [
        { gameId: 'math', title: 'DESIMAL & VOLUME', sub: 'Kubus, Balok & Skala', bgHex: '#059669', colorHex: 0x059669 },
        { gameId: 'indo', title: 'ANALISIS TEKS', sub: 'Ringkasan & Fakta Ilmiah', bgHex: '#0284c7', colorHex: 0x0284c7 },
        { gameId: 'color-shape', title: 'JARING & SKALA', sub: 'Geometri Ruang Sains', bgHex: '#9333ea', colorHex: 0x9333ea },
        { gameId: 'motoric', title: 'REFLEKS ROBOT', sub: 'Urutan & Target Cepat', bgHex: '#ea580c', colorHex: 0xea580c },
        { gameId: 'logic', title: 'STRATEGI ENERGI', sub: 'Rangkaian & Logika 1-2-3', bgHex: '#db2777', colorHex: 0xdb2777 },
      ],
      maxAniso,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );
  } else {
    // GRADE 6: ARENA TANTANGAN JUARA (Parkour Bertingkat, Jembatan Keseimbangan Emas, Labirin Besar Juara, Arena Kompetisi Utama)
    playgroundRefs.climbingWall = buildClimbingTower(
      6,
      pgX - 8.5,
      pgZ - 4.5,
      3.8,
      0x312e81,
      0xfbbf24,
      'parkour-tower',
      'Panjat Menara Parkour Juara',
      'Parkour Bertingkat!',
      disposables,
      root,
      boxColliders,
      interactiveNodes
    );

    // Jembatan Keseimbangan Emas + Moving Platform + Hurdles (pgX - 2.5 .. +5.5, pgZ - 7.5)
    const goldBeamMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.45, roughness: 0.3 });
    disposables.push(goldBeamMat);
    const goldBeam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.65), goldBeamMat);
    const gbY = getWalkableHeight(pgX - 1.5, pgZ - 7.5, 6);
    goldBeam.position.set(pgX - 1.5, gbY + 0.25, pgZ - 7.5);
    root.add(goldBeam);
    pgObstacles.push({
      id: 'g6-gold-balance',
      kind: 'balance-beam',
      x: pgX - 1.5,
      z: pgZ - 7.5,
      radius: 2.1,
      label: 'Jembatan Keseimbangan Emas',
      mesh: goldBeam,
      completed: false,
    });

    const mpY = getWalkableHeight(pgX + 4.0, pgZ - 7.5, 6);
    const mpMesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 2.3), primaryMat);
    mpMesh.position.set(pgX + 4.0, mpY + 0.22, pgZ - 7.5);
    root.add(mpMesh);
    playgroundRefs.movingPlatforms = [
      {
        id: 'g6-parkour-raft',
        mesh: mpMesh,
        baseX: pgX + 4.0,
        baseY: mpY + 0.22,
        baseZ: pgZ - 7.5,
        ampX: 2.1,
        ampZ: 0,
        speed: 1.85,
        phase: 0,
        halfW: 1.15,
        halfD: 1.15,
        topY: mpY + 0.34,
      },
    ];

    // Labirin Besar Juara + Tuas Gerbang Emas (pgX - 4.5, pgZ + 6.5)
    const mzX = pgX - 4.5;
    const mzZ = pgZ + 6.5;
    const mzY = getWalkableHeight(mzX, mzZ, 6);
    const royalWallMat = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.45 });
    disposables.push(royalWallMat);
    [
      { cx: mzX - 4.0, cz: mzZ, w: 0.5, d: 8.0 },
      { cx: mzX + 4.0, cz: mzZ, w: 0.5, d: 8.0 },
      { cx: mzX, cz: mzZ - 4.0, w: 8.0, d: 0.5 },
      { cx: mzX - 1.2, cz: mzZ + 0.6, w: 4.5, d: 0.5 },
      { cx: mzX + 1.2, cz: mzZ - 1.6, w: 4.5, d: 0.5 },
    ].forEach((mw) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(mw.w, 1.5, mw.d), royalWallMat);
      m.position.set(mw.cx, mzY + 0.75, mw.cz);
      root.add(m);
      boxColliders.push({ minX: mw.cx - mw.w / 2, maxX: mw.cx + mw.w / 2, minZ: mw.cz - mw.d / 2, maxZ: mw.cz + mw.d / 2 });
    });

    // Arena Kompetisi Utama: Bola Kompetisi + 3 Pad Urutan Juara
    playgroundRefs.soccerBall = buildSoccerField(
      6,
      pgX + 6.5,
      pgZ + 2.5,
      pgX + 6.5,
      pgZ + 9.2,
      0xfbbf24,
      whiteMat,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );

    const seqPads: NonNullable<Grade1PlaygroundRuntimeRefs['sequencePads']> = [];
    [1, 2, 3].forEach((stepNum, idx) => {
      const px = pgX + 4.0 + idx * 2.5;
      const pz = pgZ - 2.0;
      const py = getWalkableHeight(px, pz, 6);
      const pMat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? 0x7c3aed : idx === 1 ? 0x059669 : 0xfbbf24,
        roughness: 0.35,
      });
      disposables.push(pMat);
      const padGroup = new THREE.Group();
      padGroup.position.set(px, py, pz);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.22, 16), pMat);
      mesh.position.set(0, 0.11, 0);
      padGroup.add(mesh);
      root.add(padGroup);
      seqPads.push({ id: `g6-seq-${stepNum}`, step: stepNum, x: px, z: pz, mesh, activated: false });
      interactiveNodes.push({
        id: `g6-seq-node-${stepNum}`,
        regionId: 'taman-bermain',
        category: 'sequence-pad',
        stepIndex: stepNum,
        label: `Tantangan Pad Juara #${stepNum}`,
        sublabel: 'Urutan Kompetisi 1 → 2 → 3',
        x: px,
        z: pz,
        radius: 1.85,
        detailText: `Langkah Juara #${stepNum} diaktifkan! Selesaikan 1 → 2 → 3.`,
        mesh: padGroup,
      });
    });
    playgroundRefs.sequencePads = seqPads;

    playgroundRefs.playgroundStars = addPlaygroundStarsAndBooths(
      6,
      pgX,
      pgZ,
      [
        { gameId: 'math', title: 'LINGKARAN & PERSEN', sub: 'Rasio, Persen & πr²', bgHex: '#059669', colorHex: 0x059669 },
        { gameId: 'indo', title: 'DEBAT & ARGUMEN', sub: 'Fakta, Opini & Teks Pidato', bgHex: '#0284c7', colorHex: 0x0284c7 },
        { gameId: 'color-shape', title: 'KOORDINAT & RUANG', sub: 'Bangun Gabungan & Sumbu', bgHex: '#9333ea', colorHex: 0x9333ea },
        { gameId: 'motoric', title: 'PARKOUR JUARA', sub: 'Kecepatan & Keseimbangan', bgHex: '#ea580c', colorHex: 0xea580c },
        { gameId: 'logic', title: 'STRATEGI GRANDMASTER', sub: 'Logika Tata Surya & ASEAN', bgHex: '#db2777', colorHex: 0xdb2777 },
      ],
      maxAniso,
      disposables,
      root,
      circleColliders,
      interactiveNodes
    );
  }

  playgroundRefs.obstacles = pgObstacles;
  addPlaygroundBenches(grade, pgX, pgZ, disposables, root, boxColliders, exteriorSeats);

  return {
    root,
    regionGates,
    doorTriggers,
    interactiveNodes,
    exteriorSeats,
    playground: playgroundRefs,
    boxColliders,
    circleColliders,
    disposables,
  };
}
