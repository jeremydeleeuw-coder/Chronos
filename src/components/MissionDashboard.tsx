import { Lock, CheckCircle2, ArrowRight, RotateCcw, ShieldAlert, Unlock, BookOpen } from 'lucide-react';
import { AgentProgress, WorldId } from '../types/game';
import { WORLDS, EXERCISES } from '../data/worldsAndExercises';
import { computeOverallAccuracy, getAgentRank, isWorldUnlocked } from '../utils/storage';
import { ArtImage } from './ArtImage';

interface MissionDashboardProps {
  progress: AgentProgress;
  onSelectWorld: (worldId: WorldId) => void;
  onResumeSession: () => void;
  onOpenTraining: () => void;
  onOpenResults: () => void;
  onToggleSandbox: () => void;
  onStartNewGame: () => void;
}

export function MissionDashboard({
  progress,
  onSelectWorld,
  onResumeSession,
  onOpenTraining,
  onOpenResults,
  onToggleSandbox,
  onStartNewGame,
}: MissionDashboardProps) {
  const fourWorlds = WORLDS.filter((w) => w.id !== 'final-boss');
  const bossWorld = WORLDS.find((w) => w.id === 'final-boss')!;
  const bossUnlocked = isWorldUnlocked('final-boss', progress);
  const completedCount = progress.completedWorlds.length;
  const timelinePercent = Math.round((completedCount / WORLDS.length) * 100);
  const accuracy = computeOverallAccuracy(progress);
  const rank = getAgentRank(progress);

  const inProgressWorld = progress.inProgressSession
    ? WORLDS.find((w) => w.id === progress.inProgressSession?.worldId)
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Top Agent Command Bar */}
      <section className="holo-panel rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-cyan-300">
              Mission Control · {rank}
              {progress.studentClass ? ` · Class ${progress.studentClass}` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance">
              Welcome back, {progress.firstName || progress.nickname}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Select a temporal sector below to revise the target grammar and repair the timeline. Need a quick grammar check first? Visit the Training Centre anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenTraining}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors min-h-[42px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Training Centre</span>
            </button>
            <button
              type="button"
              onClick={onOpenResults}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-violet-400/35 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20 transition-colors min-h-[42px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <span>View Agent Report</span>
            </button>
            <button
              type="button"
              onClick={onStartNewGame}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-rose-500/30 bg-rose-950/20 text-rose-200 hover:bg-rose-950/40 transition-colors min-h-[42px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Game</span>
            </button>
          </div>
        </div>

        {/* 4-metric KPI strip + Timeline Repair Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80">
          <div>
            <p className="text-xs text-slate-400">Total XP</p>
            <p className="font-mono text-xl font-bold text-cyan-300 mt-0.5">
              {progress.xp} XP
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Missions Repaired</p>
            <p className="font-mono text-xl font-bold text-white mt-0.5">
              {completedCount} / {WORLDS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Overall Accuracy</p>
            <p className="font-mono text-xl font-bold text-blue-300 mt-0.5">
              {accuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Badges Earned</p>
            <p className="font-mono text-xl font-bold text-violet-300 mt-0.5">
              {progress.unlockedBadges.length} / 8
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Global Timeline Stability</span>
            <span className="font-mono text-cyan-300">{timelinePercent}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-500"
              style={{ width: `${timelinePercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Resume Where You Stopped Banner */}
      {(progress.world1.activeChallenge ||
        progress.world2.activeChallenge ||
        progress.world3.activeChallenge ||
        progress.world4.activeChallenge ||
        progress.finalBoss.activeStage ||
        (progress.inProgressSession && inProgressWorld)) && (
        <section className="rounded-2xl border border-cyan-400/40 bg-cyan-950/25 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-cyan-300">Saved Mission Checkpoint</p>
            <p className="text-base font-semibold text-white">
              {progress.world1.activeChallenge
                ? `The Present World — Question ${
                    progress.world1.activeChallenge.questionIndex + 1
                  } ready to resume`
                : progress.world2.activeChallenge
                ? `The Lost Past — Question ${
                    progress.world2.activeChallenge.questionIndex + 1
                  } ready to resume`
                : progress.world3.activeChallenge
                ? `The Future Zone — Question ${
                    progress.world3.activeChallenge.questionIndex + 1
                  } ready to resume`
                : progress.world4.activeChallenge
                ? `The Time Paradox — Question ${
                    progress.world4.activeChallenge.questionIndex + 1
                  } ready to resume`
                : progress.finalBoss.activeStage
                ? `Final Boss: The Last Time Paradox — Question ${
                    progress.finalBoss.activeStage.questionIndex + 1
                  } ready to resume`
                : `${inProgressWorld!.title} — Challenge ${
                    progress.inProgressSession!.currentIndex + 1
                  } ready to resume`}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeSession}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Resume Mission</span>
          </button>
        </section>
      )}

      {/* Four Worlds Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Temporal Worlds
            </h2>
            <p className="text-sm text-slate-400">
              Complete each world in order to unlock the next era and confront CHRONOS.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSandbox}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              progress.sandboxUnlockAll
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>
              {progress.sandboxUnlockAll ? 'Free Exploration: On' : 'Free Exploration: Off'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fourWorlds.map((world) => {
            const unlocked = isWorldUnlocked(world.id, progress);
            const completed = progress.completedWorlds.includes(world.id);
            const score = progress.worldScores[world.id];
            const totalChallenges = EXERCISES.filter((e) => e.worldId === world.id).length;

            return (
              <article
                key={world.id}
                className={`holo-panel rounded-2xl overflow-hidden flex flex-col ${
                  unlocked ? 'holo-panel-hover' : 'opacity-80'
                }`}
              >
                {/* Illustrated Environment */}
                <div className="relative aspect-[16/9] bg-slate-950 overflow-hidden">
                  <ArtImage
                    src={world.image}
                    alt={`${world.title} environment artwork`}
                    fallbackTitle={world.title}
                    className={`w-full h-full object-cover ${
                      unlocked ? '' : 'grayscale brightness-50'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#080d1d] via-[#080d1d]/30 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-cyan-300">
                        World {world.order} · {world.eraLabel}
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                        {world.title}
                      </h3>
                    </div>

                    {completed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Repaired</span>
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                        <Lock className="w-4 h-4" />
                        <span>Locked</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <p className="text-sm font-semibold text-cyan-200">
                      {world.subtitle}
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {world.introStory}
                    </p>
                    <p className="text-xs text-slate-400 font-mono pt-1">
                      {world.id === 'world-1'
                        ? `6 Challenges · 18 Questions · ${progress.world1.completedChallenges.length}/6 completed`
                        : world.id === 'world-2'
                        ? `6 Challenges · 18 Questions · ${progress.world2.completedChallenges.length}/6 completed`
                        : world.id === 'world-3'
                        ? `6 Challenges · 18 Questions · ${progress.world3.completedChallenges.length}/6 completed`
                        : world.id === 'world-4'
                        ? `6 Challenges · 18 Questions · ${progress.world4.completedChallenges.length}/6 completed`
                        : `${totalChallenges} Challenges`}
                      {score ? ` · Best Score: ${score.bestAccuracy}%` : ' · Not attempted yet'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectWorld(world.id)}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:from-cyan-300 hover:to-blue-400 transition-all cursor-pointer min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                      >
                        <span>{completed ? 'Replay World' : 'Enter World'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-medium text-slate-400 bg-slate-900/70 border border-slate-800 min-h-[44px]">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Complete World {world.order - 1} to unlock</span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Boss Featured Card */}
      <section className="holo-panel rounded-2xl overflow-hidden border-violet-400/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[220px] bg-slate-950">
            <ArtImage
              src={bossWorld.image}
              alt="CHRONOS, Guardian of Time, standing inside The Last Time Paradox Core Nexus"
              fallbackTitle="Final Boss: The Last Time Paradox"
              className={`w-full h-full object-cover ${
                bossUnlocked ? '' : 'grayscale brightness-50'
              }`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-[#090e1c]/40 to-[#090e1c]"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-violet-300">
                <ShieldAlert className="w-4 h-4" />
                <span>Final Boss Encounter · All 10 Tenses Mixed</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {bossWorld.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {bossWorld.introStory}
              </p>
              <p className="text-xs font-mono text-slate-400">
                10 Stages · 30 Questions · {progress.finalBoss.completedStages.length}/10 completed
                {progress.worldScores['final-boss']
                  ? ` · Best Score: ${progress.worldScores['final-boss'].bestAccuracy}%`
                  : ' · Covers all 10 English tenses'}
              </p>
            </div>

            <div>
              {bossUnlocked ? (
                <button
                  type="button"
                  onClick={() => onSelectWorld('final-boss')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-display font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 shadow-[0_0_24px_rgba(168,85,247,0.35)] transition-all cursor-pointer min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                >
                  <span>
                    {progress.completedWorlds.includes('final-boss')
                      ? 'Replay Final Boss'
                      : 'Confront CHRONOS'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-medium text-slate-300 bg-slate-900/80 border border-slate-800">
                  <Lock className="w-4 h-4 text-violet-400" />
                  <span>Repair all 4 Worlds (or enable Free Exploration) to unlock Final Boss</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
