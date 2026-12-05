import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { getQuestionHints, SubjectChapter } from '../game3d/curriculum';
import { SUBJECTS } from '../game3d/inventoryData';
import { ChapterVisualIllustration } from './ChapterVisualIllustration';
import { AdaptiveQuizResult } from './AdaptiveQuizRunner';
import { sound3d } from '../game3d/sound3d';

type ClassroomStage = 'materi' | 'contoh' | 'latihan' | 'selesai';

interface Grade1ClassroomLessonModalProps {
  chapter: SubjectChapter;
  teacherName?: string;
  initialStage?: 'materi' | 'contoh' | 'latihan';
  onMarkStudied: (chapterId: string) => void;
  onCompleteLesson: (res: AdaptiveQuizResult) => void;
  onChangeChapter: () => void;
  onClose: (goOutsideReady?: boolean) => void;
}

interface VisualExampleDemo {
  title: string;
  leftLabel: string;
  leftEmojis: string[];
  operator: string;
  rightLabel: string;
  rightEmojis: string[];
  resultLabel: string;
  resultEmojis: string[];
  tip: string;
}

function buildConcreteVisualDemo(chapter: SubjectChapter): VisualExampleDemo {
  const s = chapter.subjectId;
  const v = chapter.visualType;
  if (v === 'addition' || (s === 'matematika' && chapter.chapterNumber <= 4)) {
    return {
      title: 'Contoh Nyata: Menggabungkan Buah Apel',
      leftLabel: '2 Apel Merah',
      leftEmojis: ['🍎', '🍎'],
      operator: '+',
      rightLabel: '1 Apel Lagi',
      rightEmojis: ['🍎'],
      resultLabel: 'Jadi 3 Apel!',
      resultEmojis: ['🍎', '🍎', '🍎'],
      tip: 'Hitung semua apel yang digabungkan satu per satu: 1, 2, lalu 3!',
    };
  }
  if (v === 'geometry' || (s === 'matematika' && chapter.chapterNumber >= 5)) {
    return {
      title: 'Contoh Nyata: Bentuk Benda di Sekitar Kita',
      leftLabel: 'Kotak Kado (Kubus)',
      leftEmojis: ['📦'],
      operator: '&',
      rightLabel: 'Bola Taman (Bola)',
      rightEmojis: ['⚽'],
      resultLabel: 'Berbeda Bentuk!',
      resultEmojis: ['📦', '⚽', '🔺'],
      tip: 'Kubus bersisi kotak rata, sedangkan bola permukaannya bulat melengkung!',
    };
  }
  if (v === 'clock-money') {
    return {
      title: 'Contoh Nyata: Mengenal Koin Rupiah',
      leftLabel: 'Rp500',
      leftEmojis: ['🪙'],
      operator: '+',
      rightLabel: 'Rp500',
      rightEmojis: ['🪙'],
      resultLabel: 'Total Rp1.000',
      resultEmojis: ['💵'],
      tip: 'Dua koin Rp500 jika digabung nilainya sama dengan Rp1.000!',
    };
  }
  if (v === 'syllables' || v === 'alphabet' || s === 'bahasa-indonesia') {
    return {
      title: 'Contoh Nyata: Menyambung Suku Kata',
      leftLabel: 'Suku kata "bu"',
      leftEmojis: ['🅱️', '🇺'],
      operator: '+',
      rightLabel: 'Suku kata "ku"',
      rightEmojis: ['🇰', '🇺'],
      resultLabel: 'Dibaca: "bu-ku"',
      resultEmojis: ['📘'],
      tip: 'Gabungkan bunyi "bu" dan "ku" berurutan hingga membentuk kata bermakna!',
    };
  }
  if (s === 'pancasila' || s === 'agama') {
    return {
      title: 'Contoh Nyata: Sikap Baik di Sekolah',
      leftLabel: 'Teman Terjatuh',
      leftEmojis: ['🧒'],
      operator: '+',
      rightLabel: 'Menolong Sopan',
      rightEmojis: ['🤝'],
      resultLabel: 'Semua Rukun & Senang!',
      resultEmojis: ['😊', '💛'],
      tip: 'Menolong teman dan berbicara sopan sesuai nilai Pancasila dan budi pekerti.',
    };
  }
  if (s === 'ipas') {
    return {
      title: 'Contoh Nyata: Merawat Tanaman Agar Tumbuh',
      leftLabel: 'Bibit Muda',
      leftEmojis: ['🌱'],
      operator: '+',
      rightLabel: 'Air & Matahari',
      rightEmojis: ['💧', '☀️'],
      resultLabel: 'Tumbuh Subur & Berbunga!',
      resultEmojis: ['🌻'],
      tip: 'Makhluk hidup seperti tanaman membutuhkan air dan cahaya matahari untuk tumbuh.',
    };
  }
  if (s === 'pjok') {
    return {
      title: 'Contoh Nyata: Gerak Sehat Sebelum Bermain',
      leftLabel: 'Pemanasan',
      leftEmojis: ['🙆'],
      operator: '+',
      rightLabel: 'Lompat Seimbang',
      rightEmojis: ['🏃'],
      resultLabel: 'Badan Kuat & Aman!',
      resultEmojis: ['💪', '⭐'],
      tip: 'Pemanasan ringan menjaga otot lentur supaya tidak cedera saat berolahraga.',
    };
  }
  if (s === 'bahasa-inggris') {
    return {
      title: 'Contoh Nyata: Kosakata Benda Sekolah',
      leftLabel: 'Book (Buku)',
      leftEmojis: ['📘'],
      operator: '+',
      rightLabel: 'Apple (Apel)',
      rightEmojis: ['🍎'],
      resultLabel: 'I have a book & apple!',
      resultEmojis: ['📘', '🍎'],
      tip: 'Ucapkan perlahan kata "Book" (buk) dan "Apple" (e-pel) setiap hari!',
    };
  }
  return {
    title: 'Contoh Nyata: Berkarya & Mengenal Budaya',
    leftLabel: 'Warna Dasar',
    leftEmojis: ['🔴', '🔵'],
    operator: '+',
    rightLabel: 'Kreativitas',
    rightEmojis: ['🖌️'],
    resultLabel: 'Karya Indah Nusantara!',
    resultEmojis: ['🎨', '✨'],
    tip: 'Berani mencoba warna dan nada membuat karya kita makin indah dan rapi!',
  };
}

export function Grade1ClassroomLessonModal({
  chapter,
  teacherName = 'Ibu Dewi',
  initialStage = 'materi',
  onMarkStudied,
  onCompleteLesson,
  onChangeChapter,
  onClose,
}: Grade1ClassroomLessonModalProps) {
  const [stage, setStage] = useState<ClassroomStage>(initialStage);
  const [materiStep, setMateriStep] = useState<number>(0);
  const [contohStep, setContohStep] = useState<number>(0);

  // Stage 3 quiz state (strictly separated from Stage 1 & 2)
  const questions = chapter.questions;
  const [qIndex, setQIndex] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState<number[]>([]);
  const [hasFailedCurrent, setHasFailedCurrent] = useState<boolean>(false);
  const [solvedCurrent, setSolvedCurrent] = useState<boolean>(false);
  const [firstTryCount, setFirstTryCount] = useState<number>(0);
  const [totalWrongCount, setTotalWrongCount] = useState<number>(0);
  const [finalScorePct, setFinalScorePct] = useState<number>(0);

  const subjectMeta = useMemo(
    () => SUBJECTS.find((s) => s.id === chapter.subjectId) ?? SUBJECTS[0],
    [chapter.subjectId]
  );

  // Build bite-sized step cards for Stage 1 (no wall of text)
  const materiCards = useMemo(() => {
    const tujuanLine = chapter.tujuanPembelajaran[0] ?? 'Mengenal konsep dasar pelajaran hari ini.';
    const cards: Array<{ heading: string; body: string }> = [
      {
        heading: 'Apa yang Akan Kita Pelajari?',
        body: tujuanLine,
      },
      ...chapter.materiLengkap.map((text, idx) => ({
        heading: `Penjelasan ${idx + 1}`,
        body: text,
      })),
    ];
    return cards;
  }, [chapter]);

  const visualDemo = useMemo(() => buildConcreteVisualDemo(chapter), [chapter]);
  const currentQ = questions[qIndex];
  const hints = currentQ ? getQuestionHints(currentQ, chapter.subjectId) : ['', ''];

  const handleNextMateri = () => {
    sound3d.playScroll();
    if (materiStep < materiCards.length - 1) {
      setMateriStep((s) => s + 1);
    } else {
      onMarkStudied(chapter.id);
      setContohStep(0);
      setStage('contoh');
    }
  };

  const handlePrevMateri = () => {
    if (materiStep > 0) {
      setMateriStep((s) => s - 1);
    } else {
      onClose(false);
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ || solvedCurrent || wrongAttemptsOnCurrent.includes(optIdx)) return;
    setSelectedOpt(optIdx);

    if (optIdx === currentQ.correctIndex) {
      sound3d.playMissionComplete();
      if (!hasFailedCurrent) {
        setFirstTryCount((c) => c + 1);
      }
      setSolvedCurrent(true);
    } else {
      sound3d.playAlertCue();
      setHasFailedCurrent(true);
      setTotalWrongCount((c) => c + 1);
      setWrongAttemptsOnCurrent((prev) => [...prev, optIdx]);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
      setWrongAttemptsOnCurrent([]);
      setHasFailedCurrent(false);
      setSolvedCurrent(false);
    } else {
      const total = Math.max(1, questions.length);
      const pct = Math.round((firstTryCount / total) * 100);
      const stars = pct >= 85 ? 3 : pct >= 60 ? 2 : 1;
      setFinalScorePct(pct);
      onMarkStudied(chapter.id);
      onCompleteLesson({
        scorePct: pct,
        correctCount: total,
        totalQuestions: total,
        firstTryCorrect: firstTryCount,
        wrongAttempts: totalWrongCount,
        starsEarned: stars,
        masteredSkills: pct >= 60 ? [chapter.title] : [],
        needsPracticeSkills: pct < 60 ? [chapter.title] : [],
        usedVariation: false,
      });
      sound3d.playPoseSuccess();
      setStage('selesai');
    }
  };

  const handleRestartPractice = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setWrongAttemptsOnCurrent([]);
    setHasFailedCurrent(false);
    setSolvedCurrent(false);
    setFirstTryCount(0);
    setTotalWrongCount(0);
    setStage('latihan');
  };

  const earnedStars = finalScorePct >= 85 ? 3 : finalScorePct >= 60 ? 2 : 1;

  const stageLabel: Record<ClassroomStage, string> = {
    materi: 'Tahap 1 dari 4 · Penjelasan Materi',
    contoh: 'Tahap 2 dari 4 · Contoh Penerapan',
    latihan: 'Tahap 3 dari 4 · Latihan Soal',
    selesai: 'Tahap 4 dari 4 · Pelajaran Selesai',
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="g1-classroom-lesson-title"
    >
      <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-sky-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header with Teacher Badge & Stage Pill (simple, clear, spacious) */}
        <div className="px-5 py-4 bg-gradient-to-r from-sky-700 to-blue-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold text-white"
                style={{ backgroundColor: subjectMeta.accentHex }}
              >
                {subjectMeta.shortName} · Kelas 1
              </span>
              <span className="text-[11px] font-bold text-amber-300">
                {stageLabel[stage]}
              </span>
            </div>
            <h2
              id="g1-classroom-lesson-title"
              className="font-display text-lg sm:text-xl font-extrabold truncate"
            >
              {chapter.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onClose(false)}
            aria-label="Tutup pelajaran kelas"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Stage Visual Progress Bar */}
        <div className="px-5 pt-3 pb-2 bg-sky-50 border-b border-sky-100 grid grid-cols-4 gap-2 shrink-0">
          {(
            [
              { id: 'materi', label: '1. Materi' },
              { id: 'contoh', label: '2. Contoh' },
              { id: 'latihan', label: '3. Latihan' },
              { id: 'selesai', label: '4. Bintang' },
            ] as const
          ).map((st, idx) => {
            const orderMap: Record<ClassroomStage, number> = {
              materi: 0,
              contoh: 1,
              latihan: 2,
              selesai: 3,
            };
            const active = stage === st.id;
            const passed = orderMap[stage] > idx;
            return (
              <div
                key={st.id}
                className={`rounded-xl py-1.5 px-2 text-center text-[11px] font-extrabold border ${
                  active
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                    : passed
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {st.label}
              </div>
            );
          })}
        </div>

        {/* STAGE BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* STAGE 1: PENJELASAN MATERI (NO QUIZ QUESTIONS HERE) */}
          {stage === 'materi' && (
            <>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-sky-900">
                    {teacherName} menjelaskan ({materiStep + 1}/{materiCards.length}):
                  </p>
                  <p className="text-xs text-slate-600">
                    Simak pelan-pelan ya, setelah ini kita lihat contoh nyatanya!
                  </p>
                </div>
              </div>

              <ChapterVisualIllustration
                visualType={chapter.visualType}
                caption={chapter.visualCaption}
                accentHex={subjectMeta.accentHex}
              />

              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-amber-900 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-amber-700" />
                    <span>{materiCards[materiStep]?.heading}</span>
                  </span>
                  <span className="text-[11px] font-bold text-amber-800">
                    Kartu {materiStep + 1}/{materiCards.length}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                  {materiCards[materiStep]?.body}
                </p>
              </div>
            </>
          )}

          {/* STAGE 2: CONTOH PENERAPAN (VISUAL STEP-BY-STEP, NO QUIZ QUESTIONS HERE) */}
          {stage === 'contoh' && (
            <>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-emerald-900">
                    {teacherName} memberi contoh nyata:
                  </p>
                  <p className="text-xs text-slate-700">{visualDemo.title}</p>
                </div>
              </div>

              {/* Concrete Animated Process & Result Demo */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-sky-200 space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-white border-2 border-sky-300 text-center min-w-[96px]">
                    <div className="text-2xl sm:text-3xl leading-none mb-1">
                      {visualDemo.leftEmojis.join(' ')}
                    </div>
                    <p className="text-[11px] font-extrabold text-slate-800">
                      {visualDemo.leftLabel}
                    </p>
                  </div>

                  <span className="text-xl sm:text-2xl font-black text-sky-700">
                    {visualDemo.operator}
                  </span>

                  <div
                    className={`px-3.5 py-2.5 rounded-2xl bg-white border-2 text-center min-w-[96px] transition-all ${
                      contohStep >= 1
                        ? 'border-amber-400 scale-105 shadow-md'
                        : 'border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl leading-none mb-1">
                      {visualDemo.rightEmojis.join(' ')}
                    </div>
                    <p className="text-[11px] font-extrabold text-slate-800">
                      {visualDemo.rightLabel}
                    </p>
                  </div>

                  <span className="text-xl sm:text-2xl font-black text-emerald-700">=</span>

                  <div
                    className={`px-4 py-2.5 rounded-2xl border-2 text-center min-w-[110px] transition-all ${
                      contohStep >= 1
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-lg scale-105'
                        : 'bg-slate-100 text-slate-400 border-dashed border-slate-300'
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl leading-none mb-1">
                      {contohStep >= 1 ? visualDemo.resultEmojis.join(' ') : '❓'}
                    </div>
                    <p className="text-[11px] font-extrabold">
                      {contohStep >= 1 ? visualDemo.resultLabel : 'Klik Lihat Hasil'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      sound3d.playCoin();
                      setContohStep((s) => (s === 0 ? 1 : 0));
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer shadow-sm"
                  >
                    {contohStep === 0 ? 'Gabungkan & Lihat Hasilnya!' : 'Ulangi Proses Contoh'}
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-center font-semibold text-slate-700">
                  {visualDemo.tip}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-amber-900">
                  Contoh di Kehidupan Sehari-hari:
                </p>
                {chapter.contohSehariHari.slice(0, 2).map((c, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-slate-800">
                    • {c}
                  </p>
                ))}
              </div>
            </>
          )}

          {/* STAGE 3: LATIHAN SOAL TERPISAH (1 SOAL PER LAYAR + FEEDBACK PENJELASAN) */}
          {stage === 'latihan' && currentQ && (
            <>
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-slate-700">
                <span className="px-3 py-1 rounded-xl bg-sky-100 text-sky-900">
                  Soal {qIndex + 1} dari {questions.length}
                </span>
                <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900">
                  Benar Langsung: {firstTryCount}/{questions.length}
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-3">
                <p className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                  {currentQ.prompt}
                </p>

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {currentQ.options.map((opt, idx) => {
                    const isRight = idx === currentQ.correctIndex;
                    const isWrongTried = wrongAttemptsOnCurrent.includes(idx);
                    const isChosenCorrect = solvedCurrent && isRight;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={solvedCurrent || isWrongTried}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3 rounded-2xl border-2 text-sm sm:text-base font-bold transition-all min-h-[52px] flex items-center justify-between gap-2 ${
                          isChosenCorrect
                            ? 'bg-emerald-600 border-emerald-700 text-white shadow-md cursor-default'
                            : isWrongTried
                            ? 'bg-amber-50 border-amber-300 text-amber-800/70 line-through cursor-not-allowed'
                            : 'bg-white border-sky-200 hover:border-sky-500 hover:bg-sky-50 text-slate-900 cursor-pointer'
                        }`}
                      >
                        <span>
                          {String.fromCharCode(65 + idx)}. {opt}
                        </span>
                        {isChosenCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Constructive explanation feedback on wrong OR right answer (NEVER just "Salah") */}
                {!solvedCurrent && wrongAttemptsOnCurrent.length > 0 && selectedOpt !== null && (
                  <div className="p-3.5 rounded-2xl bg-amber-100 border border-amber-300 text-xs sm:text-sm text-amber-950 space-y-1">
                    <p className="font-extrabold flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Belum tepat — yuk kita periksa bersama!</span>
                    </p>
                    <p>
                      {wrongAttemptsOnCurrent.length >= 2 ? hints[1] : hints[0]}
                    </p>
                  </div>
                )}

                {solvedCurrent && (
                  <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-xs sm:text-sm text-emerald-950 space-y-1">
                    <p className="font-extrabold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>Hebat! Jawabanmu Benar!</span>
                    </p>
                    <p>{currentQ.penjelasan}</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* STAGE 4: PENYELESAIAN & BINTANG */}
          {stage === 'selesai' && (
            <div className="text-center space-y-4 py-2">
              <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-amber-100 border border-amber-300">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-8 h-8 sm:w-10 sm:h-10 ${
                      n <= earnedStars
                        ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                  {earnedStars === 3
                    ? 'Luar Biasa! Nilai Sempurna!'
                    : earnedStars === 2
                    ? 'Bagus Sekali, Anak Hebat!'
                    : 'Semangat Terus Belajarnya!'}
                </h3>
                <p className="text-sm text-slate-700 max-w-md mx-auto">
                  {teacherName}: &ldquo;Kamu sudah memahami{' '}
                  <strong>{chapter.title}</strong>! Sekarang kamu siap keluar kelas untuk
                  menjalankan tantangan seru di Pulau Petualangan!&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200">
                  <p className="text-[11px] font-bold text-sky-700">Skor Akhir</p>
                  <p className="text-lg font-black text-sky-950">{finalScorePct}%</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-[11px] font-bold text-amber-700">Koin Ilmu</p>
                  <p className="text-lg font-black text-amber-950">+{chapter.rewardCoins}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[11px] font-bold text-emerald-700">Lencana</p>
                  <p className="text-xs font-extrabold text-emerald-950 truncate">
                    {chapter.rewardBadge}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER ACTIONS (clean, untangled per stage) */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {stage === 'materi' && (
            <>
              <button
                type="button"
                onClick={handlePrevMateri}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{materiStep > 0 ? 'Kembali' : 'Tutup'}</span>
              </button>
              <button
                type="button"
                onClick={handleNextMateri}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <span>{materiStep < materiCards.length - 1 ? 'Lanjut' : 'Lihat Contoh'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {stage === 'contoh' && (
            <>
              <button
                type="button"
                onClick={() => setStage('materi')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Materi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkStudied(chapter.id);
                  sound3d.playScroll();
                  setStage('latihan');
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mulai Latihan Soal</span>
              </button>
            </>
          )}

          {stage === 'latihan' && (
            <>
              <button
                type="button"
                onClick={() => setStage('contoh')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Ulas Contoh</span>
              </button>
              {solvedCurrent ? (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <span>
                    {qIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil Belajar'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <span className="text-xs font-bold text-slate-500">
                  Pilih jawaban yang paling tepat di atas
                </span>
              )}
            </>
          )}

          {stage === 'selesai' && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestartPractice}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ulangi Latihan</span>
                </button>
                <button
                  type="button"
                  onClick={onChangeChapter}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-100 border border-sky-300 hover:bg-sky-200 text-sky-900 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Pilih Bab Lain</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onClose(true)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
              >
                <span>Keluar Kelas ke Tantangan Luar!</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
