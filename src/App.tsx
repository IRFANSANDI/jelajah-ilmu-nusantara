/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import {
  BabOrder,
  DEFAULT_PROGRESS,
  getGradeCompletedCount,
  isBabUnlocked,
  loadPlayerProgress,
  PlayerProgress3D,
  savePlayerProgress,
  WORLD_THEMES,
} from './game3d/curriculumData';
import {
  getChapterById,
  getSubjectChapters,
  isSubjectChapterUnlocked,
  SubjectChapter,
} from './game3d/curriculum';
import {
  ACHIEVEMENTS,
  Accessory3DId,
  computeLevelStatus,
  GradeNumber,
  HeroStyleId,
  LocalRegionId,
  ReligionId,
  SUBJECTS,
  SubjectId,
} from './game3d/inventoryData';
import type { SavedArtwork } from './game3d/curriculum/types';
import { sound3d } from './game3d/sound3d';
import { MenuNav, MenuTabId } from './components/MenuNav';
import { MenuHomeView } from './components/MenuHomeView';
import { GradeSelect3DView } from './components/GradeSelect3DView';
import { BabSelect3DView } from './components/BabSelect3DView';
import { AdventureMap3DView } from './components/AdventureMap3DView';
import { SubjectsMateriView } from './components/SubjectsMateriView';
import {
  PlayerProfile3DView,
  ProfileSubTabId,
} from './components/PlayerProfile3DView';
import {
  getGrade1RegionProgress,
  GRADE1_OPEN_WORLD_REGIONS,
  Grade1PlaygroundGameId,
  Grade1RegionId,
  normalizeGrade1RegionId,
} from './game3d/grade1SubjectWorlds';
import { PlayWorld3D } from './components/PlayWorld3D';
import { GradeUpTransitionModal } from './components/GradeUpTransitionModal';
import { BeginnerTutorialModal } from './components/BeginnerTutorialModal';
import type { AdaptiveQuizResult } from './components/AdaptiveQuizRunner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StartupSplashFlow } from './components/StartupSplashFlow';

function evaluateAchievements(next: PlayerProgress3D): {
  updated: PlayerProgress3D;
  newlyUnlockedTitles: string[];
} {
  const unlocked = new Set(next.unlockedAchievements);
  const newlyUnlockedTitles: string[] = [];
  let bonusCoins = 0;

  const grant = (id: string) => {
    if (unlocked.has(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    unlocked.add(id);
    bonusCoins += def.rewardCoins;
    newlyUnlockedTitles.push(`${def.title} (+${def.rewardCoins} Koin)`);
  };

  if (next.completedBabs.length >= 1 || next.completedChapters.length >= 1) {
    grant('bab-pertama');
  }
  if (next.coins >= 100) grant('kolektor-koin-100');
  if (next.completedBabs.length >= 3 || next.completedChapters.length >= 5) {
    grant('sahabat-npc');
  }
  if (
    ([1, 2, 3, 4, 5, 6] as GradeNumber[]).some(
      (g) => getGradeCompletedCount(next, g) >= 4
    ) ||
    next.completedSubjectExams.length >= 1
  ) {
    grant('penakluk-kelas');
  }
  if (next.ownedAccessories.some((a) => a !== 'none')) grant('kolektor-gaya');
  if (computeLevelStatus(next.xp).level >= 4) grant('cendekia-level-4');

  if (newlyUnlockedTitles.length === 0) {
    return { updated: next, newlyUnlockedTitles: [] };
  }

  return {
    updated: {
      ...next,
      coins: next.coins + bonusCoins,
      unlockedAchievements: Array.from(unlocked),
    },
    newlyUnlockedTitles,
  };
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress3D>(() =>
    loadPlayerProgress()
  );
  const [mode, setMode] = useState<'menu' | 'play3d'>('menu');
  const [activeTab, setActiveTab] = useState<MenuTabId>('home');
  const [prevTab, setPrevTab] = useState<MenuTabId>('home');
  const [selectedGradeForBab, setSelectedGradeForBab] = useState<GradeNumber>(
    () => loadPlayerProgress().activeGrade
  );
  const [profileSubTab, setProfileSubTab] =
    useState<ProfileSubTabId>('ringkasan');
  const [targetRegionId, setTargetRegionId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [gradeUpInfo, setGradeUpInfo] = useState<{
    fromGrade: GradeNumber;
    toGrade: GradeNumber;
    scorePct?: number;
  } | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [startupCompleted, setStartupCompleted] = useState(false);
  const [launchEpoch, setLaunchEpoch] = useState(1);
  const menuScrollRef = useRef<HTMLDivElement | null>(null);
  const startupCompletedRef = useRef(startupCompleted);
  startupCompletedRef.current = startupCompleted;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const handleStartupComplete = useCallback(() => {
    setStartupCompleted(true);
  }, []);

  useEffect(() => {
    let hiddenAt = 0;

    const restartLaunchFlow = (resetToMenu = false) => {
      if (!startupCompletedRef.current) return;
      if (resetToMenu) {
        setTargetRegionId(null);
        setMode('menu');
        setActiveTab('home');
      }
      setStartupCompleted(false);
      setLaunchEpoch((prev) => prev + 1);
    };

    const isInstalledAndroidRuntime = () => {
      const standaloneMatch =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        window.matchMedia?.('(display-mode: fullscreen)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true;
      const isCapacitor =
        typeof (window as unknown as { Capacitor?: unknown }).Capacitor !==
        'undefined';
      return Boolean(standaloneMatch || isCapacitor);
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        restartLaunchFlow(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        return;
      }
      if (
        document.visibilityState === 'visible' &&
        hiddenAt > 0 &&
        Date.now() - hiddenAt >= 800 &&
        isInstalledAndroidRuntime() &&
        modeRef.current === 'menu'
      ) {
        hiddenAt = 0;
        restartLaunchFlow(true);
      } else {
        hiddenAt = 0;
      }
    };

    const handleCordovaPause = () => {
      hiddenAt = Date.now();
    };

    const handleCordovaResume = () => {
      if (
        hiddenAt > 0 &&
        Date.now() - hiddenAt >= 800 &&
        modeRef.current === 'menu'
      ) {
        hiddenAt = 0;
        restartLaunchFlow(true);
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('pause', handleCordovaPause);
    document.addEventListener('resume', handleCordovaResume);

    const winWithLaunch = window as unknown as {
      launchQueue?: {
        setConsumer: (consumer: (launchParams: unknown) => void) => void;
      };
    };
    if (winWithLaunch.launchQueue?.setConsumer) {
      winWithLaunch.launchQueue.setConsumer(() => {
        restartLaunchFlow(true);
      });
    }

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('pause', handleCordovaPause);
      document.removeEventListener('resume', handleCordovaResume);
    };
  }, []);

  const handleSelectTab = useCallback(
    (tab: MenuTabId) => {
      if (tab !== activeTab) {
        if (tab !== 'bab') {
          setPrevTab(activeTab === 'bab' ? 'kelas' : activeTab);
        }
        setActiveTab(tab);
      }
      menuScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab]
  );

  const handleOpenProfileSection = useCallback(
    (subTab: ProfileSubTabId) => {
      if (activeTab !== 'profil') {
        setPrevTab(activeTab === 'bab' ? 'kelas' : activeTab);
      }
      setProfileSubTab(subTab);
      setActiveTab('profil');
      menuScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab]
  );

  const handleSelectGradeForBab = useCallback(
    (grade: GradeNumber) => {
      setSelectedGradeForBab(grade);
      setProgress((prev) => ({
        ...prev,
        activeGrade: grade,
        activeBab: isBabUnlocked(prev, grade, prev.activeBab)
          ? prev.activeBab
          : 1,
      }));
      setPrevTab('kelas');
      setActiveTab('bab');
      menuScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  // Keep Web Audio sound enabled state & volume synced & persist progress to localStorage
  useEffect(() => {
    sound3d.setEnabled(progress.soundEnabled);
    sound3d.setVolume(progress.soundVolume ?? 0.75);
    savePlayerProgress(progress);
  }, [progress]);

  const updateProgressWithAchievements = useCallback(
    (updater: (prev: PlayerProgress3D) => PlayerProgress3D) => {
      setProgress((prev) => {
        const draft = updater(prev);
        const { updated, newlyUnlockedTitles } = evaluateAchievements(draft);
        if (newlyUnlockedTitles.length > 0) {
          window.setTimeout(() => {
            showToast(`Prestasi Terbuka: ${newlyUnlockedTitles[0]}`);
          }, 120);
        }
        return updated;
      });
    },
    [showToast]
  );

  const handleLaunchWorld = useCallback(
    (
      grade: GradeNumber,
      babOrder: BabOrder,
      subjectId?: SubjectId,
      chapterId?: string,
      regionId?: string | null
    ) => {
      setTargetRegionId((grade === 1 || grade === 2) && regionId ? regionId : null);
      setProgress((prev) => {
        const safeBab = isBabUnlocked(prev, grade, babOrder) ? babOrder : 1;

        let targetSubject: SubjectId = subjectId ?? prev.activeSubject;
        if (!prev.englishEnabled && targetSubject === 'bahasa-inggris') {
          targetSubject = 'bahasa-indonesia';
        }
        if (grade !== 1 && grade !== 2 && targetSubject === 'muatan-lokal') {
          targetSubject = 'bahasa-indonesia';
        }

        let nextChapterId = chapterId;
        if (!nextChapterId) {
          const existing = getChapterById(prev.activeChapterId, prev.religion);
          if (
            existing &&
            existing.grade === grade &&
            (!subjectId || existing.subjectId === targetSubject)
          ) {
            nextChapterId = existing.id;
            targetSubject = existing.subjectId;
          } else {
            const list = getSubjectChapters(grade, targetSubject, prev.religion);
            const firstOpen =
              list.find(
                (c) =>
                  isSubjectChapterUnlocked(prev, list, c.chapterNumber) &&
                  !prev.completedChapters.includes(c.id)
              ) ??
              list[0] ??
              getSubjectChapters(grade, 'bahasa-indonesia', prev.religion)[0];
            nextChapterId = firstOpen?.id ?? `g${grade}-bi-1`;
            if (firstOpen) targetSubject = firstOpen.subjectId;
          }
        }

        return {
          ...prev,
          activeGrade: grade,
          activeBab: safeBab,
          activeSubject: targetSubject,
          activeChapterId: nextChapterId,
        };
      });
      setMode('play3d');
    },
    []
  );

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const handleChangeSoundVolume = useCallback((volume: number) => {
    const clamped = Math.min(1, Math.max(0, volume));
    setProgress((prev) => ({
      ...prev,
      soundVolume: clamped,
      soundEnabled: clamped > 0.01 ? true : prev.soundEnabled,
    }));
  }, []);

  const handleCollectRewards = useCallback(
    (coins: number, score: number, xp: number) => {
      updateProgressWithAchievements((prev) => ({
        ...prev,
        coins: prev.coins + coins,
        score: prev.score + score,
        xp: prev.xp + xp,
      }));
    },
    [updateProgressWithAchievements]
  );

  const handleNpcTalked = useCallback((npcId: string) => {
    setProgress((prev) =>
      prev.npcsTalkedTotal.includes(npcId)
        ? prev
        : {
            ...prev,
            npcsTalkedTotal: [...prev.npcsTalkedTotal, npcId],
          }
    );
  }, []);

  const handleGrade1DiscoverRegion = useCallback((regionId: string) => {
    setProgress((prev) => {
      const existing = prev.discoveredRegions ?? ['desa-ceria'];
      if (existing.includes(regionId)) return prev;
      return {
        ...prev,
        discoveredRegions: [...existing, regionId],
      };
    });
  }, []);

  const handleGrade1VisitInterior = useCallback((interiorId: string) => {
    setProgress((prev) => {
      const existing = prev.visitedInteriors ?? [];
      if (existing.includes(interiorId)) return prev;
      return {
        ...prev,
        visitedInteriors: [...existing, interiorId],
      };
    });
  }, []);

  const handleGrade1RecordMission = useCallback((missionId: string) => {
    setProgress((prev) => {
      const existing = prev.completedMissions ?? [];
      if (existing.includes(missionId)) return prev;
      return {
        ...prev,
        completedMissions: [...existing, missionId],
      };
    });
  }, []);

  const handleGrade1CompleteRegion = useCallback(
    (regionId: Grade1RegionId) => {
      const norm = normalizeGrade1RegionId(regionId);
      if (norm === 'taman-bermain') return;
      let unlockedNextName: string | null = null;
      let finishedName: string | null = null;
      updateProgressWithAchievements((prev) => {
        const existing = prev.grade1CompletedRegions ?? [];
        if (existing.includes(norm)) return prev;
        const nextCompleted = [...existing, norm];
        const discovered = prev.discoveredRegions ?? ['desa-ceria'];
        const nextDiscovered = discovered.includes(norm)
          ? discovered
          : [...discovered, norm];
        const progAfter = getGrade1RegionProgress(nextCompleted);
        finishedName =
          GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === norm)?.name ?? norm;
        unlockedNextName = progAfter.allCompleted
          ? null
          : progAfter.nextTargetRegion.name;
        return {
          ...prev,
          grade1CompletedRegions: nextCompleted,
          discoveredRegions: nextDiscovered,
          coins: prev.coins + 15,
          xp: prev.xp + 30,
          score: prev.score + 80,
        };
      });
      if (finishedName) {
        showToast(
          unlockedNextName
            ? `${finishedName} Tuntas! Kawasan ${unlockedNextName} kini terbuka! (+15 Koin)`
            : `${finishedName} Tuntas! Semua 7 Kawasan Negeri Pelangi selesai! (+15 Koin)`
        );
      }
    },
    [showToast, updateProgressWithAchievements]
  );

  const handleGrade1SavePlaygroundResult = useCallback(
    (
      gameId: Grade1PlaygroundGameId,
      stars: number,
      score: number,
      coinsEarned: number
    ) => {
      updateProgressWithAchievements((prev) => {
        const prevStars = prev.grade1PlaygroundStars?.[gameId] ?? 0;
        const prevScore = prev.grade1PlaygroundBestScores?.[gameId] ?? 0;
        return {
          ...prev,
          coins: prev.coins + coinsEarned,
          xp: prev.xp + stars * 10,
          score: prev.score + score,
          grade1PlaygroundStars: {
            ...(prev.grade1PlaygroundStars ?? {}),
            [gameId]: Math.max(prevStars, stars),
          },
          grade1PlaygroundBestScores: {
            ...(prev.grade1PlaygroundBestScores ?? {}),
            [gameId]: Math.max(prevScore, score),
          },
        };
      });
    },
    [updateProgressWithAchievements]
  );

  const handleGrade1MarketBalanceChange = useCallback(
    (deltaCoins: number, deltaXp: number) => {
      updateProgressWithAchievements((prev) => ({
        ...prev,
        coins: Math.max(0, prev.coins + deltaCoins),
        xp: Math.max(0, prev.xp + deltaXp),
        score: prev.score + (deltaXp > 0 ? deltaXp * 2 : 0),
        marketPurchases: (prev.marketPurchases ?? 0) + (deltaCoins < 0 ? 1 : 0),
      }));
    },
    [updateProgressWithAchievements]
  );

  const handleSelectActiveChapter = useCallback(
    (chapterId: string, subjectId: SubjectId) => {
      setProgress((prev) => ({
        ...prev,
        activeSubject: subjectId,
        activeChapterId: chapterId,
      }));
    },
    []
  );

  const handleBuyAccessory = useCallback(
    (id: Accessory3DId, price: number) => {
      updateProgressWithAchievements((prev) => {
        if (prev.ownedAccessories.includes(id) || prev.coins < price) return prev;
        sound3d.playMissionComplete();
        return {
          ...prev,
          coins: prev.coins - price,
          ownedAccessories: [...prev.ownedAccessories, id],
          equippedAccessory: id,
        };
      });
    },
    [updateProgressWithAchievements]
  );

  const handleEquipAccessory = useCallback((id: Accessory3DId) => {
    sound3d.playCoin();
    setProgress((prev) => ({
      ...prev,
      equippedAccessory: id,
    }));
  }, []);

  const handleSelectReligion = useCallback((religion: ReligionId) => {
    setProgress((prev) => ({ ...prev, religion }));
  }, []);

  const handleSelectLocalRegion = useCallback((localRegion: LocalRegionId) => {
    setProgress((prev) => ({ ...prev, localRegion }));
  }, []);

  const handleSaveArtwork = useCallback(
    (artwork: SavedArtwork) => {
      updateProgressWithAchievements((prev) => ({
        ...prev,
        savedArtworks: [artwork, ...prev.savedArtworks].slice(0, 8),
        coins: prev.coins + 10,
        xp: prev.xp + 20,
      }));
      showToast(`Karya "${artwork.title}" disimpan ke Galeri Seni 3D! (+10 Koin, +20 XP)`);
    },
    [showToast, updateProgressWithAchievements]
  );

  const handleToggleEnglish = useCallback((enabled: boolean) => {
    setProgress((prev) => ({
      ...prev,
      englishEnabled: enabled,
      activeSubject:
        !enabled && prev.activeSubject === 'bahasa-inggris'
          ? 'bahasa-indonesia'
          : prev.activeSubject,
    }));
  }, []);

  const handleSelectActiveSubject = useCallback((subjectId: SubjectId) => {
    setProgress((prev) => ({ ...prev, activeSubject: subjectId }));
  }, []);

  const handleMarkChapterStudied = useCallback((chapterId: string) => {
    setProgress((prev) =>
      prev.studiedChapters.includes(chapterId)
        ? prev
        : {
            ...prev,
            studiedChapters: [...prev.studiedChapters, chapterId],
          }
    );
  }, []);

  const handleCompleteChapterQuiz = useCallback(
    (
      chapter: SubjectChapter,
      scorePct: number,
      earnedCoins: number,
      earnedXp: number,
      diagnostics?: AdaptiveQuizResult
    ) => {
      updateProgressWithAchievements((prev) => {
        const prevBest = prev.chapterScores[chapter.id] ?? 0;
        const chapterScores = {
          ...prev.chapterScores,
          [chapter.id]: Math.max(prevBest, scorePct),
        };
        const earnedStars = scorePct >= 90 ? 3 : scorePct >= 75 ? 2 : scorePct >= 60 ? 1 : 0;
        const prevStars = prev.chapterStars?.[chapter.id] ?? 0;
        const chapterStars = {
          ...(prev.chapterStars ?? {}),
          [chapter.id]: Math.max(prevStars, earnedStars),
        };

        const prevHistory = prev.chapterScoreHistory?.[chapter.id] ?? [];
        const historyEntry = {
          scorePct,
          correct: diagnostics?.correctCount ?? chapter.questions.length,
          total: diagnostics?.totalQuestions ?? chapter.questions.length,
          firstTryCorrect: diagnostics?.firstTryCorrect ?? diagnostics?.correctCount ?? chapter.questions.length,
          wrongAttempts: diagnostics?.wrongAttempts ?? 0,
          usedVariation: diagnostics?.usedVariation ?? false,
          timestamp: Date.now(),
        };
        const chapterScoreHistory = {
          ...(prev.chapterScoreHistory ?? {}),
          [chapter.id]: [historyEntry, ...prevHistory].slice(0, 10),
        };

        let masteredSkills = prev.masteredSkills ?? [];
        let needsPracticeSkills = prev.needsPracticeSkills ?? [];
        if (diagnostics) {
          const masteredSet = new Set([...masteredSkills, ...diagnostics.masteredSkills]);
          masteredSkills = Array.from(masteredSet);
          const practiceSet = new Set(
            needsPracticeSkills.filter((sk) => !masteredSet.has(sk))
          );
          for (const sk of diagnostics.needsPracticeSkills) {
            if (!masteredSet.has(sk)) practiceSet.add(sk);
          }
          needsPracticeSkills = Array.from(practiceSet);
        }

        const passed = scorePct >= 60;
        if (!passed) {
          return {
            ...prev,
            chapterScores,
            chapterStars,
            chapterScoreHistory,
            masteredSkills,
            needsPracticeSkills,
            coins: prev.coins + Math.max(2, Math.round(earnedCoins * 0.5)),
            xp: prev.xp + Math.max(10, Math.round(earnedXp * 0.5)),
          };
        }

        const firstPass = !prev.completedChapters.includes(chapter.id);
        const completedChapters = firstPass
          ? [...prev.completedChapters, chapter.id]
          : prev.completedChapters;

        const targetBabOrder: BabOrder =
          chapter.grade === prev.activeGrade
            ? prev.activeBab
            : ((Math.min(6, Math.max(1, chapter.chapterNumber)) as BabOrder));
        const babId = `k${chapter.grade}-b${targetBabOrder}`;
        const completedBabs = prev.completedBabs.includes(babId)
          ? prev.completedBabs
          : [...prev.completedBabs, babId];
        const babScores = {
          ...prev.babScores,
          [babId]: Math.max(prev.babScores[babId] ?? 0, scorePct),
        };

        const collectedTreasures = prev.collectedTreasures.includes(chapter.rewardBadge)
          ? prev.collectedTreasures
          : [...prev.collectedTreasures, chapter.rewardBadge];

        const chapterCoins = firstPass
          ? chapter.rewardCoins + earnedCoins
          : Math.round(chapter.rewardCoins * 0.3) + earnedCoins;
        const chapterXp = firstPass
          ? chapter.rewardXp + earnedXp
          : Math.round(chapter.rewardXp * 0.3) + earnedXp;

        return {
          ...prev,
          coins: prev.coins + chapterCoins,
          xp: prev.xp + chapterXp,
          score: prev.score + scorePct * 3,
          completedChapters,
          completedBabs,
          babScores,
          chapterScores,
          chapterStars,
          chapterScoreHistory,
          masteredSkills,
          needsPracticeSkills,
          collectedTreasures,
        };
      });
    },
    [updateProgressWithAchievements]
  );

  const handleCompleteSubjectExam = useCallback(
    (
      examId: string,
      scorePct: number,
      grade: GradeNumber,
      subjectId: SubjectId
    ) => {
      const subjName =
        SUBJECTS.find((s) => s.id === subjectId)?.shortName ?? subjectId;
      const trophyName = `Trofi ${subjName} Kelas ${grade}`;
      updateProgressWithAchievements((prev) => {
        const prevBest = prev.subjectExamScores[examId] ?? 0;
        const subjectExamScores = {
          ...prev.subjectExamScores,
          [examId]: Math.max(prevBest, scorePct),
        };

        if (scorePct < 60) {
          return {
            ...prev,
            subjectExamScores,
            xp: prev.xp + 25,
          };
        }

        const firstClear = !prev.completedSubjectExams.includes(examId);
        const completedSubjectExams = firstClear
          ? [...prev.completedSubjectExams, examId]
          : prev.completedSubjectExams;
        const collectedTreasures = prev.collectedTreasures.includes(trophyName)
          ? prev.collectedTreasures
          : [...prev.collectedTreasures, trophyName];

        return {
          ...prev,
          coins: prev.coins + (firstClear ? 100 : 35),
          xp: prev.xp + (firstClear ? 200 : 60),
          score: prev.score + scorePct * 5,
          completedSubjectExams,
          subjectExamScores,
          collectedTreasures,
        };
      });

      if (scorePct >= 60) {
        sound3d.playGradeUpFanfare();
        const nextGrade: GradeNumber = grade < 6 ? ((grade + 1) as GradeNumber) : 6;
        window.setTimeout(() => {
          setGradeUpInfo({
            fromGrade: grade,
            toGrade: nextGrade,
            scorePct,
          });
        }, 320);
      }
    },
    [updateProgressWithAchievements]
  );

  const handleOpenGradeUp = useCallback(
    (fromGrade: GradeNumber, scorePct?: number) => {
      sound3d.playGradeUpFanfare();
      const toGrade: GradeNumber =
        fromGrade < 6 ? ((fromGrade + 1) as GradeNumber) : 6;
      setGradeUpInfo({ fromGrade, toGrade, scorePct });
    },
    []
  );

  const handleConfirmEnterNewWorld = useCallback(
    (toGrade: GradeNumber) => {
      const targetSubject: SubjectId = 'bahasa-indonesia';
      const firstChapter = getSubjectChapters(
        toGrade,
        targetSubject,
        progress.religion
      )[0];
      const nextChapterId = firstChapter?.id ?? `g${toGrade}-bi-1`;

      setProgress((prev) => ({
        ...prev,
        activeGrade: toGrade,
        activeBab: 1,
        activeSubject: targetSubject,
        activeChapterId: nextChapterId,
      }));
      setGradeUpInfo(null);
      setTargetRegionId(null);
      setMode('play3d');
      showToast(
        `Selamat datang di Kelas ${toGrade}: ${WORLD_THEMES[toGrade].worldName}!`
      );
    },
    [progress.religion, showToast]
  );

  const handleResetProgress = useCallback(() => {
    setProgress({ ...DEFAULT_PROGRESS });
    showToast('Progres berhasil diatur ulang ke awal.');
  }, [showToast]);

  if (!startupCompleted) {
    return (
      <StartupSplashFlow
        key={launchEpoch}
        progress={progress}
        onComplete={handleStartupComplete}
      />
    );
  }

  return (
    <div className="w-full h-full relative">
      <OfflineIndicator />
      {/* Global Achievement / System Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 right-4 sm:right-6 z-50 px-4 py-3 rounded-2xl bg-blue-950 text-amber-300 border border-amber-400/60 shadow-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 pointer-events-none"
        >
          <Trophy className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{toast}</span>
        </div>
      )}

      {mode === 'play3d' ? (
        <PlayWorld3D
          grade={progress.activeGrade}
          progress={progress}
          initialRegionId={targetRegionId}
          onExitToMenu={() => {
            setTargetRegionId(null);
            setMode('menu');
          }}
          onToggleSound={handleToggleSound}
          onChangeSoundVolume={handleChangeSoundVolume}
          onCollectRewards={handleCollectRewards}
          onNpcTalked={handleNpcTalked}
          onDiscoverRegion={handleGrade1DiscoverRegion}
          onVisitInterior={handleGrade1VisitInterior}
          onRecordMission={handleGrade1RecordMission}
          onCompleteGrade1Region={handleGrade1CompleteRegion}
          onSavePlaygroundResult={handleGrade1SavePlaygroundResult}
          onMarketBalanceChange={handleGrade1MarketBalanceChange}
          onSelectActiveSubject={handleSelectActiveSubject}
          onSelectActiveChapter={handleSelectActiveChapter}
          onSelectReligion={handleSelectReligion}
          onSelectLocalRegion={handleSelectLocalRegion}
          onSaveArtwork={handleSaveArtwork}
          onMarkChapterStudied={handleMarkChapterStudied}
          onCompleteChapterQuiz={handleCompleteChapterQuiz}
          onCompleteSubjectExam={handleCompleteSubjectExam}
          onTriggerGradeUp={handleOpenGradeUp}
        />
      ) : (
        <div
          ref={menuScrollRef}
          className="w-full h-screen overflow-y-auto bg-gradient-to-b from-sky-200/75 via-sky-50 to-indigo-50/70 select-text"
        >
          <MenuNav
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            progress={progress}
          />

          <main className="pb-24 sm:pb-28">
            {activeTab === 'home' && (
              <MenuHomeView
                progress={progress}
                onStartNew={() => handleSelectTab('kelas')}
                onContinuePlay={() =>
                  handleLaunchWorld(progress.activeGrade, progress.activeBab)
                }
                onOpenSettings={() => handleOpenProfileSection('pengaturan')}
                onOpenTutorial={() => setTutorialOpen(true)}
              />
            )}

            {activeTab === 'kelas' && (
              <GradeSelect3DView
                progress={progress}
                onSelectGrade={handleSelectGradeForBab}
                onBack={() => handleSelectTab('home')}
              />
            )}

            {activeTab === 'bab' && (
              <BabSelect3DView
                grade={selectedGradeForBab}
                progress={progress}
                onSelectAndPlayBab={(grade, babOrder) =>
                  handleLaunchWorld(grade, babOrder)
                }
                onBack={() => handleSelectTab('kelas')}
                onTriggerGradeUp={handleOpenGradeUp}
              />
            )}

            {activeTab === 'peta' && (
              <AdventureMap3DView
                progress={progress}
                onLaunchWorld={handleLaunchWorld}
                onBack={() =>
                  handleSelectTab(prevTab === 'peta' ? 'home' : prevTab)
                }
              />
            )}

            {activeTab === 'belajar' && (
              <SubjectsMateriView
                progress={progress}
                onSelectReligion={handleSelectReligion}
                onSelectLocalRegion={handleSelectLocalRegion}
                onToggleEnglish={handleToggleEnglish}
                onMarkChapterStudied={handleMarkChapterStudied}
                onCompleteChapterQuiz={handleCompleteChapterQuiz}
                onCompleteSubjectExam={handleCompleteSubjectExam}
                onLaunchWorld={handleLaunchWorld}
                onTriggerGradeUp={handleOpenGradeUp}
                onRewardCoins={(coins, xp, msg) => {
                  handleCollectRewards(coins, coins * 2, xp);
                  showToast(msg);
                }}
                onBack={() =>
                  handleSelectTab(prevTab === 'belajar' ? 'home' : prevTab)
                }
              />
            )}

            {activeTab === 'profil' && (
              <PlayerProfile3DView
                progress={progress}
                activeSubTab={profileSubTab}
                onSelectSubTab={(sub) => {
                  setProfileSubTab(sub);
                  menuScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                onUpdateName={(name) =>
                  setProgress((prev) => ({ ...prev, playerName: name }))
                }
                onSelectHeroStyle={(heroStyle: HeroStyleId) =>
                  setProgress((prev) => ({ ...prev, heroStyle }))
                }
                onSelectReligion={handleSelectReligion}
                onSelectLocalRegion={handleSelectLocalRegion}
                onToggleEnglish={handleToggleEnglish}
                onToggleSound={handleToggleSound}
                onChangeSoundVolume={handleChangeSoundVolume}
                onResetProgress={handleResetProgress}
                onBuyAccessory={handleBuyAccessory}
                onEquipAccessory={handleEquipAccessory}
                onOpenTutorial={() => setTutorialOpen(true)}
                onBack={() =>
                  handleSelectTab(prevTab === 'profil' ? 'home' : prevTab)
                }
              />
            )}
          </main>
        </div>
      )}

      {gradeUpInfo && (
        <GradeUpTransitionModal
          fromGrade={gradeUpInfo.fromGrade}
          toGrade={gradeUpInfo.toGrade}
          scorePct={gradeUpInfo.scorePct}
          progress={progress}
          onCancel={() => setGradeUpInfo(null)}
          onConfirmEnterNewWorld={handleConfirmEnterNewWorld}
        />
      )}

      {tutorialOpen && (
        <BeginnerTutorialModal
          playerName={progress.playerName}
          onClose={() => {
            setTutorialOpen(false);
            setProgress((prev) =>
              prev.seenTutorial ? prev : { ...prev, seenTutorial: true }
            );
          }}
        />
      )}
    </div>
  );
}
