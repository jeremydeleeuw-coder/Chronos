import { AgentProgress } from '../types/game';
import { TENSE_REFERENCES } from '../data/grammarData';
import { BADGES } from '../data/worldsAndExercises';
import { FINAL_BOSS_QUESTIONS, FINAL_BOSS_STAGES } from '../data/finalBossQuestions';
import { computeOverallAccuracy, getAgentRank, getTenseAccuracy } from './storage';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getFinalBossStats(progress: AgentProgress) {
  const totalQuestions = FINAL_BOSS_QUESTIONS.length; // 30
  const stageCorrectSum = FINAL_BOSS_STAGES.reduce((sum, st) => {
    const res = progress.finalBoss.stageResults[st.id];
    return sum + (res ? res.bestCorrect : 0);
  }, 0);
  const stageXpSum = FINAL_BOSS_STAGES.reduce((sum, st) => {
    const res = progress.finalBoss.stageResults[st.id];
    return sum + (res ? res.xpEarned : 0);
  }, 0);

  const attemptValues = Object.values(progress.finalBoss.attemptsByQuestion);
  const attemptCorrectCount = attemptValues.filter((a) => a.isCorrect).length;

  const correctCount =
    attemptValues.length >= totalQuestions
      ? attemptCorrectCount
      : Math.max(
          stageCorrectSum,
          progress.worldScores['final-boss']?.bestCorrect ?? 0
        );
  const incorrectCount = Math.max(0, totalQuestions - correctCount);
  const percentage = Math.round((correctCount / totalQuestions) * 100);
  const bossXp = Math.max(stageXpSum, progress.finalBoss.lastRunXp);

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    percentage,
    bossXp,
  };
}

export function exportFinalResultsText(
  progress: AgentProgress,
  studentName?: string
): void {
  const displayName = (studentName ?? progress.nickname).trim() || 'Time Agent';
  const { totalQuestions, correctCount, incorrectCount, percentage, bossXp } =
    getFinalBossStats(progress);
  const overallAccuracy = computeOverallAccuracy(progress);
  const rank = getAgentRank(progress);
  const completionDate = progress.finalBoss.completedAt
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
  const code = progress.finalBoss.completionCode ?? 'IN-PROGRESS';
  const earnedBadges = BADGES.filter((b) =>
    progress.unlockedBadges.includes(b.id)
  ).map((b) => `- ${b.title} (${b.criteria})`);

  const tenseLines = TENSE_REFERENCES.map((t) => {
    const stat = getTenseAccuracy(progress, t.id);
    const pct = stat.percentage !== null ? `${stat.percentage}% (${stat.correct}/${stat.attempts})` : 'Not tested';
    return `- ${t.name}: ${pct}`;
  });

  const report = [
    '====================================================',
    'TENSE QUEST – SAVE THE TIMELINE',
    'FINAL RESULTS REPORT',
    '====================================================',
    `Student / Agent Name: ${displayName}`,
    `Rank: ${rank}`,
    `Date of Completion: ${completionDate}`,
    `Unique Completion Code: ${code}`,
    '',
    '--- FINAL BOSS: THE LAST TIME PARADOX ---',
    `Final Score: ${correctCount} / ${totalQuestions} (${percentage}%)`,
    `Correct Answers: ${correctCount}`,
    `Incorrect Answers: ${incorrectCount}`,
    `Final Boss XP Earned: +${bossXp} XP`,
    '',
    '--- OVERALL CAMPAIGN SUMMARY ---',
    `Total XP Earned: ${progress.xp} XP`,
    `Overall Accuracy: ${overallAccuracy}%`,
    `Worlds Completed: ${progress.completedWorlds.length} / 5`,
    '',
    '--- BADGES EARNED ---',
    ...(earnedBadges.length > 0 ? earnedBadges : ['- None yet']),
    '',
    '--- ACCURACY BY TENSE (ALL 10 TENSES) ---',
    ...tenseLines,
    '====================================================',
  ].join('\n');

  const safeSlug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`tense-quest-results-${safeSlug || 'agent'}.txt`, report, 'text/plain;charset=utf-8');
}

export function downloadCertificateFile(
  progress: AgentProgress,
  studentName?: string
): void {
  const displayName = (studentName ?? progress.nickname).trim() || 'Time Agent';
  const { totalQuestions, correctCount, percentage, bossXp } =
    getFinalBossStats(progress);
  const completionDate = progress.finalBoss.completedAt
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
  const code = progress.finalBoss.completionCode ?? 'TQ2086-VERIFIED';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>TENSE QUEST – MASTER OF TIME Certificate</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #050814; color: #0f172a; margin: 0; padding: 32px; display: flex; justify-content: center; }
    .cert { background: #ffffff; border: 4px solid #0284c7; border-radius: 20px; max-width: 780px; width: 100%; padding: 48px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.35); }
    .eyebrow { font-family: monospace; font-size: 13px; letter-spacing: 0.12em; color: #0284c7; text-transform: uppercase; margin-bottom: 12px; }
    h1 { font-size: 32px; margin: 0 0 8px; color: #0f172a; }
    .sub { font-size: 17px; color: #475569; margin: 0 0 28px; }
    .name { font-size: 38px; font-weight: 800; color: #0369a1; margin: 16px 0; }
    .body { font-size: 16px; line-height: 1.6; color: #334155; max-width: 580px; margin: 0 auto 28px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; padding: 18px 0; margin: 24px 0; }
    .label { font-size: 12px; color: #64748b; }
    .val { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 4px; font-family: monospace; }
    .code { font-family: monospace; font-size: 13px; color: #0369a1; background: #f0f9ff; border: 1px solid #bae6fd; display: inline-block; padding: 8px 14px; border-radius: 8px; margin-top: 8px; }
    @media print { body { background: #fff; padding: 0; } .cert { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="cert">
    <p class="eyebrow">Temporal Defense Academy · 2086</p>
    <h1>TENSE QUEST – MASTER OF TIME</h1>
    <p class="sub">Successfully completed the ultimate English Grammar Challenge.</p>
    <p class="label">Awarded to Time Agent</p>
    <p class="name">${escapeHtml(displayName)}</p>
    <p class="body">For mastering all 10 English tenses across the Final Boss mission (The Last Time Paradox) and restoring the timeline.</p>
    <div class="grid">
      <div><div class="label">Final Score</div><div class="val">${correctCount} / ${totalQuestions}</div></div>
      <div><div class="label">Percentage</div><div class="val">${percentage}%</div></div>
      <div><div class="label">Total XP</div><div class="val">${progress.xp} XP (+${bossXp})</div></div>
      <div><div class="label">Completion Date</div><div class="val">${escapeHtml(completionDate)}</div></div>
    </div>
    <div class="code">Completion Code: ${escapeHtml(code)}</div>
  </div>
</body>
</html>`;

  const safeSlug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  triggerDownload(`tense-quest-certificate-${safeSlug || 'agent'}.html`, html, 'text/html;charset=utf-8');
}
