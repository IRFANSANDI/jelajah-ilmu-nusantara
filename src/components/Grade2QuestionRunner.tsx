import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { getQuestionHints, QuestionItem } from '../game3d/curriculum';
import { SubjectId } from '../game3d/inventoryData';
import {
  loadGrade2SimProgress,
  recordGrade2QuestionSolved,
} from '../game3d/grade2State';
import { sound3d } from '../game3d/sound3d';

export interface Grade2QuizCompletionSummary {
  scorePct: number;
  correctCount: number;
  wrongAttempts: number;
  totalQuestions: number;
  pointsEarnedInSession: number;
  weakTopics: string[];
}

interface Grade2QuestionRunnerProps {
  subjectId: SubjectId;
  subjectName: string;
  babTitle: string;
  submateriTitle: string;
  questions: QuestionItem[];
  onComplete: (summary: Grade2QuizCompletionSummary) => void;
  onLedgerUpdate?: () => void;
  onExit?: () => void;
}

interface QuestionAttemptState {
  solvedCorrectly: boolean;
  checkedWrong: boolean;
  wrongCount: number;
  hintLevel: 0 | 1 | 2;
  selectedOptionIndex: number | null;
  numericInput: string;
  matchedPairs: Record<string, string>; // left -> right
  orderedItems: string[];
  assembledWords: string[];
  answerSummary: string;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  // Ensure shuffled list differs from initial order when possible
  if (
    copy.length >= 2 &&
    copy.every((v, idx) => v === arr[idx])
  ) {
    const tmp = copy[0];
    copy[0] = copy[copy.length - 1];
    copy[copy.length - 1] = tmp;
  }
  return copy;
}

function createInitialAttempt(q: QuestionItem): QuestionAttemptState {
  const sim = loadGrade2SimProgress();
  const prevSaved = sim.savedQuestionAnswers[q.id];
  const initialOrdered =
    q.qKind === 'mengurutkan' && q.orderItems
      ? deterministicShuffle(q.orderItems, q.id)
      : [];

  return {
    solvedCorrectly: Boolean(prevSaved?.correct && sim.solvedQuestionIds.includes(q.id)),
    checkedWrong: false,
    wrongCount: 0,
    hintLevel: 0,
    selectedOptionIndex:
      prevSaved?.correct && sim.solvedQuestionIds.includes(q.id)
        ? q.correctIndex
        : null,
    numericInput:
      prevSaved?.correct && typeof q.numericAnswer === 'number'
        ? String(q.numericAnswer)
        : '',
    matchedPairs:
      prevSaved?.correct && q.matchingPairs
        ? Object.fromEntries(q.matchingPairs.map((p) => [p.left, p.right]))
        : {},
    orderedItems:
      prevSaved?.correct && q.orderItems ? [...q.orderItems] : initialOrdered,
    assembledWords:
      prevSaved?.correct && q.wordBank ? [...q.wordBank] : [],
    answerSummary: prevSaved?.answerSummary ?? '',
  };
}

export function Grade2QuestionRunner({
  subjectId,
  subjectName,
  babTitle,
  submateriTitle,
  questions,
  onComplete,
  onLedgerUpdate,
  onExit,
}: Grade2QuestionRunnerProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, QuestionAttemptState>>({});
  const [activeMatchLeft, setActiveMatchLeft] = useState<string | null>(null);
  const [sessionPointsEarned, setSessionPointsEarned] = useState(0);
  const [totalPointsLedger, setTotalPointsLedger] = useState(
    () => loadGrade2SimProgress().points
  );
  const [totalStarsLedger, setTotalStarsLedger] = useState(
    () => loadGrade2SimProgress().totalStars
  );
  const [finishedSummary, setFinishedSummary] =
    useState<Grade2QuizCompletionSummary | null>(null);

  useEffect(() => {
    setCurrentIdx(0);
    setFinishedSummary(null);
    setActiveMatchLeft(null);
    setSessionPointsEarned(0);
    const sim = loadGrade2SimProgress();
    setTotalPointsLedger(sim.points);
    setTotalStarsLedger(sim.totalStars);
    const map: Record<string, QuestionAttemptState> = {};
    questions.forEach((q) => {
      map[q.id] = createInitialAttempt(q);
    });
    setAttempts(map);
  }, [questions]);

  const currentQ = questions[currentIdx];
  const currentState = currentQ
    ? attempts[currentQ.id] ?? createInitialAttempt(currentQ)
    : null;

  const solvedCount = useMemo(
    () => questions.filter((q) => attempts[q.id]?.solvedCorrectly).length,
    [questions, attempts]
  );

  const shuffledMatchRights = useMemo(() => {
    if (!currentQ?.matchingPairs) return [];
    return deterministicShuffle(
      currentQ.matchingPairs.map((p) => p.right),
      currentQ.id + '-right'
    );
  }, [currentQ]);

  const shuffledWordChoices = useMemo(() => {
    if (!currentQ?.wordBank) return [];
    return deterministicShuffle(
      currentQ.wordBank.map((w, i) => ({ word: w, key: `${w}-${i}` })),
      currentQ.id + '-words'
    );
  }, [currentQ]);

  if (!currentQ || !currentState) return null;

  const kind = currentQ.qKind ?? 'pilihan-ganda';
  const [hint1, hint2] = getQuestionHints(currentQ, subjectId);

  const patchCurrent = (updater: (prev: QuestionAttemptState) => QuestionAttemptState) => {
    setAttempts((prev) => {
      const base = prev[currentQ.id] ?? createInitialAttempt(currentQ);
      return {
        ...prev,
        [currentQ.id]: updater(base),
      };
    });
  };

  const canCheckAnswer = (): boolean => {
    if (currentState.solvedCorrectly) return false;
    if (kind === 'isian-angka' && typeof currentQ.numericAnswer === 'number') {
      return currentState.numericInput.trim().length > 0;
    }
    if (kind === 'mencocokkan' && currentQ.matchingPairs) {
      return Object.keys(currentState.matchedPairs).length === currentQ.matchingPairs.length;
    }
    if (kind === 'mengurutkan' && currentQ.orderItems) {
      return currentState.orderedItems.length === currentQ.orderItems.length;
    }
    if (kind === 'susun-kalimat' && currentQ.wordBank) {
      return currentState.assembledWords.length === currentQ.wordBank.length;
    }
    return currentState.selectedOptionIndex !== null;
  };

  const handleCheckAnswer = () => {
    if (!canCheckAnswer()) return;

    let isCorrect = false;
    let summaryText = '';

    if (kind === 'isian-angka' && typeof currentQ.numericAnswer === 'number') {
      const val = Number(currentState.numericInput.trim().replace(',', '.'));
      isCorrect = Number.isFinite(val) && val === currentQ.numericAnswer;
      summaryText = `${currentState.numericInput.trim()}${currentQ.numericUnit ? ` ${currentQ.numericUnit}` : ''}`;
    } else if (kind === 'mencocokkan' && currentQ.matchingPairs) {
      isCorrect = currentQ.matchingPairs.every(
        (p) => currentState.matchedPairs[p.left] === p.right
      );
      summaryText = currentQ.matchingPairs.map((p) => `${p.left} -> ${p.right}`).join('; ');
    } else if (kind === 'mengurutkan' && currentQ.orderItems) {
      isCorrect = currentQ.orderItems.every(
        (item, i) => currentState.orderedItems[i] === item
      );
      summaryText = currentState.orderedItems.join(' -> ');
    } else if (kind === 'susun-kalimat' && currentQ.wordBank) {
      isCorrect = currentQ.wordBank.every(
        (w, i) => currentState.assembledWords[i] === w
      );
      summaryText = currentState.assembledWords.join(' ');
    } else {
      isCorrect = currentState.selectedOptionIndex === currentQ.correctIndex;
      summaryText =
        currentState.selectedOptionIndex !== null
          ? currentQ.options[currentState.selectedOptionIndex] ?? ''
          : '';
    }

    if (isCorrect) {
      sound3d.playCoin();
      const { state, newlyAwardedPoints } = recordGrade2QuestionSolved(
        currentQ.id,
        `${subjectName} · ${babTitle}`,
        currentQ.pointsValue ?? 10,
        summaryText
      );
      if (newlyAwardedPoints > 0) {
        setSessionPointsEarned((p) => p + newlyAwardedPoints);
      }
      setTotalPointsLedger(state.points);
      setTotalStarsLedger(state.totalStars);
      onLedgerUpdate?.();
      patchCurrent((prev) => ({
        ...prev,
        solvedCorrectly: true,
        checkedWrong: false,
        answerSummary: summaryText,
      }));
    } else {
      sound3d.playAlertCue();
      patchCurrent((prev) => ({
        ...prev,
        solvedCorrectly: false,
        checkedWrong: true,
        wrongCount: prev.wrongCount + 1,
      }));
    }
  };

  const handleRetry = () => {
    setActiveMatchLeft(null);
    patchCurrent((prev) => ({
      ...prev,
      checkedWrong: false,
      selectedOptionIndex: null,
      numericInput: '',
      matchedPairs: {},
      assembledWords: [],
      orderedItems:
        kind === 'mengurutkan' && currentQ.orderItems
          ? deterministicShuffle(currentQ.orderItems, currentQ.id + String(prev.wrongCount))
          : prev.orderedItems,
    }));
  };

  const handleHint = () => {
    patchCurrent((prev) => ({
      ...prev,
      hintLevel: prev.hintLevel === 0 ? 1 : 2,
    }));
  };

  const handleFinish = () => {
    const totalQuestions = questions.length;
    const firstTryRight = questions.filter((q) => {
      const a = attempts[q.id];
      return a?.solvedCorrectly && a.wrongCount === 0;
    }).length;
    const totalWrong = questions.reduce(
      (sum, q) => sum + (attempts[q.id]?.wrongCount ?? 0),
      0
    );
    const solvedAll = questions.filter((q) => attempts[q.id]?.solvedCorrectly).length;
    const scorePct =
      totalQuestions > 0
        ? Math.round(
            Math.max(
              solvedAll === totalQuestions ? 70 : 0,
              ((firstTryRight + (solvedAll - firstTryRight) * 0.65) / totalQuestions) * 100
            )
          )
        : 100;

    const weakSet = new Set<string>();
    questions.forEach((q) => {
      const a = attempts[q.id];
      if (!a?.solvedCorrectly || a.wrongCount > 0) {
        weakSet.add(q.skillTag || submateriTitle);
      }
    });

    const summary: Grade2QuizCompletionSummary = {
      scorePct,
      correctCount: solvedAll,
      wrongAttempts: totalWrong,
      totalQuestions,
      pointsEarnedInSession: sessionPointsEarned,
      weakTopics: Array.from(weakSet),
    };
    setFinishedSummary(summary);
    onComplete(summary);
    setTotalStarsLedger(loadGrade2SimProgress().totalStars);
  };

  if (finishedSummary) {
    return (
      <div className="space-y-4">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-200 text-center space-y-3">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
              {subjectName} · {babTitle}
            </p>
            <h3 className="font-display text-2xl font-extrabold text-blue-950">
              Hasil Latihan: {finishedSummary.scorePct}%
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{submateriTitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200">
              <p className="text-[11px] font-bold text-slate-500">Terjawab Benar</p>
              <p className="text-base font-extrabold text-emerald-700">
                {finishedSummary.correctCount}/{finishedSummary.totalQuestions}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-rose-200">
              <p className="text-[11px] font-bold text-slate-500">Salah Coba</p>
              <p className="text-base font-extrabold text-rose-700">
                {finishedSummary.wrongAttempts}x
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-amber-200">
              <p className="text-[11px] font-bold text-slate-500">Poin Baru</p>
              <p className="text-base font-extrabold text-amber-700">
                +{finishedSummary.pointsEarnedInSession}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-semibold">
            Total Poin Kelas 2: {totalPointsLedger} · Total Bintang: {totalStarsLedger} ⭐
          </p>
        </div>

        {finishedSummary.weakTopics.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
            <p className="text-xs font-extrabold text-amber-950">
              Materi yang Perlu Dipelajari Kembali:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {finishedSummary.weakTopics.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-900"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          <p className="text-xs font-extrabold text-slate-700">
            Pembahasan Soal ({questions.length} Soal):
          </p>
          {questions.map((q, i) => (
            <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <p className="font-extrabold text-slate-900">
                {i + 1}. {q.prompt}
              </p>
              <p className="text-emerald-800 font-semibold">{q.penjelasan}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 justify-end">
          <button
            type="button"
            onClick={() => {
              setFinishedSummary(null);
              setCurrentIdx(0);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-extrabold text-slate-800 cursor-pointer"
          >
            Tinjau Soal Lagi
          </button>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-xs font-extrabold cursor-pointer"
            >
              Selesai & Kembali
            </button>
          )}
        </div>
      </div>
    );
  }

  const pct = Math.round(((currentIdx + (currentState.solvedCorrectly ? 1 : 0)) / questions.length) * 100);
  const usedWordCounts: Record<string, number> = {};
  currentState.assembledWords.forEach((w) => {
    usedWordCounts[w] = (usedWordCounts[w] ?? 0) + 1;
  });

  return (
    <div className="space-y-4">
      {/* Live Learning HUD */}
      <div className="p-3 rounded-2xl bg-slate-900 text-white space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <span className="font-extrabold text-amber-300">{subjectName}</span>
            <span className="text-slate-300"> · {babTitle}</span>
            <p className="text-[11px] text-sky-200 truncate">{submateriTitle}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0 font-extrabold">
            <span>
              Soal {currentIdx + 1}/{questions.length}
            </span>
            <span className="text-emerald-300">Poin: {totalPointsLedger}</span>
            <span className="text-amber-300 flex items-center gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-300" />
              {totalStarsLedger}
            </span>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-sky-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-extrabold text-sky-900 uppercase">
            {kind.replace('-', ' ')}
          </span>
          {currentState.solvedCorrectly && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Terjawab Benar
            </span>
          )}
        </div>

        <p className="font-display text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
          {currentQ.prompt}
        </p>

        {/* Visual Aid Box (count items, fraction, clock, money, nature, story) */}
        {currentQ.visualAid && (
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
            <p className="text-xs font-extrabold text-amber-950">{currentQ.visualAid.caption}</p>
            {currentQ.visualAid.items && currentQ.visualAid.items.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {currentQ.visualAid.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs font-bold text-slate-800 flex items-center gap-1.5"
                  >
                    <span className="text-base">
                      {it.count ? Array.from({ length: Math.min(it.count, 10) }).map(() => it.emoji).join('') : it.emoji}
                      {it.count && it.count > 10 ? ` (+${it.count - 10})` : ''}
                    </span>
                    <span>{it.label}</span>
                  </div>
                ))}
              </div>
            )}
            {currentQ.visualAid.equationText && (
              <p className="font-mono text-sm font-extrabold text-blue-950 bg-white px-3 py-1.5 rounded-lg border border-amber-200 inline-block">
                {currentQ.visualAid.equationText}
              </p>
            )}
          </div>
        )}

        {/* INTERACTION TYPE 1: Numeric Input */}
        {kind === 'isian-angka' && typeof currentQ.numericAnswer === 'number' ? (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              value={currentState.numericInput}
              disabled={currentState.solvedCorrectly}
              onChange={(e) =>
                patchCurrent((prev) => ({
                  ...prev,
                  numericInput: e.target.value,
                  checkedWrong: false,
                }))
              }
              placeholder="Ketik angka jawaban..."
              className="min-h-[48px] w-44 px-4 py-2 rounded-xl border-2 border-sky-300 bg-sky-50 font-display text-lg font-extrabold text-blue-950 focus:outline-none focus:border-blue-700"
            />
            {currentQ.numericUnit && (
              <span className="text-sm font-extrabold text-slate-700">{currentQ.numericUnit}</span>
            )}
          </div>
        ) : kind === 'mencocokkan' && currentQ.matchingPairs ? (
          /* INTERACTION TYPE 2: Pair Matching */
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-600">
              Ketuk satu kartu di kiri, lalu ketuk pasangannya di kanan:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                {currentQ.matchingPairs.map((pair) => {
                  const pairedRight = currentState.matchedPairs[pair.left];
                  const isActive = activeMatchLeft === pair.left;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={currentState.solvedCorrectly}
                      onClick={() => setActiveMatchLeft(isActive ? null : pair.left)}
                      className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-left text-xs font-extrabold cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-sky-100 border-sky-600 text-sky-950'
                          : pairedRight
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <p>{pair.left}</p>
                      {pairedRight && (
                        <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                          Pasangan: {pairedRight}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {shuffledMatchRights.map((rightText, idx) => {
                  const usedByLeft = Object.entries(currentState.matchedPairs).find(
                    ([, r]) => r === rightText
                  )?.[0];
                  return (
                    <button
                      key={`${rightText}-${idx}`}
                      type="button"
                      disabled={currentState.solvedCorrectly || !activeMatchLeft}
                      onClick={() => {
                        if (!activeMatchLeft) return;
                        patchCurrent((prev) => {
                          const cleaned = { ...prev.matchedPairs };
                          // Remove previous binding of same rightText
                          Object.keys(cleaned).forEach((k) => {
                            if (cleaned[k] === rightText) delete cleaned[k];
                          });
                          cleaned[activeMatchLeft] = rightText;
                          return { ...prev, matchedPairs: cleaned, checkedWrong: false };
                        });
                        setActiveMatchLeft(null);
                      }}
                      className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
                        usedByLeft
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : activeMatchLeft
                          ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {rightText}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : kind === 'mengurutkan' && currentQ.orderItems ? (
          /* INTERACTION TYPE 3: Ordering */
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600">
              Gunakan tombol Naik / Turun hingga urutannya tepat:
            </p>
            {currentState.orderedItems.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {idx + 1}. {item}
                </span>
                {!currentState.solvedCorrectly && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        patchCurrent((prev) => {
                          const next = [...prev.orderedItems];
                          const tmp = next[idx - 1];
                          next[idx - 1] = next[idx];
                          next[idx] = tmp;
                          return { ...prev, orderedItems: next, checkedWrong: false };
                        })
                      }
                      aria-label="Geser naik"
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-white border border-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentState.orderedItems.length - 1}
                      onClick={() =>
                        patchCurrent((prev) => {
                          const next = [...prev.orderedItems];
                          const tmp = next[idx + 1];
                          next[idx + 1] = next[idx];
                          next[idx] = tmp;
                          return { ...prev, orderedItems: next, checkedWrong: false };
                        })
                      }
                      aria-label="Geser turun"
                      className="min-w-[36px] min-h-[36px] rounded-lg bg-white border border-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : kind === 'susun-kalimat' && currentQ.wordBank ? (
          /* INTERACTION TYPE 4: Sentence Word Ordering */
          <div className="space-y-3">
            <div className="min-h-[54px] p-3 rounded-xl bg-sky-50 border-2 border-dashed border-sky-300 flex flex-wrap gap-2 items-center">
              {currentState.assembledWords.length === 0 ? (
                <span className="text-xs text-slate-500">
                  Ketuk kata-kata di bawah untuk menyusun kalimat...
                </span>
              ) : (
                currentState.assembledWords.map((w, idx) => (
                  <button
                    key={`${w}-${idx}`}
                    type="button"
                    disabled={currentState.solvedCorrectly}
                    onClick={() =>
                      patchCurrent((prev) => ({
                        ...prev,
                        assembledWords: prev.assembledWords.filter((_, i) => i !== idx),
                        checkedWrong: false,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-950 text-white text-xs font-extrabold cursor-pointer"
                  >
                    {w}
                  </button>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {shuffledWordChoices.map((wc) => {
                const usedCount = usedWordCounts[wc.word] ?? 0;
                const totalOccur = currentQ.wordBank!.filter((x) => x === wc.word).length;
                const disabledWord = currentState.solvedCorrectly || usedCount >= totalOccur;
                return (
                  <button
                    key={wc.key}
                    type="button"
                    disabled={disabledWord}
                    onClick={() =>
                      patchCurrent((prev) => ({
                        ...prev,
                        assembledWords: [...prev.assembledWords, wc.word],
                        checkedWrong: false,
                      }))
                    }
                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-slate-300 text-xs font-extrabold text-slate-900 disabled:opacity-35 cursor-pointer"
                  >
                    {wc.word}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* INTERACTION TYPE 5: Pilihan Ganda / Benar-Salah / Cerita / Pilih-Tindakan / Amati-Gambar */
          <div className="grid grid-cols-1 gap-2">
            {currentQ.options
              .filter((opt) => opt.trim().length > 0)
              .filter((opt) => (kind === 'benar-salah' ? opt === 'Benar' || opt === 'Salah' : true))
              .map((opt, idx) => {
                const isSelected = currentState.selectedOptionIndex === idx;
                const isCorrectHighlight =
                  currentState.solvedCorrectly && idx === currentQ.correctIndex;
                const isWrongHighlight =
                  currentState.checkedWrong && isSelected && idx !== currentQ.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={currentState.solvedCorrectly}
                    onClick={() =>
                      patchCurrent((prev) => ({
                        ...prev,
                        selectedOptionIndex: idx,
                        checkedWrong: false,
                      }))
                    }
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isCorrectHighlight
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : isWrongHighlight
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : isSelected
                        ? 'bg-sky-50 border-blue-950 text-blue-950'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span>
                      {kind === 'benar-salah' ? opt : `${String.fromCharCode(65 + idx)}. ${opt}`}
                    </span>
                    {isCorrectHighlight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
          </div>
        )}

        {/* Hint Panel */}
        {currentState.hintLevel >= 1 && !currentState.solvedCorrectly && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Petunjuk {currentState.hintLevel}:
            </p>
            <p>{currentState.hintLevel === 1 ? hint1 : hint2}</p>
          </div>
        )}

        {/* Wrong Attempt Feedback */}
        {currentState.checkedWrong && !currentState.solvedCorrectly && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-950 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Jawaban belum tepat — tidak apa-apa, ayo coba lagi!</p>
                <p className="text-rose-800 mt-0.5">
                  Jawaban salah tidak mendapat poin. Gunakan tombol Petunjuk atau Coba Lagi sebelum menekan Lanjut.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Coba Lagi
            </button>
          </div>
        )}

        {/* Correct Answer Feedback + Penjelasan */}
        {currentState.solvedCorrectly && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Hebat! Jawaban Benar!
            </p>
            <p>{currentQ.penjelasan}</p>
          </div>
        )}

        {/* Controls Footer: Kembali | Petunjuk | Periksa Jawaban | Lanjut / Selesai */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              aria-label="Kembali ke soal sebelumnya"
              onClick={() => {
                setActiveMatchLeft(null);
                setCurrentIdx((i) => Math.max(0, i - 1));
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-extrabold text-slate-800 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali
            </button>

            <button
              type="button"
              disabled={currentState.solvedCorrectly}
              onClick={handleHint}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" /> Petunjuk
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!currentState.solvedCorrectly ? (
              <button
                type="button"
                disabled={!canCheckAnswer()}
                onClick={handleCheckAnswer}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold disabled:opacity-40 cursor-pointer shadow"
              >
                Periksa Jawaban
              </button>
            ) : currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setActiveMatchLeft(null);
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={solvedCount < questions.length}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Trophy className="w-4 h-4" />
                <span>Selesai & Lihat Hasil</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
