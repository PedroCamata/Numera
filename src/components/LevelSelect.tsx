import { ArrowRight } from 'lucide-react';
import { formatTime } from '../game/levels';
import type { LevelConfig, RecordsMap } from '../game/types';

interface LevelSelectProps {
  levels: LevelConfig[];
  records: RecordsMap;
  onStartLevel: (level: LevelConfig) => void;
}

export function LevelSelect({
  levels,
  records,
  onStartLevel,
}: LevelSelectProps) {
  const completedCount = levels.filter((lvl) => Boolean(records[lvl.id])).length;
  const nextSuggested =
    levels.find((lvl) => !records[lvl.id]) ?? levels[0];

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
            Number memory training
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            Every round opens with a 10-second preview of all tiles. Memorize the
            positions, then match identical pairs across expanding grids and
            closer multi-digit numbers.
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="text-sm text-[var(--ink-muted)] whitespace-nowrap">
            <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
              {completedCount}/{levels.length}
            </span>{' '}
            completed
          </div>
          <button
            type="button"
            onClick={() => onStartLevel(nextSuggested)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
          >
            <span>Play Level {nextSuggested.id}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {levels.map((level) => {
          const rec = records[level.id];
          return (
            <button
              key={level.id}
              type="button"
              onClick={() => onStartLevel(level)}
              className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="font-mono font-medium tabular-nums">
                    Level {String(level.id).padStart(2, '0')}
                  </span>
                  <span className="font-mono tabular-nums whitespace-nowrap">
                    {level.cols}×{level.rows}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {level.pairs} pairs
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--ink)]">
                  {level.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {level.subtitle}
                </p>

                <p className="mt-3 text-xs text-[var(--ink-muted)]">
                  {level.sampleLabel}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                {rec ? (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-secondary)] font-mono tabular-nums">
                    <span className="font-semibold text-[var(--ink)]">
                      {rec.bestScore.toLocaleString()} pts
                    </span>
                    <span aria-hidden="true" className="text-[var(--ink-muted)]">
                      ·
                    </span>
                    <span>{rec.bestMoves} moves</span>
                    <span aria-hidden="true" className="text-[var(--ink-muted)]">
                      ·
                    </span>
                    <span>{formatTime(rec.bestTimeMs)}</span>
                  </div>
                ) : (
                  <span className="text-xs text-[var(--ink-muted)]">
                    No record yet
                  </span>
                )}

                <span
                  aria-hidden="true"
                  className="text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] shrink-0"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
