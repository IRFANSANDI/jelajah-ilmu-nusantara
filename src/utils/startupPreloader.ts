import { ASSETS } from '../data/worlds';
import { getSubjectChapters } from '../game3d/curriculum';
import {
  loadPlayerProgress,
  PlayerProgress3D,
  WORLD_THEMES,
} from '../game3d/curriculumData';
import { SUBJECTS } from '../game3d/inventoryData';

export interface StartupPreloadState {
  progress: number; // 0 - 100 based strictly on real completed preload steps
  completedSteps: number;
  totalSteps: number;
}

function preloadImageWithTimeout(src: string, timeoutMs = 2400): Promise<void> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve();
      return;
    }

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(done, timeoutMs);
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;
  });
}

function awaitFontsWithTimeout(timeoutMs = 1200): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts?.ready) {
      resolve();
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, timeoutMs);
    document.fonts.ready.then(done).catch(done);
  });
}

/**
 * Runs genuine initialization & asset/module preloading steps and reports real completion
 * progress from 0 to 100 without modifying any saved player data.
 */
export async function runStartupPreload(
  savedProgress: PlayerProgress3D,
  onProgress: (state: StartupPreloadState) => void,
  signal?: { cancelled: boolean }
): Promise<void> {
  const imagesToPreload = [
    '/icon.svg',
    '/pwa-192x192.png',
    ASSETS.heroBanner,
    ASSETS.avatarBima,
    ASSETS.avatarSari,
  ];

  // Weighted task definitions summing to 100
  const tasks: Array<{ weight: number; run: () => Promise<void> }> = [
    {
      weight: 12,
      run: async () => {
        // Read & verify saved progress and warm curriculum registries without writing
        loadPlayerProgress();
        void WORLD_THEMES[savedProgress.activeGrade];
        void SUBJECTS.length;
        getSubjectChapters(
          savedProgress.activeGrade,
          savedProgress.activeSubject,
          savedProgress.religion
        );
      },
    },
    {
      weight: 14,
      run: () => awaitFontsWithTimeout(1200),
    },
    ...imagesToPreload.map((src) => ({
      weight: 8,
      run: () => preloadImageWithTimeout(src, 2200),
    })),
    {
      weight: 14,
      run: async () => {
        await import('../game3d/grade1OpenWorldLayout').catch(() => undefined);
      },
    },
    {
      weight: 12,
      run: async () => {
        await import('../components/PlayWorld3D').catch(() => undefined);
      },
    },
    {
      weight: 8,
      run: async () => {
        await import('../game3d/WorldEngine').catch(() => undefined);
      },
    },
  ];

  const totalWeight = tasks.reduce((sum, task) => sum + task.weight, 0);
  const totalSteps = tasks.length;
  let completedWeight = 0;
  let completedSteps = 0;

  if (!signal?.cancelled) {
    onProgress({ progress: 0, completedSteps: 0, totalSteps });
  }

  // Run fast local/font tasks first, then run image & module preloads concurrently while tracking each task completion
  const [registryTask, fontTask, ...asyncTasks] = tasks;

  await registryTask.run();
  if (signal?.cancelled) return;
  completedWeight += registryTask.weight;
  completedSteps += 1;
  onProgress({
    progress: Math.round((completedWeight / totalWeight) * 100),
    completedSteps,
    totalSteps,
  });

  await fontTask.run();
  if (signal?.cancelled) return;
  completedWeight += fontTask.weight;
  completedSteps += 1;
  onProgress({
    progress: Math.round((completedWeight / totalWeight) * 100),
    completedSteps,
    totalSteps,
  });

  await Promise.all(
    asyncTasks.map(async (task) => {
      await task.run();
      if (signal?.cancelled) return;
      completedWeight += task.weight;
      completedSteps += 1;
      const pct = Math.min(100, Math.round((completedWeight / totalWeight) * 100));
      onProgress({
        progress: pct,
        completedSteps,
        totalSteps,
      });
    })
  );

  if (!signal?.cancelled) {
    onProgress({ progress: 100, completedSteps: totalSteps, totalSteps });
  }
}
