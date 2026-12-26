import { LEVELS } from '../game/levels';
import { loadRecords } from '../game/storage';
import { MemoryGame } from './memory/MemoryGame';
import { MemoryRecords } from './memory/MemoryRecords';
import { SUDOKU_DIFFICULTIES } from './sudoku/engine';
import { loadSavedSudokuSession, loadSudokuRecords } from './sudoku/storage';
import { SudokuGame } from './sudoku/SudokuGame';
import { SudokuRecords } from './sudoku/SudokuRecords';
import type { GameDefinition } from './types';

function MemoryEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="14" height="14" rx="4" fill="currentColor" opacity="0.92" />
      <rect x="22" y="4" width="14" height="14" rx="4" fill="currentColor" opacity="0.2" />
      <rect x="4" y="22" width="14" height="14" rx="4" fill="currentColor" opacity="0.2" />
      <rect x="22" y="22" width="14" height="14" rx="4" fill="var(--accent)" />
    </svg>
  );
}

function SudokuEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="32"
        height="32"
        rx="6"
        stroke="currentColor"
        strokeWidth="2.2"
        opacity="0.7"
      />
      <line x1="14.66" y1="4" x2="14.66" y2="36" stroke="currentColor" strokeWidth="1.8" opacity="0.35" />
      <line x1="25.33" y1="4" x2="25.33" y2="36" stroke="currentColor" strokeWidth="1.8" opacity="0.35" />
      <line x1="4" y1="14.66" x2="36" y2="14.66" stroke="currentColor" strokeWidth="1.8" opacity="0.35" />
      <line x1="4" y1="25.33" x2="36" y2="25.33" stroke="currentColor" strokeWidth="1.8" opacity="0.35" />
      <rect x="16.5" y="16.5" width="7" height="7" rx="1.5" fill="var(--accent)" />
      <circle cx="9.3" cy="9.3" r="2.2" fill="currentColor" opacity="0.85" />
      <circle cx="30.7" cy="30.7" r="2.2" fill="currentColor" opacity="0.85" />
    </svg>
  );
}

/**
 * Central game registry.
 * To add a new game to Numera, create a self-contained folder under src/games/<id>/
 * implementing GameModuleProps and GameRecordsProps, then append an entry here.
 */
export const GAMES: GameDefinition[] = [
  {
    id: 'memory',
    route: 'memory',
    name: 'Number Memory',
    tagline:
      'Memorize every tile during a 10-second opening reveal, then match identical pairs as grids expand and digits grow closer.',
    metaLabel: '6 levels · 10s peek',
    Component: MemoryGame,
    RecordsComponent: MemoryRecords,
    IconComponent: MemoryEmblem,
    getSummary: () => {
      const records = loadRecords();
      const cleared = LEVELS.filter((l) => Boolean(records[l.id])).length;
      const best = LEVELS.reduce(
        (max, l) => Math.max(max, records[l.id]?.bestScore ?? 0),
        0
      );
      return {
        progressLabel: `${cleared}/${LEVELS.length} levels cleared`,
        secondaryLabel: best > 0 ? `Top score ${best.toLocaleString()}` : undefined,
      };
    },
  },
  {
    id: 'sudoku',
    route: 'sudoku',
    name: 'Sudoku',
    tagline:
      'Classic 9×9 logic puzzles with guaranteed unique solutions, pencil notes, undo, smart hints, and a 3-mistake limit.',
    metaLabel: '4 difficulties · notes & hints',
    Component: SudokuGame,
    RecordsComponent: SudokuRecords,
    IconComponent: SudokuEmblem,
    getSummary: () => {
      const records = loadSudokuRecords();
      const saved = loadSavedSudokuSession();
      const solvedTotal = SUDOKU_DIFFICULTIES.reduce(
        (sum, d) => sum + (records[d.id]?.solvedCount ?? 0),
        0
      );
      const cleared = SUDOKU_DIFFICULTIES.filter((d) =>
        Boolean(records[d.id])
      ).length;
      return {
        progressLabel:
          solvedTotal > 0
            ? `${cleared}/${SUDOKU_DIFFICULTIES.length} tiers · ${solvedTotal} solved`
            : `0/${SUDOKU_DIFFICULTIES.length} tiers cleared`,
        secondaryLabel: saved ? `Resume ${saved.difficulty}` : undefined,
      };
    },
  },
];

export function findGameById(id: string): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id || g.route === id);
}
