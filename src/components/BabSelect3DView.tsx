import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ASSETS } from '../data/worlds';
import { getSubjectChapters, getSubjectExamId } from '../game3d/curriculum';
import {
  BabOrder,
  getBabsByGrade,
  getGradeCompletedCount,
  isBabUnlocked,
  PlayerProgress3D,
  WORLD_THEMES,
} from '../game3d/curriculumData';
import { getSubjectsForGrade, GradeNumber, SUBJECTS } from '../game3d/inventoryData';
import { ResilientImage } from './ResilientImage';

interface BabSelect3DViewProps {
  grade: GradeNumber;
  progress: PlayerProgress3D;
  onSelectAndPlayBab: (grade: GradeNumber, babOrder: BabOrder) => void;
  onBack: () => void;
  onTriggerGradeUp?: (fromGrade: GradeNumber) => void;
}

const GRADE_BANNER_IMAGE: Record<GradeNumber, string> = {
  1: ASSETS.heroBanner,
  2: ASSETS.heroNusantara,
  3: ASSETS.backdropForest,
  4: ASSETS.backdropArchipelago,
  5: ASSETS.heroBanner,
  6: ASSETS.heroNusantara,
};

const GRADE_BADGE_BG: Record<GradeNumber, string> = {
  1: 'bg-sky-500',
  2: 'bg-amber-500',
  3: 'bg-sky-700',
  4: 'bg-cyan-600',
  5: 'bg-violet-600',
  6: 'bg-blue-800',
};

export function BabSelect3DView({
  grade,
  progress,
  onSelectAndPlayBab,
  onBack,
  onTriggerGradeUp,
}: BabSelect3DViewProps) {
  const world = WORLD_THEMES[grade];
  const babs = getBabsByGrade(grade);
  const doneCount = getGradeCompletedCount(progress, grade);
  const subjects = getSubjectsForGrade(grade, progress.englishEnabled);
  const hasPassedExamInGrade = subjects.some((s) =>
    progress.completedSubjectExams.includes(
      getSubjectExamId(grade, s.id, progress.religion)
    )
  );
  const progressPct = Math.round((doneCount / 6) * 100);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Top Bar with Back Button + Selected Class Header */}
      <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Kembali</span>
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                Menu Pilih Bab · Kelas {grade} SD
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-extrabold text-blue-950 truncate">
                {world.worldName}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-blue-950 font-mono tabular-nums">
              {doneCount}/6 Bab Tuntas ({progressPct}%)
            </div>
            {hasPassedExamInGrade && onTriggerGradeUp && (
              <button
                type="button"
                onClick={() => onTriggerGradeUp(grade)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-blue-950 font-extrabold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {grade < 6 ? `Naik Kelas ${grade + 1}` : 'Wisuda SD'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Selected Class Identity Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-4 border-t border-sky-100">
          <div className="md:col-span-4 relative rounded-2xl overflow-hidden aspect-[16/9] bg-sky-800 border border-sky-200">
            <ResilientImage
              src={GRADE_BANNER_IMAGE[grade]}
              alt={`Dunia ${world.worldName}`}
              className="w-full h-full object-cover"
              fallbackLabel={world.worldName}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-blue-950/25 to-transparent" />
            <span
              className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-white text-[11px] font-extrabold ${GRADE_BADGE_BG[grade]}`}
            >
              Kelas {grade} SD
            </span>
          </div>

          <div className="md:col-span-8 space-y-2.5">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {world.worldIntroStory}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-orange-500 shrink-0" />
                <span>
                  <strong className="text-blue-950">Peran:</strong>{' '}
                  {world.heroRoleName}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  <strong className="text-blue-950">Pemandu NPC:</strong>{' '}
                  {world.npcs.map((n) => n.name).join(', ')}
                </span>
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-sky-100 overflow-hidden max-w-md">
              <div
                className={`h-full rounded-full transition-all ${GRADE_BADGE_BG[grade]}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bab 1 - Bab 6 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {babs.map((bab) => {
          const unlocked = isBabUnlocked(progress, grade, bab.babOrder);
          const completed = progress.completedBabs.includes(bab.id);
          const bestScore = progress.babScores[bab.id] ?? 0;
          const isActive =
            progress.activeGrade === grade && progress.activeBab === bab.babOrder;
          const mentor = world.npcs.find((n) => n.id === bab.mentorNpcId);
          const subjectLabels = bab.subjectsCovered
            .map((sid) => SUBJECTS.find((s) => s.id === sid)?.shortName ?? sid)
            .join(' · ');

          // Quick count of subject chapters available in this grade for clarity
          const firstSubjectCount = getSubjectChapters(
            grade,
            bab.subjectsCovered[0] ?? 'bahasa-indonesia',
            progress.religion
          ).length;
          void firstSubjectCount;

          return (
            <div
              key={bab.id}
              className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                !unlocked
                  ? 'bg-slate-50 border-slate-200 opacity-85'
                  : isActive
                  ? 'bg-sky-50/80 border-sky-500 ring-2 ring-sky-400/30 shadow-sm'
                  : 'bg-white border-sky-200 hover:border-sky-400 shadow-xs'
              }`}
            >
              <div className="space-y-3">
                {/* Bab Header Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-700">
                    BAB {bab.babOrder}
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
                      <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                      Selesai · Skor {bestScore}
                    </span>
                  ) : unlocked ? (
                    <span className="text-xs font-extrabold text-sky-700">
                      Terbuka
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      Terkunci
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-blue-950 leading-snug">
                    {bab.title.replace(/^Bab \d+:\s*/, '')}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {bab.subtitle}
                  </p>
                </div>

                <div className="space-y-1 text-[11px] font-semibold text-slate-600 pt-1">
                  <p className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span className="truncate">{subjectLabels}</span>
                  </p>
                  {mentor && (
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                      <span>Pemandu: {mentor.name}</span>
                    </p>
                  )}
                  <p className="text-amber-700 font-bold">
                    Hadiah: +{bab.rewardCoins} Koin · +{bab.rewardXp} XP ·{' '}
                    {bab.rewardItemName}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-sky-100">
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onSelectAndPlayBab(grade, bab.babOrder)}
                    className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm'
                        : 'bg-blue-950 hover:bg-blue-900 text-white'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>
                      {completed
                        ? `Ulangi Misi Bab ${bab.babOrder}`
                        : `Mulai Misi Bab ${bab.babOrder}`}
                    </span>
                  </button>
                ) : (
                  <div className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center gap-1.5 text-center">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Selesaikan Bab {bab.babOrder - 1} untuk membuka</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
