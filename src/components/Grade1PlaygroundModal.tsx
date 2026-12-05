import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, Play, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import type { Grade1PlaygroundGameId } from '../game3d/grade1SubjectWorlds';
import type { GradeNumber } from '../game3d/inventoryData';
import { sound3d } from '../game3d/sound3d';

interface Grade1PlaygroundModalProps {
  grade?: GradeNumber;
  gameId: Grade1PlaygroundGameId;
  bestStars: number;
  bestScore: number;
  onSelectGame?: (gameId: Grade1PlaygroundGameId) => void;
  onClose: () => void;
  onComplete: (
    gameId: Grade1PlaygroundGameId,
    stars: number,
    score: number,
    coinsEarned: number
  ) => void;
}

interface ChoiceRound {
  prompt: string;
  visual?: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

interface IndoWordRound {
  clue: string;
  emoji: string;
  target: string[];
  tiles: string[];
  hint: string;
}

interface ColorShapeRound {
  prompt: string;
  shape: 'circle' | 'square' | 'triangle' | 'star' | 'diamond';
  fillHex: string;
  options: string[];
  correctIndex: number;
  hint: string;
}

const MATH_ROUNDS: ChoiceRound[] = [
  {
    prompt: 'Hitung jumlah apel merah:',
    visual: '🍎 🍎 🍎 + 🍎 🍎',
    options: ['4', '5', '6'],
    correctIndex: 1,
    hint: 'Hitung pelan-pelan: 3 apel lalu tambah 2 apel lagi.',
  },
  {
    prompt: 'Ada 6 balon, pecah 2 balon. Sisa berapa?',
    visual: '🎈 🎈 🎈 🎈 · 💥 💥',
    options: ['3', '4', '5'],
    correctIndex: 1,
    hint: '6 dikurangi 2 sisanya 4 balon.',
  },
  {
    prompt: 'Berapa jumlah semua bintang kuning?',
    visual: '⭐ ⭐ ⭐ ⭐ + ⭐ ⭐ ⭐',
    options: ['6', '7', '8'],
    correctIndex: 1,
    hint: '4 bintang ditambah 3 bintang menjadi 7.',
  },
  {
    prompt: '8 bola dikurangi 3 bola sama dengan...',
    visual: '⚽ ⚽ ⚽ ⚽ ⚽',
    options: ['5', '6', '4'],
    correctIndex: 0,
    hint: 'Hitung mundur 3 langkah dari angka 8.',
  },
  {
    prompt: '5 jeruk + 4 jeruk = ...',
    visual: '🍊 🍊 🍊 🍊 🍊 + 🍊 🍊 🍊 🍊',
    options: ['8', '9', '10'],
    correctIndex: 1,
    hint: '5 jari kiri + 4 jari kanan = 9.',
  },
];

const INDO_ROUNDS: IndoWordRound[] = [
  {
    clue: 'Susun kata: Benda bulat untuk ditendang',
    emoji: '⚽',
    target: ['BO', 'LA'],
    tiles: ['LA', 'BO', 'KU'],
    hint: 'Mulai dengan suku kata "BO".',
  },
  {
    clue: 'Susun kata: Tempat membaca cerita',
    emoji: '📖',
    target: ['BU', 'KU'],
    tiles: ['KU', 'MA', 'BU'],
    hint: 'Awalannya "BU", lalu "KU".',
  },
  {
    clue: 'Susun kata: Buah merah segar',
    emoji: '🍎',
    target: ['A', 'PEL'],
    tiles: ['PEL', 'A', 'RU'],
    hint: 'Huruf pertama adalah "A".',
  },
  {
    clue: 'Susun kata: Bagian tubuh untuk melihat',
    emoji: '👀',
    target: ['MA', 'TA'],
    tiles: ['TA', 'BO', 'MA'],
    hint: 'Suku kata pertamanya "MA".',
  },
  {
    clue: 'Susun kata: Tempat tinggal keluarga',
    emoji: '🏠',
    target: ['RU', 'MAH'],
    tiles: ['MAH', 'RU', 'TA'],
    hint: 'Mulai dengan "RU" lalu "MAH".',
  },
];

const COLOR_SHAPE_ROUNDS: ColorShapeRound[] = [
  {
    prompt: 'Bentuk dan warna apakah gambar ini?',
    shape: 'circle',
    fillHex: '#ef4444',
    options: ['Lingkaran Merah', 'Kotak Biru', 'Segitiga Kuning'],
    correctIndex: 0,
    hint: 'Bentuknya bulat seperti bola dan berwarna merah.',
  },
  {
    prompt: 'Pilih nama bentuk & warna yang tepat:',
    shape: 'square',
    fillHex: '#2563eb',
    options: ['Lingkaran Hijau', 'Persegi Biru', 'Bintang Merah'],
    correctIndex: 1,
    hint: 'Sisinya 4 sama panjang dan warnanya biru.',
  },
  {
    prompt: 'Gambar apakah di bawah ini?',
    shape: 'triangle',
    fillHex: '#eab308',
    options: ['Segitiga Kuning', 'Persegi Ungu', 'Lingkaran Biru'],
    correctIndex: 0,
    hint: 'Memiliki 3 sudut lancip dan warna kuning cerah.',
  },
  {
    prompt: 'Pilih pasangan yang cocok:',
    shape: 'star',
    fillHex: '#10b981',
    options: ['Segitiga Merah', 'Bintang Hijau', 'Kotak Kuning'],
    correctIndex: 1,
    hint: 'Bentuknya bersinar seperti bintang di langit.',
  },
  {
    prompt: 'Cocokkan warna dan bentuk ini:',
    shape: 'diamond',
    fillHex: '#9333ea',
    options: ['Belah Ketupat Ungu', 'Lingkaran Kuning', 'Persegi Hijau'],
    correctIndex: 0,
    hint: 'Warnanya ungu dengan 4 sudut miring.',
  },
];

const LOGIC_ROUNDS: ChoiceRound[] = [
  {
    prompt: 'Lanjutkan pola warna berikut:',
    visual: '🔴  🔵  🔴  🔵  ❓',
    options: ['🔴 Merah', '🟡 Kuning', '🟢 Hijau'],
    correctIndex: 0,
    hint: 'Polanya bergantian Merah lalu Biru.',
  },
  {
    prompt: 'Lanjutkan urutan ukuran ini:',
    visual: '🌱  🌿  🌳  🌱  🌿  ❓',
    options: ['🌱 Kecil', '🌳 Besar', '🍂 Kering'],
    correctIndex: 1,
    hint: 'Setelah tunas dan daun sedang adalah pohon besar.',
  },
  {
    prompt: 'Angka berapa yang hilang?',
    visual: '2  ·  4  ·  6  ·  ❓',
    options: ['7', '8', '9'],
    correctIndex: 1,
    hint: 'Setiap langkah bertambah 2 angka.',
  },
  {
    prompt: 'Lanjutkan pola bentuk berikut:',
    visual: '⭐  🌙  ⭐  🌙  ❓',
    options: ['☀️ Matahari', '⭐ Bintang', '☁️ Awan'],
    correctIndex: 1,
    hint: 'Setelah Bulan selalu kembali ke Bintang.',
  },
  {
    prompt: 'Mana yang paling berat?',
    visual: '🪶 Bulu  ·  🍎 Apel  ·  🐘 Gajah',
    options: ['🪶 Bulu', '🍎 Apel', '🐘 Gajah'],
    correctIndex: 2,
    hint: 'Hewan darat paling besar di pilihan itu adalah gajah.',
  },
];

const PLAYGROUND_ARENA_TITLES: Record<GradeNumber, string> = {
  1: 'Taman Bermain Ceria',
  2: 'Taman Petualangan Desa',
  3: 'Hutan Ketangkasan',
  4: 'Arena Ekspedisi',
  5: 'Arena Strategi & Inovasi',
  6: 'Arena Tantangan Juara',
};

const CHALLENGE_DURATION_SEC = 60;

const GRADE_PLAYGROUND_MODE: Record<
  GradeNumber,
  { tierLabel: string; speedBase: number; speedStep: number; zoneStart: number; zoneWidth: number }
> = {
  1: { tierLabel: 'Permainan Sederhana', speedBase: 78, speedStep: 14, zoneStart: 38, zoneWidth: 26 },
  2: { tierLabel: 'Rintangan Ringan', speedBase: 86, speedStep: 15, zoneStart: 39, zoneWidth: 24 },
  3: { tierLabel: 'Ketangkasan', speedBase: 95, speedStep: 16, zoneStart: 40, zoneWidth: 21 },
  4: { tierLabel: 'Ekspedisi & Kerja Sama', speedBase: 102, speedStep: 17, zoneStart: 41, zoneWidth: 19 },
  5: { tierLabel: 'Strategi', speedBase: 110, speedStep: 18, zoneStart: 42, zoneWidth: 17 },
  6: { tierLabel: 'Tantangan Kompleks', speedBase: 118, speedStep: 20, zoneStart: 43, zoneWidth: 15 },
};

const MATH_BY_GRADE: Record<GradeNumber, ChoiceRound[]> = {
  1: MATH_ROUNDS,
  2: [
    { prompt: 'Hasil dari 24 + 13 adalah...', visual: '24 + 13', options: ['36', '37', '38'], correctIndex: 1, hint: 'Puluhan 2+1=3, satuan 4+3=7.' },
    { prompt: '45 jeruk dikurangi 12 jeruk sisa...', visual: '45 - 12', options: ['33', '32', '34'], correctIndex: 0, hint: '4-1=3 puluhan, 5-2=3 satuan.' },
    { prompt: 'Ada 4 kantong, tiap kantong berisi 3 apel:', visual: '4 × 3', options: ['7', '12', '16'], correctIndex: 1, hint: '3 + 3 + 3 + 3 = 12.' },
    { prompt: '15 kue dibagi rata untuk 3 anak:', visual: '15 ÷ 3', options: ['4', '5', '6'], correctIndex: 1, hint: '3 dikali berapa yang hasilnya 15?' },
    { prompt: '30 + 25 - 10 = ...', visual: '30 + 25 - 10', options: ['45', '55', '35'], correctIndex: 0, hint: '30 + 25 = 55, lalu kurangi 10.' },
  ],
  3: [
    { prompt: 'Hasil perkalian 7 × 6 adalah...', visual: '7 × 6', options: ['42', '48', '36'], correctIndex: 0, hint: '7 × 5 = 35, tambah 7 = 42.' },
    { prompt: '56 buah mangga dibagi rata ke 8 keranjang:', visual: '56 ÷ 8', options: ['6', '7', '8'], correctIndex: 1, hint: '8 × 7 = 56.' },
    { prompt: 'Nilai 1/4 ditambah 2/4 sama dengan...', visual: '1/4 + 2/4', options: ['3/8', '3/4', '2/4'], correctIndex: 1, hint: 'Penyebut sama: jumlahkan pembilangnya.' },
    { prompt: 'Keliling persegi dengan sisi 9 cm adalah...', visual: '4 × 9 cm', options: ['18 cm', '36 cm', '81 cm'], correctIndex: 1, hint: 'Keliling persegi = 4 × sisi.' },
    { prompt: '245 + 135 = ...', visual: '245 + 135', options: ['370', '380', '390'], correctIndex: 1, hint: '45 + 35 = 80, 200 + 100 = 300.' },
  ],
  4: [
    { prompt: 'Ekspedisi butuh 12 × 8 liter air:', visual: '12 × 8', options: ['86', '96', '104'], correctIndex: 1, hint: '(10 × 8) + (2 × 8) = 80 + 16.' },
    { prompt: 'Pecahan senilai dengan 2/5 adalah...', visual: '2/5 = ...', options: ['4/10', '4/5', '2/10'], correctIndex: 0, hint: 'Kalikan pembilang dan penyebut dengan 2.' },
    { prompt: 'Luas persegi panjang 14 cm × 6 cm adalah...', visual: '14 × 6', options: ['40 cm²', '84 cm²', '74 cm²'], correctIndex: 1, hint: 'Luas = panjang × lebar.' },
    { prompt: 'Faktor persekutuan terbesar (FPB) dari 12 dan 18:', visual: 'FPB(12, 18)', options: ['3', '6', '9'], correctIndex: 1, hint: 'Bilangan terbesar yang membagi habis 12 dan 18.' },
    { prompt: '3,5 km sama dengan berapa meter?', visual: '3,5 km → m', options: ['350 m', '3.500 m', '35.000 m'], correctIndex: 1, hint: '1 km = 1.000 meter.' },
  ],
  5: [
    { prompt: 'Hasil dari 1/2 + 1/4 adalah...', visual: '1/2 + 1/4', options: ['2/6', '3/4', '2/4'], correctIndex: 1, hint: 'Ubah 1/2 menjadi 2/4 terlebih dahulu.' },
    { prompt: 'Skala peta 1 : 200.000, jarak peta 3 cm =', visual: '3 × 2 km', options: ['6 km', '60 km', '0,6 km'], correctIndex: 0, hint: '600.000 cm dibagi 100.000 = 6 km.' },
    { prompt: 'Volume kubus dengan rusuk 5 dm adalah...', visual: '5³ dm³', options: ['25 dm³', '125 dm³', '150 dm³'], correctIndex: 1, hint: '5 × 5 × 5 = 125.' },
    { prompt: '0,75 × 20 = ...', visual: '3/4 × 20', options: ['12', '15', '18'], correctIndex: 1, hint: '0,75 sama dengan 3/4 dari 20.' },
    { prompt: 'Rata-rata nilai 70, 80, 90 adalah...', visual: '(70+80+90) ÷ 3', options: ['75', '80', '85'], correctIndex: 1, hint: '240 dibagi 3 = 80.' },
  ],
  6: [
    { prompt: 'Diskon 25% dari harga Rp80.000 adalah...', visual: '25% × 80.000', options: ['Rp15.000', 'Rp20.000', 'Rp60.000'], correctIndex: 1, hint: '25% = 1/4. 80.000 ÷ 4 = 20.000.' },
    { prompt: 'Luas lingkaran r = 7 cm (π = 22/7):', visual: '22/7 × 7 × 7', options: ['44 cm²', '154 cm²', '308 cm²'], correctIndex: 1, hint: '22 × 7 = 154 cm².' },
    { prompt: 'Rasio apel:jeruk = 2:3. Jika apel 10, jeruk =', visual: '2 : 3 = 10 : ?', options: ['12', '15', '18'], correctIndex: 1, hint: 'Pengali rasio 10 ÷ 2 = 5, maka 3 × 5 = 15.' },
    { prompt: 'Hasil dari -12 + 20 - 5 adalah...', visual: '-12 + 20 - 5', options: ['3', '-3', '13'], correctIndex: 0, hint: '-12 + 20 = 8, lalu 8 - 5 = 3.' },
    { prompt: 'Volume tabung r=7 cm, t=10 cm (π=22/7):', visual: '154 × 10', options: ['1.540 cm³', '440 cm³', '770 cm³'], correctIndex: 0, hint: 'Luas alas (154) × tinggi (10).' },
  ],
};

const INDO_BY_GRADE: Record<GradeNumber, IndoWordRound[]> = {
  1: INDO_ROUNDS,
  2: [
    { clue: 'Susun kata: Alat kebersihan lantai', emoji: '🧹', target: ['SA', 'PU'], tiles: ['PU', 'SA', 'KU'], hint: 'Awalannya "SA".' },
    { clue: 'Susun kata: Tempat belajar bersama guru', emoji: '🏫', target: ['SE', 'KO', 'LAH'], tiles: ['LAH', 'SE', 'KO'], hint: 'Mulai dengan "SE" lalu "KO".' },
    { clue: 'Susun kata: Jalan penyeberang sungai', emoji: '🌉', target: ['JEM', 'BA', 'TAN'], tiles: ['TAN', 'JEM', 'BA'], hint: 'Suku kata awal "JEM".' },
    { clue: 'Susun kata: Kegiatan merawat kebun', emoji: '💧', target: ['ME', 'NYI', 'RAM'], tiles: ['RAM', 'NYI', 'ME'], hint: 'Imbuhan "ME" di awal.' },
    { clue: 'Susun kata: Kerja bersama di desa', emoji: '🤝', target: ['RU', 'KUN'], tiles: ['KUN', 'RU', 'MA'], hint: 'Mulai dengan "RU".' },
  ],
  3: [
    { clue: 'Susun istilah alam: Kumpulan makhluk & lingkungan', emoji: '🌿', target: ['E', 'KO', 'SIS', 'TEM'], tiles: ['SIS', 'E', 'TEM', 'KO'], hint: 'Dimulai dari "E" - "KO".' },
    { clue: 'Susun istilah: Kewajiban menjaga hutan tetap...', emoji: '🌳', target: ['LES', 'TA', 'RI'], tiles: ['RI', 'LES', 'TA'], hint: 'Awalnya "LES".' },
    { clue: 'Susun kata baku: Kata tanya tempat kejadian', emoji: '📍', target: ['DI', 'MA', 'NA'], tiles: ['NA', 'MA', 'DI'], hint: 'Dimulai "DI".' },
    { clue: 'Susun istilah: Air menguap menjadi awan', emoji: '☁️', target: ['SIK', 'LUS'], tiles: ['LUS', 'SIK', 'AIR'], hint: 'Awal kata "SIK".' },
    { clue: 'Susun istilah: Hewan pemakan tumbuhan', emoji: '🦌', target: ['HER', 'BI', 'VO', 'RA'], tiles: ['VO', 'HER', 'RA', 'BI'], hint: 'Mulai dari "HER" lalu "BI".' },
  ],
  4: [
    { clue: 'Susun istilah ekspedisi: Pokok pikiran paragraf', emoji: '📝', target: ['GA', 'GAS', 'AN'], tiles: ['AN', 'GA', 'GAS'], hint: 'Awal kata "GA".' },
    { clue: 'Susun istilah energi: Sumber cahaya utama bumi', emoji: '☀️', target: ['MA', 'TA', 'HA', 'RI'], tiles: ['HA', 'MA', 'RI', 'TA'], hint: 'Mulai "MA" lalu "TA".' },
    { clue: 'Susun istilah peta: Penunjuk arah utara', emoji: '🧭', target: ['KOM', 'PAS'], tiles: ['PAS', 'KOM', 'PET'], hint: 'Awal suku kata "KOM".' },
    { clue: 'Susun istilah: Kerja sama mencari mufakat', emoji: '🗣️', target: ['DIS', 'KU', 'SI'], tiles: ['SI', 'DIS', 'KU'], hint: 'Mulai dengan "DIS".' },
    { clue: 'Susun kata budaya: Pusaka tradisi daerah', emoji: '🏛️', target: ['BU', 'DA', 'YA'], tiles: ['YA', 'BU', 'DA'], hint: 'Mulai dengan "BU".' },
  ],
  5: [
    { clue: 'Susun istilah sains: Pertukaran O₂ di paru-paru', emoji: '🫁', target: ['AL', 'VE', 'O', 'LUS'], tiles: ['O', 'AL', 'LUS', 'VE'], hint: 'Dimulai "AL" lalu "VE".' },
    { clue: 'Susun istilah: Tumbuhan hijau pembuat makanan', emoji: '🌾', target: ['PRO', 'DU', 'SEN'], tiles: ['SEN', 'PRO', 'DU'], hint: 'Awalannya "PRO".' },
    { clue: 'Susun istilah sejarah: Pembacaan kemerdekaan', emoji: '🇮🇩', target: ['PRO', 'KLA', 'MA', 'SI'], tiles: ['MA', 'PRO', 'SI', 'KLA'], hint: 'Mulai "PRO" lalu "KLA".' },
    { clue: 'Susun istilah lab: Percobaan membuktikan teori', emoji: '🧪', target: ['EKS', 'PE', 'RI', 'MEN'], tiles: ['RI', 'EKS', 'MEN', 'PE'], hint: 'Awal kata "EKS".' },
    { clue: 'Susun istilah energi: Sel pengubah cahaya matahari', emoji: '🔆', target: ['SUR', 'YA'], tiles: ['YA', 'SUR', 'LIS'], hint: 'Mulai dengan "SUR".' },
  ],
  6: [
    { clue: 'Susun istilah: Kalimat berdasarkan bukti nyata', emoji: '📚', target: ['FAK', 'TA'], tiles: ['TA', 'FAK', 'OPI'], hint: 'Awalannya "FAK".' },
    { clue: 'Susun istilah astronomi: Perputaran bumi pada poros', emoji: '🌍', target: ['RO', 'TA', 'SI'], tiles: ['SI', 'RO', 'TA'], hint: 'Mulai "RO" lalu "TA".' },
    { clue: 'Susun istilah: Rangkaian listrik bercabang', emoji: '💡', target: ['PA', 'RA', 'LEL'], tiles: ['LEL', 'PA', 'RA'], hint: 'Mulai dengan "PA".' },
    { clue: 'Susun istilah: Perkumpulan negara Asia Tenggara', emoji: '🌏', target: ['A', 'SE', 'AN'], tiles: ['AN', 'A', 'SE'], hint: 'Huruf pertama "A".' },
    { clue: 'Susun istilah data: Nilai yang paling sering muncul', emoji: '📊', target: ['MO', 'DUS'], tiles: ['DUS', 'MO', 'MEAN'], hint: 'Awal kata "MO".' },
  ],
};

const COLOR_SHAPE_BY_GRADE: Record<GradeNumber, ColorShapeRound[]> = {
  1: COLOR_SHAPE_ROUNDS,
  2: [
    { prompt: 'Bangun datar mana yang punya 3 sisi & 3 sudut?', shape: 'triangle', fillHex: '#0284c7', options: ['Segitiga Biru', 'Persegi Biru', 'Lingkaran Biru'], correctIndex: 0, hint: 'Tri artinya tiga sudut.' },
    { prompt: 'Bangun ini memiliki 4 sisi sama panjang:', shape: 'square', fillHex: '#10b981', options: ['Lingkaran Hijau', 'Persegi Hijau', 'Belah Ketupat'], correctIndex: 1, hint: 'Keempat sudutnya siku-siku.' },
    { prompt: 'Bentuk ini tidak punya sudut tajam:', shape: 'circle', fillHex: '#f97316', options: ['Lingkaran Jingga', 'Bintang Jingga', 'Segitiga Jingga'], correctIndex: 0, hint: 'Bentuk bulat seperti uang koin.' },
    { prompt: 'Bentuk bersisi 4 miring sama panjang:', shape: 'diamond', fillHex: '#9333ea', options: ['Belah Ketupat Ungu', 'Persegi Panjang', 'Lingkaran Ungu'], correctIndex: 0, hint: 'Seperti bentuk ketupat lebaran.' },
    { prompt: 'Simbol sila pertama Pancasila berbentuk:', shape: 'star', fillHex: '#eab308', options: ['Bintang Emas', 'Segitiga Emas', 'Persegi Emas'], correctIndex: 0, hint: 'Ketuhanan Yang Maha Esa bersimbol bintang.' },
  ],
  3: [
    { prompt: 'Berapa sumbu simetri lipat yang dimiliki Persegi?', shape: 'square', fillHex: '#0284c7', options: ['2 sumbu simetri', '4 sumbu simetri', '1 sumbu simetri'], correctIndex: 1, hint: 'Vertikal, horizontal, dan 2 diagonal.' },
    { prompt: 'Sudut di dalam segitiga sama sisi besarnya...', shape: 'triangle', fillHex: '#16a34a', options: ['60° tiap sudut', '90° tiap sudut', '45° tiap sudut'], correctIndex: 0, hint: 'Total sudut segitiga 180°, dibagi 3 sama besar.' },
    { prompt: 'Berapa banyak sumbu simetri pada Lingkaran?', shape: 'circle', fillHex: '#dc2626', options: ['4 sumbu', 'Tak terhingga', '2 sumbu'], correctIndex: 1, hint: 'Setiap garis tengah lingkaran bisa dilipat pas.' },
    { prompt: 'Dua diagonal Belah Ketupat selalu berpotongan...', shape: 'diamond', fillHex: '#7c3aed', options: ['Tegak lurus 90°', 'Sejajar', 'Membentuk 180°'], correctIndex: 0, hint: 'Perpotongan diagonal belah ketupat membentuk siku-siku.' },
    { prompt: 'Bangun datar bintang bersudut 5 disebut simetris...', shape: 'star', fillHex: '#f59e0b', options: ['Putar tingkat 5', 'Tanpa simetri', 'Hanya 1 lipat'], correctIndex: 0, hint: 'Dapat diputar 5 kali menempati bingkainya.' },
  ],
  4: [
    { prompt: 'Jika keliling persegi ini 32 cm, maka panjang 1 sisinya:', shape: 'square', fillHex: '#0284c7', options: ['6 cm', '8 cm', '16 cm'], correctIndex: 1, hint: 'Keliling ÷ 4 = 32 ÷ 4.' },
    { prompt: 'Luas segitiga alas 10 cm, tinggi 6 cm adalah:', shape: 'triangle', fillHex: '#f97316', options: ['30 cm²', '60 cm²', '16 cm²'], correctIndex: 0, hint: 'Luas segitiga = (alas × tinggi) ÷ 2.' },
    { prompt: 'Garis lurus dari pusat ke tepi lingkaran disebut:', shape: 'circle', fillHex: '#10b981', options: ['Diameter', 'Jari-jari (r)', 'Keliling'], correctIndex: 1, hint: 'Setengah dari diameter disebut jari-jari.' },
    { prompt: 'Luas belah ketupat d1=8 cm, d2=6 cm adalah:', shape: 'diamond', fillHex: '#9333ea', options: ['24 cm²', '48 cm²', '14 cm²'], correctIndex: 0, hint: 'Luas = (d1 × d2) ÷ 2.' },
    { prompt: 'Besar sudut putar penuh satu lingkaran adalah:', shape: 'star', fillHex: '#eab308', options: ['180°', '270°', '360°'], correctIndex: 2, hint: '4 kali sudut siku-siku 90°.' },
  ],
  5: [
    { prompt: 'Jika persegi menjadi alas kubus sisi 4 cm, volumenya:', shape: 'square', fillHex: '#0284c7', options: ['16 cm³', '64 cm³', '32 cm³'], correctIndex: 1, hint: 'Volume kubus = 4 × 4 × 4.' },
    { prompt: 'Prisma segitiga memiliki berapa banyak sisi datar?', shape: 'triangle', fillHex: '#7c3aed', options: ['3 sisi', '5 sisi', '6 sisi'], correctIndex: 1, hint: '2 tutup segitiga + 3 sisi tegak.' },
    { prompt: 'Nilai pendekatan π (pi) pada lingkaran adalah:', shape: 'circle', fillHex: '#0ea5e9', options: ['22/7 atau 3,14', '7/22 atau 1,4', '3,5'], correctIndex: 0, hint: 'Rasio keliling terhadap diameter lingkaran.' },
    { prompt: 'Jaring-jaring belah ketupat simetris cocok untuk:', shape: 'diamond', fillHex: '#f97316', options: ['Layang-layang/Prisma', 'Bola pejal', 'Tabung terbuka'], correctIndex: 0, hint: 'Bidang datar bersudut lancip dan tumpul.' },
    { prompt: 'Pada peta skala 1:100.000, simbol bintang ibu kota:', shape: 'star', fillHex: '#eab308', options: ['Legenda Peta', 'Skala Angka', 'Garis Lintang'], correctIndex: 0, hint: 'Kotak keterangan simbol disebut legenda.' },
  ],
  6: [
    { prompt: 'Jika diameter lingkaran 14 cm, maka kelilingnya (π=22/7):', shape: 'circle', fillHex: '#b45309', options: ['22 cm', '44 cm', '154 cm'], correctIndex: 1, hint: 'Keliling = π × d = (22/7) × 14.' },
    { prompt: 'Luas permukaan kubus bersisi 5 cm (6 × s²) =', shape: 'square', fillHex: '#0284c7', options: ['125 cm²', '150 cm²', '100 cm²'], correctIndex: 1, hint: '6 × (5 × 5) = 6 × 25.' },
    { prompt: 'Volume limas alas segitiga luas 12 cm², tinggi 10 cm:', shape: 'triangle', fillHex: '#7c3aed', options: ['40 cm³', '120 cm³', '60 cm³'], correctIndex: 0, hint: 'Volume limas = 1/3 × luas alas × tinggi.' },
    { prompt: 'Pada bidang Cartesius, titik (3, -2) berada di kuadran:', shape: 'diamond', fillHex: '#059669', options: ['Kuadran I', 'Kuadran II', 'Kuadran IV'], correctIndex: 2, hint: 'x positif (+3), y negatif (-2).' },
    { prompt: 'Benda langit pusat tata surya yang memancarkan cahaya:', shape: 'star', fillHex: '#f59e0b', options: ['Planet Jupiter', 'Bintang Matahari', 'Satelit Bulan'], correctIndex: 1, hint: 'Matahari adalah bintang terdekat dengan Bumi.' },
  ],
};

const LOGIC_BY_GRADE: Record<GradeNumber, ChoiceRound[]> = {
  1: LOGIC_ROUNDS,
  2: [
    { prompt: 'Bilangan loncat 3: 3 · 6 · 9 · ❓', visual: '3 · 6 · 9 · ?', options: ['11', '12', '13'], correctIndex: 1, hint: 'Tambahkan 3 dari angka 9.' },
    { prompt: 'Jarum pendek di 8, jarum panjang di 12:', visual: '🕗 Jam Sekolah', options: ['Pukul 08.00', 'Pukul 12.00', 'Pukul 08.30'], correctIndex: 0, hint: 'Jarum panjang di 12 artinya tepat jam.' },
    { prompt: 'Urutkan nilai uang dari paling kecil:', visual: 'Rp500 · Rp1.000 · Rp200', options: ['Rp200, Rp500, Rp1.000', 'Rp500, Rp200, Rp1.000', 'Rp1.000, Rp500, Rp200'], correctIndex: 0, hint: '200 paling kecil nilainya.' },
    { prompt: 'Saat bermusyawarah memilih ketua kelas kita harus:', visual: '🗳️ Musyawarah', options: ['Menang sendiri', 'Menghargai pendapat teman', 'Marah jika kalah'], correctIndex: 1, hint: 'Sesuai sila ke-4 Pancasila.' },
    { prompt: 'Lanjutkan pola bilangan: 20 · 18 · 16 · ❓', visual: '20 · 18 · 16 · ?', options: ['14', '15', '12'], correctIndex: 0, hint: 'Setiap langkah berkurang 2.' },
  ],
  3: [
    { prompt: 'Urutan metamorfosis kupu-kupu yang benar:', visual: '🥚 → 🐛 → ❓ → 🦋', options: ['Kepompong (Pupa)', 'Berudu', 'Nimfa'], correctIndex: 0, hint: 'Ulat membungkus diri menjadi kepompong sebelum bersayap.' },
    { prompt: 'Lanjutkan pola bilangan: 4 · 8 · 16 · ❓', visual: '×2 tiap langkah', options: ['24', '32', '20'], correctIndex: 1, hint: '16 dikalikan 2.' },
    { prompt: 'Jika 1 jam 30 menit = ... menit:', visual: '60 + 30 menit', options: ['80 menit', '90 menit', '100 menit'], correctIndex: 1, hint: '1 jam = 60 menit.' },
    { prompt: 'Hak anak di sekolah berjalan seimbang dengan...', visual: '⚖️ Hak & Kewajiban', options: ['Kewajiban belajar & tertib', 'Bermain sepanjang hari', 'Mengabaikan piket'], correctIndex: 0, hint: 'Hak dan kewajiban harus seimbang.' },
    { prompt: 'Proses air laut menguap karena panas matahari disebut:', visual: '🌊 ☀️ → ☁️', options: ['Evaporasi', 'Presipitasi', 'Infiltrasi'], correctIndex: 0, hint: 'Evaporasi berasal dari kata uap.' },
  ],
  4: [
    { prompt: 'Tim ekspedisi butuh 3 tim × 4 perbekalan. Jika 1 kotak isi 6:', visual: '(3 × 4) ÷ 6', options: ['2 kotak', '3 kotak', '4 kotak'], correctIndex: 0, hint: 'Total 12 dibagi 6 per kotak.' },
    { prompt: 'Gaya yang menghentikan sepeda saat direm adalah gaya...', visual: '🚲 Ban & Jalan', options: ['Gaya Gravitasi', 'Gaya Gesek', 'Gaya Magnet'], correctIndex: 1, hint: 'Sentuhan kampas rem dengan pelek menimbulkan gesekan.' },
    { prompt: 'Pola bilangan persegi: 1 · 4 · 9 · 16 · ❓', visual: '1² · 2² · 3² · 4² · 5²', options: ['20', '25', '36'], correctIndex: 1, hint: '5 dikali 5 = 25.' },
    { prompt: 'Energi listrik pada setrika berubah menjadi energi...', visual: '🔌 Listrik → 🔥', options: ['Panas', 'Bunyi', 'Kimia'], correctIndex: 0, hint: 'Setrika membuat pakaian rapi dengan panas.' },
    { prompt: 'Kerja sama tim ekspedisi antarsuku mencerminkan semboyan:', visual: '🇮🇩 Nusantara', options: ['Bhinneka Tunggal Ika', 'Tut Wuri Handayani', 'Ing Madya Mangun Karsa'], correctIndex: 0, hint: 'Berbeda-beda tetapi tetap satu jua.' },
  ],
  5: [
    { prompt: 'Jika populasi ular di sawah punah, maka populasi tikus akan:', visual: '🌾 → 🐭 → 🐍', options: ['Menurun drastis', 'Meningkat pesat', 'Tetap stabil'], correctIndex: 1, hint: 'Pemangsa alami tikus berkurang.' },
    { prompt: 'Strategi rangkaian tertutup: agar 1 lampu mati tak padamkan semua:', visual: '⚡ 2 Cabang Lampu', options: ['Rangkaian Seri', 'Rangkaian Paralel', 'Kabel Putus'], correctIndex: 1, hint: 'Rangkaian paralel punya jalur arus bercabang.' },
    { prompt: 'Urutan pencernaan: Mulut → Kerongkongan → ❓ → Usus:', visual: '🍎 Jalur Makanan', options: ['Paru-paru', 'Lambung', 'Jantung'], correctIndex: 1, hint: 'Organ berkantung asam untuk melumatkan makanan.' },
    { prompt: 'Skala 1:50.000 lebih detail daripada 1:500.000 karena:', visual: '🗺️ Peta Strategi', options: ['Penyebut skalanya lebih kecil', 'Kertasnya selalu lebih lebar', 'Jaraknya dikalikan'], correctIndex: 0, hint: '1 cm mewakili jarak yang lebih dekat (500 m vs 5 km).' },
    { prompt: 'Deret strategi: 2 · 6 · 12 · 20 · ❓', visual: '+4, +6, +8, +10', options: ['28', '30', '32'], correctIndex: 1, hint: 'Selisihnya bertambah 2 tiap langkah (20 + 10).' },
  ],
  6: [
    { prompt: 'Data nilai 6 siswa: 80, 90, 80, 70, 80, 100. Mediannya:', visual: '70, 80, [80, 80], 90, 100', options: ['75', '80', '85'], correctIndex: 1, hint: 'Urutkan dulu dari terkecil lalu ambil nilai tengah.' },
    { prompt: 'Planet ke-6 yang bercincin es & berotasi miring unik:', visual: '🪐 Tata Surya', options: ['Jupiter', 'Saturnus', 'Neptunus'], correctIndex: 1, hint: 'Merkurius-Venus-Bumi-Mars-Jupiter-Saturnus.' },
    { prompt: 'Negara pendiri ASEAN tahun 1967 di Bangkok berjumlah:', visual: '🌏 1967', options: ['5 negara', '10 negara', '7 negara'], correctIndex: 0, hint: 'Indonesia, Malaysia, Singapura, Thailand, Filipina.' },
    { prompt: 'Pola Fibonacci: 1 · 1 · 2 · 3 · 5 · 8 · ❓', visual: 'Jumlah 2 angka sebelumnya', options: ['11', '13', '15'], correctIndex: 1, hint: '5 + 8 = 13.' },
    { prompt: 'Kalimat "Kota Jakarta adalah ibu kota Indonesia tahun 2020" merupakan:', visual: '🔎 Literasi Kritis', options: ['Opini pribadi', 'Fakta sejarah teruji', 'Iklan niaga'], correctIndex: 1, hint: 'Dapat diverifikasi kebenarannya secara objektif.' },
  ],
};

const GAME_META: Record<
  Grade1PlaygroundGameId,
  { title: string; shortTab: string; rule: string; accentClass: string }
> = {
  math: {
    title: 'Mini-Game Hitung Cepat',
    shortTab: 'Hitung',
    rule: 'Selesaikan hitungan sesuai level kelasmu secepat mungkin!',
    accentClass: 'bg-sky-600',
  },
  indo: {
    title: 'Mini-Game Susun Kata',
    shortTab: 'Kata',
    rule: 'Ketuk suku kata sesuai urutan untuk membentuk kata yang tepat!',
    accentClass: 'bg-rose-600',
  },
  'color-shape': {
    title: 'Mini-Game Warna & Geometri',
    shortTab: 'Bentuk',
    rule: 'Amati bentuk atau sifat geometrinya, lalu pilih jawaban benar!',
    accentClass: 'bg-violet-600',
  },
  motoric: {
    title: 'Mini-Game Lompat Rintangan',
    shortTab: 'Ketangkasan',
    rule: 'Tekan "Lompat!" atau Spasi tepat saat penunjuk berada di zona target!',
    accentClass: 'bg-orange-600',
  },
  logic: {
    title: 'Mini-Game Pola & Strategi',
    shortTab: 'Logika',
    rule: 'Analisis pola, urutan, atau strategi ilmiah yang tepat!',
    accentClass: 'bg-amber-600',
  },
};

function ShapePreview({
  shape,
  fillHex,
}: {
  shape: ColorShapeRound['shape'];
  fillHex: string;
}) {
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true" className="mx-auto">
      {shape === 'circle' && <circle cx="42" cy="42" r="32" fill={fillHex} />}
      {shape === 'square' && <rect x="12" y="12" width="60" height="60" rx="8" fill={fillHex} />}
      {shape === 'triangle' && <polygon points="42,10 74,70 10,70" fill={fillHex} />}
      {shape === 'diamond' && <polygon points="42,8 74,42 42,76 10,42" fill={fillHex} />}
      {shape === 'star' && (
        <polygon
          points="42,8 51,30 75,31 56,46 62,70 42,56 22,70 28,46 9,31 33,30"
          fill={fillHex}
        />
      )}
    </svg>
  );
}

export function Grade1PlaygroundModal({
  grade = 1,
  gameId,
  bestStars,
  bestScore,
  onSelectGame,
  onClose,
  onComplete,
}: Grade1PlaygroundModalProps) {
  const meta = GAME_META[gameId];
  const arenaTitle = PLAYGROUND_ARENA_TITLES[grade];
  const modeInfo = GRADE_PLAYGROUND_MODE[grade];
  const mathRounds = MATH_BY_GRADE[grade];
  const indoRounds = INDO_BY_GRADE[grade];
  const colorShapeRounds = COLOR_SHAPE_BY_GRADE[grade];
  const logicRounds = LOGIC_BY_GRADE[grade];

  const [playMode, setPlayMode] = useState<'bebas' | 'tantangan'>('bebas');
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(CHALLENGE_DURATION_SEC);
  const [timedOut, setTimedOut] = useState(false);
  const [mistakesInRound, setMistakesInRound] = useState(0);
  const [hintMsg, setHintMsg] = useState<string | null>(null);
  const [roundSuccess, setRoundSuccess] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  // Word builder state ('indo')
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);

  // Motoric timing bar state ('motoric')
  const [runnerPos, setRunnerPos] = useState(10);
  const runnerDirRef = useRef(1);
  const [motoricPaused, setMotoricPaused] = useState(false);

  const resetAll = useCallback(() => {
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(CHALLENGE_DURATION_SEC);
    setTimedOut(false);
    setMistakesInRound(0);
    setHintMsg(null);
    setRoundSuccess(null);
    setFinished(false);
    setPickedTiles([]);
    setRunnerPos(10);
    runnerDirRef.current = 1;
    setMotoricPaused(false);
  }, []);

  useEffect(() => {
    resetAll();
  }, [gameId, grade, playMode, resetAll]);

  const finishGame = useCallback(
    (finalScore: number, wasTimedOut = false) => {
      const cappedScore = Math.min(130, finalScore);
      const stars = cappedScore >= 90 ? 3 : cappedScore >= 60 ? 2 : 1;
      const challengeBonus = playMode === 'tantangan' && !wasTimedOut ? 5 : 0;
      const coinsEarned = (stars === 3 ? 15 : stars === 2 ? 10 : 5) + challengeBonus;
      setTimedOut(wasTimedOut);
      setFinished(true);
      sound3d.playMissionComplete();
      onComplete(gameId, stars, cappedScore, coinsEarned);
    },
    [gameId, onComplete, playMode]
  );

  // Challenge Mode 60s countdown timer
  useEffect(() => {
    if (playMode !== 'tantangan' || finished) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playMode, finished]);

  useEffect(() => {
    if (playMode === 'tantangan' && timeLeft === 0 && !finished) {
      finishGame(score, true);
    }
  }, [playMode, timeLeft, finished, finishGame, score]);

  // Motoric runner oscillation loop scaled by grade difficulty
  useEffect(() => {
    if (gameId !== 'motoric' || finished || motoricPaused) return;
    let raf = 0;
    let last = performance.now();
    const challengeSpeedMul = playMode === 'tantangan' ? 1.12 : 1;
    const speed = (modeInfo.speedBase + roundIdx * modeInfo.speedStep) * challengeSpeedMul;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setRunnerPos((prev) => {
        let next = prev + runnerDirRef.current * speed * dt;
        if (next >= 96) {
          next = 96;
          runnerDirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          runnerDirRef.current = 1;
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [gameId, finished, motoricPaused, roundIdx, modeInfo.speedBase, modeInfo.speedStep, playMode]);

  const advanceRound = useCallback(
    (earnedPts: number, successText: string) => {
      const nextStreak = mistakesInRound === 0 ? streak + 1 : 0;
      const streakBonus = playMode === 'tantangan' && mistakesInRound === 0 && nextStreak >= 2 ? 5 : 0;
      const nextScore = score + earnedPts + streakBonus;
      setStreak(nextStreak);
      setScore(nextScore);
      setHintMsg(null);
      setRoundSuccess(streakBonus > 0 ? `${successText} (+${streakBonus} Bonus Beruntun!)` : successText);
      sound3d.playCoin();

      window.setTimeout(() => {
        setRoundSuccess(null);
        setMistakesInRound(0);
        setPickedTiles([]);
        setMotoricPaused(false);
        if (roundIdx + 1 >= 5) {
          finishGame(nextScore, false);
        } else {
          setRoundIdx((r) => r + 1);
        }
      }, 650);
    },
    [score, roundIdx, finishGame, mistakesInRound, streak, playMode]
  );

  const handleChoicePick = (idx: number, correctIdx: number, hint: string) => {
    if (roundSuccess || finished) return;
    if (idx === correctIdx) {
      const pts = mistakesInRound === 0 ? 20 : 12;
      advanceRound(pts, 'Hebat! Jawaban tepat!');
    } else {
      sound3d.playAlertCue();
      setStreak(0);
      setMistakesInRound((m) => m + 1);
      setHintMsg(hint);
    }
  };

  const handleIndoTileTap = (tileIdx: number) => {
    if (roundSuccess || finished) return;
    if (pickedTiles.includes(tileIdx)) return;
    const round = indoRounds[roundIdx];
    const nextPicked = [...pickedTiles, tileIdx];
    setPickedTiles(nextPicked);
    sound3d.playCoin();

    if (nextPicked.length === round.target.length) {
      const assembled = nextPicked.map((i) => round.tiles[i]).join('');
      const targetStr = round.target.join('');
      if (assembled === targetStr) {
        const pts = mistakesInRound === 0 ? 20 : 12;
        advanceRound(pts, `Benar! Kata "${targetStr}" tersusun!`);
      } else {
        sound3d.playAlertCue();
        setStreak(0);
        setMistakesInRound((m) => m + 1);
        setHintMsg(round.hint);
        window.setTimeout(() => {
          setPickedTiles([]);
        }, 450);
      }
    }
  };

  const handleMotoricJump = useCallback(() => {
    if (gameId !== 'motoric' || finished || motoricPaused || roundSuccess) return;
    const targetStart = modeInfo.zoneStart;
    const targetEnd = modeInfo.zoneStart + modeInfo.zoneWidth;
    if (runnerPos >= targetStart && runnerPos <= targetEnd) {
      setMotoricPaused(true);
      const pts = mistakesInRound === 0 ? 20 : 14;
      advanceRound(pts, 'Lompatan tepat sasaran!');
    } else {
      sound3d.playAlertCue();
      setStreak(0);
      setMistakesInRound((m) => m + 1);
      setHintMsg('Tunggu penunjuk masuk ke zona target tengah, lalu lompat!');
    }
  }, [gameId, finished, motoricPaused, roundSuccess, runnerPos, mistakesInRound, advanceRound, modeInfo.zoneStart, modeInfo.zoneWidth]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose();
      } else if (e.code === 'Space' && gameId === 'motoric' && !finished) {
        e.preventDefault();
        handleMotoricJump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameId, finished, handleMotoricJump, onClose]);

  const earnedStars = score >= 90 ? 3 : score >= 60 ? 2 : 1;
  const challengeBonus = playMode === 'tantangan' && !timedOut ? 5 : 0;
  const earnedCoins = (earnedStars === 3 ? 15 : earnedStars === 2 ? 10 : 5) + challengeBonus;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pg-minigame-title"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className={`px-5 py-4 text-white flex items-center justify-between gap-3 ${meta.accentClass}`}>
          <div>
            <p className="text-[11px] font-bold text-white/90">
              {arenaTitle} · Kelas {grade} ({modeInfo.tierLabel}) · ⭐ {bestStars}/3 ({bestScore})
            </p>
            <h2 id="pg-minigame-title" className="font-display text-lg sm:text-xl font-extrabold">
              {meta.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mini-Game"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-black/20 hover:bg-black/30 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Bebas vs Mode Tantangan Segmented Toggle */}
        <div className="px-4 pt-2.5 pb-2 bg-sky-50 border-b border-sky-200 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-sky-200 gap-1">
            <button
              type="button"
              onClick={() => setPlayMode('bebas')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                playMode === 'bebas'
                  ? 'bg-blue-950 text-white shadow-xs'
                  : 'text-blue-900 hover:bg-sky-50'
              }`}
            >
              Mode Bebas
            </button>
            <button
              type="button"
              onClick={() => setPlayMode('tantangan')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                playMode === 'tantangan'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-blue-900 hover:bg-sky-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Mode Tantangan 60d</span>
            </button>
          </div>

          <span className="text-[11px] font-bold text-sky-900">
            {playMode === 'tantangan'
              ? 'Bonus +5 Koin & Skor Beruntun!'
              : 'Santai tanpa batas waktu'}
          </span>
        </div>

        {onSelectGame && (
          <div className="px-4 pt-2.5 pb-1.5 grid grid-cols-5 gap-1.5 bg-slate-50 border-b border-slate-200">
            {(['math', 'indo', 'color-shape', 'motoric', 'logic'] as Grade1PlaygroundGameId[]).map((gid) => (
              <button
                key={gid}
                type="button"
                onClick={() => onSelectGame(gid)}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-extrabold transition-colors cursor-pointer truncate ${
                  gameId === gid
                    ? 'bg-blue-950 text-white shadow-xs'
                    : 'bg-white hover:bg-sky-50 text-slate-700 border border-slate-200'
                }`}
              >
                {GAME_META[gid].shortTab}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 space-y-4 overflow-y-auto">
          {!finished ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                <span className="text-blue-950 font-extrabold">
                  Ronde {roundIdx + 1} / 5
                </span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  {playMode === 'tantangan' && (
                    <span className={`flex items-center gap-1 font-extrabold ${timeLeft <= 12 ? 'text-rose-600' : 'text-orange-600'}`}>
                      <Clock className="w-3.5 h-3.5" />
                      {timeLeft}s
                    </span>
                  )}
                  {streak >= 2 && (
                    <span className="flex items-center gap-1 text-violet-700 font-extrabold">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      {streak}x
                    </span>
                  )}
                  <span className="text-sky-700 font-extrabold">Skor: {score}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-slate-700 bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2">
                {meta.rule}
              </p>

              {(gameId === 'math' || gameId === 'logic') && (() => {
                const round =
                  gameId === 'math' ? mathRounds[roundIdx] : logicRounds[roundIdx];
                return (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                      <p className="text-sm font-extrabold text-slate-900">{round.prompt}</p>
                      {round.visual && (
                        <p className="text-2xl sm:text-3xl font-extrabold tracking-wide py-2">
                          {round.visual}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {round.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleChoicePick(idx, round.correctIndex, round.hint)}
                          className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 border-2 border-slate-200 hover:border-amber-400 text-slate-900 font-extrabold text-sm sm:text-base cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {gameId === 'color-shape' && (() => {
                const round = colorShapeRounds[roundIdx];
                return (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                      <p className="text-sm font-extrabold text-slate-900">{round.prompt}</p>
                      <ShapePreview shape={round.shape} fillHex={round.fillHex} />
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {round.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleChoicePick(idx, round.correctIndex, round.hint)}
                          className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-violet-50 border-2 border-slate-200 hover:border-violet-400 text-slate-900 font-extrabold text-sm cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {gameId === 'indo' && (() => {
                const round = indoRounds[roundIdx];
                return (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
                      <p className="text-3xl">{round.emoji}</p>
                      <p className="text-sm font-extrabold text-slate-900">{round.clue}</p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        {round.target.map((_, slotIdx) => {
                          const tileIdx = pickedTiles[slotIdx];
                          const val = tileIdx !== undefined ? round.tiles[tileIdx] : '___';
                          return (
                            <span
                              key={slotIdx}
                              className={`min-w-[68px] px-3 py-2 rounded-xl font-extrabold text-base border-2 ${
                                tileIdx !== undefined
                                  ? 'bg-emerald-600 text-white border-emerald-700'
                                  : 'bg-white text-slate-400 border-dashed border-rose-300'
                              }`}
                            >
                              {val}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      {round.tiles.map((t, idx) => {
                        const used = pickedTiles.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={used}
                            onClick={() => handleIndoTileTap(idx)}
                            className={`min-h-[48px] min-w-[78px] px-4 py-2 rounded-2xl font-extrabold text-base border-2 transition-colors ${
                              used
                                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                : 'bg-white hover:bg-rose-50 border-rose-300 hover:border-rose-500 text-slate-900 cursor-pointer'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                      {pickedTiles.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setPickedTiles([])}
                          className="min-h-[48px] px-3 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                        >
                          Ulang Susun
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {gameId === 'motoric' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
                    <p className="text-sm font-extrabold text-blue-950 text-center">
                      Rintangan ke-{roundIdx + 1}: Lompat tepat di zona target!
                    </p>
                    <div className="relative h-10 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                      <div
                        className="absolute inset-y-0 bg-amber-300/85 border-x-2 border-orange-600"
                        style={{ left: `${modeInfo.zoneStart}%`, width: `${modeInfo.zoneWidth}%` }}
                      />
                      <div
                        className="absolute top-1 bottom-1 w-4 -ml-2 rounded-full bg-blue-700 border-2 border-white shadow"
                        style={{ left: `${runnerPos}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleMotoricJump}
                    className="w-full min-h-[52px] rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>Lompat Sekarang! [Spasi]</span>
                  </button>
                </div>
              )}

              {hintMsg && (
                <div className="p-3 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold">
                  Petunjuk: {hintMsg}
                </div>
              )}

              {roundSuccess && (
                <div className="p-3 rounded-xl bg-sky-100 border border-sky-300 text-blue-950 text-xs font-extrabold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                  <span>{roundSuccess}</span>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-4 py-2">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 mx-auto flex items-center justify-center text-amber-600">
                <Award className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  {timedOut ? 'Waktu Tantangan Habis!' : 'Permainan Selesai!'}
                </h3>
                <p className="text-sm font-bold text-slate-600">
                  Skor Akhir: <span className="text-sky-700 font-mono tabular-nums">{score}</span> · +{earnedCoins} Koin!
                </p>
                {playMode === 'tantangan' && !timedOut && (
                  <p className="text-xs font-extrabold text-orange-600">
                    Bonus Mode Tantangan (+5 Koin) · Sisa waktu {timeLeft} detik!
                  </p>
                )}
              </div>
              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-9 h-9 ${
                      n <= earnedStars
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetAll}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Main Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Selesai</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
