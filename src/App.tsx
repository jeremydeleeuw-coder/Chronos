import { useCallback, useEffect, useState } from 'react';
import {
  AgentProgress,
  BadgeId,
  FinalBossStageId,
  PageView,
  TenseId,
  World1ChallengeId,
  World2ChallengeId,
  World3ChallengeId,
  World4ChallengeId,
  WorldId,
} from './types/game';
import {
  clearProgress,
  evaluateBadges,
  generateCompletionCode,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { WORLD1_CHALLENGES, WORLD1_QUESTIONS } from './data/world1Questions';
import { WORLD2_CHALLENGES, WORLD2_QUESTIONS } from './data/world2Questions';
import { WORLD3_CHALLENGES, WORLD3_QUESTIONS } from './data/world3Questions';
import { WORLD4_CHALLENGES, WORLD4_QUESTIONS } from './data/world4Questions';
import { FINAL_BOSS_QUESTIONS, FINAL_BOSS_STAGES } from './data/finalBossQuestions';
import { soundFX } from './utils/sound';
import { TopNav } from './components/TopNav';
import { HomeScreen } from './components/HomeScreen';
import { MissionDashboard } from './components/MissionDashboard';
import { TrainingCentre } from './components/TrainingCentre';
import { MissionView } from './components/MissionView';
import { World1MissionView } from './components/World1MissionView';
import { World2MissionView } from './components/World2MissionView';
import { World3MissionView } from './components/World3MissionView';
import { World4MissionView } from './components/World4MissionView';
import { ChronosVoiceSettings } from './types/chronosVoice';
import { ChronosVoiceProvider } from './context/ChronosVoiceContext';
import { chronosVoiceEngine } from './services/chronosVoiceEngine';
import { saveResultToFirestore } from './firebase/firestoreResults';
import { FinalBossMissionView } from './components/FinalBossMissionView';
import { ResultsView } from './components/ResultsView';

export default function App() {
  const [progress, setProgress] = useState<AgentProgress>(() => loadProgress());
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [activeWorldId, setActiveWorldId] = useState<WorldId>(() => {
    const initial = loadProgress();
    if (initial.world1.activeChallenge) return 'world-1';
    if (initial.world2.activeChallenge) return 'world-2';
    if (initial.world3.activeChallenge) return 'world-3';
    if (initial.world4.activeChallenge) return 'world-4';
    if (initial.finalBoss.activeStage) return 'final-boss';
    return initial.inProgressSession?.worldId ?? 'world-1';
  });
  const [resumeFlag, setResumeFlag] = useState(false);
  const [trainingTenseId, setTrainingTenseId] = useState<TenseId | undefined>(
    undefined
  );

  // Persist every progress change automatically
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleUpdateNickname = useCallback((nickname: string) => {
    setProgress((prev) => ({
      ...prev,
      nickname: nickname.slice(0, 32),
    }));
  }, []);

  const handleUpdateStudentIdentity = useCallback(
    (firstName: string, studentClass: string) => {
      const cleanName = firstName.slice(0, 32);
      const cleanClass = studentClass.slice(0, 20);
      setProgress((prev) => ({
        ...prev,
        firstName: cleanName,
        studentClass: cleanClass,
        nickname: cleanName.trim() || 'Agent Nova',
      }));
    },
    []
  );

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const nextSound = !prev.soundEnabled;
      if (nextSound) {
        soundFX.click(true);
      }
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const handleUpdateVoiceSettings = useCallback(
    (patch: Partial<ChronosVoiceSettings>) => {
      setProgress((prev) => ({
        ...prev,
        ...(typeof patch.enabled === 'boolean'
          ? { chronosVoiceEnabled: patch.enabled }
          : {}),
        ...(typeof patch.rate === 'number'
          ? { chronosVoiceRate: patch.rate }
          : {}),
        ...(patch.language ? { chronosVoiceLang: patch.language } : {}),
      }));
    },
    []
  );

  const handleToggleSandbox = useCallback(() => {
    setProgress((prev) => {
      soundFX.click(prev.soundEnabled);
      return { ...prev, sandboxUnlockAll: !prev.sandboxUnlockAll };
    });
  }, []);

  const handleMarkTenseReviewed = useCallback((tenseId: TenseId) => {
    setProgress((prev) => {
      if (prev.reviewedTenses.includes(tenseId)) return prev;
      const next: AgentProgress = {
        ...prev,
        reviewedTenses: [...prev.reviewedTenses, tenseId],
      };
      next.unlockedBadges = evaluateBadges(next);
      return next;
    });
  }, []);

  const handleSelectWorld = useCallback(
    (worldId: WorldId) => {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId(worldId);
      setResumeFlag(false);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress.soundEnabled]
  );

  const handleResumeSession = useCallback(() => {
    if (progress.world1.activeChallenge) {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId('world-1');
      setResumeFlag(true);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (progress.world2.activeChallenge) {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId('world-2');
      setResumeFlag(true);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (progress.world3.activeChallenge) {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId('world-3');
      setResumeFlag(true);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (progress.world4.activeChallenge) {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId('world-4');
      setResumeFlag(true);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (progress.finalBoss.activeStage) {
      soundFX.portalEnter(progress.soundEnabled);
      setActiveWorldId('final-boss');
      setResumeFlag(true);
      setCurrentPage('mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!progress.inProgressSession) {
      setCurrentPage('dashboard');
      return;
    }
    soundFX.portalEnter(progress.soundEnabled);
    setActiveWorldId(progress.inProgressSession.worldId);
    setResumeFlag(true);
    setCurrentPage('mission');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [
    progress.finalBoss.activeStage,
    progress.inProgressSession,
    progress.soundEnabled,
    progress.world1.activeChallenge,
    progress.world2.activeChallenge,
    progress.world3.activeChallenge,
    progress.world4.activeChallenge,
  ]);

  // World 1 checkpoint save (after every answered question)
  const handleSaveWorld1Checkpoint = useCallback(
    (
      challengeId: World1ChallengeId,
      questionIndex: number,
      correctCount: number,
      earnedXp: number,
      answeredQuestionIds: string[],
      resultsByQuestion: Record<string, boolean>,
      tenseId: TenseId,
      isCorrect: boolean,
      xpDelta: number
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpDelta,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          world1: {
            ...prev.world1,
            activeChallenge: {
              challengeId,
              questionIndex,
              correctCount,
              earnedXp,
              answeredQuestionIds,
              resultsByQuestion,
            },
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  // World 1 challenge completion -> unlocks next challenge and completes World 1 after Challenge 6
  const handleCompleteWorld1Challenge = useCallback(
    (
      challengeId: World1ChallengeId,
      challengeNumber: number,
      correctCount: number,
      totalQuestions: number,
      xpEarned: number
    ): BadgeId[] => {
      const prevW1 = progress.world1;
      const prevRec = prevW1.challengeResults[challengeId];
      const nextCompletedChallenges = prevW1.completedChallenges.includes(challengeId)
        ? prevW1.completedChallenges
        : [...prevW1.completedChallenges, challengeId];

      const nextChallengeResults = {
        ...prevW1.challengeResults,
        [challengeId]: {
          completed: true,
          bestCorrect: Math.max(prevRec?.bestCorrect ?? 0, correctCount),
          totalQuestions,
          xpEarned: Math.max(prevRec?.xpEarned ?? 0, xpEarned),
        },
      };

      const world1Finished =
        nextCompletedChallenges.length >= WORLD1_CHALLENGES.length ||
        challengeNumber === 6;

      const totalBestCorrect = WORLD1_CHALLENGES.reduce((sum, ch) => {
        const r = nextChallengeResults[ch.id];
        return sum + (r ? r.bestCorrect : 0);
      }, 0);
      const totalWorld1Questions = WORLD1_QUESTIONS.length;
      const world1Accuracy = Math.round(
        (totalBestCorrect / totalWorld1Questions) * 100
      );

      const nextCompletedWorlds =
        world1Finished && !progress.completedWorlds.includes('world-1')
          ? [...progress.completedWorlds, 'world-1' as WorldId]
          : progress.completedWorlds;

      const previewState: AgentProgress = {
        ...progress,
        completedWorlds: nextCompletedWorlds,
        worldScores: {
          ...progress.worldScores,
          ...(world1Finished
            ? {
                'world-1': {
                  bestCorrect: totalBestCorrect,
                  totalQuestions: totalWorld1Questions,
                  bestAccuracy: world1Accuracy,
                  attempts: (progress.worldScores['world-1']?.attempts ?? 0) + 1,
                },
              }
            : {}),
        },
        world1: {
          ...prevW1,
          unlockedChallengeNumber: Math.min(
            6,
            Math.max(prevW1.unlockedChallengeNumber, challengeNumber + 1)
          ),
          completedChallenges: nextCompletedChallenges,
          challengeResults: nextChallengeResults,
          activeChallenge: null,
        },
      };

      const allBadges = evaluateBadges(previewState);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const curW1 = prev.world1;
        const curPrevRec = curW1.challengeResults[challengeId];
        const curCompletedChallenges = curW1.completedChallenges.includes(challengeId)
          ? curW1.completedChallenges
          : [...curW1.completedChallenges, challengeId];
        const curChallengeResults = {
          ...curW1.challengeResults,
          [challengeId]: {
            completed: true,
            bestCorrect: Math.max(curPrevRec?.bestCorrect ?? 0, correctCount),
            totalQuestions,
            xpEarned: Math.max(curPrevRec?.xpEarned ?? 0, xpEarned),
          },
        };

        const curFinished =
          curCompletedChallenges.length >= WORLD1_CHALLENGES.length ||
          challengeNumber === 6;
        const curTotalCorrect = WORLD1_CHALLENGES.reduce((sum, ch) => {
          const r = curChallengeResults[ch.id];
          return sum + (r ? r.bestCorrect : 0);
        }, 0);
        const curAccuracy = Math.round(
          (curTotalCorrect / totalWorld1Questions) * 100
        );
        const curCompletedWorlds =
          curFinished && !prev.completedWorlds.includes('world-1')
            ? [...prev.completedWorlds, 'world-1' as WorldId]
            : prev.completedWorlds;

        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: curCompletedWorlds,
          worldScores: {
            ...prev.worldScores,
            ...(curFinished
              ? {
                  'world-1': {
                    bestCorrect: curTotalCorrect,
                    totalQuestions: totalWorld1Questions,
                    bestAccuracy: curAccuracy,
                    attempts: (prev.worldScores['world-1']?.attempts ?? 0) + 1,
                  },
                }
              : {}),
          },
          world1: {
            ...curW1,
            unlockedChallengeNumber: Math.min(
              6,
              Math.max(curW1.unlockedChallengeNumber, challengeNumber + 1)
            ),
            completedChallenges: curCompletedChallenges,
            challengeResults: curChallengeResults,
            activeChallenge: null,
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions,
        mission: `World 1 - Challenge ${challengeNumber}`,
      });
      if (world1Finished) {
        void saveResultToFirestore({
          firstName: progress.firstName || progress.nickname,
          studentClass: progress.studentClass,
          score: totalBestCorrect,
          totalQuestions: totalWorld1Questions,
          mission: 'World 1 - The Present World (Complete)',
        });
      }

      return unlockedNow;
    },
    [progress]
  );

  const handleClearWorld1Active = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      world1: {
        ...prev.world1,
        activeChallenge: null,
      },
    }));
  }, []);

  // World 2 checkpoint save (after every answered question)
  const handleSaveWorld2Checkpoint = useCallback(
    (
      challengeId: World2ChallengeId,
      questionIndex: number,
      correctCount: number,
      earnedXp: number,
      answeredQuestionIds: string[],
      resultsByQuestion: Record<string, boolean>,
      tenseId: TenseId,
      isCorrect: boolean,
      xpDelta: number
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpDelta,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          world2: {
            ...prev.world2,
            activeChallenge: {
              challengeId,
              questionIndex,
              correctCount,
              earnedXp,
              answeredQuestionIds,
              resultsByQuestion,
            },
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  // World 2 challenge completion -> unlocks next challenge and completes World 2 after Challenge 6
  const handleCompleteWorld2Challenge = useCallback(
    (
      challengeId: World2ChallengeId,
      challengeNumber: number,
      correctCount: number,
      totalQuestions: number,
      xpEarned: number
    ): BadgeId[] => {
      const prevW2 = progress.world2;
      const prevRec = prevW2.challengeResults[challengeId];
      const nextCompletedChallenges = prevW2.completedChallenges.includes(challengeId)
        ? prevW2.completedChallenges
        : [...prevW2.completedChallenges, challengeId];

      const nextChallengeResults = {
        ...prevW2.challengeResults,
        [challengeId]: {
          completed: true,
          bestCorrect: Math.max(prevRec?.bestCorrect ?? 0, correctCount),
          totalQuestions,
          xpEarned: Math.max(prevRec?.xpEarned ?? 0, xpEarned),
        },
      };

      const world2Finished =
        nextCompletedChallenges.length >= WORLD2_CHALLENGES.length ||
        challengeNumber === 6;

      const totalBestCorrect = WORLD2_CHALLENGES.reduce((sum, ch) => {
        const r = nextChallengeResults[ch.id];
        return sum + (r ? r.bestCorrect : 0);
      }, 0);
      const totalWorld2Questions = WORLD2_QUESTIONS.length;
      const world2Accuracy = Math.round(
        (totalBestCorrect / totalWorld2Questions) * 100
      );

      const nextCompletedWorlds =
        world2Finished && !progress.completedWorlds.includes('world-2')
          ? [...progress.completedWorlds, 'world-2' as WorldId]
          : progress.completedWorlds;

      const previewState: AgentProgress = {
        ...progress,
        completedWorlds: nextCompletedWorlds,
        worldScores: {
          ...progress.worldScores,
          ...(world2Finished
            ? {
                'world-2': {
                  bestCorrect: totalBestCorrect,
                  totalQuestions: totalWorld2Questions,
                  bestAccuracy: world2Accuracy,
                  attempts: (progress.worldScores['world-2']?.attempts ?? 0) + 1,
                },
              }
            : {}),
        },
        world2: {
          ...prevW2,
          unlockedChallengeNumber: Math.min(
            6,
            Math.max(prevW2.unlockedChallengeNumber, challengeNumber + 1)
          ),
          completedChallenges: nextCompletedChallenges,
          challengeResults: nextChallengeResults,
          activeChallenge: null,
        },
      };

      const allBadges = evaluateBadges(previewState);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const curW2 = prev.world2;
        const curPrevRec = curW2.challengeResults[challengeId];
        const curCompletedChallenges = curW2.completedChallenges.includes(challengeId)
          ? curW2.completedChallenges
          : [...curW2.completedChallenges, challengeId];
        const curChallengeResults = {
          ...curW2.challengeResults,
          [challengeId]: {
            completed: true,
            bestCorrect: Math.max(curPrevRec?.bestCorrect ?? 0, correctCount),
            totalQuestions,
            xpEarned: Math.max(curPrevRec?.xpEarned ?? 0, xpEarned),
          },
        };

        const curFinished =
          curCompletedChallenges.length >= WORLD2_CHALLENGES.length ||
          challengeNumber === 6;
        const curTotalCorrect = WORLD2_CHALLENGES.reduce((sum, ch) => {
          const r = curChallengeResults[ch.id];
          return sum + (r ? r.bestCorrect : 0);
        }, 0);
        const curAccuracy = Math.round(
          (curTotalCorrect / totalWorld2Questions) * 100
        );
        const curCompletedWorlds =
          curFinished && !prev.completedWorlds.includes('world-2')
            ? [...prev.completedWorlds, 'world-2' as WorldId]
            : prev.completedWorlds;

        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: curCompletedWorlds,
          worldScores: {
            ...prev.worldScores,
            ...(curFinished
              ? {
                  'world-2': {
                    bestCorrect: curTotalCorrect,
                    totalQuestions: totalWorld2Questions,
                    bestAccuracy: curAccuracy,
                    attempts: (prev.worldScores['world-2']?.attempts ?? 0) + 1,
                  },
                }
              : {}),
          },
          world2: {
            ...curW2,
            unlockedChallengeNumber: Math.min(
              6,
              Math.max(curW2.unlockedChallengeNumber, challengeNumber + 1)
            ),
            completedChallenges: curCompletedChallenges,
            challengeResults: curChallengeResults,
            activeChallenge: null,
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions,
        mission: `World 2 - Challenge ${challengeNumber}`,
      });
      if (world2Finished) {
        void saveResultToFirestore({
          firstName: progress.firstName || progress.nickname,
          studentClass: progress.studentClass,
          score: totalBestCorrect,
          totalQuestions: totalWorld2Questions,
          mission: 'World 2 - The Lost Past (Complete)',
        });
      }

      return unlockedNow;
    },
    [progress]
  );

  const handleClearWorld2Active = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      world2: {
        ...prev.world2,
        activeChallenge: null,
      },
    }));
  }, []);

  // World 3 checkpoint save (after every answered question)
  const handleSaveWorld3Checkpoint = useCallback(
    (
      challengeId: World3ChallengeId,
      questionIndex: number,
      correctCount: number,
      earnedXp: number,
      answeredQuestionIds: string[],
      resultsByQuestion: Record<string, boolean>,
      tenseId: TenseId,
      isCorrect: boolean,
      xpDelta: number
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpDelta,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          world3: {
            ...prev.world3,
            activeChallenge: {
              challengeId,
              questionIndex,
              correctCount,
              earnedXp,
              answeredQuestionIds,
              resultsByQuestion,
            },
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  // World 3 challenge completion -> unlocks next challenge and completes World 3 after Challenge 6
  const handleCompleteWorld3Challenge = useCallback(
    (
      challengeId: World3ChallengeId,
      challengeNumber: number,
      correctCount: number,
      totalQuestions: number,
      xpEarned: number
    ): BadgeId[] => {
      const prevW3 = progress.world3;
      const prevRec = prevW3.challengeResults[challengeId];
      const nextCompletedChallenges = prevW3.completedChallenges.includes(challengeId)
        ? prevW3.completedChallenges
        : [...prevW3.completedChallenges, challengeId];

      const nextChallengeResults = {
        ...prevW3.challengeResults,
        [challengeId]: {
          completed: true,
          bestCorrect: Math.max(prevRec?.bestCorrect ?? 0, correctCount),
          totalQuestions,
          xpEarned: Math.max(prevRec?.xpEarned ?? 0, xpEarned),
        },
      };

      const world3Finished =
        nextCompletedChallenges.length >= WORLD3_CHALLENGES.length ||
        challengeNumber === 6;

      const totalBestCorrect = WORLD3_CHALLENGES.reduce((sum, ch) => {
        const r = nextChallengeResults[ch.id];
        return sum + (r ? r.bestCorrect : 0);
      }, 0);
      const totalWorld3Questions = WORLD3_QUESTIONS.length;
      const world3Accuracy = Math.round(
        (totalBestCorrect / totalWorld3Questions) * 100
      );

      const nextCompletedWorlds =
        world3Finished && !progress.completedWorlds.includes('world-3')
          ? [...progress.completedWorlds, 'world-3' as WorldId]
          : progress.completedWorlds;

      const previewState: AgentProgress = {
        ...progress,
        completedWorlds: nextCompletedWorlds,
        worldScores: {
          ...progress.worldScores,
          ...(world3Finished
            ? {
                'world-3': {
                  bestCorrect: totalBestCorrect,
                  totalQuestions: totalWorld3Questions,
                  bestAccuracy: world3Accuracy,
                  attempts: (progress.worldScores['world-3']?.attempts ?? 0) + 1,
                },
              }
            : {}),
        },
        world3: {
          ...prevW3,
          unlockedChallengeNumber: Math.min(
            6,
            Math.max(prevW3.unlockedChallengeNumber, challengeNumber + 1)
          ),
          completedChallenges: nextCompletedChallenges,
          challengeResults: nextChallengeResults,
          activeChallenge: null,
        },
      };

      const allBadges = evaluateBadges(previewState);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const curW3 = prev.world3;
        const curPrevRec = curW3.challengeResults[challengeId];
        const curCompletedChallenges = curW3.completedChallenges.includes(challengeId)
          ? curW3.completedChallenges
          : [...curW3.completedChallenges, challengeId];
        const curChallengeResults = {
          ...curW3.challengeResults,
          [challengeId]: {
            completed: true,
            bestCorrect: Math.max(curPrevRec?.bestCorrect ?? 0, correctCount),
            totalQuestions,
            xpEarned: Math.max(curPrevRec?.xpEarned ?? 0, xpEarned),
          },
        };

        const curFinished =
          curCompletedChallenges.length >= WORLD3_CHALLENGES.length ||
          challengeNumber === 6;
        const curTotalCorrect = WORLD3_CHALLENGES.reduce((sum, ch) => {
          const r = curChallengeResults[ch.id];
          return sum + (r ? r.bestCorrect : 0);
        }, 0);
        const curAccuracy = Math.round(
          (curTotalCorrect / totalWorld3Questions) * 100
        );
        const curCompletedWorlds =
          curFinished && !prev.completedWorlds.includes('world-3')
            ? [...prev.completedWorlds, 'world-3' as WorldId]
            : prev.completedWorlds;

        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: curCompletedWorlds,
          worldScores: {
            ...prev.worldScores,
            ...(curFinished
              ? {
                  'world-3': {
                    bestCorrect: curTotalCorrect,
                    totalQuestions: totalWorld3Questions,
                    bestAccuracy: curAccuracy,
                    attempts: (prev.worldScores['world-3']?.attempts ?? 0) + 1,
                  },
                }
              : {}),
          },
          world3: {
            ...curW3,
            unlockedChallengeNumber: Math.min(
              6,
              Math.max(curW3.unlockedChallengeNumber, challengeNumber + 1)
            ),
            completedChallenges: curCompletedChallenges,
            challengeResults: curChallengeResults,
            activeChallenge: null,
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions,
        mission: `World 3 - Challenge ${challengeNumber}`,
      });
      if (world3Finished) {
        void saveResultToFirestore({
          firstName: progress.firstName || progress.nickname,
          studentClass: progress.studentClass,
          score: totalBestCorrect,
          totalQuestions: totalWorld3Questions,
          mission: 'World 3 - The Future Zone (Complete)',
        });
      }

      return unlockedNow;
    },
    [progress]
  );

  const handleClearWorld3Active = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      world3: {
        ...prev.world3,
        activeChallenge: null,
      },
    }));
  }, []);

  // World 4 checkpoint save (after every answered question)
  const handleSaveWorld4Checkpoint = useCallback(
    (
      challengeId: World4ChallengeId,
      questionIndex: number,
      correctCount: number,
      earnedXp: number,
      answeredQuestionIds: string[],
      resultsByQuestion: Record<string, boolean>,
      tenseId: TenseId,
      isCorrect: boolean,
      xpDelta: number
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpDelta,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          world4: {
            ...prev.world4,
            activeChallenge: {
              challengeId,
              questionIndex,
              correctCount,
              earnedXp,
              answeredQuestionIds,
              resultsByQuestion,
            },
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  // World 4 challenge completion -> unlocks next challenge and completes World 4 (unlocks Final Boss)
  const handleCompleteWorld4Challenge = useCallback(
    (
      challengeId: World4ChallengeId,
      challengeNumber: number,
      correctCount: number,
      totalQuestions: number,
      xpEarned: number
    ): BadgeId[] => {
      const prevW4 = progress.world4;
      const prevRec = prevW4.challengeResults[challengeId];
      const nextCompletedChallenges = prevW4.completedChallenges.includes(challengeId)
        ? prevW4.completedChallenges
        : [...prevW4.completedChallenges, challengeId];

      const nextChallengeResults = {
        ...prevW4.challengeResults,
        [challengeId]: {
          completed: true,
          bestCorrect: Math.max(prevRec?.bestCorrect ?? 0, correctCount),
          totalQuestions,
          xpEarned: Math.max(prevRec?.xpEarned ?? 0, xpEarned),
        },
      };

      const world4Finished =
        nextCompletedChallenges.length >= WORLD4_CHALLENGES.length ||
        challengeNumber === 6;

      const totalBestCorrect = WORLD4_CHALLENGES.reduce((sum, ch) => {
        const r = nextChallengeResults[ch.id];
        return sum + (r ? r.bestCorrect : 0);
      }, 0);
      const totalWorld4Questions = WORLD4_QUESTIONS.length;
      const world4Accuracy = Math.round(
        (totalBestCorrect / totalWorld4Questions) * 100
      );

      const nextCompletedWorlds =
        world4Finished && !progress.completedWorlds.includes('world-4')
          ? [...progress.completedWorlds, 'world-4' as WorldId]
          : progress.completedWorlds;

      const previewState: AgentProgress = {
        ...progress,
        completedWorlds: nextCompletedWorlds,
        worldScores: {
          ...progress.worldScores,
          ...(world4Finished
            ? {
                'world-4': {
                  bestCorrect: totalBestCorrect,
                  totalQuestions: totalWorld4Questions,
                  bestAccuracy: world4Accuracy,
                  attempts: (progress.worldScores['world-4']?.attempts ?? 0) + 1,
                },
              }
            : {}),
        },
        world4: {
          ...prevW4,
          unlockedChallengeNumber: Math.min(
            6,
            Math.max(prevW4.unlockedChallengeNumber, challengeNumber + 1)
          ),
          completedChallenges: nextCompletedChallenges,
          challengeResults: nextChallengeResults,
          activeChallenge: null,
        },
      };

      const allBadges = evaluateBadges(previewState);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const curW4 = prev.world4;
        const curPrevRec = curW4.challengeResults[challengeId];
        const curCompletedChallenges = curW4.completedChallenges.includes(challengeId)
          ? curW4.completedChallenges
          : [...curW4.completedChallenges, challengeId];
        const curChallengeResults = {
          ...curW4.challengeResults,
          [challengeId]: {
            completed: true,
            bestCorrect: Math.max(curPrevRec?.bestCorrect ?? 0, correctCount),
            totalQuestions,
            xpEarned: Math.max(curPrevRec?.xpEarned ?? 0, xpEarned),
          },
        };

        const curFinished =
          curCompletedChallenges.length >= WORLD4_CHALLENGES.length ||
          challengeNumber === 6;
        const curTotalCorrect = WORLD4_CHALLENGES.reduce((sum, ch) => {
          const r = curChallengeResults[ch.id];
          return sum + (r ? r.bestCorrect : 0);
        }, 0);
        const curAccuracy = Math.round(
          (curTotalCorrect / totalWorld4Questions) * 100
        );
        const curCompletedWorlds =
          curFinished && !prev.completedWorlds.includes('world-4')
            ? [...prev.completedWorlds, 'world-4' as WorldId]
            : prev.completedWorlds;

        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: curCompletedWorlds,
          worldScores: {
            ...prev.worldScores,
            ...(curFinished
              ? {
                  'world-4': {
                    bestCorrect: curTotalCorrect,
                    totalQuestions: totalWorld4Questions,
                    bestAccuracy: curAccuracy,
                    attempts: (prev.worldScores['world-4']?.attempts ?? 0) + 1,
                  },
                }
              : {}),
          },
          world4: {
            ...curW4,
            unlockedChallengeNumber: Math.min(
              6,
              Math.max(curW4.unlockedChallengeNumber, challengeNumber + 1)
            ),
            completedChallenges: curCompletedChallenges,
            challengeResults: curChallengeResults,
            activeChallenge: null,
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions,
        mission: `World 4 - Challenge ${challengeNumber}`,
      });
      if (world4Finished) {
        void saveResultToFirestore({
          firstName: progress.firstName || progress.nickname,
          studentClass: progress.studentClass,
          score: totalBestCorrect,
          totalQuestions: totalWorld4Questions,
          mission: 'World 4 - The Time Paradox (Complete)',
        });
      }

      return unlockedNow;
    },
    [progress]
  );

  const handleClearWorld4Active = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      world4: {
        ...prev.world4,
        activeChallenge: null,
      },
    }));
  }, []);

  // Final Boss checkpoint save (after every answered question)
  const handleSaveFinalBossCheckpoint = useCallback(
    (
      stageId: FinalBossStageId,
      questionIndex: number,
      correctCount: number,
      earnedXp: number,
      answeredQuestionIds: string[],
      resultsByQuestion: Record<string, boolean>,
      questionId: string,
      userAnswer: string,
      correctAnswer: string,
      tenseId: TenseId,
      isCorrect: boolean,
      isFirstTry: boolean,
      xpDelta: number
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpDelta,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          finalBoss: {
            ...prev.finalBoss,
            attemptsByQuestion: {
              ...prev.finalBoss.attemptsByQuestion,
              [questionId]: {
                questionId,
                userAnswer,
                correctAnswer,
                isCorrect,
                isFirstTry,
              },
            },
            activeStage: {
              stageId,
              questionIndex,
              correctCount,
              earnedXp,
              answeredQuestionIds,
              resultsByQuestion,
            },
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  // Final Boss stage completion -> unlocks next stage and completes Final Boss after Stage 10
  const handleCompleteFinalBossStage = useCallback(
    (
      stageId: FinalBossStageId,
      stageNumber: number,
      correctCount: number,
      totalQuestions: number,
      xpEarned: number
    ): BadgeId[] => {
      const prevFB = progress.finalBoss;
      const prevRec = prevFB.stageResults[stageId];
      const nextCompletedStages = prevFB.completedStages.includes(stageId)
        ? prevFB.completedStages
        : [...prevFB.completedStages, stageId];

      const nextStageResults = {
        ...prevFB.stageResults,
        [stageId]: {
          completed: true,
          bestCorrect: Math.max(prevRec?.bestCorrect ?? 0, correctCount),
          totalQuestions,
          xpEarned: Math.max(prevRec?.xpEarned ?? 0, xpEarned),
        },
      };

      const bossFinished =
        nextCompletedStages.length >= FINAL_BOSS_STAGES.length ||
        stageNumber === 10;

      const stageCorrectSum = FINAL_BOSS_STAGES.reduce((sum, st) => {
        const r = nextStageResults[st.id];
        return sum + (r ? r.bestCorrect : 0);
      }, 0);
      const attemptValues = Object.values(prevFB.attemptsByQuestion);
      const attemptCorrect = attemptValues.filter((a) => a.isCorrect).length;
      const totalBestCorrect =
        attemptValues.length >= FINAL_BOSS_QUESTIONS.length
          ? attemptCorrect
          : stageCorrectSum;

      const totalBossQuestions = FINAL_BOSS_QUESTIONS.length;
      const bossAccuracy = Math.round((totalBestCorrect / totalBossQuestions) * 100);
      const totalBossXp = FINAL_BOSS_STAGES.reduce((sum, st) => {
        const r = nextStageResults[st.id];
        return sum + (r ? r.xpEarned : 0);
      }, 0);

      const nextCompletedWorlds =
        bossFinished && !progress.completedWorlds.includes('final-boss')
          ? [...progress.completedWorlds, 'final-boss' as WorldId]
          : progress.completedWorlds;

      const previewState: AgentProgress = {
        ...progress,
        completedWorlds: nextCompletedWorlds,
        worldScores: {
          ...progress.worldScores,
          ...(bossFinished
            ? {
                'final-boss': {
                  bestCorrect: Math.max(
                    progress.worldScores['final-boss']?.bestCorrect ?? 0,
                    totalBestCorrect
                  ),
                  totalQuestions: totalBossQuestions,
                  bestAccuracy: Math.max(
                    progress.worldScores['final-boss']?.bestAccuracy ?? 0,
                    bossAccuracy
                  ),
                  attempts: (progress.worldScores['final-boss']?.attempts ?? 0) + 1,
                },
              }
            : {}),
        },
        finalBoss: {
          ...prevFB,
          unlockedStageNumber: Math.min(
            10,
            Math.max(prevFB.unlockedStageNumber, stageNumber + 1)
          ),
          completedStages: nextCompletedStages,
          stageResults: nextStageResults,
          activeStage: null,
          completedAt: bossFinished
            ? prevFB.completedAt ?? new Date().toISOString()
            : prevFB.completedAt,
          completionCode: bossFinished
            ? prevFB.completionCode ??
              generateCompletionCode(
                progress.nickname,
                totalBestCorrect,
                totalBossQuestions,
                progress.xp
              )
            : prevFB.completionCode,
          lastRunXp: bossFinished ? totalBossXp : prevFB.lastRunXp,
        },
      };

      const allBadges = evaluateBadges(previewState);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const curFB = prev.finalBoss;
        const curPrevRec = curFB.stageResults[stageId];
        const curCompletedStages = curFB.completedStages.includes(stageId)
          ? curFB.completedStages
          : [...curFB.completedStages, stageId];
        const curStageResults = {
          ...curFB.stageResults,
          [stageId]: {
            completed: true,
            bestCorrect: Math.max(curPrevRec?.bestCorrect ?? 0, correctCount),
            totalQuestions,
            xpEarned: Math.max(curPrevRec?.xpEarned ?? 0, xpEarned),
          },
        };

        const curFinished =
          curCompletedStages.length >= FINAL_BOSS_STAGES.length ||
          stageNumber === 10;

        const curStageCorrectSum = FINAL_BOSS_STAGES.reduce((sum, st) => {
          const r = curStageResults[st.id];
          return sum + (r ? r.bestCorrect : 0);
        }, 0);
        const curAttemptVals = Object.values(curFB.attemptsByQuestion);
        const curAttemptCorrect = curAttemptVals.filter((a) => a.isCorrect).length;
        const curTotalCorrect =
          curAttemptVals.length >= FINAL_BOSS_QUESTIONS.length
            ? curAttemptCorrect
            : curStageCorrectSum;
        const curAccuracy = Math.round((curTotalCorrect / totalBossQuestions) * 100);
        const curBossXp = FINAL_BOSS_STAGES.reduce((sum, st) => {
          const r = curStageResults[st.id];
          return sum + (r ? r.xpEarned : 0);
        }, 0);

        const curCompletedWorlds =
          curFinished && !prev.completedWorlds.includes('final-boss')
            ? [...prev.completedWorlds, 'final-boss' as WorldId]
            : prev.completedWorlds;

        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: curCompletedWorlds,
          worldScores: {
            ...prev.worldScores,
            ...(curFinished
              ? {
                  'final-boss': {
                    bestCorrect: Math.max(
                      prev.worldScores['final-boss']?.bestCorrect ?? 0,
                      curTotalCorrect
                    ),
                    totalQuestions: totalBossQuestions,
                    bestAccuracy: Math.max(
                      prev.worldScores['final-boss']?.bestAccuracy ?? 0,
                      curAccuracy
                    ),
                    attempts: (prev.worldScores['final-boss']?.attempts ?? 0) + 1,
                  },
                }
              : {}),
          },
          finalBoss: {
            ...curFB,
            unlockedStageNumber: Math.min(
              10,
              Math.max(curFB.unlockedStageNumber, stageNumber + 1)
            ),
            completedStages: curCompletedStages,
            stageResults: curStageResults,
            activeStage: null,
            completedAt: curFinished
              ? curFB.completedAt ?? new Date().toISOString()
              : curFB.completedAt,
            completionCode: curFinished
              ? curFB.completionCode ??
                generateCompletionCode(
                  prev.nickname,
                  curTotalCorrect,
                  totalBossQuestions,
                  prev.xp
                )
              : curFB.completionCode,
            lastRunXp: curFinished ? curBossXp : curFB.lastRunXp,
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions,
        mission: `Final Boss - Stage ${stageNumber}`,
      });
      if (bossFinished) {
        void saveResultToFirestore({
          firstName: progress.firstName || progress.nickname,
          studentClass: progress.studentClass,
          score: totalBestCorrect,
          totalQuestions: totalBossQuestions,
          mission: 'Final Boss - The Last Time Paradox (Complete)',
        });
      }

      return unlockedNow;
    },
    [progress]
  );

  const handleClearFinalBossActive = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      finalBoss: {
        ...prev.finalBoss,
        activeStage: null,
      },
    }));
  }, []);

  const handleResetFinalBoss = useCallback(() => {
    setProgress((prev) => {
      const { ['final-boss']: _removedBossScore, ...remainingWorldScores } =
        prev.worldScores;
      return {
        ...prev,
        xp: Math.max(0, prev.xp - (prev.finalBoss.lastRunXp || 0)),
        completedWorlds: prev.completedWorlds.filter((w) => w !== 'final-boss'),
        worldScores: remainingWorldScores,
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
      };
    });
  }, []);

  // Final Boss answer recorder
  const handleRecordAnswer = useCallback(
    (
      worldId: WorldId,
      tenseId: TenseId,
      isCorrect: boolean,
      xpAwarded: number,
      nextIndex: number,
      sessionCorrect: number,
      sessionXp: number,
      answeredIds: string[]
    ) => {
      setProgress((prev) => {
        const prevStat = prev.tenseStats[tenseId] ?? { attempts: 0, correct: 0 };
        const updated: AgentProgress = {
          ...prev,
          xp: prev.xp + xpAwarded,
          tenseStats: {
            ...prev.tenseStats,
            [tenseId]: {
              attempts: prevStat.attempts + 1,
              correct: prevStat.correct + (isCorrect ? 1 : 0),
            },
          },
          inProgressSession: {
            worldId,
            currentIndex: nextIndex,
            correctCount: sessionCorrect,
            earnedXp: sessionXp,
            answeredIds,
          },
        };
        updated.unlockedBadges = evaluateBadges(updated);
        return updated;
      });
    },
    []
  );

  const handleCompleteWorld = useCallback(
    (worldId: WorldId, correctCount: number, totalCount: number): BadgeId[] => {
      const accuracy =
        totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      const prevRecord = progress.worldScores[worldId];
      const completedWorlds = progress.completedWorlds.includes(worldId)
        ? progress.completedWorlds
        : [...progress.completedWorlds, worldId];

      const nextPreview: AgentProgress = {
        ...progress,
        completedWorlds,
        worldScores: {
          ...progress.worldScores,
          [worldId]: {
            bestCorrect: Math.max(prevRecord?.bestCorrect ?? 0, correctCount),
            totalQuestions: totalCount,
            bestAccuracy: Math.max(prevRecord?.bestAccuracy ?? 0, accuracy),
            attempts: (prevRecord?.attempts ?? 0) + 1,
          },
        },
      };

      const allBadges = evaluateBadges(nextPreview);
      const unlockedNow = allBadges.filter(
        (b) => !progress.unlockedBadges.includes(b)
      );

      setProgress((prev) => {
        const latestCompleted = prev.completedWorlds.includes(worldId)
          ? prev.completedWorlds
          : [...prev.completedWorlds, worldId];
        const latestPrevRec = prev.worldScores[worldId];
        const nextState: AgentProgress = {
          ...prev,
          completedWorlds: latestCompleted,
          worldScores: {
            ...prev.worldScores,
            [worldId]: {
              bestCorrect: Math.max(latestPrevRec?.bestCorrect ?? 0, correctCount),
              totalQuestions: totalCount,
              bestAccuracy: Math.max(latestPrevRec?.bestAccuracy ?? 0, accuracy),
              attempts: (latestPrevRec?.attempts ?? 0) + 1,
            },
          },
        };
        nextState.unlockedBadges = evaluateBadges(nextState);
        return nextState;
      });

      void saveResultToFirestore({
        firstName: progress.firstName || progress.nickname,
        studentClass: progress.studentClass,
        score: correctCount,
        totalQuestions: totalCount,
        mission: worldId,
      });

      return unlockedNow;
    },
    [progress]
  );

  const handleClearInProgress = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      inProgressSession: null,
    }));
  }, []);

  const handleStartNewGame = useCallback(() => {
    chronosVoiceEngine.stop();
    setProgress((prev) => {
      soundFX.click(prev.soundEnabled);
      return clearProgress(prev);
    });
    setActiveWorldId('world-1');
    setResumeFlag(false);
    setTrainingTenseId(undefined);
    setCurrentPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback(
    (page: PageView) => {
      soundFX.click(progress.soundEnabled);
      if (page !== 'mission') {
        chronosVoiceEngine.stop();
      }
      if (page === 'mission') {
        setActiveWorldId('final-boss');
        setResumeFlag(false);
      }
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress.soundEnabled]
  );

  const voiceSettings: ChronosVoiceSettings = {
    enabled: progress.chronosVoiceEnabled,
    rate: progress.chronosVoiceRate,
    language: progress.chronosVoiceLang,
  };

  return (
    <ChronosVoiceProvider
      settings={voiceSettings}
      onUpdateSettings={handleUpdateVoiceSettings}
    >
      {currentPage === 'home' ? (
        <HomeScreen
          progress={progress}
          onUpdateStudentIdentity={handleUpdateStudentIdentity}
          onToggleSound={handleToggleSound}
          onStartMission={() => handleNavigate('dashboard')}
          onStartNewGame={handleStartNewGame}
          onResumeInProgress={handleResumeSession}
          onOpenTraining={() => handleNavigate('training')}
        />
      ) : (
        <div className="min-h-screen bg-temporal-grid flex flex-col">
      <TopNav
        currentPage={currentPage}
        onNavigate={handleNavigate}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <main className="flex-1">
        {currentPage === 'dashboard' && (
          <MissionDashboard
            progress={progress}
            onSelectWorld={handleSelectWorld}
            onResumeSession={handleResumeSession}
            onOpenTraining={() => handleNavigate('training')}
            onOpenResults={() => handleNavigate('results')}
            onToggleSandbox={handleToggleSandbox}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'training' && (
          <TrainingCentre
            progress={progress}
            initialTenseId={trainingTenseId}
            onMarkTenseReviewed={handleMarkTenseReviewed}
            onStartWorld={handleSelectWorld}
          />
        )}

        {currentPage === 'mission' && activeWorldId === 'world-1' && (
          <World1MissionView
            progress={progress}
            resumeOnMount={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onSaveChallengeCheckpoint={handleSaveWorld1Checkpoint}
            onCompleteChallenge={handleCompleteWorld1Challenge}
            onClearActiveChallenge={handleClearWorld1Active}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onGoToWorld2={() => handleSelectWorld('world-2')}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'mission' && activeWorldId === 'world-2' && (
          <World2MissionView
            progress={progress}
            resumeOnMount={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onSaveChallengeCheckpoint={handleSaveWorld2Checkpoint}
            onCompleteChallenge={handleCompleteWorld2Challenge}
            onClearActiveChallenge={handleClearWorld2Active}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onGoToWorld3={() => handleSelectWorld('world-3')}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'mission' && activeWorldId === 'world-3' && (
          <World3MissionView
            progress={progress}
            resumeOnMount={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onSaveChallengeCheckpoint={handleSaveWorld3Checkpoint}
            onCompleteChallenge={handleCompleteWorld3Challenge}
            onClearActiveChallenge={handleClearWorld3Active}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onGoToWorld4={() => handleSelectWorld('world-4')}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'mission' && activeWorldId === 'world-4' && (
          <World4MissionView
            progress={progress}
            resumeOnMount={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onSaveChallengeCheckpoint={handleSaveWorld4Checkpoint}
            onCompleteChallenge={handleCompleteWorld4Challenge}
            onClearActiveChallenge={handleClearWorld4Active}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onGoToFinalBoss={() => handleSelectWorld('final-boss')}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'mission' && activeWorldId === 'final-boss' && (
          <FinalBossMissionView
            progress={progress}
            resumeOnMount={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onUpdateNickname={handleUpdateNickname}
            onSaveStageCheckpoint={handleSaveFinalBossCheckpoint}
            onCompleteStage={handleCompleteFinalBossStage}
            onClearActiveStage={handleClearFinalBossActive}
            onResetFinalBoss={handleResetFinalBoss}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'mission' &&
          activeWorldId !== 'world-1' &&
          activeWorldId !== 'world-2' &&
          activeWorldId !== 'world-3' &&
          activeWorldId !== 'world-4' &&
          activeWorldId !== 'final-boss' && (
          <MissionView
            worldId={activeWorldId}
            progress={progress}
            resumeFromCheckpoint={resumeFlag}
            onConsumeResumeFlag={() => setResumeFlag(false)}
            onRecordAnswer={handleRecordAnswer}
            onCompleteWorld={handleCompleteWorld}
            onClearInProgress={handleClearInProgress}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onNavigateWorld={handleSelectWorld}
            onOpenResults={() => handleNavigate('results')}
            onStartNewGame={handleStartNewGame}
          />
        )}

        {currentPage === 'results' && (
          <ResultsView
            progress={progress}
            onReviewTense={(tenseId) => {
              setTrainingTenseId(tenseId);
              handleNavigate('training');
            }}
            onUpdateNickname={handleUpdateNickname}
            onResetProgress={handleStartNewGame}
            onBackToDashboard={() => handleNavigate('dashboard')}
          />
        )}
      </main>
        </div>
      )}
    </ChronosVoiceProvider>
  );
}
