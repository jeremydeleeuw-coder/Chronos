import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, Search, BookOpen } from 'lucide-react';
import { TENSE_REFERENCES } from '../data/grammarData';
import { AgentProgress, TenseId, WorldId } from '../types/game';
import { getTenseAccuracy } from '../utils/storage';

interface TrainingCentreProps {
  progress: AgentProgress;
  initialTenseId?: TenseId;
  onMarkTenseReviewed: (tenseId: TenseId) => void;
  onStartWorld: (worldId: WorldId) => void;
}

type WorldFilter = 'all' | 'world-1' | 'world-2' | 'world-3' | 'world-4';

export function TrainingCentre({
  progress,
  initialTenseId,
  onMarkTenseReviewed,
  onStartWorld,
}: TrainingCentreProps) {
  const [worldFilter, setWorldFilter] = useState<WorldFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenseId, setSelectedTenseId] = useState<TenseId>(
    initialTenseId ?? 'present-simple'
  );

  useEffect(() => {
    if (initialTenseId) {
      setSelectedTenseId(initialTenseId);
    }
  }, [initialTenseId]);

  useEffect(() => {
    onMarkTenseReviewed(selectedTenseId);
  }, [selectedTenseId, onMarkTenseReviewed]);

  const filteredTenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TENSE_REFERENCES.filter((tense) => {
      const matchesWorld = worldFilter === 'all' || tense.worldId === worldFilter;
      if (!matchesWorld) return false;
      if (!q) return true;
      return (
        tense.name.toLowerCase().includes(q) ||
        tense.signalWords.some((s) => s.toLowerCase().includes(q)) ||
        tense.uses.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [worldFilter, searchQuery]);

  const activeTense =
    TENSE_REFERENCES.find((t) => t.id === selectedTenseId) ??
    filteredTenses[0] ??
    TENSE_REFERENCES[0];

  const accuracyInfo = getTenseAccuracy(progress, activeTense.id);

  const filterButtons: { id: WorldFilter; label: string }[] = [
    { id: 'all', label: 'All 10 Tenses' },
    { id: 'world-1', label: 'World 1 · Present' },
    { id: 'world-2', label: 'World 2 · Past' },
    { id: 'world-3', label: 'World 3 · Future' },
    { id: 'world-4', label: 'World 4 · Perfect' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Header & Controls */}
      <section className="holo-panel rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-cyan-300">
              Time Agent Academy · Grammar Reference
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Training Centre
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Review formation, signal words, positive/negative/question structures, typical mistakes, and contrasting examples for all 10 English tenses.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tense or signal word..."
              aria-label="Search tenses or signal words"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </div>

        {/* Segmented World Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {filterButtons.map((btn) => {
            const active = worldFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setWorldFilter(btn.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  active
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'bg-slate-900/80 text-slate-300 border border-slate-800 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Layout: Left Tense Index + Right Detailed Reference Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tense Selector Sidebar */}
        <aside className="lg:col-span-4 holo-panel rounded-2xl p-4 space-y-2">
          <div className="px-2 py-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>Select a Tense</span>
            <span className="font-mono">{filteredTenses.length} shown</span>
          </div>

          {filteredTenses.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-400">
              No tenses match "{searchQuery}". Clear your search to see all 10 tenses.
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredTenses.map((tense) => {
                const isSelected = activeTense.id === tense.id;
                const stat = getTenseAccuracy(progress, tense.id);
                const reviewed = progress.reviewedTenses.includes(tense.id);

                return (
                  <button
                    key={tense.id}
                    type="button"
                    onClick={() => setSelectedTenseId(tense.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                        : 'bg-slate-900/40 border-transparent text-slate-300 hover:bg-slate-900/80 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{tense.name}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {tense.worldLabel}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      {stat.percentage !== null ? (
                        <span className="font-mono text-xs text-cyan-300">
                          {stat.percentage}%
                        </span>
                      ) : reviewed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400/80" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Detailed Tense Guide */}
        <section className="lg:col-span-8 holo-panel rounded-2xl p-6 sm:p-8 space-y-7">
          {/* Tense Title & Practice Button */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-800">
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-cyan-300">
                {activeTense.worldLabel}
                {accuracyInfo.percentage !== null
                  ? ` · Your Accuracy: ${accuracyInfo.percentage}% (${accuracyInfo.correct}/${accuracyInfo.attempts})`
                  : ''}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {activeTense.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onStartWorld(activeTense.worldId)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>Practice in {activeTense.worldLabel.split('·')[0].trim()}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Formation */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Formation</span>
            </h3>
            <div className="rounded-xl bg-slate-950/90 border border-cyan-500/25 px-4 py-3.5 font-mono text-sm text-cyan-200">
              {activeTense.formula}
            </div>
          </div>

          {/* Main Uses & Signal Words */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-200">Main Uses</h3>
              <ul className="space-y-2 text-sm text-slate-300 leading-relaxed">
                {activeTense.uses.map((use, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-cyan-400 mt-1 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-200">Signal Words</h3>
              <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-sm text-slate-200 leading-relaxed">
                {activeTense.signalWords.map((word, idx) => (
                  <span key={word}>
                    <span className="font-medium text-violet-300">{word}</span>
                    {idx < activeTense.signalWords.length - 1 && (
                      <span className="text-slate-500 mx-2">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Positive, Negative, Question Forms */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Positive, Negative & Question Forms
            </h3>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 divide-y divide-slate-800/80">
              <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 items-baseline">
                <span className="sm:col-span-3 text-xs font-mono text-emerald-300">
                  + Positive
                </span>
                <span className="sm:col-span-9 text-sm text-slate-100">
                  {activeTense.positive}
                </span>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 items-baseline">
                <span className="sm:col-span-3 text-xs font-mono text-rose-300">
                  − Negative
                </span>
                <span className="sm:col-span-9 text-sm text-slate-100">
                  {activeTense.negative}
                </span>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 items-baseline">
                <span className="sm:col-span-3 text-xs font-mono text-cyan-300">
                  ? Question
                </span>
                <span className="sm:col-span-9 text-sm text-slate-100">
                  {activeTense.question}
                </span>
              </div>
            </div>
          </div>

          {/* Typical Mistakes */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Typical Mistakes to Avoid</span>
            </h3>
            <div className="space-y-3">
              {activeTense.typicalMistakes.map((mistake, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
                    <span className="text-rose-300 line-through decoration-rose-400/70">
                      ✕ {mistake.wrong}
                    </span>
                    <span className="text-emerald-300 font-medium">
                      ✓ {mistake.right}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {mistake.why}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Contrasting Examples */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Contrasting Examples
            </h3>
            {activeTense.contrastingExamples.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-violet-500/25 bg-violet-950/15 p-4 space-y-2.5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 text-slate-200">
                    {item.pairA}
                  </div>
                  <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 text-slate-200">
                    {item.pairB}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-violet-200/90 leading-relaxed">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
