import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  HelpCircle,
  Lock,
  MessageSquare,
  Printer,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  FINAL_BOSS_QUESTIONS,
  FINAL_BOSS_STAGES,
  getFinalBossStageQuestions,
} from '../data/finalBossQuestions';
import { TENSE_REFERENCES } from '../data/grammarData';
import { BADGES, WORLDS } from '../data/worldsAndExercises';
import { isWorldUnlocked } from '../utils/storage';
import {
  downloadCertificateFile,
  exportFinalResultsText,
  getFinalBossStats,
} from '../utils/exportResults';
import {
  AgentProgress,
  BadgeId,
  FinalBossQuestion,
  FinalBossStageId,
  TenseId,
} from '../types/game';
import { ArtImage } from './ArtImage';
import {
  ChronosAvatar,
  ChronosInlineVoiceControls,
  ChronosTransmissionPanel,
} from './ChronosGuardian';
import { useChronosVoice } from '../context/ChronosVoiceContext';
import { soundFX } from '../utils/sound';

type FinalBossViewStage =
  | 'HUB'
  | 'REVISION'
  | 'PLAYING'
  | 'STAGE_SUMMARY'
  | 'VICTORY';

interface FinalBossMissionViewProps {
  progress: AgentProgress;
  resumeOnMount: boolean;
  onConsumeResumeFlag: () => void;
  onUpdateNickname: (nickname: string) => void;
  onSaveStageCheckpoint: (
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
  ) => void;
  onCompleteStage: (
    stageId: FinalBossStageId,
    stageNumber: number,
    correctCount: number,
    totalQuestions: number,
    xpEarned: number
  ) => BadgeId[];
  onClearActiveStage: () => void;
  onResetFinalBoss: () => void;
  onBackToDashboard: () => void;
  onOpenResults: () => void;
  onStartNewGame: () => void;
}

export function FinalBossMissionView({
  progress,
  resumeOnMount,
  onConsumeResumeFlag,
  onUpdateNickname,
  onSaveStageCheckpoint,
  onCompleteStage,
  onClearActiveStage,
  onResetFinalBoss,
  onBackToDashboard,
  onOpenResults,
  onStartNewGame,
}: FinalBossMissionViewProps) {
  const bossWorld = WORLDS.find((w) => w.id === 'final-boss')!;
  const bossUnlocked = isWorldUnlocked('final-boss', progress);

  const [viewStage, setViewStage] = useState<FinalBossViewStage>('HUB');
  const [activeStageId, setActiveStageId] =
    useState<FinalBossStageId>('fb-s1');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [stageXp, setStageXp] = useState(0);
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);
  const [resultsByQuestion, setResultsByQuestion] = useState<
    Record<string, boolean>
  >({});

  // Per-question interaction & retry state
  const [selectedOption, setSelectedOption] = useState('');
  const [textInput, setTextInput] = useState('');
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [questionFeedback, setQuestionFeedback] = useState<{
    status: 'correct' | 'retryable' | 'revealed';
    headline: string;
    detail: string;
    chronos?: string;
  } | null>(null);

  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeId[]>([]);
  const [studentNameInput, setStudentNameInput] = useState(
    progress.firstName || progress.nickname
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'mistakes' | 'all'>('mistakes');

  useEffect(() => {
    setStudentNameInput(progress.firstName || progress.nickname);
  }, [progress.firstName, progress.nickname]);

  const { speak: speakChronos, stop: stopChronos } = useChronosVoice();
  const hasSpokenBossIntroRef = useRef(false);
  const spokenStageIntroRef = useRef<string | null>(null);
  const spokenVictoryRef = useRef(false);

  const FINAL_BOSS_VICTORY_SPEECH =
    'Excellent. Perhaps you are finally ready to control time. You did it! The timeline is finally restored. You have mastered all 10 English tense forms. You are officially a Master of Time!';

  const activeStage =
    FINAL_BOSS_STAGES.find((s) => s.id === activeStageId) ??
    FINAL_BOSS_STAGES[0];
  const stageQuestions = useMemo(
    () => getFinalBossStageQuestions(activeStageId),
    [activeStageId]
  );
  const currentQuestion: FinalBossQuestion | undefined =
    stageQuestions[questionIndex];

  const completedStagesCount = progress.finalBoss.completedStages.length;
  const bossStats = getFinalBossStats(progress);
  const bossProgressPct = Math.round(
    (completedStagesCount / FINAL_BOSS_STAGES.length) * 100
  );

  useEffect(() => {
    return () => {
      stopChronos();
    };
  }, [stopChronos]);

  useEffect(() => {
    if (
      viewStage === 'HUB' &&
      bossUnlocked &&
      !resumeOnMount &&
      !hasSpokenBossIntroRef.current
    ) {
      hasSpokenBossIntroRef.current = true;
      speakChronos({
        text: bossWorld.chronosBriefing,
        context: 'final-boss',
        utteranceKey: 'final-boss-hub',
        postMood: 'warning',
      });
    }
  }, [
    viewStage,
    bossUnlocked,
    resumeOnMount,
    speakChronos,
    bossWorld.chronosBriefing,
  ]);

  useEffect(() => {
    if (viewStage === 'PLAYING' && questionIndex === 0 && !questionFeedback) {
      const key = `${activeStage.id}-q1`;
      if (spokenStageIntroRef.current !== key) {
        spokenStageIntroRef.current = key;
        speakChronos({
          text: activeStage.chronosIntro,
          context: 'challenge-intro',
          utteranceKey: `${activeStage.id}-intro`,
          postMood: 'warning',
        });
      }
    }
  }, [viewStage, questionIndex, questionFeedback, activeStage, speakChronos]);

  useEffect(() => {
    if (viewStage === 'VICTORY' && !spokenVictoryRef.current) {
      spokenVictoryRef.current = true;
      speakChronos({
        text: FINAL_BOSS_VICTORY_SPEECH,
        context: 'final-boss',
        utteranceKey: 'final-boss-complete',
        postMood: 'victory',
      });
    } else if (viewStage !== 'VICTORY') {
      spokenVictoryRef.current = false;
    }
  }, [viewStage, speakChronos]);

  // Resume from Home/Dashboard checkpoint
  useEffect(() => {
    if (resumeOnMount && progress.finalBoss.activeStage) {
      const saved = progress.finalBoss.activeStage;
      setActiveStageId(saved.stageId);
      setQuestionIndex(Math.min(saved.questionIndex, 2));
      setCorrectCount(saved.correctCount);
      setStageXp(saved.earnedXp);
      setAnsweredIds(saved.answeredQuestionIds);
      setResultsByQuestion(saved.resultsByQuestion ?? {});
      resetInputs();
      setViewStage('PLAYING');
      onConsumeResumeFlag();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeOnMount]);

  function resetInputs() {
    setSelectedOption('');
    setTextInput('');
    setAttemptsOnCurrent(0);
    setShowHint(false);
    setQuestionFeedback(null);
  }

  function isStageUnlocked(stageNumber: number): boolean {
    if (!bossUnlocked) return false;
    if (progress.sandboxUnlockAll) return true;
    return stageNumber <= progress.finalBoss.unlockedStageNumber;
  }

  function startStage(stageId: FinalBossStageId) {
    const st = FINAL_BOSS_STAGES.find((s) => s.id === stageId);
    if (!st) return;
    soundFX.portalEnter(progress.soundEnabled);
    spokenStageIntroRef.current = null;
    setActiveStageId(stageId);
    setQuestionIndex(0);
    setCorrectCount(0);
    setStageXp(0);
    setAnsweredIds([]);
    setResultsByQuestion({});
    resetInputs();
    setViewStage('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resumeSavedStage() {
    const saved = progress.finalBoss.activeStage;
    if (!saved) return;
    soundFX.portalEnter(progress.soundEnabled);
    setActiveStageId(saved.stageId);
    setQuestionIndex(Math.min(saved.questionIndex, 2));
    setCorrectCount(saved.correctCount);
    setStageXp(saved.earnedXp);
    setAnsweredIds(saved.answeredQuestionIds);
    setResultsByQuestion(saved.resultsByQuestion ?? {});
    resetInputs();
    setViewStage('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const normalize = (str: string) =>
    str
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ');

  const canSubmit = (): boolean => {
    if (!currentQuestion) return false;
    if (
      questionFeedback &&
      (questionFeedback.status === 'correct' ||
        questionFeedback.status === 'revealed')
    ) {
      return false;
    }
    if (
      currentQuestion.type === 'multiple-choice' ||
      currentQuestion.type === 'dialogue-choice'
    ) {
      return selectedOption.length > 0;
    }
    return textInput.trim().length > 0;
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !canSubmit()) return;

    const userAnswer =
      currentQuestion.type === 'multiple-choice' ||
      currentQuestion.type === 'dialogue-choice'
        ? selectedOption
        : textInput.trim();

    const normUser = normalize(userAnswer);
    const isCorrect = currentQuestion.acceptedAnswers
      ? currentQuestion.acceptedAnswers.some((a) => normalize(a) === normUser)
      : normUser === normalize(currentQuestion.correctAnswer);

    if (isCorrect) {
      soundFX.correct(progress.soundEnabled);
      const earned =
        attemptsOnCurrent === 0
          ? currentQuestion.xp
          : Math.round(currentQuestion.xp * 0.7);
      const nextCorrect = correctCount + 1;
      const nextXp = stageXp + earned;
      const nextAnswered = answeredIds.includes(currentQuestion.id)
        ? answeredIds
        : [...answeredIds, currentQuestion.id];
      const nextResults = {
        ...resultsByQuestion,
        [currentQuestion.id]: true,
      };

      setCorrectCount(nextCorrect);
      setStageXp(nextXp);
      setAnsweredIds(nextAnswered);
      setResultsByQuestion(nextResults);

      setQuestionFeedback({
        status: 'correct',
        headline:
          attemptsOnCurrent === 0
            ? `Correct! (+${earned} XP)`
            : `Corrected on retry! (+${earned} XP)`,
        detail: currentQuestion.explanation,
        chronos: currentQuestion.chronosMessage,
      });

      speakChronos({
        text: currentQuestion.chronosMessage,
        context: 'correct',
        utteranceKey: `fb-${currentQuestion.id}`,
        postMood: 'approval',
      });

      onSaveStageCheckpoint(
        activeStage.id,
        questionIndex + 1 < stageQuestions.length
          ? questionIndex + 1
          : questionIndex,
        nextCorrect,
        nextXp,
        nextAnswered,
        nextResults,
        currentQuestion.id,
        userAnswer,
        currentQuestion.correctAnswer,
        currentQuestion.tenseId,
        true,
        attemptsOnCurrent === 0,
        earned
      );
      return;
    }

    // Incorrect answer: allow retry on first attempt
    soundFX.incorrect(progress.soundEnabled);
    if (attemptsOnCurrent === 0) {
      const retryMsg =
        'Careful! One wrong tense can destroy the entire timeline. Study the hint and try again.';
      setAttemptsOnCurrent(1);
      setQuestionFeedback({
        status: 'retryable',
        headline: 'Not quite. The timeline is still unstable. Try again.',
        detail: currentQuestion.hint,
        chronos: retryMsg,
      });
      speakChronos({
        text: retryMsg,
        context: 'incorrect',
        utteranceKey: `fb-${currentQuestion.id}`,
        postMood: 'warning',
      });
    } else {
      const effortXp = 5;
      const nextXp = stageXp + effortXp;
      const nextAnswered = answeredIds.includes(currentQuestion.id)
        ? answeredIds
        : [...answeredIds, currentQuestion.id];
      const nextResults = {
        ...resultsByQuestion,
        [currentQuestion.id]: false,
      };
      const revealMsg =
        'Do not let a mistake break your focus. Study the explanation above—you can review every miss once the Core Nexus is restored.';

      setStageXp(nextXp);
      setAnsweredIds(nextAnswered);
      setResultsByQuestion(nextResults);

      setQuestionFeedback({
        status: 'revealed',
        headline: `Correct answer: "${currentQuestion.correctAnswer}" (+${effortXp} XP for effort)`,
        detail: currentQuestion.explanation,
        chronos: revealMsg,
      });

      speakChronos({
        text: revealMsg,
        context: 'incorrect',
        utteranceKey: `fb-${currentQuestion.id}`,
        postMood: 'warning',
      });

      onSaveStageCheckpoint(
        activeStage.id,
        questionIndex + 1 < stageQuestions.length
          ? questionIndex + 1
          : questionIndex,
        correctCount,
        nextXp,
        nextAnswered,
        nextResults,
        currentQuestion.id,
        userAnswer,
        currentQuestion.correctAnswer,
        currentQuestion.tenseId,
        false,
        false,
        effortXp
      );
    }
  };

  const handleRetryClick = () => {
    soundFX.click(progress.soundEnabled);
    setSelectedOption('');
    setTextInput('');
    setQuestionFeedback(null);
  };

  const handleRevealSolution = () => {
    if (!currentQuestion) return;
    soundFX.hint(progress.soundEnabled);
    const effortXp = 5;
    const nextXp = stageXp + effortXp;
    const nextAnswered = answeredIds.includes(currentQuestion.id)
      ? answeredIds
      : [...answeredIds, currentQuestion.id];
    const nextResults = {
      ...resultsByQuestion,
      [currentQuestion.id]: false,
    };

    setStageXp(nextXp);
    setAnsweredIds(nextAnswered);
    setResultsByQuestion(nextResults);

    const solutionMsg =
      'Wise to verify the rule under pressure. Keep pushing toward Stage 10, Agent.';

    setQuestionFeedback({
      status: 'revealed',
      headline: `Solution: "${currentQuestion.correctAnswer}" (+${effortXp} XP)`,
      detail: currentQuestion.explanation,
      chronos: solutionMsg,
    });

    speakChronos({
      text: solutionMsg,
      context: 'incorrect',
      utteranceKey: `fb-${currentQuestion.id}`,
      postMood: 'warning',
    });

    onSaveStageCheckpoint(
      activeStage.id,
      questionIndex + 1 < stageQuestions.length
        ? questionIndex + 1
        : questionIndex,
      correctCount,
      nextXp,
      nextAnswered,
      nextResults,
      currentQuestion.id,
      '(skipped to solution)',
      currentQuestion.correctAnswer,
      currentQuestion.tenseId,
      false,
      false,
      effortXp
    );
  };

  const handleNextQuestion = () => {
    soundFX.click(progress.soundEnabled);
    if (questionIndex + 1 < stageQuestions.length) {
      setQuestionIndex((prev) => prev + 1);
      resetInputs();
    } else {
      soundFX.missionComplete(progress.soundEnabled);
      const earnedBadges = onCompleteStage(
        activeStage.id,
        activeStage.number,
        correctCount,
        stageQuestions.length,
        stageXp
      );
      if (earnedBadges.length > 0) {
        setNewlyUnlockedBadges(earnedBadges);
      }
      onClearActiveStage();
      setViewStage('STAGE_SUMMARY');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRetryFullBoss = () => {
    soundFX.portalEnter(progress.soundEnabled);
    spokenStageIntroRef.current = null;
    onResetFinalBoss();
    setActiveStageId('fb-s1');
    setQuestionIndex(0);
    setCorrectCount(0);
    setStageXp(0);
    setAnsweredIds([]);
    setResultsByQuestion({});
    resetInputs();
    setViewStage('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCode = async () => {
    const code = progress.finalBoss.completionCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted iframe; code remains visible to copy manually
    }
  };

  const nextStage = FINAL_BOSS_STAGES.find(
    (s) => s.number === activeStage.number + 1
  );

  // Mistake review list for Victory screen
  const reviewItems = useMemo(() => {
    return FINAL_BOSS_QUESTIONS.map((q) => {
      const attempt = progress.finalBoss.attemptsByQuestion[q.id];
      const stageMeta = FINAL_BOSS_STAGES.find((s) => s.id === q.stageId);
      return {
        question: q,
        stageTitle: stageMeta?.title ?? 'Stage',
        attempt,
      };
    }).filter((item) =>
      reviewFilter === 'mistakes' ? item.attempt && !item.attempt.isCorrect : true
    );
  }, [progress.finalBoss.attemptsByQuestion, reviewFilter]);

  const formattedCompletionDate = progress.finalBoss.completedAt
    ? new Date(progress.finalBoss.completedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  if (!bossUnlocked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="holo-panel rounded-2xl p-8 text-center space-y-5 border-violet-400/30">
          <Lock className="w-10 h-10 text-violet-400 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-white">
            Final Boss: The Last Time Paradox is Locked
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Complete Worlds 1–4 (or turn on Free Exploration in Mission Control) to enter CHRONOS’s Core Nexus and restore the timeline.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Mission Control</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb & Final Boss Progress Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            if (viewStage === 'HUB') {
              onBackToDashboard();
            } else {
              soundFX.click(progress.soundEnabled);
              setViewStage('HUB');
            }
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-1 py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {viewStage === 'HUB'
              ? 'Back to Mission Control'
              : 'Back to Final Boss Stages'}
          </span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <span className="text-violet-300">Final Boss · All 10 Tenses</span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-300">
            {completedStagesCount} / 10 Stages Complete
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* STAGE: HUB (Boss Intro, 10 Stages & Overall Progress)     */}
      {/* ========================================================= */}
      {viewStage === 'HUB' && (
        <div className="space-y-7">
          {/* Illustrated Boss Header */}
          <section className="holo-panel rounded-2xl overflow-hidden border-violet-400/30">
            <div className="relative aspect-[16/9] max-h-[300px] w-full bg-slate-950">
              <ArtImage
                src={bossWorld.image}
                alt="CHRONOS central AI core inside The Last Time Paradox"
                fallbackTitle={bossWorld.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080d1d] via-[#080d1d]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-violet-300">
                    {bossWorld.eraLabel} · 10 Stages · 30 Questions
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                    {bossWorld.title}
                  </h1>
                  <p className="text-sm sm:text-base text-cyan-200 mt-1">
                    {bossWorld.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click(progress.soundEnabled);
                      setViewStage('REVISION');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-cyan-400/40 bg-slate-950/80 text-cyan-200 hover:bg-cyan-500/20 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>All 10 Tenses Guide</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {bossWorld.introStory}
              </p>

              <ChronosTransmissionPanel
                avatarSize="lg"
                mood="warning"
                label="CHRONOS · Guardian of Time"
                utteranceKey="final-boss-hub"
                speechText={bossWorld.chronosBriefing}
                speechContext="final-boss"
                message={`“${bossWorld.chronosBriefing}”`}
              />

              {/* Overall Final Boss Progress Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300 font-medium">
                    Timeline Restoration Progress
                  </span>
                  <span className="font-mono text-cyan-300">
                    {completedStagesCount}/10 Stages · Score: {bossStats.correctCount}/
                    {bossStats.totalQuestions} ({bossProgressPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 transition-all duration-500"
                    style={{ width: `${bossProgressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Resume Active Stage Banner */}
          {progress.finalBoss.activeStage && (
            <section className="rounded-2xl border border-cyan-400/45 bg-cyan-950/25 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-cyan-300">
                  Saved Final Boss Checkpoint
                </p>
                <p className="text-base font-semibold text-white">
                  {
                    FINAL_BOSS_STAGES.find(
                      (s) => s.id === progress.finalBoss.activeStage?.stageId
                    )?.title
                  }{' '}
                  — Question {progress.finalBoss.activeStage.questionIndex + 1} of 3
                </p>
              </div>
              <button
                type="button"
                onClick={resumeSavedStage}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Resume Stage</span>
              </button>
            </section>
          )}

          {/* 10 Stages Header + Victory Shortcut / Retry */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Final Boss Stages (1–10)
                </h2>
                <p className="text-sm text-slate-400">
                  Complete all 10 stages (30 questions: Easy → Intermediate → Challenge) to earn Master of Time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {completedStagesCount === 10 && (
                  <button
                    type="button"
                    onClick={() => setViewStage('VICTORY')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-emerald-200 border border-emerald-400/40 bg-emerald-950/30 hover:bg-emerald-950/50 transition-colors"
                  >
                    <Award className="w-4 h-4 text-emerald-300" />
                    <span>View Final Results & Certificate</span>
                  </button>
                )}

                {completedStagesCount > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryFullBoss}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-violet-400/50 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Restart Final Boss</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FINAL_BOSS_STAGES.map((st) => {
                const unlocked = isStageUnlocked(st.number);
                const result = progress.finalBoss.stageResults[st.id];
                const isDone = Boolean(result?.completed);
                const tierLabel =
                  st.number <= 3
                    ? 'Easy'
                    : st.number <= 6
                    ? 'Intermediate'
                    : st.number === 4 || st.number === 7
                    ? 'Mixed Tier'
                    : 'Challenge';

                return (
                  <article
                    key={st.id}
                    className={`holo-panel rounded-2xl p-5 flex flex-col justify-between gap-5 ${
                      unlocked ? 'holo-panel-hover' : 'opacity-70'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-violet-300">
                          Stage {st.number < 10 ? `0${st.number}` : st.number} · {tierLabel}
                        </span>
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {result!.bestCorrect}/{result!.totalQuestions}
                            </span>
                          </span>
                        ) : !unlocked ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Locked</span>
                          </span>
                        ) : null}
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {st.title.replace(/^Stage \d+ · /, '')}
                        </h3>
                        <p className="text-xs font-medium text-cyan-300 mt-0.5">
                          {st.subtitle}
                        </p>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed">
                        {st.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => startStage(st.id)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer min-h-[42px] ${
                            isDone
                              ? 'border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                              : 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white hover:from-violet-400 hover:to-fuchsia-400'
                          }`}
                        >
                          <span>{isDone ? 'Replay Stage' : 'Enter Stage'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 bg-slate-900/70 border border-slate-800 min-h-[42px]">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Complete Stage {st.number - 1} to unlock</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ========================================================= */}
      {/* STAGE: REVISION (All 10 Tenses Reference Sheet)           */}
      {/* ========================================================= */}
      {viewStage === 'REVISION' && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <p className="text-xs font-mono text-cyan-300">
                Final Boss · Master Tense Reference
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                All 10 English Tenses Summary
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setViewStage('HUB')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <span>Return to Final Boss</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TENSE_REFERENCES.map((tense) => (
              <div
                key={tense.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-white">
                    {tense.name}
                  </h2>
                  <span className="text-[11px] font-mono text-violet-300">
                    {tense.worldLabel}
                  </span>
                </div>
                <p className="font-mono text-xs text-cyan-300">{tense.formula}</p>
                <p className="text-xs text-slate-300">{tense.uses[0]}</p>
                <p className="text-xs text-slate-200 bg-slate-900/90 rounded-lg px-3 py-2 border border-slate-800">
                  “{tense.positive}”
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* STAGE: PLAYING (Active 3-Question Stage)                  */}
      {/* ========================================================= */}
      {viewStage === 'PLAYING' && currentQuestion && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6 border-violet-400/25">
          {/* Stage Top HUD */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-violet-300">
                  {activeStage.title} · Question {questionIndex + 1} of{' '}
                  {stageQuestions.length} (Overall #{currentQuestion.globalNumber}/30)
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {currentQuestion.grammarTag}
                </p>
              </div>

              <span className="font-mono text-xs sm:text-sm text-slate-200">
                Stage Score: {correctCount}/{stageQuestions.length} · +{stageXp} XP
              </span>
            </div>

            {/* Stage Progress Bar */}
            <div className="h-2 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((questionIndex +
                      (questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed'
                        ? 1
                        : 0)) /
                      stageQuestions.length) *
                      100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* CHRONOS Briefing Callout on Q1 */}
          {questionIndex === 0 && !questionFeedback && (
            <ChronosTransmissionPanel
              avatarSize="sm"
              mood="warning"
              label="CHRONOS"
              utteranceKey={`${activeStage.id}-intro`}
              speechText={activeStage.chronosIntro}
              speechContext="challenge-intro"
              message={activeStage.chronosIntro}
            />
          )}

          {/* Question Content & Interactive Form */}
          <form onSubmit={handleSubmitAnswer} className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-cyan-300">
                {currentQuestion.instruction}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* DIALOGUE SCRIPT */}
            {currentQuestion.type === 'dialogue-choice' &&
              currentQuestion.dialogue && (
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 pb-1 border-b border-slate-800/80">
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Core Nexus Dialogue</span>
                  </div>
                  {currentQuestion.dialogue.map((turn, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl p-3.5 sm:p-4 border ${
                        turn.isTarget
                          ? 'border-cyan-400/45 bg-cyan-950/20'
                          : 'border-slate-800/80 bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {turn.speaker === 'CHRONOS' && (
                          <ChronosAvatar
                            size="sm"
                            mood="neutral"
                            utteranceKey={`dlg-${currentQuestion.id}-${idx}`}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <p
                              className={`text-xs font-mono ${
                                turn.speaker === 'CHRONOS'
                                  ? 'text-violet-300'
                                  : 'text-cyan-300'
                              }`}
                            >
                              {turn.speaker === 'Time Agent'
                                ? `${progress.nickname || 'Time Agent'} (Time Agent)`
                                : turn.speaker}
                            </p>
                            {turn.speaker === 'CHRONOS' && !turn.isTarget && (
                              <ChronosInlineVoiceControls
                                compact
                                speechText={turn.text}
                                speechContext="final-boss"
                                utteranceKey={`dlg-${currentQuestion.id}-${idx}`}
                              />
                            )}
                          </div>
                          <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                            {turn.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            {/* MULTIPLE CHOICE & DIALOGUE OPTIONS */}
            {(currentQuestion.type === 'multiple-choice' ||
              currentQuestion.type === 'dialogue-choice') &&
              currentQuestion.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isRight = option === currentQuestion.correctAnswer;
                    const isLockedOut =
                      questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed';

                    let style =
                      'border-slate-700/80 bg-slate-900/70 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-900';
                    if (isLockedOut) {
                      if (isRight) {
                        style =
                          'border-emerald-400 bg-emerald-950/40 text-emerald-100';
                      } else if (isSelected && !isRight) {
                        style = 'border-rose-400 bg-rose-950/40 text-rose-100';
                      } else {
                        style =
                          'border-slate-800 bg-slate-950/50 text-slate-500';
                      }
                    } else if (
                      questionFeedback?.status === 'retryable' &&
                      isSelected
                    ) {
                      style = 'border-amber-400 bg-amber-950/35 text-amber-100';
                    } else if (isSelected) {
                      style =
                        'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_18px_rgba(34,211,238,0.18)]';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={
                          isLockedOut || questionFeedback?.status === 'retryable'
                        }
                        onClick={() => {
                          soundFX.click(progress.soundEnabled);
                          setSelectedOption(option);
                        }}
                        className={`text-left px-4 py-3.5 rounded-xl border transition-all flex items-center gap-3 min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${style}`}
                      >
                        <span className="font-mono text-xs text-cyan-300 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="text-sm sm:text-base font-medium">
                          {option}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* FILL IN THE BLANK */}
            {currentQuestion.type === 'fill-blank' && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5">
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                  {currentQuestion.contextBefore}{' '}
                  <input
                    type="text"
                    value={textInput}
                    disabled={
                      questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed' ||
                      questionFeedback?.status === 'retryable'
                    }
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="type verb form..."
                    aria-label="Fill in the blank verb form"
                    className="inline-block w-52 sm:w-60 mx-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-400/50 text-cyan-200 font-medium text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
                  />{' '}
                  {currentQuestion.contextAfter}
                </p>
              </div>
            )}

            {/* ERROR FIX */}
            {currentQuestion.type === 'error-fix' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-rose-400/30 bg-rose-950/20 p-4 sm:p-5">
                  <p className="text-xs font-mono text-rose-300 mb-1.5">
                    Corrupted Timeline Segment
                  </p>
                  <p className="text-base sm:text-lg text-white font-medium">
                    “{currentQuestion.buggySentence}”
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="fb-error-input"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Type the corrected phrase or full sentence:
                  </label>
                  <input
                    id="fb-error-input"
                    type="text"
                    value={textInput}
                    disabled={
                      questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed' ||
                      questionFeedback?.status === 'retryable'
                    }
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type corrected phrase..."
                    className="w-full sm:max-w-lg px-4 py-3 rounded-xl bg-slate-950 border border-cyan-400/40 text-white text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>
              </div>
            )}

            {/* Optional Hint Box */}
            {showHint && !questionFeedback && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-4 flex items-start gap-3">
                <ChronosAvatar
                  size="sm"
                  state="thinking"
                  utteranceKey={`hint-${currentQuestion.id}`}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-amber-300">
                      CHRONOS · Temporal Hint
                    </span>
                    <ChronosInlineVoiceControls
                      compact
                      speechText={currentQuestion.hint}
                      speechContext="hint"
                      utteranceKey={`hint-${currentQuestion.id}`}
                    />
                  </div>
                  <p className="text-sm text-amber-100 leading-relaxed">
                    {currentQuestion.hint}
                  </p>
                </div>
              </div>
            )}

            {/* Immediate Feedback Panel */}
            {questionFeedback && (
              <div
                className={`rounded-xl border p-5 space-y-2.5 ${
                  questionFeedback.status === 'correct'
                    ? 'border-emerald-400/45 bg-emerald-950/30'
                    : questionFeedback.status === 'retryable'
                    ? 'border-amber-400/45 bg-amber-950/25'
                    : 'border-rose-400/45 bg-rose-950/30'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {questionFeedback.status === 'correct' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : questionFeedback.status === 'retryable' ? (
                    <HelpCircle className="w-5 h-5 text-amber-300 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                  <p
                    className={`font-semibold text-sm sm:text-base ${
                      questionFeedback.status === 'correct'
                        ? 'text-emerald-200'
                        : questionFeedback.status === 'retryable'
                        ? 'text-amber-200'
                        : 'text-rose-200'
                    }`}
                  >
                    {questionFeedback.headline}
                  </p>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed pl-7">
                  {questionFeedback.detail}
                </p>

                {questionFeedback.chronos && (
                  <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between gap-3 pl-1 sm:pl-7">
                    <div className="flex items-center gap-3 min-w-0">
                      <ChronosAvatar
                        size="sm"
                        utteranceKey={`fb-${currentQuestion.id}`}
                        mood={
                          questionFeedback.status === 'correct'
                            ? 'approval'
                            : 'warning'
                        }
                      />
                      <p className="text-xs sm:text-sm text-cyan-200 font-medium leading-relaxed">
                        <span className="font-mono text-violet-300 mr-1.5">
                          CHRONOS:
                        </span>
                        “{questionFeedback.chronos}”
                      </p>
                    </div>
                    <ChronosInlineVoiceControls
                      compact
                      speechText={questionFeedback.chronos}
                      speechContext={
                        questionFeedback.status === 'correct'
                          ? 'correct'
                          : 'incorrect'
                      }
                      utteranceKey={`fb-${currentQuestion.id}`}
                      mood={
                        questionFeedback.status === 'correct'
                          ? 'approval'
                          : 'warning'
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
              {!questionFeedback ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (!showHint) {
                        soundFX.hint(progress.soundEnabled);
                        speakChronos({
                          text: currentQuestion.hint,
                          context: 'hint',
                          utteranceKey: `hint-${currentQuestion.id}`,
                          postMood: 'neutral',
                        });
                      }
                      setShowHint((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400/50 hover:text-amber-200 transition-colors min-h-[42px]"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!canSubmit()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[44px]"
                  >
                    <span>Check Answer</span>
                  </button>
                </>
              ) : questionFeedback.status === 'retryable' ? (
                <>
                  <button
                    type="button"
                    onClick={handleRevealSolution}
                    className="text-xs sm:text-sm text-slate-300 hover:text-white transition-colors px-2 py-2"
                  >
                    Show Answer & Continue
                  </button>

                  <button
                    type="button"
                    onClick={handleRetryClick}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-amber-300 hover:bg-amber-200 transition-colors min-h-[44px]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Try Again</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setViewStage('REVISION')}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Check 10-Tense Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 transition-all min-h-[44px]"
                  >
                    <span>
                      {questionIndex + 1 < stageQuestions.length
                        ? 'Next Question'
                        : activeStage.number < 10
                        ? 'Complete Stage'
                        : 'Restore the Timeline!'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </form>
        </section>
      )}

      {/* ========================================================= */}
      {/* STAGE: STAGE SUMMARY (Smooth transition between stages)   */}
      {/* ========================================================= */}
      {viewStage === 'STAGE_SUMMARY' && (
        <section className="holo-panel rounded-2xl p-7 sm:p-10 text-center space-y-6 border-violet-400/30">
          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-mono text-violet-300">
              {activeStage.title} Cleared
            </p>
            <h1 className="font-display text-3xl font-bold text-white">
              {correctCount === stageQuestions.length
                ? 'Core Gate Locked Perfectly!'
                : correctCount >= 2
                ? 'Gate Stabilized, Agent!'
                : 'Stage Complete'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              {nextStage
                ? `${nextStage.title} (${nextStage.subtitle}) is now unlocked.`
                : 'All 10 stages are complete! Step forward to claim Master of Time!'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto rounded-xl border border-slate-800 bg-slate-950/75 p-5">
            <div>
              <p className="text-xs text-slate-400">Stage Score</p>
              <p className="font-mono text-2xl font-bold text-white mt-0.5">
                {correctCount}/{stageQuestions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="font-mono text-2xl font-bold text-cyan-300 mt-0.5">
                {Math.round((correctCount / stageQuestions.length) * 100)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Stage XP</p>
              <p className="font-mono text-2xl font-bold text-violet-300 mt-0.5">
                +{stageXp}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {nextStage ? (
              <button
                type="button"
                onClick={() => startStage(nextStage.id)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 transition-all min-h-[46px]"
              >
                <span>Continue to {nextStage.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setViewStage('VICTORY')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 via-emerald-300 to-violet-400 hover:opacity-95 transition-all min-h-[46px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>View Victory & Certificate</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => startStage(activeStage.id)}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors min-h-[46px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Stage</span>
            </button>

            <button
              type="button"
              onClick={() => setViewStage('HUB')}
              className="px-5 py-3.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              All 10 Stages
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* STAGE: VICTORY (Animation, Master of Time, Results & Cert) */}
      {/* ========================================================= */}
      {viewStage === 'VICTORY' && (
        <div className="space-y-7">
          {/* Victory Animation & Celebration Header */}
          <section className="no-print holo-panel rounded-2xl p-7 sm:p-10 text-center space-y-7 border-cyan-400/35 relative overflow-hidden">
            {/* Multi-Ring Timeline Restoration Victory Animation */}
            <div className="relative mx-auto w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="w-44 h-44 animate-orbit-cw">
                <defs>
                  <linearGradient id="bossWinRing" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke="url(#bossWinRing)"
                  strokeWidth="3"
                  strokeDasharray="20 8 6 8"
                />
                <circle cx="80" cy="8" r="4" fill="#22d3ee" />
                <circle cx="152" cy="80" r="4" fill="#34d399" />
              </svg>
              <svg
                viewBox="0 0 160 160"
                className="absolute inset-0 w-44 h-44 animate-orbit-ccw"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="58"
                  fill="none"
                  stroke="#c084fc"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                  strokeDasharray="14 10"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <ChronosAvatar
                  size="lg"
                  mood="victory"
                  utteranceKey="final-boss-complete"
                />
              </div>
            </div>

            <div className="space-y-4 max-w-2xl mx-auto">
              <p className="text-xs font-mono text-emerald-300 tracking-wider">
                TIMELINE RESTORED · YEAR 2086 SECURED
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white text-balance">
                Congratulations, {studentNameInput.trim() || 'Time Agent'}!
              </h1>
              <ChronosTransmissionPanel
                avatarSize="lg"
                mood="victory"
                label="CHRONOS · Guardian of Time"
                utteranceKey="final-boss-complete"
                speechText={FINAL_BOSS_VICTORY_SPEECH}
                speechContext="final-boss"
                className="text-left"
                message={
                  <>
                    “Excellent. Perhaps you are finally ready to control time. You did it! The timeline is finally restored. You have mastered all 10 English tense forms. You are officially a{' '}
                    <strong className="text-cyan-300">MASTER OF TIME</strong>!”
                  </>
                }
              />
            </div>

            {/* Final Boss Metrics (Score /30, %, Correct, Incorrect, XP) */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-3xl mx-auto rounded-xl border border-slate-800 bg-slate-950/80 p-5">
              <div>
                <p className="text-xs text-slate-400">Final Score</p>
                <p className="font-mono text-2xl font-bold text-white mt-0.5">
                  {bossStats.correctCount}/{bossStats.totalQuestions}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Percentage</p>
                <p className="font-mono text-2xl font-bold text-cyan-300 mt-0.5">
                  {bossStats.percentage}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Correct</p>
                <p className="font-mono text-2xl font-bold text-emerald-300 mt-0.5">
                  {bossStats.correctCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Incorrect</p>
                <p className="font-mono text-2xl font-bold text-rose-300 mt-0.5">
                  {bossStats.incorrectCount}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-400">XP Earned</p>
                <p className="font-mono text-2xl font-bold text-violet-300 mt-0.5">
                  +{bossStats.bossXp}
                </p>
              </div>
            </div>

            {/* All Badges Earned Showcase */}
            <div className="max-w-2xl mx-auto rounded-xl border border-cyan-400/35 bg-cyan-950/20 p-5 space-y-3">
              <p className="text-xs font-mono text-cyan-300">
                Badges Earned ({progress.unlockedBadges.length}/{BADGES.length})
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {(progress.unlockedBadges.length > 0
                  ? progress.unlockedBadges
                  : newlyUnlockedBadges.length > 0
                  ? newlyUnlockedBadges
                  : (['chronos-master'] as BadgeId[])
                ).map((bId) => {
                  const badge = BADGES.find((b) => b.id === bId);
                  return badge ? (
                    <div
                      key={bId}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-semibold ${
                        bId === 'chronos-master'
                          ? 'border-fuchsia-400/50 bg-fuchsia-500/15 text-white'
                          : 'border-cyan-400/30 bg-slate-950/70 text-slate-100'
                      }`}
                    >
                      <Award className="w-4 h-4 text-cyan-300" />
                      <span>{badge.title}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {/* Teacher Completion Code */}
            {progress.finalBoss.completionCode && (
              <div className="max-w-xl mx-auto rounded-xl border border-slate-700 bg-slate-950/85 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-left">
                  <p className="text-xs font-mono text-slate-400">
                    Unique Completion Code (for your teacher)
                  </p>
                  <p className="font-mono text-sm sm:text-base font-bold text-cyan-300 mt-0.5">
                    {progress.finalBoss.completionCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Victory Action Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRetryFullBoss}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-violet-400/40 bg-violet-500/15 text-violet-100 hover:bg-violet-500/25 transition-colors min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Final Boss</span>
              </button>

              <button
                type="button"
                onClick={onOpenResults}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 transition-colors min-h-[44px]"
              >
                <span>Open Full Agent Dossier</span>
              </button>

              <button
                type="button"
                onClick={onBackToDashboard}
                className="px-5 py-3 rounded-xl text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-200 hover:text-white transition-colors min-h-[44px]"
              >
                Mission Control
              </button>

              <button
                type="button"
                onClick={onStartNewGame}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium border border-rose-500/30 bg-rose-950/20 text-rose-200 hover:bg-rose-950/40 transition-colors min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Game</span>
              </button>
            </div>
          </section>

          {/* Personalised Printable / Downloadable Certificate */}
          <section className="print-certificate holo-panel rounded-2xl p-7 sm:p-10 border-cyan-400/35 space-y-6">
            <div className="no-print flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div className="space-y-1.5 flex-1 max-w-md">
                <label
                  htmlFor="boss-cert-name"
                  className="block text-xs font-mono text-cyan-300"
                >
                  Student Name on Certificate (Optional)
                </label>
                <input
                  id="boss-cert-name"
                  type="text"
                  maxLength={32}
                  value={studentNameInput}
                  onChange={(e) => {
                    setStudentNameInput(e.target.value);
                    onUpdateNickname(e.target.value);
                  }}
                  placeholder="Enter your name (optional)..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-cyan-400/35 text-white text-sm focus:outline-none focus:border-cyan-300"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors min-h-[42px]"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Certificate</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadCertificateFile(progress, studentNameInput)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-cyan-400/40 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/25 transition-colors min-h-[42px]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Certificate</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportFinalResultsText(progress, studentNameInput)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-violet-400/40 bg-violet-500/15 text-violet-100 hover:bg-violet-500/25 transition-colors min-h-[42px]"
                >
                  <FileText className="w-4 h-4" />
                  <span>Export Results</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-6 sm:p-9 space-y-5 text-center">
              <p className="text-xs font-mono text-cyan-300 tracking-widest uppercase">
                TENSE QUEST – MASTER OF TIME
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Successfully completed the ultimate English Grammar Challenge.
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Awarded to Time Agent
              </p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-cyan-300">
                {studentNameInput.trim() || 'Time Agent'}
              </p>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
                For restoring the timeline across all 10 stages of The Last Time Paradox and demonstrating B1 mastery of all 10 English tenses.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto pt-4 border-t border-slate-800 text-xs sm:text-sm">
                <div>
                  <p className="text-slate-400">Final Score</p>
                  <p className="font-mono font-bold text-white mt-0.5">
                    {bossStats.correctCount} / {bossStats.totalQuestions}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Percentage</p>
                  <p className="font-mono font-bold text-cyan-300 mt-0.5">
                    {bossStats.percentage}%
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Total XP</p>
                  <p className="font-mono font-bold text-violet-300 mt-0.5">
                    {progress.xp} XP
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Completion Date</p>
                  <p className="font-mono font-bold text-white mt-0.5">
                    {formattedCompletionDate}
                  </p>
                </div>
              </div>

              {progress.finalBoss.completionCode && (
                <p className="text-xs font-mono text-emerald-300 pt-1">
                  Verification Code: {progress.finalBoss.completionCode}
                </p>
              )}
            </div>
          </section>

          {/* Review Mistakes & Answers Section */}
          <section className="no-print holo-panel rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Review Your Answers & Mistakes
                </h2>
                <p className="text-sm text-slate-400">
                  Check any mistakes from your Final Boss run along with their grammar explanations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewFilter('mistakes')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    reviewFilter === 'mistakes'
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  Mistakes Only ({bossStats.incorrectCount})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    reviewFilter === 'all'
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  All 30 Questions
                </button>
              </div>
            </div>

            {reviewItems.length === 0 ? (
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/20 p-5 text-center text-sm text-emerald-200">
                Zero mistakes recorded on this run — a flawless 30/30 Master of Time performance!
              </div>
            ) : (
              <div className="space-y-3">
                {reviewItems.map(({ question, stageTitle, attempt }) => (
                  <div
                    key={question.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      attempt?.isCorrect
                        ? 'border-emerald-400/30 bg-emerald-950/15'
                        : 'border-rose-400/35 bg-rose-950/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-cyan-300">
                        {stageTitle} · #{question.globalNumber} · {question.difficulty}
                      </span>
                      <span
                        className={
                          attempt?.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                        }
                      >
                        {attempt?.isCorrect
                          ? attempt.isFirstTry
                            ? 'Correct (1st Try)'
                            : 'Corrected on Retry'
                          : 'Needs Review'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {question.buggySentence || question.prompt}
                    </p>
                    {attempt && (
                      <div className="text-xs sm:text-sm space-y-1">
                        {!attempt.isCorrect && (
                          <p className="text-rose-200">
                            Your answer: <span className="font-mono">{attempt.userAnswer}</span>
                          </p>
                        )}
                        <p className="text-emerald-200">
                          Correct answer: <span className="font-mono">{question.correctAnswer}</span>
                        </p>
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {question.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
