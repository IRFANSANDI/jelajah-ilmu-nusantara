import {
  BookOpen,
  Coins,
  Compass,
  GraduationCap,
  Home,
  Map,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { PlayerProgress3D } from '../game3d/curriculumData';
import { computePlayerSummary } from '../game3d/progressStats';
import { PWAInstallButton } from './PWAInstallButton';

export type MenuTabId = 'home' | 'kelas' | 'bab' | 'peta' | 'belajar' | 'profil';

interface MenuNavProps {
  activeTab: MenuTabId;
  onSelectTab: (tab: MenuTabId) => void;
  progress: PlayerProgress3D;
}

const NAV_ITEMS: Array<{
  id: MenuTabId;
  label: string;
  compactLabel?: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'kelas', label: 'Pilih Kelas', compactLabel: 'Kelas', icon: GraduationCap },
  { id: 'peta', label: 'Peta Petualangan', compactLabel: 'Peta', icon: Map },
  { id: 'belajar', label: 'Belajar', icon: BookOpen },
  { id: 'profil', label: 'Profil', icon: User },
];

export function MenuNav({
  activeTab,
  onSelectTab,
  progress,
}: MenuNavProps) {
  const summary = computePlayerSummary(progress);

  return (
    <>
      {/* Compact Top App Header: Logo, Official Title & Player Status */}
      <header className="sticky top-0 z-30 bg-white border-b border-sky-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo + Official Game Title */}
          <div className="flex items-center gap-2.5 min-w-0 min-h-[44px]">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-800 text-white flex items-center justify-center shadow-sm shrink-0 border border-sky-300">
              <Compass className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-blue-950 leading-none truncate">
                GAME BASED LEARNING
              </h1>
              <p className="text-[11px] font-semibold text-sky-700 mt-1 truncate">
                {progress.playerName} · Petualang Nusantara
              </p>
            </div>
          </div>

          {/* Player Stats Readout & PWA Install */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-3 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold min-h-[44px]">
              <span className="flex items-center gap-1 text-amber-700 font-mono tabular-nums">
                <Coins className="w-4 h-4 text-amber-500" />
                {summary.coins}
              </span>
              <span className="text-sky-200">|</span>
              <span className="flex items-center gap-1 text-amber-600 font-mono tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                {summary.stars}
              </span>
              <span className="text-sky-200">|</span>
              <span className="flex items-center gap-1 text-violet-700 font-mono tabular-nums">
                <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                Lv.{summary.levelInfo.level} · {summary.xp} XP
              </span>
            </div>

            <div className="flex md:hidden items-center gap-2 px-2.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-[11px] font-mono font-extrabold min-h-[44px]">
              <span className="flex items-center gap-1 text-amber-700 tabular-nums">
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                {summary.coins}
              </span>
              <span className="flex items-center gap-0.5 text-amber-600 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {summary.stars}
              </span>
            </div>

            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Fixed Primary Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Utama Game"
        className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-sky-200 shadow-[0_-6px_24px_rgba(14,165,233,0.14)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1 px-1.5 sm:px-4 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              activeTab === item.id ||
              (item.id === 'kelas' && activeTab === 'bab');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                className={`relative min-h-[48px] sm:min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 transition-all cursor-pointer select-none ${
                  active
                    ? 'bg-blue-950 text-white shadow-sm'
                    : 'text-blue-900/75 hover:bg-sky-50 hover:text-blue-950'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1 w-6 rounded-full transition-colors mb-0.5 ${
                    active ? 'bg-orange-400' : 'bg-transparent'
                  }`}
                />
                <Icon
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${
                    active ? 'text-amber-300' : 'text-sky-600'
                  }`}
                />
                <span className="text-[10px] sm:text-xs font-extrabold leading-tight tracking-tight truncate max-w-full">
                  {item.compactLabel ? (
                    <>
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sm:hidden">{item.compactLabel}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
