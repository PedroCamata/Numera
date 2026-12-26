import { ArrowRight, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { formatTime } from '../game/levels';
import type { CompletionSummaryData } from '../game/types';

interface CompleteSummaryProps {
  data: CompletionSummaryData;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onAllLevels: () => void;
}

export function CompleteSummary({
  data,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onAllLevels,
}: CompleteSummaryProps) {
  const anyNewBest =
    data.newBestScore || data.newBestMoves || data.newBestTime;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
    >
      <div className="panel-elevation w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium text-[var(--ink-muted)] tabular-nums">
              Level {data.level.id} · {data.level.cols}×{data.level.rows}
            </p>
            <h2
              id="complete-title"
              className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)]"
            >
              {data.level.name} complete
            </h2>
          </div>
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--match-surface)] text-[var(--match)] border border-[var(--match-border)]"
          >
            <CheckCircle2 className="h-5 w-5" strokeWidth={2.2} />
          </span>
        </div>

        {anyNewBest && (
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--match)]">
            <Trophy className="h-4 w-4" strokeWidth={2.2} />
            <span>
              {data.previousRecord
                ? 'New personal best achieved'
                : 'First completion recorded'}
            </span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--border-subtle)] py-5">
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Score</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {data.score.toLocaleString()}
              </span>
              {data.newBestScore && data.previousRecord && (
                <span className="text-xs font-medium text-[var(--match)]">
                  Best
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--ink-muted)]">Time</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {formatTime(data.timeMs)}
              </span>
              {data.newBestTime && data.previousRecord && (
                <span className="text-xs font-medium text-[var(--match)]">
                  Best
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--ink-muted)]">Moves</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {data.moves}
              </span>
              {data.newBestMoves && data.previousRecord && (
                <span className="text-xs font-medium text-[var(--match)]">
                  Best
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--ink-muted)]">Accuracy</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {data.accuracy}%
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
          {hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span>Next Level</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
              <span>Play Again</span>
            </button>
          )}

          {hasNextLevel && (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2} />
              <span>Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAllLevels}
            className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            All Levels
          </button>
        </div>
      </div>
    </div>
  );
}
