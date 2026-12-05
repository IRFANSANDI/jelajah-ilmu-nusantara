import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Languages,
  Music,
  Palette,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  LOCAL_REGIONS,
  LocalRegionId,
  RELIGIONS,
  ReligionId,
  SubjectId,
} from '../game3d/inventoryData';
import {
  Grade1BagState,
  LOCAL_REGION_WORLD_META,
  RELIGION_SANCTUARY_META,
} from '../game3d/grade1SubjectWorlds';
import { Grade2LabKind } from '../game3d/grade2SubjectWorlds';
import { Grade2SimState } from '../game3d/grade2World';
import { sound3d } from '../game3d/sound3d';

interface Grade2InteractiveModalProps {
  open: boolean;
  labKind: Grade2LabKind | null;
  subjectId: SubjectId;
  religion: ReligionId;
  localRegion: LocalRegionId;
  bag: Grade1BagState;
  simState: Grade2SimState | null;
  playerCoins: number;
  onClose: () => void;
  onMutateBag: (action: {
    kind:
      | 'word-done'
      | 'sentence-built'
      | 'shape-color-sorted'
      | 'color-mixed'
      | 'english-done';
  }) => void;
  onSaveArtwork: (art: { id: string; title: string; dataUrl: string }) => void;
  onTriggerPose: (pose: 'jump-jack' | 'balance' | 'stretch' | 'march') => void;
  onReward: (coins: number, score: number, xp: number, message: string) => void;
  onSelectReligion?: (rel: ReligionId) => void;
  onSelectLocalRegion?: (reg: LocalRegionId) => void;
  onStartCombinedExam?: () => void;
}

const SPOK_PUZZLES = [
  {
    prompt: 'Rangkai kalimat berpola Subjek + Predikat + Objek + Keterangan Tempat:',
    words: ['Ibu', 'membeli', 'sayuran', 'di pasar.'],
    answer: 'Ibu membeli sayuran di pasar.',
  },
  {
    prompt: 'Rangkai kalimat tentang kegiatan di rumah:',
    words: ['Adik', 'menyiram', 'bunga mawar', 'di halaman.'],
    answer: 'Adik menyiram bunga mawar di halaman.',
  },
  {
    prompt: 'Rangkai kalimat berpola S-P-O-K di sekolah:',
    words: ['Bima', 'menulis', 'dongeng desa', 'di kelas.'],
    answer: 'Bima menulis dongeng desa di kelas.',
  },
];

const FAKTA_OPINI_CARDS = [
  { text: 'Desa Ceria memiliki jembatan kayu di atas sungai.', kind: 'fakta' as const },
  { text: 'Wortel adalah sayuran yang paling enak sedunia.', kind: 'opini' as const },
  { text: '1 meter sama dengan 100 sentimeter.', kind: 'fakta' as const },
  { text: 'Warna ungu terlihat jauh lebih cantik daripada hijau.', kind: 'opini' as const },
];

const HAK_KEWAJIBAN_CARDS = [
  { text: 'Mendapat bimbingan belajar dari guru di kelas.', kind: 'hak' as const },
  { text: 'Melaksanakan piket menyapu kelas sesuai jadwal.', kind: 'kewajiban' as const },
  { text: 'Meminjam buku bacaan di perpustakaan desa.', kind: 'hak' as const },
  { text: 'Mendengarkan pendapat teman saat musyawarah.', kind: 'kewajiban' as const },
];

const G2_ENGLISH_CARDS = [
  { word: 'Cow', indo: 'Sapi', sample: 'The cow eats grass' },
  { word: 'Banana', indo: 'Pisang', sample: 'I like banana' },
  { word: 'Father', indo: 'Ayah', sample: 'This is my father' },
  { word: 'Twelve', indo: 'Dua belas (12)', sample: 'Twelve apples' },
  { word: 'Kitchen', indo: 'Dapur', sample: 'Mother is in the kitchen' },
  { word: 'Under the chair', indo: 'Di bawah kursi', sample: 'The ball is under the chair' },
  { word: 'Monday', indo: 'Hari Senin', sample: 'Today is Monday' },
  { word: 'Sunday', indo: 'Hari Minggu', sample: 'On Sunday I play' },
];

export const Grade2InteractiveModal: React.FC<Grade2InteractiveModalProps> = ({
  open,
  labKind,
  subjectId,
  religion,
  localRegion,
  bag,
  simState,
  playerCoins,
  onClose,
  onMutateBag,
  onSaveArtwork,
  onTriggerPose,
  onReward,
  onSelectReligion,
  onSelectLocalRegion,
  onStartCombinedExam,
}) => {
  // Bahasa Indonesia S-P-O-K state
  const [spokIdx, setSpokIdx] = useState(0);
  const [spokPicked, setSpokPicked] = useState<string[]>([]);
  const [foIdx, setFoIdx] = useState(0);

  // Matematika Ops & Pengukuran state
  const [tensCount, setTensCount] = useState(3);
  const [onesCount, setOnesCount] = useState(4);
  const [targetNum, setTargetNum] = useState(46);
  const [convMeters, setConvMeters] = useState(2);

  // Matematika Geometri inspector
  const [activeShape, setActiveShape] = useState<'kubus' | 'balok' | 'limas'>('kubus');

  // Pancasila state
  const [hkIdx, setHkIdx] = useState(0);
  const [musyawarahVoted, setMusyawarahVoted] = useState<string | null>(null);

  // PJOK Gizi state
  const [selectedFoods, setSelectedFoods] = useState<string[]>(['Nasi Jagung']);

  // Seni Studio & Warna Sekunder state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#ea580c');
  const [artTitle, setArtTitle] = useState('Pemandangan Desa Ceria');
  const [mixA, setMixA] = useState<'merah' | 'kuning' | 'biru'>('kuning');
  const [mixB, setMixB] = useState<'merah' | 'kuning' | 'biru'>('biru');

  // Feedback banner inside modal
  const [labFeedback, setLabFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open || labKind !== 'g2-seni-kolase') return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    // Gentle horizon guide
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(0, c.height * 0.68, c.width, c.height * 0.32);
  }, [open, labKind]);

  if (!open || !labKind) return null;

  const currentSpok = SPOK_PUZZLES[spokIdx % SPOK_PUZZLES.length];
  const shuffledWords = [...currentSpok.words].sort((a, b) => a.length - b.length);
  const currentFo = FAKTA_OPINI_CARDS[foIdx % FAKTA_OPINI_CARDS.length];
  const currentHk = HAK_KEWAJIBAN_CARDS[hkIdx % HAK_KEWAJIBAN_CARDS.length];
  const relMeta = RELIGION_SANCTUARY_META[religion];
  const regMeta = LOCAL_REGION_WORLD_META[localRegion];

  const getMixedResult = () => {
    const pair = [mixA, mixB].sort().join('+');
    if (pair === 'kuning+merah') return { name: 'Oranye (Jingga)', hex: '#f97316' };
    if (pair === 'biru+kuning') return { name: 'Hijau Segar', hex: '#16a34a' };
    if (pair === 'biru+merah') return { name: 'Ungu Violet', hex: '#9333ea' };
    const singleMap = {
      merah: { name: 'Merah Primer', hex: '#ef4444' },
      kuning: { name: 'Kuning Primer', hex: '#facc15' },
      biru: { name: 'Biru Primer', hex: '#2563eb' },
    };
    return singleMap[mixA];
  };
  const mixedRes = getMixedResult();

  const headerTitle: Record<Grade2LabKind, string> = {
    'g2-indo-spok': 'Lab Bahasa Kelas 2 · S-P-O-K, Fakta & Opini',
    'g2-math-ops': 'Lab Matematika Kelas 2 · Nilai Tempat & Pengukuran Baku',
    'g2-math-geometry': 'Lab Bangun Ruang 3D Kelas 2 · Kubus, Balok & Limas',
    'g2-ipas-lab': 'Lab Sains & Alam IPAS Kelas 2 · Desa Ceria',
    'g2-pancasila-musyawarah': 'Lab Pancasila Kelas 2 · Hak, Kewajiban & Musyawarah',
    'g2-pjok-senam': 'Coach Senam Lantai & Gizi Isi Piringku Kelas 2',
    'g2-seni-kolase': 'Studio Seni Kelas 2 · Warna Sekunder, Lukis & Angklung',
    'g2-english-cards': 'Kartu Suara English Grade 2 · Animals, Family & Rooms',
    'g2-agama-practice': `Ruang Ibadah Kelas 2 · ${relMeta.sanctuaryName}`,
    'g2-mulok-culture': `Peta Budaya Kelas 2 · ${regMeta.regionName}`,
    'g2-combined-exam': 'Ujian Akhir Gabungan Semua Mapel Kelas 2',
  };

  const drawPoint = (clientX: number, clientY: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * c.width;
    const y = ((clientY - rect.top) / rect.height) * c.height;
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleSaveCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dataUrl = c.toDataURL('image/png');
    onSaveArtwork({
      id: `g2-art-${Date.now()}`,
      title: artTitle.trim() || 'Karya Desa Ceria',
      dataUrl,
    });
    sound3d.playMissionComplete();
    setLabFeedback('Lukisanmu berhasil dipajang ke Kanvas 3D Sanggar Seni!');
    onReward(12, 60, 15, 'Karya imajinatif Kelas 2 tersimpan & dipajang di Sanggar 3D!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl border-2 border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-display font-extrabold text-sm sm:text-base truncate">
                {headerTitle[labKind]}
              </p>
              <p className="text-[11px] text-slate-300">
                Koinmu: {playerCoins} · Kalimat: {bag.sentencesBuilt} · Karya Seni: {bag.colorsMixed}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup aktivitas"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {labFeedback && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{labFeedback}</span>
            </div>
          )}

          {/* 1. BAHASA INDONESIA: S-P-O-K + Fakta/Opini */}
          {labKind === 'g2-indo-spok' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
                <div className="flex items-center gap-2 text-sky-900 font-extrabold text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>Susun Pola Kalimat S-P-O-K</span>
                </div>
                <p className="text-xs text-slate-700 font-semibold">{currentSpok.prompt}</p>
                <div className="min-h-[46px] p-2.5 rounded-xl bg-white border border-sky-300 flex flex-wrap gap-2 items-center">
                  {spokPicked.length === 0 ? (
                    <span className="text-xs text-slate-400">Ketuk kartu kata di bawah secara berurutan...</span>
                  ) : (
                    spokPicked.map((w, i) => (
                      <span
                        key={`${w}-${i}`}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-extrabold"
                      >
                        {w}
                      </span>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {shuffledWords.map((w) => {
                    const used = spokPicked.includes(w);
                    return (
                      <button
                        key={w}
                        type="button"
                        disabled={used}
                        onClick={() => {
                          const next = [...spokPicked, w];
                          setSpokPicked(next);
                          if (next.length === currentSpok.words.length) {
                            if (next.join(' ') === currentSpok.answer) {
                              sound3d.playMissionComplete();
                              onMutateBag({ kind: 'sentence-built' });
                              onReward(10, 50, 15, `Hebat! Kalimat "${currentSpok.answer}" tersusun tepat!`);
                              setLabFeedback(`Benar! Kalimat S-P-O-K: "${currentSpok.answer}" (+10 Koin)`);
                              setSpokPicked([]);
                              setSpokIdx((p) => p + 1);
                            } else {
                              sound3d.playAlertCue();
                              setLabFeedback('Urutan belum tepat, coba susun mulai dari Subjek (pelaku) ya!');
                              setSpokPicked([]);
                            }
                          }
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          used
                            ? 'bg-slate-100 text-slate-400 border-slate-200'
                            : 'bg-white hover:bg-sky-100 text-slate-900 border-sky-300 shadow-sm'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSpokPicked([])}
                    className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 cursor-pointer"
                  >
                    Ulangi
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3">
                <p className="font-extrabold text-sm text-indigo-950">
                  Pilah Kalimat: Fakta Nyata vs Opini Pribadi
                </p>
                <div className="p-3 rounded-xl bg-white border border-indigo-200 font-bold text-xs sm:text-sm text-slate-900">
                  "{currentFo.text}"
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['fakta', 'opini'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => {
                        if (choice === currentFo.kind) {
                          sound3d.playCoin();
                          onMutateBag({ kind: 'word-done' });
                          onReward(8, 40, 10, `Tepat! Kalimat tersebut termasuk ${choice.toUpperCase()}!`);
                          setLabFeedback(`Benar! Itu termasuk ${choice.toUpperCase()}. (+8 Koin)`);
                          setFoIdx((p) => p + 1);
                        } else {
                          sound3d.playAlertCue();
                          setLabFeedback('Belum tepat! Fakta bisa dibuktikan nyata, Opini adalah pendapat pribadi.');
                        }
                      }}
                      className="min-h-[44px] py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Ini {choice === 'fakta' ? 'Fakta Nyata' : 'Opini Pribadi'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. MATEMATIKA OPS & PENGUKURAN */}
          {labKind === 'g2-math-ops' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-950 font-extrabold text-sm">
                    <Calculator className="w-4 h-4" />
                    <span>Blok Nilai Tempat Puluhan & Satuan</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold">
                    Target: {targetNum}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-emerald-200 space-y-2">
                    <p className="text-xs font-extrabold text-emerald-900">Puluhan: {tensCount} ({tensCount * 10})</p>
                    <div className="flex flex-wrap gap-1 min-h-[32px]">
                      {Array.from({ length: tensCount }).map((_, idx) => (
                        <div key={idx} className="w-3 h-8 rounded bg-emerald-600" />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setTensCount((t) => Math.max(0, t - 1))}
                        className="min-h-[44px] flex-1 rounded-lg bg-slate-200 font-extrabold text-sm cursor-pointer"
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        onClick={() => setTensCount((t) => Math.min(9, t + 1))}
                        className="min-h-[44px] flex-1 rounded-lg bg-emerald-600 text-white font-extrabold text-sm cursor-pointer"
                      >
                        +10
                      </button>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-amber-200 space-y-2">
                    <p className="text-xs font-extrabold text-amber-900">Satuan: {onesCount}</p>
                    <div className="flex flex-wrap gap-1 min-h-[32px] items-end">
                      {Array.from({ length: onesCount }).map((_, idx) => (
                        <div key={idx} className="w-3 h-3 rounded bg-amber-500" />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOnesCount((o) => Math.max(0, o - 1))}
                        className="min-h-[44px] flex-1 rounded-lg bg-slate-200 font-extrabold text-sm cursor-pointer"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => setOnesCount((o) => Math.min(9, o + 1))}
                        className="min-h-[44px] flex-1 rounded-lg bg-amber-600 text-white font-extrabold text-sm cursor-pointer"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-slate-900">
                    Jumlah Blokmu: {tensCount * 10 + onesCount}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const val = tensCount * 10 + onesCount;
                      if (val === targetNum) {
                        sound3d.playMissionComplete();
                        onReward(10, 50, 15, `Benar! ${targetNum} = ${tensCount} puluhan + ${onesCount} satuan!`);
                        setLabFeedback(`Tepat! ${targetNum} = ${tensCount}P + ${onesCount}S (+10 Koin)`);
                        setTargetNum((prev) => ((prev + 23) % 85) + 12);
                      } else {
                        sound3d.playAlertCue();
                        setLabFeedback(`Nilaimu masih ${val}, ubah blok hingga menjadi ${targetNum}.`);
                      }
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Cek Jawaban
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                <p className="font-extrabold text-sm text-sky-950">
                  Konversi Pengukuran Panjang Baku (1 meter = 100 cm)
                </p>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-800">
                    Panjang Bambu Bengkel: <strong>{convMeters} m</strong> = <strong>{convMeters * 100} cm</strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConvMeters((m) => Math.max(1, m - 1))}
                      className="min-h-[44px] px-3 rounded-lg bg-white border border-sky-300 font-extrabold text-xs cursor-pointer"
                    >
                      -1 m
                    </button>
                    <button
                      type="button"
                      onClick={() => setConvMeters((m) => Math.min(9, m + 1))}
                      className="min-h-[44px] px-3 rounded-lg bg-sky-600 text-white font-extrabold text-xs cursor-pointer"
                    >
                      +1 m
                    </button>
                  </div>
                </div>
                {simState && (
                  <p className="text-[11px] text-slate-600">
                    Progres Desa Ceria: {simState.totalHarvested} panen · {simState.animalsFedCount} ternak diberi pakan · {simState.measuredItems.length}/3 alat diukur.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 3. MATEMATIKA GEOMETRI BAB 8 */}
          {labKind === 'g2-math-geometry' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'kubus', title: 'Kubus', sisi: 6, rusuk: 12, sudut: 8, desc: 'Semua 6 sisinya berbentuk persegi sama besar seperti dadu.' },
                    { id: 'balok', title: 'Balok', sisi: 6, rusuk: 12, sudut: 8, desc: 'Punya 3 pasang sisi berhadapan sama luas seperti kotak pensil.' },
                    { id: 'limas', title: 'Limas Segiempat', sisi: 5, rusuk: 8, sudut: 5, desc: 'Memiliki 1 alas segiempat dan 4 sisi tegak berbentuk segitiga.' },
                  ] as const
                ).map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => {
                      setActiveShape(sh.id);
                      sound3d.playCoin();
                      onMutateBag({ kind: 'shape-color-sorted' });
                    }}
                    className={`min-h-[44px] p-3 rounded-xl border text-left cursor-pointer ${
                      activeShape === sh.id
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-indigo-50'
                    }`}
                  >
                    <p className="font-extrabold text-xs">{sh.title}</p>
                    <p className={`text-[11px] ${activeShape === sh.id ? 'text-indigo-100' : 'text-slate-600'}`}>
                      {sh.sisi} sisi · {sh.rusuk} rusuk
                    </p>
                  </button>
                ))}
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs space-y-1.5">
                {activeShape === 'kubus' && (
                  <>
                    <p className="font-extrabold text-indigo-950 text-sm">Kubus · 6 Sisi, 12 Rusuk, 8 Titik Sudut</p>
                    <p className="text-slate-700">Seluruh permukaan kubus berbentuk bangun datar persegi yang sama persis ukurannya.</p>
                  </>
                )}
                {activeShape === 'balok' && (
                  <>
                    <p className="font-extrabold text-indigo-950 text-sm">Balok · 6 Sisi, 12 Rusuk, 8 Titik Sudut</p>
                    <p className="text-slate-700">Sisi yang berhadapan pada balok berukuran sama (atas-bawah, depan-belakang, kiri-kanan).</p>
                  </>
                )}
                {activeShape === 'limas' && (
                  <>
                    <p className="font-extrabold text-indigo-950 text-sm">Limas Segiempat · 5 Sisi, 8 Rusuk, 5 Titik Sudut</p>
                    <p className="text-slate-700">Berujung lancip di puncak seperti atap pendopo Desa Ceria, tersusun dari 1 segiempat dan 4 segitiga.</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 4. PANCASILA: HAK/KEWAJIBAN & MUSYAWARAH */}
          {labKind === 'g2-pancasila-musyawarah' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
                <div className="flex items-center gap-2 text-rose-950 font-extrabold text-sm">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Pilah Hak & Kewajiban Siswa Kelas 2</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-rose-200 text-xs sm:text-sm font-bold text-slate-900">
                  "{currentHk.text}"
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['hak', 'kewajiban'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        if (c === currentHk.kind) {
                          sound3d.playMissionComplete();
                          onMutateBag({ kind: 'shape-color-sorted' });
                          onReward(8, 40, 12, `Benar! Pernyataan ini merupakan ${c.toUpperCase()} siswa.`);
                          setLabFeedback(`Tepat! Itu termasuk ${c.toUpperCase()}. (+8 Koin)`);
                          setHkIdx((p) => p + 1);
                        } else {
                          sound3d.playAlertCue();
                          setLabFeedback('Ingat: Hak adalah yang kita terima, Kewajiban adalah tugas yang harus kita kerjakan.');
                        }
                      }}
                      className="min-h-[44px] py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      {c === 'hak' ? 'Hak Anak' : 'Kewajiban Anak'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                <p className="font-extrabold text-sm text-amber-950">
                  Simulasi Musyawarah Mufakat Desa Ceria (Sila ke-4)
                </p>
                <p className="text-xs text-slate-700">
                  Pilih kegiatan gotong royong akhir pekan yang disepakati bersama warga:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    'Membersihkan Saluran Air',
                    'Menanam Bunga Taman',
                    'Merapikan Buku Balai',
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setMusyawarahVoted(opt);
                        sound3d.playMissionComplete();
                        onReward(10, 50, 15, `Mufakat tercapai! Warga sepakat ${opt} dengan rukun!`);
                        setLabFeedback(`Suara mufakatmu tercatat: ${opt}! Semua sepakat bekerja bakti bersama.`);
                      }}
                      className={`min-h-[44px] p-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        musyawarahVoted === opt
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-slate-900 border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. PJOK: POSE + ISI PIRINGKU */}
          {labKind === 'g2-pjok-senam' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-2.5">
                <p className="font-extrabold text-sm text-orange-950">
                  Latih Gerak Tubuh 3D Langsung!
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'jump-jack', label: 'Loncat Bintang' },
                      { id: 'balance', label: 'Kapal Terbang' },
                      { id: 'stretch', label: 'Regang Non-Lokomotor' },
                      { id: 'march', label: 'Langkah Irama' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onTriggerPose(p.id);
                        onMutateBag({ kind: 'color-mixed' });
                        setLabFeedback(`Mantap! Karaktermu melakukan gerakan ${p.label} di Dunia 3D!`);
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
                <p className="font-extrabold text-sm text-emerald-950">
                  Susun Menu "Isi Piringku" Bergizi Seimbang (Pilih 4 Unsur Sehat)
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: 'Nasi Jagung', healthy: true },
                    { name: 'Ikan & Tempe', healthy: true },
                    { name: 'Sayur Bayam', healthy: true },
                    { name: 'Buah Pepaya', healthy: true },
                    { name: 'Permen Soda', healthy: false },
                  ].map((item) => {
                    const active = selectedFoods.includes(item.name);
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          if (!item.healthy) {
                            sound3d.playAlertCue();
                            setLabFeedback('Permen & soda bukan menu pokok gizi seimbang! Pilih sumber karbohidrat, protein, sayur & buah.');
                            return;
                          }
                          if (!active) {
                            const next = [...selectedFoods, item.name];
                            setSelectedFoods(next);
                            sound3d.playCoin();
                            if (next.length >= 4) {
                              onReward(12, 60, 15, 'Menu Isi Piringku Bergizi Seimbang Kelas 2 Lengkap!');
                              setLabFeedback('Sempurna! Piring makanmu sudah berisi Karbohidrat, Protein, Sayur & Buah!');
                            }
                          }
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-800 border-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 6. SENI BUDAYA: WARNA SEKUNDER + LUKIS + ANGKLUNG */}
          {labKind === 'g2-seni-kolase' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2.5">
                <div className="flex items-center gap-2 text-purple-950 font-extrabold text-sm">
                  <Palette className="w-4 h-4" />
                  <span>Laboratorium Warna Sekunder & Lukisan Sanggar</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={mixA}
                    onChange={(e) => setMixA(e.target.value as 'merah' | 'kuning' | 'biru')}
                    className="min-h-[44px] px-2.5 rounded-lg border border-purple-300 bg-white font-bold"
                  >
                    <option value="merah">Merah</option>
                    <option value="kuning">Kuning</option>
                    <option value="biru">Biru</option>
                  </select>
                  <span className="font-extrabold">+</span>
                  <select
                    value={mixB}
                    onChange={(e) => setMixB(e.target.value as 'merah' | 'kuning' | 'biru')}
                    className="min-h-[44px] px-2.5 rounded-lg border border-purple-300 bg-white font-bold"
                  >
                    <option value="merah">Merah</option>
                    <option value="kuning">Kuning</option>
                    <option value="biru">Biru</option>
                  </select>
                  <span className="font-extrabold">=</span>
                  <span
                    className="px-3 py-1.5 rounded-lg text-white font-extrabold"
                    style={{ backgroundColor: mixedRes.hex }}
                  >
                    {mixedRes.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBrushColor(mixedRes.hex);
                      onMutateBag({ kind: 'color-mixed' });
                      sound3d.playCoin();
                      setLabFeedback(`Warna ${mixedRes.name} siap dipakai untuk melukis di kanvas!`);
                    }}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    Pakai Warna Ini
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    placeholder="Judul Lukisan"
                    className="flex-1 min-h-[44px] px-3 rounded-xl border border-purple-300 bg-white text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCanvas}
                    className="min-h-[44px] px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Pajang ke 3D
                  </button>
                </div>

                <canvas
                  ref={canvasRef}
                  width={480}
                  height={220}
                  onPointerDown={(e) => {
                    drawingRef.current = true;
                    drawPoint(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (drawingRef.current) drawPoint(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    drawingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    drawingRef.current = false;
                  }}
                  className="w-full h-44 rounded-xl border-2 border-purple-300 bg-white touch-none cursor-crosshair"
                />
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                <div className="flex items-center gap-2 text-amber-950 font-extrabold text-xs">
                  <Music className="w-4 h-4" />
                  <span>Mainkan Nada Alat Musik Melodis (Do–Re–Mi–Fa–Sol–La–Si–Do)</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do+'].map((note, idx) => (
                    <button
                      key={note}
                      type="button"
                      onClick={() => sound3d.playInstrumentNote(idx, 'angklung')}
                      className="min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs cursor-pointer"
                    >
                      {note}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. ENGLISH GRADE 2 VOICE CARDS */}
          {labKind === 'g2-english-cards' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-indigo-950 font-extrabold text-sm">
                <Languages className="w-4 h-4" />
                <span>Ketuk Kartu untuk Mendengar Pengucapan English Grade 2</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {G2_ENGLISH_CARDS.map((card) => (
                  <button
                    key={card.word}
                    type="button"
                    onClick={() => {
                      sound3d.speakEnglish(card.sample);
                      onMutateBag({ kind: 'english-done' });
                      setLabFeedback(`Suara English: "${card.sample}" (${card.indo})`);
                    }}
                    className="min-h-[54px] p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div>
                      <p className="font-extrabold text-sm text-indigo-950">{card.word}</p>
                      <p className="text-xs text-slate-600">
                        {card.indo} · <span className="italic">{card.sample}</span>
                      </p>
                    </div>
                    <Volume2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 8. AGAMA KELAS 2 (TERISOLASI PENUH) */}
          {labKind === 'g2-agama-practice' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200">
                <div>
                  <p className="text-xs font-extrabold text-teal-900">Agama Terpilih (Terisolasi):</p>
                  <p className="font-bold text-slate-900">{relMeta.sanctuaryName}</p>
                </div>
                {onSelectReligion && (
                  <select
                    value={religion}
                    onChange={(e) => onSelectReligion(e.target.value as ReligionId)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg border border-teal-300 bg-white text-xs font-bold cursor-pointer"
                  >
                    {RELIGIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="space-y-2">
                {relMeta.practiceStations.map((st) => (
                  <div key={st.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-extrabold text-xs text-slate-900">{st.title}</p>
                    <p className="text-xs text-slate-700 mt-0.5">{st.lesson}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. MUATAN LOKAL KELAS 2 */}
          {labKind === 'g2-mulok-culture' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-700" />
                  <div>
                    <p className="text-xs font-extrabold text-amber-900">Daerah Budaya Aktif:</p>
                    <p className="font-bold text-slate-900">
                      {regMeta.regionName} · {regMeta.houseName}
                    </p>
                  </div>
                </div>
                {onSelectLocalRegion && (
                  <select
                    value={localRegion}
                    onChange={(e) => onSelectLocalRegion(e.target.value as LocalRegionId)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold cursor-pointer"
                  >
                    {LOCAL_REGIONS.map((lr) => (
                      <option key={lr.id} value={lr.id}>
                        {lr.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {regMeta.vocabPairs.map((vp) => (
                  <div key={vp.local} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-extrabold text-xs text-amber-900">"{vp.local}"</p>
                    <p className="text-xs font-bold text-slate-900">= {vp.indo}</p>
                    <p className="text-[11px] text-slate-600">{vp.meaning}</p>
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <p className="font-extrabold text-slate-900">Kuliner Khas: {regMeta.foodName}</p>
                <p className="text-slate-700">{regMeta.foodDesc}</p>
              </div>
            </div>
          )}

          {/* 10. COMBINED EXAM KELAS 2 */}
          {labKind === 'g2-combined-exam' && (
            <div className="p-5 rounded-2xl bg-violet-50 border border-violet-200 space-y-3 text-center">
              <Award className="w-10 h-10 text-violet-700 mx-auto" />
              <p className="font-display text-lg font-extrabold text-violet-950">
                Ujian Akhir Gabungan Kelas 2 · Desa Ceria
              </p>
              <p className="text-xs sm:text-sm text-slate-700">
                Uji seluruh penguasaanmu di Kelas 2: Bahasa Indonesia, Matematika, IPAS, Pancasila, PJOK, Seni Budaya, Agama, Bahasa Inggris, dan Muatan Lokal!
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartCombinedExam?.();
                }}
                className="min-h-[44px] px-5 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-extrabold text-sm cursor-pointer shadow"
              >
                Mulai Ujian Akhir Kelas 2 Sekarang!
              </button>
            </div>
          )}

          {/* 11. IPAS SAINS & ALAM KELAS 2 */}
          {labKind === 'g2-ipas-lab' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <p className="font-extrabold text-sm text-emerald-950">
                  Lab Sains & Alam Desa Ceria · Pengamatan Nyata Kelas 2
                </p>
                <p className="text-xs text-emerald-800">
                  Klik setiap percobaan untuk mengamati Pancaindra, Bagian Tumbuhan, Ciri Hewan, Wujud Benda & Pilah Sampah!
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'ipas-indera',
                    title: '👁️ Lima Pancaindra & Fungsi',
                    desc: 'Mata (melihat) · Telinga (mendengar) · Hidung (mencium bau) · Lidah (mengecap rasa) · Kulit (meraba).',
                    msg: 'Pengamatan Pancaindra selesai! Jaga kebersihan mata, telinga, dan cuci tangan pakai sabun.',
                  },
                  {
                    id: 'ipas-tumbuhan',
                    title: '🌱 Akar, Batang, Daun & Buah',
                    desc: 'Akar menyerap air dari tanah · Batang menyalurkan air · Daun membuat makanan dengan sinar matahari.',
                    msg: 'Pengamatan Tumbuhan selesai! Siram kebun di pagi atau sore hari agar tumbuh subur.',
                  },
                  {
                    id: 'ipas-hewan-benda',
                    title: '🐄 Hewan Desa & Wujud Benda',
                    desc: 'Ikan berenang pakai sirip, burung terbang pakai sayap. Padat tetap, cair ikut wadah, gas mengisi ruang.',
                    msg: 'Klasifikasi Hewan & Wujud Benda (Padat, Cair, Gas) berhasil diamati!',
                  },
                  {
                    id: 'ipas-sampah',
                    title: '♻️ Pilah Sampah & Cuaca',
                    desc: 'Tong Hijau Organik: daun & kulit buah (kompos). Tong Kuning Anorganik: botol plastik (daur ulang).',
                    msg: 'Aksi Pilah Sampah Organik & Anorganik berhasil! Lingkungan Desa Ceria makin asri.',
                  },
                ].map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => {
                      sound3d.playMissionComplete();
                      onMutateBag({ kind: 'shape-color-sorted' });
                      setLabFeedback(exp.msg);
                    }}
                    className="p-3.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-left space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="font-extrabold text-xs sm:text-sm text-emerald-950">{exp.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{exp.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500">
            Kelas 2 · Mapel: {subjectId.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            Kembali ke Dunia 3D
          </button>
        </div>
      </div>
    </div>
  );
};
