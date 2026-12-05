import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Coins,
  Compass,
  Eye,
  EyeOff,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Hand,
  HelpCircle,
  Lightbulb,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  NotebookPen,
  PenTool,
  Play,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Star,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  buildChapter3DMission,
  Chapter3DStation,
} from '../game3d/chapterWorldAdapter';
import {
  CombinedExamQuestion,
  getChapterById,
  getCombinedGradeExamQuestions,
  getSubjectChapters,
  getSubjectExamId,
  getSubjectFinalExamQuestions,
  isSubjectChapterUnlocked,
  isSubjectFinalExamUnlocked,
  PlayerProgress3D,
  SavedArtwork,
  SubjectChapter,
} from '../game3d/curriculum';
import { WORLD_THEMES } from '../game3d/curriculumData';
import {
  computeLevelStatus,
  getSubjectsForGrade,
  GradeNumber,
  LOCAL_REGIONS,
  LocalRegionId,
  RELIGIONS,
  ReligionId,
  SUBJECTS,
  SubjectId,
} from '../game3d/inventoryData';
import { sound3d } from '../game3d/sound3d';
import {
  Grade1HudCarried,
  Grade1NearbyAction,
  Grade2NearbyAction,
  Grade3NearbyAction,
  Grade4NearbyAction,
  Grade5NearbyAction,
  Grade6NearbyAction,
  WorldEngine,
} from '../game3d/WorldEngine';
import {
  createInitialGrade1Bag,
  getGrade1ChapterActivityMeta,
  getGrade1RegionProgress,
  getGrade1SubjectFlowMeta,
  getGrade1WorldTheme,
  GRADE1_CORE_REGION_ORDER,
  GRADE1_OPEN_WORLD_REGIONS,
  Grade1BagState,
  Grade1LabKind,
  Grade1PlaygroundGameId,
  Grade1RegionId,
  normalizeGrade1RegionId,
} from '../game3d/grade1SubjectWorlds';
import type { CharacterAnimState, Grade1SeatSpot } from '../game3d/characterAnimation';
import type { Grade1InteriorId } from '../game3d/grade1Interiors';
import { GRADE1_PICKUP_ITEMS } from '../game3d/grade1World';
import {
  CropType,
  GRADE2_LOCATIONS,
  Grade2SimState,
  loadGrade2SimState,
} from '../game3d/grade2World';
import {
  GRADE2_OPEN_WORLD_REGIONS,
  getGrade2ChapterActivityMeta,
  getGrade2SubjectFlowMeta,
  getGrade2WorldTheme,
  Grade2LabKind,
  mapRegionToGrade2Spawn,
} from '../game3d/grade2SubjectWorlds';
import {
  getGrade2NpcDialogue,
  type Grade2NpcChoice,
} from '../game3d/grade2NpcDialogues';
import {
  type Grade2SimProgress,
  loadGrade2SimProgress,
  recordGrade2MissionCompleted,
  recordGrade2NpcChoice,
  recordGrade2TamanZoneCompleted,
} from '../game3d/grade2State';
import {
  GRADE3_CHALLENGES,
  GRADE3_LOCATIONS,
  Grade3ExpState,
  loadGrade3ExpState,
} from '../game3d/grade3World';
import {
  GRADE4_LOCATIONS,
  GRADE4_PUZZLES,
  Grade4PuzzleState,
  loadGrade4PuzzleState,
} from '../game3d/grade4World';
import {
  GRADE5_CHALLENGES,
  GRADE5_LOCATIONS,
  Grade5LabState,
  loadGrade5LabState,
} from '../game3d/grade5World';
import {
  GRADE6_LOCATIONS,
  GRADE6_TRIALS,
  Grade6TrialState,
  loadGrade6TrialState,
} from '../game3d/grade6World';
import { NpcDefinition, NpcTrivia } from '../game3d/worldData';
import { evaluateGrade1OutdoorChallenge } from '../game3d/grade1OutdoorChallenges';
import {
  type ClassroomToolKind,
  getGrade1NpcDialogue,
  type NpcConversationMemory,
  type NpcDialogueChoice,
} from '../game3d/grade1NpcDialogues';
import { AdaptiveQuizResult, AdaptiveQuizRunner } from './AdaptiveQuizRunner';
import { ChapterVisualIllustration } from './ChapterVisualIllustration';
import { Grade1ClassroomLessonModal } from './Grade1ClassroomLessonModal';
import { Grade1ClassroomTools } from './Grade1ClassroomTools';
import { Grade1InteractiveLabModal } from './Grade1InteractiveTools';
import { Grade1PlaygroundModal } from './Grade1PlaygroundModal';
import { Grade2InteractiveModal } from './Grade2InteractiveTools';
import { Grade3ExplorationModal, Grade4PuzzleModal } from './Grade34PuzzleModal';
import { Grade5LabModal, Grade6TrialModal } from './Grade56InteractiveModal';
import { InWorldCurriculumModal } from './InWorldCurriculumModal';
import { TouchJoystick } from './TouchJoystick';

interface PlayWorld3DProps {
  grade: GradeNumber;
  progress: PlayerProgress3D;
  initialRegionId?: string | null;
  onExitToMenu: () => void;
  onToggleSound: () => void;
  onChangeSoundVolume?: (volume: number) => void;
  onCollectRewards: (coins: number, score: number, xp: number) => void;
  onNpcTalked: (npcId: string) => void;
  onDiscoverRegion?: (regionId: string) => void;
  onVisitInterior?: (interiorId: string) => void;
  onRecordMission?: (missionId: string) => void;
  onMarketBalanceChange?: (deltaCoins: number, deltaXp: number) => void;
  onSelectActiveSubject: (subjectId: SubjectId) => void;
  onSelectActiveChapter: (chapterId: string, subjectId: SubjectId) => void;
  onSelectReligion?: (religion: ReligionId) => void;
  onSelectLocalRegion?: (region: LocalRegionId) => void;
  onSaveArtwork?: (artwork: SavedArtwork) => void;
  onMarkChapterStudied: (chapterId: string) => void;
  onCompleteChapterQuiz: (
    chapter: SubjectChapter,
    scorePct: number,
    earnedCoins: number,
    earnedXp: number,
    diagnostics?: AdaptiveQuizResult
  ) => void;
  onCompleteSubjectExam: (
    examId: string,
    scorePct: number,
    grade: GradeNumber,
    subjectId: SubjectId
  ) => void;
  onTriggerGradeUp?: (fromGrade: GradeNumber) => void;
  onCompleteGrade1Region?: (regionId: Grade1RegionId) => void;
  onSavePlaygroundResult?: (
    gameId: Grade1PlaygroundGameId,
    stars: number,
    score: number,
    coinsEarned: number
  ) => void;
}

const PLAYGROUND_ARENA_META: Record<GradeNumber, { name: string; shortLabel: string; notice: string }> = {
  1: {
    name: 'Taman Bermain Ceria',
    shortLabel: 'Taman Bermain',
    notice: 'Menuju Taman Bermain Ceria! Ayo bermain & coba 5 mini-game!',
  },
  2: {
    name: 'Taman Petualangan Desa',
    shortLabel: 'Taman Desa',
    notice: 'Menuju Taman Petualangan Desa! Coba rumah pohon, jembatan tali & panen buah!',
  },
  3: {
    name: 'Hutan Ketangkasan',
    shortLabel: 'Hutan Ketangkasan',
    notice: 'Menuju Hutan Ketangkasan! Coba menara tali, jembatan gantung & target rimba!',
  },
  4: {
    name: 'Arena Ekspedisi',
    shortLabel: 'Arena Ekspedisi',
    notice: 'Menuju Arena Ekspedisi! Panjat dinding, buka gerbang tuas & taklukkan labirin!',
  },
  5: {
    name: 'Arena Strategi & Inovasi',
    shortLabel: 'Arena Inovasi',
    notice: 'Menuju Arena Strategi & Inovasi! Uji urutan 1-2-3, robot giro & labirin energi!',
  },
  6: {
    name: 'Arena Tantangan Juara',
    shortLabel: 'Arena Juara',
    notice: 'Menuju Arena Tantangan Juara! Taklukkan parkour bertingkat & kompetisi akhir!',
  },
};

export function PlayWorld3D({
  grade,
  progress,
  initialRegionId,
  onExitToMenu,
  onToggleSound,
  onChangeSoundVolume,
  onCollectRewards,
  onNpcTalked,
  onDiscoverRegion,
  onVisitInterior,
  onRecordMission,
  onMarketBalanceChange,
  onSelectActiveSubject,
  onSelectActiveChapter,
  onSelectReligion,
  onSelectLocalRegion,
  onSaveArtwork,
  onMarkChapterStudied,
  onCompleteChapterQuiz,
  onCompleteSubjectExam,
  onTriggerGradeUp,
  onCompleteGrade1Region,
  onSavePlaygroundResult,
}: PlayWorld3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);

  const levelInfo = computeLevelStatus(progress.xp);

  // Resolve the active single-subject SubjectChapter strictly for this run
  const activeChapter = useMemo<SubjectChapter>(() => {
    const found = getChapterById(progress.activeChapterId, progress.religion);
    if (found && found.grade === grade) {
      return found;
    }
    const subjChapters = getSubjectChapters(
      grade,
      progress.activeSubject,
      progress.religion
    );
    if (subjChapters.length > 0) return subjChapters[0];
    return getSubjectChapters(grade, 'bahasa-indonesia', progress.religion)[0];
  }, [grade, progress.activeChapterId, progress.activeSubject, progress.religion]);

  const worldTheme = useMemo(
    () =>
      grade === 1
        ? getGrade1WorldTheme(
            activeChapter.subjectId,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : grade === 2
        ? getGrade2WorldTheme(
            WORLD_THEMES[2],
            activeChapter.subjectId,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : WORLD_THEMES[grade],
    [grade, activeChapter.subjectId, progress.religion, progress.localRegion]
  );

  const g1FlowMeta = useMemo(
    () =>
      grade === 1
        ? getGrade1SubjectFlowMeta(
            activeChapter.subjectId,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : null,
    [grade, activeChapter.subjectId, progress.religion, progress.localRegion]
  );

  const g1ChapterActivity = useMemo(
    () =>
      grade === 1
        ? getGrade1ChapterActivityMeta(
            activeChapter,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : null,
    [grade, activeChapter, progress.religion, progress.localRegion]
  );

  const g2FlowMeta = useMemo(
    () =>
      grade === 2
        ? getGrade2SubjectFlowMeta(
            activeChapter.subjectId,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : null,
    [grade, activeChapter.subjectId, progress.religion, progress.localRegion]
  );

  const g2ChapterActivity = useMemo(
    () =>
      grade === 2
        ? getGrade2ChapterActivityMeta(
            activeChapter,
            progress.religion,
            progress.localRegion ?? 'jawa'
          )
        : null,
    [grade, activeChapter, progress.religion, progress.localRegion]
  );

  const grade1Subjects = useMemo(
    () => (grade === 1 ? getSubjectsForGrade(1, progress.englishEnabled) : []),
    [grade, progress.englishEnabled]
  );

  const grade2Subjects = useMemo(
    () => (grade === 2 ? getSubjectsForGrade(2, progress.englishEnabled) : []),
    [grade, progress.englishEnabled]
  );

  const subjectMeta = useMemo(
    () => SUBJECTS.find((s) => s.id === activeChapter.subjectId) ?? SUBJECTS[0],
    [activeChapter.subjectId]
  );

  const subjectChapters = useMemo(
    () => getSubjectChapters(grade, activeChapter.subjectId, progress.religion),
    [grade, activeChapter.subjectId, progress.religion]
  );

  const nextChapter = useMemo(
    () =>
      subjectChapters.find(
        (c) => c.chapterNumber === activeChapter.chapterNumber + 1
      ),
    [subjectChapters, activeChapter.chapterNumber]
  );

  const chapterMission = useMemo(
    () => buildChapter3DMission(activeChapter, worldTheme),
    [activeChapter, worldTheme]
  );

  const hasPassedExamInGrade = useMemo(() => {
    const subjs = getSubjectsForGrade(grade, progress.englishEnabled);
    return subjs.some((s) =>
      progress.completedSubjectExams.includes(
        getSubjectExamId(grade, s.id, progress.religion)
      )
    );
  }, [grade, progress.englishEnabled, progress.completedSubjectExams, progress.religion]);

  const g1RegionProgress = useMemo(
    () => getGrade1RegionProgress(progress.grade1CompletedRegions ?? []),
    [progress.grade1CompletedRegions]
  );

  const [nearbyNpc, setNearbyNpc] = useState<NpcDefinition | null>(null);
  const [nearbyStation, setNearbyStation] = useState<Chapter3DStation | null>(null);
  const [carriedItem, setCarriedItem] = useState<Grade1HudCarried | null>(null);
  const [nearbyG1Action, setNearbyG1Action] = useState<Grade1NearbyAction | null>(null);
  const [g1Bag, setG1Bag] = useState<Grade1BagState>(() =>
    createInitialGrade1Bag(activeChapter.subjectId)
  );
  const [activeGrade1Lab, setActiveGrade1Lab] = useState<Grade1LabKind | null>(null);
  const [activePlaygroundGame, setActivePlaygroundGame] = useState<Grade1PlaygroundGameId | null>(null);
  const [g1CompassTarget, setG1CompassTarget] = useState<{
    id: Grade1RegionId;
    name: string;
    dist: number;
    angle: number;
  } | null>(null);
  const [activeGrade2Lab, setActiveGrade2Lab] = useState<Grade2LabKind | null>(null);
  const [g2ExamScope, setG2ExamScope] = useState<'math' | 'combined'>('math');
  const [nearbyG2Node, setNearbyG2Node] = useState<Grade2NearbyAction | null>(null);
  const [g2Sim, setG2Sim] = useState<Grade2SimState | null>(() =>
    grade === 2 ? loadGrade2SimState() : null
  );
  const [nearbyG3Node, setNearbyG3Node] = useState<Grade3NearbyAction | null>(null);
  const [g3Exp, setG3Exp] = useState<Grade3ExpState | null>(() =>
    grade === 3 ? loadGrade3ExpState() : null
  );
  const [activeG3ChallengeBab, setActiveG3ChallengeBab] = useState<number | null>(null);
  const [nearbyG4Node, setNearbyG4Node] = useState<Grade4NearbyAction | null>(null);
  const [g4Puzzle, setG4Puzzle] = useState<Grade4PuzzleState | null>(() =>
    grade === 4 ? loadGrade4PuzzleState() : null
  );
  const [carriedCrystalLabel, setCarriedCrystalLabel] = useState<string | null>(null);
  const [activeG4PuzzleBab, setActiveG4PuzzleBab] = useState<number | null>(null);
  const [nearbyG5Node, setNearbyG5Node] = useState<Grade5NearbyAction | null>(null);
  const [g5Lab, setG5Lab] = useState<Grade5LabState | null>(() =>
    grade === 5 ? loadGrade5LabState() : null
  );
  const [activeG5ChallengeBab, setActiveG5ChallengeBab] = useState<number | null>(null);
  const [nearbyG6Node, setNearbyG6Node] = useState<Grade6NearbyAction | null>(null);
  const [g6Trial, setG6Trial] = useState<Grade6TrialState | null>(() =>
    grade === 6 ? loadGrade6TrialState() : null
  );
  const [activeG6TrialBab, setActiveG6TrialBab] = useState<number | null>(null);
  const [marketOpen, setMarketOpen] = useState(false);
  const [g1CompletedPickups, setG1CompletedPickups] = useState<string[]>([]);
  const [g1NumberPadsLit, setG1NumberPadsLit] = useState(0);
  const [currentRegion, setCurrentRegion] = useState<{
    id: string;
    name: string;
  }>(() => {
    if (grade === 2) {
      const mapped = mapRegionToGrade2Spawn(initialRegionId) ?? GRADE2_OPEN_WORLD_REGIONS[0];
      return { id: mapped.id, name: mapped.name };
    }
    if (grade === 3) {
      return { id: GRADE3_LOCATIONS[0].chapterId, name: GRADE3_LOCATIONS[0].name };
    }
    if (grade === 4) {
      return { id: GRADE4_LOCATIONS[0].chapterId, name: GRADE4_LOCATIONS[0].name };
    }
    if (grade === 5) {
      return { id: GRADE5_LOCATIONS[0].chapterId, name: GRADE5_LOCATIONS[0].name };
    }
    if (grade === 6) {
      return { id: GRADE6_LOCATIONS[0].chapterId, name: GRADE6_LOCATIONS[0].name };
    }
    const normalizedId = initialRegionId ? normalizeGrade1RegionId(initialRegionId) : null;
    const found =
      (normalizedId
        ? GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === normalizedId)
        : undefined) ?? GRADE1_OPEN_WORLD_REGIONS[0];
    return { id: found.id, name: found.name };
  });
  const [activeInterior, setActiveInterior] = useState<{
    id: Grade1InteriorId;
    name: string;
  } | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcDefinition | null>(null);
  const [npcTriviaSolved, setNpcTriviaSolved] = useState<Record<string, boolean>>({});
  const [npcWrongOptions, setNpcWrongOptions] = useState<number[]>([]);
  const [npcHintStep, setNpcHintStep] = useState<0 | 1 | 2>(0);
  const [triviaFeedback, setTriviaFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [npcMemory, setNpcMemory] = useState<Record<string, NpcConversationMemory>>({});
  const [npcDialogReply, setNpcDialogReply] = useState<string | null>(null);
  const [g2NpcPendingChoice, setG2NpcPendingChoice] = useState<Grade2NpcChoice | null>(null);
  const [g2SimProgress, setG2SimProgress] = useState<Grade2SimProgress>(() =>
    loadGrade2SimProgress()
  );
  const [npcTriviaExpanded, setNpcTriviaExpanded] = useState(false);
  const [activeClassroomTool, setActiveClassroomTool] = useState<ClassroomToolKind | null>(null);
  const [activeRideKind, setActiveRideKind] = useState<'swing' | 'seesaw' | 'carousel' | 'slide' | null>(null);

  // Character sitting & animation pose state
  const [isSeated, setIsSeated] = useState(false);
  const [activeSeatLabel, setActiveSeatLabel] = useState<string | null>(null);
  const [activeSeatContext, setActiveSeatContext] = useState<
    Grade1SeatSpot['locationContext'] | null
  >(null);
  const [activePoseState, setActivePoseState] = useState<CharacterAnimState>('idle');

  // Per-chapter 3D mission tracking
  const [completedStationIds, setCompletedStationIds] = useState<string[]>([]);
  const [npcsTalkedLocal, setNpcsTalkedLocal] = useState<string[]>([]);

  // Mandatory Pre-Challenge Materi Explanation Gate + Quiz / Final Exam Modals
  const [briefingOpen, setBriefingOpen] = useState(() => grade !== 1);
  const [classroomLessonOpen, setClassroomLessonOpen] = useState(false);
  const [classroomInitialStage, setClassroomInitialStage] = useState<
    'materi' | 'contoh' | 'latihan'
  >('materi');
  const [showCurriculumModal, setShowCurriculumModal] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizMode, setQuizMode] = useState<'chapter' | 'exam'>('chapter');

  const g2MathChapters = useMemo(
    () => (grade === 2 ? getSubjectChapters(2, 'matematika', progress.religion) : []),
    [grade, progress.religion]
  );
  const g2ExamUnlocked = useMemo(
    () => (grade === 2 ? isSubjectFinalExamUnlocked(progress, g2MathChapters) : false),
    [grade, progress, g2MathChapters]
  );
  const g2ExamQuestions = useMemo(
    () => (grade === 2 ? getSubjectFinalExamQuestions(2, 'matematika', progress.religion) : []),
    [grade, progress.religion]
  );

  const combinedExamQuestions = useMemo<CombinedExamQuestion[]>(
    () => getCombinedGradeExamQuestions(grade, progress.religion, progress.englishEnabled),
    [grade, progress.religion, progress.englishEnabled]
  );
  const g3ExamUnlocked = useMemo(() => {
    if (grade !== 3) return false;
    const solvedAllChallenges = (g3Exp?.challengesSolved.length ?? 0) >= 8;
    const completedG3Chapters = progress.completedChapters.filter((id) =>
      id.startsWith('g3-')
    ).length;
    return solvedAllChallenges || completedG3Chapters >= 8;
  }, [grade, g3Exp, progress.completedChapters]);
  const g4ExamUnlocked = useMemo(() => {
    if (grade !== 4) return false;
    const solvedAllPuzzles = (g4Puzzle?.puzzlesSolved.length ?? 0) >= 8;
    const completedG4Chapters = progress.completedChapters.filter((id) =>
      id.startsWith('g4-')
    ).length;
    return solvedAllPuzzles || completedG4Chapters >= 8;
  }, [grade, g4Puzzle, progress.completedChapters]);
  const g5ExamUnlocked = useMemo(() => {
    if (grade !== 5) return false;
    const solvedAllLabs = (g5Lab?.challengesSolved.length ?? 0) >= 8;
    const completedG5Chapters = progress.completedChapters.filter((id) =>
      id.startsWith('g5-')
    ).length;
    return solvedAllLabs || completedG5Chapters >= 8;
  }, [grade, g5Lab, progress.completedChapters]);
  const g6ExamUnlocked = useMemo(() => {
    if (grade !== 6) return false;
    const solvedAllTrials = (g6Trial?.trialsSolved.length ?? 0) >= 8;
    const completedG6Chapters = progress.completedChapters.filter((id) =>
      id.startsWith('g6-')
    ).length;
    return solvedAllTrials || completedG6Chapters >= 8;
  }, [grade, g6Trial, progress.completedChapters]);

  // Clean HUD panels (mutually exclusive & collapsible) + Mode Layar Bersih (hideUi)
  const [hideUi, setHideUi] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showMissionBox, setShowMissionBox] = useState(false);
  const [showTouchControls, setShowTouchControls] = useState(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent.toLowerCase();
    const isMobileUa = /android|iphone|ipad|ipod|mobile|tablet|silk|kindle/.test(ua);
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const narrow = window.innerWidth <= 1024;
    return hasTouch || coarse || isMobileUa || narrow;
  });
  const touchManualOffRef = useRef(false);
  const [sprintLocked, setSprintLocked] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const callbacksRef = useRef({
    onCollectRewards,
    onNpcTalked,
    onDiscoverRegion,
    onVisitInterior,
    onRecordMission,
    onMarketBalanceChange,
    onCompleteGrade1Region,
    onSavePlaygroundResult,
  });
  callbacksRef.current = {
    onCollectRewards,
    onNpcTalked,
    onDiscoverRegion,
    onVisitInterior,
    onRecordMission,
    onMarketBalanceChange,
    onCompleteGrade1Region,
    onSavePlaygroundResult,
  };
  const startExamRef = useRef<() => void>(() => {});
  const savedArtworksRef = useRef(progress.savedArtworks ?? []);
  savedArtworksRef.current = progress.savedArtworks ?? [];
  const completedRegionsRef = useRef(progress.grade1CompletedRegions ?? []);
  completedRegionsRef.current = progress.grade1CompletedRegions ?? [];
  const g1RegionProgressRef = useRef(g1RegionProgress);
  g1RegionProgressRef.current = g1RegionProgress;
  const currentRegionRef = useRef(currentRegion);
  currentRegionRef.current = currentRegion;

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const syncG2SimProgress = useCallback(() => {
    if (grade === 2) {
      setG2SimProgress(loadGrade2SimProgress());
    }
  }, [grade]);

  const completeUnlockedG1RegionRef = useRef<(rawId?: string | null) => void>(() => {});
  completeUnlockedG1RegionRef.current = (rawId) => {
    if (grade !== 1) return;
    const candidate = rawId ?? currentRegionRef.current.id;
    const targetId = normalizeGrade1RegionId(candidate);
    if (targetId === 'taman-bermain') return;
    if (
      g1RegionProgressRef.current.unlockedSet.has(targetId) &&
      !g1RegionProgressRef.current.completedSet.has(targetId)
    ) {
      callbacksRef.current.onCompleteGrade1Region?.(targetId);
    }
  };

  useEffect(() => {
    sound3d.setEnabled(progress.soundEnabled);
    sound3d.setVolume(progress.soundVolume ?? 0.75);
  }, [progress.soundEnabled, progress.soundVolume]);

  // Auto-activate touch controls immediately on any Android/touch input unless manually turned off
  useEffect(() => {
    const activateIfTouch = () => {
      if (!touchManualOffRef.current) {
        setShowTouchControls(true);
      }
    };
    const onPointerDownTouch = (e: PointerEvent) => {
      if (e.pointerType === 'touch') activateIfTouch();
    };
    window.addEventListener('touchstart', activateIfTouch, { passive: true });
    window.addEventListener('pointerdown', onPointerDownTouch, { passive: true });
    return () => {
      window.removeEventListener('touchstart', activateIfTouch);
      window.removeEventListener('pointerdown', onPointerDownTouch);
    };
  }, []);

  // Reset mission tracking & ALWAYS show pre-challenge Materi explanation whenever active chapter changes
  useEffect(() => {
    setCompletedStationIds([]);
    setNpcsTalkedLocal([]);
    setNpcTriviaSolved({});
    setCarriedItem(null);
    setNearbyG1Action(null);
    setG1Bag(createInitialGrade1Bag(activeChapter.subjectId));
    setActiveGrade1Lab(null);
    setActivePlaygroundGame(null);
    setActiveGrade2Lab(null);
    setNearbyG2Node(null);
    setNearbyG3Node(null);
    setNearbyG4Node(null);
    setNearbyG5Node(null);
    setNearbyG6Node(null);
    setCarriedCrystalLabel(null);
    setActiveG3ChallengeBab(null);
    setActiveG4PuzzleBab(null);
    setActiveG5ChallengeBab(null);
    setActiveG6TrialBab(null);
    setMarketOpen(false);
    setG1CompletedPickups([]);
    setG1NumberPadsLit(0);
    setActiveInterior(null);
    setActiveNpc(null);
    setNpcDialogReply(null);
    setNpcTriviaExpanded(false);
    setActiveClassroomTool(null);
    setActiveRideKind(null);
    setNpcWrongOptions([]);
    setNpcHintStep(0);
    setNearbyNpc(null);
    setNearbyStation(null);
    setIsSeated(false);
    setActiveSeatLabel(null);
    setActiveSeatContext(null);
    setActivePoseState('idle');
    setBriefingOpen(grade !== 1);
    setClassroomLessonOpen(false);
    setClassroomInitialStage('materi');
    setShowCurriculumModal(false);
    setMenuOpen(false);
    setShowMissionBox(false);
    setQuizOpen(false);
    setQuizMode('chapter');
  }, [activeChapter.id, activeChapter.subjectId, grade]);

  // Mount Three.js WorldEngine tailored to activeChapter & chapterMission
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new WorldEngine(
      container,
      {
        theme: worldTheme,
        heroStyle: progress.heroStyle,
        equippedAccessory: progress.equippedAccessory,
        chapterMission,
        grade1Context:
          grade === 1 || grade === 2
            ? {
                subjectId: activeChapter.subjectId,
                chapterId: activeChapter.id,
                religion: progress.religion,
                localRegion: progress.localRegion ?? 'jawa',
                savedArtworks: savedArtworksRef.current,
                completedRegions: completedRegionsRef.current,
              }
            : undefined,
      },
      {
        onHudTick: (data) => {
          setNearbyNpc(data.nearbyNpc);
          setNearbyStation(data.nearbyStation);
          setCarriedItem(data.carriedItem ?? null);
          setNearbyG1Action(data.nearbyGrade1Action ?? null);
          if (data.grade1Bag) {
            setG1Bag(data.grade1Bag);
          }
          if (data.currentRegionId && data.currentRegionName) {
            setCurrentRegion((prev) =>
              prev.id === data.currentRegionId ? prev : { id: data.currentRegionId!, name: data.currentRegionName! }
            );
          }
          if (
            grade === 1 &&
            data.nextTargetRegionId &&
            data.nextTargetRegionName !== undefined
          ) {
            setG1CompassTarget({
              id: data.nextTargetRegionId,
              name: data.nextTargetRegionName,
              dist: data.nextTargetDist ?? 0,
              angle: data.nextTargetAngle ?? 0,
            });
          }
          if (data.activeInteriorId && data.activeInteriorName) {
            setActiveInterior((prev) =>
              prev && prev.id === data.activeInteriorId
                ? prev
                : { id: data.activeInteriorId!, name: data.activeInteriorName! }
            );
          } else {
            setActiveInterior((prev) => (prev === null ? null : null));
          }
          setNearbyG2Node(data.nearbyGrade2Node ?? null);
          setNearbyG3Node(data.nearbyGrade3Node ?? null);
          setNearbyG4Node(data.nearbyGrade4Node ?? null);
          setNearbyG5Node(data.nearbyGrade5Node ?? null);
          setNearbyG6Node(data.nearbyGrade6Node ?? null);
          setCarriedCrystalLabel(data.carriedCrystalLabel ?? null);
          setIsSeated(Boolean(data.isSeated));
          setActiveSeatLabel(data.activeSeatLabel ?? null);
          setActiveSeatContext(data.activeSeatContext ?? null);
          if (data.activePoseState) {
            setActivePoseState(data.activePoseState);
          }
          const rideKind = data.activeRideKind ?? null;
          setActiveRideKind((prev) => (prev === rideKind ? prev : rideKind));
        },
        onCollectItem: (item) => {
          const xpGain = item.kind === 'crystal' ? 12 : 6;
          callbacksRef.current.onCollectRewards(item.valueCoins, item.valueScore, xpGain);
          showNotice(
            item.kind === 'crystal'
              ? `Permata Alam ditemukan! (+${item.valueCoins} Koin)`
              : `+${item.valueCoins} Koin Ilmu · +${xpGain} XP`
          );
        },
        onStationCompleted: (station) => {
          callbacksRef.current.onCollectRewards(10, 60, 20);
          setCompletedStationIds((prev) =>
            prev.includes(station.id) ? prev : [...prev, station.id]
          );
          if (grade === 1) {
            completeUnlockedG1RegionRef.current();
          }
          showNotice(station.completionMessage);
        },
        onGrade1Event: (ev) => {
          if (ev.rewardCoins > 0 || ev.rewardScore > 0 || ev.rewardXp > 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.bagState) {
            setG1Bag(ev.bagState);
          }
          if (ev.type === 'enter-interior' && ev.interiorId) {
            setActiveInterior({ id: ev.interiorId, name: ev.message });
            callbacksRef.current.onVisitInterior?.(ev.interiorId);
            if (grade === 1) {
              completeUnlockedG1RegionRef.current(ev.regionId);
            }
          } else if (ev.type === 'exit-interior') {
            setActiveInterior(null);
          } else if (ev.type === 'discover-region' && ev.regionId) {
            const regMeta = GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === ev.regionId);
            const reg2Meta = GRADE2_OPEN_WORLD_REGIONS.find((r) => r.id === (ev.regionId as string));
            if (regMeta) {
              setCurrentRegion({ id: regMeta.id, name: regMeta.name });
            } else if (reg2Meta) {
              setCurrentRegion({ id: reg2Meta.id, name: reg2Meta.name });
            }
            callbacksRef.current.onDiscoverRegion?.(ev.regionId);
          } else if (ev.type === 'custom-interact') {
            callbacksRef.current.onRecordMission?.(ev.message);
            if (grade === 1 && ev.rewardScore >= 20) {
              completeUnlockedG1RegionRef.current(ev.regionId);
            }
          } else if (ev.type === 'use' || ev.type === 'number-sequence') {
            if (grade === 1) {
              completeUnlockedG1RegionRef.current(ev.regionId);
            }
          } else if (ev.type === 'open-playground-game' && ev.playgroundGameId) {
            setActivePlaygroundGame(ev.playgroundGameId);
          } else if (ev.type === 'open-classroom-lesson') {
            setClassroomInitialStage('materi');
            setClassroomLessonOpen(true);
          } else if (ev.type === 'open-classroom-tool' && ev.classroomTool) {
            if (ev.classroomTool === 'board') {
              setClassroomInitialStage('materi');
              setClassroomLessonOpen(true);
            } else {
              setActiveClassroomTool(ev.classroomTool);
            }
          } else if (ev.type === 'coop-finished' && ev.coopNpcId) {
            const buddyId = ev.coopNpcId;
            const rideType: 'seesaw' | 'swing' | 'slide' =
              buddyId === 'g1-pg-budi' ? 'seesaw' : buddyId === 'g1-pg-nadia' ? 'swing' : 'slide';
            setNpcMemory((prev) => ({
              ...prev,
              [buddyId]: {
                talkCount: prev[buddyId]?.talkCount ?? 1,
                lastChoiceAction: prev[buddyId]?.lastChoiceAction,
                coopCompleted: true,
                lastCoopRide: rideType,
                awaitingClosingRemark: true,
              },
            }));
            window.setTimeout(() => {
              engineRef.current?.openNpcById(buddyId);
            }, 380);
          }
          if (ev.type === 'open-lab' && ev.openLabKind) {
            if (grade === 2) {
              if (ev.openLabKind === 'market-money-shop') {
                setMarketOpen(true);
              } else {
                const mapG1ToG2: Record<Grade1LabKind, Grade2LabKind> = {
                  'word-builder': 'g2-indo-spok',
                  'sentence-builder': 'g2-indo-spok',
                  'math-orchard-cube':
                    activeChapter.id === 'g2-mat-8' ? 'g2-math-geometry' : 'g2-math-ops',
                  'shape-color-sort': 'g2-math-geometry',
                  'pancasila-sort': 'g2-pancasila-musyawarah',
                  'ipas-nature-lab': 'g2-ipas-lab',
                  'pjok-motion-coach': 'g2-pjok-senam',
                  'pjok-health-lab': 'g2-pjok-senam',
                  'seni-studio-music': 'g2-seni-kolase',
                  'english-voice-cards': 'g2-english-cards',
                  'agama-practice': 'g2-agama-practice',
                  'mulok-culture-cards': 'g2-mulok-culture',
                  'market-money-shop': 'g2-math-ops',
                  'combined-exam': 'g2-combined-exam',
                };
                setActiveGrade2Lab(mapG1ToG2[ev.openLabKind] ?? 'g2-math-ops');
              }
            } else {
              setActiveGrade1Lab(ev.openLabKind);
            }
          }
          if (ev.completedPickupId) {
            setG1CompletedPickups((prev) =>
              prev.includes(ev.completedPickupId!) ? prev : [...prev, ev.completedPickupId!]
            );
          }
          if (typeof ev.numberPadCount === 'number') {
            setG1NumberPadsLit(ev.numberPadCount);
          }
          showNotice(ev.message);
        },
        onGrade2Event: (ev) => {
          setG2Sim(ev.simState);
          if (ev.rewardCoins !== 0 || ev.rewardScore !== 0 || ev.rewardXp !== 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.type === 'open-market') {
            setMarketOpen(true);
          }
          showNotice(ev.message);
        },
        onGrade3Event: (ev) => {
          setG3Exp(ev.expState);
          if (ev.rewardCoins !== 0 || ev.rewardScore !== 0 || ev.rewardXp !== 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.type === 'open-challenge') {
            setActiveG3ChallengeBab(ev.bab);
          } else if (ev.type === 'open-kuil-exam') {
            startExamRef.current();
          }
          showNotice(ev.message);
        },
        onGrade4Event: (ev) => {
          setG4Puzzle(ev.puzzleState);
          setCarriedCrystalLabel(ev.carriedCrystalLabel ?? null);
          if (ev.rewardCoins !== 0 || ev.rewardScore !== 0 || ev.rewardXp !== 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.type === 'open-puzzle') {
            setActiveG4PuzzleBab(ev.bab);
          } else if (ev.type === 'open-istana-exam') {
            startExamRef.current();
          }
          showNotice(ev.message);
        },
        onGrade5Event: (ev) => {
          setG5Lab(ev.labState);
          if (ev.rewardCoins !== 0 || ev.rewardScore !== 0 || ev.rewardXp !== 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.type === 'open-lab-challenge') {
            setActiveG5ChallengeBab(ev.bab);
          } else if (ev.type === 'open-grade5-exam') {
            startExamRef.current();
          }
          showNotice(ev.message);
        },
        onGrade6Event: (ev) => {
          setG6Trial(ev.trialState);
          if (ev.rewardCoins !== 0 || ev.rewardScore !== 0 || ev.rewardXp !== 0) {
            callbacksRef.current.onCollectRewards(
              ev.rewardCoins,
              ev.rewardScore,
              ev.rewardXp
            );
          }
          if (ev.type === 'open-trial') {
            setActiveG6TrialBab(ev.bab);
          } else if (ev.type === 'open-grade6-exam') {
            startExamRef.current();
          }
          showNotice(ev.message);
        },
        onOpenNpc: (npc) => {
          setActiveNpc(npc);
          setNpcDialogReply(null);
          setG2NpcPendingChoice(null);
          setNpcTriviaExpanded(false);
          setNpcWrongOptions([]);
          setNpcHintStep(0);
          setTriviaFeedback(null);
          callbacksRef.current.onNpcTalked(npc.id);
          setNpcsTalkedLocal((prev) =>
            prev.includes(npc.id) ? prev : [...prev, npc.id]
          );
        },
        onContextLost: (lost) => {
          setContextLost(lost);
        },
      }
    );

    engineRef.current = engine;
    if (grade === 1) {
      setG1Bag(
        engine.getGrade1BagState() ?? createInitialGrade1Bag(activeChapter.subjectId)
      );
      if (initialRegionId) {
        const targetId = normalizeGrade1RegionId(initialRegionId);
        engine.teleportToRegion(targetId);
        const regMeta = GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === targetId);
        if (regMeta) {
          setCurrentRegion({ id: regMeta.id, name: regMeta.name });
        }
        callbacksRef.current.onDiscoverRegion?.(targetId);
      }
    } else if (grade === 2) {
      setG2Sim(engine.getGrade2SimState());
      setG1Bag(
        engine.getGrade1BagState() ?? createInitialGrade1Bag(activeChapter.subjectId)
      );
      if (initialRegionId) {
        const mappedG2 = mapRegionToGrade2Spawn(initialRegionId);
        if (mappedG2) {
          engine.teleportTo(mappedG2.spawnX, mappedG2.spawnZ, mappedG2.yaw);
          setCurrentRegion({ id: mappedG2.id, name: mappedG2.name });
          callbacksRef.current.onDiscoverRegion?.(mappedG2.id);
        }
      } else if (activeChapter.subjectId !== 'matematika' && g2FlowMeta) {
        engine.teleportTo(g2FlowMeta.spawnX, g2FlowMeta.spawnZ, g2FlowMeta.spawnYaw);
      }
    } else if (grade === 3) {
      setG3Exp(engine.getGrade3ExpState());
    } else if (grade === 4) {
      setG4Puzzle(engine.getGrade4PuzzleState());
    } else if (grade === 5) {
      setG5Lab(engine.getGrade5LabState());
    } else if (grade === 6) {
      setG6Trial(engine.getGrade6TrialState());
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [
    grade,
    worldTheme,
    chapterMission,
    activeChapter.id,
    activeChapter.subjectId,
    progress.religion,
    progress.localRegion,
    progress.heroStyle,
    progress.equippedAccessory,
    initialRegionId,
    showNotice,
  ]);

  // Update 3D Gallery Easels live without resetting WebGL scene when saving artworks
  useEffect(() => {
    if (grade === 1 || grade === 2) {
      engineRef.current?.updateGrade1Easels(progress.savedArtworks ?? []);
    }
  }, [grade, progress.savedArtworks]);

  // Sync sequential Grade 1 region gate visuals live without resetting WebGL
  useEffect(() => {
    if (grade === 1) {
      engineRef.current?.updateGrade1RegionProgress(
        progress.grade1CompletedRegions ?? []
      );
    }
  }, [grade, progress.grade1CompletedRegions]);

  const anyOverlayOpen =
    Boolean(activeNpc) ||
    briefingOpen ||
    classroomLessonOpen ||
    activeClassroomTool !== null ||
    showCurriculumModal ||
    quizOpen ||
    marketOpen ||
    activeGrade1Lab !== null ||
    activePlaygroundGame !== null ||
    activeGrade2Lab !== null ||
    activeG3ChallengeBab !== null ||
    activeG4PuzzleBab !== null ||
    activeG5ChallengeBab !== null ||
    activeG6TrialBab !== null;

  useEffect(() => {
    engineRef.current?.setPaused(anyOverlayOpen);
  }, [anyOverlayOpen]);

  // Keyboard shortcuts H (toggle Hide UI) and Escape (close modals/panels)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && !anyOverlayOpen) {
        setHideUi((v) => !v);
      } else if (e.code === 'Escape') {
        if (activeClassroomTool !== null) setActiveClassroomTool(null);
        else if (activePlaygroundGame !== null) setActivePlaygroundGame(null);
        else if (activeGrade1Lab !== null) setActiveGrade1Lab(null);
        else if (activeGrade2Lab !== null) setActiveGrade2Lab(null);
        else if (activeG3ChallengeBab !== null) setActiveG3ChallengeBab(null);
        else if (activeG4PuzzleBab !== null) setActiveG4PuzzleBab(null);
        else if (activeG5ChallengeBab !== null) setActiveG5ChallengeBab(null);
        else if (activeG6TrialBab !== null) setActiveG6TrialBab(null);
        else if (marketOpen) setMarketOpen(false);
        else if (quizOpen) setQuizOpen(false);
        else if (classroomLessonOpen) setClassroomLessonOpen(false);
        else if (showCurriculumModal) setShowCurriculumModal(false);
        else if (briefingOpen) {
          onMarkChapterStudied(activeChapter.id);
          setBriefingOpen(false);
        } else if (activeNpc) {
          engineRef.current?.triggerNpcTalk(null);
          setActiveNpc(null);
        }
        else if (menuOpen) setMenuOpen(false);
        else if (showMissionBox) setShowMissionBox(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    anyOverlayOpen,
    activeNpc,
    briefingOpen,
    classroomLessonOpen,
    activeClassroomTool,
    showCurriculumModal,
    quizOpen,
    marketOpen,
    activeGrade1Lab,
    activePlaygroundGame,
    activeGrade2Lab,
    activeG3ChallengeBab,
    activeG4PuzzleBab,
    activeG5ChallengeBab,
    activeG6TrialBab,
    menuOpen,
    showMissionBox,
    activeChapter.id,
    onMarkChapterStudied,
  ]);

  const handleConfirmBriefing = () => {
    onMarkChapterStudied(activeChapter.id);
    setBriefingOpen(false);
  };

  const closeNpcModal = () => {
    if (activeNpc) {
      const npcId = activeNpc.id;
      setNpcMemory((prev) => ({
        ...prev,
        [npcId]: {
          ...(prev[npcId] ?? { talkCount: 0 }),
          talkCount: (prev[npcId]?.talkCount ?? 0) + 1,
          awaitingClosingRemark: false,
        },
      }));
    }
    engineRef.current?.triggerNpcTalk(null);
    setNpcDialogReply(null);
    setG2NpcPendingChoice(null);
    setNpcTriviaExpanded(false);
    setActiveNpc(null);
  };

  const handleAnswerNpcTrivia = (
    npc: NpcDefinition,
    optionIdx: number,
    overrideTrivia?: NpcTrivia
  ) => {
    const trivia = overrideTrivia ?? npc.trivia;
    if (npcTriviaSolved[npc.id] || npcWrongOptions.includes(optionIdx)) return;
    const isCorrect = optionIdx === trivia.correctIndex;

    if (isCorrect) {
      sound3d.playMissionComplete();
      engineRef.current?.triggerNpcCelebrate(npc.id);
      setNpcTriviaSolved((prev) => ({ ...prev, [npc.id]: true }));
      onCollectRewards(trivia.rewardCoins, trivia.rewardScore, 25);
      if (grade === 1) {
        completeUnlockedG1RegionRef.current();
      }
      setTriviaFeedback({
        correct: true,
        message: `Benar! +${trivia.rewardCoins} Koin, +${trivia.rewardScore} Skor & +25 XP. ${trivia.explanation}`,
      });
    } else {
      sound3d.playAlertCue();
      const nextWrong = [...npcWrongOptions, optionIdx];
      setNpcWrongOptions(nextWrong);
      const nextHint: 0 | 1 | 2 = nextWrong.length === 1 ? 1 : 2;
      setNpcHintStep(nextHint);
      const hintText =
        trivia.hints?.[nextHint - 1] ??
        (nextHint === 1
          ? 'Baca ulang pertanyaannya pelan-pelan dan perhatikan petunjuk di sekitar kita!'
          : trivia.explanation);
      setTriviaFeedback({
        correct: false,
        message: `Belum tepat — yuk kita periksa lagi! Petunjuk ${nextHint}: ${hintText}`,
      });
    }
  };

  const startChapterQuiz = useCallback(
    (mode: 'chapter' | 'exam' = 'chapter') => {
      onMarkChapterStudied(activeChapter.id);
      engineRef.current?.triggerNpcTalk(null);
      setActiveNpc(null);
      setBriefingOpen(false);
      setMarketOpen(false);
      setActiveG3ChallengeBab(null);
      setActiveG4PuzzleBab(null);
      setActiveG5ChallengeBab(null);
      setActiveG6TrialBab(null);
      setQuizMode(mode);
      setQuizOpen(true);
    },
    [activeChapter.id, onMarkChapterStudied]
  );

  startExamRef.current = () => startChapterQuiz('exam');

  const activeQuizQuestions =
    quizMode === 'exam' && grade === 2
      ? g2ExamScope === 'combined' && combinedExamQuestions.length > 0
        ? combinedExamQuestions
        : g2ExamQuestions.length > 0
        ? g2ExamQuestions
        : combinedExamQuestions
      : quizMode === 'exam' && grade !== 2 && combinedExamQuestions.length > 0
      ? combinedExamQuestions
      : activeChapter.questions;

  const handleCompleteAdaptiveQuiz = (res: AdaptiveQuizResult) => {
    const pct = res.scorePct;
    if (quizMode === 'exam' && grade === 1) {
      if (pct >= 60) {
        onRecordMission?.('g1-combined-exam');
      }
      onCompleteSubjectExam(
        getSubjectExamId(1, activeChapter.subjectId, progress.religion),
        pct,
        1,
        activeChapter.subjectId
      );
    } else if (quizMode === 'exam' && grade === 2) {
      if (g2ExamScope === 'combined') {
        if (pct >= 60) {
          onRecordMission?.('g2-combined-exam');
        }
        onCompleteSubjectExam(
          getSubjectExamId(2, activeChapter.subjectId, progress.religion),
          pct,
          2,
          activeChapter.subjectId
        );
      } else {
        onCompleteSubjectExam(
          getSubjectExamId(2, 'matematika', progress.religion),
          pct,
          2,
          'matematika'
        );
      }
    } else if (quizMode === 'exam' && grade === 3) {
      if (pct >= 60) {
        setG3Exp(engineRef.current?.markGrade3KuilCompleted() ?? g3Exp);
      }
      onCompleteSubjectExam(
        getSubjectExamId(3, activeChapter.subjectId, progress.religion),
        pct,
        3,
        activeChapter.subjectId
      );
    } else if (quizMode === 'exam' && grade === 4) {
      if (pct >= 60) {
        setG4Puzzle(engineRef.current?.markGrade4IstanaCompleted() ?? g4Puzzle);
      }
      onCompleteSubjectExam(
        getSubjectExamId(4, activeChapter.subjectId, progress.religion),
        pct,
        4,
        activeChapter.subjectId
      );
    } else if (quizMode === 'exam' && grade === 5) {
      if (pct >= 60) {
        setG5Lab(engineRef.current?.markGrade5AltarCompleted() ?? g5Lab);
      }
      onCompleteSubjectExam(
        getSubjectExamId(5, activeChapter.subjectId, progress.religion),
        pct,
        5,
        activeChapter.subjectId
      );
    } else if (quizMode === 'exam' && grade === 6) {
      if (pct >= 60) {
        setG6Trial(engineRef.current?.markGrade6ThroneCompleted() ?? g6Trial);
      }
      onCompleteSubjectExam(
        getSubjectExamId(6, activeChapter.subjectId, progress.religion),
        pct,
        6,
        activeChapter.subjectId
      );
    } else {
      onCompleteChapterQuiz(
        activeChapter,
        pct,
        res.firstTryCorrect * 5,
        res.firstTryCorrect * 15,
        res
      );
      if (grade === 1 && pct >= 60) {
        completeUnlockedG1RegionRef.current();
      }
    }
  };

  const stationsDoneCount = completedStationIds.length;
  const stationsTotal = chapterMission.stations.length;
  const allStationsDone = stationsTotal > 0 && stationsDoneCount >= stationsTotal;
  const alreadyCompletedChapter = progress.completedChapters.includes(activeChapter.id);
  const mentorNpc = chapterMission.chapterNpcsOverrides[0];
  const g2BagCropsCount = g2Sim
    ? g2Sim.cropsInBag.wortel +
      g2Sim.cropsInBag.jagung +
      g2Sim.cropsInBag.kubis +
      g2Sim.cropsInBag.tomat
    : 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-sky-200 select-none">
      {/* Three.js WebGL Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        aria-label={`Dunia 3D ${worldTheme.worldName} - ${activeChapter.title}`}
      />

      {/* WebGL Context Lost Safe Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center space-y-3">
          <h2 className="font-display text-2xl font-bold">
            Konteks Grafis 3D Sedang Dipulihkan
          </h2>
          <p className="text-sm text-slate-300 max-w-md">
            Peramban sempat menjeda tampilan WebGL. Muat ulang halaman jika tampilan tidak otomatis kembali.
          </p>
        </div>
      )}

      {/* TOP SLIM TRANSLUCENT HUD: Kelas, Mapel, Koin, XP, Level + Collapsible Menu & Hide UI */}
      {!anyOverlayOpen && (
        <div className="absolute top-2.5 inset-x-2.5 sm:top-3 sm:inset-x-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
          {!hideUi ? (
            <div className="flex flex-col items-start gap-1.5 min-w-0 max-w-[calc(100vw-110px)]">
              <div className="pointer-events-auto bg-slate-950/45 border border-white/15 text-white rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs min-w-0 max-w-full">
                <span className="font-extrabold text-amber-300 whitespace-nowrap shrink-0">
                  Kelas {grade}
                </span>
                <span aria-hidden="true" className="text-white/35 hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline text-slate-100 font-semibold truncate max-w-[180px] md:max-w-[260px]">
                  {subjectMeta.shortName} Bab {activeChapter.chapterNumber}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="font-mono font-bold tabular-nums text-amber-300 flex items-center gap-1 whitespace-nowrap shrink-0">
                  <Coins className="w-3.5 h-3.5 shrink-0" />
                  {progress.coins}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="font-mono font-bold tabular-nums text-emerald-300 whitespace-nowrap shrink-0">
                  {progress.xp} XP
                </span>
                <span aria-hidden="true" className="text-white/35 hidden xs:inline sm:inline">
                  ·
                </span>
                <span className="font-mono font-bold tabular-nums text-sky-300 whitespace-nowrap shrink-0">
                  Lv.{levelInfo.level}
                </span>
              </div>

              {/* Compact Grade 1 Subject World HUD Strip (Clean minimal mode inside Sekolah Nusantara classroom) */}
              {grade === 1 && g1FlowMeta && (
                activeInterior?.id === 'sekolah-nusantara' ? (
                  <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                    <div className="bg-slate-950/65 border border-white/15 text-white rounded-lg px-2.5 py-1 shadow-sm text-[11px] font-bold flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                      <span className="text-sky-200 font-extrabold">Sekolah Nusantara · Kelas 1</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.exitInterior()}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Keluar Kelas</span>
                    </button>
                  </div>
                ) : (
                <>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                    <div className="bg-slate-950/60 border border-white/15 text-white rounded-lg px-2.5 py-1 shadow-sm text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                      <span className="text-sky-300 font-extrabold truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                        {activeInterior ? activeInterior.name : currentRegion.name}
                      </span>
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <span className="font-mono text-emerald-200 truncate">
                        {activeChapter.subjectId === 'matematika'
                          ? `Bagus:${g1Bag.goodFruits} Busuk:${g1Bag.rottenFruits}${g1Bag.cubeNetInspected ? ' Kubus✓' : ''}`
                          : activeChapter.subjectId === 'pancasila'
                          ? `Sampah:${g1Bag.trashCollected} Pilah:${g1Bag.trashSorted}/6`
                          : activeChapter.subjectId === 'ipas'
                          ? `Mekar:${g1Bag.plantsBloomed}/3${g1Bag.hasWaterBucket ? ' Air✓' : ''}`
                          : activeChapter.subjectId === 'pjok'
                          ? `Lompat:${g1Bag.hurdlesJumped}/3 Titian:${g1Bag.balanceSuccess ? '✓' : '0/1'} Cuci:${g1Bag.handWashed ? '✓' : '0/1'}`
                          : activeChapter.subjectId === 'seni-budaya'
                          ? `Warna:${g1Bag.colorsMixed} Nada:${g1Bag.musicNotesPlayed}`
                          : activeChapter.subjectId === 'bahasa-inggris'
                          ? `Kata:${g1Bag.englishWordsHeard}/6`
                          : activeChapter.subjectId === 'muatan-lokal'
                          ? `Pos:${g1Bag.stepsDiscovered.length}/3 Musik:${g1Bag.musicNotesPlayed}`
                          : activeChapter.subjectId === 'agama'
                          ? `Pos Akhlak:${g1Bag.stepsDiscovered.length}/3`
                          : `Kata:${g1Bag.wordsAssembled} Balok:${g1CompletedPickups.length}/${GRADE1_PICKUP_ITEMS.length} Ubin:${g1NumberPadsLit}/5`}
                      </span>
                    </div>

                    {!activeInterior && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.goToSchoolClassroom()}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                        <span>Kelas Ibu Dewi</span>
                      </button>
                    )}

                    {g1CompassTarget && (
                      <button
                        type="button"
                        onClick={() => setShowMissionBox(true)}
                        title={`Kompas Tujuan: ${g1CompassTarget.name} (${Math.round(g1CompassTarget.dist)}m)`}
                        className="px-2.5 py-1 rounded-lg bg-slate-950/75 hover:bg-slate-950/90 border border-amber-400/45 text-amber-200 font-bold text-[11px] shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Navigation
                          className="w-3.5 h-3.5 text-amber-300 shrink-0"
                          style={{ transform: `rotate(${g1CompassTarget.angle}rad)` }}
                        />
                        <span className="truncate max-w-[165px]">
                          Tujuan: {g1CompassTarget.name} · {Math.round(g1CompassTarget.dist)}m
                        </span>
                      </button>
                    )}

                    {activeInterior && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.exitInterior()}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Keluar Ruangan</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setActiveGrade1Lab(g1ChapterActivity?.labKind ?? g1FlowMeta.labKind)
                      }
                      className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                      <span>{g1ChapterActivity?.activityTitle ?? g1FlowMeta.labTitle}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (activeInterior) {
                          engineRef.current?.exitInterior();
                        }
                        engineRef.current?.teleportToRegion('taman-bermain');
                        setCurrentRegion({ id: 'taman-bermain', name: 'Taman Bermain Ceria' });
                        showNotice('Menuju Taman Bermain Ceria! Ayo bermain & coba 5 mini-game!');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Taman Bermain</span>
                    </button>

                    {activeChapter.subjectId === 'agama' && onSelectReligion && (
                      <select
                        aria-label="Pilih Agama Dunia Kerohanian"
                        value={progress.religion}
                        onChange={(e) => onSelectReligion(e.target.value as ReligionId)}
                        className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/20 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {RELIGIONS.map((r) => (
                          <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                            {r.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {activeChapter.subjectId === 'muatan-lokal' && onSelectLocalRegion && (
                      <select
                        aria-label="Pilih Daerah Kampung Budaya"
                        value={progress.localRegion ?? 'jawa'}
                        onChange={(e) => onSelectLocalRegion(e.target.value as LocalRegionId)}
                        className="px-2 py-1 rounded-lg bg-slate-950/70 border border-white/20 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {LOCAL_REGIONS.map((reg) => (
                          <option key={reg.id} value={reg.id} className="bg-slate-900 text-white">
                            {reg.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {activeChapter.subjectId === 'ipas' && g1Bag.chasedByPredator && !g1Bag.inSafeZone && (
                    <div
                      role="alert"
                      className="pointer-events-none bg-rose-600/95 text-white rounded-lg px-2.5 py-1 shadow-md border border-rose-200 text-[11px] font-extrabold flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Awas Serigala Hutan! Lari ke Zona Aman Hijau!</span>
                    </div>
                  )}

                  {activeChapter.subjectId === 'ipas' && g1Bag.inSafeZone && (
                    <div className="pointer-events-none bg-emerald-700/85 text-emerald-50 rounded-lg px-2.5 py-1 shadow-sm border border-emerald-300/40 text-[11px] font-extrabold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Zona Aman Hijau ✓</span>
                    </div>
                  )}

                  {carriedItem && (
                    <div className="pointer-events-none bg-amber-400/90 text-slate-950 rounded-lg px-2.5 py-1 shadow-sm border border-amber-200 text-[11px] font-extrabold flex items-center gap-1.5 max-w-full truncate">
                      <Hand className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        Bawa {carriedItem.shortLabel} → Antar ke {carriedItem.targetLabel}
                      </span>
                    </div>
                  )}
                </>
                )
              )}

              {/* Grade 2 Desa Ceria Open-World + Simulation HUD Strip */}
              {grade === 2 && g2Sim && (
                <>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                    <div className="bg-emerald-950/75 text-emerald-100 rounded-lg px-2.5 py-1 shadow-sm border border-emerald-400/35 text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                      <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                      <span className="text-sky-200 font-extrabold truncate">
                        {activeInterior ? activeInterior.name : currentRegion.name}
                      </span>
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <Sprout className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="truncate font-mono">
                        ⭐ {g2SimProgress.totalStars} · Poin {g2SimProgress.points} · Sayur {g2BagCropsCount} · Ternak {g2Sim.eggsAndMilk}
                      </span>
                    </div>

                    {activeInterior && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.exitInterior()}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Keluar Ruangan</span>
                      </button>
                    )}

                    {g2FlowMeta && (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveGrade2Lab(g2ChapterActivity?.labKind ?? g2FlowMeta.labKind)
                        }
                        className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                        <span>{g2ChapterActivity?.labButtonLabel ?? g2FlowMeta.labButtonLabel}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (activeInterior) {
                          engineRef.current?.exitInterior();
                        }
                        engineRef.current?.teleportToRegion('taman-bermain');
                        setCurrentRegion({ id: 'taman-bermain', name: PLAYGROUND_ARENA_META[2].name });
                        showNotice(PLAYGROUND_ARENA_META[2].notice);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{PLAYGROUND_ARENA_META[2].shortLabel}</span>
                    </button>

                    {activeChapter.subjectId === 'agama' && onSelectReligion && (
                      <select
                        aria-label="Pilih Agama Rumah Ibadah Kelas 2"
                        value={progress.religion}
                        onChange={(e) => onSelectReligion(e.target.value as ReligionId)}
                        className="px-2 py-1 rounded-lg bg-slate-950/75 border border-white/20 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {RELIGIONS.map((r) => (
                          <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                            {r.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {activeChapter.subjectId === 'muatan-lokal' && onSelectLocalRegion && (
                      <select
                        aria-label="Pilih Daerah Sanggar Budaya Kelas 2"
                        value={progress.localRegion ?? 'jawa'}
                        onChange={(e) => onSelectLocalRegion(e.target.value as LocalRegionId)}
                        className="px-2 py-1 rounded-lg bg-slate-950/75 border border-white/20 text-white text-[11px] font-bold cursor-pointer"
                      >
                        {LOCAL_REGIONS.map((reg) => (
                          <option key={reg.id} value={reg.id} className="bg-slate-900 text-white">
                            {reg.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </>
              )}

              {/* Compact Hutan Misteri Exploration HUD strip strictly for Grade 3 */}
              {grade === 3 && g3Exp && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                  <div className="bg-slate-950/70 text-sky-100 rounded-lg px-2.5 py-1 shadow-sm border border-sky-400/35 text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                    <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                    <span className="text-sky-200 font-extrabold truncate">
                      {activeInterior ? activeInterior.name : currentRegion.name}
                    </span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="truncate font-mono">
                      Petunjuk: {g3Exp.cluesFound.length}/2 · Spesimen: {g3Exp.specimensObserved.length}/3 · Misi: {g3Exp.challengesSolved.length}/8
                    </span>
                  </div>
                  {activeInterior && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.exitInterior()}
                      className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Keluar Ruangan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (activeInterior) engineRef.current?.exitInterior();
                      engineRef.current?.teleportToRegion('taman-bermain');
                      setCurrentRegion({ id: 'taman-bermain', name: PLAYGROUND_ARENA_META[3].name });
                      showNotice(PLAYGROUND_ARENA_META[3].notice);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{PLAYGROUND_ARENA_META[3].shortLabel}</span>
                  </button>
                </div>
              )}

              {/* Compact Pulau Teka-Teki Puzzle Adventure strip strictly for Grade 4 */}
              {grade === 4 && g4Puzzle && (
                <>
                  <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                    <div className="bg-slate-900/75 text-cyan-100 rounded-lg px-2.5 py-1 shadow-sm border border-cyan-400/35 text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                      <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                      <span className="text-sky-200 font-extrabold truncate">
                        {activeInterior ? activeInterior.name : currentRegion.name}
                      </span>
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <Puzzle className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      <span className="truncate font-mono">
                        Jembatan: {g4Puzzle.bridgeExtended ? 'Terbuka' : 'Terkunci'} · Pintu: {g4Puzzle.doorsUnlocked.length}/2 · Kristal: {g4Puzzle.placedCrystals.length}/3
                      </span>
                    </div>
                    {activeInterior && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.exitInterior()}
                        className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Keluar Ruangan</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (activeInterior) engineRef.current?.exitInterior();
                        engineRef.current?.teleportToRegion('taman-bermain');
                        setCurrentRegion({ id: 'taman-bermain', name: PLAYGROUND_ARENA_META[4].name });
                        showNotice(PLAYGROUND_ARENA_META[4].notice);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{PLAYGROUND_ARENA_META[4].shortLabel}</span>
                    </button>
                  </div>
                  {carriedCrystalLabel && (
                    <div className="pointer-events-none bg-amber-400/90 text-slate-950 rounded-lg px-2.5 py-1 shadow-sm border border-amber-200 text-[11px] font-extrabold flex items-center gap-1.5 max-w-full truncate">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        Bawa {carriedCrystalLabel} → Pasang di alas warna Gua Kristal
                      </span>
                    </div>
                  )}
                </>
              )}

              {/* Compact Laboratorium Ilmuwan Muda strip strictly for Grade 5 */}
              {grade === 5 && g5Lab && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                  <div className="bg-slate-900/75 text-sky-100 rounded-lg px-2.5 py-1 shadow-sm border border-sky-400/35 text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                    <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                    <span className="text-sky-200 font-extrabold truncate">
                      {activeInterior ? activeInterior.name : currentRegion.name}
                    </span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span className="truncate font-mono">
                      Riset Lab: {g5Lab.challengesSolved.length}/8 · Altar Ujian: {g5Lab.altarCompleted ? 'Lulus' : g5ExamUnlocked ? 'Terbuka' : 'Belum'}
                    </span>
                  </div>
                  {activeInterior && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.exitInterior()}
                      className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Keluar Ruangan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (activeInterior) engineRef.current?.exitInterior();
                      engineRef.current?.teleportToRegion('taman-bermain');
                      setCurrentRegion({ id: 'taman-bermain', name: PLAYGROUND_ARENA_META[5].name });
                      showNotice(PLAYGROUND_ARENA_META[5].notice);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{PLAYGROUND_ARENA_META[5].shortLabel}</span>
                  </button>
                </div>
              )}

              {/* Compact Kerajaan Penjaga Ilmu strip strictly for Grade 6 */}
              {grade === 6 && g6Trial && (
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full">
                  <div className="bg-amber-950/75 text-amber-100 rounded-lg px-2.5 py-1 shadow-sm border border-amber-400/40 text-[11px] font-bold flex items-center gap-2 max-w-full truncate">
                    <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                    <span className="text-amber-200 font-extrabold truncate">
                      {activeInterior ? activeInterior.name : currentRegion.name}
                    </span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="truncate font-mono">
                      Ujian Cendekia: {g6Trial.trialsSolved.length}/8 · Singgasana: {g6Trial.throneCompleted ? 'Penjaga Ilmu' : g6ExamUnlocked ? 'Terbuka' : 'Belum'}
                    </span>
                  </div>
                  {activeInterior && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.exitInterior()}
                      className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Keluar Ruangan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (activeInterior) engineRef.current?.exitInterior();
                      engineRef.current?.teleportToRegion('taman-bermain');
                      setCurrentRegion({ id: 'taman-bermain', name: PLAYGROUND_ARENA_META[6].name });
                      showNotice(PLAYGROUND_ARENA_META[6].notice);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[11px] shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{PLAYGROUND_ARENA_META[6].shortLabel}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div />
          )}

          {/* Top-Right Compact Action Icons: Collapsible Menu & Hide UI Toggle */}
          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {!hideUi && (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setShowMissionBox(false);
                }}
                title="Menu, Pengaturan, Suara & Pilih Bab"
                aria-label="Buka Menu Permainan"
                aria-expanded={menuOpen}
                className={`h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors ${
                  menuOpen
                    ? 'bg-slate-900 border-amber-300/60 text-amber-300'
                    : 'bg-slate-950/50 hover:bg-slate-950/75 border-white/20 text-white'
                }`}
              >
                <Menu className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Menu</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setHideUi((v) => !v);
                setMenuOpen(false);
                setShowMissionBox(false);
              }}
              title={hideUi ? 'Tampilkan Antarmuka [H]' : 'Mode Layar Bersih / Sembunyikan UI [H]'}
              aria-label={hideUi ? 'Tampilkan Antarmuka' : 'Sembunyikan Antarmuka'}
              className={`h-9 ${
                hideUi ? 'px-2.5' : 'w-9'
              } rounded-xl bg-slate-950/45 hover:bg-slate-950/75 border border-white/20 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors`}
            >
              {hideUi ? (
                <>
                  <Eye className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Tampilkan UI</span>
                </>
              ) : (
                <EyeOff className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* COLLAPSIBLE MENU PANEL (Menu Utama, Suara, Pengaturan, Pilih Bab) */}
      {!hideUi && !anyOverlayOpen && menuOpen && (
        <div
          className="absolute top-13 right-2.5 sm:top-14 sm:right-3 z-30 w-60 bg-slate-950/90 border border-white/20 text-white rounded-2xl p-2.5 shadow-2xl space-y-1 text-xs"
          role="menu"
        >
          <div className="px-2 py-1 flex items-center justify-between border-b border-white/10 mb-1">
            <span className="font-extrabold text-amber-300 text-[11px]">
              Menu & Pengaturan
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Tutup Menu"
              className="w-6 h-6 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setShowCurriculumModal(true);
            }}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 font-bold text-left cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pilih Mapel & Bab</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              if (grade === 1) {
                setClassroomInitialStage('materi');
                setClassroomLessonOpen(true);
              } else {
                setBriefingOpen(true);
              }
            }}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 font-bold text-left cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Baca Materi Bab {activeChapter.chapterNumber}</span>
          </button>

          {hasPassedExamInGrade && onTriggerGradeUp && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onTriggerGradeUp(grade);
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 flex items-center gap-2 font-extrabold text-left cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>{grade < 6 ? `Naik Kelas ${grade + 1}!` : 'Wisuda SD!'}</span>
            </button>
          )}

          <div className="border-t border-white/10 my-1" />

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setActivePlaygroundGame('math');
            }}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 font-bold text-left cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-violet-400 shrink-0" />
            <span className="truncate">{PLAYGROUND_ARENA_META[grade].name}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center justify-between font-semibold cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span>Suara & Musik</span>
            </span>
            <span className="text-[11px] font-mono text-amber-300">
              {progress.soundEnabled ? 'Aktif' : 'Mati'}
            </span>
          </button>

          {onChangeSoundVolume && (
            <div className="px-2.5 py-1.5 rounded-xl bg-white/5 flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-300 shrink-0">Vol</span>
              <input
                type="range"
                aria-label="Volume Suara Permainan"
                min={0}
                max={100}
                step={5}
                value={Math.round((progress.soundVolume ?? 0.75) * 100)}
                onChange={(e) => onChangeSoundVolume(Number(e.target.value) / 100)}
                className="w-full accent-orange-400 cursor-pointer"
              />
              <span className="text-[10px] font-mono text-amber-300 w-8 text-right tabular-nums shrink-0">
                {Math.round((progress.soundVolume ?? 0.75) * 100)}%
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              setShowTouchControls((v) => {
                const next = !v;
                touchManualOffRef.current = !next;
                return next;
              })
            }
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center justify-between font-semibold cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Joystick Sentuh</span>
            </span>
            <span className="text-[11px] font-mono text-amber-300">
              {showTouchControls ? 'Aktif' : 'Mati'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              engineRef.current?.resetCameraBehindPlayer();
              setMenuOpen(false);
            }}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 font-semibold text-left cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Pusatkan Kamera</span>
          </button>

          <button
            type="button"
            onClick={() => {
              engineRef.current?.respawnToVillage();
              setMenuOpen(false);
            }}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 font-semibold text-left cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Kembali ke Awal Pulau</span>
          </button>

          <div className="border-t border-white/10 my-1" />

          <button
            type="button"
            onClick={onExitToMenu}
            className="w-full px-2.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 flex items-center gap-2 font-bold text-left cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Kembali ke Menu Utama</span>
          </button>

          <p className="px-2 pt-1 text-[10px] text-slate-400 leading-snug">
            Keyboard: WASD/Panah gerak · Shift lari · Spasi lompat · E aksi · H layar bersih
          </p>
        </div>
      )}

      {/* RIGHT-SIDE COLLAPSIBLE MATERI & MISI PANEL (Icon Only When Closed) */}
      {!hideUi && !anyOverlayOpen && !menuOpen && (
        <div className="absolute top-13 right-2.5 sm:top-14 sm:right-3 z-10 flex flex-col items-end">
          {!showMissionBox ? (
            <button
              type="button"
              onClick={() => setShowMissionBox(true)}
              title={`Buka Panel Materi & Misi (${stationsDoneCount}/${stationsTotal})`}
              aria-label="Buka Panel Materi dan Misi"
              className="w-10 h-10 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 border border-white/20 text-amber-300 flex items-center justify-center shadow-md cursor-pointer relative transition-colors"
            >
              <Target className="w-5 h-5" />
              <span className="sr-only">Panel Materi dan Misi</span>
            </button>
          ) : (
            <div className="w-60 sm:w-64 bg-slate-950/80 border border-white/15 text-white rounded-2xl p-3 shadow-xl space-y-2.5 text-xs max-h-[58vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold text-amber-300 truncate">
                    {subjectMeta.shortName} · Bab {activeChapter.chapterNumber}
                  </p>
                  <p className="text-[10px] text-slate-300 truncate">
                    {chapterMission.zoneTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMissionBox(false)}
                  aria-label="Tutup Panel Materi dan Misi"
                  className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-slate-200 leading-snug">
                {chapterMission.objectiveBanner}
              </p>

              {/* Compact Checklist */}
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-200 truncate">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        npcsTalkedLocal.includes(mentorNpc.id)
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">Mentor {mentorNpc.name}</span>
                  </span>
                  <span className="font-mono text-[10px] font-bold text-emerald-300 shrink-0">
                    {npcsTalkedLocal.includes(mentorNpc.id) ? 'Sudah' : 'Belum'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-200 truncate">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        allStationsDone ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{chapterMission.missionVerb}</span>
                  </span>
                  <span className="font-mono font-bold tabular-nums text-sky-300 shrink-0">
                    {stationsDoneCount}/{stationsTotal}
                  </span>
                </div>
              </div>

              {/* Station Chips */}
              <div className="grid grid-cols-2 gap-1">
                {chapterMission.stations.map((st) => {
                  const done = completedStationIds.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-semibold flex items-center gap-1 truncate ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3 h-3 shrink-0 ${
                          done ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{st.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Grade 1 9 Subject Worlds Checklist & World Switcher */}
              {grade === 1 && g1FlowMeta && (
                <div className="pt-1.5 border-t border-white/10 space-y-1.5 text-[10px]">
                  <p className="font-bold text-amber-300 flex items-center justify-between gap-1">
                    <span className="truncate">{g1FlowMeta.worldName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowMissionBox(false);
                        setActiveGrade1Lab(g1ChapterActivity?.labKind ?? g1FlowMeta.labKind);
                      }}
                      className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                    >
                      Buka Lab
                    </button>
                  </p>
                  <p className="text-[10px] text-slate-300 leading-snug">
                    {g1FlowMeta.discoveryGoalText}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.resetGrade1Activities();
                      setCompletedStationIds([]);
                      setG1CompletedPickups([]);
                      setG1NumberPadsLit(0);
                      setShowMissionBox(false);
                      showNotice('Aktivitas 3D direset! Kamu bisa mengulangi semua pos belajar.');
                    }}
                    className="w-full py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>Ulangi Aktivitas 3D</span>
                  </button>

                  {activeChapter.subjectId === 'bahasa-indonesia' && (
                    <div className="space-y-1 text-[10px]">
                      <div className="flex items-center justify-between gap-2 text-slate-200">
                        <span className="truncate">Objek Rumah Huruf / Perpus</span>
                        <span className="font-mono font-bold text-sky-300 shrink-0">
                          {g1CompletedPickups.length}/{GRADE1_PICKUP_ITEMS.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-slate-200">
                        <span className="truncate">Taman Angka (Ubin 1–5)</span>
                        <span className="font-mono font-bold text-emerald-300 shrink-0">
                          {g1NumberPadsLit}/5
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="font-bold text-emerald-300 pt-1">
                    7 Kawasan Berurutan Negeri Pelangi
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto pr-0.5">
                    {GRADE1_CORE_REGION_ORDER.map((regId, idx) => {
                      const reg = GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === regId);
                      if (!reg) return null;
                      const isDone = g1RegionProgress.completedSet.has(reg.id);
                      const isUnlocked = g1RegionProgress.unlockedSet.has(reg.id);
                      const isNext = g1RegionProgress.activeRegionId === reg.id && !isDone;
                      const isHere = currentRegion.id === reg.id && !activeInterior;
                      return (
                        <button
                          key={reg.id}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => {
                            if (activeInterior) {
                              engineRef.current?.exitInterior();
                            }
                            engineRef.current?.teleportToRegion(reg.id);
                            setCurrentRegion({ id: reg.id, name: reg.name });
                            callbacksRef.current.onDiscoverRegion?.(reg.id);
                            setShowMissionBox(false);
                            showNotice(`Menuju ${reg.name}!`);
                          }}
                          className={`w-full px-2 py-1 rounded-lg border text-left flex items-center justify-between gap-1.5 ${
                            !isUnlocked
                              ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                              : isHere
                              ? 'bg-sky-500/25 border-sky-400/50 text-sky-200 font-bold cursor-pointer'
                              : isDone
                              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200 cursor-pointer'
                              : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100 cursor-pointer'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            {!isUnlocked ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : isDone ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            ) : (
                              <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            )}
                            <span className="truncate">
                              {idx + 1}. {reg.name}
                            </span>
                          </span>
                          <span
                            className={`text-[9px] shrink-0 font-bold ${
                              !isUnlocked
                                ? 'text-slate-500'
                                : isHere
                                ? 'text-sky-200'
                                : isDone
                                ? 'text-emerald-300'
                                : isNext
                                ? 'text-amber-300'
                                : 'text-slate-300'
                            }`}
                          >
                            {!isUnlocked
                              ? 'Terkunci'
                              : isHere
                              ? 'Di Sini'
                              : isDone
                              ? 'Selesai'
                              : isNext
                              ? 'Lanjut'
                              : 'Buka'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (activeInterior) {
                        engineRef.current?.exitInterior();
                      }
                      engineRef.current?.teleportToRegion('taman-bermain');
                      setCurrentRegion({ id: 'taman-bermain', name: 'Taman Bermain Ceria' });
                      setShowMissionBox(false);
                      showNotice('Selamat datang di Taman Bermain Ceria!');
                    }}
                    className={`w-full px-2 py-1.5 rounded-lg border text-left flex items-center justify-between gap-1.5 cursor-pointer ${
                      currentRegion.id === 'taman-bermain' && !activeInterior
                        ? 'bg-pink-500/30 border-pink-400 text-pink-100 font-bold'
                        : 'bg-pink-500/20 hover:bg-pink-500/30 border-pink-400/50 text-pink-100 font-bold'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Gamepad2 className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                      <span className="truncate">Taman Bermain Ceria</span>
                    </span>
                    <span className="text-[9px] text-pink-200 shrink-0">
                      Selalu Terbuka
                    </span>
                  </button>

                  <p className="font-bold text-sky-300 pt-1">
                    9 Dunia Mapel Kelas 1
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto pr-0.5">
                    {grade1Subjects.map((s) => {
                      const meta = getGrade1SubjectFlowMeta(
                        s.id,
                        progress.religion,
                        progress.localRegion ?? 'jawa'
                      );
                      const isCurrent = s.id === activeChapter.subjectId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            const chs = getSubjectChapters(1, s.id, progress.religion);
                            const nextOpen =
                              chs.find(
                                (c) =>
                                  isSubjectChapterUnlocked(progress, chs, c.chapterNumber) &&
                                  !progress.completedChapters.includes(c.id)
                              ) ?? chs[0];
                            if (nextOpen) {
                              onSelectActiveChapter(nextOpen.id, s.id);
                            }
                            setShowMissionBox(false);
                          }}
                          className={`w-full px-2 py-1 rounded-lg border text-left flex items-center justify-between gap-1.5 cursor-pointer ${
                            isCurrent
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 font-bold'
                              : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            <Compass className="w-3 h-3 text-emerald-300 shrink-0" />
                            <span className="truncate">{meta.worldName}</span>
                          </span>
                          <span className="text-[9px] text-amber-300 shrink-0">
                            {isCurrent ? 'Aktif' : 'Kunjungi'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className="w-full py-1.5 px-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>Ujian Akhir Kelas 1 · Kerajaan Ilmu</span>
                  </button>
                </div>
              )}

              {/* Grade 2 Desa Ceria Life-Simulation, 8 Lokasi Matematika & Open-World 8 Mapel Navigator */}
              {grade === 2 && g2Sim && (
                <div className="pt-1.5 border-t border-white/10 space-y-1.5 text-[10px]">
                  {g2FlowMeta && (
                    <div className="space-y-1.5 pb-1.5 border-b border-white/10">
                      <p className="font-bold text-amber-300 flex items-center justify-between gap-1">
                        <span className="truncate">{g2FlowMeta.worldTitle}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowMissionBox(false);
                            setActiveGrade2Lab(g2ChapterActivity?.labKind ?? g2FlowMeta.labKind);
                          }}
                          className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                        >
                          Buka Lab
                        </button>
                      </p>
                      <p className="text-[10px] text-slate-300 leading-snug">
                        {g2FlowMeta.introStory}
                      </p>
                      {g2ChapterActivity && (
                        <div className="space-y-0.5 text-slate-200">
                          {g2ChapterActivity.checklist.map((step, i) => (
                            <p key={i} className="leading-snug">
                              • {step}
                            </p>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          engineRef.current?.resetGrade1Activities();
                          setCompletedStationIds([]);
                          setShowMissionBox(false);
                          showNotice('Aktivitas & pos belajar 3D Kelas 2 direset! Kamu bisa mengulangi semua pos.');
                        }}
                        className="w-full py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3 shrink-0" />
                        <span>Ulangi Aktivitas 3D</span>
                      </button>
                    </div>
                  )}

                  <p className="font-bold text-amber-300 flex items-center justify-between">
                    <span>Simulasi Desa Ceria</span>
                    <span className="font-mono text-emerald-300">
                      Gudang: {g2Sim.cropsStoredInGudang}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-1 text-slate-200">
                    <span>Rumah: {g2Sim.housesVisited.length}/4</span>
                    <span>Hewan: {g2Sim.animalsFedCount}x</span>
                    <span>Ukur: {g2Sim.measuredItems.length}/3</span>
                    <span>Bangun: {g2Sim.shapesInspected.length}/3</span>
                  </div>

                  <p className="font-bold text-sky-300 pt-1">
                    8 Lokasi Desa Ceria (Matematika)
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto pr-0.5">
                    {GRADE2_LOCATIONS.map((loc) => {
                      const unlocked = isSubjectChapterUnlocked(
                        progress,
                        g2MathChapters,
                        loc.bab
                      );
                      const isCurrent = activeChapter.id === loc.chapterId;
                      return (
                        <button
                          key={loc.chapterId}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            if (isCurrent) {
                              engineRef.current?.teleportTo(loc.x, loc.z, loc.yaw);
                              setShowMissionBox(false);
                              showNotice(`Tiba di ${loc.name}!`);
                            } else {
                              onSelectActiveChapter(loc.chapterId, 'matematika');
                              setShowMissionBox(false);
                            }
                          }}
                          title={
                            unlocked
                              ? `Kunjungi ${loc.name}`
                              : `Selesaikan Bab ${loc.bab - 1} terlebih dahulu`
                          }
                          className={`w-full px-2 py-1 rounded-lg border text-left flex items-center justify-between gap-1.5 ${
                            !unlocked
                              ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                              : isCurrent
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 font-bold cursor-pointer'
                              : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100 cursor-pointer'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            {unlocked ? (
                              <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            )}
                            <span className="truncate">{loc.shortLabel}</span>
                          </span>
                          {unlocked && (
                            <span className="text-[9px] text-amber-300 shrink-0">
                              {isCurrent ? 'Ke Lokasi' : 'Buka'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!g2ExamUnlocked}
                    onClick={() => {
                      setG2ExamScope('math');
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg font-extrabold flex items-center justify-center gap-1.5 ${
                      g2ExamUnlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {g2ExamUnlocked
                        ? 'Ujian Akhir Matematika Kelas 2'
                        : 'Ujian Matematika (Buka Bab 1–8)'}
                    </span>
                  </button>

                  <p className="font-bold text-emerald-300 pt-1">
                    {GRADE2_OPEN_WORLD_REGIONS.length} Kawasan Open World Kelas 2
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto pr-0.5">
                    {GRADE2_OPEN_WORLD_REGIONS.map((reg) => {
                      const isHere = currentRegion.id === reg.id && !activeInterior;
                      return (
                        <button
                          key={reg.id}
                          type="button"
                          onClick={() => {
                            if (activeInterior) {
                              engineRef.current?.exitInterior();
                            }
                            engineRef.current?.teleportTo(reg.spawnX, reg.spawnZ, reg.yaw);
                            setCurrentRegion({ id: reg.id, name: reg.name });
                            callbacksRef.current.onDiscoverRegion?.(reg.id);
                            setShowMissionBox(false);
                            showNotice(`Menuju kawasan ${reg.name}!`);
                          }}
                          className={`w-full px-2 py-1 rounded-lg border text-left flex items-center justify-between gap-1.5 cursor-pointer ${
                            isHere
                              ? 'bg-sky-500/25 border-sky-400/50 text-sky-200 font-bold'
                              : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            <span className="truncate">{reg.name}</span>
                          </span>
                          <span className="text-[9px] text-amber-300 shrink-0">
                            {isHere ? 'Di Sini' : 'Teleport'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="font-bold text-sky-300 pt-1">
                    {grade2Subjects.length} Dunia Mapel Kelas 2
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto pr-0.5">
                    {grade2Subjects.map((s) => {
                      const meta = getGrade2SubjectFlowMeta(
                        s.id,
                        progress.religion,
                        progress.localRegion ?? 'jawa'
                      );
                      const isCurrent = s.id === activeChapter.subjectId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            const chs = getSubjectChapters(2, s.id, progress.religion);
                            const nextOpen =
                              chs.find(
                                (c) =>
                                  isSubjectChapterUnlocked(progress, chs, c.chapterNumber) &&
                                  !progress.completedChapters.includes(c.id)
                              ) ?? chs[0];
                            if (nextOpen) {
                              onSelectActiveChapter(nextOpen.id, s.id);
                            }
                            setShowMissionBox(false);
                          }}
                          className={`w-full px-2 py-1 rounded-lg border text-left flex items-center justify-between gap-1.5 cursor-pointer ${
                            isCurrent
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 font-bold'
                              : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            <Compass className="w-3 h-3 text-emerald-300 shrink-0" />
                            <span className="truncate">{meta.worldTitle}</span>
                          </span>
                          <span className="text-[9px] text-amber-300 shrink-0">
                            {isCurrent ? 'Aktif' : 'Kunjungi'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setG2ExamScope('combined');
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className="w-full py-1.5 px-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>Ujian Akhir Gabungan Kelas 2</span>
                  </button>
                </div>
              )}

              {/* Grade 3 Hutan Misteri Exploration & 8 Lokasi Navigator */}
              {grade === 3 && g3Exp && (
                <div className="pt-1.5 border-t border-white/10 space-y-1.5 text-[10px]">
                  <p className="font-bold text-emerald-300 flex items-center justify-between">
                    <span>Eksplorasi Hutan Misteri</span>
                    <span className="font-mono text-amber-300">
                      {g3Exp.challengesSolved.length}/8 Misi
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-1 text-slate-200">
                    <span>Petunjuk: {g3Exp.cluesFound.length}/2</span>
                    <span>Spesimen: {g3Exp.specimensObserved.length}/3</span>
                    <span>Artefak Gua: {g3Exp.relicsFound.length}/1</span>
                    <span>Kuil: {g3Exp.kuilCompleted ? 'Lulus' : 'Menunggu'}</span>
                  </div>

                  <p className="font-bold text-sky-300 pt-1">
                    8 Lokasi Hutan Misteri
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto pr-0.5">
                    {GRADE3_LOCATIONS.map((loc) => {
                      const solved = g3Exp.challengesSolved.includes(loc.bab);
                      return (
                        <div
                          key={loc.chapterId}
                          className={`w-full px-2 py-1 rounded-lg border flex items-center justify-between gap-1.5 ${
                            solved
                              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                              : 'bg-white/10 border-white/15 text-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              engineRef.current?.teleportTo(loc.x, loc.z, loc.yaw);
                              setShowMissionBox(false);
                              showNotice(`Menjelajah ${loc.name}!`);
                            }}
                            className="flex items-center gap-1 truncate text-left flex-1 cursor-pointer"
                          >
                            {solved ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            ) : (
                              <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            )}
                            <span className="truncate font-semibold">{loc.shortLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMissionBox(false);
                              setActiveG3ChallengeBab(loc.bab);
                            }}
                            className="px-1.5 py-0.5 rounded bg-amber-400/90 hover:bg-amber-300 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                          >
                            {solved ? 'Ulang' : 'Misi'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!g3ExamUnlocked}
                    onClick={() => {
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg font-extrabold flex items-center justify-center gap-1.5 ${
                      g3ExamUnlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {g3ExamUnlocked
                        ? 'Ujian Akhir Kelas 3 · Kuil Pengetahuan'
                        : `Kuil Pengetahuan (${g3Exp.challengesSolved.length}/8 Misi)`}
                    </span>
                  </button>
                </div>
              )}

              {/* Grade 4 Pulau Teka-Teki Puzzle Mechanics & 8 Lokasi Navigator */}
              {grade === 4 && g4Puzzle && (
                <div className="pt-1.5 border-t border-white/10 space-y-1.5 text-[10px]">
                  <p className="font-bold text-cyan-300 flex items-center justify-between">
                    <span>Mekanisme Pulau Teka-Teki</span>
                    <span className="font-mono text-amber-300">
                      {g4Puzzle.puzzlesSolved.length}/8 Selesai
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-1 text-slate-200">
                    <span>Labirin: {g4Puzzle.mazeSolved ? 'Terbuka' : `${g4Puzzle.mazeClues.length}/3`}</span>
                    <span>Jembatan: {g4Puzzle.bridgeExtended ? 'Aktif' : 'Terkunci'}</span>
                    <span>Pola Hutan: {g4Puzzle.patternStep}/4</span>
                    <span>Kristal: {g4Puzzle.placedCrystals.length}/3 · Pintu: {g4Puzzle.doorsUnlocked.length}/2</span>
                  </div>

                  <p className="font-bold text-sky-300 pt-1">
                    8 Lokasi Pulau Teka-Teki
                  </p>
                  <div className="grid grid-cols-1 gap-1 max-h-36 overflow-y-auto pr-0.5">
                    {GRADE4_LOCATIONS.map((loc) => {
                      const solved = g4Puzzle.puzzlesSolved.includes(loc.bab);
                      const needsBridge = loc.bab >= 5 && !g4Puzzle.bridgeExtended;
                      return (
                        <div
                          key={loc.chapterId}
                          className={`w-full px-2 py-1 rounded-lg border flex items-center justify-between gap-1.5 ${
                            needsBridge
                              ? 'bg-white/5 border-white/5 text-slate-500'
                              : solved
                              ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                              : 'bg-white/10 border-white/15 text-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={needsBridge}
                            onClick={() => {
                              engineRef.current?.teleportTo(loc.x, loc.z, loc.yaw);
                              setShowMissionBox(false);
                              showNotice(`Tiba di ${loc.name}!`);
                            }}
                            title={
                              needsBridge
                                ? 'Aktifkan Jembatan Mekanik (Bab 3) terlebih dahulu!'
                                : `Menuju ${loc.name}`
                            }
                            className={`flex items-center gap-1 truncate text-left flex-1 ${
                              needsBridge ? 'cursor-not-allowed' : 'cursor-pointer'
                            }`}
                          >
                            {needsBridge ? (
                              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                            ) : solved ? (
                              <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
                            ) : (
                              <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            )}
                            <span className="truncate font-semibold">{loc.shortLabel}</span>
                          </button>
                          {!needsBridge && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMissionBox(false);
                                setActiveG4PuzzleBab(loc.bab);
                              }}
                              className="px-1.5 py-0.5 rounded bg-cyan-400/90 hover:bg-cyan-300 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                            >
                              {solved ? 'Ulang' : 'Teka-Teki'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!g4ExamUnlocked}
                    onClick={() => {
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg font-extrabold flex items-center justify-center gap-1.5 ${
                      g4ExamUnlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {g4ExamUnlocked
                        ? 'Ujian Akhir Kelas 4 · Istana Pengetahuan'
                        : `Istana Pengetahuan (${g4Puzzle.puzzlesSolved.length}/8 Puzzle)`}
                    </span>
                  </button>
                </div>
              )}

              {/* Grade 5 Laboratorium Ilmuwan Muda: 8-Station Science Locator & Exam */}
              {grade === 5 && g5Lab && (
                <div className="space-y-1.5 pt-1 border-t border-white/10 text-[11px]">
                  <p className="font-bold text-sky-300 uppercase tracking-wider text-[10px]">
                    8 Stasiun Laboratorium Kelas 5
                  </p>
                  <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                    {GRADE5_LOCATIONS.map((loc) => {
                      const solved = g5Lab.challengesSolved.includes(loc.bab);
                      return (
                        <div
                          key={loc.bab}
                          className={`px-2 py-1.5 rounded-lg border flex items-center justify-between gap-1.5 ${
                            solved
                              ? 'bg-sky-500/20 border-sky-400/40 text-sky-100'
                              : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              engineRef.current?.teleportTo(loc.x, loc.z, loc.yaw);
                              setShowMissionBox(false);
                              showNotice(`Tiba di ${loc.name}!`);
                            }}
                            className="flex items-center gap-1 truncate text-left flex-1 cursor-pointer"
                          >
                            {solved ? (
                              <CheckCircle2 className="w-3 h-3 text-sky-300 shrink-0" />
                            ) : (
                              <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            )}
                            <span className="truncate font-semibold">{loc.shortLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMissionBox(false);
                              setActiveG5ChallengeBab(loc.bab);
                            }}
                            className="px-1.5 py-0.5 rounded bg-sky-400/90 hover:bg-sky-300 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                          >
                            {solved ? 'Ulang' : 'Riset'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!g5ExamUnlocked}
                    onClick={() => {
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg font-extrabold flex items-center justify-center gap-1.5 ${
                      g5ExamUnlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {g5ExamUnlocked
                        ? 'Ujian Akhir Kelas 5 · Altar Ilmuwan Muda'
                        : `Altar Ilmuwan Muda (${g5Lab.challengesSolved.length}/8 Riset)`}
                    </span>
                  </button>
                </div>
              )}

              {/* Grade 6 Kerajaan Penjaga Ilmu: 8-Trial Royal Locator & Exam */}
              {grade === 6 && g6Trial && (
                <div className="space-y-1.5 pt-1 border-t border-white/10 text-[11px]">
                  <p className="font-bold text-amber-300 uppercase tracking-wider text-[10px]">
                    8 Pos Kerajaan Kelas 6
                  </p>
                  <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                    {GRADE6_LOCATIONS.map((loc) => {
                      const solved = g6Trial.trialsSolved.includes(loc.bab);
                      return (
                        <div
                          key={loc.bab}
                          className={`px-2 py-1.5 rounded-lg border flex items-center justify-between gap-1.5 ${
                            solved
                              ? 'bg-amber-500/20 border-amber-400/45 text-amber-100'
                              : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              engineRef.current?.teleportTo(loc.x, loc.z, loc.yaw);
                              setShowMissionBox(false);
                              showNotice(`Tiba di ${loc.name}!`);
                            }}
                            className="flex items-center gap-1 truncate text-left flex-1 cursor-pointer"
                          >
                            {solved ? (
                              <CheckCircle2 className="w-3 h-3 text-amber-300 shrink-0" />
                            ) : (
                              <MapPin className="w-3 h-3 text-orange-300 shrink-0" />
                            )}
                            <span className="truncate font-semibold">{loc.shortLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowMissionBox(false);
                              setActiveG6TrialBab(loc.bab);
                            }}
                            className="px-1.5 py-0.5 rounded bg-amber-400/95 hover:bg-amber-300 text-slate-950 font-extrabold text-[9px] shrink-0 cursor-pointer"
                          >
                            {solved ? 'Ulang' : 'Uji'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!g6ExamUnlocked}
                    onClick={() => {
                      setShowMissionBox(false);
                      startChapterQuiz('exam');
                    }}
                    className={`w-full py-1.5 px-2 rounded-lg font-extrabold flex items-center justify-center gap-1.5 ${
                      g6ExamUnlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {g6ExamUnlocked
                        ? 'Ujian Akhir Kelas 6 · Singgasana Penjaga Ilmu'
                        : `Singgasana Penjaga Ilmu (${g6Trial.trialsSolved.length}/8 Uji)`}
                    </span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowMissionBox(false);
                    if (grade === 1) {
                      setClassroomInitialStage('materi');
                      setClassroomLessonOpen(true);
                    } else {
                      setBriefingOpen(true);
                    }
                  }}
                  className="py-2 px-2 rounded-xl bg-sky-600/90 hover:bg-sky-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Materi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (grade === 1) {
                      setShowMissionBox(false);
                      setClassroomInitialStage('latihan');
                      setClassroomLessonOpen(true);
                    } else {
                      startChapterQuiz('chapter');
                    }
                  }}
                  className={`py-2 px-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer ${
                    allStationsDone || alreadyCompletedChapter
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Kuis ({activeChapter.questions.length})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOP-CENTER COMPACT LEARNING FEEDBACK NOTICE */}
      {!hideUi && notice && (
        <div
          role="status"
          className="absolute top-13 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-xl bg-amber-400/95 text-slate-950 font-bold text-xs shadow-lg border border-amber-200 max-w-[80vw] text-center pointer-events-none"
        >
          {notice}
        </div>
      )}

      {/* ACTIVE PLAYGROUND RIDE DISMOUNT BAR (MOBILE & DESKTOP) */}
      {!hideUi && !anyOverlayOpen && activeRideKind && activeRideKind !== 'slide' && (
        <div
          className={`absolute ${
            showTouchControls ? 'bottom-44 sm:bottom-6' : 'bottom-16 sm:bottom-6'
          } left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[92vw]`}
        >
          <div className="bg-slate-950/90 border-2 border-amber-300/70 text-white rounded-2xl px-3.5 py-2 shadow-xl flex items-center gap-3 text-xs">
            <span className="font-bold text-amber-200 truncate">
              {activeRideKind === 'seesaw'
                ? 'Jungkat-Jungkit bersama Budi'
                : activeRideKind === 'swing'
                ? 'Ayunan Pelangi bersama Nadia'
                : 'Komidi Putar Ceria'}
            </span>
            <button
              type="button"
              onClick={() => engineRef.current?.dismountActiveRide()}
              className="min-h-[44px] px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold cursor-pointer touch-manipulation shrink-0"
            >
              Turun
            </button>
          </div>
        </div>
      )}

      {/* GRADES 1–6 SEATED & CLASSROOM/PRAYER QUICK POSE BAR */}
      {!hideUi &&
        !anyOverlayOpen &&
        !activeRideKind &&
        (isSeated ||
          activeInterior?.id === 'rumah-ceria' ||
          activeInterior?.id === 'sekolah-nusantara' ||
          activeInterior?.id === 'perpustakaan-ceria' ||
          activeInterior?.id === 'kerajaan-ilmu' ||
          activeInterior?.id === 'masjid-cahaya' ||
          activeInterior?.id === 'gereja-damai' ||
          activeInterior?.id === 'laboratorium-ilmuwan') && (
          <div
            className={`absolute ${
              showTouchControls ? 'bottom-40 sm:bottom-5' : 'bottom-14 sm:bottom-4'
            } left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[95vw]`}
          >
            <div className="bg-slate-950/90 border border-white/20 text-white rounded-2xl px-2.5 py-2 shadow-xl flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
              <span className="px-2 py-1 rounded-lg bg-white/10 font-bold text-amber-300 flex items-center gap-1">
                <Armchair className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[135px]">
                  {isSeated ? `Duduk: ${activeSeatLabel ?? 'Kursi'}` : activeInterior?.name}
                </span>
              </span>

              {!isSeated && (
                <button
                  type="button"
                  onClick={() => {
                    const ok = engineRef.current?.sitInNearestSeat();
                    if (!ok) {
                      showNotice('Dekati kursi, bangku, atau sajadah terdekat untuk duduk!');
                    }
                  }}
                  className="min-h-[44px] px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold flex items-center gap-1 cursor-pointer touch-manipulation"
                >
                  <Armchair className="w-3.5 h-3.5 shrink-0" />
                  <span>Duduk</span>
                </button>
              )}

              {grade === 1 && activeInterior?.id === 'sekolah-nusantara' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('reading', 12.0);
                      setActiveClassroomTool('book');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'reading'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Baca Buku</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('raising-hand', 10.0);
                      setActiveClassroomTool('raise-hand');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'raising-hand'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <Hand className="w-3.5 h-3.5 shrink-0" />
                    <span>Angkat Tangan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('praying', 12.0);
                      setActiveClassroomTool('pray');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'praying'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Berdoa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('raising-hand', 10.0);
                      setActiveClassroomTool('ask');
                    }}
                    className="min-h-[44px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 font-bold flex items-center gap-1 cursor-pointer touch-manipulation"
                  >
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Bertanya</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('writing', 12.0);
                      setActiveClassroomTool('note');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'writing'
                        ? 'bg-violet-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <NotebookPen className="w-3.5 h-3.5 shrink-0" />
                    <span>Mencatat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setClassroomInitialStage('materi');
                      setClassroomLessonOpen(true);
                    }}
                    className="min-h-[44px] px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold flex items-center gap-1 cursor-pointer touch-manipulation"
                  >
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                    <span>Papan Tulis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('listening', 15.0);
                      setActiveClassroomTool('listen');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'listening'
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Dengarkan Guru</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('reading', 6.0);
                      if (grade === 1) setActiveClassroomTool('book');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'reading'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Baca Buku</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('writing', 6.0);
                      if (grade === 1) setActiveClassroomTool('note');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'writing'
                        ? 'bg-sky-500 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5 shrink-0" />
                    <span>Menulis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => engineRef.current?.triggerPlayerPose('raising-hand', 3.5)}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'raising-hand'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <Hand className="w-3.5 h-3.5 shrink-0" />
                    <span>Angkat Tangan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => engineRef.current?.triggerPlayerPose('clapping', 3.0)}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'clapping'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Tepuk Tangan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.triggerPlayerPose('praying', 6.0);
                      if (grade === 1) setActiveClassroomTool('pray');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer touch-manipulation ${
                      activePoseState === 'praying'
                        ? 'bg-teal-500 text-white'
                        : activeSeatContext === 'prayer' ||
                          activeInterior?.id === 'masjid-cahaya' ||
                          activeInterior?.id === 'gereja-damai'
                        ? 'bg-teal-700/80 hover:bg-teal-600 text-amber-200 border border-teal-400/50'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100'
                    }`}
                  >
                    <span>Berdoa</span>
                  </button>
                </>
              )}

              {isSeated && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.standUpFromSeat()}
                  className="min-h-[44px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold cursor-pointer touch-manipulation"
                >
                  Berdiri
                </button>
              )}
            </div>
          </div>
        )}

      {/* BOTTOM-LEFT CORNER: TOUCH JOYSTICK */}
      {showTouchControls && !anyOverlayOpen && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 z-20 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] touch-none select-none"
        >
          <TouchJoystick
            onMove={(x, y) => {
              engineRef.current?.setTouchMove(x, y);
            }}
          />
        </div>
      )}

      {/* BOTTOM-RIGHT CORNER: ANDROID THUMB CLUSTER & CONTEXT INTERACT/ACTION CONTROLS */}
      {!anyOverlayOpen && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          className={`absolute z-20 flex touch-none select-none ${
            showTouchControls
              ? 'bottom-4 right-4 sm:bottom-5 sm:right-5 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)] flex-col items-end gap-2.5'
              : 'bottom-4 right-4 items-end gap-2'
          }`}
        >
          {grade === 2 && nearbyNpc && !nearbyStation && !nearbyG1Action && !nearbyG2Node && !anyOverlayOpen && (
            <div className="max-w-xs sm:max-w-sm px-3 py-1.5 rounded-xl bg-white/95 border border-emerald-300 text-[11px] font-bold text-emerald-950 shadow-md">
              💬 <span className="font-extrabold">{nearbyNpc.name}:</span>{' '}
              {
                getGrade2NpcDialogue(
                  nearbyNpc.id,
                  nearbyNpc.name,
                  nearbyNpc.role,
                  progress.religion,
                  progress.localRegion ?? 'jawa'
                ).proximityGreeting
              }
            </div>
          )}

          {(nearbyG1Action ||
            nearbyG2Node ||
            nearbyG3Node ||
            nearbyG4Node ||
            nearbyG5Node ||
            nearbyG6Node ||
            nearbyStation ||
            nearbyNpc ||
            showTouchControls) && (
            <button
              type="button"
              disabled={
                !nearbyG1Action &&
                !nearbyG2Node &&
                !nearbyG3Node &&
                !nearbyG4Node &&
                !nearbyG5Node &&
                !nearbyG6Node &&
                !nearbyStation &&
                !nearbyNpc
              }
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (
                  nearbyG1Action ||
                  nearbyG2Node ||
                  nearbyG3Node ||
                  nearbyG4Node ||
                  nearbyG5Node ||
                  nearbyG6Node ||
                  nearbyStation ||
                  nearbyNpc
                ) {
                  engineRef.current?.triggerInteract();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (
                    nearbyG1Action ||
                    nearbyG2Node ||
                    nearbyG3Node ||
                    nearbyG4Node ||
                    nearbyG5Node ||
                    nearbyG6Node ||
                    nearbyStation ||
                    nearbyNpc
                  ) {
                    engineRef.current?.triggerInteract();
                  }
                }
              }}
              className={`min-h-[48px] px-4 py-2 rounded-2xl font-extrabold text-xs sm:text-sm shadow-lg border-2 flex items-center gap-2 whitespace-nowrap touch-none select-none transition-transform active:scale-95 ${
                nearbyG1Action ||
                nearbyG2Node ||
                nearbyG3Node ||
                nearbyG4Node ||
                nearbyG5Node ||
                nearbyG6Node ||
                nearbyStation
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-white cursor-pointer'
                  : nearbyNpc
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-white cursor-pointer'
                  : 'bg-slate-950/55 border-white/20 text-white/60 cursor-default'
              }`}
            >
              {nearbyNpc &&
              !nearbyStation &&
              !nearbyG1Action &&
              !nearbyG2Node &&
              !nearbyG3Node &&
              !nearbyG4Node &&
              !nearbyG5Node &&
              !nearbyG6Node ? (
                <MessageCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Hand className="w-4 h-4 shrink-0" />
              )}
              <span className="max-w-[180px] truncate">
                {nearbyG1Action
                  ? nearbyG1Action.label
                  : nearbyG2Node
                  ? nearbyG2Node.label
                  : nearbyG3Node
                  ? nearbyG3Node.label
                  : nearbyG4Node
                  ? nearbyG4Node.label
                  : nearbyG5Node
                  ? nearbyG5Node.label
                  : nearbyG6Node
                  ? nearbyG6Node.label
                  : nearbyStation
                  ? nearbyStation.actionType === 'push'
                    ? `Dorong ${nearbyStation.label}`
                    : nearbyStation.actionType === 'activate'
                    ? `Aktifkan ${nearbyStation.label}`
                    : `Ambil ${nearbyStation.label}`
                  : nearbyNpc
                  ? `Bicara ${nearbyNpc.name}`
                  : 'Aksi'}
              </span>
              {(nearbyG1Action ||
                nearbyG2Node ||
                nearbyG3Node ||
                nearbyG4Node ||
                nearbyG5Node ||
                nearbyG6Node ||
                nearbyStation ||
                nearbyNpc) && (
                <span className="hidden sm:inline font-mono text-[10px] opacity-80">[E]</span>
              )}
            </button>
          )}

          {showTouchControls ? (
            <div className="flex items-end gap-3">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  const next = !sprintLocked;
                  setSprintLocked(next);
                  engineRef.current?.setTouchSprint(next);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const next = !sprintLocked;
                    setSprintLocked(next);
                    engineRef.current?.setTouchSprint(next);
                  }
                }}
                aria-label="Mode Lari"
                aria-pressed={sprintLocked}
                className={`w-14 h-14 rounded-full font-extrabold text-[11px] shadow-lg border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer touch-none select-none active:scale-95 transition-transform ${
                  sprintLocked
                    ? 'bg-amber-400 border-white text-slate-950'
                    : 'bg-slate-900/75 border-white/35 text-white'
                }`}
              >
                <span className="leading-none">Lari</span>
                <span className="text-[9px] font-bold opacity-85 leading-none">
                  {sprintLocked ? 'AKTIF' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  engineRef.current?.triggerJump();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    engineRef.current?.triggerJump();
                  }
                }}
                aria-label="Lompat"
                className="w-16 h-16 rounded-full bg-sky-500/90 hover:bg-sky-400 active:bg-sky-400 active:scale-95 text-white font-extrabold text-[11px] shadow-xl border-2 border-white/85 flex flex-col items-center justify-center gap-0.5 cursor-pointer touch-none select-none transition-transform"
              >
                <ArrowUp className="w-5 h-5 shrink-0" />
                <span className="leading-none">Lompat</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                engineRef.current?.triggerJump();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  engineRef.current?.triggerJump();
                }
              }}
              aria-label="Lompat"
              className="min-h-[44px] px-3.5 rounded-xl bg-sky-600/85 hover:bg-sky-500 active:bg-sky-400 text-white font-extrabold text-xs shadow-md border border-white/40 flex items-center gap-1.5 cursor-pointer touch-none select-none"
            >
              <ArrowUp className="w-4 h-4 shrink-0" />
              <span>Lompat</span>
            </button>
          )}
        </div>
      )}

      {/* MANDATORY PRE-CHALLENGE MATERI BRIEFING GATE */}
      {briefingOpen && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="briefing-title"
        >
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className="px-2 py-0.5 rounded text-[11px] font-extrabold text-white"
                    style={{ backgroundColor: subjectMeta.accentHex }}
                  >
                    {subjectMeta.name} · Kelas {grade}
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">
                    Materi Sebelum Tantangan
                  </span>
                </div>
                <h2 id="briefing-title" className="font-display text-lg sm:text-xl font-extrabold">
                  {activeChapter.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleConfirmBriefing}
                aria-label="Tutup dan mulai petualangan"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Grade Identity Strip */}
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                <span>
                  <strong>Karaktermu:</strong> {worldTheme.heroRoleName}
                </span>
                <span>
                  <strong>Alam 3D:</strong> {worldTheme.architectureTitle} ({worldTheme.creatureNames})
                </span>
                {alreadyCompletedChapter && (
                  <span className="flex items-center gap-0.5 text-amber-600 font-extrabold">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= (progress.chapterStars?.[activeChapter.id] ?? 1)
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </div>

              {/* Tujuan Belajar */}
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-1.5">
                <p className="text-xs font-extrabold uppercase text-sky-900">
                  1. Tujuan Pembelajaran
                </p>
                {(grade === 1
                  ? activeChapter.tujuanPembelajaran.slice(0, 2)
                  : activeChapter.tujuanPembelajaran
                ).map((t, i) => (
                  <p key={i} className="text-xs sm:text-sm text-slate-800">
                    ✓ {t}
                  </p>
                ))}
              </div>

              {/* Penjelasan Materi */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-600">
                  2. Ringkasan Materi Bab Ini
                </p>
                {(grade === 1
                  ? activeChapter.materiLengkap.slice(0, 2)
                  : activeChapter.materiLengkap
                ).map((m, i) => (
                  <p key={i} className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                    {m}
                  </p>
                ))}
              </div>

              {/* Ilustrasi Visual Bab */}
              <ChapterVisualIllustration
                visualType={activeChapter.visualType}
                caption={activeChapter.visualCaption}
                accentHex={subjectMeta.accentHex}
              />

              {/* Contoh Nyata & Misi 3D */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <p className="text-[11px] font-extrabold uppercase text-emerald-900">
                    Contoh Sehari-hari
                  </p>
                  {(grade === 1
                    ? activeChapter.contohSehariHari.slice(0, 2)
                    : activeChapter.contohSehariHari
                  ).map((c, i) => (
                    <p key={i} className="text-xs text-slate-800">
                      • {c}
                    </p>
                  ))}
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <p className="text-[11px] font-extrabold uppercase text-amber-900">
                    Misi Dunia 3D: {chapterMission.zoneTitle}
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {chapterMission.objectiveBanner}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBriefingOpen(false);
                    setShowCurriculumModal(true);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Ganti Mata Pelajaran / Bab Lain
                </button>
                {grade === 1 && g1FlowMeta && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkChapterStudied(activeChapter.id);
                      setBriefingOpen(false);
                      setActiveGrade1Lab(g1ChapterActivity?.labKind ?? g1FlowMeta.labKind);
                    }}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-amber-100 border border-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>Buka {g1ChapterActivity?.activityTitle ?? g1FlowMeta.labTitle}</span>
                  </button>
                )}
                {grade === 2 && g2FlowMeta && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkChapterStudied(activeChapter.id);
                      setBriefingOpen(false);
                      setActiveGrade2Lab(g2ChapterActivity?.labKind ?? g2FlowMeta.labKind);
                    }}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-amber-100 border border-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{g2ChapterActivity?.labButtonLabel ?? g2FlowMeta.labButtonLabel}</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleConfirmBriefing}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Saya Paham — Mulai Petualangan 3D!</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER-ALIGNED NPC DIALOGUE, BRANCHING CHOICES & CONTEXTUAL CHALLENGE OVERLAY */}
      {activeNpc && (() => {
        const isG1ClassroomTeacher =
          grade === 1 &&
          activeInterior?.id === 'sekolah-nusantara' &&
          activeNpc.id === 'int-npc-guru';
        const g1OutdoorGate =
          grade === 1 && !activeInterior
            ? evaluateGrade1OutdoorChallenge(
                activeNpc.id,
                progress.studiedChapters,
                progress.completedChapters
              )
            : null;
        const effectiveTrivia =
          g1OutdoorGate?.challenge && g1OutdoorGate.unlocked
            ? g1OutdoorGate.challenge.challengeTrivia
            : activeNpc.trivia;
        const g1Dialogue =
          grade === 1
            ? getGrade1NpcDialogue(activeNpc, npcMemory[activeNpc.id], {
                subjectId: activeChapter.subjectId,
                chapterTitle: activeChapter.title,
                interiorId: activeInterior?.id ?? null,
                religion: progress.religion,
                activeSeatContext,
              })
            : null;
        const g2Dialogue =
          grade === 2
            ? getGrade2NpcDialogue(
                activeNpc.id,
                activeNpc.name,
                activeNpc.role,
                progress.religion,
                progress.localRegion ?? 'jawa'
              )
            : null;
        const handleSelectGrade2Choice = (choice: Grade2NpcChoice) => {
          engineRef.current?.triggerNpcPose(activeNpc.id, 'talking', 3.2);
          recordGrade2NpcChoice(activeNpc.id, choice.id);
          setNpcDialogReply(choice.npcReply);
          setG2NpcPendingChoice(choice);
          if (choice.actionKind === 'complete-chat-mission' && choice.missionId) {
            const res = recordGrade2MissionCompleted(
              choice.missionId,
              choice.starMilestoneId
            );
            if (res.newlyCompleted && (choice.rewardCoins ?? 0) > 0) {
              onCollectRewards(choice.rewardCoins!, 30, 15);
              showNotice(
                `Misi NPC selesai! +${choice.rewardCoins} Koin${res.starGranted ? ' & +1 ⭐ Bintang!' : ''}`
              );
            }
          }
          syncG2SimProgress();
        };
        const runGrade2NpcAction = (choice: Grade2NpcChoice) => {
          if (!g2Dialogue) return;
          if (choice.actionKind === 'open-hub') {
            onSelectActiveSubject(g2Dialogue.subjectId);
            closeNpcModal();
            setShowCurriculumModal(true);
            return;
          }
          if (choice.actionKind === 'open-lab') {
            closeNpcModal();
            setActiveGrade2Lab(g2Dialogue.labKind);
            return;
          }
          if (choice.actionKind === 'open-market') {
            closeNpcModal();
            setMarketOpen(true);
            return;
          }
        };
        const handleSelectDialogueChoice = (choice: NpcDialogueChoice) => {
          engineRef.current?.triggerNpcPose(activeNpc.id, choice.npcAnim, 3.2);
          if (choice.heroAnim) {
            engineRef.current?.triggerPlayerPose(choice.heroAnim, 2.5);
          }
          setNpcMemory((prev) => ({
            ...prev,
            [activeNpc.id]: {
              ...(prev[activeNpc.id] ?? { talkCount: 0 }),
              lastChoiceAction: choice.action,
              awaitingClosingRemark: false,
            },
          }));
          if (choice.action === 'coop-seesaw') {
            const targetId = activeNpc.id;
            closeNpcModal();
            engineRef.current?.startCoopSeesaw(targetId);
            return;
          }
          if (choice.action === 'coop-swing') {
            const targetId = activeNpc.id;
            closeNpcModal();
            engineRef.current?.startCoopSwing(targetId);
            return;
          }
          if (choice.action === 'coop-slide') {
            const targetId = activeNpc.id;
            closeNpcModal();
            engineRef.current?.startCoopSlide(targetId);
            return;
          }
          if (choice.action === 'coop-group-game') {
            closeNpcModal();
            if (choice.miniGameId) {
              setActivePlaygroundGame(choice.miniGameId);
            }
            return;
          }
          if (choice.action === 'open-classroom-lesson') {
            closeNpcModal();
            setClassroomInitialStage('materi');
            setClassroomLessonOpen(true);
            return;
          }
          if (choice.action === 'open-classroom-tool') {
            closeNpcModal();
            if (choice.classroomTool) {
              engineRef.current?.triggerPlayerPose(choice.heroAnim ?? 'listening', 12.0);
              setActiveClassroomTool(choice.classroomTool);
            }
            return;
          }
          if (choice.action === 'open-trivia') {
            setNpcDialogReply(choice.reply);
            setNpcTriviaExpanded(true);
            return;
          }
          if (choice.action === 'close') {
            closeNpcModal();
            return;
          }
          setNpcDialogReply(choice.reply);
        };

        return (
          <div
            className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/60"
            role="dialog"
            aria-modal="true"
            aria-labelledby="npc-dialog-name"
          >
            <div className="w-full max-w-xl bg-white rounded-2xl border border-sky-200 shadow-2xl overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-sky-600 to-blue-950 text-white flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-amber-200">
                    {g1Dialogue
                      ? g1Dialogue.titleTag
                      : g2Dialogue
                      ? `${g2Dialogue.location} · ${g2Dialogue.role}`
                      : activeNpc.role}
                  </p>
                  <h2 id="npc-dialog-name" className="font-display text-xl font-extrabold">
                    {activeNpc.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeNpcModal}
                  aria-label="Tutup percakapan"
                  className="min-w-[44px] min-h-[44px] rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-sm text-slate-800 leading-relaxed">
                  <p className="font-semibold text-slate-900">
                    &ldquo;{npcDialogReply ?? (g1Dialogue ? g1Dialogue.openingLine : g2Dialogue ? g2Dialogue.introLine : activeNpc.greeting)}&rdquo;
                  </p>
                  {!g1Dialogue && !g2Dialogue && <p className="text-slate-600">{activeNpc.story}</p>}
                  {g1Dialogue?.postCoopClosingLine && !npcDialogReply && (
                    <p className="text-xs text-sky-700 font-semibold">{g1Dialogue.postCoopClosingLine}</p>
                  )}
                  {g2Dialogue &&
                    g2NpcPendingChoice &&
                    g2NpcPendingChoice.actionKind &&
                    g2NpcPendingChoice.actionKind !== 'complete-chat-mission' &&
                    g2NpcPendingChoice.actionLabel && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => runGrade2NpcAction(g2NpcPendingChoice)}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>{g2NpcPendingChoice.actionLabel}</span>
                        </button>
                      </div>
                    )}
                </div>

                {g2Dialogue && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                      Pilih Topik Obrolan dengan {activeNpc.name}:
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {g2Dialogue.choices.map((choice) => {
                        const alreadyTalked = (
                          g2SimProgress.npcTalkedChoices[activeNpc.id] ?? []
                        ).includes(choice.id);
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => handleSelectGrade2Choice(choice)}
                            className={`w-full min-h-[46px] text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              g2NpcPendingChoice?.id === choice.id
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : choice.actionKind
                                ? 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-950'
                                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                            }`}
                          >
                            <span>
                              {choice.label}
                              {alreadyTalked && (
                                <span className="ml-2 text-[10px] font-extrabold text-emerald-700">
                                  ✓
                                </span>
                              )}
                            </span>
                            <MessageCircle className="w-4 h-4 shrink-0 opacity-65" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {g1Dialogue && !npcTriviaExpanded && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                      Pilih Respons Percakapan:
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {g1Dialogue.choices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleSelectDialogueChoice(choice)}
                          className={`w-full min-h-[46px] text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            choice.tone === 'play'
                              ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                              : choice.tone === 'primary'
                              ? 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-950'
                              : choice.tone === 'quiz'
                              ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950'
                              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                          }`}
                        >
                          <span>{choice.label}</span>
                          <MessageCircle className="w-4 h-4 shrink-0 opacity-65" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isG1ClassroomTeacher ? (
                  <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-3">
                    <div>
                      <p className="text-xs font-extrabold uppercase text-sky-700">
                        {subjectMeta.name} · Bab {activeChapter.chapterNumber}
                      </p>
                      <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                        {activeChapter.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        Belajar berurutan bersama Ibu Dewi: Materi → Contoh Visual → Latihan Soal → Bintang Kelas!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          closeNpcModal();
                          setClassroomInitialStage('materi');
                          setClassroomLessonOpen(true);
                        }}
                        className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <span>Mulai Pelajaran (4 Tahap)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeNpcModal();
                          setClassroomInitialStage('latihan');
                          setClassroomLessonOpen(true);
                        }}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>Latihan Soal</span>
                      </button>
                    </div>
                  </div>
                ) : (grade !== 1 || npcTriviaExpanded) && g1OutdoorGate?.challenge && !g1OutdoorGate.unlocked ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-extrabold text-amber-950">
                          Pelajari Materi di Kelas Dulu Yuk!
                        </p>
                        <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                          {g1OutdoorGate.reason}
                        </p>
                        <p className="text-xs font-bold text-sky-800 pt-1">
                          Topik prasyarat: {g1OutdoorGate.challenge.requiredTopicTitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const reqSubject = g1OutdoorGate.challenge!.requiredSubject;
                          closeNpcModal();
                          onSelectActiveSubject(reqSubject);
                          engineRef.current?.goToSchoolClassroom();
                          showNotice('Masuk Sekolah Nusantara! Temui Ibu Dewi untuk mempelajari materinya.');
                        }}
                        className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow cursor-pointer"
                      >
                        <GraduationCap className="w-4 h-4 shrink-0" />
                        <span>Pergi ke Sekolah Nusantara (Ibu Dewi)</span>
                      </button>
                    </div>
                  </div>
                ) : (grade !== 1 || npcTriviaExpanded) ? (
                  <>
                    {grade !== 1 && (
                      <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs text-slate-800">
                          <span className="font-extrabold text-sky-900">{activeChapter.title}</span>
                          <p className="text-[11px] text-slate-600">
                            Progres Misi 3D: {stationsDoneCount}/{stationsTotal} pos selesai
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              closeNpcModal();
                              setBriefingOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-sky-300 text-sky-800 text-xs font-bold cursor-pointer"
                          >
                            Baca Materi
                          </button>
                          <button
                            type="button"
                            onClick={() => startChapterQuiz('chapter')}
                            className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Tantangan Bab
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Contextual Outdoor Visual Scene Card (for Grade 1 Island NPC Challenges) */}
                    {g1OutdoorGate?.challenge?.visualContext && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                        <div className="flex items-center gap-1 text-2xl shrink-0 bg-white px-2.5 py-1.5 rounded-xl border border-emerald-200">
                          {g1OutdoorGate.challenge.visualContext.emojis.map((em, i) => (
                            <span key={i}>{em}</span>
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-emerald-950">
                            {g1OutdoorGate.challenge.visualContext.title}
                          </p>
                          <p className="text-xs text-emerald-800">
                            {g1OutdoorGate.challenge.visualContext.caption}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Chapter-Pure / Contextual NPC Knowledge Check with 2-step Hints */}
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-amber-700" />
                          <span>
                            {g1OutdoorGate?.challenge
                              ? `Tantangan Kontekstual · ${g1OutdoorGate.challenge.locationLabel}`
                              : `Latihan Cepat ${subjectMeta.shortName} · ${activeNpc.name}`}
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          {!npcTriviaSolved[activeNpc.id] && (
                            <button
                              type="button"
                              onClick={() => setNpcHintStep((s) => (s === 0 ? 1 : 2))}
                              className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                              <span>{npcHintStep === 0 ? 'Petunjuk 1' : 'Petunjuk 2'}</span>
                            </button>
                          )}
                          <span className="font-mono text-xs font-bold text-amber-800">
                            +{effectiveTrivia.rewardCoins} Koin · +25 XP
                          </span>
                        </div>
                      </div>

                      <p className="text-sm font-bold text-slate-900">
                        {effectiveTrivia.question}
                      </p>

                      {!npcTriviaSolved[activeNpc.id] && npcHintStep >= 1 && (
                        <div className="p-2.5 rounded-lg bg-white border border-amber-300 text-xs text-slate-800 space-y-1">
                          <p className="font-bold text-amber-900">
                            Petunjuk 1:{' '}
                            <span className="font-medium text-slate-800">
                              {effectiveTrivia.hints?.[0] ??
                                'Baca kembali pertanyaannya pelan-pelan dan amati benda nyata di sekitarmu!'}
                            </span>
                          </p>
                          {npcHintStep >= 2 && (
                            <p className="font-bold text-amber-900 pt-1 border-t border-amber-100">
                              Petunjuk 2:{' '}
                              <span className="font-medium text-slate-800">
                                {effectiveTrivia.hints?.[1] ?? effectiveTrivia.explanation}
                              </span>
                            </p>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-2">
                        {effectiveTrivia.options.map((opt, idx) => {
                          const solved = Boolean(npcTriviaSolved[activeNpc.id]);
                          const isRight = idx === effectiveTrivia.correctIndex;
                          const isDisabledWrong = npcWrongOptions.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={solved || isDisabledWrong}
                              onClick={() => handleAnswerNpcTrivia(activeNpc, idx, effectiveTrivia)}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors min-h-[44px] ${
                                solved && isRight
                                  ? 'bg-emerald-600 border-emerald-700 text-white cursor-default'
                                  : isDisabledWrong
                                  ? 'bg-amber-100/70 border-amber-300 text-amber-700/70 line-through cursor-not-allowed'
                                  : 'bg-white border-amber-200 hover:border-amber-400 text-slate-800 cursor-pointer'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {triviaFeedback && (
                        <p
                          className={`text-xs font-semibold p-2.5 rounded-lg ${
                            triviaFeedback.correct
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-amber-100 text-amber-950 border border-amber-300'
                          }`}
                        >
                          {triviaFeedback.message}
                        </p>
                      )}
                    </div>
                  </>
                ) : null}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={closeNpcModal}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer min-h-[44px]"
                  >
                    {isG1ClassroomTeacher ? 'Tutup / Kembali ke Kelas' : 'Lanjut Berpetualang'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* PURE SINGLE-SUBJECT CHAPTER INTERACTIVE QUIZ MODAL (WITH 2-STEP HINTS & VARIATIONS) */}
      {quizOpen && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/65"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-xs font-bold text-amber-300">
                  {quizMode === 'exam'
                    ? grade === 1
                      ? 'Ujian Akhir Kelas 1 · Kerajaan Ilmu'
                      : grade === 3
                      ? 'Ujian Akhir Kelas 3 · Kuil Pengetahuan'
                      : grade === 4
                      ? 'Ujian Akhir Kelas 4 · Istana Pengetahuan'
                      : grade === 5
                      ? 'Ujian Akhir Kelas 5 · Altar Ilmuwan Muda'
                      : grade === 6
                      ? 'Ujian Akhir Kelas 6 · Singgasana Penjaga Ilmu'
                      : 'Ujian Akhir Kelas 2 · Desa Ceria'
                    : `Tantangan ${subjectMeta.shortName} · ${activeChapter.title}`}
                </p>
                <h2 className="font-display text-lg font-extrabold">
                  {quizMode === 'exam'
                    ? `Ujian Akhir Kelas ${grade}`
                    : `Kuis Bab ${activeChapter.chapterNumber} · ${activeChapter.title}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                aria-label="Tutup kuis"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto">
              <AdaptiveQuizRunner
                badgeLabel={
                  quizMode === 'exam'
                    ? `Ujian Akhir Kelas ${grade}`
                    : `${subjectMeta.name} · Bab ${activeChapter.chapterNumber}`
                }
                accentHex={subjectMeta.accentHex}
                questions={activeQuizQuestions}
                variationQuestions={quizMode === 'chapter' ? activeChapter.variationQuestions : undefined}
                subjectId={activeChapter.subjectId}
                chapterTitle={activeChapter.title}
                rewardCoins={activeChapter.rewardCoins}
                rewardXp={activeChapter.rewardXp}
                rewardBadge={
                  quizMode === 'exam'
                    ? grade === 1
                      ? 'Juara Kerajaan Ilmu Kelas 1'
                      : grade === 3
                      ? 'Penjelajah Kuil'
                      : grade === 4
                      ? 'Master Istana Teka-Teki'
                      : grade === 5
                      ? 'Ilmuwan Muda Nusantara'
                      : grade === 6
                      ? 'Penjaga Ilmu Nusantara'
                      : 'Juara Desa Ceria'
                    : activeChapter.rewardBadge
                }
                playerName={progress.playerName}
                isExam={quizMode === 'exam'}
                grade={grade}
                nextChapterLabel={
                  quizMode === 'chapter' && nextChapter
                    ? `Buka & Mainkan Bab ${nextChapter.chapterNumber} →`
                    : undefined
                }
                onAnswerCorrect={() => onCollectRewards(5, 80, 15)}
                onReadMateri={() => {
                  setQuizOpen(false);
                  setBriefingOpen(true);
                }}
                onGoNextChapter={
                  nextChapter
                    ? () => {
                        setQuizOpen(false);
                        onSelectActiveChapter(nextChapter.id, nextChapter.subjectId);
                      }
                    : undefined
                }
                onTriggerGradeUp={
                  onTriggerGradeUp && grade < 6
                    ? () => {
                        setQuizOpen(false);
                        onTriggerGradeUp(grade);
                      }
                    : undefined
                }
                onClose={() => setQuizOpen(false)}
                onExitToMenu={onExitToMenu}
                onComplete={handleCompleteAdaptiveQuiz}
              />
            </div>
          </div>
        </div>
      )}

      {/* GRADE 2 PASAR TRADISIONAL DESA CERIA MODAL (REAL BUY & SELL) */}
      {grade === 2 && marketOpen && g2Sim && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pasar-desa-title"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 bg-amber-600 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-amber-100">
                    Pasar Penjumlahan · Desa Ceria
                  </p>
                  <h2 id="pasar-desa-title" className="font-display text-lg font-extrabold">
                    Jual Panen & Beli Perlengkapan
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-700 font-mono text-xs font-extrabold">
                  {progress.coins} Koin
                </span>
                <button
                  type="button"
                  onClick={() => setMarketOpen(false)}
                  aria-label="Tutup Pasar"
                  className="w-9 h-9 rounded-lg bg-amber-700 hover:bg-amber-800 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto text-xs sm:text-sm">
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase text-emerald-800">
                  Jual Hasil Panen & Ternak
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      { crop: 'wortel' as CropType, label: 'Wortel', price: 6 },
                      { crop: 'jagung' as CropType, label: 'Jagung', price: 8 },
                      { crop: 'kubis' as CropType, label: 'Kubis', price: 9 },
                      { crop: 'tomat' as CropType, label: 'Tomat', price: 10 },
                    ]
                  ).map((item) => {
                    const qty = g2Sim.cropsInBag[item.crop] ?? 0;
                    return (
                      <button
                        key={item.crop}
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => {
                          engineRef.current?.applyGrade2MarketAction(
                            { kind: 'sell-crop', crop: item.crop },
                            progress.coins
                          );
                        }}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 ${
                          qty > 0
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-slate-900 cursor-pointer'
                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold">{item.label} ({qty})</p>
                          <p className="text-[11px]">{item.price} Koin / buah</p>
                        </div>
                        <span className="font-mono text-xs font-extrabold text-emerald-700">
                          +{qty * item.price}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={g2Sim.eggsAndMilk <= 0}
                  onClick={() => {
                    engineRef.current?.applyGrade2MarketAction(
                      { kind: 'sell-farm' },
                      progress.coins
                    );
                  }}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 ${
                    g2Sim.eggsAndMilk > 0
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-slate-900 cursor-pointer'
                      : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <p className="font-extrabold">Susu & Telur Ternak ({g2Sim.eggsAndMilk})</p>
                    <p className="text-[11px]">10 Koin / produk</p>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-emerald-700">
                    +{g2Sim.eggsAndMilk * 10} Koin
                  </span>
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <p className="text-xs font-extrabold uppercase text-amber-800">
                  Beli Kebutuhan Kebun, Ternak & Dapur
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      kind: 'buy-feed' as const,
                      title: '+4 Pakan Ternak',
                      desc: `Stok saat ini: ${g2Sim.feedBag} pakan`,
                      cost: 10,
                    },
                    {
                      kind: 'buy-fertilizer' as const,
                      title: '+2 Pupuk Subur (Panen Instan)',
                      desc: `Stok saat ini: ${g2Sim.fertilizerBag} pupuk`,
                      cost: 12,
                    },
                    {
                      kind: 'buy-cake' as const,
                      title: '+3 Paket Kue Dapur Pembagian',
                      desc: `Stok saat ini: ${g2Sim.cakeBag} paket`,
                      cost: 15,
                    },
                  ].map((b) => {
                    const affordable = progress.coins >= b.cost;
                    return (
                      <button
                        key={b.kind}
                        type="button"
                        disabled={!affordable}
                        onClick={() => {
                          engineRef.current?.applyGrade2MarketAction(
                            { kind: b.kind },
                            progress.coins
                          );
                        }}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 ${
                          affordable
                            ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-slate-900 cursor-pointer'
                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold">{b.title}</p>
                          <p className="text-[11px]">{b.desc}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-mono text-xs font-extrabold shrink-0">
                          {b.cost} Koin
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GRADE 3 HUTAN MISTERI NON-MCQ EXPLORATION CHALLENGE MODAL */}
      {grade === 3 && activeG3ChallengeBab !== null && (() => {
        const ch = GRADE3_CHALLENGES.find((c) => c.bab === activeG3ChallengeBab);
        if (!ch) return null;
        return (
          <Grade3ExplorationModal
            challenge={ch}
            alreadySolved={Boolean(g3Exp?.challengesSolved.includes(ch.bab))}
            onSolved={(bab) => {
              const updated = engineRef.current?.markGrade3ChallengeSolved(bab);
              if (updated) setG3Exp(updated);
            }}
            onClose={() => setActiveG3ChallengeBab(null)}
            onReadMateri={() => {
              setActiveG3ChallengeBab(null);
              setBriefingOpen(true);
            }}
          />
        );
      })()}

      {/* GRADE 4 PULAU TEKA-TEKI NON-MCQ PUZZLE MECHANISM MODAL */}
      {grade === 4 && activeG4PuzzleBab !== null && (() => {
        const puz = GRADE4_PUZZLES.find((p) => p.bab === activeG4PuzzleBab);
        if (!puz) return null;
        return (
          <Grade4PuzzleModal
            puzzle={puz}
            alreadySolved={Boolean(g4Puzzle?.puzzlesSolved.includes(puz.bab))}
            onSolved={(bab) => {
              const updated = engineRef.current?.markGrade4PuzzleSolved(bab);
              if (updated) setG4Puzzle(updated);
            }}
            onClose={() => setActiveG4PuzzleBab(null)}
            onReadMateri={() => {
              setActiveG4PuzzleBab(null);
              setBriefingOpen(true);
            }}
          />
        );
      })()}

      {/* GRADE 5 LABORATORIUM ILMUWAN MUDA INTERACTIVE CHALLENGE MODAL */}
      {grade === 5 && activeG5ChallengeBab !== null && (() => {
        const ch = GRADE5_CHALLENGES.find((c) => c.bab === activeG5ChallengeBab);
        if (!ch) return null;
        return (
          <Grade5LabModal
            challenge={ch}
            alreadySolved={Boolean(g5Lab?.challengesSolved.includes(ch.bab))}
            onSolved={(bab) => {
              const updated = engineRef.current?.markGrade5ChallengeSolved(bab);
              if (updated) setG5Lab(updated);
            }}
            onClose={() => setActiveG5ChallengeBab(null)}
            onReadMateri={() => {
              setActiveG5ChallengeBab(null);
              setBriefingOpen(true);
            }}
          />
        );
      })()}

      {/* GRADE 6 KERAJAAN PENJAGA ILMU INTERACTIVE TRIAL MODAL */}
      {grade === 6 && activeG6TrialBab !== null && (() => {
        const tr = GRADE6_TRIALS.find((t) => t.bab === activeG6TrialBab);
        if (!tr) return null;
        return (
          <Grade6TrialModal
            trial={tr}
            alreadySolved={Boolean(g6Trial?.trialsSolved.includes(tr.bab))}
            onSolved={(bab) => {
              const updated = engineRef.current?.markGrade6TrialSolved(bab);
              if (updated) setG6Trial(updated);
            }}
            onClose={() => setActiveG6TrialBab(null)}
            onReadMateri={() => {
              setActiveG6TrialBab(null);
              setBriefingOpen(true);
            }}
          />
        );
      })()}

      {/* GRADE 1 INTERACTIVE SUBJECT LAB MODAL (Cube Net, Drawing Studio, Music, English TTS, Market, PJOK, etc.) */}
      {grade === 1 && activeGrade1Lab !== null && (
        <Grade1InteractiveLabModal
          labKind={activeGrade1Lab}
          subjectId={activeChapter.subjectId}
          chapterNumber={activeChapter.chapterNumber}
          chapterTitle={activeChapter.title}
          activityMode={g1ChapterActivity?.activityMode}
          religion={progress.religion}
          localRegion={progress.localRegion ?? 'jawa'}
          bag={g1Bag}
          playerCoins={progress.coins}
          onClose={() => setActiveGrade1Lab(null)}
          onSelectReligion={onSelectReligion}
          onSelectLocalRegion={onSelectLocalRegion}
          onSaveArtwork={(title, dataUrl) =>
            onSaveArtwork?.({
              id: `art-${Date.now()}`,
              title,
              dataUrl,
              createdAt: Date.now(),
            })
          }
          onReward={(coins, score, xp, noticeMsg) => {
            onCollectRewards(coins, score, xp);
            if (noticeMsg) showNotice(noticeMsg);
          }}
          onEarnOrSpendCoins={(deltaCoins, deltaXp, msg) => {
            onMarketBalanceChange?.(deltaCoins, deltaXp);
            if (msg) showNotice(msg);
          }}
          onTriggerHeroPose={(pose) => engineRef.current?.triggerHeroPose(pose)}
          onStartCombinedExam={() => {
            setActiveGrade1Lab(null);
            startChapterQuiz('exam');
          }}
          onMutateBag={(kind) => {
            const next = engineRef.current?.applyGrade1BagMutation({ kind });
            if (next) setG1Bag(next);
          }}
        />
      )}

      {/* TAMAN BERMAIN CERIA: 5 MINI-GAME EDUKATIF (SKALA KELAS 1 - 6) */}
      {activePlaygroundGame !== null && (
        <Grade1PlaygroundModal
          grade={grade}
          gameId={activePlaygroundGame}
          bestStars={progress.grade1PlaygroundStars?.[activePlaygroundGame] ?? 0}
          bestScore={progress.grade1PlaygroundBestScores?.[activePlaygroundGame] ?? 0}
          onSelectGame={(nextGameId) => setActivePlaygroundGame(nextGameId)}
          onClose={() => setActivePlaygroundGame(null)}
          onComplete={(gameId, stars, score, coinsEarned) => {
            if (grade === 2) {
              const zoneRes = recordGrade2TamanZoneCompleted(gameId);
              syncG2SimProgress();
              const safeCoins = zoneRes.newlyCompleted ? 10 : 0;
              callbacksRef.current.onSavePlaygroundResult?.(
                gameId,
                stars,
                score,
                safeCoins
              );
              showNotice(
                zoneRes.starGranted
                  ? `Misi Taman Desa selesai! +1 ⭐ Bintang${safeCoins > 0 ? ` & +${safeCoins} Koin` : ''}!`
                  : `Mini-Game Taman Desa selesai! ⭐ ${stars}/3`
              );
            } else {
              callbacksRef.current.onSavePlaygroundResult?.(
                gameId,
                stars,
                score,
                coinsEarned
              );
              showNotice(`Mini-Game selesai! ⭐ ${stars}/3 (+${coinsEarned} Koin)`);
            }
          }}
        />
      )}

      {/* GRADE 2 INTERACTIVE SUBJECT LAB MODAL (S-P-O-K, Nilai Tempat, Kubus/Balok/Limas, Musyawarah, Senam & Gizi, Lukis, English TTS, Agama, Mulok) */}
      {grade === 2 && activeGrade2Lab !== null && (
        <Grade2InteractiveModal
          open={activeGrade2Lab !== null}
          labKind={activeGrade2Lab}
          subjectId={activeChapter.subjectId}
          religion={progress.religion}
          localRegion={progress.localRegion ?? 'jawa'}
          bag={g1Bag}
          simState={g2Sim}
          playerCoins={progress.coins}
          onClose={() => {
            setActiveGrade2Lab(null);
            syncG2SimProgress();
          }}
          onSelectReligion={onSelectReligion}
          onSelectLocalRegion={onSelectLocalRegion}
          onSaveArtwork={(art) =>
            onSaveArtwork?.({
              ...art,
              createdAt: Date.now(),
            })
          }
          onTriggerPose={(pose) => engineRef.current?.triggerHeroPose(pose)}
          onReward={(coins, score, xp, noticeMsg) => {
            onCollectRewards(coins, score, xp);
            if (noticeMsg) showNotice(noticeMsg);
          }}
          onStartCombinedExam={() => {
            setActiveGrade2Lab(null);
            setG2ExamScope('combined');
            startChapterQuiz('exam');
          }}
          onMutateBag={(action) => {
            const next = engineRef.current?.applyGrade1BagMutation(action);
            if (next) setG1Bag(next);
          }}
        />
      )}

      {/* KURIKULUM MERDEKA CHAPTER SWITCHER & FINAL EXAM MODAL */}
      {showCurriculumModal && (
        <InWorldCurriculumModal
          grade={grade}
          worldName={worldTheme.worldName}
          progress={progress}
          onClose={() => {
            setShowCurriculumModal(false);
            syncG2SimProgress();
          }}
          onSelectActiveSubject={onSelectActiveSubject}
          onSelectReligion={onSelectReligion}
          onSelectLocalRegion={onSelectLocalRegion}
          onRewardCoins={(coins, xp, msg) => {
            onCollectRewards(coins, coins * 2, xp);
            syncG2SimProgress();
            showNotice(msg);
          }}
          onLaunchChapterInWorld={(ch) => {
            setShowCurriculumModal(false);
            onSelectActiveChapter(ch.id, ch.subjectId);
          }}
          onMarkChapterStudied={onMarkChapterStudied}
          onCompleteChapterQuiz={onCompleteChapterQuiz}
          onCompleteSubjectExam={onCompleteSubjectExam}
        />
      )}

      {/* GRADE 1 CLASSROOM 4-STAGE SEPARATED LESSON MODAL */}
      {grade === 1 && classroomLessonOpen && (
        <Grade1ClassroomLessonModal
          chapter={activeChapter}
          teacherName="Ibu Dewi"
          initialStage={classroomInitialStage}
          onMarkStudied={(id) => onMarkChapterStudied(id)}
          onCompleteLesson={(res) => {
            onCompleteChapterQuiz(
              activeChapter,
              res.scorePct,
              res.firstTryCorrect * 5,
              res.firstTryCorrect * 15,
              res
            );
            if (res.scorePct >= 60) {
              completeUnlockedG1RegionRef.current();
            }
          }}
          onChangeChapter={() => {
            setClassroomLessonOpen(false);
            setShowCurriculumModal(true);
          }}
          onClose={(goOutsideReady) => {
            setClassroomLessonOpen(false);
            if (goOutsideReady && activeInterior?.id === 'sekolah-nusantara') {
              engineRef.current?.exitInterior();
              showNotice('Sekarang temui NPC di pulau untuk mengerjakan tantangan nyata!');
            }
          }}
        />
      )}

      {/* GRADE 1 INTERACTIVE CLASSROOM TOOLS (BACA BUKU, ANGKAT TANGAN, DOA, TANYA, CATATAN, DENGAR GURU) */}
      {grade === 1 && activeClassroomTool !== null && (
        <Grade1ClassroomTools
          mode={activeClassroomTool}
          chapter={activeChapter}
          subjectId={activeChapter.subjectId}
          subjectName={subjectMeta.name}
          playerName={progress.playerName}
          religion={progress.religion}
          onReward={(coins, score, msg) => {
            onCollectRewards(coins, score, 10);
            showNotice(msg);
          }}
          onClose={() => {
            setActiveClassroomTool(null);
          }}
        />
      )}
    </div>
  );
}
