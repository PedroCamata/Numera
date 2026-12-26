import { useEffect, useRef } from 'react';
import { ArrowLeft, EyeOff, RotateCcw } from 'lucide-react';
import { PEEK_DURATION_MS, formatTime } from '../game/levels';
import type { GamePhase, LevelConfig, Tile } from '../game/types';
import { TileCard } from './TileCard';

interface GameBoardProps {
  level: LevelConfig;
  tiles: Tile[];
  phase: GamePhase;
  peekRemainingMs: number;
  elapsedMs: number;
  moves: number;
  matchedPairs: number;
  selectedIndices: number[];
  isMismatchPair: boolean;
  onTileSelect: (index: number) => void;
  onSkipPeek: () => void;
  onRestart: () => void;
  onBackToLevels: () => void;
}

function getBoardMaxWidthClass(cols: number, rows: number): string {
  if (cols === 4 && rows === 3) return 'max-w-[540px]';
  if (cols === 4 && rows === 4) return 'max-w-[490px]';
  if (cols === 5 && rows === 4) return 'max-w-[590px]';
  if (cols === 6 && rows === 4) return 'max-w-[680px]';
  return 'max-w-[630px]';
}

function getGridColumnsClass(cols: number): string {
  if (cols === 4) return 'grid-cols-4';
  if (cols === 5) return 'grid-cols-4 sm:grid-cols-5';
  return 'grid-cols-4 sm:grid-cols-6';
}

export function GameBoard({
  level,
  tiles,
  phase,
  peekRemainingMs,
  elapsedMs,
  moves,
  matchedPairs,
  selectedIndices,
  isMismatchPair,
  onTileSelect,
  onSkipPeek,
  onRestart,
  onBackToLevels,
}: GameBoardProps) {
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isPeeking = phase === 'PEEKING';
  const peekPercent = Math.max(
    0,
    Math.min(100, (peekRemainingMs / PEEK_DURATION_MS) * 100)
  );
  const peekSecondsDisplay = Math.ceil(peekRemainingMs / 1000);

  useEffect(() => {
    tileRefs.current = tileRefs.current.slice(0, tiles.length);
  }, [tiles.length]);

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const activeEl = document.activeElement as HTMLButtonElement | null;
    if (!activeEl) return;
    const currentIndex = tileRefs.current.indexOf(activeEl);
    if (currentIndex === -1) return;

    const cols = level.cols;
    let nextIndex = -1;

    if (e.key === 'ArrowRight') nextIndex = currentIndex + 1;
    else if (e.key === 'ArrowLeft') nextIndex = currentIndex - 1;
    else if (e.key === 'ArrowDown') nextIndex = currentIndex + cols;
    else if (e.key === 'ArrowUp') nextIndex = currentIndex - cols;

    if (nextIndex >= 0 && nextIndex < tiles.length) {
      e.preventDefault();
      tileRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 py-5 sm:px-6 sm:py-7">
      {/* Unobtrusive Top HUD */}
      <div className="mb-4 flex w-full max-w-[740px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLevels}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>Levels</span>
          </button>
          <span className="h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          <div className="text-sm font-semibold text-[var(--ink)] whitespace-nowrap">
            Level {level.id} · {level.name}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div
            aria-live="polite"
            className="flex items-center gap-2.5 text-sm text-[var(--ink-secondary)] font-mono tabular-nums"
          >
            <span>
              <strong className="font-semibold text-[var(--ink)]">{moves}</strong>{' '}
              <span className="font-sans text-xs text-[var(--ink-muted)]">moves</span>
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[var(--ink)]">
                {matchedPairs}/{level.pairs}
              </strong>{' '}
              <span className="font-sans text-xs text-[var(--ink-muted)]">pairs</span>
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span className="font-semibold text-[var(--ink)]">
              {formatTime(elapsedMs)}
            </span>
          </div>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart level"
            title="Restart level (R)"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink-muted)]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Reserved-height Peek / Status Strip (prevents vertical layout shift) */}
      <div className="mb-5 flex min-h-[52px] w-full max-w-[740px] flex-col justify-center">
        {isPeeking ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold text-[var(--ink)]">
                  Memorize the board
                </span>
                <span
                  className="font-mono text-sm font-semibold text-[var(--accent)] tabular-nums"
                  aria-live="polite"
                >
                  {peekSecondsDisplay}s
                </span>
              </div>

              <button
                type="button"
                onClick={onSkipPeek}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                <EyeOff className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Skip Peek</span>
              </button>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-75 ease-linear"
                style={{ width: `${peekPercent}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between px-1 text-xs text-[var(--ink-muted)]">
            <span>
              {phase === 'COMPLETE'
                ? 'All pairs matched.'
                : isMismatchPair
                  ? 'Not a match — remember those positions.'
                  : 'Select two matching numbers.'}
            </span>
            <span className="hidden sm:inline font-mono tabular-nums">
              {level.sampleLabel}
            </span>
          </div>
        )}
      </div>

      {/* Centered Responsive Tile Grid */}
      <div
        onKeyDown={handleGridKeyDown}
        role="grid"
        aria-label={`${level.name} memory grid, ${level.cols} by ${level.rows}`}
        className={`grid w-full gap-2.5 sm:gap-3.5 pb-4 ${getGridColumnsClass(
          level.cols
        )} ${getBoardMaxWidthClass(level.cols, level.rows)}`}
      >
        {tiles.map((tile, index) => {
          const isSelected = selectedIndices.includes(index);
          const isMismatched = isMismatchPair && isSelected;
          const tileDisabled =
            phase !== 'PLAYING' || tile.status !== 'hidden';

          return (
            <TileCard
              key={tile.id}
              tile={tile}
              index={index}
              cols={level.cols}
              isPeeking={isPeeking}
              isMismatched={isMismatched}
              isSelected={isSelected}
              disabled={tileDisabled}
              onSelect={onTileSelect}
              buttonRef={(el) => {
                tileRefs.current[index] = el;
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
