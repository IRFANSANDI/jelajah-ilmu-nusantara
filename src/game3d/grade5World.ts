import * as THREE from 'three';
import {
  BoxCollider,
  CircleCollider,
  getRawTerrainHeight,
  getRoadCenterZ,
  getRoadTangentYaw,
  GRADE5_BRIDGE,
} from './terrain';
import { createWoodenBridge } from './models';

export type Grade5NodeKind =
  | 'lab-station'
  | 'observatory-dome'
  | 'exam-altar';

export interface Grade5InteractiveNode {
  id: string;
  kind: Grade5NodeKind;
  bab: number;
  label: string;
  x: number;
  z: number;
  mesh?: THREE.Object3D;
}

export interface Grade5Location {
  bab: number;
  chapterId: string;
  name: string;
  shortLabel: string;
  x: number;
  z: number;
  yaw: number;
}

const rz5 = (x: number, off = 0) => getRoadCenterZ(x, 5) + off;

export const GRADE5_LOCATIONS: Grade5Location[] = [
  {
    bab: 1,
    chapterId: 'g5-ipas-1',
    name: 'Gerbang Riset & Bio-Dome Biologi',
    shortLabel: '1. Bio-Dome & Biologi',
    x: -114.0,
    z: rz5(-114.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 2,
    chapterId: 'g5-mat-2',
    name: 'Lab Kimia & Gelas Takar Pecahan',
    shortLabel: '2. Lab Kimia & Pecahan',
    x: -82.0,
    z: rz5(-82.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 3,
    chapterId: 'g5-ipas-4',
    name: 'Rumah Kaca & Zona Ekosistem',
    shortLabel: '3. Rumah Kaca Ekosistem',
    x: -50.0,
    z: rz5(-50.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 4,
    chapterId: 'g5-mat-4',
    name: 'Meja Peta Skala & Arsip Sains',
    shortLabel: '4. Peta Skala',
    x: -4.0,
    z: rz5(-4.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 5,
    chapterId: 'g5-ipas-5',
    name: 'Pembangkit Energi Surya & Angin',
    shortLabel: '5. Pembangkit Energi',
    x: 42.0,
    z: rz5(42.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 6,
    chapterId: 'g5-mat-6',
    name: 'Tangki Kubus & Bengkel Robot',
    shortLabel: '6. Volume & Robotika',
    x: 68.0,
    z: rz5(68.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 7,
    chapterId: 'g5-mat-7',
    name: 'Stasiun Cuaca & Observatorium',
    shortLabel: '7. Stasiun Cuaca',
    x: 92.0,
    z: rz5(92.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 8,
    chapterId: 'g5-ipas-8',
    name: 'Altar Ilmuwan Muda (Ujian Akhir)',
    shortLabel: '8. Altar Ujian Kelas 5',
    x: 116.0,
    z: rz5(116.0),
    yaw: Math.PI * 0.5,
  },
];

export type Grade5Challenge =
  | {
      bab: number;
      type: 'flow-order';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      steps: string[];
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'fraction-mix';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      numeratorA: number;
      denominatorA: number;
      numeratorB: number;
      denominatorB: number;
      targetFraction: string;
      options: string[];
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'classify-match';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      pairs: Array<{ left: string; right: string }>;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'scale-calc';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      unitLabel: string;
      expectedValue: number;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'circuit-switch';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      switches: Array<{ id: string; label: string; mustBeOn: boolean }>;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'cube-volume';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      targetSide: number;
      hint: string;
      explanation: string;
    };

export const GRADE5_CHALLENGES: Grade5Challenge[] = [
  {
    bab: 1,
    type: 'flow-order',
    title: 'Eksperimen Jalur Pernapasan Manusia',
    locationName: 'Bio-Dome Anatomi',
    story:
      'Model paru-paru di Bio-Dome membutuhkan urutan jalur masuknya udara bersih agar oksigen mencapai darah.',
    prompt: 'Susun urutan organ pernapasan manusia dari udara masuk hingga pertukaran gas:',
    steps: [
      'Rongga Hidung (penyaringan udara)',
      'Faring & Laring',
      'Trakea (Batang Tenggorokan)',
      'Bronkus & Bronkiolus',
      'Alveolus di Paru-paru (pertukaran O₂)',
    ],
    hint: 'Udara selalu masuk lewat hidung, melewati tenggorokan (trakea), bercabang di bronkus, lalu berakhir di gelembung paru-paru.',
    explanation:
      'Urutan pernapasan yang benar adalah Hidung → Faring/Laring → Trakea → Bronkus → Alveolus paru-paru.',
  },
  {
    bab: 2,
    type: 'fraction-mix',
    title: 'Racikan Gelas Takar Pecahan',
    locationName: 'Stasiun Gelas Takar',
    story:
      'Kak Vina mencampur 1/2 liter cairan biru dengan 1/4 liter cairan kuning ke dalam gelas takar percobaan.',
    prompt: 'Berapakah jumlah total volume cairan dalam gelas takar? (1/2 + 1/4)',
    numeratorA: 1,
    denominatorA: 2,
    numeratorB: 1,
    denominatorB: 4,
    targetFraction: '3/4 liter',
    options: ['2/6 liter', '3/4 liter', '2/4 liter', '1/3 liter'],
    hint: 'Samakan penyebut menjadi 4 terlebih dahulu: 1/2 = 2/4. Lalu jumlahkan 2/4 + 1/4!',
    explanation:
      'Dengan menyamakan penyebut menjadi 4, diperoleh 2/4 + 1/4 = 3/4 liter.',
  },
  {
    bab: 3,
    type: 'flow-order',
    title: 'Susun Rantai Makanan Ekosistem',
    locationName: 'Akuarium & Taman Ekosistem',
    story:
      'Ekologi Pulau Laboratorium menjaga keseimbangan aliran energi dari produsen hingga pengurai.',
    prompt: 'Urutkan rantai makanan ekosistem sawah berikut dari tingkat trofik awal:',
    steps: [
      'Padi (Produsen)',
      'Belalang (Konsumen I / Herbivora)',
      'Katak (Konsumen II)',
      'Ular (Konsumen III)',
      'Jamur & Bakteri (Pengurai)',
    ],
    hint: 'Dimulai dari tumbuhan hijau (produsen), dimakan pemakan tumbuhan, lalu predator hingga pengurai.',
    explanation:
      'Energi mengalir dari produsen (Padi) → Konsumen I (Belalang) → Konsumen II (Katak) → Konsumen III (Ular) → Pengurai.',
  },
  {
    bab: 4,
    type: 'scale-calc',
    title: 'Kalibrasi Skala Peta Ekspedisi',
    locationName: 'Meja Peta Skala',
    story:
      'Peta Ekspedisi Nusantara memiliki skala 1 : 200.000. Jarak antara dua menara riset pada peta adalah 4 cm.',
    prompt: 'Hitung jarak sebenarnya kedua menara riset tersebut dalam satuan kilometer (km)!',
    unitLabel: 'km',
    expectedValue: 8,
    hint: 'Jarak sebenarnya = 4 cm × 200.000 = 800.000 cm. Ingat: 1 km = 100.000 cm!',
    explanation:
      '4 × 200.000 cm = 800.000 cm. Dibagi 100.000 menjadi 8 km.',
  },
  {
    bab: 5,
    type: 'circuit-switch',
    title: 'Aktifkan Panel Surya & Rangkaian Seri-Aman',
    locationName: 'Gardu Listrik Surya',
    story:
      'Teknisi Dimas perlu menyalakan lampu Observatorium memakai energi bersih tanpa menyebabkan korsleting.',
    prompt:
      'Nyalakan sakelar Sumber Surya, Kabel Seri Utama, dan Sekring Pengaman (matikan sakelar Kabel Terkelupas)!',
    switches: [
      { id: 'solar', label: 'Sakelar Panel Surya', mustBeOn: true },
      { id: 'series', label: 'Kabel Rangkaian Tertutup', mustBeOn: true },
      { id: 'fuse', label: 'Sekring Pengaman', mustBeOn: true },
      { id: 'short', label: 'Kabel Korsleting Tanpa Isolator', mustBeOn: false },
    ],
    hint: 'Arus listrik mengalir hanya pada rangkaian tertutup yang aman. Hindari kabel tanpa isolator.',
    explanation:
      'Rangkaian tertutup dengan sekring pengaman mengalirkan energi surya ke lampu dengan aman.',
  },
  {
    bab: 6,
    type: 'cube-volume',
    title: 'Simulasi Tangki Air Kubus',
    locationName: 'Tangki Volume Kubus',
    story:
      'Bangun tangki cadangan laboratorium berbentuk kubus agar volumenya tepat 64 satuan kubus (64 dm³).',
    prompt: 'Atur panjang sisi rusuk kubus (s) sehingga Volume = s³ = 64 dm³:',
    targetSide: 4,
    hint: 'Cari bilangan yang jika dikalikan 3 kali menghasilkan 64: coba 3×3×3=27, bagaimana dengan 4×4×4?',
    explanation:
      'Kubus dengan rusuk s = 4 dm memiliki volume = 4 × 4 × 4 = 64 dm³.',
  },
  {
    bab: 7,
    type: 'classify-match',
    title: 'Pasangkan Planet & Ciri Cuaca Tata Surya',
    locationName: 'Kubah Observasi Sains',
    story:
      'Data satelit dari Kubah Observasi perlu dicocokkan dengan alat ukur serta fakta tata surya yang benar.',
    prompt: 'Pasangkan setiap istilah di kiri dengan pasangan yang tepat di kanan:',
    pairs: [
      { left: 'Anemometer', right: 'Mengukur kecepatan angin' },
      { left: 'Termometer', right: 'Mengukur suhu udara' },
      { left: 'Planet Terbesar', right: 'Jupiter' },
      { left: 'Pusat Tata Surya', right: 'Matahari' },
    ],
    hint: 'Anemo berarti angin; Termo berarti panas/suhu.',
    explanation:
      'Anemometer mengukur kecepatan angin, termometer mengukur suhu, Matahari pusat tata surya, dan Jupiter planet terbesar.',
  },
  {
    bab: 8,
    type: 'classify-match',
    title: 'Arsip Proklamasi & Tokoh Bangsa',
    locationName: 'Altar Ilmuwan Muda Nusantara',
    story:
      'Sebelum membuka Ujian Akhir Kelas 5, buktikan penguasaanmu terhadap tonggak sejarah kemerdekaan Indonesia.',
    prompt: 'Pasangkan peristiwa/tokoh sejarah dengan keterangan yang tepat:',
    pairs: [
      { left: 'Ir. Soekarno & Moh. Hatta', right: 'Proklamator Kemerdekaan RI' },
      { left: '17 Agustus 1945', right: 'Hari Proklamasi Indonesia' },
      { left: 'Fatmawati', right: 'Penjahit Bendera Merah Putih' },
      { left: 'Sayuti Melik', right: 'Pengetik Naskah Proklamasi' },
    ],
    hint: 'Ingat kembali tokoh pembaca, pengetik naskah, dan penjahit Sang Saka Merah Putih.',
    explanation:
      'Naskah Proklamasi 17 Agustus 1945 diketik oleh Sayuti Melik, dibacakan oleh Soekarno-Hatta, dan bendera dijahit oleh Ibu Fatmawati.',
  },
];

export interface Grade5LabState {
  challengesSolved: number[];
  altarCompleted: boolean;
}

const G5_STORAGE_KEY = 'grade5_lab_progress_v1';

export function loadGrade5LabState(): Grade5LabState {
  if (typeof window === 'undefined') {
    return { challengesSolved: [], altarCompleted: false };
  }
  try {
    const raw = window.localStorage.getItem(G5_STORAGE_KEY);
    if (!raw) return { challengesSolved: [], altarCompleted: false };
    const parsed = JSON.parse(raw) as Partial<Grade5LabState>;
    return {
      challengesSolved: Array.isArray(parsed.challengesSolved) ? parsed.challengesSolved : [],
      altarCompleted: Boolean(parsed.altarCompleted),
    };
  } catch {
    return { challengesSolved: [], altarCompleted: false };
  }
}

export function saveGrade5LabState(state: Grade5LabState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(G5_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export interface Grade5WorldRuntime {
  nodes: Grade5InteractiveNode[];
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
  rotorParts: THREE.Object3D[];
  orbitParts: THREE.Object3D[];
  beaconByBab: Map<number, THREE.Mesh>;
}

function createLabLabelSign(
  text: string,
  accentHex: string,
  maxAniso: number
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const disposables: Array<{ dispose: () => void }> = [];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  disposables.push(tex);

  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.3, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.5 });
  const boardGeo = new THREE.BoxGeometry(2.5, 0.68, 0.12);
  const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
  disposables.push(postGeo, postMat, boardGeo, boardMat);

  const group = new THREE.Group();
  const post = new THREE.Mesh(postGeo, postMat);
  post.position.y = 1.15;
  post.castShadow = true;
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 2.0;
  board.castShadow = true;
  group.add(post, board);
  return { group, disposables };
}

export function buildGrade5World(
  parent: THREE.Object3D,
  woodTex: THREE.Texture,
  roofTex: THREE.Texture,
  maxAniso: number,
  labState: Grade5LabState
): Grade5WorldRuntime {
  const disposables: Array<{ dispose: () => void }> = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const nodes: Grade5InteractiveNode[] = [];
  const rotorParts: THREE.Object3D[] = [];
  const orbitParts: THREE.Object3D[] = [];
  const beaconByBab = new Map<number, THREE.Mesh>();

  // 1. Bridge across central river on curved Grade 5 campus boulevard
  const bridge = createWoodenBridge(woodTex);
  bridge.position.set(GRADE5_BRIDGE.centerX, 0, GRADE5_BRIDGE.centerZ);
  parent.add(bridge);

  const whiteLabMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const slateFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.5 });
  const skyAccentMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
  const violetMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.45 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.55, roughness: 0.28 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.55,
    roughness: 0.12,
    metalness: 0.05,
  });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, color: 0x1d4ed8, roughness: 0.72 });
  disposables.push(whiteLabMat, slateFrameMat, skyAccentMat, violetMat, orangeMat, goldMat, glassMat, roofMat);

  // GERBANG PUSAT RISET at (-121, rz5(-121)) welcoming young scientists
  {
    const gx = -121.0;
    const gz = rz5(gx);
    const gy = getRawTerrainHeight(gx, gz, 5);
    const gate = new THREE.Group();
    gate.position.set(gx, gy - 0.04, gz);
    gate.rotation.y = getRoadTangentYaw(gx, 5);
    [-3.1, 3.1].forEach((oz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.8, 0.65), slateFrameMat);
      col.position.set(0, 1.9, oz);
      col.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), skyAccentMat);
      cap.position.set(0, 4.0, oz);
      gate.add(col, cap);
      circleColliders.push({ x: gx, z: gz + oz, radius: 0.55 });
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 6.9), skyAccentMat);
    beam.position.set(0, 3.85, 0);
    gate.add(beam);
    parent.add(gate);
  }

  const addBeacon = (bab: number, x: number, y: number, z: number) => {
    const solved = labState.challengesSolved.includes(bab);
    const bGeo = new THREE.OctahedronGeometry(0.32, 0);
    const bMat = new THREE.MeshStandardMaterial({
      color: solved ? 0xfacc15 : 0x38bdf8,
      emissive: solved ? 0xd97706 : 0x0284c7,
      emissiveIntensity: 0.75,
    });
    disposables.push(bGeo, bMat);
    const mesh = new THREE.Mesh(bGeo, bMat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    beaconByBab.set(bab, mesh);
    orbitParts.push(mesh);
  };

  // ==================== BAB 1: BIO-DOME ANATOMI & LAB BIOLOGI (-114, rz5) ====================
  {
    const cx = -114.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const baseGeo = new THREE.CylinderGeometry(3.2, 3.4, 0.4, 16);
    const domeGeo = new THREE.SphereGeometry(2.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const heartGeo = new THREE.OctahedronGeometry(0.65, 1);
    const heartMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.45 });
    disposables.push(baseGeo, domeGeo, heartGeo, heartMat);

    const base = new THREE.Mesh(baseGeo, whiteLabMat);
    base.position.y = 0.2;
    base.receiveShadow = true;
    const dome = new THREE.Mesh(domeGeo, glassMat);
    dome.position.y = 0.4;
    const heart = new THREE.Mesh(heartGeo, heartMat);
    heart.position.y = 1.6;
    orbitParts.push(heart);
    group.add(base, dome, heart);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 2.8 });

    const sign = createLabLabelSign('1. Lab Biologi & Bio-Dome', '#38bdf8', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.4, gy, cz + 2.8);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.4, z: cz + 2.8, radius: 0.35 });

    addBeacon(1, cx, gy + 3.55, cz);
    nodes.push({ id: 'g5-node-1', kind: 'observatory-dome', bab: 1, label: 'Eksperimen Bio-Dome Organ (Bab 1)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 2: LAB KIMIA & GELAS TAKAR PECAHAN (-82, rz5) ====================
  {
    const cx = -82.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const benchGeo = new THREE.BoxGeometry(3.8, 1.0, 1.5);
    const flaskGeo = new THREE.CylinderGeometry(0.32, 0.38, 1.1, 12);
    const liqBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.3 });
    const liqAmberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.3 });
    disposables.push(benchGeo, flaskGeo, liqBlueMat, liqAmberMat);

    const bench = new THREE.Mesh(benchGeo, whiteLabMat);
    bench.position.y = 0.5;
    bench.castShadow = true;
    const f1 = new THREE.Mesh(flaskGeo, liqBlueMat);
    f1.position.set(-1.0, 1.55, 0);
    const f2 = new THREE.Mesh(flaskGeo, liqAmberMat);
    f2.position.set(0.0, 1.45, 0);
    f2.scale.y = 0.75;
    const f3 = new THREE.Mesh(flaskGeo, glassMat);
    f3.position.set(1.0, 1.55, 0);
    group.add(bench, f1, f2, f3);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.9, maxX: cx + 1.9, minZ: cz - 0.8, maxZ: cz + 0.8, cx, cz, halfW: 1.9, halfD: 0.8, rotY: 0 });

    const sign = createLabLabelSign('2. Lab Kimia & Pecahan', '#f97316', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    // Chemistry Laboratory Pavilion on south side
    const kcz = rz5(cx, 10.5);
    const kGy = getRawTerrainHeight(cx, kcz, 5);
    const chemPav = new THREE.Group();
    chemPav.position.set(cx, kGy - 0.04, kcz);
    const cFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 3.2), whiteLabMat);
    cFloor.position.y = 0.16;
    const cArch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 2.4), slateFrameMat);
    cArch.position.y = 1.45;
    const cOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), violetMat);
    cOrb.position.set(0, 3.1, 0);
    orbitParts.push(cOrb);
    chemPav.add(cFloor, cArch, cOrb);
    parent.add(chemPav);
    boxColliders.push({ minX: cx - 2.1, maxX: cx + 2.1, minZ: kcz - 1.4, maxZ: kcz + 1.4 });

    addBeacon(2, cx, gy + 2.8, cz);
    nodes.push({ id: 'g5-node-2', kind: 'lab-station', bab: 2, label: 'Racik Gelas Takar Pecahan (Bab 2)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 3: AKUARIUM EKOSISTEM & RUMAH KACA (-50, rz5) ====================
  {
    const cx = -50.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const plinthGeo = new THREE.BoxGeometry(3.4, 0.7, 2.2);
    const tankGeo = new THREE.BoxGeometry(3.0, 1.6, 1.8);
    const reefGeo = new THREE.ConeGeometry(0.45, 0.9, 6);
    disposables.push(plinthGeo, tankGeo, reefGeo);

    const plinth = new THREE.Mesh(plinthGeo, slateFrameMat);
    plinth.position.y = 0.35;
    const tank = new THREE.Mesh(tankGeo, glassMat);
    tank.position.y = 1.5;
    const coral1 = new THREE.Mesh(reefGeo, orangeMat);
    coral1.position.set(-0.6, 1.2, 0);
    const coral2 = new THREE.Mesh(reefGeo, violetMat);
    coral2.position.set(0.65, 1.15, 0.2);
    group.add(plinth, tank, coral1, coral2);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.7, maxX: cx + 1.7, minZ: cz - 1.1, maxZ: cz + 1.1, cx, cz, halfW: 1.7, halfD: 1.1, rotY: 0 });

    const sign = createLabLabelSign('3. Akuarium Ekosistem', '#0ea5e9', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    addBeacon(3, cx, gy + 3.0, cz);
    nodes.push({ id: 'g5-node-3', kind: 'lab-station', bab: 3, label: 'Susun Rantai Makanan (Bab 3)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 4: MEJA PETA SKALA (-4, rz5) ====================
  {
    const cx = -4.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const tableGeo = new THREE.BoxGeometry(3.4, 0.95, 2.6);
    const mapGeo = new THREE.BoxGeometry(2.8, 0.12, 2.0);
    const mapMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 });
    const pinGeo = new THREE.ConeGeometry(0.18, 0.55, 8);
    disposables.push(tableGeo, mapGeo, mapMat, pinGeo);

    const table = new THREE.Mesh(tableGeo, slateFrameMat);
    table.position.y = 0.48;
    const mapTop = new THREE.Mesh(mapGeo, mapMat);
    mapTop.position.y = 1.0;
    const pin1 = new THREE.Mesh(pinGeo, orangeMat);
    pin1.position.set(-0.7, 1.35, -0.3);
    const pin2 = new THREE.Mesh(pinGeo, goldMat);
    pin2.position.set(0.75, 1.35, 0.35);
    group.add(table, mapTop, pin1, pin2);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.7, maxX: cx + 1.7, minZ: cz - 1.3, maxZ: cz + 1.3, cx, cz, halfW: 1.7, halfD: 1.3, rotY: 0 });

    const sign = createLabLabelSign('4. Meja Peta & Skala', '#7c3aed', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    addBeacon(4, cx, gy + 2.55, cz);
    nodes.push({ id: 'g5-node-4', kind: 'lab-station', bab: 4, label: 'Hitung Skala Peta Ekspedisi (Bab 4)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 5: PEMBANGKIT ENERGI SURYA & KINCIR ANGIN (42, rz5) ====================
  {
    const cx = 42.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const towerGeo = new THREE.CylinderGeometry(0.18, 0.25, 4.2, 10);
    const hubGeo = new THREE.SphereGeometry(0.32, 10, 10);
    const bladeGeo = new THREE.BoxGeometry(0.24, 1.9, 0.06);
    const panelGeo = new THREE.BoxGeometry(2.6, 0.14, 1.6);
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.55, roughness: 0.25 });
    disposables.push(towerGeo, hubGeo, bladeGeo, panelGeo, solarMat);

    const tower = new THREE.Mesh(towerGeo, whiteLabMat);
    tower.position.set(-1.3, 2.1, 0);
    tower.castShadow = true;

    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(-1.3, 4.05, 0.28);
    const hub = new THREE.Mesh(hubGeo, orangeMat);
    rotorPivot.add(hub);
    for (let b = 0; b < 3; b++) {
      const bHolder = new THREE.Group();
      bHolder.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, skyAccentMat);
      blade.position.y = 0.95;
      bHolder.add(blade);
      rotorPivot.add(bHolder);
    }
    rotorParts.push(rotorPivot);

    const panelStand = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 0.3), slateFrameMat);
    panelStand.position.set(1.3, 0.5, 0);
    const panel = new THREE.Mesh(panelGeo, solarMat);
    panel.position.set(1.3, 1.1, 0);
    panel.rotation.x = 0.42;
    disposables.push(panelStand.geometry);

    group.add(tower, rotorPivot, panelStand, panel);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx - 1.3, z: cz, radius: 0.7 });
    boxColliders.push({ minX: cx + 0.0, maxX: cx + 2.6, minZ: cz - 0.85, maxZ: cz + 0.85, cx: cx + 1.3, cz, halfW: 1.3, halfD: 0.85, rotY: 0 });

    const sign = createLabLabelSign('5. Pembangkit Energi', '#facc15', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.4, radius: 0.35 });

    addBeacon(5, cx + 1.3, gy + 2.6, cz);
    nodes.push({ id: 'g5-node-5', kind: 'lab-station', bab: 5, label: 'Rangkai Panel Surya & Listrik (Bab 5)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 6: TANGKI VOLUME KUBUS + BENGKEL ROBOT (68, rz5) ====================
  {
    const cx = 68.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const cubeFrameGeo = new THREE.BoxGeometry(2.1, 2.1, 2.1);
    const innerCubeGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const magnetGeo = new THREE.TorusGeometry(0.65, 0.16, 10, 18, Math.PI);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    disposables.push(cubeFrameGeo, innerCubeGeo, magnetGeo, redMat);

    const tankCube = new THREE.Mesh(cubeFrameGeo, glassMat);
    tankCube.position.y = 1.15;
    const innerCube = new THREE.Mesh(innerCubeGeo, skyAccentMat);
    innerCube.position.y = 0.65;
    const magnet = new THREE.Mesh(magnetGeo, redMat);
    magnet.position.set(1.65, 1.45, 0);
    magnet.rotation.z = Math.PI;
    orbitParts.push(magnet);

    group.add(tankCube, innerCube, magnet);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.2, maxX: cx + 1.2, minZ: cz - 1.2, maxZ: cz + 1.2, cx, cz, halfW: 1.2, halfD: 1.2, rotY: 0 });

    const sign = createLabLabelSign('6. Kubus & Robotika', '#0284c7', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    // South side: Pusat Teknologi & Bengkel Robot 3D
    const rcz = rz5(cx, 10.5);
    const rGy = getRawTerrainHeight(cx, rcz, 5);
    const roboShop = new THREE.Group();
    roboShop.position.set(cx, rGy - 0.04, rcz);
    roboShop.rotation.y = Math.PI;
    const rTable = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 2.0), slateFrameMat);
    rTable.position.y = 0.45;
    const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.65), skyAccentMat);
    rTorso.position.set(0, 1.42, 0);
    const rHead = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.55), whiteLabMat);
    rHead.position.set(0, 2.25, 0);
    const rVisor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.08), goldMat);
    rVisor.position.set(0, 2.28, 0.28);
    const rAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), orangeMat);
    rAnt.position.set(0, 2.75, 0);
    const roboSign = createLabLabelSign('Bengkel Robot & Tek', '#38bdf8', maxAniso);
    disposables.push(...roboSign.disposables);
    roboSign.group.position.set(2.8, 0, 1.6);
    roboShop.add(rTable, rTorso, rHead, rVisor, rAnt, roboSign.group);
    parent.add(roboShop);
    boxColliders.push({ minX: cx - 1.85, maxX: cx + 1.85, minZ: rcz - 1.05, maxZ: rcz + 1.05 });

    addBeacon(6, cx, gy + 3.0, cz);
    nodes.push({ id: 'g5-node-6', kind: 'lab-station', bab: 6, label: 'Hitung Tangki Kubus s³ (Bab 6)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 7: STASIUN CUACA & KUBAH OBSERVASI (92, rz5) ====================
  {
    const cx = 92.0;
    const cz = rz5(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const pedGeo = new THREE.CylinderGeometry(1.8, 2.1, 0.8, 12);
    const globeGeo = new THREE.SphereGeometry(0.75, 16, 16);
    const ringGeo = new THREE.TorusGeometry(1.25, 0.06, 8, 24);
    disposables.push(pedGeo, globeGeo, ringGeo);

    const ped = new THREE.Mesh(pedGeo, whiteLabMat);
    ped.position.y = 0.4;
    const globe = new THREE.Mesh(globeGeo, skyAccentMat);
    globe.position.y = 1.65;
    const ring = new THREE.Mesh(ringGeo, goldMat);
    ring.position.y = 1.65;
    ring.rotation.x = 0.55;
    orbitParts.push(ring);

    // Spinning weather anemometer mast beside the dome
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), slateFrameMat);
    mast.position.set(-2.3, 1.6, 0.4);
    const anemoArm = new THREE.Group();
    anemoArm.position.set(-2.3, 3.25, 0.4);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), orangeMat);
      cup.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
      anemoArm.add(cup);
    }
    orbitParts.push(anemoArm);

    group.add(ped, globe, ring, mast, anemoArm);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 2.1 });

    const sign = createLabLabelSign('7. Stasiun Cuaca & Planet', '#f97316', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.4, radius: 0.35 });

    addBeacon(7, cx, gy + 3.1, cz);
    nodes.push({ id: 'g5-node-7', kind: 'observatory-dome', bab: 7, label: 'Observasi Cuaca & Tata Surya (Bab 7)', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== BAB 8: ALTAR ILMUWAN MUDA & UJIAN AKHIR (116, rz5) ====================
  {
    const cx = 116.0;
    const cz = rz5(cx, -11.2);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const stair1Geo = new THREE.BoxGeometry(5.6, 0.35, 5.6);
    const stair2Geo = new THREE.BoxGeometry(4.2, 0.35, 4.2);
    const colGeo = new THREE.CylinderGeometry(0.22, 0.25, 3.0, 10);
    const roofCapGeo = new THREE.ConeGeometry(3.4, 1.4, 4);
    const trophyGeo = new THREE.OctahedronGeometry(0.58, 0);
    disposables.push(stair1Geo, stair2Geo, colGeo, roofCapGeo, trophyGeo);

    const s1 = new THREE.Mesh(stair1Geo, whiteLabMat);
    s1.position.y = 0.17;
    const s2 = new THREE.Mesh(stair2Geo, slateFrameMat);
    s2.position.y = 0.52;
    group.add(s1, s2);

    const corners: Array<[number, number]> = [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]];
    corners.forEach(([px, pz]) => {
      const col = new THREE.Mesh(colGeo, whiteLabMat);
      col.position.set(px, 2.0, pz);
      col.castShadow = true;
      group.add(col);
    });

    const roof = new THREE.Mesh(roofCapGeo, roofMat);
    roof.position.y = 4.15;
    roof.rotation.y = Math.PI * 0.25;
    const trophy = new THREE.Mesh(trophyGeo, goldMat);
    trophy.position.y = 1.9;
    orbitParts.push(trophy);
    group.add(roof, trophy);

    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 2.3 });

    const sign = createLabLabelSign('8. Altar Ujian Kelas 5', '#facc15', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx - 3.6, gy, cz + 2.8);
    parent.add(sign.group);
    circleColliders.push({ x: cx - 3.6, z: cz + 2.8, radius: 0.35 });

    addBeacon(8, cx, gy + 5.2, cz);
    nodes.push({ id: 'g5-node-8', kind: 'exam-altar', bab: 8, label: 'Altar Sejarah & Ujian Akhir Kelas 5', x: cx, z: rz5(cx, -6.8), mesh: group });
  }

  // ==================== RUMAH KACA (GREENHOUSE) & KEBUN PERCOBAAN BOTANI (-50, rz5(-50, 10.5)) ====================
  {
    const cx = -50.0;
    const cz = rz5(cx, 10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const bedGeo = new THREE.BoxGeometry(3.8, 0.36, 2.6);
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x573b26, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
    const sproutGeo = new THREE.ConeGeometry(0.28, 0.72, 6);
    disposables.push(bedGeo, soilMat, leafMat, sproutGeo);

    const bed = new THREE.Mesh(bedGeo, soilMat);
    bed.position.y = 0.18;
    bed.receiveShadow = true;
    group.add(bed);

    // Translucent glasshouse frame & gable roof over the botanical experiment beds!
    [[-1.85, -1.25], [1.85, -1.25], [-1.85, 1.25], [1.85, 1.25]].forEach(([px, pz]) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), slateFrameMat);
      frame.position.set(px, 1.25, pz);
      group.add(frame);
    });
    const glassWalls = new THREE.Mesh(new THREE.BoxGeometry(3.75, 2.0, 2.55), glassMat);
    glassWalls.position.y = 1.35;
    const glassRoof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.0, 4), glassMat);
    glassRoof.position.y = 2.85;
    glassRoof.rotation.y = Math.PI / 4;
    group.add(glassWalls, glassRoof);

    [-1.0, 0, 1.0].forEach((px) => {
      [-0.45, 0.45].forEach((pz) => {
        const plant = new THREE.Mesh(sproutGeo, leafMat);
        plant.position.set(px, 0.62, pz);
        plant.castShadow = true;
        group.add(plant);
      });
    });

    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.9, maxX: cx + 1.9, minZ: cz - 1.3, maxZ: cz + 1.3, cx, cz, halfW: 1.9, halfD: 1.3, rotY: 0 });

    const sign = createLabLabelSign('Rumah Kaca & Botani', '#10b981', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz - 2.3);
    sign.group.rotation.y = Math.PI;
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz - 2.3, radius: 0.35 });
  }

  // ==================== PERPUSTAKAAN SAINS & ARSIP (-4, rz5(-4, 10.5)) ====================
  {
    const cx = -4.0;
    const cz = rz5(cx, 10.5);
    const gy = getRawTerrainHeight(cx, cz, 5);
    const group = new THREE.Group();
    const baseGeo = new THREE.BoxGeometry(3.8, 0.35, 2.8);
    const shelfGeo = new THREE.BoxGeometry(2.8, 1.9, 0.55);
    const roofGeo = new THREE.ConeGeometry(2.7, 1.0, 4);
    const pillarGeo = new THREE.CylinderGeometry(0.14, 0.16, 2.4, 8);
    disposables.push(baseGeo, shelfGeo, roofGeo, pillarGeo);

    const floor = new THREE.Mesh(baseGeo, whiteLabMat);
    floor.position.y = 0.17;
    const shelf = new THREE.Mesh(shelfGeo, slateFrameMat);
    shelf.position.set(0, 1.25, -0.55);
    shelf.castShadow = true;
    [[-1.6, 1.1], [1.6, 1.1], [-1.6, -1.1], [1.6, -1.1]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(pillarGeo, whiteLabMat);
      p.position.set(px, 1.4, pz);
      p.castShadow = true;
      group.add(p);
    });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 3.0;
    roof.rotation.y = Math.PI * 0.25;
    group.add(floor, shelf, roof);

    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.9, maxX: cx + 1.9, minZ: cz - 1.4, maxZ: cz + 1.4, cx, cz, halfW: 1.9, halfD: 1.4, rotY: 0 });

    const sign = createLabLabelSign('Perpustakaan Sains', '#38bdf8', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx - 2.8, gy, cz - 2.2);
    sign.group.rotation.y = Math.PI;
    parent.add(sign.group);
    circleColliders.push({ x: cx - 2.8, z: cz - 2.2, radius: 0.35 });
  }

  return {
    nodes,
    boxColliders,
    circleColliders,
    disposables,
    rotorParts,
    orbitParts,
    beaconByBab,
  };
}
