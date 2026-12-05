export const GRADE2_STATE_STORAGE_KEY = 'jelajah_ilmu_g2_progress_v1';

export interface Grade2PointEntry {
  id: string;
  label: string;
  points: number;
  timestamp: number;
}

export interface Grade2EvalAttempt {
  score: number;
  correct: number;
  total: number;
  timestamp: number;
}

export interface Grade2EvaluationRecord {
  evalId: string;
  title: string;
  bestScore: number;
  lastScore: number;
  attempts: number;
  passed: boolean;
  weakTopics: string[];
  history: Grade2EvalAttempt[];
}

export interface Grade2SimProgress {
  points: number;
  solvedQuestionIds: string[];
  pointHistory: Grade2PointEntry[];
  studiedSubmateriIds: string[];
  completedSubmateriIds: string[];
  completedMissions: string[];
  starMilestones: string[];
  totalStars: number;
  evaluations: Record<string, Grade2EvaluationRecord>;
  tamanZonesCompleted: string[];
  tamanFreePlays: string[];
  npcTalkedChoices: Record<string, string[]>;
  savedQuestionAnswers: Record<string, { answerSummary: string; correct: boolean }>;
}

export const DEFAULT_GRADE2_SIM_PROGRESS: Grade2SimProgress = {
  points: 0,
  solvedQuestionIds: [],
  pointHistory: [],
  studiedSubmateriIds: [],
  completedSubmateriIds: [],
  completedMissions: [],
  starMilestones: [],
  totalStars: 0,
  evaluations: {},
  tamanZonesCompleted: [],
  tamanFreePlays: [],
  npcTalkedChoices: {},
  savedQuestionAnswers: {},
};

export function loadGrade2SimProgress(): Grade2SimProgress {
  try {
    const raw = localStorage.getItem(GRADE2_STATE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GRADE2_SIM_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<Grade2SimProgress>;
    return {
      points: typeof parsed.points === 'number' && Number.isFinite(parsed.points) ? parsed.points : 0,
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds) ? parsed.solvedQuestionIds : [],
      pointHistory: Array.isArray(parsed.pointHistory) ? parsed.pointHistory : [],
      studiedSubmateriIds: Array.isArray(parsed.studiedSubmateriIds) ? parsed.studiedSubmateriIds : [],
      completedSubmateriIds: Array.isArray(parsed.completedSubmateriIds)
        ? parsed.completedSubmateriIds
        : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      starMilestones: Array.isArray(parsed.starMilestones) ? parsed.starMilestones : [],
      totalStars:
        typeof parsed.totalStars === 'number' && Number.isFinite(parsed.totalStars)
          ? parsed.totalStars
          : Array.isArray(parsed.starMilestones)
          ? parsed.starMilestones.length
          : 0,
      evaluations:
        parsed.evaluations && typeof parsed.evaluations === 'object' ? parsed.evaluations : {},
      tamanZonesCompleted: Array.isArray(parsed.tamanZonesCompleted)
        ? parsed.tamanZonesCompleted
        : [],
      tamanFreePlays: Array.isArray(parsed.tamanFreePlays) ? parsed.tamanFreePlays : [],
      npcTalkedChoices:
        parsed.npcTalkedChoices && typeof parsed.npcTalkedChoices === 'object'
          ? parsed.npcTalkedChoices
          : {},
      savedQuestionAnswers:
        parsed.savedQuestionAnswers && typeof parsed.savedQuestionAnswers === 'object'
          ? parsed.savedQuestionAnswers
          : {},
    };
  } catch {
    return { ...DEFAULT_GRADE2_SIM_PROGRESS };
  }
}

export function saveGrade2SimProgress(state: Grade2SimProgress): void {
  try {
    localStorage.setItem(GRADE2_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateGrade2SimProgress(
  updater: (prev: Grade2SimProgress) => Grade2SimProgress
): Grade2SimProgress {
  const prev = loadGrade2SimProgress();
  const next = updater(prev);
  saveGrade2SimProgress(next);
  return next;
}

/**
 * Awards points strictly ONCE per unique questionId.
 * Re-opening, clicking Kembali, or replaying already-solved questions awards 0 duplicate points.
 */
export function recordGrade2QuestionSolved(
  questionId: string,
  label: string,
  pointsAward: number,
  answerSummary: string
): { state: Grade2SimProgress; newlyAwardedPoints: number } {
  const prev = loadGrade2SimProgress();
  const alreadySolved = prev.solvedQuestionIds.includes(questionId);
  const safePts = alreadySolved ? 0 : Math.max(1, pointsAward);
  const next: Grade2SimProgress = {
    ...prev,
    points: prev.points + safePts,
    solvedQuestionIds: alreadySolved ? prev.solvedQuestionIds : [...prev.solvedQuestionIds, questionId],
    pointHistory:
      safePts > 0
        ? [
            { id: questionId, label, points: safePts, timestamp: Date.now() },
            ...prev.pointHistory,
          ].slice(0, 60)
        : prev.pointHistory,
    savedQuestionAnswers: {
      ...prev.savedQuestionAnswers,
      [questionId]: { answerSummary, correct: true },
    },
  };
  saveGrade2SimProgress(next);
  return { state: next, newlyAwardedPoints: safePts };
}

export function markGrade2SubmateriStudied(submateriId: string): Grade2SimProgress {
  return updateGrade2SimProgress((prev) => ({
    ...prev,
    studiedSubmateriIds: prev.studiedSubmateriIds.includes(submateriId)
      ? prev.studiedSubmateriIds
      : [...prev.studiedSubmateriIds, submateriId],
  }));
}

export function markGrade2SubmateriCompleted(
  submateriId: string,
  starMilestoneId?: string
): { state: Grade2SimProgress; starGranted: boolean } {
  const prev = loadGrade2SimProgress();
  const addSub = !prev.completedSubmateriIds.includes(submateriId);
  const grantStar = Boolean(
    starMilestoneId && !prev.starMilestones.includes(starMilestoneId)
  );
  const nextMilestones =
    grantStar && starMilestoneId ? [...prev.starMilestones, starMilestoneId] : prev.starMilestones;
  const next: Grade2SimProgress = {
    ...prev,
    studiedSubmateriIds: prev.studiedSubmateriIds.includes(submateriId)
      ? prev.studiedSubmateriIds
      : [...prev.studiedSubmateriIds, submateriId],
    completedSubmateriIds: addSub
      ? [...prev.completedSubmateriIds, submateriId]
      : prev.completedSubmateriIds,
    starMilestones: nextMilestones,
    totalStars: nextMilestones.length,
  };
  saveGrade2SimProgress(next);
  return { state: next, starGranted: grantStar };
}

/**
 * Grants a Grade 2 Star strictly ONCE per milestoneId.
 */
export function grantGrade2StarMilestone(milestoneId: string): {
  state: Grade2SimProgress;
  starGranted: boolean;
} {
  const prev = loadGrade2SimProgress();
  if (prev.starMilestones.includes(milestoneId)) {
    return { state: prev, starGranted: false };
  }
  const nextMilestones = [...prev.starMilestones, milestoneId];
  const next: Grade2SimProgress = {
    ...prev,
    starMilestones: nextMilestones,
    totalStars: nextMilestones.length,
  };
  saveGrade2SimProgress(next);
  return { state: next, starGranted: true };
}

export function recordGrade2MissionCompleted(
  missionId: string,
  starMilestoneId?: string
): { state: Grade2SimProgress; newlyCompleted: boolean; starGranted: boolean } {
  const prev = loadGrade2SimProgress();
  const newlyCompleted = !prev.completedMissions.includes(missionId);
  const grantStar = Boolean(
    starMilestoneId && !prev.starMilestones.includes(starMilestoneId)
  );
  const nextMilestones =
    grantStar && starMilestoneId ? [...prev.starMilestones, starMilestoneId] : prev.starMilestones;
  const next: Grade2SimProgress = {
    ...prev,
    completedMissions: newlyCompleted
      ? [...prev.completedMissions, missionId]
      : prev.completedMissions,
    starMilestones: nextMilestones,
    totalStars: nextMilestones.length,
  };
  saveGrade2SimProgress(next);
  return { state: next, newlyCompleted, starGranted: grantStar };
}

export function recordGrade2EvaluationResult(
  evalId: string,
  title: string,
  score: number,
  correct: number,
  total: number,
  weakTopics: string[],
  starMilestoneId?: string
): { state: Grade2SimProgress; starGranted: boolean } {
  const prev = loadGrade2SimProgress();
  const existing = prev.evaluations[evalId];
  const passed = score >= 70;
  const grantStar = Boolean(
    passed && starMilestoneId && !prev.starMilestones.includes(starMilestoneId)
  );
  const nextMilestones =
    grantStar && starMilestoneId ? [...prev.starMilestones, starMilestoneId] : prev.starMilestones;
  const nextRecord: Grade2EvaluationRecord = {
    evalId,
    title,
    bestScore: existing ? Math.max(existing.bestScore, score) : score,
    lastScore: score,
    attempts: (existing?.attempts ?? 0) + 1,
    passed: (existing?.passed ?? false) || passed,
    weakTopics,
    history: [
      { score, correct, total, timestamp: Date.now() },
      ...(existing?.history ?? []),
    ].slice(0, 10),
  };
  const next: Grade2SimProgress = {
    ...prev,
    evaluations: {
      ...prev.evaluations,
      [evalId]: nextRecord,
    },
    starMilestones: nextMilestones,
    totalStars: nextMilestones.length,
  };
  saveGrade2SimProgress(next);
  return { state: next, starGranted: grantStar };
}

export function recordGrade2NpcChoice(npcId: string, choiceId: string): Grade2SimProgress {
  return updateGrade2SimProgress((prev) => {
    const existing = prev.npcTalkedChoices[npcId] ?? [];
    if (existing.includes(choiceId)) return prev;
    return {
      ...prev,
      npcTalkedChoices: {
        ...prev.npcTalkedChoices,
        [npcId]: [...existing, choiceId],
      },
    };
  });
}

export function recordGrade2TamanZoneCompleted(
  zoneId: string
): { state: Grade2SimProgress; newlyCompleted: boolean; starGranted: boolean } {
  const prev = loadGrade2SimProgress();
  const newlyCompleted = !prev.tamanZonesCompleted.includes(zoneId);
  const milestoneId = `star-g2-taman-${zoneId}`;
  const grantStar = !prev.starMilestones.includes(milestoneId);
  const nextMilestones = grantStar
    ? [...prev.starMilestones, milestoneId]
    : prev.starMilestones;
  const next: Grade2SimProgress = {
    ...prev,
    tamanZonesCompleted: newlyCompleted
      ? [...prev.tamanZonesCompleted, zoneId]
      : prev.tamanZonesCompleted,
    starMilestones: nextMilestones,
    totalStars: nextMilestones.length,
  };
  saveGrade2SimProgress(next);
  return { state: next, newlyCompleted, starGranted: grantStar };
}

export function recordGrade2TamanFreePlay(rideId: string): Grade2SimProgress {
  return updateGrade2SimProgress((prev) => ({
    ...prev,
    tamanFreePlays: prev.tamanFreePlays.includes(rideId)
      ? prev.tamanFreePlays
      : [...prev.tamanFreePlays, rideId],
  }));
}
