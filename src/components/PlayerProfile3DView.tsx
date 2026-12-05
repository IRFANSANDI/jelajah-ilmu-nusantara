import { useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Check,
  Coins,
  Compass,
  HelpCircle,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getGradeCompletedCount,
  PlayerProgress3D,
  WORLD_THEMES,
} from '../game3d/curriculumData';
import { getChapterById } from '../game3d/curriculum';
import { GRADE1_OPEN_WORLD_REGIONS } from '../game3d/grade1SubjectWorlds';
import {
  Accessory3DId,
  GradeNumber,
  HERO_CHARACTERS,
  HeroStyleId,
  LOCAL_REGIONS,
  LocalRegionId,
  RELIGIONS,
  ReligionId,
} from '../game3d/inventoryData';
import {
  computePlayerSummary,
  mapAccessory3DToSprite,
} from '../game3d/progressStats';
import { Achievements3DView } from './Achievements3DView';
import { ExplorerSprite } from './ExplorerSprite';
import { Inventory3DView } from './Inventory3DView';

export type ProfileSubTabId =
  | 'ringkasan'
  | 'inventaris'
  | 'prestasi'
  | 'pengaturan';

interface PlayerProfile3DViewProps {
  progress: PlayerProgress3D;
  activeSubTab: ProfileSubTabId;
  onSelectSubTab: (tab: ProfileSubTabId) => void;
  onUpdateName: (name: string) => void;
  onSelectHeroStyle: (style: HeroStyleId) => void;
  onSelectReligion: (religion: ReligionId) => void;
  onSelectLocalRegion?: (region: LocalRegionId) => void;
  onToggleEnglish: (enabled: boolean) => void;
  onToggleSound: () => void;
  onChangeSoundVolume: (vol: number) => void;
  onResetProgress: () => void;
  onBuyAccessory: (id: Accessory3DId, price: number) => void;
  onEquipAccessory: (id: Accessory3DId) => void;
  onOpenTutorial: () => void;
  onBack?: () => void;
}

const PROFILE_SUBTABS: Array<{
  id: ProfileSubTabId;
  label: string;
  icon: typeof User;
}> = [
  { id: 'ringkasan', label: 'Info Pemain', icon: User },
  { id: 'inventaris', label: 'Inventaris', icon: Backpack },
  { id: 'prestasi', label: 'Prestasi', icon: Trophy },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

export function PlayerProfile3DView({
  progress,
  activeSubTab,
  onSelectSubTab,
  onUpdateName,
  onSelectHeroStyle,
  onSelectReligion,
  onSelectLocalRegion,
  onToggleEnglish,
  onToggleSound,
  onChangeSoundVolume,
  onResetProgress,
  onBuyAccessory,
  onEquipAccessory,
  onOpenTutorial,
  onBack,
}: PlayerProfile3DViewProps) {
  const [nameInput, setNameInput] = useState(progress.playerName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const summary = computePlayerSummary(progress);
  const discoveredRegions = progress.discoveredRegions ?? ['desa-ceria'];
  const visitedInteriors = progress.visitedInteriors ?? [];
  const masteredSkills = progress.masteredSkills ?? [];
  const needsPracticeSkills = progress.needsPracticeSkills ?? [];
  const recentHistory = Object.entries(progress.chapterScoreHistory ?? {})
    .flatMap(([chapterId, entries]) =>
      entries.map((entry) => ({ chapterId, ...entry }))
    )
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 6);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onUpdateName(trimmed);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Unified Player Identity & Status Banner */}
      <div className="rounded-3xl bg-white border border-sky-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="shrink-0 rounded-2xl bg-sky-50 border border-sky-200 p-2">
              <ExplorerSprite
                avatar={progress.heroStyle}
                accessory={mapAccessory3DToSprite(progress.equippedAccessory)}
                size="sm"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700">
                Profil Petualang · Kelas {progress.activeGrade} SD
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-blue-950 truncate">
                {progress.playerName}
              </h2>
              <p className="text-xs font-bold text-sky-700">
                Lv.{summary.levelInfo.level} · {summary.levelInfo.title} ·{' '}
                {summary.xp} XP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-extrabold">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-950 font-sans text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Kembali</span>
              </button>
            )}
            <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-1.5 tabular-nums">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>{summary.coins} Koin</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-blue-950 flex items-center gap-1.5 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{summary.stars} Bintang</span>
            </div>
            <button
              type="button"
              onClick={onOpenTutorial}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-sans text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Panduan</span>
            </button>
          </div>
        </div>

        {/* 4-Submenu Grid (No Horizontal Scroll) */}
        <div
          role="tablist"
          aria-label="Submenu Profil Pemain"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-sky-100"
        >
          {PROFILE_SUBTABS.map((sub) => {
            const Icon = sub.icon;
            const active = activeSubTab === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSubTab(sub.id)}
                className={`min-h-[44px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-950 text-white shadow-sm'
                    : 'bg-sky-50 hover:bg-sky-100 text-blue-950 border border-sky-200'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-amber-300' : 'text-sky-600'
                  }`}
                />
                <span className="truncate">{sub.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submenu 1: Ringkasan & Informasi Pemain */}
      {activeSubTab === 'ringkasan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
              <Coins className="w-5 h-5 text-amber-500 mx-auto" />
              <p className="font-mono text-xl font-extrabold text-blue-950 mt-1 tabular-nums">
                {summary.coins}
              </p>
              <p className="text-[11px] font-bold text-amber-800">Koin Ilmu</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500 mx-auto" />
              <p className="font-mono text-xl font-extrabold text-blue-950 mt-1 tabular-nums">
                {summary.stars}
              </p>
              <p className="text-[11px] font-bold text-sky-800">Total Bintang</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
              <Sparkles className="w-5 h-5 text-violet-600 mx-auto" />
              <p className="font-mono text-xl font-extrabold text-blue-950 mt-1 tabular-nums">
                {summary.completedChapters}
              </p>
              <p className="text-[11px] font-bold text-violet-800">
                Bab Mapel Lulus
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
              <Trophy className="w-5 h-5 text-orange-500 mx-auto" />
              <p className="font-mono text-xl font-extrabold text-orange-600 mt-1 tabular-nums">
                {summary.completedExams}
              </p>
              <p className="text-[11px] font-bold text-slate-600">
                Ujian Akhir Lulus
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950">
              Progres 6 Dunia Kelas 1 – 6
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
              {([1, 2, 3, 4, 5, 6] as GradeNumber[]).map((grade) => {
                const done = getGradeCompletedCount(progress, grade);
                const pct = (done / 6) * 100;
                return (
                  <div key={grade} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-blue-950">
                        Kelas {grade} · {WORLD_THEMES[grade].worldName}
                      </span>
                      <span className="font-mono text-sky-700 tabular-nums">
                        {done}/6 Bab
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-sky-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: WORLD_THEMES[grade].badgeColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-blue-950 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-600 shrink-0" />
                  <span>Diagnostik Kemampuan & Eksplorasi</span>
                </h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 font-mono tabular-nums">
                  {discoveredRegions.length}/{GRADE1_OPEN_WORLD_REGIONS.length}{' '}
                  Kawasan · {visitedInteriors.length}/
                  {GRADE1_OPEN_WORLD_REGIONS.length} Ruangan
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-sky-800">
                  Kemampuan Dikuasai ({masteredSkills.length})
                </p>
                {masteredSkills.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Selesaikan kuis bab dengan jawaban tepat pertama untuk
                    mencatat kemampuan yang sudah dikuasai.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {masteredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-200 text-blue-950 text-xs font-bold"
                      >
                        ✓ {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-sky-100">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                  Perlu Latihan Tambahan ({needsPracticeSkills.length})
                </p>
                {needsPracticeSkills.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada catatan topik yang perlu diulang. Pertahankan
                    semangat belajarmu!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {needsPracticeSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold"
                      >
                        ↻ {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
              <h3 className="font-display text-base font-extrabold text-blue-950 flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-600 shrink-0" />
                <span>Riwayat Latihan & Kuis Terbaru</span>
              </h3>

              {recentHistory.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada riwayat kuis tersimpan. Coba kerjakan latihan bab di
                  Dunia 3D atau menu Belajar!
                </p>
              ) : (
                <div className="space-y-2">
                  {recentHistory.map((item, idx) => {
                    const ch = getChapterById(item.chapterId, progress.religion);
                    return (
                      <div
                        key={`${item.chapterId}-${item.timestamp}-${idx}`}
                        className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-blue-950 truncate">
                            {ch ? ch.title : item.chapterId}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Benar langsung {item.firstTryCorrect}/{item.total}
                            {item.usedVariation ? ' · Soal Variasi Baru' : ''}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg font-mono font-extrabold shrink-0 tabular-nums ${
                            item.scorePct >= 60
                              ? 'bg-sky-600 text-white'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {item.scorePct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Submenu 2: Inventaris & Perlengkapan 3D */}
      {activeSubTab === 'inventaris' && (
        <Inventory3DView
          progress={progress}
          onBuyAccessory={onBuyAccessory}
          onEquipAccessory={onEquipAccessory}
          embedded
        />
      )}

      {/* Submenu 3: Prestasi & Pencapaian */}
      {activeSubTab === 'prestasi' && (
        <Achievements3DView progress={progress} embedded />
      )}

      {/* Submenu 4: Pengaturan, Akun, Panduan & Reset */}
      {activeSubTab === 'pengaturan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-5">
              <form onSubmit={handleSaveName} className="space-y-3">
                <label
                  htmlFor="player-name-input"
                  className="block text-xs font-extrabold uppercase tracking-wider text-blue-950"
                >
                  Nama Petualang
                </label>
                <div className="flex gap-2">
                  <input
                    id="player-name-input"
                    type="text"
                    maxLength={24}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-sky-200 text-sm font-bold text-blue-950 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
                {savedNotice && (
                  <p className="text-xs font-bold text-sky-700 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Nama berhasil diperbarui!
                  </p>
                )}
              </form>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-blue-950">
                  Pilih Karakter 3D Utama
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HERO_CHARACTERS.map((hero) => {
                    const active = progress.heroStyle === hero.id;
                    return (
                      <button
                        key={hero.id}
                        type="button"
                        onClick={() => onSelectHeroStyle(hero.id)}
                        className={`min-h-[84px] p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 ${
                          active
                            ? 'bg-blue-950 text-white border-blue-950 shadow-sm ring-2 ring-sky-400/50'
                            : 'bg-sky-50 text-blue-950 border-sky-200 hover:border-sky-400'
                        }`}
                      >
                        <div className="shrink-0">
                          <ExplorerSprite
                            avatar={hero.id}
                            accessory={mapAccessory3DToSprite(progress.equippedAccessory)}
                            size="sm"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-display text-base font-extrabold">
                              {hero.name}
                            </p>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                active ? 'bg-sky-800 text-sky-100' : 'bg-white text-sky-800 border border-sky-200'
                              }`}
                            >
                              {hero.genderLabel}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] mt-1 leading-snug ${
                              active ? 'text-sky-200' : 'text-slate-600'
                            }`}
                          >
                            {hero.shortDesc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="profile-religion-select"
                  className="block text-xs font-extrabold uppercase tracking-wider text-blue-950"
                >
                  Pendidikan Agama & Budi Pekerti
                </label>
                <select
                  id="profile-religion-select"
                  value={progress.religion}
                  onChange={(e) =>
                    onSelectReligion(e.target.value as ReligionId)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-sky-200 bg-sky-50 text-sm font-bold text-blue-950 cursor-pointer"
                >
                  {RELIGIONS.map((rel) => (
                    <option key={rel.id} value={rel.id}>
                      {rel.label}
                    </option>
                  ))}
                </select>
              </div>

              {onSelectLocalRegion && (
                <div className="pt-2 border-t border-sky-100 space-y-2">
                  <label
                    htmlFor="profile-region-select"
                    className="block text-xs font-extrabold uppercase tracking-wider text-blue-950"
                  >
                    Daerah Muatan Lokal (Kampung Budaya)
                  </label>
                  <select
                    id="profile-region-select"
                    value={progress.localRegion}
                    onChange={(e) =>
                      onSelectLocalRegion(e.target.value as LocalRegionId)
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-sm font-bold text-blue-950 cursor-pointer"
                  >
                    {LOCAL_REGIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.label} · {loc.province}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 border-t border-sky-100 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-blue-950">
                    Bahasa Inggris Sekolah
                  </p>
                  <p className="text-xs text-slate-500">
                    Tampilkan mata pelajaran Bahasa Inggris
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleEnglish(!progress.englishEnabled)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 ${
                    progress.englishEnabled
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {progress.englishEnabled ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>

              <div className="pt-2 border-t border-sky-100 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-blue-950">
                      Efek Suara & Musik Permainan
                    </p>
                    <p className="text-xs text-slate-500">
                      Langkah kaki, koin, lompat, musik dunia, dan misi selesai
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      progress.soundEnabled
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {progress.soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4" /> Aktif
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4" /> Senyap
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex items-center gap-3">
                  <label
                    htmlFor="profile-volume-slider"
                    className="text-xs font-extrabold text-blue-950 whitespace-nowrap shrink-0"
                  >
                    Volume Suara
                  </label>
                  <input
                    id="profile-volume-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round((progress.soundVolume ?? 0.75) * 100)}
                    onChange={(e) => onChangeSoundVolume(Number(e.target.value) / 100)}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                  <span className="font-mono text-xs font-extrabold text-blue-900 tabular-nums w-10 text-right shrink-0">
                    {Math.round((progress.soundVolume ?? 0.75) * 100)}%
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-sky-100 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-blue-950">
                    Panduan Petualangan
                  </p>
                  <p className="text-xs text-slate-500">
                    Cara berjalan, berbicara ke guru NPC, duduk, dan kuis
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <HelpCircle className="w-4 h-4 text-amber-700" />
                  <span>Buka Panduan</span>
                </button>
              </div>
            </div>
          </div>

          {/* Safe Two-Step Progress Reset */}
          <div className="rounded-2xl bg-white border border-rose-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-extrabold text-blue-950">
                Atur Ulang Progres Petualangan
              </h3>
              <p className="text-xs text-slate-600">
                Menghapus seluruh progres bab, koin, dan pencapaian untuk
                memulai dari awal.
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progres</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setNameInput('Petualang Cilik');
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
