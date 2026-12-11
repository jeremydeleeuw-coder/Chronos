import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { EXERCISES, WORLDS } from '../data/worldsAndExercises';
import { TENSE_REFERENCES } from '../data/grammarData';
import { AgentProgress, BadgeId, Exercise, TenseId, WorldId } from '../types/game';
import { ArtImage } from './ArtImage';
import {
  ChronosAvatar,
  ChronosInlineVoiceControls,
  ChronosTransmissionPanel,
} from './ChronosGuardian';
import { useChronosVoice } from '../context/ChronosVoiceContext';
import { soundFX } from '../utils/sound';
import { BADGES } from '../data/worldsAndExercises';
import { isWorldUnlocked } from '../utils/storage';

type MissionStage = 'BRIEFING' | 'REVISION' | 'CHALLENGE' | 'COMPLETE';

interface MissionViewProps {
  worldId: WorldId;
  progress: AgentProgress;
  resumeFromCheckpoint: boolean;
  onConsumeResumeFlag: () => void;
  onRecordAnswer: (
    worldId: WorldId,
    tenseId: TenseId,
    isCorrect: boolean,
    xpAwarded: number,
    nextIndex: number,
    sessionCorrect: number,
    sessionXp: number,
    answeredIds: string[]
  ) => void;
  onCompleteWorld: (
    worldId: WorldId,
    correctCount: number,
    totalCount: number
  ) => BadgeId[];
  onClearInProgress: () => void;
  onBackToDashboard: () => void;
  onNavigateWorld: (worldId: WorldId) => void;
  onOpenResults: () => void;
  onStartNewGame: () => void;
}

const ENCOURAGING_MESSAGES = [
  'Temporal lock stabilized! Sharp thinking, Agent.',
  'Great grammar precision! The timeline is healing.',
  'Spot on! CHRONOS could not confuse you there.',
  'Excellent work! Keep your streak alive.',
];

export function MissionView({
  worldId,
  progress,
  resumeFromCheckpoint,
  onConsumeResumeFlag,
  onRecordAnswer,
  onCompleteWorld,
  onClearInProgress,
  onBackToDashboard,
  onNavigateWorld,
  onOpenResults,
  onStartNewGame,
}: MissionViewProps) {
  const world = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
  const worldExercises = useMemo(
    () => EXERCISES.filter((ex) => ex.worldId === world.id),
    [world.id]
  );
  const worldTenses = useMemo(
    () => TENSE_REFERENCES.filter((t) => world.tenseIds.includes(t.id)),
    [world.tenseIds]
  );

  const [stage, setStage] = useState<MissionStage>('BRIEFING');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  // Per-question interaction state
  const [selectedOption, setSelectedOption] = useState('');
  const [textInput, setTextInput] = useState('');
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<BadgeId[]>([]);
  const { speak: speakChronos, stop: stopChronos } = useChronosVoice();
  const spokenBriefingRef = useRef<string | null>(null);

  const unlocked = isWorldUnlocked(world.id, progress);

  useEffect(() => {
    return () => {
      stopChronos();
    };
  }, [stopChronos]);

  useEffect(() => {
    if (
      stage === 'BRIEFING' &&
      unlocked &&
      !resumeFromCheckpoint &&
      spokenBriefingRef.current !== world.id
    ) {
      spokenBriefingRef.current = world.id;
      speakChronos({
        text: world.chronosBriefing,
        context: world.id === 'final-boss' ? 'final-boss' : 'world-intro',
        utteranceKey: `${world.id}-briefing`,
        postMood: 'neutral',
      });
    }
  }, [
    stage,
    unlocked,
    resumeFromCheckpoint,
    world.id,
    world.chronosBriefing,
    speakChronos,
  ]);

  // Reset or resume when worldId / resumeFromCheckpoint changes
  useEffect(() => {
    if (
      resumeFromCheckpoint &&
      progress.inProgressSession &&
      progress.inProgressSession.worldId === worldId
    ) {
      const saved = progress.inProgressSession;
      const safeIndex = Math.min(saved.currentIndex, Math.max(0, worldExercises.length - 1));
      setCurrentIndex(safeIndex);
      setSessionCorrect(saved.correctCount);
      setSessionXp(saved.earnedXp);
      setAnsweredIds(saved.answeredIds);
      setStage('CHALLENGE');
      onConsumeResumeFlag();
    } else {
      setStage('BRIEFING');
      setCurrentIndex(0);
      setSessionCorrect(0);
      setSessionXp(0);
      setAnsweredIds([]);
      setStreak(0);
      setNewlyEarnedBadges([]);
    }
    resetQuestionInputs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldId, resumeFromCheckpoint]);

  function resetQuestionInputs() {
    setSelectedOption('');
    setTextInput('');
    setOrderedIndices([]);
    setShowHint(false);
    setFeedback(null);
  }

  const currentExercise: Exercise | undefined = worldExercises[currentIndex];

  const startChallenges = () => {
    soundFX.portalEnter(progress.soundEnabled);
    setCurrentIndex(0);
    setSessionCorrect(0);
    setSessionXp(0);
    setAnsweredIds([]);
    setStreak(0);
    resetQuestionInputs();
    setStage('CHALLENGE');
  };

  const normalizeAnswer = (val: string) =>
    val
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ');

  const getUserAnswerString = (ex: Exercise): string => {
    if (ex.type === 'multiple-choice') return selectedOption;
    if (ex.type === 'fill-blank' || ex.type === 'error-fix') return textInput;
    if (ex.type === 'sentence-order' && ex.scrambledWords) {
      return orderedIndices.map((i) => ex.scrambledWords![i]).join(' ');
    }
    return '';
  };

  const canSubmit = (ex: Exercise): boolean => {
    if (ex.type === 'multiple-choice') return selectedOption.length > 0;
    if (ex.type === 'fill-blank' || ex.type === 'error-fix') {
      return textInput.trim().length > 0;
    }
    if (ex.type === 'sentence-order' && ex.scrambledWords) {
      return orderedIndices.length === ex.scrambledWords.length;
    }
    return false;
  };

  const handleCheckAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentExercise || feedback) return;
    if (!canSubmit(currentExercise)) return;

    const userRaw = getUserAnswerString(currentExercise);
    const normalizedUser = normalizeAnswer(userRaw);

    let isCorrect = false;
    if (currentExercise.acceptedAnswers && currentExercise.acceptedAnswers.length > 0) {
      isCorrect = currentExercise.acceptedAnswers.some(
        (ans) => normalizeAnswer(ans) === normalizedUser
      );
    } else {
      isCorrect = normalizedUser === normalizeAnswer(currentExercise.correctAnswer);
    }

    const earned = isCorrect ? currentExercise.xp : 5; // +5 effort XP so learners stay motivated
    const nextCorrect = isCorrect ? sessionCorrect + 1 : sessionCorrect;
    const nextXp = sessionXp + earned;
    const nextAnswered = [...answeredIds, currentExercise.id];

    if (isCorrect) {
      soundFX.correct(progress.soundEnabled);
      setStreak((s) => s + 1);
      const cheer =
        ENCOURAGING_MESSAGES[(currentIndex + streak) % ENCOURAGING_MESSAGES.length];
      setFeedback({
        isCorrect: true,
        message: `${cheer} (+${earned} XP)`,
      });
    } else {
      soundFX.incorrect(progress.soundEnabled);
      setStreak(0);
      setFeedback({
        isCorrect: false,
        message: `Not quite yet — the correct answer is "${currentExercise.correctAnswer}". (+${earned} XP for trying)`,
      });
    }

    setSessionCorrect(nextCorrect);
    setSessionXp(nextXp);
    setAnsweredIds(nextAnswered);

    if (currentExercise.chronosMessage) {
      speakChronos({
        text: currentExercise.chronosMessage,
        context: isCorrect ? 'correct' : 'incorrect',
        utteranceKey: `fb-${currentExercise.id}`,
        postMood: isCorrect ? 'approval' : 'warning',
      });
    }

    onRecordAnswer(
      world.id,
      currentExercise.tenseId,
      isCorrect,
      earned,
      currentIndex + 1,
      nextCorrect,
      nextXp,
      nextAnswered
    );
  };

  const handleNextChallenge = () => {
    soundFX.click(progress.soundEnabled);
    if (currentIndex + 1 < worldExercises.length) {
      setCurrentIndex((i) => i + 1);
      resetQuestionInputs();
    } else {
      soundFX.missionComplete(progress.soundEnabled);
      const unlockedNow = onCompleteWorld(
        world.id,
        sessionCorrect,
        worldExercises.length
      );
      setNewlyEarnedBadges(unlockedNow);
      onClearInProgress();
      setStage('COMPLETE');
    }
  };

  const handleToggleHint = () => {
    if (!showHint) {
      soundFX.hint(progress.soundEnabled);
      if (currentExercise) {
        speakChronos({
          text: currentExercise.hint,
          context: 'hint',
          utteranceKey: `hint-${currentExercise.id}`,
          postMood: 'neutral',
        });
      }
    }
    setShowHint((prev) => !prev);
  };

  const nextWorld = WORLDS.find((w) => w.order === world.order + 1);
  const nextWorldUnlocked = nextWorld
    ? isWorldUnlocked(nextWorld.id, progress)
    : false;

  const accuracyPct =
    worldExercises.length > 0
      ? Math.round((sessionCorrect / worldExercises.length) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-1 py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mission Control</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <span>{world.eraLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-300">Session XP: +{sessionXp}</span>
        </div>
      </div>

      {/* STAGE 1: BRIEFING */}
      {stage === 'BRIEFING' && (
        <section className="holo-panel rounded-2xl overflow-hidden">
          <div className="relative aspect-[16/9] max-h-[340px] w-full bg-slate-950">
            <ArtImage
              src={world.image}
              alt={`${world.title} artwork`}
              fallbackTitle={world.title}
              className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale brightness-50'}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080d1d] via-[#080d1d]/45 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="text-xs font-mono text-cyan-300">{world.eraLabel}</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                {world.title}
              </h1>
              <p className="text-sm sm:text-base text-cyan-200 mt-1">
                {world.subtitle}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-slate-200">Situation Report</h2>
              <p className="text-base text-slate-300 leading-relaxed">
                {world.introStory}
              </p>
            </div>

            {/* CHRONOS Transmission */}
            <ChronosTransmissionPanel
              avatarSize="lg"
              mood="neutral"
              label="CHRONOS · Guardian of Time"
              utteranceKey={`${world.id}-briefing`}
              speechText={world.chronosBriefing}
              speechContext={world.id === 'final-boss' ? 'final-boss' : 'world-intro'}
              message={`“${world.chronosBriefing}”`}
            />

            {!unlocked ? (
              <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-sm text-amber-100">
                  This sector is currently locked. Complete the four Temporal Worlds first, or switch on Free Exploration in Mission Control to preview it early.
                </p>
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Go to Mission Control
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
                <p className="text-xs font-mono text-slate-400">
                  {worldExercises.length} Interactive Challenges · Automatic Progress Save
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click(progress.soundEnabled);
                      setStage('REVISION');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 transition-colors min-h-[44px]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Quick Grammar Revision</span>
                  </button>
                  <button
                    type="button"
                    onClick={startChallenges}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all cursor-pointer min-h-[44px]"
                  >
                    <span>Start Challenges</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STAGE 2: IN-MISSION GRAMMAR REVISION */}
      {stage === 'REVISION' && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <p className="text-xs font-mono text-cyan-300">
                Pre-Mission Grammar Briefing
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                {world.title} · Key Rules
              </h1>
            </div>

            <button
              type="button"
              onClick={startChallenges}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all min-h-[44px] whitespace-nowrap shrink-0"
            >
              <span>Launch Challenges</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {worldTenses.map((tense) => (
              <div
                key={tense.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-white">
                    {tense.name}
                  </h2>
                  <span className="font-mono text-xs text-cyan-300">
                    {tense.formula}
                  </span>
                </div>
                <p className="text-sm text-slate-300">
                  <strong className="text-slate-100">When to use:</strong> {tense.uses[0]}
                  {tense.uses[1] ? ` · ${tense.uses[1]}` : ''}
                </p>
                <p className="text-xs text-slate-400">
                  <strong className="text-violet-300">Signal words:</strong>{' '}
                  {tense.signalWords.join(', ')}
                </p>
                <div className="rounded-lg bg-slate-900/80 border border-slate-800/80 p-3 text-xs sm:text-sm text-emerald-200">
                  Example: {tense.positive}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStage('BRIEFING')}
              className="text-sm text-slate-300 hover:text-white transition-colors"
            >
              Back to Briefing
            </button>
            <button
              type="button"
              onClick={startChallenges}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all min-h-[44px]"
            >
              <span>Begin Challenges ({worldExercises.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: INTERACTIVE CHALLENGE */}
      {stage === 'CHALLENGE' && currentExercise && (
        <section className="holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Challenge Progress Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-cyan-300">
                {world.title} · Challenge {currentIndex + 1} of {worldExercises.length}
              </span>
              <div className="flex items-center gap-4 text-slate-300">
                <span>Score: {sessionCorrect}/{answeredIds.length}</span>
                {streak >= 2 && (
                  <span className="text-amber-300">Streak: {streak}x</span>
                )}
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((currentIndex + (feedback ? 1 : 0)) / worldExercises.length) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Prompt */}
          <form onSubmit={handleCheckAnswer} className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-400">
                {currentExercise.type === 'multiple-choice' && 'Select the correct option'}
                {currentExercise.type === 'fill-blank' && 'Type the missing verb form'}
                {currentExercise.type === 'error-fix' && 'Fix the grammar glitch'}
                {currentExercise.type === 'sentence-order' && 'Assemble the sentence in order'}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                {currentExercise.prompt}
              </h2>
            </div>

            {/* TYPE 1: Multiple Choice */}
            {currentExercise.type === 'multiple-choice' && currentExercise.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentExercise.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const isRightAnswer = option === currentExercise.correctAnswer;

                  let cardStyle =
                    'border-slate-700/80 bg-slate-900/70 text-slate-100 hover:border-cyan-400/60 hover:bg-slate-900';
                  if (feedback) {
                    if (isRightAnswer) {
                      cardStyle =
                        'border-emerald-400 bg-emerald-950/40 text-emerald-100';
                    } else if (isSelected && !feedback.isCorrect) {
                      cardStyle = 'border-rose-400 bg-rose-950/40 text-rose-100';
                    } else {
                      cardStyle = 'border-slate-800 bg-slate-950/50 text-slate-500';
                    }
                  } else if (isSelected) {
                    cardStyle =
                      'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => {
                        soundFX.click(progress.soundEnabled);
                        setSelectedOption(option);
                      }}
                      className={`text-left px-4 py-3.5 rounded-xl border transition-all flex items-center gap-3 min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${cardStyle}`}
                    >
                      <span className="font-mono text-xs text-cyan-300 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="text-sm sm:text-base font-medium">{option}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TYPE 2: Fill in the Blank */}
            {currentExercise.type === 'fill-blank' && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 space-y-4">
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                  {currentExercise.contextBefore}{' '}
                  <span className="inline-block min-w-[160px] mx-1">
                    <input
                      type="text"
                      value={textInput}
                      disabled={Boolean(feedback)}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="type verb..."
                      aria-label="Missing verb form"
                      className="w-44 sm:w-52 px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-400/50 text-cyan-200 font-medium text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
                    />
                  </span>{' '}
                  {currentExercise.contextAfter}
                </p>
              </div>
            )}

            {/* TYPE 3: Error Fix */}
            {currentExercise.type === 'error-fix' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-rose-400/30 bg-rose-950/20 p-4 sm:p-5">
                  <p className="text-xs font-mono text-rose-300 mb-1.5">
                    Corrupted Timeline Sentence
                  </p>
                  <p className="text-base sm:text-lg text-white font-medium">
                    “{currentExercise.buggySentence}”
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="error-fix-input"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Enter the corrected verb or phrase:
                  </label>
                  <input
                    id="error-fix-input"
                    type="text"
                    value={textInput}
                    disabled={Boolean(feedback)}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type the corrected phrase..."
                    className="w-full sm:max-w-md px-4 py-3 rounded-xl bg-slate-950 border border-cyan-400/40 text-white text-base focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/25"
                  />
                </div>
              </div>
            )}

            {/* TYPE 4: Sentence Order */}
            {currentExercise.type === 'sentence-order' && currentExercise.scrambledWords && (
              <div className="space-y-4">
                {/* Answer Assembly Zone */}
                <div className="min-h-[68px] rounded-xl border border-cyan-500/30 bg-slate-950/85 p-4 flex flex-wrap items-center gap-2">
                  {orderedIndices.length === 0 ? (
                    <span className="text-sm text-slate-500">
                      Click the word tiles below in order to build the sentence...
                    </span>
                  ) : (
                    orderedIndices.map((wordIdx, pos) => (
                      <button
                        key={`${wordIdx}-${pos}`}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => {
                          soundFX.click(progress.soundEnabled);
                          setOrderedIndices((prev) => prev.filter((_, i) => i !== pos));
                        }}
                        className="px-3.5 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-sm font-medium hover:bg-cyan-500/30 transition-colors min-h-[40px]"
                      >
                        {currentExercise.scrambledWords![wordIdx]}
                      </button>
                    ))
                  )}
                </div>

                {/* Word Tile Bank */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {currentExercise.scrambledWords.map((word, idx) => {
                    const alreadyUsed = orderedIndices.includes(idx);
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={alreadyUsed || Boolean(feedback)}
                        onClick={() => {
                          soundFX.click(progress.soundEnabled);
                          setOrderedIndices((prev) => [...prev, idx]);
                        }}
                        className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors min-h-[40px] ${
                          alreadyUsed
                            ? 'border-slate-800 bg-slate-950/40 text-slate-600 cursor-default'
                            : 'border-slate-700 bg-slate-900 text-slate-100 hover:border-cyan-400/60 hover:text-white'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}

                  {!feedback && orderedIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setOrderedIndices([])}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Optional Hint Box */}
            {showHint && !feedback && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-4 flex items-start gap-3">
                <ChronosAvatar
                  size="sm"
                  state="thinking"
                  utteranceKey={`hint-${currentExercise.id}`}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-amber-300">
                      CHRONOS · Temporal Hint
                    </span>
                    <ChronosInlineVoiceControls
                      compact
                      speechText={currentExercise.hint}
                      speechContext="hint"
                      utteranceKey={`hint-${currentExercise.id}`}
                    />
                  </div>
                  <p className="text-sm text-amber-100 leading-relaxed">
                    {currentExercise.hint}
                  </p>
                </div>
              </div>
            )}

            {/* Immediate Feedback Panel */}
            {feedback && (
              <div
                className={`rounded-xl border p-5 space-y-2 transition-all ${
                  feedback.isCorrect
                    ? 'border-emerald-400/45 bg-emerald-950/30'
                    : 'border-rose-400/45 bg-rose-950/30'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                  <p
                    className={`font-semibold text-sm sm:text-base ${
                      feedback.isCorrect ? 'text-emerald-200' : 'text-rose-200'
                    }`}
                  >
                    {feedback.message}
                  </p>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed pl-7">
                  {currentExercise.explanation}
                </p>
                {currentExercise.chronosMessage && (
                  <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between gap-3 pl-1 sm:pl-7">
                    <div className="flex items-center gap-3 min-w-0">
                      <ChronosAvatar
                        size="sm"
                        utteranceKey={`fb-${currentExercise.id}`}
                        mood={feedback.isCorrect ? 'approval' : 'warning'}
                      />
                      <p className="text-xs sm:text-sm text-cyan-200 font-medium leading-relaxed">
                        <span className="font-mono text-violet-300 mr-1.5">
                          CHRONOS:
                        </span>
                        “{currentExercise.chronosMessage}”
                      </p>
                    </div>
                    <ChronosInlineVoiceControls
                      compact
                      speechText={currentExercise.chronosMessage}
                      speechContext={feedback.isCorrect ? 'correct' : 'incorrect'}
                      utteranceKey={`fb-${currentExercise.id}`}
                      mood={feedback.isCorrect ? 'approval' : 'warning'}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
              {!feedback ? (
                <>
                  <button
                    type="button"
                    onClick={handleToggleHint}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400/50 hover:text-amber-200 transition-colors min-h-[42px]"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!canSubmit(currentExercise)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[44px]"
                  >
                    <span>Check Answer</span>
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
                    <span>Review World Grammar</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextChallenge}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 transition-all min-h-[44px]"
                  >
                    <span>
                      {currentIndex + 1 < worldExercises.length
                        ? 'Next Challenge'
                        : 'Complete Mission'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </form>
        </section>
      )}

      {/* STAGE 4: COMPLETION ANIMATION & SUMMARY */}
      {stage === 'COMPLETE' && (
        <section className="holo-panel rounded-2xl p-7 sm:p-10 text-center space-y-7">
          {/* Animated Portal Stabilization Ring */}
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
              {world.id === 'final-boss'
                ? 'Timeline Restored · CHRONOS Neutralized'
                : 'Temporal Rift Repaired'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
              {world.id === 'final-boss'
                ? `Mission Accomplished, ${progress.nickname}!`
                : `${world.title} Stabilized!`}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {accuracyPct >= 80
                ? 'Outstanding grammar control! Your answers locked the timeline back into harmony.'
                : 'Sector stabilized! Review the Training Centre anytime or replay to boost your accuracy above 90%.'}
            </p>
          </div>

          {/* Mission Score Breakdown */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto rounded-xl border border-slate-800 bg-slate-950/70 p-5">
            <div>
              <p className="text-xs text-slate-400">Correct</p>
              <p className="font-mono text-2xl font-bold text-white mt-0.5">
                {sessionCorrect}/{worldExercises.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="font-mono text-2xl font-bold text-cyan-300 mt-0.5">
                {accuracyPct}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">XP Earned</p>
              <p className="font-mono text-2xl font-bold text-violet-300 mt-0.5">
                +{sessionXp}
              </p>
            </div>
          </div>

          {/* Newly Unlocked Badges */}
          {newlyEarnedBadges.length > 0 && (
            <div className="max-w-lg mx-auto rounded-xl border border-cyan-400/30 bg-cyan-950/20 p-4 space-y-2">
              <p className="text-xs font-mono text-cyan-300">
                New Badges Unlocked
              </p>
              <div className="flex flex-wrap justify-center gap-3 text-sm font-semibold text-white">
                {newlyEarnedBadges.map((bId) => {
                  const badge = BADGES.find((b) => b.id === bId);
                  return badge ? (
                    <span key={bId} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      {badge.title}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          )}

          {/* Next Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {nextWorld && nextWorldUnlocked && (
              <button
                type="button"
                onClick={() => onNavigateWorld(nextWorld.id)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 transition-all min-h-[46px]"
              >
                <span>Continue to {nextWorld.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenResults}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-violet-200 border border-violet-400/40 bg-violet-500/15 hover:bg-violet-500/25 transition-colors min-h-[46px]"
            >
              <span>View Results & Certificate</span>
            </button>

            <button
              type="button"
              onClick={startChallenges}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-200 border border-slate-700 bg-slate-900/80 hover:border-slate-500 hover:text-white transition-colors min-h-[46px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay Mission</span>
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
