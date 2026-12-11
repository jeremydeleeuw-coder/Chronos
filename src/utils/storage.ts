import {
  AgentProgress,
  BadgeId,
  TenseId,
  World1Progress,
  World2Progress,
  World3Progress,
  World4Progress,
  FinalBossProgress,
  WorldId,
} from '../types/game';
import { WORLDS } from '../data/worldsAndExercises';

const STORAGE_KEY = 'tense_quest_progress_v1';

export const DEFAULT_WORLD1_PROGRESS: World1Progress = {
  unlockedChallengeNumber: 1,
  completedChallenges: [],
  challengeResults: {},
  activeChallenge: null,
};

export const DEFAULT_WORLD2_PROGRESS: World2Progress = {
  unlockedChallengeNumber: 1,
  completedChallenges: [],
  challengeResults: {},
  activeChallenge: null,
};

export const DEFAULT_WORLD3_PROGRESS: World3Progress = {
  unlockedChallengeNumber: 1,
  completedChallenges: [],
  challengeResults: {},
  activeChallenge: null,
};

export const DEFAULT_WORLD4_PROGRESS: World4Progress = {
  unlockedChallengeNumber: 1,
  completedChallenges: [],
  challengeResults: {},
  activeChallenge: null,
};

export const DEFAULT_FINAL_BOSS_PROGRESS: FinalBossProgress = {
  unlockedStageNumber: 1,
  completedStages: [],
  stageResults: {},
  attemptsByQuestion: {},
  activeStage: null,
  completedAt: null,
  completionCode: null,
  lastRunXp: 0,
};

export const DEFAULT_PROGRESS: AgentProgress = {
  firstName: '',
  studentClass: '',
  nickname: 'Agent Nova',
  soundEnabled: true,
  chronosVoiceEnabled: true,
  chronosVoiceRate: 0.95,
  chronosVoiceLang: 'en',
  sandboxUnlockAll: false,
  xp: 0,
  completedWorlds: [],
  worldScores: {},
  inProgressSession: null,
  world1: DEFAULT_WORLD1_PROGRESS,
  world2: DEFAULT_WORLD2_PROGRESS,
  world3: DEFAULT_WORLD3_PROGRESS,
  world4: DEFAULT_WORLD4_PROGRESS,
  finalBoss: DEFAULT_FINAL_BOSS_PROGRESS,
  tenseStats: {},
  unlockedBadges: [],
  reviewedTenses: [],
  lastUpdated: new Date().toISOString(),
};

export function loadProgress(): AgentProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AgentProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      firstName: typeof parsed.firstName === 'string' ? parsed.firstName : '',
      studentClass:
        typeof parsed.studentClass === 'string' ? parsed.studentClass : '',
      chronosVoiceEnabled:
        typeof parsed.chronosVoiceEnabled === 'boolean'
          ? parsed.chronosVoiceEnabled
          : true,
      chronosVoiceRate:
        typeof parsed.chronosVoiceRate === 'number' &&
        parsed.chronosVoiceRate >= 0.7 &&
        parsed.chronosVoiceRate <= 1.4
          ? parsed.chronosVoiceRate
          : 0.95,
      chronosVoiceLang: parsed.chronosVoiceLang === 'fr' ? 'fr' : 'en',
      completedWorlds: Array.isArray(parsed.completedWorlds)
        ? parsed.completedWorlds
        : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges
        : [],
      reviewedTenses: Array.isArray(parsed.reviewedTenses)
        ? parsed.reviewedTenses
        : [],
      worldScores: parsed.worldScores ?? {},
      tenseStats: parsed.tenseStats ?? {},
      world1: {
        ...DEFAULT_WORLD1_PROGRESS,
        ...(parsed.world1 ?? {}),
        completedChallenges: Array.isArray(parsed.world1?.completedChallenges)
          ? parsed.world1!.completedChallenges
          : [],
        challengeResults: parsed.world1?.challengeResults ?? {},
        activeChallenge: parsed.world1?.activeChallenge ?? null,
      },
      world2: {
        ...DEFAULT_WORLD2_PROGRESS,
        ...(parsed.world2 ?? {}),
        completedChallenges: Array.isArray(parsed.world2?.completedChallenges)
          ? parsed.world2!.completedChallenges
          : [],
        challengeResults: parsed.world2?.challengeResults ?? {},
        activeChallenge: parsed.world2?.activeChallenge ?? null,
      },
      world3: {
        ...DEFAULT_WORLD3_PROGRESS,
        ...(parsed.world3 ?? {}),
        completedChallenges: Array.isArray(parsed.world3?.completedChallenges)
          ? parsed.world3!.completedChallenges
          : [],
        challengeResults: parsed.world3?.challengeResults ?? {},
        activeChallenge: parsed.world3?.activeChallenge ?? null,
      },
      world4: {
        ...DEFAULT_WORLD4_PROGRESS,
        ...(parsed.world4 ?? {}),
        completedChallenges: Array.isArray(parsed.world4?.completedChallenges)
          ? parsed.world4!.completedChallenges
          : [],
        challengeResults: parsed.world4?.challengeResults ?? {},
        activeChallenge: parsed.world4?.activeChallenge ?? null,
      },
      finalBoss: {
        ...DEFAULT_FINAL_BOSS_PROGRESS,
        ...(parsed.finalBoss ?? {}),
        completedStages: Array.isArray(parsed.finalBoss?.completedStages)
          ? parsed.finalBoss!.completedStages
          : [],
        stageResults: parsed.finalBoss?.stageResults ?? {},
        attemptsByQuestion: parsed.finalBoss?.attemptsByQuestion ?? {},
        activeStage: parsed.finalBoss?.activeStage ?? null,
        completedAt: parsed.finalBoss?.completedAt ?? null,
        completionCode: parsed.finalBoss?.completionCode ?? null,
        lastRunXp: parsed.finalBoss?.lastRunXp ?? 0,
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: AgentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...progress,
        lastUpdated: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(preserveAudioFrom?: AgentProgress): AgentProgress {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return {
    firstName: '',
    studentClass: '',
    nickname: 'Agent Nova',
    soundEnabled: preserveAudioFrom
      ? preserveAudioFrom.soundEnabled
      : DEFAULT_PROGRESS.soundEnabled,
    chronosVoiceEnabled: preserveAudioFrom
      ? preserveAudioFrom.chronosVoiceEnabled
      : DEFAULT_PROGRESS.chronosVoiceEnabled,
    chronosVoiceRate: preserveAudioFrom
      ? preserveAudioFrom.chronosVoiceRate
      : DEFAULT_PROGRESS.chronosVoiceRate,
    chronosVoiceLang: preserveAudioFrom
      ? preserveAudioFrom.chronosVoiceLang
      : DEFAULT_PROGRESS.chronosVoiceLang,
    sandboxUnlockAll: false,
    xp: 0,
    completedWorlds: [],
    worldScores: {},
    inProgressSession: null,
    world1: {
      unlockedChallengeNumber: 1,
      completedChallenges: [],
      challengeResults: {},
      activeChallenge: null,
    },
    world2: {
      unlockedChallengeNumber: 1,
      completedChallenges: [],
      challengeResults: {},
      activeChallenge: null,
    },
    world3: {
      unlockedChallengeNumber: 1,
      completedChallenges: [],
      challengeResults: {},
      activeChallenge: null,
    },
    world4: {
      unlockedChallengeNumber: 1,
      completedChallenges: [],
      challengeResults: {},
      activeChallenge: null,
    },
    finalBoss: {
      unlockedStageNumber: 1,
      completedStages: [],
      stageResults: {},
      attemptsByQuestion: {},
      activeStage: null,
      completedAt: null,
      completionCode: null,
      lastRunXp: 0,
    },
    tenseStats: {},
    unlockedBadges: [],
    reviewedTenses: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function isWorldUnlocked(worldId: WorldId, progress: AgentProgress): boolean {
  if (progress.sandboxUnlockAll) return true;
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world || !world.unlockRequirement) return true;
  return progress.completedWorlds.includes(world.unlockRequirement);
}

export function computeOverallAccuracy(progress: AgentProgress): number {
  const stats = Object.values(progress.tenseStats);
  let totalAttempts = 0;
  let totalCorrect = 0;
  for (const s of stats) {
    if (!s) continue;
    totalAttempts += s.attempts;
    totalCorrect += s.correct;
  }
  if (totalAttempts === 0) return 0;
  return Math.round((totalCorrect / totalAttempts) * 100);
}

export function getAgentRank(progress: AgentProgress): string {
  const completedCount = progress.completedWorlds.length;
  if (progress.completedWorlds.includes('final-boss')) {
    return 'Grand Timeline Guardian';
  }
  if (completedCount >= 4) return 'Senior Paradox Specialist';
  if (completedCount >= 3) return 'Orbital Time Navigator';
  if (completedCount >= 2) return 'Chrono Field Agent';
  if (completedCount >= 1) return 'Temporal Cadet';
  return 'Recruit Agent';
}

export function evaluateBadges(progress: AgentProgress): BadgeId[] {
  const earned = new Set<BadgeId>(progress.unlockedBadges);

  if (progress.completedWorlds.length >= 1) earned.add('first-rift');
  if (progress.completedWorlds.includes('world-1')) earned.add('present-guardian');
  if (progress.completedWorlds.includes('world-2')) earned.add('past-historian');
  if (progress.completedWorlds.includes('world-3')) earned.add('future-navigator');
  if (progress.completedWorlds.includes('world-4')) earned.add('paradox-solver');
  if (progress.completedWorlds.includes('final-boss')) earned.add('chronos-master');

  const hasHighScore = Object.values(progress.worldScores).some(
    (score) => score && score.bestAccuracy >= 90
  );
  if (hasHighScore) earned.add('sharpshooter');

  if (progress.reviewedTenses.length >= 5) earned.add('training-scholar');

  return Array.from(earned);
}

export function getTenseAccuracy(
  progress: AgentProgress,
  tenseId: TenseId
): { attempts: number; correct: number; percentage: number | null } {
  const stat = progress.tenseStats[tenseId];
  if (!stat || stat.attempts === 0) {
    return { attempts: 0, correct: 0, percentage: null };
  }
  return {
    attempts: stat.attempts,
    correct: stat.correct,
    percentage: Math.round((stat.correct / stat.attempts) * 100),
  };
}

export function generateCompletionCode(
  nickname: string,
  correctCount: number,
  totalQuestions: number,
  xp: number
): string {
  const cleanName = (nickname || 'AGENT').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const seed = `${cleanName}:${correctCount}/${totalQuestions}:${xp}:${Date.now()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const token = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  const pct = Math.round((correctCount / totalQuestions) * 100);
  return `TQ2086-${correctCount}OF${totalQuestions}-${pct}P-${token}`;
}
