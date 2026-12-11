import { useEffect, useRef, useState } from 'react';
import { Play, BookOpen, Volume2, VolumeX, ArrowRight, RotateCcw } from 'lucide-react';
import { AgentProgress } from '../types/game';
import { ArtImage } from './ArtImage';
import { chronosVoiceEngine } from '../services/chronosVoiceEngine';

interface HomeScreenProps {
  progress: AgentProgress;
  onUpdateStudentIdentity: (firstName: string, studentClass: string) => void;
  onToggleSound: () => void;
  onStartMission: () => void;
  onStartNewGame: () => void;
  onResumeInProgress: () => void;
  onOpenTraining: () => void;
}

export function HomeScreen({
  progress,
  onUpdateStudentIdentity,
  onToggleSound,
  onStartMission,
  onStartNewGame,
  onResumeInProgress,
  onOpenTraining,
}: HomeScreenProps) {
  const [firstNameInput, setFirstNameInput] = useState(progress.firstName || '');
  const [classInput, setClassInput] = useState(progress.studentClass || '');
  const [formError, setFormError] = useState('');
  const firstNameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFirstNameInput(progress.firstName || '');
    setClassInput(progress.studentClass || '');
    if (!progress.firstName && !progress.studentClass) {
      setFormError('');
    }
  }, [progress.firstName, progress.studentClass]);

  const validateAndSync = (): boolean => {
    chronosVoiceEngine.unlockAudio();
    const cleanName = firstNameInput.trim();
    const cleanClass = classInput.trim();
    if (!cleanName || !cleanClass) {
      setFormError('Please enter both your first name and your class before starting.');
      return false;
    }
    setFormError('');
    onUpdateStudentIdentity(cleanName, cleanClass);
    return true;
  };

  const handleSaveNameAndStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAndSync()) return;
    onStartMission();
  };

  const handleStartNewGameClick = () => {
    chronosVoiceEngine.unlockAudio();
    setFirstNameInput('');
    setClassInput('');
    setFormError('');
    onStartNewGame();
    window.setTimeout(() => {
      firstNameInputRef.current?.focus();
    }, 0);
  };

  const hasActiveCheckpoint =
    Boolean(progress.world1.activeChallenge) ||
    Boolean(progress.world2.activeChallenge) ||
    Boolean(progress.world3.activeChallenge) ||
    Boolean(progress.world4.activeChallenge) ||
    Boolean(progress.finalBoss.activeStage) ||
    Boolean(progress.inProgressSession);

  const hasSavedProgress =
    progress.xp > 0 ||
    progress.completedWorlds.length > 0 ||
    progress.world1.completedChallenges.length > 0 ||
    progress.world2.completedChallenges.length > 0 ||
    progress.world3.completedChallenges.length > 0 ||
    progress.world4.completedChallenges.length > 0 ||
    progress.finalBoss.completedStages.length > 0 ||
    hasActiveCheckpoint;

  return (
    <main className="min-h-screen bg-temporal-grid flex flex-col justify-between">
      {/* Minimal Home Bar */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between">
        <div className="font-display text-lg font-bold tracking-tight text-white">
          Tense Quest
        </div>
        <button
          type="button"
          onClick={() => {
            chronosVoiceEngine.unlockAudio();
            onToggleSound();
          }}
          aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-cyan-400/25 bg-slate-900/80 text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {progress.soundEnabled ? (
            <Volume2 className="w-4 h-4 text-cyan-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
          <span>{progress.soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
        </button>
      </div>

      {/* Main Hero Split */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Story, Student First Name & Class, Primary CTA */}
        <div className="lg:col-span-6 space-y-7">
          <div className="space-y-3">
            <p className="text-sm font-medium text-cyan-300 tracking-wide">
              Year 2086 · Temporal Rescue Operation
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
              Tense Quest
            </h1>
            <p className="font-display text-xl sm:text-2xl font-semibold bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Save the Timeline
            </p>
          </div>

          <div className="holo-panel rounded-2xl p-5 sm:p-6 space-y-3">
            <p className="text-base text-slate-200 leading-relaxed">
              In 2086, an artificial intelligence called <strong className="text-cyan-300 font-semibold">CHRONOS</strong> lost control of time. The past, present, and future are collapsing into one another.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              You are now a <strong className="text-white font-semibold">Time Agent</strong>. Travel across four unstable worlds, master 10 English tenses, and repair the timeline before reality fractures forever.
            </p>
          </div>

          {/* Student First Name & Class Form */}
          <form onSubmit={handleSaveNameAndStart} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="student-first-name"
                  className="block text-sm font-medium text-slate-200"
                >
                  First Name
                </label>
                <input
                  ref={firstNameInputRef}
                  id="student-first-name"
                  type="text"
                  required
                  maxLength={32}
                  value={firstNameInput}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setFirstNameInput(nextName);
                    setFormError('');
                    onUpdateStudentIdentity(nextName, classInput);
                  }}
                  placeholder="Enter your first name..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-cyan-500/30 text-white placeholder-slate-500 text-base focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="student-class"
                  className="block text-sm font-medium text-slate-200"
                >
                  Class
                </label>
                <input
                  id="student-class"
                  type="text"
                  required
                  maxLength={20}
                  value={classInput}
                  onChange={(e) => {
                    const nextClass = e.target.value;
                    setClassInput(nextClass);
                    setFormError('');
                    onUpdateStudentIdentity(firstNameInput, nextClass);
                  }}
                  placeholder="e.g. 4A, 5B..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-cyan-500/30 text-white placeholder-slate-500 text-base focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-colors"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-amber-300">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {hasSavedProgress ? (
                <>
                  <button
                    type="button"
                    onClick={handleStartNewGameClick}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-display text-base font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 shadow-[0_0_28px_rgba(34,211,238,0.35)] transition-all cursor-pointer min-h-[48px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Start New Game</span>
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-cyan-200 border border-cyan-400/35 bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors min-h-[48px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Continue Saved Mission</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-display text-base font-bold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 shadow-[0_0_28px_rgba(34,211,238,0.35)] transition-all cursor-pointer min-h-[48px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Your Mission</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {hasActiveCheckpoint && (
                <button
                  type="button"
                  onClick={() => {
                    if (!validateAndSync()) return;
                    onResumeInProgress();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-cyan-200 border border-cyan-400/35 bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors min-h-[48px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Resume Active Sector</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!validateAndSync()) return;
                  onOpenTraining();
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-200 border border-slate-700 bg-slate-900/80 hover:border-violet-400/50 hover:text-white transition-colors min-h-[48px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <BookOpen className="w-4 h-4 text-violet-400" />
                <span>Training Centre</span>
              </button>
            </div>
          </form>

          {hasSavedProgress && (
            <p className="text-xs text-slate-400 font-mono">
              Saved progress loaded · {progress.xp} XP · {progress.completedWorlds.length} / 5 missions completed
            </p>
          )}
        </div>

        {/* Right Column: Animated Futuristic Time Portal */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden border border-cyan-400/25 bg-slate-950 shadow-[0_25px_70px_-15px_rgba(34,211,238,0.25)] aspect-[16/10] sm:aspect-[16/9]">
            <ArtImage
              src="/src/assets/images/portal_hero_1796899819360.jpg"
              alt="Futuristic glowing time portal inside the 2086 temporal observatory"
              fallbackTitle="2086 Temporal Observatory Portal"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#050814]/85 via-transparent to-[#050814]/30"
            />

            {/* Animated concentric holographic portal rings overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 240 240"
                className="w-[54%] max-w-[260px] opacity-85 animate-portal-pulse"
              >
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.85" />
                  </linearGradient>
                </defs>
                <g className="origin-center animate-orbit-cw">
                  <circle
                    cx="120"
                    cy="120"
                    r="102"
                    fill="none"
                    stroke="url(#ringGrad)"
                    strokeWidth="1.5"
                    strokeDasharray="16 10 4 10"
                  />
                  <circle cx="120" cy="18" r="3.5" fill="#22d3ee" />
                  <circle cx="222" cy="120" r="2.5" fill="#a855f7" />
                </g>
                <g className="origin-center animate-orbit-ccw">
                  <circle
                    cx="120"
                    cy="120"
                    r="82"
                    fill="none"
                    stroke="#38bdf8"
                    strokeOpacity="0.45"
                    strokeWidth="1.25"
                    strokeDasharray="24 14"
                  />
                  <circle cx="38" cy="120" r="3" fill="#60a5fa" />
                </g>
              </svg>
            </div>

            {/* Bottom caption inside portal frame */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-cyan-300">
                  4 Worlds · 10 English Tenses · Final Boss
                </p>
                <p className="text-sm sm:text-base font-medium text-white mt-0.5">
                  Progress saves automatically on this device
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4">
        <span>Tense Quest · B1 English Grammar Adventure</span>
        <span>No account required · Results saved to Mission Log</span>
      </footer>
    </main>
  );
}
