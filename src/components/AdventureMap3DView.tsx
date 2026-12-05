import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  DoorOpen,
  Gamepad2,
  Lock,
  MapPin,
  Play,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  BabOrder,
  getBabsByGrade,
  getGradeCompletedCount,
  isBabUnlocked,
  PlayerProgress3D,
  WORLD_THEMES,
} from '../game3d/curriculumData';
import {
  getGrade1RegionProgress,
  GRADE1_CORE_REGION_ORDER,
  GRADE1_OPEN_WORLD_REGIONS,
} from '../game3d/grade1SubjectWorlds';
import { GRADE2_OPEN_WORLD_REGIONS } from '../game3d/grade2SubjectWorlds';
import { GRADE3_LOCATIONS } from '../game3d/grade3World';
import { GRADE4_LOCATIONS } from '../game3d/grade4World';
import { GRADE5_LOCATIONS } from '../game3d/grade5World';
import { GRADE6_LOCATIONS } from '../game3d/grade6World';
import {
  getPlaygroundAnchor,
  getRoadCenterZ,
  isInDeepWater,
} from '../game3d/terrain';
import { GradeNumber, SubjectId } from '../game3d/inventoryData';

interface AdventureMap3DViewProps {
  progress: PlayerProgress3D;
  onLaunchWorld: (
    grade: GradeNumber,
    babOrder: BabOrder,
    subjectId?: SubjectId,
    chapterId?: string,
    regionId?: string | null
  ) => void;
  onBack?: () => void;
}

const ISLAND_BADGE_COLORS: Record<GradeNumber, string> = {
  1: 'bg-sky-500',
  2: 'bg-amber-500',
  3: 'bg-emerald-600',
  4: 'bg-cyan-600',
  5: 'bg-violet-600',
  6: 'bg-blue-800',
};

export function AdventureMap3DView({
  progress,
  onLaunchWorld,
  onBack,
}: AdventureMap3DViewProps) {
  const [focusedGrade, setFocusedGrade] = useState<GradeNumber>(progress.activeGrade);

  const discoveredRegions = progress.discoveredRegions ?? ['desa-ceria'];
  const visitedInteriors = progress.visitedInteriors ?? [];
  const g1Prog = getGrade1RegionProgress(progress.grade1CompletedRegions ?? []);
  const g1CoreRegions = GRADE1_CORE_REGION_ORDER.map(
    (id) => GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === id)!
  );
  const tamanBermainReg = GRADE1_OPEN_WORLD_REGIONS.find(
    (r) => r.id === 'taman-bermain'
  );
  const totalPlaygroundStars = Object.values(
    progress.grade1PlaygroundStars ?? {}
  ).reduce((sum, s) => sum + s, 0);

  const world = WORLD_THEMES[focusedGrade];
  const babs = getBabsByGrade(focusedGrade);
  const doneCount = getGradeCompletedCount(progress, focusedGrade);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Kembali</span>
            </button>
          )}
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-blue-950 flex items-center gap-2.5">
            <Compass className="w-7 h-7 text-sky-600 shrink-0" />
            <span>Peta Petualangan 6 Dunia Belajar</span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Pilih pulau kelas di rute peta di bawah untuk melihat jalur kawasan, lokasi misi, pemandu NPC, dan Taman Bermain Ceria.
        </p>
      </div>

      {/* Interactive Visual Island Route Navigator */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-900 text-white p-5 sm:p-6 shadow-lg border border-sky-300/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Rute Kepulauan Petualangan Kelas 1 – 6</span>
          </p>
          <span className="text-xs font-bold text-sky-100">
            Ketuk salah satu pulau untuk melihat detail lokasi & misi
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {([1, 2, 3, 4, 5, 6] as GradeNumber[]).map((grade) => {
            const w = WORLD_THEMES[grade];
            const done = getGradeCompletedCount(progress, grade);
            const isSelected = focusedGrade === grade;
            const isActiveGrade = progress.activeGrade === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setFocusedGrade(grade)}
                className={`min-h-[104px] p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white text-blue-950 border-amber-300 shadow-xl ring-2 ring-amber-300'
                    : 'bg-blue-950/55 hover:bg-blue-950/75 text-white border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white ${ISLAND_BADGE_COLORS[grade]}`}
                  >
                    Pulau {grade}
                  </span>
                  <span
                    className={`font-mono text-xs font-extrabold tabular-nums ${
                      isSelected ? 'text-orange-600' : 'text-amber-300'
                    }`}
                  >
                    {done}/6
                  </span>
                </div>

                <div>
                  <p className="font-display text-xs sm:text-sm font-extrabold leading-snug line-clamp-2">
                    {w.worldName}
                  </p>
                  {isActiveGrade && (
                    <p
                      className={`text-[10px] font-extrabold mt-0.5 ${
                        isSelected ? 'text-violet-700' : 'text-sky-200'
                      }`}
                    >
                      Posisi Aktif ★
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Focused Island Map Detail Card */}
      <section className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`px-3 py-1 rounded-lg text-white text-xs font-extrabold ${ISLAND_BADGE_COLORS[focusedGrade]}`}
              >
                Pulau Kelas {focusedGrade} SD
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                {world.landmarkLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                {world.npcs.map((n) => n.name).join(', ')}
              </span>
            </div>

            <h3 className="font-display text-2xl font-extrabold text-blue-950">
              {world.worldName}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl">
              {world.description}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <span className="font-mono text-sm font-extrabold text-violet-700 tabular-nums">
              {doneCount}/6 Bab Tuntas
            </span>
            {(focusedGrade === 1 || focusedGrade === 2) && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-3 py-1 rounded-lg">
                <DoorOpen className="w-3.5 h-3.5 shrink-0" />
                {focusedGrade === 1
                  ? `${g1Prog.completedSet.size}/7 Kawasan Tuntas · ${visitedInteriors.length} Ruangan`
                  : `${GRADE2_OPEN_WORLD_REGIONS.length} Kawasan Open World · ${visitedInteriors.length} Ruangan`}
              </span>
            )}
            <button
              type="button"
              onClick={() => onLaunchWorld(focusedGrade, progress.activeGrade === focusedGrade ? progress.activeBab : 1)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>Jelajahi {world.worldName}</span>
            </button>
          </div>
        </div>

        {/* Visual Island Silhouette & Main Trail Map */}
        {(() => {
          const roadPts: string[] = [];
          for (let x = -124; x <= 124; x += 6) {
            roadPts.push(`${x.toFixed(1)},${getRoadCenterZ(x, focusedGrade).toFixed(1)}`);
          }
          const pg = getPlaygroundAnchor(focusedGrade);
          const pgRoadZ = getRoadCenterZ(pg.x, focusedGrade);
          const islandCells: Array<{ x: number; z: number; water: boolean }> = [];
          for (let gx = -148; gx <= 148; gx += 8) {
            for (let gz = -66; gz <= 66; gz += 8) {
              const deep = isInDeepWater(gx, gz, focusedGrade, true);
              if (!deep) islandCells.push({ x: gx, z: gz, water: false });
            }
          }
          const mapPins =
            focusedGrade === 1
              ? g1CoreRegions.map((r) => ({ x: r.spawnX, z: r.spawnZ, label: `${r.orderNumber}` }))
              : focusedGrade === 2
              ? GRADE2_OPEN_WORLD_REGIONS.map((r, i) => ({ x: r.spawnX, z: r.spawnZ, label: `${i + 1}` }))
              : (focusedGrade === 3
                  ? GRADE3_LOCATIONS
                  : focusedGrade === 4
                  ? GRADE4_LOCATIONS
                  : focusedGrade === 5
                  ? GRADE5_LOCATIONS
                  : GRADE6_LOCATIONS
                ).map((l) => ({ x: l.x, z: l.z, label: `${l.bab}` }));
          return (
            <div className="rounded-2xl bg-sky-900/95 border border-sky-300/40 p-3 sm:p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-sky-100">
                <span>Peta Topografi Pulau Kelas {focusedGrade} · Jalan Utama & Pusat Aktivitas</span>
                <span className="text-amber-300">
                  {focusedGrade === 1
                    ? 'Jalur Lurus 7 Kawasan'
                    : focusedGrade === 4
                    ? 'Kepulauan Kembar & Jembatan Mekanik'
                    : 'Jalur Berkelok 8 Lokasi'}
                </span>
              </div>
              <svg
                viewBox="-156 -72 312 144"
                className="w-full h-36 sm:h-44 rounded-xl bg-gradient-to-b from-sky-700 to-blue-900 border border-sky-400/30"
                role="img"
                aria-label={`Peta pulau Kelas ${focusedGrade}`}
              >
                {islandCells.map((c, idx) => (
                  <rect
                    key={idx}
                    x={c.x - 4.2}
                    y={c.z - 4.2}
                    width={8.4}
                    height={8.4}
                    rx={2.5}
                    fill={
                      focusedGrade === 3
                        ? '#15803d'
                        : focusedGrade === 4
                        ? '#0f766e'
                        : focusedGrade === 5
                        ? '#1d4ed8'
                        : focusedGrade === 6
                        ? '#7c2d12'
                        : '#22c55e'
                    }
                    opacity={0.92}
                  />
                ))}
                {/* Playground Spur */}
                <line
                  x1={pg.x}
                  y1={pgRoadZ}
                  x2={pg.x}
                  y2={pg.z}
                  stroke="#fde047"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
                {/* Main Adventure Road */}
                <polyline
                  points={roadPts.join(' ')}
                  fill="none"
                  stroke="#fef3c7"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Playground Hub Marker */}
                <circle cx={pg.x} cy={pg.z} r={5.2} fill="#a855f7" stroke="#fef08a" strokeWidth={1.6} />
                <text
                  x={pg.x}
                  y={pg.z + 1.8}
                  textAnchor="middle"
                  fontSize="5.2"
                  fontWeight="bold"
                  fill="#ffffff"
                >
                  ★
                </text>
                {/* Bab / Region Pins */}
                {mapPins.map((p) => (
                  <g key={p.label}>
                    <circle cx={p.x} cy={p.z} r={4.6} fill="#ea580c" stroke="#ffffff" strokeWidth={1.3} />
                    <text
                      x={p.x}
                      y={p.z + 1.6}
                      textAnchor="middle"
                      fontSize="4.8"
                      fontWeight="bold"
                      fill="#ffffff"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          );
        })()}

        {/* Grade 1: Straight Main Road 7-Region Trail + Taman Bermain Ceria */}
        {focusedGrade === 1 && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950">
                    Jalur Jalan Utama Lurus · 7 Kawasan Negeri Pelangi
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Berjalan dari Desa Ceria hingga Kerajaan Ilmu. Tujuan berikutnya:{' '}
                    <strong className="text-orange-600">{g1Prog.nextTargetRegion.name}</strong>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {g1CoreRegions.map((reg, idx) => {
                  const completed = g1Prog.completedSet.has(reg.id);
                  const unlocked = g1Prog.unlockedSet.has(reg.id);
                  const isActiveTarget = !completed && g1Prog.activeRegionId === reg.id;
                  const prevReg = idx > 0 ? g1CoreRegions[idx - 1] : null;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() =>
                        onLaunchWorld(
                          1,
                          1,
                          reg.relatedSubjects[0],
                          undefined,
                          reg.id
                        )
                      }
                      className={`min-h-[118px] p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                        completed
                          ? 'bg-amber-50/70 border-amber-300 hover:border-amber-500 cursor-pointer shadow-xs'
                          : isActiveTarget
                          ? 'bg-white border-orange-400 ring-2 ring-orange-300/40 hover:border-orange-500 cursor-pointer shadow-sm'
                          : unlocked
                          ? 'bg-white border-sky-200 hover:border-sky-400 cursor-pointer'
                          : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white"
                            style={{ backgroundColor: unlocked ? reg.accentHex : '#64748b' }}
                          >
                            {reg.orderNumber}. {reg.name}
                          </span>
                          {completed ? (
                            <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                          ) : unlocked ? (
                            <Play className="w-3.5 h-3.5 text-orange-500 fill-current shrink-0" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-extrabold text-blue-950">
                          {reg.subtitle}
                        </p>
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                          {reg.description}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-extrabold ${
                          completed
                            ? 'text-amber-700'
                            : isActiveTarget
                            ? 'text-orange-600'
                            : unlocked
                            ? 'text-sky-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {completed
                          ? 'Selesai · Kunjungi Lagi →'
                          : isActiveTarget
                          ? 'Tujuan Berikutnya →'
                          : unlocked
                          ? 'Terbuka →'
                          : `Terkunci · Selesaikan ${prevReg?.name ?? 'sebelumnya'}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {tamanBermainReg && (
              <div className="rounded-2xl bg-violet-50 border border-violet-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                      <Gamepad2 className="w-3.5 h-3.5" />
                      <span>TAMAN BERMAIN CERIA</span>
                    </span>
                    <span className="text-[11px] font-extrabold text-sky-800 bg-white border border-sky-200 px-2.5 py-0.5 rounded-lg">
                      Selalu Terbuka
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800 bg-white border border-amber-300 px-2.5 py-0.5 rounded-lg font-mono tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{totalPlaygroundStars}/15 Bintang Mini-Game</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-blue-950">
                    {tamanBermainReg.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onLaunchWorld(1, 1, 'pjok', undefined, 'taman-bermain')
                  }
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>Main di Taman Bermain →</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Grade 2 Open-World Regions */}
        {focusedGrade === 2 && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 sm:p-5 space-y-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950">
                {GRADE2_OPEN_WORLD_REGIONS.length} Kawasan Open World 3D Kelas 2 · Desa Ceria
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Rumah No. 15, Sekolah No. 95, Balai Musyawarah & Perpustakaan, Sanggar Adat & Seni, serta Rumah Ibadah yang semuanya dapat dimasuki.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {GRADE2_OPEN_WORLD_REGIONS.map((reg) => {
                const discovered = discoveredRegions.includes(reg.id);
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() =>
                      onLaunchWorld(
                        2,
                        1,
                        reg.relatedSubjects[0],
                        undefined,
                        reg.id
                      )
                    }
                    className={`min-h-[88px] p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                      discovered
                        ? 'bg-white border-sky-300 hover:border-sky-500 shadow-xs'
                        : 'bg-white/90 border-sky-200 hover:border-orange-400'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white"
                          style={{ backgroundColor: reg.accentHex }}
                        >
                          {reg.name}
                        </span>
                        {discovered ? (
                          <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                        ) : (
                          <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-extrabold text-blue-950">
                        {reg.subtitle}
                      </p>
                    </div>
                    <span className="text-[11px] font-extrabold text-sky-700">
                      Kunjungi Kawasan →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Taman Bermain Ceria info for Grades 2–6 */}
        {focusedGrade >= 2 && (
          <div className="rounded-2xl bg-violet-50 border border-violet-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Taman Bermain Ceria · Kelas {focusedGrade}</span>
              </span>
              <span className="text-xs font-bold text-blue-950">
                Mode:{' '}
                {focusedGrade === 2
                  ? 'Rintangan Ringan'
                  : focusedGrade === 3
                  ? 'Ketangkasan'
                  : focusedGrade === 4
                  ? 'Ekspedisi & Kerja Sama'
                  : focusedGrade === 5
                  ? 'Strategi'
                  : 'Tantangan Kompleks'}{' '}
                (Akses lewat tombol Menu saat bermain 3D)
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800 bg-white border border-amber-300 px-2.5 py-0.5 rounded-lg font-mono tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{totalPlaygroundStars}/15 Bintang Mini-Game</span>
            </span>
          </div>
        )}

        {/* 4 Sequential Chapter Stepping Stones */}
        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
            Misi Bab Berurutan Kelas {focusedGrade}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {babs.map((bab) => {
              const unlocked = isBabUnlocked(progress, focusedGrade, bab.babOrder);
              const completed = progress.completedBabs.includes(bab.id);
              return (
                <button
                  key={bab.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onLaunchWorld(focusedGrade, bab.babOrder)}
                  className={`min-h-[112px] p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
                    completed
                      ? 'bg-amber-50/75 border-amber-300 hover:border-amber-500 cursor-pointer'
                      : unlocked
                      ? 'bg-sky-50 border-sky-300 hover:border-orange-400 cursor-pointer'
                      : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-extrabold text-blue-950">
                        Bab {bab.babOrder}
                      </span>
                      {completed ? (
                        <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                      ) : unlocked ? (
                        <Play className="w-4 h-4 text-orange-500 fill-current shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="font-display text-sm font-extrabold text-blue-950 line-clamp-2">
                      {bab.title.replace(/^Bab \d+: /, '')}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600">
                    {completed
                      ? 'Selesai · Mainkan Lagi'
                      : unlocked
                      ? 'Mulai Misi 3D →'
                      : `Buka setelah Bab ${bab.babOrder - 1}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
