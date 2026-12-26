import { Check } from 'lucide-react';
import type { Tile } from '../game/types';

interface TileCardProps {
  tile: Tile;
  index: number;
  cols: number;
  isPeeking: boolean;
  isMismatched: boolean;
  isSelected: boolean;
  disabled: boolean;
  onSelect: (index: number) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

function getNumeralSizeClass(digitLength: number, cols: number): string {
  if (digitLength >= 4) {
    return cols >= 6
      ? 'text-[clamp(1.05rem,2.4vw,1.65rem)] tracking-tight'
      : 'text-[clamp(1.2rem,2.8vw,1.85rem)] tracking-tight';
  }
  if (digitLength === 3) {
    return cols >= 6
      ? 'text-[clamp(1.25rem,2.9vw,2rem)] tracking-tight'
      : 'text-[clamp(1.4rem,3.2vw,2.2rem)] tracking-tight';
  }
  return cols >= 5
    ? 'text-[clamp(1.5rem,3.4vw,2.35rem)]'
    : 'text-[clamp(1.65rem,4vw,2.75rem)]';
}

export function TileCard({
  tile,
  index,
  cols,
  isPeeking,
  isMismatched,
  isSelected,
  disabled,
  onSelect,
  buttonRef,
}: TileCardProps) {
  const isMatched = tile.status === 'matched';
  const isFaceUp = isPeeking || tile.status === 'revealed' || isMatched;
  const numeralSizeClass = getNumeralSizeClass(tile.value.length, cols);

  const label = isFaceUp
    ? `Tile ${index + 1}, number ${tile.value}${isMatched ? ', matched' : ''}`
    : `Tile ${index + 1}, face down`;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => onSelect(index)}
      disabled={disabled}
      aria-label={label}
      aria-pressed={isFaceUp && !isPeeking}
      className={`tile-button tile-scene group relative aspect-square w-full min-h-[48px] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] transition-transform duration-150 ${
        disabled ? 'cursor-default' : 'cursor-pointer'
      } ${isMatched ? 'animate-match-settle' : ''}`}
    >
      <div className={`tile-inner rounded-2xl ${isFaceUp ? 'is-flipped' : ''}`}>
        {/* Face-down back */}
        <div
          aria-hidden="true"
          className="tile-face tile-back tile-back-surface tile-elevation flex items-center justify-center border border-[var(--border-subtle)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--tile-back-pattern)] transition-transform duration-150 group-hover:scale-125" />
        </div>

        {/* Face-up number */}
        <div
          aria-hidden="true"
          className={`tile-face tile-front flex items-center justify-center border ${
            isMatched
              ? 'tile-elevation-matched bg-[var(--match-surface)] border-[var(--match-border)] text-[var(--match)]'
              : isMismatched
                ? 'tile-elevation bg-[var(--surface)] border-[var(--mismatch-border)] text-[var(--mismatch)]'
                : isSelected
                  ? 'tile-elevation bg-[var(--surface)] border-[var(--accent)] text-[var(--ink)]'
                  : 'tile-elevation bg-[var(--surface)] border-[var(--border-subtle)] text-[var(--ink)]'
          }`}
        >
          {isMatched && (
            <span className="absolute right-2 top-2 text-[var(--match)]">
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.5} />
            </span>
          )}
          <span
            className={`font-mono font-semibold tabular-nums leading-none select-none ${numeralSizeClass}`}
          >
            {tile.value}
          </span>
        </div>
      </div>
    </button>
  );
}
