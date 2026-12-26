import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { computeDeckStats } from '../../languages/srs';
import {
  clearLanguageProgress,
  loadLanguageProgress,
} from '../../languages/storage';
import type { LanguageDefinition } from '../../languages/types';

interface LanguageRecordsPanelProps {
  language: LanguageDefinition;
  onStudyLanguage: () => void;
}

export function LanguageRecordsPanel({
  language,
  onStudyLanguage,
}: LanguageRecordsPanelProps) {
  const [store, setStore] = useState(() =>
    loadLanguageProgress(language.storageKey)
  );
  const [confirmingClear, setConfirmingClear] = useState(false);

  const stats = computeDeckStats(language.wordCount, store);
  const masteredPct = Math.round((stats.masteredCount / stats.total) * 100);
  const packCount = Math.ceil(language.wordCount / language.packSize);

  const packSummaries = Array.from({ length: packCount }, (_, i) => {
    const start = i * language.packSize + 1;
    const end = Math.min(language.wordCount, (i + 1) * language.packSize);
    let mastered = 0;
    let learning = 0;
    for (let id = start; id <= end; id += 1) {
      const c = store.cards[id];
      if (!c) continue;
      if (c.reps >= 2 && c.intervalDays >= 14) mastered += 1;
      else learning += 1;
    }
    return { index: i, start, end, total: end - start + 1, mastered, learning };
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border-subtle)] py-5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Mastered</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--match)] tabular-nums">
              {stats.masteredCount} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Learning</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {stats.learningCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Due now</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--accent)] tabular-nums">
              {stats.dueCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Total reviews</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {stats.totalReviews.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStudyLanguage}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Study {language.name}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>

          {stats.totalReviews > 0 && (
            confirmingClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearLanguageProgress(language.storageKey);
                    setStore(loadLanguageProgress(language.storageKey));
                    setConfirmingClear(false);
                  }}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Reset {language.name}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Overall bar */}
      <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--ink)]">
            {language.name} ({language.nativeName}) mastery progress
          </span>
          <span className="font-mono text-[var(--ink-muted)] tabular-nums">
            {masteredPct}% mastered
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
          <div
            className="h-full bg-[var(--match)] transition-[width] duration-300"
            style={{ width: `${masteredPct}%` }}
          />
        </div>
      </div>

      {/* Pack grid overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {packSummaries.map((p) => {
          const pct = Math.round(((p.mastered + p.learning * 0.4) / p.total) * 100);
          return (
            <div
              key={p.index}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                <span>P{String(p.index + 1).padStart(2, '0')}</span>
                <span>
                  {p.start}–{p.end}
                </span>
              </div>
              <div className="mt-2 font-mono text-sm font-semibold text-[var(--ink)] tabular-nums">
                {p.mastered}/{p.total}
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className="h-full bg-[var(--match)]"
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
