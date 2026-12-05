import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Crown,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { Grade5Challenge } from '../game3d/grade5World';
import { Grade6Trial } from '../game3d/grade6World';

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (seed * 7 + i * 5 + 1) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (arr.length > 1 && arr[0] === items[0]) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

interface Grade5ModalProps {
  challenge: Grade5Challenge;
  alreadySolved: boolean;
  onSolved: (bab: number) => void;
  onClose: () => void;
  onReadMateri: () => void;
}

export function Grade5LabModal({
  challenge,
  alreadySolved,
  onSolved,
  onClose,
  onReadMateri,
}: Grade5ModalProps) {
  const [pickedOrder, setPickedOrder] = useState<string[]>([]);
  const [pickedOption, setPickedOption] = useState<string>('');
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [pairMap, setPairMap] = useState<Record<string, string>>({});
  const [numericVal, setNumericVal] = useState('');
  const [switchMap, setSwitchMap] = useState<Record<string, boolean>>({});
  const [cubeSide, setCubeSide] = useState(2);
  const [showHint, setShowHint] = useState(false);
  const [solvedNow, setSolvedNow] = useState(alreadySolved);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setPickedOrder([]);
    setPickedOption('');
    setSelectedLeft(null);
    setPairMap({});
    setNumericVal('');
    setSwitchMap({});
    setCubeSide(2);
    setShowHint(false);
    setSolvedNow(alreadySolved);
    setErrorMsg(null);
  }, [challenge.bab, alreadySolved]);

  const shuffledSteps = useMemo(() => {
    if (challenge.type !== 'flow-order') return [];
    return deterministicShuffle(challenge.steps, challenge.bab);
  }, [challenge]);

  const shuffledRights = useMemo(() => {
    if (challenge.type !== 'classify-match') return [];
    return deterministicShuffle(
      challenge.pairs.map((p) => p.right),
      challenge.bab + 3
    );
  }, [challenge]);

  const handleVerify = () => {
    setErrorMsg(null);
    if (challenge.type === 'flow-order') {
      if (pickedOrder.length < challenge.steps.length) {
        setErrorMsg('Pilih seluruh urutan langkah hingga lengkap terlebih dahulu.');
        return;
      }
      if (challenge.steps.every((s, idx) => pickedOrder[idx] === s)) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg('Urutan belum tepat! Klik Ulang Urutan lalu susun kembali.');
      }
      return;
    }

    if (challenge.type === 'fraction-mix') {
      if (!pickedOption) {
        setErrorMsg('Pilih hasil campuran gelas takar terlebih dahulu.');
        return;
      }
      if (pickedOption === challenge.targetFraction) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg('Takaran belum pas! Coba samakan penyebut pecahan terlebih dahulu.');
      }
      return;
    }

    if (challenge.type === 'scale-calc') {
      const parsed = Number(numericVal.replace(/[^0-9.-]/g, ''));
      if (!Number.isNaN(parsed) && parsed === challenge.expectedValue) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg('Hasil perhitungan belum tepat. Ingat 1 km = 100.000 cm.');
      }
      return;
    }

    if (challenge.type === 'circuit-switch') {
      const ok = challenge.switches.every((sw) => Boolean(switchMap[sw.id]) === sw.mustBeOn);
      if (ok) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg('Rangkaian listrik belum aman atau belum tertutup! Periksa semua sakelar.');
      }
      return;
    }

    if (challenge.type === 'cube-volume') {
      if (cubeSide === challenge.targetSide) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg(`Volume saat ini ${cubeSide * cubeSide * cubeSide} dm³. Targetnya adalah ${challenge.targetSide ** 3} dm³.`);
      }
      return;
    }

    if (challenge.type === 'classify-match') {
      if (Object.keys(pairMap).length < challenge.pairs.length) {
        setErrorMsg('Pasangkan semua kartu kiri dan kanan terlebih dahulu.');
        return;
      }
      if (challenge.pairs.every((p) => pairMap[p.left] === p.right)) {
        setSolvedNow(true);
        onSolved(challenge.bab);
      } else {
        setErrorMsg('Ada pasangan yang belum sesuai. Periksa lagi ya!');
      }
    }
  };

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl border-2 border-sky-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FlaskConical className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-sky-300 truncate">
                Laboratorium Ilmuwan Muda · {challenge.locationName} (Bab {challenge.bab})
              </p>
              <h2 className="font-display text-base sm:text-lg font-extrabold truncate">
                {challenge.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup laboratorium"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-slate-900 text-xs sm:text-sm leading-relaxed">
            <strong>Misi Riset:</strong> {challenge.story}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-900 text-sm sm:text-base">{challenge.prompt}</p>
            <button
              type="button"
              onClick={onReadMateri}
              className="text-xs font-bold text-sky-700 hover:underline shrink-0 cursor-pointer"
            >
              Baca Materi
            </button>
          </div>

          {challenge.type === 'flow-order' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    Urutan Pilihanmu ({pickedOrder.length}/{challenge.steps.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setPickedOrder([])}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ulang Urutan</span>
                  </button>
                </div>
                {pickedOrder.length === 0 ? (
                  <p className="text-xs text-slate-400">Ketuk kartu tahap di bawah secara berurutan.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {pickedOrder.map((st, idx) => (
                      <span
                        key={st}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold"
                      >
                        {idx + 1}. {st}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {shuffledSteps.map((st) => {
                  const used = pickedOrder.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      disabled={used}
                      onClick={() => setPickedOrder((prev) => [...prev, st])}
                      className={`p-2.5 rounded-xl border text-left font-semibold text-xs sm:text-sm ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-800 cursor-pointer'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {challenge.type === 'fraction-mix' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-around">
                <div className="text-center">
                  <div className="w-16 h-24 mx-auto rounded-b-xl border-2 border-slate-700 bg-white flex flex-col justify-end overflow-hidden">
                    <div
                      className="bg-sky-500 w-full"
                      style={{ height: `${(challenge.numeratorA / challenge.denominatorA) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 font-extrabold text-slate-900">
                    {challenge.numeratorA}/{challenge.denominatorA} L
                  </p>
                </div>
                <span className="text-2xl font-black text-orange-500">+</span>
                <div className="text-center">
                  <div className="w-16 h-24 mx-auto rounded-b-xl border-2 border-slate-700 bg-white flex flex-col justify-end overflow-hidden">
                    <div
                      className="bg-amber-400 w-full"
                      style={{ height: `${(challenge.numeratorB / challenge.denominatorB) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 font-extrabold text-slate-900">
                    {challenge.numeratorB}/{challenge.denominatorB} L
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {challenge.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPickedOption(opt)}
                    className={`min-h-[44px] p-2.5 rounded-xl border font-extrabold text-sm cursor-pointer ${
                      pickedOption === opt
                        ? 'bg-orange-500 text-white border-orange-600'
                        : 'bg-white hover:bg-sky-50 text-slate-800 border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {challenge.type === 'scale-calc' && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={numericVal}
                onChange={(e) => setNumericVal(e.target.value)}
                placeholder="Masukkan angka jawaban..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 focus:border-sky-600 focus:outline-none font-bold text-slate-900"
              />
              <span className="px-3 py-2.5 rounded-xl bg-slate-100 font-extrabold text-slate-700">
                {challenge.unitLabel}
              </span>
            </div>
          )}

          {challenge.type === 'circuit-switch' && (
            <div className="space-y-2">
              {challenge.switches.map((sw) => {
                const on = Boolean(switchMap[sw.id]);
                return (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() =>
                      setSwitchMap((prev) => ({ ...prev, [sw.id]: !prev[sw.id] }))
                    }
                    className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 flex items-center justify-between font-bold cursor-pointer ${
                      on
                        ? 'bg-amber-50 border-amber-400 text-slate-950'
                        : 'bg-slate-50 border-slate-300 text-slate-700'
                    }`}
                  >
                    <span>{sw.label}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                        on ? 'bg-orange-500 text-white' : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      {on ? 'NYALA (ON)' : 'MATI (OFF)'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {challenge.type === 'cube-volume' && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>Panjang Rusuk (s): {cubeSide} dm</span>
                <span className="text-orange-600 font-extrabold">
                  Volume: {cubeSide * cubeSide * cubeSide} dm³
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={cubeSide}
                onChange={(e) => setCubeSide(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <div className="grid grid-cols-6 gap-1 pt-1">
                {[1, 2, 3, 4, 5, 6].map((val) => (
                  <span
                    key={val}
                    className={`text-center text-xs font-bold py-1 rounded ${
                      cubeSide === val ? 'bg-sky-700 text-white' : 'text-slate-500'
                    }`}
                  >
                    {val}³ = {val ** 3}
                  </span>
                ))}
              </div>
            </div>
          )}

          {challenge.type === 'classify-match' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                {challenge.pairs.map((p) => {
                  const active = selectedLeft === p.left;
                  const paired = pairMap[p.left];
                  return (
                    <button
                      key={p.left}
                      type="button"
                      onClick={() => setSelectedLeft(p.left)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-sky-700 text-white border-sky-800'
                          : paired
                          ? 'bg-amber-50 border-amber-300 text-slate-900'
                          : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      <p>{p.left}</p>
                      {paired && <p className="text-[10px] text-orange-700 mt-0.5">→ {paired}</p>}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                {shuffledRights.map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={!selectedLeft}
                    onClick={() => {
                      if (!selectedLeft) return;
                      setPairMap((prev) => ({ ...prev, [selectedLeft]: r }));
                      setSelectedLeft(null);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold ${
                      selectedLeft
                        ? 'bg-white hover:bg-sky-50 border-sky-400 text-slate-900 cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {errorMsg}
            </p>
          )}

          {showHint && (
            <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-medium">
              <strong>Petunjuk:</strong> {challenge.hint}
            </p>
          )}

          {solvedNow && (
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-900 text-xs space-y-1">
              <p className="font-extrabold flex items-center gap-1.5 text-sky-900">
                <CheckCircle2 className="w-4 h-4 text-orange-500" />
                <span>Eksperimen Bab {challenge.bab} Berhasil! (+20 Koin · +30 XP)</span>
              </p>
              <p>{challenge.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Petunjuk</span>
            </button>
            <div className="flex items-center gap-2">
              {!solvedNow ? (
                <button
                  type="button"
                  onClick={handleVerify}
                  className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Uji Eksperimen</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  Lanjut Eksplorasi
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface Grade6ModalProps {
  trial: Grade6Trial;
  alreadySolved: boolean;
  onSolved: (bab: number) => void;
  onClose: () => void;
  onReadMateri: () => void;
}

export function Grade6TrialModal({
  trial,
  alreadySolved,
  onSolved,
  onClose,
  onReadMateri,
}: Grade6ModalProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [pairMap, setPairMap] = useState<Record<string, string>>({});
  const [factMap, setFactMap] = useState<Record<number, 'fakta' | 'opini'>>({});
  const [priceAns, setPriceAns] = useState('');
  const [radiusVal, setRadiusVal] = useState(7);
  const [planetOrder, setPlanetOrder] = useState<string[]>([]);
  const [coordPicked, setCoordPicked] = useState<{ x: number; y: number } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedNow, setSolvedNow] = useState(alreadySolved);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLeft(null);
    setPairMap({});
    setFactMap({});
    setPriceAns('');
    setRadiusVal(5);
    setPlanetOrder([]);
    setCoordPicked(null);
    setShowHint(false);
    setSolvedNow(alreadySolved);
    setErrorMsg(null);
  }, [trial.bab, alreadySolved]);

  const shuffledRights = useMemo(() => {
    if (trial.type !== 'series-parallel') return [];
    return deterministicShuffle(
      trial.pairs.map((p) => p.right),
      trial.bab + 4
    );
  }, [trial]);

  const shuffledPlanets = useMemo(() => {
    if (trial.type !== 'solar-order') return [];
    return deterministicShuffle(trial.planets, trial.bab + 7);
  }, [trial]);

  const handleVerify = () => {
    setErrorMsg(null);

    if (trial.type === 'series-parallel') {
      if (Object.keys(pairMap).length < trial.pairs.length) {
        setErrorMsg('Pasangkan semua kartu kiri dan kanan terlebih dahulu.');
        return;
      }
      if (trial.pairs.every((p) => pairMap[p.left] === p.right)) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Ada pasangan yang kurang tepat. Coba periksa kembali!');
      }
      return;
    }

    if (trial.type === 'fact-vs-opinion') {
      if (Object.keys(factMap).length < trial.statements.length) {
        setErrorMsg('Pilih label Fakta atau Opini untuk semua pernyataan.');
        return;
      }
      if (trial.statements.every((st, idx) => factMap[idx] === st.kind)) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Masih ada klasifikasi Fakta/Opini yang tertukar!');
      }
      return;
    }

    if (trial.type === 'percent-discount') {
      const parsed = Number(priceAns.replace(/[^0-9.-]/g, ''));
      if (!Number.isNaN(parsed) && parsed === trial.expectedFinal) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Harga akhir diskon belum tepat. Hitung potongan 25% lalu kurangi dari 200.');
      }
      return;
    }

    if (trial.type === 'circle-radius') {
      if (radiusVal === trial.targetRadius) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Luas taman bundar belum tepat 154 m². Atur ulang jari-jari (r)!');
      }
      return;
    }

    if (trial.type === 'solar-order') {
      if (planetOrder.length < trial.planets.length) {
        setErrorMsg('Pilih ke-8 planet berurutan dari Merkurius sampai Neptunus.');
        return;
      }
      if (trial.planets.every((pl, idx) => planetOrder[idx] === pl)) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Urutan orbit planet belum sesuai. Klik Ulang Urutan lalu susun ulang!');
      }
      return;
    }

    if (trial.type === 'coord-point') {
      if (coordPicked && coordPicked.x === trial.targetX && coordPicked.y === trial.targetY) {
        setSolvedNow(true);
        onSolved(trial.bab);
      } else {
        setErrorMsg('Titik koordinat belum tepat. Ingat: sumbu mendatar X lalu sumbu tegak Y!');
      }
    }
  };

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl border-2 border-amber-300 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 bg-indigo-950 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Crown className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-amber-300 truncate">
                Kerajaan Penjaga Ilmu · {trial.locationName} (Bab {trial.bab})
              </p>
              <h2 className="font-display text-base sm:text-lg font-extrabold truncate">
                {trial.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ujian kerajaan"
            className="w-9 h-9 rounded-lg bg-indigo-900 hover:bg-indigo-800 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-sm">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-xs sm:text-sm leading-relaxed">
            <strong>Ujian Cendekia:</strong> {trial.story}
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-900 text-sm sm:text-base">{trial.prompt}</p>
            <button
              type="button"
              onClick={onReadMateri}
              className="text-xs font-bold text-indigo-700 hover:underline shrink-0 cursor-pointer"
            >
              Baca Materi
            </button>
          </div>

          {trial.type === 'series-parallel' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                {trial.pairs.map((p) => {
                  const active = selectedLeft === p.left;
                  const paired = pairMap[p.left];
                  return (
                    <button
                      key={p.left}
                      type="button"
                      onClick={() => setSelectedLeft(p.left)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-indigo-900 text-white border-indigo-950'
                          : paired
                          ? 'bg-amber-50 border-amber-300 text-slate-900'
                          : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      <p>{p.left}</p>
                      {paired && <p className="text-[10px] text-orange-700 mt-0.5">→ {paired}</p>}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                {shuffledRights.map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={!selectedLeft}
                    onClick={() => {
                      if (!selectedLeft) return;
                      setPairMap((prev) => ({ ...prev, [selectedLeft]: r }));
                      setSelectedLeft(null);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold ${
                      selectedLeft
                        ? 'bg-white hover:bg-indigo-50 border-indigo-300 text-slate-900 cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trial.type === 'fact-vs-opinion' && (
            <div className="space-y-2">
              {trial.statements.map((st, idx) => (
                <div
                  key={st.text}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">{st.text}</p>
                  <div className="flex gap-2">
                    {(['fakta', 'opini'] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setFactMap((prev) => ({ ...prev, [idx]: kind }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase cursor-pointer ${
                          factMap[idx] === kind
                            ? kind === 'fakta'
                              ? 'bg-sky-700 text-white'
                              : 'bg-purple-700 text-white'
                            : 'bg-white border border-slate-300 text-slate-700'
                        }`}
                      >
                        {kind}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {trial.type === 'percent-discount' && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={priceAns}
                onChange={(e) => setPriceAns(e.target.value)}
                placeholder="Masukkan harga koin..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 focus:border-indigo-700 focus:outline-none font-bold text-slate-900"
              />
              <span className="px-3 py-2.5 rounded-xl bg-amber-100 font-extrabold text-amber-900">
                Koin
              </span>
            </div>
          )}

          {trial.type === 'circle-radius' && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>Jari-jari (r): {radiusVal} m</span>
                <span className="text-indigo-800 font-extrabold">
                  Luas ≈ {Math.round((22 / 7) * radiusVal * radiusVal)} m²
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[3, 7, 10, 14].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadiusVal(r)}
                    className={`min-h-[44px] rounded-xl font-extrabold text-xs cursor-pointer border ${
                      radiusVal === r
                        ? 'bg-orange-500 text-white border-orange-600'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    r = {r} m
                  </button>
                ))}
              </div>
            </div>
          )}

          {trial.type === 'solar-order' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Orbit Planet ({planetOrder.length}/8)
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlanetOrder([])}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ulang Urutan</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {planetOrder.map((pl, idx) => (
                    <span
                      key={pl}
                      className="px-2.5 py-1 rounded-lg bg-indigo-800 text-white text-xs font-bold"
                    >
                      {idx + 1}. {pl}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {shuffledPlanets.map((pl) => {
                  const used = planetOrder.includes(pl);
                  return (
                    <button
                      key={pl}
                      type="button"
                      disabled={used}
                      onClick={() => setPlanetOrder((prev) => [...prev, pl])}
                      className={`p-2 rounded-xl border text-xs font-bold ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white hover:bg-indigo-50 border-slate-300 text-slate-900 cursor-pointer'
                      }`}
                    >
                      {pl}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {trial.type === 'coord-point' && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Sumbu Mendatar (X: 1–5) · Sumbu Tegak (Y: 1–5)</span>
                <span className="text-orange-600">
                  {coordPicked ? `Dipilih: (${coordPicked.x}, ${coordPicked.y})` : 'Belum dipilih'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-w-xs mx-auto">
                {[5, 4, 3, 2, 1].map((y) =>
                  [1, 2, 3, 4, 5].map((x) => {
                    const selected = coordPicked?.x === x && coordPicked?.y === y;
                    return (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        onClick={() => setCoordPicked({ x, y })}
                        className={`h-10 rounded-lg border text-[11px] font-mono font-bold cursor-pointer ${
                          selected
                            ? 'bg-orange-500 text-white border-orange-600'
                            : 'bg-white hover:bg-sky-100 border-slate-300 text-slate-700'
                        }`}
                      >
                        ({x},{y})
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {errorMsg}
            </p>
          )}

          {showHint && (
            <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-medium">
              <strong>Petunjuk:</strong> {trial.hint}
            </p>
          )}

          {solvedNow && (
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-300 text-slate-900 text-xs space-y-1">
              <p className="font-extrabold flex items-center gap-1.5 text-indigo-900">
                <CheckCircle2 className="w-4 h-4 text-orange-500" />
                <span>Ujian Cendekia Bab {trial.bab} Lulus! (+25 Koin · +35 XP)</span>
              </p>
              <p>{trial.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Petunjuk</span>
            </button>
            <div className="flex items-center gap-2">
              {!solvedNow ? (
                <button
                  type="button"
                  onClick={handleVerify}
                  className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Verifikasi Jawaban</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  Lanjut Petualangan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
