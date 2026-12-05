import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Compass,
  Lock,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import {
  getGrade2SemesterExamQuestions,
  getGrade2SubjectTimeline,
  getSubjectChapters,
  Grade2ExamKind,
  Grade2TimelineItem,
  isGrade2BabCompleted,
  isGrade2TimelineNodeUnlocked,
  PlayerProgress3D,
  SubjectChapter,
} from '../game3d/curriculum';
import {
  getSubjectsForGrade,
  GradeNumber,
  LOCAL_REGIONS,
  LocalRegionId,
  RELIGIONS,
  ReligionId,
  SUBJECTS,
  SubjectId,
} from '../game3d/inventoryData';
import {
  Grade2SimProgress,
  loadGrade2SimProgress,
  markGrade2SubmateriCompleted,
  markGrade2SubmateriStudied,
  recordGrade2EvaluationResult,
  recordGrade2MissionCompleted,
} from '../game3d/grade2State';
import {
  Grade2QuestionRunner,
  Grade2QuizCompletionSummary,
} from './Grade2QuestionRunner';
import { sound3d } from '../game3d/sound3d';

interface Grade2LearningHubModalProps {
  mode?: 'modal' | 'embedded';
  progress: PlayerProgress3D;
  initialSubjectId?: SubjectId;
  onClose?: () => void;
  onSelectActiveSubject?: (subjectId: SubjectId) => void;
  onSelectReligion?: (religion: ReligionId) => void;
  onSelectLocalRegion?: (region: LocalRegionId) => void;
  onToggleEnglish?: (enabled: boolean) => void;
  onLaunchWorld?: (subjectId: SubjectId, chapterId?: string) => void;
  onMarkChapterStudied: (chapterId: string) => void;
  onCompleteChapterQuiz: (
    chapter: SubjectChapter,
    scorePct: number,
    earnedCoins: number,
    earnedXp: number
  ) => void;
  onCompleteSubjectExam: (
    examId: string,
    scorePct: number,
    grade: GradeNumber,
    subjectId: SubjectId
  ) => void;
  onRewardCoins?: (coins: number, xp: number, message: string) => void;
}

type HubView =
  | { kind: 'overview' }
  | { kind: 'submateri'; chapter: SubjectChapter; subIndex: number; stage: 'materi' | 'contoh' | 'misi' | 'latihan'; materiStepIdx: number }
  | { kind: 'eval-bab'; chapter: SubjectChapter }
  | { kind: 'semester-exam'; examKind: Grade2ExamKind; examId: string; title: string };

export function Grade2LearningHubModal({
  mode = 'modal',
  progress,
  initialSubjectId,
  onClose,
  onSelectActiveSubject,
  onSelectReligion,
  onSelectLocalRegion,
  onToggleEnglish,
  onLaunchWorld,
  onMarkChapterStudied,
  onCompleteChapterQuiz,
  onCompleteSubjectExam,
  onRewardCoins,
}: Grade2LearningHubModalProps) {
  const gradeSubjects = useMemo(
    () => getSubjectsForGrade(2, progress.englishEnabled),
    [progress.englishEnabled]
  );

  const [subjectId, setSubjectId] = useState<SubjectId>(() => {
    const candidate = initialSubjectId ?? progress.activeSubject;
    return gradeSubjects.some((s) => s.id === candidate)
      ? candidate
      : gradeSubjects[0]?.id ?? 'bahasa-indonesia';
  });

  const [simProg, setSimProg] = useState<Grade2SimProgress>(() =>
    loadGrade2SimProgress()
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [view, setView] = useState<HubView>({ kind: 'overview' });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!gradeSubjects.some((s) => s.id === subjectId)) {
      setSubjectId(gradeSubjects[0]?.id ?? 'bahasa-indonesia');
    }
  }, [gradeSubjects, subjectId]);

  const chapters = useMemo(
    () =>
      getSubjectChapters(
        2,
        subjectId,
        progress.religion,
        progress.localRegion
      ),
    [subjectId, progress.religion, progress.localRegion]
  );

  const timeline = useMemo(
    () => getGrade2SubjectTimeline(chapters, subjectId),
    [chapters, subjectId]
  );

  const activeChapter = useMemo(() => {
    return chapters.find((c) => c.id === selectedChapterId) ?? chapters[0];
  }, [chapters, selectedChapterId]);

  useEffect(() => {
    setSelectedChapterId(chapters[0]?.id ?? null);
    setView({ kind: 'overview' });
  }, [subjectId, progress.religion, progress.localRegion]);

  const subjectMeta =
    SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const refreshSim = () => setSimProg(loadGrade2SimProgress());

  const handleOpenSubmateri = (chapter: SubjectChapter, subIndex: number) => {
    onMarkChapterStudied(chapter.id);
    const sub = chapter.submateri?.[subIndex];
    if (sub) {
      markGrade2SubmateriStudied(sub.id);
      refreshSim();
    }
    setView({
      kind: 'submateri',
      chapter,
      subIndex,
      stage: 'materi',
      materiStepIdx: 0,
    });
  };

  const handleCompleteMission = (
    milestoneId: string,
    rewardCoins: number,
    npcName: string
  ) => {
    const { state, newlyCompleted, starGranted } = recordGrade2MissionCompleted(
      milestoneId,
      `star-${milestoneId}`
    );
    setSimProg(state);
    sound3d.playMissionComplete();
    if (newlyCompleted) {
      onRewardCoins?.(
        rewardCoins,
        25,
        `Misi bersama ${npcName} selesai! +${rewardCoins} Koin${starGranted ? ' & +1 Bintang ⭐' : ''}`
      );
      notify(
        `Misi bersama ${npcName} tuntas! Kamu mendapat +${rewardCoins} Koin${starGranted ? ' dan +1 Bintang ⭐' : ''}!`
      );
    } else {
      notify(`Misi bersama ${npcName} sudah diselesaikan sebelumnya.`);
    }
  };

  const handleSubmateriQuizComplete = (
    chapter: SubjectChapter,
    subIndex: number,
    summary: Grade2QuizCompletionSummary
  ) => {
    const sub = chapter.submateri?.[subIndex];
    if (!sub) return;
    if (summary.scorePct >= 70) {
      const { state, starGranted } = markGrade2SubmateriCompleted(
        sub.id,
        `star-sub-${sub.id}`
      );
      setSimProg(state);
      if (starGranted) {
        notify(`Hebat! Submateri "${sub.title}" tuntas & meraih +1 Bintang ⭐!`);
      }
    }
  };

  const handleBabEvalComplete = (
    chapter: SubjectChapter,
    summary: Grade2QuizCompletionSummary
  ) => {
    const { state, starGranted } = recordGrade2EvaluationResult(
      `eval-${chapter.id}`,
      chapter.title,
      summary.scorePct,
      summary.correctCount,
      summary.totalQuestions,
      summary.weakTopics,
      `star-eval-${chapter.id}`
    );
    setSimProg(state);
    if (summary.scorePct >= 70) {
      onCompleteChapterQuiz(chapter, summary.scorePct, 0, chapter.rewardXp);
      notify(
        `Lulus Evaluasi ${chapter.title} (${summary.scorePct}%)${starGranted ? ' · +1 Bintang Evaluasi ⭐' : ''}!`
      );
    } else {
      notify(
        `Skor Evaluasi ${summary.scorePct}%. Pelajari kembali topik yang masih lemah dan coba lagi!`
      );
    }
  };

  const handleSemesterExamComplete = (
    examId: string,
    title: string,
    summary: Grade2QuizCompletionSummary
  ) => {
    const { state, starGranted } = recordGrade2EvaluationResult(
      examId,
      title,
      summary.scorePct,
      summary.correctCount,
      summary.totalQuestions,
      summary.weakTopics,
      `star-${examId}`
    );
    setSimProg(state);
    if (summary.scorePct >= 70) {
      onCompleteSubjectExam(examId, summary.scorePct, 2, subjectId);
      notify(`Selamat! ${title} lulus dengan nilai ${summary.scorePct}%${starGranted ? ' (+1 Bintang ⭐)' : ''}!`);
    }
  };

  const renderTimelineList = (semester: 1 | 2) => {
    const items = timeline.filter((t) => t.semester === semester);
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide text-blue-950">
            Semester {semester}
          </h4>
          <span className="text-[11px] font-bold text-slate-500">
            {items.filter((i) => i.kind === 'bab').length} Bab · {items.filter((i) => i.kind === 'exam').length} Ujian
          </span>
        </div>
        <div className="space-y-1.5">
          {items.map((node: Grade2TimelineItem) => {
            const globalIdx = timeline.findIndex((t) => t.id === node.id);
            const unlocked = isGrade2TimelineNodeUnlocked(
              timeline,
              globalIdx,
              simProg,
              progress.completedChapters
            );
            const isBab = node.kind === 'bab' && node.chapter;
            const done = isBab
              ? isGrade2BabCompleted(node.chapter!, simProg, progress.completedChapters)
              : Boolean(simProg.evaluations[node.id]?.passed);
            const isSelected = isBab && activeChapter?.id === node.chapter!.id && view.kind === 'overview';
            const evalRec = simProg.evaluations[isBab ? `eval-${node.id}` : node.id];

            return (
              <button
                key={node.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (isBab && node.chapter) {
                    setSelectedChapterId(node.chapter.id);
                    setView({ kind: 'overview' });
                  } else if (node.kind === 'exam' && node.examKind) {
                    setView({
                      kind: 'semester-exam',
                      examKind: node.examKind,
                      examId: node.id,
                      title: node.title,
                    });
                  }
                }}
                className={`w-full min-h-[48px] p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                  !unlocked
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    : node.kind === 'exam'
                    ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950'
                    : isSelected
                    ? 'bg-sky-50 border-blue-950 text-blue-950 shadow-xs'
                    : done
                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 hover:bg-emerald-50'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{node.title}</p>
                  <p className="text-[11px] opacity-80 truncate">{node.subtitle}</p>
                  {evalRec && (
                    <p className="text-[10px] font-bold text-emerald-700 mt-0.5">
                      Nilai Terbaik: {evalRec.bestScore}% ({evalRec.attempts}x coba)
                    </p>
                  )}
                </div>
                {!unlocked ? (
                  <Lock className="w-4 h-4 shrink-0" />
                ) : done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : node.kind === 'exam' ? (
                  <Award className="w-4 h-4 text-amber-600 shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const innerContent = (
    <div className="w-full bg-white rounded-3xl border border-sky-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header Ledger: Subject + Points + Coins + Stars */}
      <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-emerald-700 via-sky-700 to-blue-950 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
            Kelas 2 · Petualangan Desa Ceria (9 Mata Pelajaran)
          </p>
          <h2 className="font-display text-lg sm:text-xl font-extrabold">
            {subjectMeta.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-extrabold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Poin: {simProg.points}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-extrabold flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            <span>Koin: {progress.coins}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-extrabold flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Bintang: {simProg.totalStars}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel belajar"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Subject Switcher + Religion / Mulok Region Selectors */}
      <div className="px-4 sm:px-6 py-3 bg-sky-50/70 border-b border-sky-200 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {gradeSubjects.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                setSubjectId(subj.id);
                onSelectActiveSubject?.(subj.id);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                subjectId === subj.id
                  ? 'bg-blue-950 text-white shadow'
                  : 'bg-white border border-sky-200 text-blue-950 hover:bg-sky-100'
              }`}
            >
              {subj.shortName}
            </button>
          ))}
        </div>

        {(subjectId === 'agama' || subjectId === 'muatan-lokal' || onToggleEnglish) && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {subjectId === 'agama' && onSelectReligion && (
              <label className="flex items-center gap-1.5 font-bold text-slate-700">
                <span>Agama:</span>
                <select
                  value={progress.religion}
                  onChange={(e) => onSelectReligion(e.target.value as ReligionId)}
                  className="px-2.5 py-1.5 rounded-lg border border-teal-300 bg-white font-extrabold text-slate-900 cursor-pointer"
                >
                  {RELIGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {subjectId === 'muatan-lokal' && onSelectLocalRegion && (
              <label className="flex items-center gap-1.5 font-bold text-slate-700">
                <span>Budaya Daerah:</span>
                <select
                  value={progress.localRegion}
                  onChange={(e) => onSelectLocalRegion(e.target.value as LocalRegionId)}
                  className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white font-extrabold text-slate-900 cursor-pointer"
                >
                  {LOCAL_REGIONS.map((lr) => (
                    <option key={lr.id} value={lr.id}>
                      {lr.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
      </div>

      {toastMsg && (
        <div className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs">
          {toastMsg}
        </div>
      )}

      {/* Main Workspace */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-y-auto">
        {/* Left Sidebar: Semester 1 & Semester 2 Timeline */}
        <div className="lg:col-span-4 space-y-5">
          {renderTimelineList(1)}
          {renderTimelineList(2)}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-8">
          {view.kind === 'overview' && activeChapter && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-[11px] font-extrabold text-blue-950">
                    Semester {activeChapter.semester ?? 1} · Bab {activeChapter.chapterNumber}
                  </span>
                  {onLaunchWorld && (
                    <button
                      type="button"
                      onClick={() => onLaunchWorld(subjectId, activeChapter.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" /> Jelajahi Area 3D Mapel Ini
                    </button>
                  )}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-blue-950">
                  {activeChapter.title}
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {activeChapter.tujuanPembelajaran.join(' ')}
                </p>
              </div>

              {/* 3 Submateri Cards */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
                  Submateri di Dalam Bab Ini ({activeChapter.submateri?.length ?? 0} Submateri)
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {(activeChapter.submateri ?? []).map((sub, idx) => {
                    const studied = simProg.studiedSubmateriIds.includes(sub.id);
                    const done = simProg.completedSubmateriIds.includes(sub.id);
                    const missionDone = simProg.completedMissions.includes(
                      sub.interactiveMission.milestoneId
                    );
                    return (
                      <div
                        key={sub.id}
                        className="p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-sky-300 transition-colors flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[11px] font-extrabold">
                              Submateri {sub.order}
                            </span>
                            {done ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                                Tuntas ⭐
                              </span>
                            ) : studied ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                                Sedang Dipelajari
                              </span>
                            ) : null}
                            {missionDone && (
                              <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[11px] font-extrabold">
                                Misi Selesai
                              </span>
                            )}
                          </div>
                          <p className="font-extrabold text-sm text-slate-900">{sub.title}</p>
                          <p className="text-xs text-slate-600">
                            {sub.materiSteps.length} Tahap Materi · {sub.contohNyata.length} Contoh Nyata · {sub.practiceQuestions.length} Soal Latihan
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenSubmateri(activeChapter, idx)}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Mulai Submateri</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Evaluasi Bab Card */}
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="font-display text-sm font-extrabold text-amber-950 flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-amber-700" />
                    <span>Evaluasi Bab {activeChapter.chapterNumber} ({activeChapter.evaluasiBabQuestions?.length ?? 15} Soal)</span>
                  </p>
                  <p className="text-xs text-amber-900">
                    Menguji penguasaan seluruh submateri di bab ini. Nilai minimal 70% untuk lulus & membuka langkah berikutnya!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView({ kind: 'eval-bab', chapter: activeChapter })}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer shrink-0 shadow"
                >
                  Mulai Evaluasi Bab
                </button>
              </div>
            </div>
          )}

          {/* SUBMATERI 4-STAGE STEPPER */}
          {view.kind === 'submateri' && (() => {
            const sub = view.chapter.submateri?.[view.subIndex];
            if (!sub) return null;
            const missionDone = simProg.completedMissions.includes(
              sub.interactiveMission.milestoneId
            );

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setView({ kind: 'overview' })}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Daftar Submateri
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'materi', label: '1. Materi' },
                        { id: 'contoh', label: '2. Contoh' },
                        { id: 'misi', label: '3. Misi Desa' },
                        { id: 'latihan', label: '4. Latihan Soal' },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setView({ ...view, stage: st.id })}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                          view.stage === st.id
                            ? 'bg-blue-950 text-white'
                            : 'bg-sky-50 border border-sky-200 text-blue-950'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* TAHAP 1: PENJELASAN MATERI (NO QUESTIONS SHOWN) */}
                {view.stage === 'materi' && (() => {
                  const step = sub.materiSteps[view.materiStepIdx] ?? sub.materiSteps[0];
                  return (
                    <div className="p-5 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-4">
                      <div className="flex items-center justify-between text-xs font-extrabold text-sky-800">
                        <span>Tahap 1 · Penjelasan Materi ({view.materiStepIdx + 1}/{sub.materiSteps.length})</span>
                        <span>{sub.title}</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-sky-200 flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-2xl shrink-0">
                          {step.visualEmoji}
                        </div>
                        <div className="space-y-1.5">
                          <h4 className="font-display text-base font-extrabold text-blue-950">
                            {step.title}
                          </h4>
                          <p className="text-sm text-slate-800 leading-relaxed">{step.body}</p>
                          <p className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg inline-block">
                            Poin Penting: {step.highlight}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          disabled={view.materiStepIdx === 0}
                          onClick={() =>
                            setView({
                              ...view,
                              materiStepIdx: Math.max(0, view.materiStepIdx - 1),
                            })
                          }
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-extrabold disabled:opacity-40 cursor-pointer"
                        >
                          Kembali
                        </button>
                        {view.materiStepIdx < sub.materiSteps.length - 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setView({ ...view, materiStepIdx: view.materiStepIdx + 1 })
                            }
                            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-950 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Lanjut</span> <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setView({ ...view, stage: 'contoh' })}
                            className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Lihat Contoh Nyata</span> <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* TAHAP 2: CONTOH NYATA */}
                {view.stage === 'contoh' && (
                  <div className="p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-4">
                    <h4 className="font-display text-base font-extrabold text-amber-950">
                      Tahap 2 · Contoh Nyata ({sub.title})
                    </h4>
                    <div className="space-y-3">
                      {sub.contohNyata.map((ex, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white border border-amber-200 space-y-2">
                          <p className="font-extrabold text-sm text-slate-900">{ex.title}</p>
                          <p className="text-sm text-slate-700 leading-relaxed">{ex.story}</p>
                          <div className="p-2.5 rounded-xl bg-amber-50 font-mono text-xs font-extrabold text-amber-950">
                            {ex.visualDemo}
                          </div>
                          <p className="text-xs font-bold text-emerald-800">
                            Kesimpulan: {ex.conclusion}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between">
                      <button
                        type="button"
                        onClick={() => setView({ ...view, stage: 'materi', materiStepIdx: sub.materiSteps.length - 1 })}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-extrabold cursor-pointer"
                      >
                        Kembali ke Materi
                      </button>
                      <button
                        type="button"
                        onClick={() => setView({ ...view, stage: 'misi' })}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-950 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Lanjut ke Misi Praktik</span> <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAHAP 3: MISI / AKTIVITAS NYATA */}
                {view.stage === 'misi' && (
                  <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-4">
                    <div className="flex items-start gap-3">
                      <Target className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-extrabold uppercase text-emerald-800">
                          Tahap 3 · Aktivitas & Misi Nyata Desa Ceria
                        </p>
                        <h4 className="font-display text-lg font-extrabold text-slate-900">
                          {sub.interactiveMission.title}
                        </h4>
                        <p className="text-xs font-bold text-slate-700">
                          Pembimbing: {sub.interactiveMission.npcName} ({sub.interactiveMission.npcRole}) · {sub.interactiveMission.locationLabel}
                        </p>
                      </div>
                    </div>
                    <p className="p-3.5 rounded-xl bg-white border border-emerald-200 text-sm text-slate-800">
                      {sub.interactiveMission.instruction}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setView({ ...view, stage: 'contoh' })}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-extrabold cursor-pointer"
                      >
                        Kembali
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCompleteMission(
                              sub.interactiveMission.milestoneId,
                              sub.interactiveMission.rewardCoins,
                              sub.interactiveMission.npcName
                            )
                          }
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                            missionDone
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow'
                          }`}
                        >
                          {missionDone
                            ? 'Misi Tercatat Selesai ✓'
                            : `Selesaikan Misi (+${sub.interactiveMission.rewardCoins} Koin & ⭐)`}
                        </button>
                        <button
                          type="button"
                          onClick={() => setView({ ...view, stage: 'latihan' })}
                          className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-950 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Mulai Latihan Soal</span> <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAHAP 4: LATIHAN SOAL TERPISAH */}
                {view.stage === 'latihan' && (
                  <Grade2QuestionRunner
                    subjectId={subjectId}
                    subjectName={subjectMeta.name}
                    babTitle={view.chapter.title}
                    submateriTitle={sub.title}
                    questions={sub.practiceQuestions}
                    onLedgerUpdate={() => setSimProg(loadGrade2SimProgress())}
                    onComplete={(summary) =>
                      handleSubmateriQuizComplete(view.chapter, view.subIndex, summary)
                    }
                    onExit={() => setView({ kind: 'overview' })}
                  />
                )}
              </div>
            );
          })()}

          {/* EVALUASI BAB */}
          {view.kind === 'eval-bab' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setView({ kind: 'overview' })}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-extrabold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali ke Bab
                </button>
                <span className="text-xs font-extrabold text-amber-800">
                  Evaluasi Bab {view.chapter.chapterNumber}
                </span>
              </div>
              <Grade2QuestionRunner
                subjectId={subjectId}
                subjectName={subjectMeta.name}
                babTitle={view.chapter.title}
                submateriTitle="Evaluasi Pemahaman Seluruh Bab"
                questions={view.chapter.evaluasiBabQuestions ?? view.chapter.questions}
                onLedgerUpdate={() => setSimProg(loadGrade2SimProgress())}
                onComplete={(summary) => handleBabEvalComplete(view.chapter, summary)}
                onExit={() => setView({ kind: 'overview' })}
              />
            </div>
          )}

          {/* SEMESTER EXAMS (PTS1, PAS1, PTS2, PAT2) */}
          {view.kind === 'semester-exam' && (() => {
            const examQs = getGrade2SemesterExamQuestions(
              chapters,
              view.examKind,
              progress.religion,
              progress.localRegion
            );
            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setView({ kind: 'overview' })}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-extrabold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Kembali ke Ringkasan Mapel
                  </button>
                  <span className="text-xs font-extrabold text-amber-800">{view.title}</span>
                </div>
                <Grade2QuestionRunner
                  subjectId={subjectId}
                  subjectName={subjectMeta.name}
                  babTitle={view.title}
                  submateriTitle={`Ujian Resmi (${examQs.length} Soal)`}
                  questions={examQs}
                  onLedgerUpdate={() => setSimProg(loadGrade2SimProgress())}
                  onComplete={(summary) =>
                    handleSemesterExamComplete(view.examId, view.title, summary)
                  }
                  onExit={() => setView({ kind: 'overview' })}
                />
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );

  if (mode === 'embedded') {
    return innerContent;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-3xl">
        {innerContent}
      </div>
    </div>
  );
}
