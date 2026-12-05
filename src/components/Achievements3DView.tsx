import { CheckCircle2, Compass, Lock, Star, TrendingUp, Trophy } from 'lucide-react';
import { PlayerProgress3D } from '../game3d/curriculumData';
import { GRADE1_OPEN_WORLD_REGIONS } from '../game3d/grade1SubjectWorlds';
import { ACHIEVEMENTS } from '../game3d/inventoryData';
import { computeTotalStars } from '../game3d/progressStats';

interface Achievements3DViewProps {
  progress: PlayerProgress3D;
  embedded?: boolean;
}

export function Achievements3DView({
  progress,
  embedded = false,
}: Achievements3DViewProps) {
  const unlockedCount = progress.unlockedAchievements.length;
  const discoveredCount = (progress.discoveredRegions ?? ['desa-ceria']).length;
  const interiorsCount = (progress.visitedInteriors ?? []).length;
  const masteredCount = (progress.masteredSkills ?? []).length;
  const practiceCount = (progress.needsPracticeSkills ?? []).length;
  const totalStars = computeTotalStars(progress);

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6'
      }
    >
      <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-blue-950 flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-500 shrink-0" />
            <span>Prestasi Petualang Cerdas</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Setiap pencapaian yang terbuka memberikan bonus Koin Ilmu dan tercatat permanen di profilmu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-amber-100 border border-amber-300 text-amber-900 font-mono text-sm font-extrabold flex items-center gap-1.5 tabular-nums">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
            <span>{totalStars} Bintang</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-sky-100 border border-sky-300 text-blue-950 font-mono text-sm font-extrabold tabular-nums">
            {unlockedCount} / {ACHIEVEMENTS.length} Terbuka
          </div>
        </div>
      </div>

      {/* Exploration & Skill Mastery Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-sky-200 p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-blue-950">
                Eksplorasi Dunia Terbuka Kelas 1
              </p>
              <p className="text-[11px] text-slate-600">
                {discoveredCount}/{GRADE1_OPEN_WORLD_REGIONS.length} Kawasan dijelajahi ·{' '}
                {interiorsCount}/{GRADE1_OPEN_WORLD_REGIONS.length} Ruangan dimasuki
              </p>
            </div>
          </div>
          <span className="font-mono text-sm font-extrabold text-sky-700 shrink-0 tabular-nums">
            {discoveredCount}/{GRADE1_OPEN_WORLD_REGIONS.length}
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-sky-200 p-4 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-blue-950">
                Catatan Penguasaan Keterampilan
              </p>
              <p className="text-[11px] text-slate-600">
                {masteredCount} dikuasai · {practiceCount} perlu latihan tambahan
              </p>
            </div>
          </div>
          <span className="font-mono text-sm font-extrabold text-violet-700 shrink-0 tabular-nums">
            {masteredCount} ✓
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = progress.unlockedAchievements.includes(ach.id);
          return (
            <div
              key={ach.id}
              className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                unlocked
                  ? 'bg-white border-amber-400 ring-2 ring-amber-300/30'
                  : 'bg-slate-50 border-slate-200 opacity-85'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-md text-white text-[11px] font-extrabold"
                    style={{ backgroundColor: ach.accentHex }}
                  >
                    +{ach.rewardCoins} Koin Bonus
                  </span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
                      <CheckCircle2 className="w-4 h-4 text-amber-500" />
                      Tercapai
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      Belum
                    </span>
                  )}
                </div>

                <h3 className="font-display text-lg font-extrabold text-blue-950">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="pt-2 border-t border-sky-100 text-[11px] font-bold text-slate-500">
                Syarat: {ach.requirementLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
