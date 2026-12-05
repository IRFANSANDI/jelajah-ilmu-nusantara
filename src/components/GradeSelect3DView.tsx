import { ArrowLeft, ArrowRight, GraduationCap, MapPin, Users } from 'lucide-react';
import { ASSETS } from '../data/worlds';
import {
  getGradeCompletedCount,
  PlayerProgress3D,
  WORLD_THEMES,
} from '../game3d/curriculumData';
import { GradeNumber } from '../game3d/inventoryData';
import { ResilientImage } from './ResilientImage';

interface GradeSelect3DViewProps {
  progress: PlayerProgress3D;
  onSelectGrade: (grade: GradeNumber) => void;
  onBack: () => void;
}

const GRADE_VISUALS: Record<
  GradeNumber,
  {
    accentBg: string;
    cardBorder: string;
    tagText: string;
    imageSrc: string;
    scrimClass: string;
    subThemeLabel: string;
  }
> = {
  1: {
    accentBg: 'bg-sky-500',
    cardBorder: 'border-sky-200 hover:border-sky-400',
    tagText: 'text-sky-700',
    imageSrc: ASSETS.heroBanner,
    scrimClass: 'from-sky-950/90 via-sky-900/35 to-transparent',
    subThemeLabel: 'Negeri Pelangi · Awal Ilmu',
  },
  2: {
    accentBg: 'bg-amber-500',
    cardBorder: 'border-amber-200 hover:border-amber-400',
    tagText: 'text-amber-700',
    imageSrc: ASSETS.heroNusantara,
    scrimClass: 'from-amber-950/90 via-amber-900/35 to-transparent',
    subThemeLabel: 'Desa Ceria · Gotong Royong',
  },
  3: {
    accentBg: 'bg-sky-700',
    cardBorder: 'border-sky-200 hover:border-teal-500',
    tagText: 'text-teal-700',
    imageSrc: ASSETS.backdropForest,
    scrimClass: 'from-blue-950/90 via-teal-900/35 to-transparent',
    subThemeLabel: 'Rimba Zamrud · Candi Ilmu',
  },
  4: {
    accentBg: 'bg-cyan-600',
    cardBorder: 'border-cyan-200 hover:border-cyan-400',
    tagText: 'text-cyan-700',
    imageSrc: ASSETS.backdropArchipelago,
    scrimClass: 'from-blue-950/90 via-cyan-900/35 to-transparent',
    subThemeLabel: 'Kepulauan Teka-Teki · Logika',
  },
  5: {
    accentBg: 'bg-violet-600',
    cardBorder: 'border-violet-200 hover:border-violet-400',
    tagText: 'text-violet-700',
    imageSrc: ASSETS.heroBanner,
    scrimClass: 'from-violet-950/90 via-blue-900/40 to-transparent',
    subThemeLabel: 'Kampus Sains · Observatorium',
  },
  6: {
    accentBg: 'bg-blue-800',
    cardBorder: 'border-blue-200 hover:border-amber-500',
    tagText: 'text-blue-800',
    imageSrc: ASSETS.heroNusantara,
    scrimClass: 'from-blue-950/90 via-amber-900/35 to-transparent',
    subThemeLabel: 'Benteng Emas · Penjaga Ilmu',
  },
};

export function GradeSelect3DView({
  progress,
  onSelectGrade,
  onBack,
}: GradeSelect3DViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Page Header with Back Navigation */}
      <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Kembali</span>
            </button>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-blue-950 flex items-center gap-2">
              <GraduationCap className="w-7 h-7 text-sky-600 shrink-0" />
              <span>Pilih Kelas (Kelas 1 – 6 SD)</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Pilih kelas untuk membuka halaman pilihan Bab 1 sampai Bab 6 dan memulai petualangan dunia 3D sesuai jenjangmu.
          </p>
        </div>
      </div>

      {/* Dedicated Kelas 1 - 6 World Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {([1, 2, 3, 4, 5, 6] as GradeNumber[]).map((grade) => {
          const world = WORLD_THEMES[grade];
          const done = getGradeCompletedCount(progress, grade);
          const isCurrent = progress.activeGrade === grade;
          const visual = GRADE_VISUALS[grade];
          const pct = Math.round((done / 6) * 100);

          return (
            <button
              key={grade}
              type="button"
              onClick={() => onSelectGrade(grade)}
              className={`rounded-3xl bg-white border text-left overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between group ${
                isCurrent
                  ? 'border-sky-500 ring-2 ring-sky-400/35'
                  : visual.cardBorder
              }`}
            >
              {/* Class World Illustration Header */}
              <div>
                <div className="relative aspect-[16/9] bg-sky-800 overflow-hidden">
                  <ResilientImage
                    src={visual.imageSrc}
                    alt={`Ilustrasi ${world.worldName} Kelas ${grade} SD`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackLabel={`Kelas ${grade} · ${world.worldName}`}
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${visual.scrimClass}`}
                  />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-xl text-white text-xs font-extrabold shadow-sm ${visual.accentBg}`}
                    >
                      Kelas {grade} SD
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-blue-950/85 text-amber-300 font-mono text-xs font-extrabold tabular-nums">
                      {done}/6 Bab
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <p className="text-[11px] font-bold text-amber-300 truncate">
                      {visual.subThemeLabel}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                      {world.worldName}
                    </h3>
                  </div>
                </div>

                {/* World Identity & Details */}
                <div className="p-5 space-y-3">
                  <p className={`text-xs font-extrabold ${visual.tagText}`}>
                    {world.tagline}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {world.description}
                  </p>

                  <div className="space-y-1.5 pt-1 text-[11px] font-semibold text-slate-600">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-blue-950">Dunia:</strong>{' '}
                        {world.architectureTitle}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <Users className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-blue-950">Karakter & Pemandu:</strong>{' '}
                        {world.heroRoleName.split('·')[0].trim()} · {world.npcs.map((n) => n.name).join(', ')}
                      </span>
                    </p>
                  </div>

                  {/* Progress Track */}
                  <div className="pt-1 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>Progres Bab</span>
                      <span className="font-mono text-blue-950 tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-sky-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${visual.accentBg}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="px-5 pb-5">
                <div
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors ${
                    isCurrent
                      ? 'bg-orange-500 group-hover:bg-orange-600 text-white shadow-sm'
                      : 'bg-blue-950 group-hover:bg-blue-900 text-white'
                  }`}
                >
                  <span>Pilih Kelas {grade} & Lihat Bab</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
