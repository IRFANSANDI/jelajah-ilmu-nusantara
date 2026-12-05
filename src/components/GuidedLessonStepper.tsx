import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Lightbulb,
  Play,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import type {
  QuestionItem,
  SubjectChapter,
} from '../game3d/curriculum';
import type { GradeNumber, SubjectId } from '../game3d/inventoryData';
import { sound3d } from '../game3d/sound3d';
import { AdaptiveQuizResult, AdaptiveQuizRunner } from './AdaptiveQuizRunner';
import { ChapterVisualIllustration } from './ChapterVisualIllustration';

export type GuidedStepId = 1 | 2 | 3 | 4 | 5 | 6;

const TEACHER_BY_GRADE: Record<GradeNumber, { name: string; title: string }> = {
  1: { name: 'Bu Guru Sari', title: 'Wali Kelas 1 · Negeri Pelangi' },
  2: { name: 'Pak Guru Budi', title: 'Wali Kelas 2 · Desa Ceria' },
  3: { name: 'Kak Raka', title: 'Pemandu Alam Kelas 3 · Hutan Misteri' },
  4: { name: 'Bu Guru Ratna', title: 'Pengajar Kelas 4 · Pulau Teka-Teki' },
  5: { name: 'Prof. Tama', title: 'Pembimbing Sains Kelas 5 · Lab Ilmuwan' },
  6: { name: 'Mahaguru Arif', title: 'Dewan Cendekia Kelas 6 · Kerajaan Ilmu' },
};

const STEP_LABELS: Array<{ id: GuidedStepId; short: string; full: string }> = [
  { id: 1, short: '1. Guru', full: 'Guru Menyapa' },
  { id: 2, short: '2. Materi', full: 'Penjelasan Singkat' },
  { id: 3, short: '3. Contoh', full: 'Ilustrasi & Contoh' },
  { id: 4, short: '4. Praktik', full: 'Aktivitas Praktik Mini' },
  { id: 5, short: '5. Latihan', full: 'Soal Latihan' },
  { id: 6, short: '6. Hadiah', full: 'Umpan Balik & Penghargaan' },
];

interface GuidedLessonStepperProps {
  grade: GradeNumber;
  subjectId: SubjectId;
  subjectShortName: string;
  accentHex: string;
  chapter: SubjectChapter;
  playerName: string;
  isStudied: boolean;
  isCompleted: boolean;
  bestScore?: number;
  bestStars?: number;
  nextChapter?: SubjectChapter;
  onMarkStudied: (chapterId: string) => void;
  onLaunchInWorld?: (chapter: SubjectChapter) => void;
  onSelectNextChapter?: (chapter: SubjectChapter) => void;
  onClose?: () => void;
  onCompleteQuiz: (
    chapter: SubjectChapter,
    result: AdaptiveQuizResult
  ) => void;
  /** Optional external jump directly to quiz step */
  initialStep?: GuidedStepId;
}

export function GuidedLessonStepper({
  grade,
  subjectId,
  subjectShortName,
  accentHex,
  chapter,
  playerName,
  isStudied,
  isCompleted,
  bestScore,
  bestStars,
  nextChapter,
  onMarkStudied,
  onLaunchInWorld,
  onSelectNextChapter,
  onClose,
  onCompleteQuiz,
  initialStep = 1,
}: GuidedLessonStepperProps) {
  const [step, setStep] = useState<GuidedStepId>(initialStep);
  const [cardIdx, setCardIdx] = useState(0);
  const [exampleIdx, setExampleIdx] = useState(0);
  const [checkedPracticeItems, setCheckedPracticeItems] = useState<number[]>([]);
  const [miniCheckAnswer, setMiniCheckAnswer] = useState<number | null>(null);
  const [miniCheckSolved, setMiniCheckSolved] = useState(false);
  const [quizKey, setQuizKey] = useState(0);
  const [latestQuizResult, setLatestQuizResult] = useState<AdaptiveQuizResult | null>(null);

  useEffect(() => {
    setStep(initialStep);
    setCardIdx(0);
    setExampleIdx(0);
    setCheckedPracticeItems([]);
    setMiniCheckAnswer(null);
    setMiniCheckSolved(false);
    setLatestQuizResult(null);
  }, [chapter.id, initialStep]);

  const teacher = TEACHER_BY_GRADE[grade];
  const conceptCards = chapter.materiLengkap.length > 0
    ? chapter.materiLengkap
    : ['Mari pelajari inti materi bab ini dengan semangat!'];
  const examples = chapter.contohSehariHari.length > 0
    ? chapter.contohSehariHari
    : ['Perhatikan penerapan materi ini di rumah dan sekolah.'];

  const practiceItems = useMemo(() => {
    if (chapter.aktivitas && chapter.aktivitas.length > 0) {
      return chapter.aktivitas.slice(0, 3);
    }
    return [
      chapter.tantanganPetualangan.instruction,
      examples[0],
      chapter.tujuanPembelajaran[0] ?? 'Pahami konsep utama bab ini',
    ];
  }, [chapter, examples]);

  const miniCheckQuestion: QuestionItem | undefined = chapter.questions[0];

  const handleTogglePracticeItem = (idx: number) => {
    sound3d.playCoin();
    setCheckedPracticeItems((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const handleMiniCheckPick = (optIdx: number) => {
    if (!miniCheckQuestion || miniCheckSolved) return;
    setMiniCheckAnswer(optIdx);
    if (optIdx === miniCheckQuestion.correctIndex) {
      sound3d.playCoin();
      setMiniCheckSolved(true);
      onMarkStudied(chapter.id);
    } else {
      sound3d.playAlertCue();
    }
  };

  const goToStep = (next: GuidedStepId) => {
    if (next >= 4) {
      onMarkStudied(chapter.id);
    }
    setStep(next);
  };

  return (
    <div className="space-y-4">
      {/* 6-Step Guided Progress Bar */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-2 sm:p-2.5">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {STEP_LABELS.map((item) => {
            const active = step === item.id;
            const reached = step > item.id || (item.id === 6 && isCompleted);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToStep(item.id)}
                className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-extrabold transition-colors cursor-pointer truncate text-center ${
                  active
                    ? 'bg-blue-950 text-white shadow-xs'
                    : reached
                    ? 'bg-sky-200/80 text-blue-950 hover:bg-sky-200'
                    : 'bg-white text-slate-600 border border-sky-200 hover:border-sky-400'
                }`}
              >
                {item.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapter Title Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-sky-100">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="px-2.5 py-0.5 rounded-md text-white text-[11px] font-extrabold"
              style={{ backgroundColor: accentHex }}
            >
              {subjectShortName} · Bab {chapter.chapterNumber}
            </span>
            <span className="font-bold text-slate-600">
              Langkah {step}/6 · {STEP_LABELS[step - 1].full}
            </span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-blue-950 mt-1">
            {chapter.title}
          </h3>
        </div>

        {isCompleted && (
          <div className="flex items-center gap-1 text-xs font-extrabold text-amber-700 shrink-0">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span className="font-mono tabular-nums">
              {bestStars ?? 1}/3 · {bestScore ?? 100}%
            </span>
          </div>
        )}
      </div>

      {/* STEP 1: GURU MENYAPA */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-sky-600 to-blue-950 text-white p-4 sm:p-5 flex items-start gap-3.5 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-blue-950 flex items-center justify-center shrink-0 border-2 border-white/60">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wide">
                {teacher.name} · {teacher.title}
              </p>
              <p className="text-sm sm:text-base font-bold leading-relaxed">
                "Halo, {playerName}! Hari ini kita akan belajar bersama tentang{' '}
                <span className="text-amber-300">{chapter.title}</span>. Yuk ikuti langkah belajar singkat supaya kamu siap menaklukkan tantangannya!"
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Target Belajar Bab Ini</span>
            </p>
            <ul className="space-y-1.5">
              {chapter.tujuanPembelajaran.map((t, i) => (
                <li key={i} className="text-xs sm:text-sm text-slate-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {onLaunchInWorld ? (
              <button
                type="button"
                onClick={() => onLaunchInWorld(chapter)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Mainkan Misi 3D Bab Ini</span>
              </button>
            ) : (
              <span className="text-xs font-bold text-slate-500">
                Hadiah: +{chapter.rewardCoins} Koin · +{chapter.rewardXp} XP
              </span>
            )}
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <span>Mulai Penjelasan Singkat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PENJELASAN SINGKAT (BITE-SIZED CARDS) */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-600">
            <span className="text-blue-950 font-extrabold">
              Kartu Penjelasan {cardIdx + 1} dari {conceptCards.length}
            </span>
            <div className="flex items-center gap-1.5">
              {conceptCards.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCardIdx(i)}
                  aria-label={`Kartu materi ${i + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    i === cardIdx ? 'w-6 bg-orange-500' : 'w-2.5 bg-sky-200 hover:bg-sky-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 sm:p-6 min-h-[150px] flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-950 text-amber-300 font-mono text-sm font-extrabold flex items-center justify-center shrink-0">
                {cardIdx + 1}
              </div>
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-medium">
                {conceptCards[cardIdx]}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-sky-200/70">
              <button
                type="button"
                disabled={cardIdx === 0}
                onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-sky-200 hover:bg-sky-100 disabled:opacity-45 text-blue-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kartu Sebelumnya</span>
              </button>

              {cardIdx + 1 < conceptCards.length ? (
                <button
                  type="button"
                  onClick={() => {
                    sound3d.playCoin();
                    setCardIdx((i) => i + 1);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <span>Kartu Berikutnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Lanjut ke Ilustrasi & Contoh</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="text-xs font-bold text-slate-600 hover:text-blue-950 cursor-pointer"
            >
              ← Kembali ke Sapaan Guru
            </button>
            {cardIdx + 1 < conceptCards.length && (
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="text-xs font-extrabold text-orange-600 hover:text-orange-700 cursor-pointer"
              >
                Langsung ke Contoh →
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: ILUSTRASI & CONTOH */}
      {step === 3 && (
        <div className="space-y-4">
          <ChapterVisualIllustration
            visualType={chapter.visualType}
            caption={chapter.visualCaption}
            accentHex={accentHex}
          />

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                Contoh Nyata di Sekitar Kita
              </p>
              <div className="flex items-center gap-1.5">
                {examples.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setExampleIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                      exampleIdx === idx
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-white border border-amber-300 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    Contoh {idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm font-bold text-blue-950 leading-relaxed bg-white rounded-xl p-3.5 border border-amber-200">
              {examples[exampleIdx]}
            </p>
          </div>

          <div className="rounded-2xl bg-violet-50 border border-violet-200 p-3.5 text-xs space-y-1">
            <p className="font-extrabold text-violet-900">
              Misi Dunia 3D: {chapter.tantanganPetualangan.title}
            </p>
            <p className="text-slate-700">{chapter.tantanganPetualangan.instruction}</p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <span>Lanjut ke Aktivitas Praktik Mini</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: AKTIVITAS PRAKTIK MINI */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-orange-500" />
              <span>1. Ceklis Praktik Lapangan ({checkedPracticeItems.length}/{practiceItems.length})</span>
            </p>
            <p className="text-xs text-slate-600">
              Ketuk setiap kegiatan praktik di bawah setelah kamu membayangkan atau mencobanya:
            </p>
            <div className="space-y-2">
              {practiceItems.map((act, idx) => {
                const checked = checkedPracticeItems.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTogglePracticeItem(idx)}
                    className={`w-full text-left p-3 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-start gap-2.5 transition-colors cursor-pointer ${
                      checked
                        ? 'bg-sky-600 border-sky-700 text-white'
                        : 'bg-white border-sky-200 hover:border-sky-400 text-slate-800'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        checked ? 'text-amber-300' : 'text-sky-400'
                      }`}
                    />
                    <span>{act}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {miniCheckQuestion && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                2. Pemanasan Cepat Sebelum Soal Latihan
              </p>
              <p className="text-sm font-bold text-blue-950">{miniCheckQuestion.prompt}</p>
              <div className="grid grid-cols-1 gap-2">
                {miniCheckQuestion.options.map((opt, idx) => {
                  const isRight = idx === miniCheckQuestion.correctIndex;
                  const pickedWrong = miniCheckAnswer === idx && !isRight && !miniCheckSolved;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={miniCheckSolved}
                      onClick={() => handleMiniCheckPick(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors ${
                        miniCheckSolved && isRight
                          ? 'bg-sky-600 border-sky-700 text-white cursor-default'
                          : pickedWrong
                          ? 'bg-rose-50 border-rose-300 text-rose-700 cursor-pointer'
                          : 'bg-white border-amber-200 hover:border-orange-400 text-slate-900 cursor-pointer'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {miniCheckAnswer !== null && !miniCheckSolved && (
                <p className="text-xs font-bold text-amber-900">
                  Belum tepat — coba perhatikan kata kuncinya dan pilih sekali lagi!
                </p>
              )}
              {miniCheckSolved && (
                <p className="text-xs font-extrabold text-sky-900 bg-sky-100 border border-sky-200 rounded-xl p-2.5">
                  Mantap! {miniCheckQuestion.penjelasan}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => {
                setQuizKey((k) => k + 1);
                goToStep(5);
              }}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mulai Soal Latihan ({chapter.questions.length} Soal)</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: SOAL LATIHAN */}
      {step === 5 && (
        <div className="space-y-3">
          <AdaptiveQuizRunner
            key={`${chapter.id}-step5-${quizKey}`}
            badgeLabel={`${subjectShortName} · Bab ${chapter.chapterNumber}`}
            accentHex={accentHex}
            questions={chapter.questions}
            variationQuestions={chapter.variationQuestions}
            subjectId={subjectId}
            chapterTitle={chapter.title}
            rewardCoins={chapter.rewardCoins}
            rewardXp={chapter.rewardXp}
            rewardBadge={chapter.rewardBadge}
            playerName={playerName}
            grade={grade}
            onReadMateri={() => goToStep(2)}
            onComplete={(res) => {
              setLatestQuizResult(res);
              onCompleteQuiz(chapter, res);
              setStep(6);
            }}
          />
        </div>
      )}

      {/* STEP 6: UMPAN BALIK & PENGHARGAAN */}
      {step === 6 && (
        <div className="space-y-4 text-center py-2">
          {(() => {
            const pct = latestQuizResult?.scorePct ?? bestScore ?? 0;
            const stars = latestQuizResult?.starsEarned ?? bestStars ?? (pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 60 ? 1 : 0);
            const passed = pct >= 60 || isCompleted;

            return (
              <>
                <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center bg-amber-100 border border-amber-300 text-amber-600">
                  {passed ? <Trophy className="w-8 h-8" /> : <BookOpen className="w-8 h-8" />}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
                    {teacher.name} Mengucapkan:
                  </p>
                  <h4 className="font-display text-2xl font-extrabold text-blue-950">
                    {passed
                      ? `Luar Biasa, ${playerName}!`
                      : `Ayo Ulas Sedikit Lagi, ${playerName}!`}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    {passed
                      ? `Kamu telah menyelesaikan pembelajaran ${chapter.title}${isStudied ? '' : ''}. Terus pertahankan rasa ingin tahumu!`
                      : 'Selesaikan latihan soal minimal 60% untuk membuka lencana bab dan melanjutkan ke bab berikutnya.'}
                  </p>
                </div>

                {passed && (
                  <div className="flex items-center justify-center gap-1.5" aria-label={`${stars} bintang`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-7 h-7 ${
                          n <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5 bg-sky-50 border border-sky-200 rounded-2xl p-4">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Skor</p>
                    <p className="font-mono text-lg font-extrabold text-blue-950 tabular-nums">
                      {pct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Hadiah Bab</p>
                    <p className="font-mono text-sm font-extrabold text-amber-600 tabular-nums">
                      +{chapter.rewardCoins} Koin · +{chapter.rewardXp} XP
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">Lencana</p>
                    <p className="text-xs font-extrabold text-violet-700 flex items-center justify-center gap-1">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{chapter.rewardBadge}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  {passed && nextChapter && onSelectNextChapter && (
                    <button
                      type="button"
                      onClick={() => onSelectNextChapter(nextChapter)}
                      className="min-h-[46px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold cursor-pointer shadow"
                    >
                      Buka Bab {nextChapter.chapterNumber} →
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setQuizKey((k) => k + 1);
                      goToStep(5);
                    }}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
                  >
                    Ulangi Latihan Soal
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-blue-950 text-sm font-bold cursor-pointer"
                  >
                    Ulas Penjelasan
                  </button>

                  {onLaunchInWorld && (
                    <button
                      type="button"
                      onClick={() => onLaunchInWorld(chapter)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-extrabold cursor-pointer"
                    >
                      Mainkan Misi 3D
                    </button>
                  )}

                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-sm font-bold cursor-pointer"
                    >
                      Tutup
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
