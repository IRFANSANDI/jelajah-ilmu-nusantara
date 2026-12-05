import { PlayerProgress3D } from './curriculumData';
import { Accessory3DId, computeLevelStatus, LevelStatus } from './inventoryData';
import { AccessoryId } from '../types/game';

export interface PlayerProgressSummary {
  coins: number;
  stars: number;
  xp: number;
  score: number;
  levelInfo: LevelStatus;
  xpPct: number;
  completedChapters: number;
  completedBabs: number;
  completedExams: number;
  achievementsUnlocked: number;
}

export function computeTotalStars(progress: PlayerProgress3D): number {
  const chapterStarsMap = progress.chapterStars ?? {};
  const explicitChapterStars = Object.values(chapterStarsMap).reduce(
    (sum, s) => sum + (Number.isFinite(s) ? s : 0),
    0
  );
  const legacyCompletedWithoutStars = progress.completedChapters.filter(
    (id) => !(id in chapterStarsMap)
  ).length;
  const playgroundStars = Object.values(progress.grade1PlaygroundStars ?? {}).reduce(
    (sum, s) => sum + (Number.isFinite(s) ? s : 0),
    0
  );
  return explicitChapterStars + legacyCompletedWithoutStars + playgroundStars;
}

export function computePlayerSummary(progress: PlayerProgress3D): PlayerProgressSummary {
  const levelInfo = computeLevelStatus(progress.xp);
  const xpIntoLevel = Math.max(0, progress.xp - levelInfo.minXp);
  const xpSpan = Math.max(1, levelInfo.nextXp - levelInfo.minXp);
  const xpPct = Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100));

  return {
    coins: progress.coins,
    stars: computeTotalStars(progress),
    xp: progress.xp,
    score: progress.score,
    levelInfo,
    xpPct,
    completedChapters: progress.completedChapters.length,
    completedBabs: progress.completedBabs.length,
    completedExams: progress.completedSubjectExams.length,
    achievementsUnlocked: progress.unlockedAchievements.length,
  };
}

export function mapAccessory3DToSprite(acc: Accessory3DId): AccessoryId {
  switch (acc) {
    case 'topi-rimba':
      return 'topi-rimba';
    case 'kacamata-ilmu':
      return 'kacamata-pintar';
    case 'mahkota-penjaga':
      return 'mahkota-bintang';
    case 'sayap-nusantara':
      return 'sayap-pelangi';
    default:
      return 'none';
  }
}
