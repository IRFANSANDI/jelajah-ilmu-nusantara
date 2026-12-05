import {
  CheckCircle2,
  Coins,
  Compass,
  HelpCircle,
  Play,
  RotateCcw,
  Settings,
  Star,
} from 'lucide-react';
import { ASSETS } from '../data/worlds';
import { PlayerProgress3D } from '../game3d/curriculumData';
import {
  computePlayerSummary,
  mapAccessory3DToSprite,
} from '../game3d/progressStats';
import { ExplorerSprite } from './ExplorerSprite';
import { ResilientImage } from './ResilientImage';

interface MenuHomeViewProps {
  progress: PlayerProgress3D;
  onStartNew: () => void;
  onContinuePlay: () => void;
  onOpenSettings: () => void;
  onOpenTutorial: () => void;
}

export function MenuHomeView({
  progress,
  onStartNew,
  onContinuePlay,
  onOpenSettings,
  onOpenTutorial,
}: MenuHomeViewProps) {
  const summary = computePlayerSummary(progress);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      {/* Main Adventure Game Hero Screen */}
      <section className="relative rounded-3xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-900 text-white p-5 sm:p-8 lg:p-10 shadow-xl border border-sky-300/60 overflow-hidden">
        {/* Decorative Soft Sky Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-14 w-64 h-64 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-violet-400/20"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Official Title, Tagline, Description & Strictly 4 Primary Actions */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-200">
              <Compass className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Petualangan Seru, Belajar Jadi Menyenangkan!</span>
            </div>

            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-white">
                GAME BASED LEARNING
              </h2>
              <p className="text-sm sm:text-base font-bold text-sky-100 mt-2.5">
                Halo, <span className="text-amber-300">{progress.playerName}</span>! Siap memulai petualangan belajar 3D yang seru dan mendidik?
              </p>
            </div>

            <p className="text-xs sm:text-sm text-sky-50/90 leading-relaxed max-w-2xl">
              Jelajahi dunia terbuka penuh tantangan, masuk ke ruang kelas interaktif, selesaikan misi bersama pemandu NPC, dan kumpulkan koin serta bintang prestasi!
            </p>

            {/* Exactly 4 Clean Main Menu Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 max-w-xl">
              <button
                type="button"
                onClick={onStartNew}
                className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-[0.98] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg border-2 border-amber-200/80 cursor-pointer transition-all whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current shrink-0" />
                <span>Mulai Bermain</span>
              </button>

              <button
                type="button"
                onClick={onContinuePlay}
                className="min-h-[54px] px-6 py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-500 active:scale-[0.98] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md border border-violet-300/60 cursor-pointer transition-all whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Lanjutkan</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[50px] px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 border border-white/30 cursor-pointer transition-all whitespace-nowrap"
              >
                <Settings className="w-4 h-4 text-sky-200 shrink-0" />
                <span>Pengaturan</span>
              </button>

              <button
                type="button"
                onClick={onOpenTutorial}
                className="min-h-[50px] px-5 py-3 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 active:scale-[0.98] text-amber-100 font-bold text-sm flex items-center justify-center gap-2 border border-amber-300/45 cursor-pointer transition-all whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Panduan</span>
              </button>
            </div>
          </div>

          {/* Right: Illustrated World Preview + Player Avatar & Progress Summary (Non-Selectable) */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="relative rounded-2xl overflow-hidden border-2 border-white/30 shadow-lg bg-sky-700 aspect-[16/9]">
              <ResilientImage
                src={ASSETS.heroBanner}
                alt="Ilustrasi Dunia Petualangan GAME BASED LEARNING"
                className="w-full h-full object-cover"
                fallbackLabel="GAME BASED LEARNING"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-950/90 via-blue-950/50 to-transparent px-4 py-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  Jelajah Ilmu Nusantara
                </p>
                <p className="font-display text-base font-extrabold text-white truncate">
                  Dunia Petualangan Edukasi 3D
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-blue-950/80 border border-sky-300/30 p-4 space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="shrink-0">
                  <ExplorerSprite
                    avatar={progress.heroStyle}
                    accessory={mapAccessory3DToSprite(progress.equippedAccessory)}
                    size="md"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                    {progress.playerName}
                  </p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-violet-200">
                        Lv.{summary.levelInfo.level} · {summary.levelInfo.title}
                      </span>
                      <span className="font-mono font-bold text-amber-300 tabular-nums">
                        {summary.xp} XP
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all"
                        style={{ width: `${summary.xpPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/10 px-2 py-2">
                  <p className="text-[10px] font-bold text-sky-200 flex items-center justify-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-amber-300" />
                    Koin
                  </p>
                  <p className="font-mono text-sm sm:text-base font-extrabold text-white mt-0.5 tabular-nums">
                    {summary.coins}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-2 py-2">
                  <p className="text-[10px] font-bold text-sky-200 flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    Bintang
                  </p>
                  <p className="font-mono text-sm sm:text-base font-extrabold text-amber-300 mt-0.5 tabular-nums">
                    {summary.stars}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-2 py-2">
                  <p className="text-[10px] font-bold text-sky-200 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-300" />
                    Bab Lulus
                  </p>
                  <p className="font-mono text-sm sm:text-base font-extrabold text-white mt-0.5 tabular-nums">
                    {summary.completedChapters}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
