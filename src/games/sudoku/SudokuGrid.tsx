import { Play } from 'lucide-react';
import { getBox, getCol, getRow } from './engine';

interface SudokuGridProps {
  values: number[];
  solution: number[];
  notes: number[][];
  locked: boolean[];
  selectedIndex: number | null;
  isPaused: boolean;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

export function SudokuGrid({
  values,
  solution,
  notes,
  locked,
  selectedIndex,
  isPaused,
  onSelectCell,
  onResume,
}: SudokuGridProps) {
  const selectedRow = selectedIndex !== null ? getRow(selectedIndex) : -1;
  const selectedCol = selectedIndex !== null ? getCol(selectedIndex) : -1;
  const selectedBox = selectedIndex !== null ? getBox(selectedIndex) : -1;
  const selectedValue =
    selectedIndex !== null && values[selectedIndex] !== 0
      ? values[selectedIndex]
      : 0;

  return (
    <div className="panel-elevation relative aspect-square w-full max-w-[496px] overflow-hidden rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--surface)] select-none">
      <div
        role="grid"
        aria-label="Sudoku 9 by 9 board"
        className={`grid h-full w-full grid-cols-9 grid-rows-9 transition-opacity duration-150 ${
          isPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {values.map((val, idx) => {
          const r = getRow(idx);
          const c = getCol(idx);
          const b = getBox(idx);
          const isLocked = locked[idx];
          const isSelected = selectedIndex === idx;
          const isPeer =
            !isSelected &&
            selectedIndex !== null &&
            (r === selectedRow || c === selectedCol || b === selectedBox);
          const isSameDigit =
            !isSelected && selectedValue !== 0 && val === selectedValue;
          const isMistake = val !== 0 && val !== solution[idx];
          const cellNotes = notes[idx];

          const borderRightClass =
            c === 8
              ? ''
              : c === 2 || c === 5
                ? 'border-r-2 border-r-[var(--ink-muted)]/55'
                : 'border-r border-r-[var(--border-subtle)]';
          const borderBottomClass =
            r === 8
              ? ''
              : r === 2 || r === 5
                ? 'border-b-2 border-b-[var(--ink-muted)]/55'
                : 'border-b border-b-[var(--border-subtle)]';

          let bgClass = 'bg-[var(--surface)]';
          if (isSelected) {
            bgClass = 'bg-[var(--accent)]/20';
          } else if (isMistake) {
            bgClass = 'bg-red-500/12 dark:bg-red-500/18';
          } else if (isSameDigit) {
            bgClass = 'bg-[var(--accent)]/12';
          } else if (isPeer) {
            bgClass = 'bg-[var(--surface-muted)]/85';
          }

          let textClass = 'text-[var(--accent)] font-medium';
          if (isMistake) {
            textClass = 'text-red-600 dark:text-red-400 font-semibold';
          } else if (isLocked) {
            textClass = 'text-[var(--ink)] font-semibold';
          }

          const ariaValue = isLocked
            ? `given ${val}`
            : val !== 0
              ? `${val}${isMistake ? ', incorrect' : ''}`
              : cellNotes.length > 0
                ? `notes ${cellNotes.join(' ')}`
                : 'empty';

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              onClick={() => onSelectCell(idx)}
              aria-selected={isSelected}
              aria-label={`Row ${r + 1}, Column ${c + 1}, ${ariaValue}`}
              className={`relative flex items-center justify-center transition-colors duration-75 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${bgClass} ${borderRightClass} ${borderBottomClass} ${
                isSelected ? 'ring-2 ring-inset ring-[var(--accent)] z-[1]' : ''
              }`}
            >
              {val !== 0 ? (
                <>
                  <span
                    className={`font-mono tabular-nums leading-none text-[clamp(1.1rem,4.6vw,1.7rem)] ${textClass}`}
                  >
                    {val}
                  </span>
                  {isMistake && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-red-600 dark:bg-red-400"
                    />
                  )}
                </>
              ) : cellNotes.length > 0 ? (
                <div
                  aria-hidden="true"
                  className="grid h-full w-full grid-cols-3 grid-rows-3 p-[2px]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
                    const active = cellNotes.includes(n);
                    const highlightNote = active && selectedValue === n;
                    return (
                      <span
                        key={n}
                        className={`flex items-center justify-center font-mono leading-none tabular-nums text-[clamp(0.42rem,1.55vw,0.64rem)] ${
                          active
                            ? highlightNote
                              ? 'font-semibold text-[var(--accent)]'
                              : 'text-[var(--ink-muted)]'
                            : 'opacity-0'
                        }`}
                      >
                        {n}
                      </span>
                    );
                  })}
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      {isPaused && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[var(--surface)] p-6 text-center">
          <p className="text-lg font-bold tracking-tight text-[var(--ink)]">
            Game paused
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            The board is hidden while the timer is paused.
          </p>
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Play className="h-4 w-4" strokeWidth={2.2} />
            <span>Resume</span>
          </button>
        </div>
      )}
    </div>
  );
}
