import * as THREE from 'three';
import { createWoodenBridge } from './models';
import {
  BoxCollider,
  CircleCollider,
  getRawTerrainHeight,
  getRoadCenterZ,
  getRoadTangentYaw,
  GRADE3_BRIDGE,
} from './terrain';

export type Grade3NodeKind =
  | 'clue-scroll'
  | 'specimen-pod'
  | 'hidden-relic'
  | 'lab-scanner'
  | 'kuil-altar';

export interface Grade3InteractiveNode {
  id: string;
  kind: Grade3NodeKind;
  bab: number;
  label: string;
  x: number;
  z: number;
  message: string;
  statusMesh?: THREE.Object3D;
}

export interface Grade3Location {
  bab: number;
  chapterId: string;
  name: string;
  shortLabel: string;
  x: number;
  z: number;
  yaw: number;
}

const rz3 = (x: number, off = 0) => getRoadCenterZ(x, 3) + off;

export const GRADE3_LOCATIONS: Grade3Location[] = [
  { bab: 1, chapterId: 'g3-bi-1', name: 'Desa Kecil di Tepi Hutan', shortLabel: '1. Desa Tepi Hutan', x: -114, z: rz3(-114), yaw: Math.PI * 0.5 },
  { bab: 2, chapterId: 'g3-bi-2', name: 'Sungai & Jembatan Kayu', shortLabel: '2. Sungai & Jembatan', x: -87, z: rz3(-87), yaw: Math.PI * 0.5 },
  { bab: 3, chapterId: 'g3-bi-3', name: 'Hutan Tropis & Ekosistem', shortLabel: '3. Hutan Tropis', x: -50, z: rz3(-50), yaw: Math.PI * 0.5 },
  { bab: 4, chapterId: 'g3-bi-4', name: 'Kebun & Area Pertanian', shortLabel: '4. Kebun Pertanian', x: -4, z: rz3(-4), yaw: Math.PI * 0.5 },
  { bab: 5, chapterId: 'g3-bi-5', name: 'Air Terjun & Perkemahan Danau', shortLabel: '5. Air Terjun', x: 42, z: rz3(42), yaw: Math.PI * 0.5 },
  { bab: 6, chapterId: 'g3-bi-6', name: 'Gua Misterius', shortLabel: '6. Gua Misterius', x: 68, z: rz3(68), yaw: Math.PI * 0.5 },
  { bab: 7, chapterId: 'g3-bi-7', name: 'Laboratorium Alam & Menara Pandang', shortLabel: '7. Laboratorium Alam', x: 92, z: rz3(92), yaw: Math.PI * 0.5 },
  { bab: 8, chapterId: 'g3-bi-8', name: 'Kuil Pengetahuan (Ujian Akhir)', shortLabel: '8. Kuil Pengetahuan', x: 116, z: rz3(116), yaw: Math.PI * 0.5 },
];

// Non-MCQ Interactive Exploration Challenges (1 tailored interactive puzzle/task per Region/Bab 1..8)
export type Grade3Challenge =
  | {
      bab: number;
      type: 'word-decode';
      title: string;
      locationName: string;
      storyClue: string;
      prompt: string;
      hint: string;
      acceptedAnswers: string[];
      explanation: string;
    }
  | {
      bab: number;
      type: 'number-input';
      title: string;
      locationName: string;
      storyClue: string;
      prompt: string;
      hint: string;
      unit: string;
      expectedNumber: number;
      explanation: string;
    }
  | {
      bab: number;
      type: 'order-sequence';
      title: string;
      locationName: string;
      storyClue: string;
      prompt: string;
      items: string[];
      explanation: string;
    }
  | {
      bab: number;
      type: 'classify-pairs';
      title: string;
      locationName: string;
      storyClue: string;
      prompt: string;
      pairs: Array<{ left: string; right: string }>;
      explanation: string;
    };

export const GRADE3_CHALLENGES: Grade3Challenge[] = [
  {
    bab: 1,
    type: 'classify-pairs',
    title: 'Misi Arsip Desa: Bagian Tumbuhan & Fungsi',
    locationName: 'Desa Kecil di Tepi Hutan',
    storyClue:
      'Penjaga Desa meninggalkan catatan tumbuhan obat yang hilang labelnya. Cocokkan bagian tumbuhan dengan fungsinya!',
    prompt: 'Pasangkan setiap bagian tumbuhan di sebelah kiri dengan fungsi tepatnya di sebelah kanan.',
    pairs: [
      { left: 'Akar', right: 'Menyerap air & mineral' },
      { left: 'Batang', right: 'Mengalirkan zat hara' },
      { left: 'Daun', right: 'Tempat fotosintesis' },
    ],
    explanation:
      'Akar menyerap air dari tanah, batang menyalurkan ke seluruh bagian, dan daun memasak makanan lewat fotosintesis.',
  },
  {
    bab: 2,
    type: 'number-input',
    title: 'Teka-Teki Jembatan Sungai',
    locationName: 'Sungai & Jembatan Kayu',
    storyClue:
      'Papan jembatan memiliki 4 ruas. Setiap ruas disusun dari 18 bilah kayu ulin yang kuat.',
    prompt:
      'Hitunglah jumlah seluruh bilah kayu pada 4 ruas jembatan tersebut (4 × 18)!',
    hint: 'Kalikan 4 dengan 10 (40) lalu tambah 4 × 8 (32).',
    unit: 'bilah kayu',
    expectedNumber: 72,
    explanation: '4 × 18 = (4 × 10) + (4 × 8) = 40 + 32 = 72 bilah kayu.',
  },
  {
    bab: 3,
    type: 'order-sequence',
    title: 'Susun Rantai Makanan Hutan Tropis',
    locationName: 'Hutan Tropis',
    storyClue:
      'Di Hutan Tropis kamu mengamati rumput dimakan rusa atau belalang, lalu dimangsa predator, hingga diurai jamur.',
    prompt:
      'Klik tahapan rantai makanan di bawah ini secara berurutan dari Produsen sampai Pengurai!',
    items: [
      'Padi / Rumput (Produsen)',
      'Belalang (Konsumen I)',
      'Katak Hutan (Konsumen II)',
      'Burung Elang (Konsumen Puncak)',
      'Jamur Pengurai (Dekomposer)',
    ],
    explanation:
      'Energi mengalir dari produsen (tumbuhan) → herbivora → karnivora → pengurai yang menyuburkan tanah kembali.',
  },
  {
    bab: 4,
    type: 'word-decode',
    title: 'Sandi Kosakata Kebun Pertanian',
    locationName: 'Kebun & Area Pertanian',
    storyClue:
      'Petani membutuhkan satu istilah IPA untuk proses tumbuhan hijau membuat makanan dengan bantuan cahaya matahari.',
    prompt:
      'Ketikkan nama proses tumbuhan hijau membuat makanan dengan bantuan cahaya matahari:',
    hint: 'Terdiri dari 11 huruf, diawali "FOTO..."',
    acceptedAnswers: ['fotosintesis'],
    explanation:
      'Fotosintesis adalah proses tumbuhan hijau mengubah air dan karbon dioksida dengan cahaya matahari menjadi glukosa & oksigen.',
  },
  {
    bab: 5,
    type: 'order-sequence',
    title: 'Urutkan Siklus Air Terjun',
    locationName: 'Air Terjun',
    storyClue:
      'Amati uap air sungai yang naik karena panas matahari lalu turun kembali membasahi puncak gunung.',
    prompt:
      'Klik proses siklus air secara berurutan dari penguapan sampai kembali ke sungai!',
    items: [
      'Evaporasi (Air menguap terkena matahari)',
      'Kondensasi (Uap mendingin jadi awan)',
      'Presipitasi (Turun titik-titik hujan)',
      'Aliran sungai menuju air terjun & laut',
    ],
    explanation:
      'Siklus air berputar terus menerus: Evaporasi → Kondensasi → Presipitasi → Aliran kembali.',
  },
  {
    bab: 6,
    type: 'number-input',
    title: 'Kode Peti Gua Misterius',
    locationName: 'Gua Misterius',
    storyClue:
      'Di dinding gua tertulis teka-teki bilangan ribuan: "Aku adalah bilangan 6 ratusan + 4 puluhan + 7 satuan, ditambah 250."',
    prompt: 'Berapakah bilangan kode pembuka peti Gua Misterius tersebut?',
    hint: 'Ubah 6 ratusan + 4 puluhan + 7 satuan menjadi 647, lalu tambah 250.',
    unit: 'kode',
    expectedNumber: 897,
    explanation: '647 + 250 = 897!',
  },
  {
    bab: 7,
    type: 'classify-pairs',
    title: 'Uji Laboratorium Alam: Wujud Benda',
    locationName: 'Laboratorium Alam',
    storyClue:
      'Asisten Laboratorium Alam mengumpulkan sampel benda dari hutan. Kelompokkan tiap benda ke wujud zatnya!',
    prompt: 'Pasangkan sampel hutan di kiri dengan wujud zat yang tepat di kanan.',
    pairs: [
      { left: 'Batu Granit Gua', right: 'Padat (bentuk tetap)' },
      { left: 'Air Sungai Jernih', right: 'Cair (ikuti wadah)' },
      { left: 'Udara Segar Rimba', right: 'Gas (isi seluruh ruang)' },
    ],
    explanation:
      'Benda padat memiliki bentuk tetap, cair mengikuti wadah, dan gas menyebar mengisi ruangan.',
  },
  {
    bab: 8,
    type: 'word-decode',
    title: 'Prasasti Pancasila Kuil Pengetahuan',
    locationName: 'Kuil Pengetahuan',
    storyClue:
      'Prasasti Kuil menanyakan sikap bekerja sama warga desa membersihkan saluran irigasi hutan agar tetap bersih dan rukun.',
    prompt:
      'Ketikkan istilah budaya kerja sama khas bangsa Indonesia (2 kata):',
    hint: 'Diawali "GOTONG ..."',
    acceptedAnswers: ['gotong royong', 'gotong-royong'],
    explanation:
      'Gotong royong merupakan pengamalan nilai persatuan dan kebersamaan masyarakat Indonesia.',
  },
];

export const G3_EXP_STORAGE_KEY = 'jelajah_ilmu_g3_exp_v1';

export interface Grade3ExpState {
  cluesFound: string[];
  specimensObserved: string[];
  relicsFound: string[];
  challengesSolved: number[];
  kuilCompleted: boolean;
}

export function createDefaultGrade3State(): Grade3ExpState {
  return {
    cluesFound: [],
    specimensObserved: [],
    relicsFound: [],
    challengesSolved: [],
    kuilCompleted: false,
  };
}

export function loadGrade3ExpState(): Grade3ExpState {
  try {
    const raw = localStorage.getItem(G3_EXP_STORAGE_KEY);
    if (!raw) return createDefaultGrade3State();
    const p = JSON.parse(raw) as Partial<Grade3ExpState>;
    return {
      cluesFound: Array.isArray(p.cluesFound) ? p.cluesFound : [],
      specimensObserved: Array.isArray(p.specimensObserved) ? p.specimensObserved : [],
      relicsFound: Array.isArray(p.relicsFound) ? p.relicsFound : [],
      challengesSolved: Array.isArray(p.challengesSolved) ? p.challengesSolved : [],
      kuilCompleted: Boolean(p.kuilCompleted),
    };
  } catch {
    return createDefaultGrade3State();
  }
}

export function saveGrade3ExpState(state: Grade3ExpState): void {
  try {
    localStorage.setItem(G3_EXP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export interface Grade3WorldRuntime {
  nodes: Grade3InteractiveNode[];
  waterfallBands: THREE.Mesh[];
  glowingMushrooms: THREE.Mesh[];
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
}

function makeCanvasSign(
  title: string,
  subtitle: string,
  bgHex: string,
  disposables: Array<{ dispose: () => void }>
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 112;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 112);
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 102);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 128, 48);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '18px sans-serif';
    ctx.fillText(subtitle, 128, 82);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(2.3, 1.0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  disposables.push(tex, geo, mat);
  return new THREE.Mesh(geo, mat);
}

export function buildGrade3World(
  scene: THREE.Scene,
  woodTex: THREE.CanvasTexture,
  roofTex: THREE.CanvasTexture
): Grade3WorldRuntime {
  const nodes: Grade3InteractiveNode[] = [];
  const waterfallBands: THREE.Mesh[] = [];
  const glowingMushrooms: THREE.Mesh[] = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.65 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 });
  const tentOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.72 });
  const tentTealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.72 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xea580c,
    emissiveIntensity: 0.9,
    roughness: 0.35,
  });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  const amberGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });
  const waterCascadeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.85,
    roughness: 0.15,
  });
  disposables.push(
    woodMat,
    roofMat,
    stoneMat,
    mossMat,
    soilMat,
    tentOrangeMat,
    tentTealMat,
    emberMat,
    emeraldGlowMat,
    amberGlowMat,
    waterCascadeMat
  );

  // 1. SUNGAI UTAMA & JEMBATAN KAYU (x=21, curved road Z) + Jembatan Anak Sungai Bab 2 (-82, curved road Z)
  const bridge = createWoodenBridge(woodTex);
  bridge.position.set(GRADE3_BRIDGE.centerX, 0, GRADE3_BRIDGE.centerZ);
  scene.add(bridge);

  const creekZ = rz3(-82);
  const creekBridge = createWoodenBridge(woodTex);
  creekBridge.position.set(-82, -0.14, creekZ);
  creekBridge.scale.set(0.68, 1, 0.92);
  creekBridge.rotation.y = getRoadTangentYaw(-82, 3);
  scene.add(creekBridge);

  // 2. DESA KECIL DI TEPI HUTAN & POS PENJAGA HUTAN (-114, rz3)
  const hutSpots = [
    { x: -118.5, z: rz3(-118.5, -10.5), rotY: 0, label: 'Pos Penjaga Hutan' },
    { x: -109.5, z: rz3(-109.5, 10.5), rotY: Math.PI, label: 'Balai Desa Rimba' },
  ];
  hutSpots.forEach((hs) => {
    const g = new THREE.Group();
    const gy = getRawTerrainHeight(hs.x, hs.z, 3);
    g.position.set(hs.x, gy - 0.05, hs.z);
    g.rotation.y = hs.rotY;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 4.4), woodMat);
    deck.position.y = 0.4;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.2, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.75 })
    );
    cabin.position.y = 1.75;
    cabin.castShadow = true;
    const thatch = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.8, 4), roofMat);
    thatch.position.y = 3.75;
    thatch.rotation.y = Math.PI / 4;
    thatch.castShadow = true;
    const sign = makeCanvasSign(hs.label, 'Desa Tepi Hutan', '#064e3b', disposables);
    sign.position.set(0, 3.1, 2.3);
    g.add(deck, cabin, thatch, sign);
    scene.add(g);
    boxColliders.push({
      minX: hs.x - 2.6,
      maxX: hs.x + 2.6,
      minZ: hs.z - 2.2,
      maxZ: hs.z + 2.2,
    });
  });

  // 3. HUTAN TROPIS (-50): JAMUR BERCAHAYA + JEJAK SATWA & POS PENGAMATAN SATWA
  const mushBaseZ = rz3(-50, -12.0);
  const mushCoords = [
    [-47.5, mushBaseZ + 1.5],
    [-52.5, mushBaseZ - 1.5],
    [-46.0, mushBaseZ - 3.5],
    [-53.5, mushBaseZ + 2.5],
    [-50.0, mushBaseZ - 4.8],
  ];
  mushCoords.forEach(([mx, mz]) => {
    const gy = getRawTerrainHeight(mx, mz, 3);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 0.45, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
    );
    stem.position.set(mx, gy + 0.22, mz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 10), emeraldGlowMat);
    cap.position.set(mx, gy + 0.56, mz);
    scene.add(stem, cap);
    glowingMushrooms.push(cap);
  });

  // Pos Pengamatan Satwa & Jejak Hewan on South side of Hutan Tropis (-50, rz3(-50, 11.0))
  {
    const px = -50.0;
    const pz = rz3(px, 11.2);
    const py = getRawTerrainHeight(px, pz, 3);
    const blindGroup = new THREE.Group();
    blindGroup.position.set(px, py - 0.04, pz);
    blindGroup.rotation.y = Math.PI;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 3.4), woodMat);
    deck.position.y = 0.2;
    [-1.9, 1.9].forEach((bx) => {
      [-1.4, 1.4].forEach((bz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.5, 8), woodMat);
        post.position.set(bx, 1.4, bz);
        blindGroup.add(post);
      });
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.2, 4), mossMat);
    roof.position.y = 3.1;
    roof.rotation.y = Math.PI / 4;
    const sign = makeCanvasSign('Pos Satwa Rimba', 'Jejak Rusa & Burung', '#14532d', disposables);
    sign.position.set(0, 2.4, 1.9);
    blindGroup.add(deck, roof, sign);
    scene.add(blindGroup);
    boxColliders.push({ minX: px - 2.2, maxX: px + 2.2, minZ: pz - 1.7, maxZ: pz + 1.7 });

    // Glowing trail of animal footprints leading from road to Pos Pengamatan Satwa
    for (let f = 0; f < 5; f++) {
      const fz = rz3(px, 3.6 + f * 1.25);
      const fx = px + (f % 2 === 0 ? -0.35 : 0.35);
      const fy = getRawTerrainHeight(fx, fz, 3);
      const print = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 8), soilMat);
      print.position.set(fx, fy + 0.04, fz);
      scene.add(print);
    }
  }

  // 4. KEBUN & AREA PERTANIAN (-4, rz3(-4, -12))
  {
    const fx = -4.0;
    const fz = rz3(fx, -12.0);
    const fGy = getRawTerrainHeight(fx, fz, 3);
    const farmBase = new THREE.Group();
    farmBase.position.set(fx, fGy, fz);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 1.4), soilMat);
        bed.position.set((col - 1) * 2.8, 0.12, (row - 0.5) * 2.4);
        const sprout = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 0.9, 6),
          new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 })
        );
        sprout.position.set((col - 1) * 2.8, 0.65, (row - 0.5) * 2.4);
        farmBase.add(bed, sprout);
      }
    }
    const farmSign = makeCanvasSign('Kebun & Pertanian', 'Tanaman & Pangan', '#14532d', disposables);
    farmSign.position.set(0, 2.0, 3.4);
    farmBase.add(farmSign);
    scene.add(farmBase);
  }

  // 5. AIR TERJUN & TEBING BATU (44, rz3(44, -22.2)) + PERKEMAHAN DANAU HUTAN (42, 16.5)
  {
    const wfX = 44.0;
    const wfZ = rz3(wfX, -22.2);
    const fallsGroup = new THREE.Group();
    const cliffY = getRawTerrainHeight(wfX, wfZ, 3);
    fallsGroup.position.set(wfX, Math.max(0.2, cliffY), wfZ);
    fallsGroup.rotation.y = 0;

    const cliffRock = new THREE.Mesh(new THREE.DodecahedronGeometry(4.6, 1), stoneMat);
    cliffRock.scale.set(1.4, 1.9, 1.0);
    cliffRock.position.set(0, 3.8, -1.8);
    cliffRock.castShadow = true;
    fallsGroup.add(cliffRock);

    for (let i = 0; i < 3; i++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.8 - i * 0.3, 6.8, 0.45), waterCascadeMat);
      band.position.set((i - 1) * 0.8, 3.5, 1.45 + i * 0.08);
      fallsGroup.add(band);
      waterfallBands.push(band);
    }
    const foamRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.32, 8, 20), waterCascadeMat);
    foamRing.rotation.x = Math.PI / 2;
    foamRing.position.set(0, 0.2, 2.2);
    fallsGroup.add(foamRing);
    scene.add(fallsGroup);
    circleColliders.push({ x: wfX, z: wfZ - 1.0, radius: 4.0 });
  }

  // Lakeside Explorer Camp (Perkemahan Tepi Danau Hutan) overlooking lake at (54, 28)
  {
    const campX = 39.5;
    const campZ = 16.5;
    const cGy = getRawTerrainHeight(campX, campZ, 3);
    const campGroup = new THREE.Group();
    campGroup.position.set(campX, cGy - 0.04, campZ);

    // Tent 1 (Orange A-frame prism)
    const tent1 = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.1, 4), tentOrangeMat);
    tent1.position.set(-2.4, 1.05, -0.8);
    tent1.rotation.y = Math.PI / 4;
    tent1.castShadow = true;

    // Tent 2 (Teal)
    const tent2 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.85, 4), tentTealMat);
    tent2.position.set(2.5, 0.92, -0.5);
    tent2.rotation.y = Math.PI / 4;
    tent2.castShadow = true;

    // Campfire pit & glowing embers
    const fireRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 6, 12), stoneMat);
    fireRing.rotation.x = Math.PI / 2;
    fireRing.position.set(0, 0.12, 1.4);
    const ember = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.85, 8), emberMat);
    ember.position.set(0, 0.45, 1.4);

    // Log benches around fire
    [-1.4, 1.4].forEach((lx) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.5, 8), soilMat);
      log.rotation.x = Math.PI / 2;
      log.position.set(lx, 0.2, 1.4);
      campGroup.add(log);
    });

    const campSign = makeCanvasSign('Perkemahan Danau', 'Api Unggun & Kemah', '#7c2d12', disposables);
    campSign.position.set(0, 2.3, -2.6);
    campGroup.add(tent1, tent2, fireRing, ember, campSign);
    scene.add(campGroup);
    circleColliders.push(
      { x: campX - 2.4, z: campZ - 0.8, radius: 1.5 },
      { x: campX + 2.5, z: campZ - 0.5, radius: 1.35 },
      { x: campX, z: campZ + 1.4, radius: 0.85 }
    );

    // Lakeside wooden viewing pier pointing toward lake (54, 28)
    const pierX = 46.5;
    const pierZ = 21.5;
    const pGy = getRawTerrainHeight(pierX, pierZ, 3);
    const lakePier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 4.8), woodMat);
    lakePier.position.set(pierX, Math.max(0.25, pGy + 0.25), pierZ);
    lakePier.rotation.y = -0.55;
    scene.add(lakePier);
  }

  // 6. GUA MISTERIUS (68, rz3(68, -15.5))
  {
    const gx = 68.0;
    const gz = rz3(gx, -15.5);
    const cGy = getRawTerrainHeight(gx, gz, 3);
    const caveGroup = new THREE.Group();
    caveGroup.position.set(gx, cGy - 0.1, gz);
    [-2.8, 2.8].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), stoneMat);
      pillar.scale.set(1.0, 2.1, 1.3);
      pillar.position.set(px, 1.9, 0);
      pillar.castShadow = true;
      caveGroup.add(pillar);
    });
    const archTop = new THREE.Mesh(new THREE.DodecahedronGeometry(3.3, 0), stoneMat);
    archTop.scale.set(1.9, 0.9, 1.4);
    archTop.position.set(0, 4.1, -0.2);
    archTop.castShadow = true;
    const caveBack = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 4.4, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95 })
    );
    caveBack.position.set(0, 2.1, -2.5);
    const caveCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), emeraldGlowMat);
    caveCrystal.position.set(0, 1.3, -0.6);
    const caveSign = makeCanvasSign('Gua Misterius', 'Artefak & Rahasia', '#1e293b', disposables);
    caveSign.position.set(0, 5.4, 1.5);
    caveGroup.add(archTop, caveBack, caveCrystal, caveSign);
    scene.add(caveGroup);
    boxColliders.push({ minX: gx - 4.0, maxX: gx + 4.0, minZ: gz - 2.7, maxZ: gz - 0.3 });
    circleColliders.push(
      { x: gx - 2.8, z: gz, radius: 1.7 },
      { x: gx + 2.8, z: gz, radius: 1.7 }
    );
  }

  // 7. LABORATORIUM ALAM (92, rz3(92, -11.5)) & MENARA PANDANG HUTAN (96, rz3(96, 11.8))
  {
    const lx = 92.0;
    const lz = rz3(lx, -11.5);
    const lGy = getRawTerrainHeight(lx, lz, 3);
    const labGroup = new THREE.Group();
    labGroup.position.set(lx, lGy - 0.05, lz);
    const labDeck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 5.4), woodMat);
    labDeck.position.y = 0.18;
    labGroup.add(labDeck);
    [-2.9, 2.9].forEach((px) => {
      [-2.2, 2.2].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.0, 8), woodMat);
        post.position.set(px, 1.65, pz);
        labGroup.add(post);
      });
    });
    const labRoof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 1.7, 4), roofMat);
    labRoof.position.y = 3.9;
    labRoof.rotation.y = Math.PI / 4;
    const labTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.2), woodMat);
    labTable.position.set(0, 0.78, -0.8);
    const beakerA = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 10), emeraldGlowMat);
    beakerA.position.set(-0.55, 1.48, -0.8);
    const beakerB = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), amberGlowMat);
    beakerB.position.set(0.55, 1.48, -0.8);
    const labSign = makeCanvasSign('Laboratorium Alam', 'Uji Wujud & Energi', '#065f46', disposables);
    labSign.position.set(0, 3.2, 2.75);
    labGroup.add(labRoof, labTable, beakerA, beakerB, labSign);
    scene.add(labGroup);
    boxColliders.push({ minX: lx - 1.5, maxX: lx + 1.5, minZ: lz - 1.4, maxZ: lz - 0.1 });

    // Tall Forest Canopy Watchtower (Menara Pandang Hutan)
    const tx = 96.0;
    const tz = rz3(tx, 11.8);
    const tGy = getRawTerrainHeight(tx, tz, 3);
    const tower = new THREE.Group();
    tower.position.set(tx, tGy - 0.05, tz);
    tower.rotation.y = Math.PI;
    [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.4, 8), woodMat);
      leg.position.set(px, 3.2, pz);
      leg.castShadow = true;
      tower.add(leg);
    });
    const plat1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 3.4), woodMat);
    plat1.position.y = 3.2;
    const plat2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, 3.8), woodMat);
    plat2.position.y = 6.2;
    const watchRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.8, 4), roofMat);
    watchRoof.position.y = 8.4;
    watchRoof.rotation.y = Math.PI / 4;
    const towerSign = makeCanvasSign('Menara Pandang', 'Pantau Kanopi Hutan', '#064e3b', disposables);
    towerSign.position.set(0, 4.2, 1.9);
    tower.add(plat1, plat2, watchRoof, towerSign);
    scene.add(tower);
    boxColliders.push({ minX: tx - 1.8, maxX: tx + 1.8, minZ: tz - 1.8, maxZ: tz + 1.8 });
  }

  // 8. KUIL PENGETAHUAN (116, rz3(116, -14.5))
  {
    const kx = 116.0;
    const kz = rz3(kx, -14.5);
    const kGy = getRawTerrainHeight(kx, kz, 3);
    const kuilGroup = new THREE.Group();
    kuilGroup.position.set(kx, kGy - 0.08, kz);
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.6, 7.6), stoneMat);
    step1.position.y = 0.3;
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.6, 5.4), stoneMat);
    step2.position.y = 0.9;
    const sanctuary = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.9, 3.8), stoneMat);
    sanctuary.position.y = 2.65;
    sanctuary.castShadow = true;
    const crownRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.4, 4), mossMat);
    crownRoof.position.y = 5.25;
    crownRoof.rotation.y = Math.PI / 4;
    const templeBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), amberGlowMat);
    templeBeacon.position.set(0, 6.85, 0);
    const kuilSign = makeCanvasSign('Kuil Pengetahuan', 'Ujian Akhir Kelas 3', '#78350f', disposables);
    kuilSign.position.set(0, 4.3, 2.2);
    kuilGroup.add(step1, step2, sanctuary, crownRoof, templeBeacon, kuilSign);
    scene.add(kuilGroup);
    boxColliders.push({ minX: kx - 2.4, maxX: kx + 2.4, minZ: kz - 2.1, maxZ: kz + 2.1 });
  }

  // 9. INTERACTIVE EXPLORATION NODES ACROSS ALL 8 LOCATIONS (ON CURVED ROAD CORRIDOR)
  const nodeSpecs: Array<Omit<Grade3InteractiveNode, 'statusMesh'>> = [
    {
      id: 'g3-clue-1',
      kind: 'clue-scroll',
      bab: 1,
      label: 'Periksa Catatan Pos Penjaga (Bab 1)',
      x: -114.0,
      z: rz3(-114.0, -5.5),
      message: 'Petunjuk Desa: Tumbuhan memerlukan akar, batang, dan daun agar tumbuh subur!',
    },
    {
      id: 'g3-clue-2',
      kind: 'clue-scroll',
      bab: 2,
      label: 'Cek Papan Jembatan (Bab 2)',
      x: -76.5,
      z: rz3(-76.5, -3.8),
      message: 'Petunjuk Jembatan: 4 ruas × 18 bilah kayu menyangga jalan menyeberangi sungai!',
    },
    {
      id: 'g3-spec-3',
      kind: 'specimen-pod',
      bab: 3,
      label: 'Amati Ekosistem & Jejak Satwa (Bab 3)',
      x: -50.0,
      z: rz3(-50.0, -6.5),
      message: 'Pengamatan Ekosistem: Rumput → Belalang → Katak → Elang → Jamur Pengurai!',
    },
    {
      id: 'g3-spec-4',
      kind: 'specimen-pod',
      bab: 4,
      label: 'Periksa Tanaman Kebun (Bab 4)',
      x: -4.0,
      z: rz3(-4.0, -6.2),
      message: 'Pengamatan Kebun: Daun hijau menangkap cahaya matahari untuk fotosintesis!',
    },
    {
      id: 'g3-spec-5',
      kind: 'specimen-pod',
      bab: 5,
      label: 'Amati Siklus Air Terjun (Bab 5)',
      x: 42.0,
      z: rz3(42.0, -7.2),
      message: 'Pengamatan Air Terjun: Evaporasi → Kondensasi → Presipitasi menjaga air sungai!',
    },
    {
      id: 'g3-relic-6',
      kind: 'hidden-relic',
      bab: 6,
      label: 'Ambil Artefak Gua Misterius (Bab 6)',
      x: 68.0,
      z: rz3(68.0, -11.5),
      message: 'Artefak Gua ditemukan! Sandi batu: 647 + 250 = 897!',
    },
    {
      id: 'g3-lab-7',
      kind: 'lab-scanner',
      bab: 7,
      label: 'Pindai Sampel di Lab Alam (Bab 7)',
      x: 92.0,
      z: rz3(92.0, -7.0),
      message: 'Hasil Lab Alam: Batu bersifat padat, air bersifat cair, udara bersifat gas!',
    },
    {
      id: 'g3-kuil-8',
      kind: 'kuil-altar',
      bab: 8,
      label: 'Gerbang Kuil Pengetahuan (Ujian)',
      x: 116.0,
      z: rz3(116.0, -7.5),
      message: 'Altar Kuil Pengetahuan terbuka! Tantang dirimu di Misi Eksplorasi & Ujian Akhir Kelas 3!',
    },
  ];

  nodeSpecs.forEach((spec) => {
    const gy = getRawTerrainHeight(spec.x, spec.z, 3);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.7, 10), stoneMat);
    pedestal.position.set(spec.x, gy + 0.35, spec.z);
    scene.add(pedestal);

    const orbMat =
      spec.kind === 'kuil-altar' || spec.kind === 'hidden-relic' ? amberGlowMat : emeraldGlowMat;
    const orb = new THREE.Mesh(
      spec.kind === 'clue-scroll'
        ? new THREE.BoxGeometry(0.48, 0.58, 0.22)
        : new THREE.OctahedronGeometry(0.42, 0),
      orbMat
    );
    orb.position.set(spec.x, gy + 1.25, spec.z);
    scene.add(orb);
    circleColliders.push({ x: spec.x, z: spec.z, radius: 0.62 });

    nodes.push({
      ...spec,
      statusMesh: orb,
    });
  });

  return {
    nodes,
    waterfallBands,
    glowingMushrooms,
    boxColliders,
    circleColliders,
    disposables,
  };
}
