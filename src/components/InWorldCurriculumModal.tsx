import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  getSubjectChapters,
  getSubjectExamId,
  getSubjectFinalExamQuestions,
  isSubjectChapterUnlocked,
  isSubjectFinalExamUnlocked,
  PlayerProgress3D,
  SubjectChapter,
} from '../game3d/curriculum';
import {
  getSubjectsForGrade,
  GradeNumber,
  LocalRegionId,
  RELIGIONS,
  ReligionId,
  SUBJECTS,
  SubjectId,
} from '../game3d/inventoryData';
import { AdaptiveQuizResult, AdaptiveQuizRunner } from './AdaptiveQuizRunner';
import { Grade2LearningHubModal } from './Grade2LearningHubModal';
import { GuidedLessonStepper } from './GuidedLessonStepper';

interface InWorldCurriculumModalProps {
  grade: GradeNumber;
  worldName: string;
  progress: PlayerProgress3D;
  onClose: () => void;
  onSelectActiveSubject: (subjectId: SubjectId) => void;
  onLaunchChapterInWorld?: (chapter: SubjectChapter) => void;
  onMarkChapterStudied: (chapterId: string) => void;
  onCompleteChapterQuiz: (
    chapter: SubjectChapter,
    scorePct: number,
    earnedCoins: number,
    earnedXp: number,
    diagnostics?: AdaptiveQuizResult
  ) => void;
  onCompleteSubjectExam: (
    examId: string,
    scorePct: number,
    grade: GradeNumber,
    subjectId: SubjectId
  ) => void;
  onSelectReligion?: (religion: ReligionId) => void;
  onSelectLocalRegion?: (region: LocalRegionId) => void;
  onToggleEnglish?: (enabled: boolean) => void;
  onRewardCoins?: (coins: number, xp: number, message: string) => void;
}

export function InWorldCurriculumModal({
  grade,
  worldName,
  progress,
  onClose,
  onSelectActiveSubject,
  onLaunchChapterInWorld,
  onMarkChapterStudied,
  onCompleteChapterQuiz,
  onCompleteSubjectExam,
  onSelectReligion,
  onSelectLocalRegion,
  onToggleEnglish,
  onRewardCoins,
}: InWorldCurriculumModalProps) {
  const gradeSubjects = useMemo(
    () => getSubjectsForGrade(grade, progress.englishEnabled),
    [grade, progress.englishEnabled]
  );

  const [subjectId, setSubjectId] = useState<SubjectId>(() =>
    gradeSubjects.some((s) => s.id === progress.activeSubject)
      ? progress.activeSubject
      : gradeSubjects[0]?.id ?? 'bahasa-indonesia'
  );
  const [chapterNum, setChapterNum] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'guided' | 'ujian'>('guided');
  const [sessionKey, setSessionKey] = useState(0);

  const chapters = useMemo(
    () => getSubjectChapters(grade, subjectId, progress.religion),
    [grade, subjectId, progress.religion]
  );

  useEffect(() => {
    const nextOpen = chapters.find(
      (c) =>
        isSubjectChapterUnlocked(progress, chapters, c.chapterNumber) &&
        !progress.completedChapters.includes(c.id)
    );
    setChapterNum(nextOpen?.chapterNumber ?? 1);
    setViewMode('guided');
  }, [subjectId, grade]);

  const activeChapter =
    chapters.find((c) => c.chapterNumber === chapterNum) ?? chapters[0];
  const subjectMeta = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];
  const religionLabel =
    RELIGIONS.find((r) => r.id === progress.religion)?.label ?? 'Islam';

  const examId = getSubjectExamId(grade, subjectId, progress.religion);
  const examUnlocked = isSubjectFinalExamUnlocked(progress, chapters);
  const examQuestions = useMemo(
    () => getSubjectFinalExamQuestions(grade, subjectId, progress.religion),
    [grade, subjectId, progress.religion]
  );

  const nextChapter = activeChapter
    ? chapters.find((c) => c.chapterNumber === activeChapter.chapterNumber + 1)
    : undefined;

  const startExam = () => {
    setViewMode('ujian');
    setSessionKey((k) => k + 1);
  };

  if (grade === 2) {
    return (
      <Grade2LearningHubModal
        mode="modal"
        progress={progress}
        initialSubjectId={progress.activeSubject}
        onClose={onClose}
        onSelectActiveSubject={onSelectActiveSubject}
        onSelectReligion={onSelectReligion}
        onSelectLocalRegion={onSelectLocalRegion}
        onToggleEnglish={onToggleEnglish}
        onLaunchWorld={(_subj, chId) => {
          if (chId && onLaunchChapterInWorld) {
            const list = getSubjectChapters(2, _subj, progress.religion);
            const found = list.find((c) => c.id === chId) ?? list[0];
            if (found) onLaunchChapterInWorld(found);
          }
          onClose();
        }}
        onMarkChapterStudied={onMarkChapterStudied}
        onCompleteChapterQuiz={onCompleteChapterQuiz}
        onCompleteSubjectExam={onCompleteSubjectExam}
        onRewardCoins={onRewardCoins}
      />
    );
  }

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-sky-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-sky-600 to-blue-950 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <p className="text-[11px] font-bold text-amber-300 uppercase">
                Kelas {grade} · {worldName}
              </p>
              <h2 className="font-display text-base sm:text-lg font-extrabold">
                Kelas Terpandu · Pilih Mapel & Bab
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kurikulum"
            className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subject Tabs */}
        <div className="px-4 py-2.5 bg-sky-50 border-b border-sky-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {gradeSubjects.map((s) => {
            const chs = getSubjectChapters(grade, s.id, progress.religion);
            const done = chs.filter((c) => progress.completedChapters.includes(c.id)).length;
            const active = s.id === subjectId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSubjectId(s.id);
                  onSelectActiveSubject(s.id);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-blue-950 text-white shadow-xs'
                    : 'bg-white border border-sky-200 text-blue-950 hover:border-sky-400'
                }`}
              >
                {s.id === 'agama' ? `Agama (${religionLabel})` : s.shortName}{' '}
                <span className={active ? 'text-amber-300' : 'text-sky-700'}>
                  {done}/{chs.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Chapter List Left */}
          <div className="md:col-span-4 space-y-2">
            {chapters.map((ch) => {
              const unlocked = isSubjectChapterUnlocked(progress, chapters, ch.chapterNumber);
              const done = progress.completedChapters.includes(ch.id);
              const stars = progress.chapterStars?.[ch.id] ?? (done ? 1 : 0);
              const active = activeChapter?.id === ch.id && viewMode !== 'ujian';
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    setChapterNum(ch.chapterNumber);
                    setViewMode('guided');
                  }}
                  className={`w-full min-h-[48px] p-2.5 rounded-xl border text-left flex items-center gap-2.5 text-xs ${
                    !unlocked
                      ? 'bg-slate-100 border-slate-200 opacity-65 cursor-not-allowed'
                      : active
                      ? 'bg-sky-50 border-sky-500 font-bold cursor-pointer'
                      : 'bg-white border-sky-200 hover:border-sky-400 cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center font-mono text-[11px] font-extrabold ${
                      done
                        ? 'bg-amber-400 text-blue-950'
                        : unlocked
                        ? 'bg-blue-950 text-white'
                        : 'bg-slate-300 text-slate-600'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : unlocked ? (
                      ch.chapterNumber
                    ) : (
                      <Lock className="w-3 h-3" />
                    )}
                  </span>
                  <span className="truncate text-blue-950 flex-1">{ch.title}</span>
                  {done && stars > 0 && (
                    <span
                      className="flex items-center gap-0.5 text-amber-500 shrink-0"
                      aria-label={`${stars} bintang`}
                    >
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3 h-3 ${
                            n <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              disabled={!examUnlocked}
              onClick={startExam}
              className={`w-full p-3 rounded-xl border text-left text-xs font-extrabold flex items-center gap-2 ${
                examUnlocked
                  ? 'bg-amber-100 border-amber-400 text-amber-950 hover:bg-amber-200 cursor-pointer'
                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {examUnlocked
                  ? 'Ujian Akhir Mata Pelajaran'
                  : `Ujian Akhir (Buka setelah ${chapters.length} Bab)`}
              </span>
            </button>
          </div>

          {/* Right 6-Step Guided Learning or Final Exam */}
          <div className="md:col-span-8">
            {viewMode === 'guided' && activeChapter ? (
              <GuidedLessonStepper
                grade={grade}
                subjectId={subjectId}
                subjectShortName={subjectMeta.shortName}
                accentHex={subjectMeta.accentHex}
                chapter={activeChapter}
                playerName={progress.playerName}
                isStudied={progress.studiedChapters.includes(activeChapter.id)}
                isCompleted={progress.completedChapters.includes(activeChapter.id)}
                bestScore={progress.chapterScores[activeChapter.id]}
                bestStars={progress.chapterStars?.[activeChapter.id]}
                nextChapter={nextChapter}
                onMarkStudied={onMarkChapterStudied}
                onLaunchInWorld={onLaunchChapterInWorld}
                onSelectNextChapter={(ch) => setChapterNum(ch.chapterNumber)}
                onClose={onClose}
                onCompleteQuiz={(ch, res) =>
                  onCompleteChapterQuiz(
                    ch,
                    res.scorePct,
                    res.firstTryCorrect * 5,
                    res.firstTryCorrect * 15,
                    res
                  )
                }
              />
            ) : activeChapter ? (
              <AdaptiveQuizRunner
                key={`${activeChapter.id}-ujian-${sessionKey}`}
                badgeLabel={`Ujian Akhir ${subjectMeta.shortName}`}
                accentHex={subjectMeta.accentHex}
                questions={examQuestions}
                subjectId={subjectId}
                chapterTitle={activeChapter.title}
                rewardCoins={activeChapter.rewardCoins}
                rewardXp={activeChapter.rewardXp}
                rewardBadge={`Trofi ${subjectMeta.shortName} Kelas ${grade}`}
                playerName={progress.playerName}
                isExam
                grade={grade}
                onReadMateri={() => setViewMode('guided')}
                onClose={onClose}
                onComplete={(res) =>
                  onCompleteSubjectExam(examId, res.scorePct, grade, subjectId)
                }
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
