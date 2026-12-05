import * as THREE from 'three';
import {
  BoxCollider,
  CircleCollider,
  getRawTerrainHeight,
  getRoadCenterZ,
  getRoadTangentYaw,
  MAIN_BRIDGE,
} from './terrain';
import { createWoodenBridge } from './models';

export type Grade6NodeKind =
  | 'royal-trial'
  | 'solar-orrery'
  | 'crown-throne';

export interface Grade6InteractiveNode {
  id: string;
  kind: Grade6NodeKind;
  bab: number;
  label: string;
  x: number;
  z: number;
  mesh?: THREE.Object3D;
}

export interface Grade6Location {
  bab: number;
  chapterId: string;
  name: string;
  shortLabel: string;
  x: number;
  z: number;
  yaw: number;
}

const rz6 = (x: number, off = 0) => getRoadCenterZ(x, 6) + off;

export const GRADE6_LOCATIONS: Grade6Location[] = [
  {
    bab: 1,
    chapterId: 'g6-bi-1',
    name: 'Gerbang Kota Kerajaan & Balai Argumentasi',
    shortLabel: '1. Balai Argumentasi',
    x: -114.0,
    z: rz6(-114.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 2,
    chapterId: 'g6-bi-2',
    name: 'Perpustakaan Besar Kerajaan',
    shortLabel: '2. Pustaka Kerajaan',
    x: -82.0,
    z: rz6(-82.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 3,
    chapterId: 'g6-mat-3',
    name: 'Aula Pertemuan & Bazar Persentase',
    shortLabel: '3. Bazar Persentase',
    x: -50.0,
    z: rz6(-50.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 4,
    chapterId: 'g6-ipas-4',
    name: 'Akademi Penjaga Ilmu & Gardu Listrik',
    shortLabel: '4. Akademi & Listrik',
    x: -4.0,
    z: rz6(-4.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 5,
    chapterId: 'g6-mat-5',
    name: 'Taman Kerajaan & Lingkaran (π r²)',
    shortLabel: '5. Taman Lingkaran',
    x: 42.0,
    z: rz6(42.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 6,
    chapterId: 'g6-ipas-6',
    name: 'Menara Pengawas & Planetarium Tata Surya',
    shortLabel: '6. Tata Surya 3D',
    x: 68.0,
    z: rz6(68.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 7,
    chapterId: 'g6-mat-7',
    name: 'Ruang Strategi & Candi Koordinat',
    shortLabel: '7. Candi Koordinat',
    x: 92.0,
    z: rz6(92.0),
    yaw: Math.PI * 0.5,
  },
  {
    bab: 8,
    chapterId: 'g6-ipas-8',
    name: 'Kastil Utama & Singgasana Penjaga Ilmu',
    shortLabel: '8. Singgasana Ujian',
    x: 116.0,
    z: rz6(116.0),
    yaw: Math.PI * 0.5,
  },
];

export type Grade6Trial =
  | {
      bab: number;
      type: 'fact-vs-opinion';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      statements: Array<{ text: string; kind: 'fakta' | 'opini' }>;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'percent-discount';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      originalPrice: number;
      discountPct: number;
      expectedFinal: number;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'series-parallel';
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
      type: 'circle-radius';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      targetRadius: number;
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'solar-order';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      planets: string[];
      hint: string;
      explanation: string;
    }
  | {
      bab: number;
      type: 'coord-point';
      title: string;
      locationName: string;
      story: string;
      prompt: string;
      targetX: number;
      targetY: number;
      hint: string;
      explanation: string;
    };

export const GRADE6_TRIALS: Grade6Trial[] = [
  {
    bab: 1,
    type: 'series-parallel',
    title: 'Uji Kekuatan Argumen & Sistem Sirkulasi',
    locationName: 'Balai Argumentasi',
    story:
      'Patih Agung menguji ketepatan argumen ilmiah dan fungsi organ peredaran darah para calon Cendekia Kelas 6.',
    prompt: 'Pasangkan konsep argumentasi & organ tubuh dengan fungsinya yang tepat:',
    pairs: [
      { left: 'Fakta Data', right: 'Bukti objektif penguat argumen' },
      { left: 'Jantung', right: 'Memompa darah ke seluruh tubuh' },
      { left: 'Pembuluh Nadi (Arteri)', right: 'Mengalirkan darah keluar jantung' },
      { left: 'Kesimpulan Argumen', right: 'Menegaskan inti pendapat akhir' },
    ],
    hint: 'Arteri membawa darah keluar dari jantung, sedangkan argumen kuat didukung bukti nyata.',
    explanation:
      'Teks argumentasi logis memadukan pendapat dan bukti fakta; jantung memompa darah melalui pembuluh nadi (arteri).',
  },
  {
    bab: 2,
    type: 'fact-vs-opinion',
    title: 'Verifikasi Fakta vs Opini Pustaka Agung',
    locationName: 'Pustaka Verifikasi Fakta',
    story:
      'Ratu Cendekia ingin memastikan hanya berita terpercaya dan fakta objektif yang disimpan di Pustaka Kerajaan.',
    prompt: 'Tandai setiap pernyataan berikut sebagai FAKTA atau OPINI:',
    statements: [
      { text: 'Indonesia memproklamasikan kemerdekaan pada 17 Agustus 1945.', kind: 'fakta' },
      { text: 'Bunga melati adalah bunga yang paling harum di seluruh dunia.', kind: 'opini' },
      { text: 'Bumi mengelilingi Matahari dalam satu kali revolusi selama sekitar 365 hari.', kind: 'fakta' },
      { text: 'Belajar di perpustakaan kerajaan jauh lebih seru daripada di taman.', kind: 'opini' },
    ],
    hint: 'Fakta dapat dibuktikan secara objektif (tanggal, data ilmiah), sedangkan opini berisi penilaian subjektif ("paling", "lebih seru").',
    explanation:
      'Fakta memuat kebenaran objektif yang terverifikasi; opini bergantung pada pendapat pribadi.',
  },
  {
    bab: 3,
    type: 'percent-discount',
    title: 'Hitung Diskon Persentase Bazar Kerajaan',
    locationName: 'Bazar Kerajaan',
    story:
      'Sebuah ensiklopedia astronomi seharga 200 Koin sedang mendapat diskon 25% pada Festival Ilmu Kerajaan.',
    prompt: 'Berapa koin harga akhir yang harus dibayar setelah diskon 25%?',
    originalPrice: 200,
    discountPct: 25,
    expectedFinal: 150,
    hint: 'Diskon 25% dari 200 = (25/100) × 200 = 50 Koin. Lalu kurangkan 200 − 50!',
    explanation:
      '25% × 200 = 50 Koin potongan, sehingga harga akhir = 200 − 50 = 150 Koin.',
  },
  {
    bab: 4,
    type: 'series-parallel',
    title: 'Rangkaian Listrik Seri vs Paralel Benteng',
    locationName: 'Gardu Listrik Benteng',
    story:
      'Penerangan Menara Kerajaan memakai kombinasi rangkaian listrik seri dan paralel.',
    prompt: 'Pasangkan sifat rangkaian listrik di kiri dengan penjelasannya di kanan:',
    pairs: [
      { left: 'Rangkaian Seri', right: 'Komponen tersusun berurutan satu jalur' },
      { left: 'Rangkaian Paralel', right: 'Arus bercabang, jika satu padam lain tetap menyala' },
      { left: 'Sakelar', right: 'Alat pemutus dan penyambung arus listrik' },
      { left: 'Konduktor', right: 'Bahan penghantar listrik seperti tembaga' },
    ],
    hint: 'Lampu rumah memakai paralel agar saat 1 lampu dimatikan, lampu kamar lain tetap hidup.',
    explanation:
      'Rangkaian paralel bercabang dan lebih andal untuk penerangan bangunan; seri disusun satu jalur.',
  },
  {
    bab: 5,
    type: 'circle-radius',
    title: 'Kalibrasi Taman Bundar Lingkaran (π × r²)',
    locationName: 'Taman Bundar Lingkaran',
    story:
      'Ratu Cendekia meminta taman bundar berubin emas memiliki luas tepat 154 m² (gunakan π = 22/7).',
    prompt: 'Pilih jari-jari (r) lingkaran agar Luas = π × r² = 154 m²:',
    targetRadius: 7,
    hint: 'Coba r = 7 m: Luas = (22/7) × 7 × 7 = 22 × 7 = 154 m²!',
    explanation:
      'Lingkaran dengan jari-jari r = 7 m dan π = 22/7 memiliki luas (22/7) × 49 = 154 m² dan keliling 44 m.',
  },
  {
    bab: 6,
    type: 'solar-order',
    title: 'Susun 8 Planet Sistem Tata Surya',
    locationName: 'Planetarium Mahkota Tata Surya',
    story:
      'Model planetarium kerajaan menampilkan orbit 8 planet mengelilingi Matahari. Susun urutannya!',
    prompt: 'Susun ke-8 planet mulai dari yang paling dekat hingga terjauh dari Matahari:',
    planets: [
      'Merkurius',
      'Venus',
      'Bumi',
      'Mars',
      'Jupiter',
      'Saturnus',
      'Uranus',
      'Neptunus',
    ],
    hint: 'Ingat jembatan keledai: Me-Ve-Bu-Ma Ju-Sa-U-Ne!',
    explanation:
      'Urutan resmi 8 planet dari Matahari: Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus.',
  },
  {
    bab: 7,
    type: 'coord-point',
    title: 'Tandai Koordinat Kartesius Pusaka (x, y)',
    locationName: 'Candi Koordinat Nusantara',
    story:
      'Peta rahasia Candi Nusantara menunjukkan lokasi Pusaka Ilmu di titik koordinat Kartesius (4, 3).',
    prompt: 'Klik tepat pada titik koordinat (x = 4, y = 3) di papan kisi Kartesius!',
    targetX: 4,
    targetY: 3,
    hint: 'Bergerak ke kanan sejauh 4 langkah di sumbu mendatar (X), lalu naik 3 langkah di sumbu tegak (Y).',
    explanation:
      'Koordinat Kartesius (x, y) dibaca absis mendatar X = 4 terlebih dahulu, baru ordinat tegak Y = 3.',
  },
  {
    bab: 8,
    type: 'series-parallel',
    title: 'Pendiri ASEAN & Wawasan Lulusan SD',
    locationName: 'Singgasana Penjaga Ilmu',
    story:
      'Sebelum meraih Mahkota Lulusan Penjaga Ilmu, cocokkan tokoh pendiri ASEAN beserta negara asalnya pada Deklarasi Bangkok 1967.',
    prompt: 'Pasangkan menteri luar negeri pendiri ASEAN dengan negaranya:',
    pairs: [
      { left: 'Adam Malik', right: 'Indonesia' },
      { left: 'Tun Abdul Razak', right: 'Malaysia' },
      { left: 'S. Rajaratnam', right: 'Singapura' },
      { left: 'Thanat Khoman', right: 'Thailand' },
    ],
    hint: 'Indonesia diwakili oleh Adam Malik pada Deklarasi Bangkok 8 Agustus 1967.',
    explanation:
      'Lima negara pendiri ASEAN: Indonesia (Adam Malik), Malaysia (Tun Abdul Razak), Singapura (S. Rajaratnam), Thailand (Thanat Khoman), dan Filipina (Narciso Ramos).',
  },
];

export interface Grade6TrialState {
  trialsSolved: number[];
  throneCompleted: boolean;
}

const G6_STORAGE_KEY = 'grade6_trial_progress_v1';

export function loadGrade6TrialState(): Grade6TrialState {
  if (typeof window === 'undefined') {
    return { trialsSolved: [], throneCompleted: false };
  }
  try {
    const raw = window.localStorage.getItem(G6_STORAGE_KEY);
    if (!raw) return { trialsSolved: [], throneCompleted: false };
    const parsed = JSON.parse(raw) as Partial<Grade6TrialState>;
    return {
      trialsSolved: Array.isArray(parsed.trialsSolved) ? parsed.trialsSolved : [],
      throneCompleted: Boolean(parsed.throneCompleted),
    };
  } catch {
    return { trialsSolved: [], throneCompleted: false };
  }
}

export function saveGrade6TrialState(state: Grade6TrialState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(G6_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export interface Grade6WorldRuntime {
  nodes: Grade6InteractiveNode[];
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  disposables: Array<{ dispose: () => void }>;
  planetPivots: Array<{ pivot: THREE.Group; speed: number }>;
  beaconByBab: Map<number, THREE.Mesh>;
}

function createRoyalBannerSign(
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
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  disposables.push(tex);

  const postGeo = new THREE.CylinderGeometry(0.1, 0.12, 2.4, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const boardGeo = new THREE.BoxGeometry(2.6, 0.7, 0.14);
  const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  disposables.push(postGeo, postMat, boardGeo, boardMat);

  const group = new THREE.Group();
  const post = new THREE.Mesh(postGeo, postMat);
  post.position.y = 1.2;
  post.castShadow = true;
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 2.05;
  board.castShadow = true;
  group.add(post, board);
  return { group, disposables };
}

export function buildGrade6World(
  parent: THREE.Object3D,
  woodTex: THREE.Texture,
  roofTex: THREE.Texture,
  maxAniso: number,
  trialState: Grade6TrialState
): Grade6WorldRuntime {
  const disposables: Array<{ dispose: () => void }> = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const nodes: Grade6InteractiveNode[] = [];
  const planetPivots: Array<{ pivot: THREE.Group; speed: number }> = [];
  const beaconByBab = new Map<number, THREE.Mesh>();

  // 1. Royal Moat Causeway Bridge on curved promenade
  const bridge = createWoodenBridge(woodTex);
  bridge.position.set(MAIN_BRIDGE.centerX, 0, MAIN_BRIDGE.centerZ);
  parent.add(bridge);

  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.25 });
  const indigoMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.55 });
  const skyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  const portalMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const royalRoofMat = new THREE.MeshStandardMaterial({ map: roofTex, color: 0xb45309, roughness: 0.7 });
  disposables.push(
    sandstoneMat,
    darkStoneMat,
    goldMat,
    indigoMat,
    skyMat,
    orangeMat,
    lotusMat,
    portalMat,
    royalRoofMat
  );

  // Floating lotus pads & royal stone lanterns in the twin moat lotus lakes (21, -21) & (21, 22)
  [
    [18.5, -20.5], [22.8, -19.2], [20.5, -23.0],
    [18.8, 21.0], [23.2, 23.0], [20.2, 19.5],
  ].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.08, 12), lotusMat);
    pad.position.set(lx, -0.32, lz);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
    lantern.position.set(lx, -0.05, lz);
    parent.add(pad, lantern);
  });

  // GERBANG UTAMA KOTA KERAJAAN at (-121, rz6(-121))
  {
    const gx = -121.0;
    const gz = rz6(gx);
    const gy = getRawTerrainHeight(gx, gz, 6);
    const gate = new THREE.Group();
    gate.position.set(gx, gy - 0.05, gz);
    gate.rotation.y = getRoadTangentYaw(gx, 6);
    [-3.4, 3.4].forEach((oz) => {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 4.4, 8), sandstoneMat);
      turret.position.set(0, 2.2, oz);
      turret.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 8), royalRoofMat);
      spire.position.set(0, 5.1, oz);
      gate.add(turret, spire);
      circleColliders.push({ x: gx, z: gz + oz, radius: 0.72 });
    });
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 7.6), goldMat);
    archBeam.position.set(0, 4.1, 0);
    gate.add(archBeam);
    parent.add(gate);
  }

  const addBeacon = (bab: number, x: number, y: number, z: number) => {
    const solved = trialState.trialsSolved.includes(bab);
    const bGeo = new THREE.OctahedronGeometry(0.34, 0);
    const bMat = new THREE.MeshStandardMaterial({
      color: solved ? 0xfacc15 : 0xa855f7,
      emissive: solved ? 0xd97706 : 0x7e22ce,
      emissiveIntensity: 0.75,
    });
    disposables.push(bGeo, bMat);
    const mesh = new THREE.Mesh(bGeo, bMat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    beaconByBab.set(bab, mesh);
  };

  // ==================== BAB 1: BALAI ARGUMENTASI & KOTA KERAJAAN (-114, rz6) ====================
  {
    const cx = -114.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const plinthGeo = new THREE.CylinderGeometry(2.6, 2.9, 0.5, 8);
    const colGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.6, 8);
    const capGeo = new THREE.ConeGeometry(2.8, 1.1, 8);
    const lecternGeo = new THREE.BoxGeometry(0.85, 1.1, 0.6);
    disposables.push(plinthGeo, colGeo, capGeo, lecternGeo);

    group.add(new THREE.Mesh(plinthGeo, sandstoneMat));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const col = new THREE.Mesh(colGeo, sandstoneMat);
      col.position.set(Math.cos(a) * 1.9, 1.5, Math.sin(a) * 1.9);
      col.castShadow = true;
      group.add(col);
    }
    const roof = new THREE.Mesh(capGeo, royalRoofMat);
    roof.position.y = 3.25;
    const lectern = new THREE.Mesh(lecternGeo, darkStoneMat);
    lectern.position.y = 0.8;
    group.add(roof, lectern);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 2.3 });

    const sign = createRoyalBannerSign('1. Balai Argumentasi', '#fbbf24', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.6);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.6, radius: 0.35 });

    addBeacon(1, cx, gy + 4.3, cz);
    nodes.push({ id: 'g6-node-1', kind: 'royal-trial', bab: 1, label: 'Sidang Argumentasi & Sirkulasi (Bab 1)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 2: PERPUSTAKAAN BESAR KERAJAAN (-82, rz6) ====================
  {
    const cx = -82.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const hallGeo = new THREE.BoxGeometry(5.6, 0.45, 3.4);
    const wingGeo = new THREE.BoxGeometry(4.8, 2.4, 2.2);
    const roofGeo = new THREE.ConeGeometry(4.0, 1.5, 4);
    const deskGeo = new THREE.BoxGeometry(3.4, 0.9, 1.4);
    const bookGeo = new THREE.BoxGeometry(0.9, 0.25, 0.7);
    disposables.push(hallGeo, wingGeo, roofGeo, deskGeo, bookGeo);

    const floor = new THREE.Mesh(hallGeo, sandstoneMat);
    floor.position.y = 0.22;
    const backWing = new THREE.Mesh(wingGeo, indigoMat);
    backWing.position.set(0, 1.6, -1.2);
    backWing.castShadow = true;
    const roof = new THREE.Mesh(roofGeo, royalRoofMat);
    roof.position.set(0, 3.55, -1.2);
    roof.rotation.y = Math.PI / 4;
    const desk = new THREE.Mesh(deskGeo, darkStoneMat);
    desk.position.set(0, 0.65, 0.9);
    const b1 = new THREE.Mesh(bookGeo, indigoMat);
    b1.position.set(-0.85, 1.22, 0.9);
    const b2 = new THREE.Mesh(bookGeo, goldMat);
    b2.position.set(0.85, 1.22, 0.9);
    group.add(floor, backWing, roof, desk, b1, b2);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 2.6, maxX: cx + 2.6, minZ: cz - 2.3, maxZ: cz + 1.6, cx, cz, halfW: 2.6, halfD: 1.9, rotY: 0 });

    const sign = createRoyalBannerSign('2. Perpustakaan Besar', '#38bdf8', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.6);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.6, radius: 0.35 });

    addBeacon(2, cx, gy + 4.4, cz);
    nodes.push({ id: 'g6-node-2', kind: 'royal-trial', bab: 2, label: 'Pilah Fakta vs Opini (Bab 2)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 3: AULA PERTEMUAN & BAZAR PERSENTASE (-50, rz6) ====================
  {
    const cx = -50.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const counterGeo = new THREE.BoxGeometry(3.6, 1.0, 1.6);
    const canopyGeo = new THREE.BoxGeometry(4.0, 0.25, 2.0);
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8);
    disposables.push(counterGeo, canopyGeo, poleGeo);

    const counter = new THREE.Mesh(counterGeo, sandstoneMat);
    counter.position.y = 0.5;
    const canopy = new THREE.Mesh(canopyGeo, orangeMat);
    canopy.position.y = 2.65;
    [-1.6, 1.6].forEach((px) => {
      const p = new THREE.Mesh(poleGeo, darkStoneMat);
      p.position.set(px, 1.5, -0.6);
      group.add(p);
    });
    group.add(counter, canopy);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.8, maxX: cx + 1.8, minZ: cz - 0.8, maxZ: cz + 0.8, cx, cz, halfW: 1.8, halfD: 0.8, rotY: 0 });

    const sign = createRoyalBannerSign('3. Bazar Persentase', '#f97316', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    // South side: Aula Pertemuan Kerajaan
    const acz = rz6(cx, 10.5);
    const aGy = getRawTerrainHeight(cx, acz, 6);
    const aula = new THREE.Group();
    aula.position.set(cx, aGy - 0.04, acz);
    aula.rotation.y = Math.PI;
    const aBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.4, 8), sandstoneMat);
    aBase.position.y = 0.2;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.6, 8), sandstoneMat);
      p.position.set(Math.cos(ang) * 2.4, 1.5, Math.sin(ang) * 2.4);
      aula.add(p);
    }
    const aRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 6), royalRoofMat);
    aRoof.position.y = 3.5;
    const aSign = createRoyalBannerSign('Aula Pertemuan', '#fbbf24', maxAniso);
    disposables.push(...aSign.disposables);
    aSign.group.position.set(3.2, 0, 2.2);
    aula.add(aBase, aRoof, aSign.group);
    parent.add(aula);
    circleColliders.push({ x: cx, z: acz, radius: 2.6 });

    addBeacon(3, cx, gy + 3.3, cz);
    nodes.push({ id: 'g6-node-3', kind: 'royal-trial', bab: 3, label: 'Hitung Diskon Bazar (Bab 3)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 4: AKADEMI PENJAGA ILMU & GARDU LISTRIK (-4, rz6) ====================
  {
    const cx = -4.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const baseGeo = new THREE.BoxGeometry(3.2, 0.6, 2.0);
    const postGeo = new THREE.CylinderGeometry(0.14, 0.16, 2.3, 8);
    const bulbGeo = new THREE.SphereGeometry(0.32, 12, 12);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.8 });
    disposables.push(baseGeo, postGeo, bulbGeo, bulbMat);

    const base = new THREE.Mesh(baseGeo, darkStoneMat);
    base.position.y = 0.3;
    const p1 = new THREE.Mesh(postGeo, goldMat);
    p1.position.set(-0.9, 1.45, 0);
    const p2 = new THREE.Mesh(postGeo, goldMat);
    p2.position.set(0.9, 1.45, 0);
    const b1 = new THREE.Mesh(bulbGeo, bulbMat);
    b1.position.set(-0.9, 2.75, 0);
    const b2 = new THREE.Mesh(bulbGeo, bulbMat);
    b2.position.set(0.9, 2.75, 0);
    group.add(base, p1, p2, b1, b2);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.6, maxX: cx + 1.6, minZ: cz - 1.0, maxZ: cz + 1.0, cx, cz, halfW: 1.6, halfD: 1.0, rotY: 0 });

    const sign = createRoyalBannerSign('4. Gardu Seri-Paralel', '#fbbf24', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.4);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.4, radius: 0.35 });

    // South side: Akademi Penjaga Ilmu & Lapangan Latihan
    const acz = rz6(cx, 10.5);
    const aGy = getRawTerrainHeight(cx, acz, 6);
    const academy = new THREE.Group();
    academy.position.set(cx, aGy - 0.04, acz);
    academy.rotation.y = Math.PI;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.3, 3.6), sandstoneMat);
    pad.position.y = 0.15;
    const archHall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.4, 2.2), indigoMat);
    archHall.position.set(0, 1.4, -0.5);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
    crest.position.set(0, 3.1, -0.5);
    const acSign = createRoyalBannerSign('Akademi Penjaga Ilmu', '#38bdf8', maxAniso);
    disposables.push(...acSign.disposables);
    acSign.group.position.set(-3.2, 0, 2.0);
    academy.add(pad, archHall, crest, acSign.group);
    parent.add(academy);
    boxColliders.push({ minX: cx - 2.3, maxX: cx + 2.3, minZ: acz - 1.6, maxZ: acz + 1.6 });

    addBeacon(4, cx, gy + 3.4, cz);
    nodes.push({ id: 'g6-node-4', kind: 'royal-trial', bab: 4, label: 'Uji Rangkaian Listrik Kerajaan (Bab 4)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 5: TAMAN KERAJAAN & LINGKARAN π r² (42, rz6) ====================
  {
    const cx = 42.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const outerRingGeo = new THREE.CylinderGeometry(3.3, 3.4, 0.22, 24);
    const innerRingGeo = new THREE.CylinderGeometry(1.7, 1.75, 0.26, 24);
    const pillarGeo = new THREE.CylinderGeometry(0.32, 0.4, 1.5, 12);
    disposables.push(outerRingGeo, innerRingGeo, pillarGeo);

    const outer = new THREE.Mesh(outerRingGeo, sandstoneMat);
    outer.position.y = 0.11;
    const inner = new THREE.Mesh(innerRingGeo, skyMat);
    inner.position.y = 0.14;
    const centerPillar = new THREE.Mesh(pillarGeo, goldMat);
    centerPillar.position.y = 0.85;
    group.add(outer, inner, centerPillar);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 0.9 });

    const sign = createRoyalBannerSign('5. Taman Lingkaran π r²', '#38bdf8', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.6);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.6, radius: 0.35 });

    addBeacon(5, cx, gy + 2.45, cz);
    nodes.push({ id: 'g6-node-5', kind: 'royal-trial', bab: 5, label: 'Kalibrasi Luas Lingkaran π r² (Bab 5)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 6: MENARA PENGAWAS & PLANETARIUM TATA SURYA 3D (68, rz6) ====================
  {
    const cx = 68.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const baseGeo = new THREE.CylinderGeometry(2.6, 2.9, 0.45, 20);
    const sunGeo = new THREE.SphereGeometry(0.65, 18, 18);
    const sunMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf97316, emissiveIntensity: 0.9 });
    disposables.push(baseGeo, sunGeo, sunMat);

    const base = new THREE.Mesh(baseGeo, indigoMat);
    base.position.y = 0.22;
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.y = 1.9;
    group.add(base, sun);

    const planetDefs = [
      { dist: 1.05, size: 0.14, color: 0x94a3b8, speed: 1.9, ring: false },
      { dist: 1.45, size: 0.18, color: 0x38bdf8, speed: 1.45, ring: false },
      { dist: 1.88, size: 0.15, color: 0xef4444, speed: 1.15, ring: false },
      { dist: 2.38, size: 0.3, color: 0xf59e0b, speed: 0.8, ring: false },
      { dist: 2.92, size: 0.24, color: 0xfde68a, speed: 0.62, ring: true },
    ];
    planetDefs.forEach((pd) => {
      const orbitGeo = new THREE.TorusGeometry(pd.dist, 0.02, 6, 36);
      orbitGeo.rotateX(Math.PI / 2);
      const orbitMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.45 });
      const pGeo = new THREE.SphereGeometry(pd.size, 12, 12);
      const pMat = new THREE.MeshStandardMaterial({ color: pd.color, roughness: 0.45 });
      disposables.push(orbitGeo, orbitMat, pGeo, pMat);

      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.position.y = 1.9;
      group.add(orbitRing);

      const pivot = new THREE.Group();
      pivot.position.y = 1.9;
      const planet = new THREE.Mesh(pGeo, pMat);
      planet.position.x = pd.dist;
      pivot.add(planet);

      if (pd.ring) {
        const satRingGeo = new THREE.TorusGeometry(pd.size * 1.55, 0.035, 6, 20);
        satRingGeo.rotateX(Math.PI * 0.35);
        disposables.push(satRingGeo);
        planet.add(new THREE.Mesh(satRingGeo, goldMat));
      }
      group.add(pivot);
      planetPivots.push({ pivot, speed: pd.speed });
    });

    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 1.25 });

    const sign = createRoyalBannerSign('6. Planetarium Tata Surya', '#a855f7', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.2, gy, cz + 2.6);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.2, z: cz + 2.6, radius: 0.35 });

    // South side: Menara Pengawas Kerajaan
    const wcz = rz6(cx, 11.0);
    const wGy = getRawTerrainHeight(cx, wcz, 6);
    const watchTower = new THREE.Group();
    watchTower.position.set(cx, wGy - 0.04, wcz);
    watchTower.rotation.y = Math.PI;
    const wtBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 5.2, 8), sandstoneMat);
    wtBase.position.y = 2.6;
    wtBase.castShadow = true;
    const wtCrown = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.8, 0.7, 8), darkStoneMat);
    wtCrown.position.y = 5.5;
    const wtRoof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.9, 8), royalRoofMat);
    wtRoof.position.y = 6.8;
    const wtSign = createRoyalBannerSign('Menara Pengawas', '#fbbf24', maxAniso);
    disposables.push(...wtSign.disposables);
    wtSign.group.position.set(2.8, 0, 1.8);
    watchTower.add(wtBase, wtCrown, wtRoof, wtSign.group);
    parent.add(watchTower);
    circleColliders.push({ x: cx, z: wcz, radius: 2.0 });

    addBeacon(6, cx, gy + 3.25, cz);
    nodes.push({ id: 'g6-node-6', kind: 'solar-orrery', bab: 6, label: 'Susun 8 Planet Tata Surya (Bab 6)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 7: CANDI KOORDINAT & RUANG STRATEGI (92, rz6) ====================
  {
    const cx = 92.0;
    const cz = rz6(cx, -10.5);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const tier1Geo = new THREE.BoxGeometry(3.6, 0.6, 3.6);
    const tier2Geo = new THREE.BoxGeometry(2.4, 0.6, 2.4);
    const stupaGeo = new THREE.ConeGeometry(0.85, 1.5, 8);
    disposables.push(tier1Geo, tier2Geo, stupaGeo);

    const t1 = new THREE.Mesh(tier1Geo, darkStoneMat);
    t1.position.y = 0.3;
    const t2 = new THREE.Mesh(tier2Geo, sandstoneMat);
    t2.position.y = 0.9;
    const stupa = new THREE.Mesh(stupaGeo, goldMat);
    stupa.position.y = 1.95;
    group.add(t1, t2, stupa);
    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    boxColliders.push({ minX: cx - 1.8, maxX: cx + 1.8, minZ: cz - 1.8, maxZ: cz + 1.8, cx, cz, halfW: 1.8, halfD: 1.8, rotY: 0 });

    const sign = createRoyalBannerSign('7. Candi Koordinat (X,Y)', '#f97316', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx + 3.0, gy, cz + 2.6);
    parent.add(sign.group);
    circleColliders.push({ x: cx + 3.0, z: cz + 2.6, radius: 0.35 });

    // South side: Ruang Strategi & Ruang Artefak
    const scz = rz6(cx, 10.5);
    const sGy = getRawTerrainHeight(cx, scz, 6);
    const stratHall = new THREE.Group();
    stratHall.position.set(cx, sGy - 0.04, scz);
    stratHall.rotation.y = Math.PI;
    const sBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 3.2), darkStoneMat);
    sBase.position.y = 0.2;
    const sTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.8), sandstoneMat);
    sTable.position.y = 0.82;
    const sArtifact = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
    sArtifact.position.y = 1.65;
    const sSign = createRoyalBannerSign('Ruang Strategi & Artefak', '#a855f7', maxAniso);
    disposables.push(...sSign.disposables);
    sSign.group.position.set(-2.8, 0, 1.8);
    stratHall.add(sBase, sTable, sArtifact, sSign.group);
    parent.add(stratHall);
    boxColliders.push({ minX: cx - 2.1, maxX: cx + 2.1, minZ: scz - 1.6, maxZ: scz + 1.6 });

    addBeacon(7, cx, gy + 3.15, cz);
    nodes.push({ id: 'g6-node-7', kind: 'royal-trial', bab: 7, label: 'Tentukan Koordinat Candi (Bab 7)', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  // ==================== BAB 8: KASTIL UTAMA, PORTAL BAWAH TANAH & SINGGASANA (116, rz6) ====================
  {
    const cx = 116.0;
    const cz = rz6(cx, -11.2);
    const gy = getRawTerrainHeight(cx, cz, 6);
    const group = new THREE.Group();
    const daisGeo = new THREE.CylinderGeometry(3.4, 3.8, 0.7, 8);
    const throneBackGeo = new THREE.BoxGeometry(1.4, 2.2, 0.35);
    const throneSeatGeo = new THREE.BoxGeometry(1.4, 0.55, 1.0);
    const crownGeo = new THREE.TorusGeometry(0.45, 0.1, 8, 16);
    disposables.push(daisGeo, throneBackGeo, throneSeatGeo, crownGeo);

    const dais = new THREE.Mesh(daisGeo, sandstoneMat);
    dais.position.y = 0.35;
    const tBack = new THREE.Mesh(throneBackGeo, goldMat);
    tBack.position.set(0, 1.7, -0.45);
    const tSeat = new THREE.Mesh(throneSeatGeo, indigoMat);
    tSeat.position.set(0, 0.95, 0);
    const crown = new THREE.Mesh(crownGeo, goldMat);
    crown.position.set(0, 3.15, 0);
    crown.rotation.x = Math.PI * 0.5;
    group.add(dais, tBack, tSeat, crown);

    // Citadel flanking castle turrets framing the Royal Throne
    [-4.2, 4.2].forEach((tx) => {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 4.8, 8), sandstoneMat);
      turret.position.set(tx, 2.4, -1.8);
      turret.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.8, 8), royalRoofMat);
      cap.position.set(tx, 5.7, -1.8);
      group.add(turret, cap);
      circleColliders.push({ x: cx + tx, z: cz - 1.8, radius: 1.15 });
    });

    group.position.set(cx, gy - 0.05, cz);
    parent.add(group);
    circleColliders.push({ x: cx, z: cz, radius: 2.5 });

    // Glowing Subterranean Portal (Portal Bawah Tanah) on Citadel South Terrace
    const px = 112.0;
    const pz = rz6(px, 10.2);
    const pGy = getRawTerrainHeight(px, pz, 6);
    const portalGroup = new THREE.Group();
    portalGroup.position.set(px, pGy - 0.04, pz);
    portalGroup.rotation.y = Math.PI;
    const pFrame = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.28, 10, 20, Math.PI), darkStoneMat);
    pFrame.position.y = 1.2;
    const pCore = new THREE.Mesh(new THREE.CircleGeometry(1.32, 18), portalMat);
    pCore.position.set(0, 1.35, 0.02);
    const pCoreBack = pCore.clone();
    pCoreBack.rotation.y = Math.PI;
    const pSign = createRoyalBannerSign('Portal Bawah Tanah', '#c084fc', maxAniso);
    disposables.push(...pSign.disposables);
    pSign.group.position.set(2.6, 0, 1.2);
    portalGroup.add(pFrame, pCore, pCoreBack, pSign.group);
    parent.add(portalGroup);
    circleColliders.push({ x: px, z: pz, radius: 1.5 });

    const sign = createRoyalBannerSign('8. Singgasana Ujian Akhir', '#fbbf24', maxAniso);
    disposables.push(...sign.disposables);
    sign.group.position.set(cx - 3.6, gy, cz + 2.8);
    parent.add(sign.group);
    circleColliders.push({ x: cx - 3.6, z: cz + 2.8, radius: 0.35 });

    addBeacon(8, cx, gy + 4.1, cz);
    nodes.push({ id: 'g6-node-8', kind: 'crown-throne', bab: 8, label: 'Singgasana ASEAN & Ujian Akhir Kelas 6', x: cx, z: rz6(cx, -6.8), mesh: group });
  }

  return {
    nodes,
    boxColliders,
    circleColliders,
    disposables,
    planetPivots,
    beaconByBab,
  };
}
