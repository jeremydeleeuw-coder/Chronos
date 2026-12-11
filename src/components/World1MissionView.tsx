import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  MessageSquare,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  WORLD1_CHALLENGES,
  WORLD1_QUESTIONS,
  getChallengeQuestions,
} from '../data/world1Questions';
import { TENSE_REFERENCES } from '../data/grammarData';
import { WORLDS, BADGES } from '../data/worldsAndExercises';
import {
  AgentProgress,
  BadgeId,
  TenseId,
  World1ChallengeId,
  World1Question,
} from '../types/game';
import { ArtImage } from './ArtImage';
import {
  ChronosAvatar,
  ChronosInlineVoiceControls,
  ChronosTransmissionPanel,
} from './ChronosGuardian';
import { useChronosVoice } from '../context/ChronosVoiceContext';
import { soundFX } from '../utils/sound';

type World1Stage =
  | 'HUB'
  | 'REVISION'
  | 'PLAYING'
  | 'CHALLENGE_SUMMARY'
  | 'WORLD_COMPLETE';

interface World1MissionViewProps {
  progress: AgentProgress;
  resumeOnMount: boolean;
  onConsumeResumeFlag: () => void;
  onSaveChallengeCheckpoint: (
    challengeId: World1ChallengeId,
    questionIndex: number,
    correctCount: number,
    earnedXp: number,
    answeredQuestionIds: string[],
    resultsByQuestion: Record<string, boolean>,
    tenseId: TenseId,
    isCorrect: boolean,
    xpDelta: number
  ) => void;
  onCompleteChallenge: (
    challengeId: World1ChallengeId,
    challengeNumber: number,
    correctCount: number,
    totalQuestions: number,
    xpEarned: number
  ) => BadgeId[];
  onClearActiveChallenge: () => void;
  onBackToDashboard: () => void;
  onGoToWorld2: () => void;
  onOpenResults: () => void;
  onStartNewGame: () => void;
}

const STATIVE_VERBS_GUIDE = [
  { group: 'Thoughts & Opinions', verbs: 'know, believe, understand, remember, forget, mean, seem' },
  { group: 'Feelings & Preferences', verbs: 'like, love, hate, prefer, want, need, wish' },
  { group: 'Possession & Senses', verbs: 'have (own), belong, own, contain, hear, smell, taste' },
];

export function World1MissionView({
  progress,
  resumeOnMount,
  onConsumeResumeFlag,
  onSaveChallengeCheckpoint,
  onCompleteChallenge,
  onClearActiveChallenge,
  onBackToDashboard,
  onGoToWorld2,
  onOpenResults,
  onStartNewGame,
}: World1MissionViewProps) {
  const world = WORLDS.find((w) => w.id === 'world-1')!;
  const world1Tenses = useMemo(
    () =>
      TENSE_REFERENCES.filter(
        (t) => t.id === 'present-simple' || t.id === 'present-continuous'
      ),
    []
  );

  const [stage, setStage] = useState<World1Stage>('HUB');
  const [activeChallengeId, setActiveChallengeId] =
    useState<World1ChallengeId>('w1-c1');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [challengeXp, setChallengeXp] = useState(0);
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

  // Countdown timer for Challenge 6
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  // Newly earned badges upon completing World 1
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeId[]>([]);

  const { speak: speakChronos, stop: stopChronos } = useChronosVoice();
  const hasSpokenWorldIntroRef = useRef(false);
  const spokenChallengeIntroRef = useRef<string | null>(null);
  const spokenWorldCompleteRef = useRef(false);

  const WORLD1_COMPLETE_SPEECH =
    'Sector 01 holds steady—at last. Do not celebrate too soon, Agent; the Lost Past will test whether your discipline endures.';

  const activeChallenge =
    WORLD1_CHALLENGES.find((c) => c.id === activeChallengeId) ??
    WORLD1_CHALLENGES[0];
  const challengeQuestions = useMemo(
    () => getChallengeQuestions(activeChallengeId),
    [activeChallengeId]
  );
  const currentQuestion: World1Question | undefined =
    challengeQuestions[questionIndex];

  useEffect(() => {
    return () => {
      stopChronos();
    };
  }, [stopChronos]);

  // Speak World 1 briefing once when entering World 1 Hub
  useEffect(() => {
    if (stage === 'HUB' && !resumeOnMount && !hasSpokenWorldIntroRef.current) {
      hasSpokenWorldIntroRef.current = true;
      speakChronos({
        text: world.chronosBriefing,
        context: 'world-intro',
        utteranceKey: 'world-1-hub',
        postMood: 'neutral',
      });
    }
  }, [stage, resumeOnMount, speakChronos, world.chronosBriefing]);

  // Speak challenge intro on Q1 of each challenge
  useEffect(() => {
    if (stage === 'PLAYING' && questionIndex === 0 && !questionFeedback) {
      const key = `${activeChallenge.id}-q1`;
      if (spokenChallengeIntroRef.current !== key) {
        spokenChallengeIntroRef.current = key;
        speakChronos({
          text: activeChallenge.chronosIntro,
          context: 'challenge-intro',
          utteranceKey: `${activeChallenge.id}-intro`,
          postMood: 'neutral',
        });
      }
    }
  }, [stage, questionIndex, questionFeedback, activeChallenge, speakChronos]);

  // Speak World 1 completion verdict
  useEffect(() => {
    if (stage === 'WORLD_COMPLETE' && !spokenWorldCompleteRef.current) {
      spokenWorldCompleteRef.current = true;
      speakChronos({
        text: WORLD1_COMPLETE_SPEECH,
        context: 'world-complete',
        utteranceKey: 'world-1-complete',
        postMood: 'victory',
      });
    } else if (stage !== 'WORLD_COMPLETE') {
      spokenWorldCompleteRef.current = false;
    }
  }, [stage, speakChronos]);

  // Overall World 1 metrics
  const completedChallengeCount = progress.world1.completedChallenges.length;
  const totalWorld1Questions = WORLD1_QUESTIONS.length; // 18
  const totalCorrectSoFar = useMemo(() => {
    return WORLD1_CHALLENGES.reduce((sum, ch) => {
      const rec = progress.world1.challengeResults[ch.id];
      return sum + (rec ? rec.bestCorrect : 0);
    }, 0);
  }, [progress.world1.challengeResults]);
  const totalWorld1Xp = useMemo(() => {
    return WORLD1_CHALLENGES.reduce((sum, ch) => {
      const rec = progress.world1.challengeResults[ch.id];
      return sum + (rec ? rec.xpEarned : 0);
    }, 0);
  }, [progress.world1.challengeResults]);

  const world1ProgressPct = Math.round(
    (completedChallengeCount / WORLD1_CHALLENGES.length) * 100
  );

  // Handle resume from Home/Dashboard checkpoint
  useEffect(() => {
    if (resumeOnMount && progress.world1.activeChallenge) {
      const saved = progress.world1.activeChallenge;
      const ch = WORLD1_CHALLENGES.find((c) => c.id === saved.challengeId);
      setActiveChallengeId(saved.challengeId);
      setQuestionIndex(Math.min(saved.questionIndex, 2));
      setCorrectCount(saved.correctCount);
      setChallengeXp(saved.earnedXp);
      setAnsweredIds(saved.answeredQuestionIds);
      setResultsByQuestion(saved.resultsByQuestion ?? {});
      resetInputs();
      setTimedOut(false);
      setSecondsLeft(ch?.timedSeconds ?? null);
      setStage('PLAYING');
      onConsumeResumeFlag();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeOnMount]);

  // Countdown timer effect for Challenge 6 (pauses once all 3 questions are answered)
  useEffect(() => {
    if (stage !== 'PLAYING' || !activeChallenge.timedSeconds) return;
    if (answeredIds.length >= challengeQuestions.length) return;
    if (secondsLeft === null || secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    stage,
    activeChallenge.timedSeconds,
    secondsLeft,
    answeredIds.length,
    challengeQuestions.length,
  ]);

  // Handle timer reaching 0
  useEffect(() => {
    if (
      stage === 'PLAYING' &&
      activeChallenge.timedSeconds &&
      secondsLeft === 0 &&
      !timedOut
    ) {
      setTimedOut(true);
      soundFX.incorrect(progress.soundEnabled);
      const earnedBadges = onCompleteChallenge(
        activeChallenge.id,
        activeChallenge.number,
        correctCount,
        challengeQuestions.length,
        challengeXp
      );
      if (earnedBadges.length > 0) {
        setNewlyUnlockedBadges(earnedBadges);
      }
      onClearActiveChallenge();
      setStage('CHALLENGE_SUMMARY');
    }
  }, [
    stage,
    secondsLeft,
    timedOut,
    activeChallenge,
    correctCount,
    challengeQuestions.length,
    challengeXp,
    progress.soundEnabled,
    onCompleteChallenge,
    onClearActiveChallenge,
  ]);

  function resetInputs() {
    setSelectedOption('');
    setTextInput('');
    setAttemptsOnCurrent(0);
    setShowHint(false);
    setQuestionFeedback(null);
  }

  function isChallengeUnlocked(challengeNumber: number): boolean {
    if (progress.sandboxUnlockAll) return true;
    return challengeNumber <= progress.world1.unlockedChallengeNumber;
  }

  function startChallenge(challengeId: World1ChallengeId) {
    const ch = WORLD1_CHALLENGES.find((c) => c.id === challengeId);
    if (!ch) return;
    soundFX.portalEnter(progress.soundEnabled);
    spokenChallengeIntroRef.current = null;
    setActiveChallengeId(challengeId);
    setQuestionIndex(0);
    setCorrectCount(0);
    setChallengeXp(0);
    setAnsweredIds([]);
    setResultsByQuestion({});
    resetInputs();
    setTimedOut(false);
    setSecondsLeft(ch.timedSeconds ?? null);
    setStage('PLAYING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resumeSavedChallenge() {
    const saved = progress.world1.activeChallenge;
    if (!saved) return;
    const ch = WORLD1_CHALLENGES.find((c) => c.id === saved.challengeId);
    soundFX.portalEnter(progress.soundEnabled);
    setActiveChallengeId(saved.challengeId);
    setQuestionIndex(Math.min(saved.questionIndex, 2));
    setCorrectCount(saved.correctCount);
    setChallengeXp(saved.earnedXp);
    setAnsweredIds(saved.answeredQuestionIds);
    setResultsByQuestion(saved.resultsByQuestion ?? {});
    resetInputs();
    setTimedOut(false);
    setSecondsLeft(ch?.timedSeconds ?? null);
    setStage('PLAYING');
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
        : textInput;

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
      const nextXp = challengeXp + earned;
      const nextAnswered = answeredIds.includes(currentQuestion.id)
        ? answeredIds
        : [...answeredIds, currentQuestion.id];
      const nextResults = {
        ...resultsByQuestion,
        [currentQuestion.id]: true,
      };

      setCorrectCount(nextCorrect);
      setChallengeXp(nextXp);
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

      onSaveChallengeCheckpoint(
        activeChallenge.id,
        questionIndex + 1 < challengeQuestions.length
          ? questionIndex + 1
          : questionIndex,
        nextCorrect,
        nextXp,
        nextAnswered,
        nextResults,
        currentQuestion.tenseId,
        attemptsOnCurrent === 0,
        earned
      );
      return;
    }

    // Incorrect answer handling: allow retry on 1st attempt!
    soundFX.incorrect(progress.soundEnabled);
    if (attemptsOnCurrent === 0) {
      const retryMsg =
        'Interesting... Look closely at whether this is a habit, a moment happening now, or a stative verb—then try again.';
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
      // 2nd wrong attempt: reveal answer & detailed explanation
      const effortXp = 5;
      const nextXp = challengeXp + effortXp;
      const nextAnswered = answeredIds.includes(currentQuestion.id)
        ? answeredIds
        : [...answeredIds, currentQuestion.id];
      const nextResults = {
        ...resultsByQuestion,
        [currentQuestion.id]: false,
      };
      const revealedMsg =
        'The timeline forgives a misstep, provided you learn from it. Study the rule above and press on.';

      setChallengeXp(nextXp);
      setAnsweredIds(nextAnswered);
      setResultsByQuestion(nextResults);

      setQuestionFeedback({
        status: 'revealed',
        headline: `Correct answer: "${currentQuestion.correctAnswer}" (+${effortXp} XP for effort)`,
        detail: currentQuestion.explanation,
        chronos: revealedMsg,
      });
      speakChronos({
        text: revealedMsg,
        context: 'incorrect',
        utteranceKey: `fb-${currentQuestion.id}`,
        postMood: 'warning',
      });

      onSaveChallengeCheckpoint(
        activeChallenge.id,
        questionIndex + 1 < challengeQuestions.length
          ? questionIndex + 1
          : questionIndex,
        correctCount,
        nextXp,
        nextAnswered,
        nextResults,
        currentQuestion.tenseId,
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
    const nextXp = challengeXp + effortXp;
    const nextAnswered = answeredIds.includes(currentQuestion.id)
      ? answeredIds
      : [...answeredIds, currentQuestion.id];
    const nextResults = {
      ...resultsByQuestion,
      [currentQuestion.id]: false,
    };
    const revealChoiceMsg =
      'Wise choice to examine the rule rather than guess blindly. Next time, command it properly.';

    setChallengeXp(nextXp);
    setAnsweredIds(nextAnswered);
    setResultsByQuestion(nextResults);

    setQuestionFeedback({
      status: 'revealed',
      headline: `Solution: "${currentQuestion.correctAnswer}" (+${effortXp} XP)`,
      detail: currentQuestion.explanation,
      chronos: revealChoiceMsg,
    });
    speakChronos({
      text: revealChoiceMsg,
      context: 'incorrect',
      utteranceKey: `fb-${currentQuestion.id}`,
      postMood: 'warning',
    });

    onSaveChallengeCheckpoint(
      activeChallenge.id,
      questionIndex + 1 < challengeQuestions.length
        ? questionIndex + 1
        : questionIndex,
      correctCount,
      nextXp,
      nextAnswered,
      nextResults,
      currentQuestion.tenseId,
      false,
      effortXp
    );
  };

  const handleNextQuestion = () => {
    soundFX.click(progress.soundEnabled);
    if (questionIndex + 1 < challengeQuestions.length) {
      setQuestionIndex((prev) => prev + 1);
      resetInputs();
    } else {
      soundFX.missionComplete(progress.soundEnabled);
      const earnedBadges = onCompleteChallenge(
        activeChallenge.id,
        activeChallenge.number,
        correctCount,
        challengeQuestions.length,
        challengeXp
      );
      if (earnedBadges.length > 0) {
        setNewlyUnlockedBadges(earnedBadges);
      }
      onClearActiveChallenge();
      setStage('CHALLENGE_SUMMARY');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const nextChallenge = WORLD1_CHALLENGES.find(
    (c) => c.number === activeChallenge.number + 1
  );

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb & World 1 Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            if (stage === 'HUB') {
              onBackToDashboard();
            } else {
              soundFX.click(progress.soundEnabled);
              setStage('HUB');
            }
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-1 py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {stage === 'HUB' ? 'Back to Mission Control' : 'Back to World 1 Challenges'}
          </span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <span>World 1 · The Present World</span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-300">
            {completedChallengeCount} / 6 Challenges Complete
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* STAGE: HUB (World 1 Intro, Progress, & 6 Challenge Cards) */}
      {/* ========================================================= */}
      {stage === 'HUB' && (
        <div className="space-y-7">
          {/* Illustrated World Header */}
          <section className="holo-panel rounded-2xl overflow-hidden">
            <div className="relative aspect-[16/9] max-h-[300px] w-full bg-slate-950">
              <ArtImage
                src={world.image}
                alt="The Present World futuristic metropolis"
                fallbackTitle={world.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080d1d] via-[#080d1d]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-cyan-300">
                    {world.eraLabel} · 6 Challenges · 18 Questions
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                    {world.title}
                  </h1>
                  <p className="text-sm sm:text-base text-cyan-200 mt-1">
                    {world.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.click(progress.soundEnabled);
                    setStage('REVISION');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-cyan-400/40 bg-slate-950/80 text-cyan-200 hover:bg-cyan-500/20 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>World 1 Grammar Guide</span>
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              {/* CHRONOS Briefing */}
              <ChronosTransmissionPanel
                avatarSize="lg"
                mood="neutral"
                label="CHRONOS · Guardian of Time"
                utteranceKey="world-1-hub"
                speechText={world.chronosBriefing}
                speechContext="world-intro"
                message={`“${world.chronosBriefing}”`}
              />

              {/* Overall World 1 Mission Progress Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300 font-medium">
                    World 1 Stabilization Progress
                  </span>
                  <span className="font-mono text-cyan-300">
                    {completedChallengeCount}/6 Challenges · Best Score: {totalCorrectSoFar}/{totalWorld1Questions} ({world1ProgressPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${world1ProgressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Resume Checkpoint Banner (if student left mid-challenge) */}
          {progress.world1.activeChallenge && (
            <section className="rounded-2xl border border-cyan-400/45 bg-cyan-950/25 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono text-cyan-300">
                  Saved Challenge Checkpoint
                </p>
                <p className="text-base font-semibold text-white">
                  {
                    WORLD1_CHALLENGES.find(
                      (c) => c.id === progress.world1.activeChallenge?.challengeId
                    )?.title
                  }{' '}
                  — Question {progress.world1.activeChallenge.questionIndex + 1} of 3
                </p>
              </div>
              <button
                type="button"
                onClick={resumeSavedChallenge}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Resume Challenge</span>
              </button>
            </section>
          )}

          {/* 6 Challenges Grid */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Mission Challenges (1–6)
                </h2>
                <p className="text-sm text-slate-400">
                  Complete each 3-question challenge to unlock the next stage of The Present World.
                </p>
              </div>

              {completedChallengeCount === 6 && (
                <button
                  type="button"
                  onClick={() => setStage('WORLD_COMPLETE')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-emerald-200 border border-emerald-400/40 bg-emerald-950/30 hover:bg-emerald-950/50 transition-colors"
                >
                  <Award className="w-4 h-4 text-emerald-300" />
                  <span>View World 1 Completion</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {WORLD1_CHALLENGES.map((ch) => {
                const unlocked = isChallengeUnlocked(ch.number);
                const result = progress.world1.challengeResults[ch.id];
                const isDone = Boolean(result?.completed);

                return (
                  <article
                    key={ch.id}
                    className={`holo-panel rounded-2xl p-5 flex flex-col justify-between gap-5 ${
                      unlocked ? 'holo-panel-hover' : 'opacity-70'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-cyan-300">
                          Challenge 0{ch.number}
                          {ch.timedSeconds ? ' · Timed 90s' : ' · 3 Questions'}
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
                          {ch.title.replace(/^Challenge \d+ · /, '')}
                        </h3>
                        <p className="text-xs font-medium text-blue-300 mt-0.5">
                          {ch.subtitle}
                        </p>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed">
                        {ch.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => startChallenge(ch.id)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer min-h-[42px] ${
                            isDone
                              ? 'border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                              : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:from-cyan-300 hover:to-blue-400'
                          }`}
                        >
                          <span>{isDone ? 'Replay Challenge' : 'Start Challenge'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 bg-slate-900/70 border border-slate-800 min-h-[42px]">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Complete Challenge {ch.number - 1} to unlock</span>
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
      {/* STAGE: REVISION (Present Simple, Continuous & Stative)     */}
      {/* ========================================================= */}
      {stage === 'REVISION' && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <p className="text-xs font-mono text-cyan-300">
                World 1 · Pre-Mission Grammar Briefing
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                Present Simple, Present Continuous & Stative Verbs
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setStage('HUB')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <span>Return to Challenges</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {world1Tenses.map((tense) => (
              <div
                key={tense.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-white">
                  {tense.name}
                </h2>
                <p className="font-mono text-xs text-cyan-300">{tense.formula}</p>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {tense.uses.map((u, idx) => (
                    <li key={idx}>• {u}</li>
                  ))}
                </ul>
                <p className="text-xs text-slate-400">
                  <strong className="text-violet-300">Signal words:</strong>{' '}
                  {tense.signalWords.join(', ')}
                </p>
                <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3 text-xs sm:text-sm text-slate-200 space-y-1">
                  <p>
                    <span className="text-emerald-300 font-mono mr-2">+</span>
                    {tense.positive}
                  </p>
                  <p>
                    <span className="text-rose-300 font-mono mr-2">−</span>
                    {tense.negative}
                  </p>
                  <p>
                    <span className="text-cyan-300 font-mono mr-2">?</span>
                    {tense.question}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Dedicated Stative Verbs Box */}
          <div className="rounded-xl border border-violet-400/30 bg-violet-950/15 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Stative Verbs (Normally Present Simple, NOT -ing)
            </h2>
            <p className="text-sm text-slate-300">
              Stative verbs describe thoughts, feelings, senses, or possession rather than physical actions. Even if something is true <em>right now</em>, use Present Simple (e.g. “I <strong>know</strong> the answer”, NOT “I am knowing”).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {STATIVE_VERBS_GUIDE.map((item) => (
                <div
                  key={item.group}
                  className="rounded-lg bg-slate-950/75 border border-slate-800 p-3.5"
                >
                  <p className="text-xs font-semibold text-violet-300">
                    {item.group}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                    {item.verbs}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* STAGE: PLAYING (Active 3-Question Challenge)               */}
      {/* ========================================================= */}
      {stage === 'PLAYING' && currentQuestion && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Challenge Top HUD + Timer */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-cyan-300">
                  {activeChallenge.title} · Question {questionIndex + 1} of{' '}
                  {challengeQuestions.length}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {currentQuestion.grammarTag}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {activeChallenge.timedSeconds && secondsLeft !== null && (
                  <div
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border font-mono text-sm font-bold ${
                      secondsLeft <= 15
                        ? 'border-rose-400/60 bg-rose-950/40 text-rose-200'
                        : secondsLeft <= 35
                        ? 'border-amber-400/50 bg-amber-950/30 text-amber-200'
                        : 'border-cyan-400/40 bg-slate-900 text-cyan-200'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>{formatTimer(secondsLeft)}</span>
                  </div>
                )}

                <span className="font-mono text-xs sm:text-sm text-slate-200">
                  Score: {correctCount}/{challengeQuestions.length} · +{challengeXp} XP
                </span>
              </div>
            </div>

            {/* Challenge Progress Bar */}
            <div className="h-2 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((questionIndex +
                      (questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed'
                        ? 1
                        : 0)) /
                      challengeQuestions.length) *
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
              mood="neutral"
              label="CHRONOS"
              utteranceKey={`${activeChallenge.id}-intro`}
              speechText={activeChallenge.chronosIntro}
              speechContext="challenge-intro"
              message={activeChallenge.chronosIntro}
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

            {/* DIALOGUE SCRIPT (Challenge 5: The Interview) */}
            {currentQuestion.type === 'dialogue-choice' &&
              currentQuestion.dialogue && (
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 pb-1 border-b border-slate-800/80">
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Live Sector 01 Interview Transcript</span>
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
                      <p
                        className={`text-xs font-mono mb-1 ${
                          turn.speaker === 'Journalist'
                            ? 'text-blue-300'
                            : 'text-violet-300'
                        }`}
                      >
                        {turn.speaker}
                      </p>
                      <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                        {turn.text}
                      </p>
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
                    } else if (questionFeedback?.status === 'retryable' && isSelected) {
                      style = 'border-amber-400 bg-amber-950/35 text-amber-100';
                    } else if (isSelected) {
                      style =
                        'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_18px_rgba(34,211,238,0.18)]';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={isLockedOut || questionFeedback?.status === 'retryable'}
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
                    className="inline-block w-48 sm:w-56 mx-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-400/50 text-cyan-200 font-medium text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
                  />{' '}
                  {currentQuestion.contextAfter}
                </p>
              </div>
            )}

            {/* GRAMMAR DETECTIVE (ERROR FIX) */}
            {currentQuestion.type === 'error-fix' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-rose-400/30 bg-rose-950/20 p-4 sm:p-5">
                  <p className="text-xs font-mono text-rose-300 mb-1.5">
                    Corrupted Transmission
                  </p>
                  <p className="text-base sm:text-lg text-white font-medium">
                    “{currentQuestion.buggySentence}”
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="w1-error-input"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Type the corrected verb phrase:
                  </label>
                  <input
                    id="w1-error-input"
                    type="text"
                    value={textInput}
                    disabled={
                      questionFeedback?.status === 'correct' ||
                      questionFeedback?.status === 'revealed' ||
                      questionFeedback?.status === 'retryable'
                    }
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type corrected verb phrase..."
                    className="w-full sm:max-w-md px-4 py-3 rounded-xl bg-slate-950 border border-cyan-400/40 text-white text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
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
                      const nextShow = !showHint;
                      if (nextShow) {
                        soundFX.hint(progress.soundEnabled);
                        speakChronos({
                          text: currentQuestion.hint,
                          context: 'hint',
                          utteranceKey: `hint-${currentQuestion.id}`,
                          postMood: 'neutral',
                        });
                      } else {
                        stopChronos();
                      }
                      setShowHint(nextShow);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400/50 hover:text-amber-200 transition-colors min-h-[42px]"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!canSubmit()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[44px]"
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
                    onClick={() => setStage('REVISION')}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Check Grammar Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 transition-all min-h-[44px]"
                  >
                    <span>
                      {questionIndex + 1 < challengeQuestions.length
                        ? 'Next Question'
                        : 'See Challenge Score'}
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
      {/* STAGE: CHALLENGE SUMMARY (Score after each challenge)      */}
      {/* ========================================================= */}
      {stage === 'CHALLENGE_SUMMARY' && (
        <section className="holo-panel rounded-2xl p-7 sm:p-10 text-center space-y-6">
          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-mono text-cyan-300">
              {timedOut
                ? 'Countdown Expired · Challenge Score Recorded'
                : `${activeChallenge.title} Complete`}
            </p>
            <h1 className="font-display text-3xl font-bold text-white">
              {correctCount === challengeQuestions.length
                ? 'Perfect Stabilization!'
                : correctCount >= 2
                ? 'Strong Effort, Agent!'
                : 'Challenge Logged'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              {nextChallenge
                ? `${nextChallenge.title} is now unlocked and ready.`
                : 'You have completed all six challenges in World 1!'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto rounded-xl border border-slate-800 bg-slate-950/75 p-5">
            <div>
              <p className="text-xs text-slate-400">Score</p>
              <p className="font-mono text-2xl font-bold text-white mt-0.5">
                {correctCount}/{challengeQuestions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="font-mono text-2xl font-bold text-cyan-300 mt-0.5">
                {Math.round((correctCount / challengeQuestions.length) * 100)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Challenge XP</p>
              <p className="font-mono text-2xl font-bold text-violet-300 mt-0.5">
                +{challengeXp}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {nextChallenge ? (
              <button
                type="button"
                onClick={() => startChallenge(nextChallenge.id)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all min-h-[46px]"
              >
                <span>Start {nextChallenge.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStage('WORLD_COMPLETE')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 transition-all min-h-[46px]"
              >
                <span>Claim World 1 Reward</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => startChallenge(activeChallenge.id)}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors min-h-[46px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Challenge</span>
            </button>

            <button
              type="button"
              onClick={() => setStage('HUB')}
              className="px-5 py-3.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              World 1 Map
            </button>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* STAGE: WORLD 1 COMPLETED SCREEN                            */}
      {/* ========================================================= */}
      {stage === 'WORLD_COMPLETE' && (
        <section className="holo-panel rounded-2xl p-7 sm:p-10 text-center space-y-7">
          <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-28 h-28 animate-orbit-cw">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.5"
                strokeDasharray="18 8"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-cyan-300 animate-portal-pulse" />
            </div>
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-mono text-emerald-300">
              WORLD 1 COMPLETED · SECTOR 01 STABILIZED
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
              The Present World Saved, {progress.nickname}!
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              You have mastered Present Simple, Present Continuous, contextual contrast, and stative verbs across all six challenges. World 2: The Lost Past is now open!
            </p>
          </div>

          <ChronosTransmissionPanel
            avatarSize="md"
            mood="victory"
            label="CHRONOS · Guardian of Time"
            utteranceKey="world-1-complete"
            speechText={WORLD1_COMPLETE_SPEECH}
            speechContext="world-complete"
            className="max-w-xl mx-auto text-left"
            message={`“${WORLD1_COMPLETE_SPEECH}”`}
          />

          {/* Total World 1 Score Summary */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto rounded-xl border border-slate-800 bg-slate-950/75 p-5">
            <div>
              <p className="text-xs text-slate-400">Total Score</p>
              <p className="font-mono text-2xl font-bold text-white mt-0.5">
                {totalCorrectSoFar}/{totalWorld1Questions}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="font-mono text-2xl font-bold text-cyan-300 mt-0.5">
                {Math.round((totalCorrectSoFar / totalWorld1Questions) * 100)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">World 1 XP</p>
              <p className="font-mono text-2xl font-bold text-violet-300 mt-0.5">
                +{totalWorld1Xp}
              </p>
            </div>
          </div>

          {/* 6-Challenge Breakdown */}
          <div className="max-w-2xl mx-auto grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
            {WORLD1_CHALLENGES.map((ch) => {
              const res = progress.world1.challengeResults[ch.id];
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
                >
                  <p className="text-xs font-mono text-cyan-300">
                    Challenge 0{ch.number}
                  </p>
                  <p className="text-xs font-semibold text-white truncate mt-0.5">
                    {ch.title.replace(/^Challenge \d+ · /, '')}
                  </p>
                  <p className="font-mono text-sm font-bold text-emerald-300 mt-1">
                    {res ? `${res.bestCorrect}/${res.totalQuestions}` : '0/3'}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Badge Showcase */}
          <div className="max-w-lg mx-auto rounded-xl border border-cyan-400/35 bg-cyan-950/20 p-5 space-y-2">
            <p className="text-xs font-mono text-cyan-300">Badge Earned</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {(newlyUnlockedBadges.length > 0
                ? newlyUnlockedBadges
                : (['present-guardian'] as BadgeId[])
              ).map((bId) => {
                const badge = BADGES.find((b) => b.id === bId);
                return badge ? (
                  <div
                    key={bId}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white"
                  >
                    <Award className="w-5 h-5 text-cyan-300" />
                    <span>{badge.title}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>

          {/* Next Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToWorld2}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all min-h-[46px]"
            >
              <span>Continue to World 2: The Lost Past</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenResults}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-violet-200 border border-violet-400/40 bg-violet-500/15 hover:bg-violet-500/25 transition-colors min-h-[46px]"
            >
              <span>View Results & Certificate</span>
            </button>

            <button
              type="button"
              onClick={() => setStage('HUB')}
              className="px-5 py-3.5 rounded-xl text-sm font-medium text-slate-300 border border-slate-700 bg-slate-900/80 hover:text-white transition-colors min-h-[46px]"
            >
              Replay Challenges
            </button>

            <button
              type="button"
              onClick={onStartNewGame}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium border border-rose-500/30 bg-rose-950/20 text-rose-200 hover:bg-rose-950/40 transition-colors min-h-[46px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Game</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
