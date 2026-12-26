import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { formatTime } from '../../game/levels';
import type { GameRecordsProps } from '../types';
import { SUDOKU_DIFFICULTIES } from './engine';
import { clearSudokuRecords, loadSudokuRecords } from './storage';
import type { SudokuRecordsMap } from './types';

export function SudokuRecords({ onPlayGame }: GameRecordsProps) {
  const [records, setRecords] = useState<SudokuRecordsMap>(() =>
    loadSudokuRecords()
  );
  const [confirmingClear, setConfirmingClear] = useState(false);

  const solvedDiffs = SUDOKU_DIFFICULTIES.filter((d) => Boolean(records[d.id]));
  const totalSolved = solvedDiffs.reduce(
    (sum, d) => sum + (records[d.id]?.solvedCount ?? 0),
    0
  );
  const combinedBestScore = solvedDiffs.reduce(
    (sum, d) => sum + (records[d.id]?.bestScore ?? 0),
    0
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border-subtle)] py-5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div>
            <div className="text-xs text-[var(--ink-muted)]">
              Difficulties cleared
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {solvedDiffs.length} / {SUDOKU_DIFFICULTIES.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">
              Combined best score
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {combinedBestScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Puzzles solved</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
              {totalSolved}
            </div>
          </div>
        </div>

        {solvedDiffs.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmingClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearSudokuRecords();
                    setRecords({});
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink-muted)]/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Reset Sudoku</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="panel-elevation overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
        <table className="w-full min-w-[580px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-muted)]">
              <th className="px-5 py-3.5 font-medium">Difficulty</th>
              <th className="px-4 py-3.5 font-medium">Starting clues</th>
              <th className="px-4 py-3.5 font-medium text-right">Best Score</th>
              <th className="px-4 py-3.5 font-medium text-right">Best Time</th>
              <th className="px-4 py-3.5 font-medium text-right">
                Fewest Mistakes
              </th>
              <th className="px-4 py-3.5 font-medium text-right">Solved</th>
              <th className="px-5 py-3.5 font-medium text-right">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SUDOKU_DIFFICULTIES.map((diff) => {
              const rec = records[diff.id];
              return (
                <tr
                  key={diff.id}
                  className="hover:bg-[var(--surface-muted)]/55 transition-colors"
                >
                  <td className="px-5 py-4 font-semibold text-[var(--ink)] whitespace-nowrap">
                    {diff.name}
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                    {diff.clues} clues
                  </td>
                  <td className="px-4 py-4 text-right font-mono font-semibold text-[var(--ink)] tabular-nums">
                    {rec ? rec.bestScore.toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-[var(--ink-secondary)] tabular-nums">
                    {rec ? formatTime(rec.bestTimeMs) : '—'}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-[var(--ink-secondary)] tabular-nums">
                    {rec ? rec.fewestMistakes : '—'}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-[var(--ink-muted)] tabular-nums">
                    {rec ? rec.solvedCount : 0}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={onPlayGame}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      <span>Play</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
