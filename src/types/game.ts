export type PageView = 'home' | 'dashboard' | 'training' | 'mission' | 'results';

export type WorldId = 'world-1' | 'world-2' | 'world-3' | 'world-4' | 'final-boss';

export type TenseId =
  | 'present-simple'
  | 'present-continuous'
  | 'simple-past'
  | 'past-continuous'
  | 'past-perfect'
  | 'will'
  | 'be-going-to'
  | 'present-continuous-future'
  | 'present-perfect-simple'
  | 'present-perfect-continuous';

export type ExerciseType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'error-fix'
  | 'sentence-order'
  | 'dialogue-choice';

export interface Exercise {
  id: string;
  worldId: WorldId;
  tenseId: TenseId;
  type: ExerciseType;
  prompt: string;
  /** Optional prefix and suffix for inline blank display */
  contextBefore?: string;
  contextAfter?: string;
  /** For multiple-choice / dialogue-choice */
  options?: string[];
  /** For fill-blank or error-fix (case-insensitive trimmed matching) */
  acceptedAnswers?: string[];
  /** For error-fix: the buggy sentence shown to the student */
  buggySentence?: string;
  /** For sentence-order: individual word/phrase tiles */
  scrambledWords?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  chronosMessage?: string;
  xp: number;
}

/** World 1 structured 6-challenge model */
export type World1ChallengeId =
  | 'w1-c1'
  | 'w1-c2'
  | 'w1-c3'
  | 'w1-c4'
  | 'w1-c5'
  | 'w1-c6';

export interface DialogueTurn {
  speaker: 'Journalist' | 'Time Traveller';
  text: string;
  isTarget?: boolean;
}

export interface World1Question {
  id: string;
  challengeId: World1ChallengeId;
  order: number;
  tenseId: 'present-simple' | 'present-continuous';
  grammarTag: string;
  type: 'multiple-choice' | 'fill-blank' | 'error-fix' | 'dialogue-choice';
  instruction: string;
  /** Main sentence or question stem */
  prompt: string;
  /** Optional inline blank segments */
  contextBefore?: string;
  contextAfter?: string;
  /** For Grammar Detective (error-fix): sentence with mistake */
  buggySentence?: string;
  /** For The Interview (dialogue-choice): multi-turn script */
  dialogue?: DialogueTurn[];
  /** Choices when type is multiple-choice or dialogue-choice */
  options?: string[];
  /** Accepted strings for typed input (case-insensitive, normalized) */
  acceptedAnswers?: string[];
  correctAnswer: string;
  /** Targeted clue shown on retry or hint request */
  hint: string;
  /** Detailed B1-B2 explanation of WHY the tense is used */
  explanation: string;
  /** Encouraging feedback from CHRONOS AI */
  chronosMessage: string;
  xp: number;
}

export interface World1Challenge {
  id: World1ChallengeId;
  number: number;
  title: string;
  subtitle: string;
  focus: string;
  description: string;
  chronosIntro: string;
  timedSeconds?: number;
}

export interface World1ChallengeResult {
  completed: boolean;
  bestCorrect: number;
  totalQuestions: number;
  xpEarned: number;
}

export interface World1ActiveState {
  challengeId: World1ChallengeId;
  questionIndex: number;
  correctCount: number;
  earnedXp: number;
  answeredQuestionIds: string[];
  /** Track questions answered correctly on first try vs retry */
  resultsByQuestion: Record<string, boolean>;
}

export interface World1Progress {
  unlockedChallengeNumber: number; // 1 to 6
  completedChallenges: World1ChallengeId[];
  challengeResults: Partial<Record<World1ChallengeId, World1ChallengeResult>>;
  activeChallenge: World1ActiveState | null;
}

/** World 2 structured 6-challenge model */
export type World2ChallengeId =
  | 'w2-c1'
  | 'w2-c2'
  | 'w2-c3'
  | 'w2-c4'
  | 'w2-c5'
  | 'w2-c6';

export interface World2DialogueTurn {
  speaker: 'Detective' | 'Witness 1 (Mia)' | 'Witness 2 (Noah)' | 'Witness 3 (Clara)';
  text: string;
  isTarget?: boolean;
}

export interface World2Question {
  id: string;
  challengeId: World2ChallengeId;
  order: number;
  tenseId: 'simple-past' | 'past-continuous' | 'past-perfect';
  grammarTag: string;
  type: 'multiple-choice' | 'fill-blank' | 'error-fix' | 'dialogue-choice';
  instruction: string;
  prompt: string;
  contextBefore?: string;
  contextAfter?: string;
  buggySentence?: string;
  dialogue?: World2DialogueTurn[];
  options?: string[];
  acceptedAnswers?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  chronosMessage: string;
  xp: number;
}

export interface World2Challenge {
  id: World2ChallengeId;
  number: number;
  title: string;
  subtitle: string;
  focus: string;
  description: string;
  chronosIntro: string;
}

export interface World2ChallengeResult {
  completed: boolean;
  bestCorrect: number;
  totalQuestions: number;
  xpEarned: number;
}

export interface World2ActiveState {
  challengeId: World2ChallengeId;
  questionIndex: number;
  correctCount: number;
  earnedXp: number;
  answeredQuestionIds: string[];
  resultsByQuestion: Record<string, boolean>;
}

export interface World2Progress {
  unlockedChallengeNumber: number; // 1 to 6
  completedChallenges: World2ChallengeId[];
  challengeResults: Partial<Record<World2ChallengeId, World2ChallengeResult>>;
  activeChallenge: World2ActiveState | null;
}

/** World 3 structured 6-challenge model */
export type World3ChallengeId =
  | 'w3-c1'
  | 'w3-c2'
  | 'w3-c3'
  | 'w3-c4'
  | 'w3-c5'
  | 'w3-c6';

export interface World3DialogueTurn {
  speaker: 'CHRONOS' | 'Time Agent';
  text: string;
  isTarget?: boolean;
}

export interface World3Question {
  id: string;
  challengeId: World3ChallengeId;
  order: number;
  tenseId: 'will' | 'be-going-to' | 'present-continuous-future';
  grammarTag: string;
  type: 'multiple-choice' | 'fill-blank' | 'error-fix' | 'dialogue-choice';
  instruction: string;
  prompt: string;
  contextBefore?: string;
  contextAfter?: string;
  buggySentence?: string;
  dialogue?: World3DialogueTurn[];
  options?: string[];
  acceptedAnswers?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  chronosMessage: string;
  xp: number;
}

export interface World3Challenge {
  id: World3ChallengeId;
  number: number;
  title: string;
  subtitle: string;
  focus: string;
  description: string;
  chronosIntro: string;
}

export interface World3ChallengeResult {
  completed: boolean;
  bestCorrect: number;
  totalQuestions: number;
  xpEarned: number;
}

export interface World3ActiveState {
  challengeId: World3ChallengeId;
  questionIndex: number;
  correctCount: number;
  earnedXp: number;
  answeredQuestionIds: string[];
  resultsByQuestion: Record<string, boolean>;
}

export interface World3Progress {
  unlockedChallengeNumber: number; // 1 to 6
  completedChallenges: World3ChallengeId[];
  challengeResults: Partial<Record<World3ChallengeId, World3ChallengeResult>>;
  activeChallenge: World3ActiveState | null;
}

/** World 4 structured 6-challenge model */
export type World4ChallengeId =
  | 'w4-c1'
  | 'w4-c2'
  | 'w4-c3'
  | 'w4-c4'
  | 'w4-c5'
  | 'w4-c6';

export interface World4DialogueTurn {
  speaker: 'CHRONOS' | 'Time Traveller';
  text: string;
  isTarget?: boolean;
}

export interface World4Question {
  id: string;
  challengeId: World4ChallengeId;
  order: number;
  tenseId: 'present-perfect-simple' | 'present-perfect-continuous';
  grammarTag: string;
  type: 'multiple-choice' | 'fill-blank' | 'error-fix' | 'dialogue-choice';
  instruction: string;
  prompt: string;
  contextBefore?: string;
  contextAfter?: string;
  buggySentence?: string;
  dialogue?: World4DialogueTurn[];
  options?: string[];
  acceptedAnswers?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  chronosMessage: string;
  xp: number;
}

export interface World4Challenge {
  id: World4ChallengeId;
  number: number;
  title: string;
  subtitle: string;
  focus: string;
  description: string;
  chronosIntro: string;
}

export interface World4ChallengeResult {
  completed: boolean;
  bestCorrect: number;
  totalQuestions: number;
  xpEarned: number;
}

export interface World4ActiveState {
  challengeId: World4ChallengeId;
  questionIndex: number;
  correctCount: number;
  earnedXp: number;
  answeredQuestionIds: string[];
  resultsByQuestion: Record<string, boolean>;
}

export interface World4Progress {
  unlockedChallengeNumber: number; // 1 to 6
  completedChallenges: World4ChallengeId[];
  challengeResults: Partial<Record<World4ChallengeId, World4ChallengeResult>>;
  activeChallenge: World4ActiveState | null;
}

/** Final Boss structured 10-stage (30-question) model */
export type FinalBossStageId =
  | 'fb-s1'
  | 'fb-s2'
  | 'fb-s3'
  | 'fb-s4'
  | 'fb-s5'
  | 'fb-s6'
  | 'fb-s7'
  | 'fb-s8'
  | 'fb-s9'
  | 'fb-s10';

export type FinalBossDifficulty = 'Easy' | 'Intermediate' | 'Challenge';

export interface FinalBossDialogueTurn {
  speaker: 'CHRONOS' | 'Time Agent';
  text: string;
  isTarget?: boolean;
}

export interface FinalBossQuestion {
  id: string;
  stageId: FinalBossStageId;
  globalNumber: number; // 1..30
  order: number; // 1..3
  difficulty: FinalBossDifficulty;
  tenseId: TenseId;
  grammarTag: string;
  type: 'multiple-choice' | 'fill-blank' | 'error-fix' | 'dialogue-choice';
  instruction: string;
  prompt: string;
  contextBefore?: string;
  contextAfter?: string;
  buggySentence?: string;
  dialogue?: FinalBossDialogueTurn[];
  options?: string[];
  acceptedAnswers?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  chronosMessage: string;
  xp: number;
}

export interface FinalBossStage {
  id: FinalBossStageId;
  number: number; // 1..10
  title: string;
  subtitle: string;
  focus: string;
  description: string;
  chronosIntro: string;
}

export interface FinalBossStageResult {
  completed: boolean;
  bestCorrect: number;
  totalQuestions: number;
  xpEarned: number;
}

export interface FinalBossQuestionAttempt {
  questionId: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  isFirstTry: boolean;
}

export interface FinalBossActiveState {
  stageId: FinalBossStageId;
  questionIndex: number;
  correctCount: number;
  earnedXp: number;
  answeredQuestionIds: string[];
  resultsByQuestion: Record<string, boolean>;
}

export interface FinalBossProgress {
  unlockedStageNumber: number; // 1 to 10
  completedStages: FinalBossStageId[];
  stageResults: Partial<Record<FinalBossStageId, FinalBossStageResult>>;
  attemptsByQuestion: Record<string, FinalBossQuestionAttempt>;
  activeStage: FinalBossActiveState | null;
  completedAt: string | null;
  completionCode: string | null;
  lastRunXp: number;
}

export interface MistakeItem {
  wrong: string;
  right: string;
  why: string;
}

export interface ContrastItem {
  pairA: string;
  pairB: string;
  note: string;
}

export interface TenseReference {
  id: TenseId;
  name: string;
  worldId: Exclude<WorldId, 'final-boss'>;
  worldLabel: string;
  formula: string;
  uses: string[];
  signalWords: string[];
  positive: string;
  negative: string;
  question: string;
  typicalMistakes: MistakeItem[];
  contrastingExamples: ContrastItem[];
}

export interface WorldConfig {
  id: WorldId;
  order: number;
  title: string;
  subtitle: string;
  eraLabel: string;
  image: string;
  introStory: string;
  chronosBriefing: string;
  tenseIds: TenseId[];
  accent: 'cyan' | 'blue' | 'violet' | 'indigo' | 'fuchsia';
  unlockRequirement?: WorldId;
}

export type BadgeId =
  | 'first-rift'
  | 'present-guardian'
  | 'past-historian'
  | 'future-navigator'
  | 'paradox-solver'
  | 'sharpshooter'
  | 'chronos-master'
  | 'training-scholar';

export interface BadgeDef {
  id: BadgeId;
  title: string;
  description: string;
  criteria: string;
}

export interface TenseStat {
  attempts: number;
  correct: number;
}

export interface WorldScoreRecord {
  bestCorrect: number;
  totalQuestions: number;
  bestAccuracy: number;
  attempts: number;
}

export interface InProgressSession {
  worldId: WorldId;
  currentIndex: number;
  correctCount: number;
  answeredIds: string[];
  earnedXp: number;
}

export interface AgentProgress {
  firstName: string;
  studentClass: string;
  nickname: string;
  soundEnabled: boolean;
  chronosVoiceEnabled: boolean;
  chronosVoiceRate: number;
  chronosVoiceLang: 'en' | 'fr';
  sandboxUnlockAll: boolean;
  xp: number;
  completedWorlds: WorldId[];
  worldScores: Partial<Record<WorldId, WorldScoreRecord>>;
  inProgressSession: InProgressSession | null;
  world1: World1Progress;
  world2: World2Progress;
  world3: World3Progress;
  world4: World4Progress;
  finalBoss: FinalBossProgress;
  tenseStats: Partial<Record<TenseId, TenseStat>>;
  unlockedBadges: BadgeId[];
  reviewedTenses: TenseId[];
  lastUpdated: string;
}
