import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Lock,
  Printer,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { AgentProgress, TenseId } from '../types/game';
import { TENSE_REFERENCES } from '../data/grammarData';
import { FINAL_BOSS_QUESTIONS, FINAL_BOSS_STAGES } from '../data/finalBossQuestions';
import { BADGES, WORLDS } from '../data/worldsAndExercises';
import {
  downloadCertificateFile,
  exportFinalResultsText,
  getFinalBossStats,
} from '../utils/exportResults';
import {
  computeOverallAccuracy,
  getAgentRank,
  getTenseAccuracy,
} from '../utils/storage';

interface ResultsViewProps {
  progress: AgentProgress;
  onReviewTense: (tenseId: TenseId) => void;
  onUpdateNickname?: (nickname: string) => void;
  onResetProgress: () => void;
  onBackToDashboard: () => void;
}

export function ResultsView({
  progress,
  onReviewTense,
  onUpdateNickname,
  onResetProgress,
  onBackToDashboard,
}: ResultsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [studentName, setStudentName] = useState(
    progress.firstName || progress.nickname || 'Agent Nova'
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [showMistakeReview, setShowMistakeReview] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'mistakes' | 'all'>('mistakes');

  useEffect(() => {
    setStudentName(progress.firstName || progress.nickname || 'Agent Nova');
  }, [progress.firstName, progress.nickname]);

  const accuracy = computeOverallAccuracy(progress);
  const rank = getAgentRank(progress);
  const completedCount = progress.completedWorlds.length;
  const bossCompleted = progress.completedWorlds.includes('final-boss');
  const bossStats = getFinalBossStats(progress);
  const hasBossAttempts =
    bossCompleted ||
    progress.finalBoss.completedStages.length > 0 ||
    Object.keys(progress.finalBoss.attemptsByQuestion).length > 0;

  const formattedDate = progress.finalBoss.completedAt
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

  const displayName = studentName.trim() || progress.nickname || 'Time Agent';
  const completionCode = progress.finalBoss.completionCode;

  const bossAttemptEntries = FINAL_BOSS_QUESTIONS.map((q) => {
    const attempt = progress.finalBoss.attemptsByQuestion[q.id];
    if (!attempt) return null;
    const stageMeta = FINAL_BOSS_STAGES.find((s) => s.id === q.stageId);
    return { q, attempt, stageMeta };
  }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const mistakeEntries = bossAttemptEntries.filter((e) => !e.attempt.isCorrect);
  const visibleReviewEntries =
    reviewFilter === 'mistakes' ? mistakeEntries : bossAttemptEntries;

  const handleCopyCode = async () => {
    if (!completionCode) return;
    try {
      await navigator.clipboard.writeText(completionCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Summary Header & Metrics */}
      <section className="no-print holo-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-cyan-300">
              Time Agent Performance Dossier
              {progress.studentClass ? ` · Class ${progress.studentClass}` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              {displayName} · {rank}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors min-h-[42px]"
            >
              Mission Control
            </button>
            <button
              type="button"
              onClick={() => exportFinalResultsText(progress, displayName)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 transition-colors min-h-[42px]"
            >
              <FileText className="w-4 h-4" />
              <span>Export Results</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-rose-500/30 bg-rose-950/20 text-rose-200 hover:bg-rose-950/40 transition-colors min-h-[42px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Progress</span>
            </button>
          </div>
        </div>

        {/* 4 Key Result Numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Total XP Earned</p>
            <p className="font-mono text-2xl font-bold text-cyan-300 mt-1">
              {progress.xp} XP
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Missions Completed</p>
            <p className="font-mono text-2xl font-bold text-white mt-1">
              {completedCount} / {WORLDS.length}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Accuracy Rate</p>
            <p className="font-mono text-2xl font-bold text-blue-300 mt-1">
              {accuracy}%
            </p>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
            <p className="text-xs text-slate-400">Badges Unlocked</p>
            <p className="font-mono text-2xl font-bold text-violet-300 mt-1">
              {progress.unlockedBadges.length} / {BADGES.length}
            </p>
          </div>
        </div>
      </section>

      {/* Final Boss Results & Mistake Review */}
      {hasBossAttempts && (
        <section className="no-print holo-panel rounded-2xl p-6 sm:p-8 border-violet-400/35 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-violet-300 inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Final Boss · The Last Time Paradox</span>
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                {bossCompleted
                  ? 'Final Timeline Restoration Report'
                  : `Final Boss Progress (${progress.finalBoss.completedStages.length}/10 Stages)`}
              </h2>
            </div>

            {completionCode && (
              <div className="flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-slate-950/80 px-3.5 py-2">
                <div>
                  <p className="text-[10px] font-mono text-slate-400 uppercase">
                    Teacher Completion Code
                  </p>
                  <p className="font-mono text-sm font-bold text-cyan-300">
                    {completionCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label="Copy completion code"
                  className="p-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors"
                >
                  {copiedCode ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Final Score</p>
              <p className="font-mono text-xl font-bold text-white mt-1">
                {bossStats.correctCount} / {bossStats.totalQuestions}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Percentage</p>
              <p className="font-mono text-xl font-bold text-cyan-300 mt-1">
                {bossStats.percentage}%
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Correct Answers</p>
              <p className="font-mono text-xl font-bold text-emerald-300 mt-1">
                {bossStats.correctCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4">
              <p className="text-xs text-slate-400">Incorrect Answers</p>
              <p className="font-mono text-xl font-bold text-rose-300 mt-1">
                {bossStats.incorrectCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-400">Boss XP Earned</p>
              <p className="font-mono text-xl font-bold text-violet-300 mt-1">
                +{bossStats.bossXp} XP
              </p>
            </div>
          </div>

          {bossAttemptEntries.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-slate-800/80">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowMistakeReview((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors"
                >
                  <span>
                    {showMistakeReview
                      ? 'Hide Final Boss Answer Review'
                      : `Review Final Boss Answers (${mistakeEntries.length} mistakes)`}
                  </span>
                </button>

                {showMistakeReview && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewFilter('mistakes')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        reviewFilter === 'mistakes'
                          ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white'
                      }`}
                    >
                      Mistakes Only ({mistakeEntries.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        reviewFilter === 'all'
                          ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:text-white'
                      }`}
                    >
                      All Answered ({bossAttemptEntries.length})
                    </button>
                  </div>
                )}
              </div>

              {showMistakeReview && (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {visibleReviewEntries.length === 0 ? (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-sm text-emerald-200">
                      Zero mistakes recorded in your Final Boss answers!
                    </div>
                  ) : (
                    visibleReviewEntries.map(({ q, attempt, stageMeta }) => (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-4 space-y-2 ${
                          attempt.isCorrect
                            ? 'border-emerald-500/25 bg-emerald-950/15'
                            : 'border-rose-500/30 bg-rose-950/15'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-slate-400">
                            {stageMeta?.title ?? `Question ${q.globalNumber}`} ·{' '}
                            <span className="text-cyan-300">{q.grammarTag}</span>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              attempt.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {attempt.isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Correct</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Incorrect</span>
                              </>
                            )}
                          </span>
                        </div>
                        <p className="text-sm text-white font-medium">{q.prompt}</p>
                        <div className="text-xs space-y-1">
                          {!attempt.isCorrect && (
                            <p className="text-rose-200">
                              Your answer:{' '}
                              <span className="font-mono font-semibold">
                                {attempt.userAnswer || '—'}
                              </span>
                            </p>
                          )}
                          <p className="text-emerald-200">
                            Correct answer:{' '}
                            <span className="font-mono font-semibold">
                              {attempt.correctAnswer}
                            </span>
                          </p>
                          <p className="text-slate-300">{q.explanation}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Individual Grammar Performance (10 Tenses) */}
      <section className="no-print holo-panel rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Grammar Mastery by Tense
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Track your accuracy across all 10 English tenses and jump to revision for any topic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TENSE_REFERENCES.map((tense) => {
            const stat = getTenseAccuracy(progress, tense.id);
            const pct = stat.percentage ?? 0;

            let statusLabel = 'Not tested yet';
            let statusColor = 'text-slate-400';
            if (stat.percentage !== null) {
              if (pct >= 85) {
                statusLabel = 'Mastered';
                statusColor = 'text-emerald-300';
              } else if (pct >= 65) {
                statusLabel = 'Developing';
                statusColor = 'text-cyan-300';
              } else {
                statusLabel = 'Needs revision';
                statusColor = 'text-amber-300';
              }
            }

            return (
              <div
                key={tense.id}
                className="rounded-xl border border-slate-800 bg-slate-950/65 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{tense.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {tense.worldLabel} ·{' '}
                      <span className={statusColor}>{statusLabel}</span>
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-cyan-300 shrink-0">
                    {stat.percentage !== null ? `${pct}%` : '—'}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      pct >= 85
                        ? 'bg-emerald-400'
                        : pct >= 65
                        ? 'bg-cyan-400'
                        : 'bg-amber-400'
                    }`}
                    style={{ width: `${stat.percentage !== null ? pct : 0}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">
                    {stat.attempts > 0
                      ? `${stat.correct}/${stat.attempts} correct`
                      : '0 attempts'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onReviewTense(tense.id)}
                    className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors font-medium"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Review Guide</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements & Badges */}
      <section className="no-print holo-panel rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Achievements & Badges
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Earn badges by completing worlds, revising in the Training Centre, and achieving high accuracy.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 space-y-2 transition-colors ${
                  unlocked
                    ? 'border-cyan-400/45 bg-cyan-950/20'
                    : 'border-slate-800 bg-slate-950/50 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  {unlocked ? (
                    <Award className="w-5 h-5 text-cyan-300" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-500" />
                  )}
                  <span
                    className={`text-xs font-mono ${
                      unlocked ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <h3 className="font-semibold text-sm text-white">{badge.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {badge.description}
                </p>
                <p className="text-[11px] font-mono text-slate-400 pt-1">
                  {badge.criteria}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Printable Time Agent Certificate */}
      <section className="print-certificate holo-panel rounded-2xl p-7 sm:p-10 border-cyan-400/35 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-cyan-300">
              Temporal Defense Academy · Official Certification
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {bossCompleted ? 'TENSE QUEST – MASTER OF TIME' : 'Time Agent Certificate'}
            </h2>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors min-h-[42px] whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print Certificate</span>
            </button>
            <button
              type="button"
              onClick={() => downloadCertificateFile(progress, displayName)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 transition-colors min-h-[42px] whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download Certificate</span>
            </button>
            <button
              type="button"
              onClick={() => exportFinalResultsText(progress, displayName)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 transition-colors min-h-[42px] whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>Export Results</span>
            </button>
          </div>
        </div>

        {/* Optional Student Name Input */}
        <div className="no-print max-w-sm space-y-1.5">
          <label
            htmlFor="certificate-student-name"
            className="block text-xs font-mono text-slate-400"
          >
            Student / Agent Name on Certificate (optional)
          </label>
          <input
            id="certificate-student-name"
            type="text"
            maxLength={24}
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              onUpdateNickname?.(e.target.value);
            }}
            placeholder="Enter your name for the certificate..."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-6 sm:p-8 space-y-5 text-center">
          {bossCompleted && (
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
              TENSE QUEST – MASTER OF TIME
            </p>
          )}
          <p className="text-xs font-mono text-slate-400">
            This certifies that Time Agent
          </p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-cyan-300">
            {displayName}
          </p>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            {bossCompleted
              ? 'Successfully completed the ultimate English Grammar Challenge. Mastered all 10 English tenses across the Final Boss mission (The Last Time Paradox) and restored the timeline.'
              : `has earned the rank of ${rank} in Tense Quest – Save the Timeline, completing ${completedCount} of ${WORLDS.length} temporal missions.`}
          </p>

          <div
            className={`grid gap-4 max-w-xl mx-auto pt-4 border-t border-slate-800 text-xs sm:text-sm ${
              hasBossAttempts ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 max-w-md'
            }`}
          >
            {hasBossAttempts && (
              <div>
                <p className="text-slate-400">Final Boss</p>
                <p className="font-mono font-bold text-white mt-0.5">
                  {bossStats.correctCount} / {bossStats.totalQuestions} ({bossStats.percentage}%)
                </p>
              </div>
            )}
            <div>
              <p className="text-slate-400">Total XP</p>
              <p className="font-mono font-bold text-white mt-0.5">{progress.xp}</p>
            </div>
            <div>
              <p className="text-slate-400">Accuracy</p>
              <p className="font-mono font-bold text-white mt-0.5">{accuracy}%</p>
            </div>
            <div>
              <p className="text-slate-400">Date</p>
              <p className="font-mono font-bold text-white mt-0.5">{formattedDate}</p>
            </div>
          </div>

          {completionCode && (
            <p className="text-xs font-mono text-cyan-300">
              Unique Completion Code: <span className="font-bold">{completionCode}</span>
            </p>
          )}

          <div className="pt-2 flex items-center justify-center gap-2 text-xs font-mono text-emerald-300">
            <CheckCircle2 className="w-4 h-4" />
            <span>Verified by Temporal Command · 2086</span>
          </div>
        </div>
      </section>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="holo-panel rounded-2xl max-w-md w-full p-6 space-y-5 border-rose-400/35">
            <h3 id="reset-dialog-title" className="font-display text-xl font-bold text-white">
              Reset all saved progress?
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              This will clear your XP, completed worlds, tense accuracy statistics, and badges on this browser. Your nickname can be re-entered anytime.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-500 text-white hover:bg-rose-400 transition-colors"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
