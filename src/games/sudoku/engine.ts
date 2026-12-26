import type { SudokuDifficulty, SudokuDifficultyConfig, SudokuSession } from './types';

export const SUDOKU_MAX_MISTAKES = 3;
export const SUDOKU_MAX_HINTS = 3;

export const SUDOKU_DIFFICULTIES: SudokuDifficultyConfig[] = [
  {
    id: 'easy',
    name: 'Easy',
    subtitle: 'Generous starting clues for relaxed pattern spotting.',
    clues: 38,
    multiplier: 1.0,
  },
  {
    id: 'medium',
    name: 'Medium',
    subtitle: 'Balanced deductions with light note-taking.',
    clues: 31,
    multiplier: 1.4,
  },
  {
    id: 'hard',
    name: 'Hard',
    subtitle: 'Sparse clues rewarding careful candidate elimination.',
    clues: 26,
    multiplier: 1.9,
  },
  {
    id: 'expert',
    name: 'Expert',
    subtitle: 'Deep logical chains with minimal starting anchors.',
    clues: 22,
    multiplier: 2.5,
  },
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getRow(idx: number): number {
  return Math.floor(idx / 9);
}

export function getCol(idx: number): number {
  return idx % 9;
}

export function getBox(idx: number): number {
  return Math.floor(getRow(idx) / 3) * 3 + Math.floor(getCol(idx) / 3);
}

export function getPeers(idx: number): number[] {
  const row = getRow(idx);
  const col = getCol(idx);
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  const peers = new Set<number>();

  for (let c = 0; c < 9; c += 1) peers.add(row * 9 + c);
  for (let r = 0; r < 9; r += 1) peers.add(r * 9 + col);
  for (let r = boxRow; r < boxRow + 3; r += 1) {
    for (let c = boxCol; c < boxCol + 3; c += 1) {
      peers.add(r * 9 + c);
    }
  }
  peers.delete(idx);
  return Array.from(peers);
}

const PEER_CACHE: number[][] = Array.from({ length: 81 }, (_, i) => getPeers(i));

function isValidPlacement(board: number[], idx: number, num: number): boolean {
  const row = getRow(idx);
  const col = getCol(idx);
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let c = 0; c < 9; c += 1) {
    if (board[row * 9 + c] === num) return false;
  }
  for (let r = 0; r < 9; r += 1) {
    if (board[r * 9 + col] === num) return false;
  }
  for (let r = boxRow; r < boxRow + 3; r += 1) {
    for (let c = boxCol; c < boxCol + 3; c += 1) {
      if (board[r * 9 + c] === num) return false;
    }
  }
  return true;
}

function fillBoard(board: number[]): boolean {
  // Find empty cell with fewest valid candidates (MRV heuristic) for speed
  let bestIdx = -1;
  let bestCandidates: number[] = [];

  for (let i = 0; i < 81; i += 1) {
    if (board[i] !== 0) continue;
    const candidates: number[] = [];
    for (let n = 1; n <= 9; n += 1) {
      if (isValidPlacement(board, i, n)) candidates.push(n);
    }
    if (candidates.length === 0) return false;
    if (bestIdx === -1 || candidates.length < bestCandidates.length) {
      bestIdx = i;
      bestCandidates = candidates;
      if (candidates.length === 1) break;
    }
  }

  if (bestIdx === -1) return true;

  for (const n of shuffle(bestCandidates)) {
    board[bestIdx] = n;
    if (fillBoard(board)) return true;
    board[bestIdx] = 0;
  }
  return false;
}

function countSolutions(board: number[], limit = 2): number {
  let bestIdx = -1;
  let bestCandidates: number[] = [];

  for (let i = 0; i < 81; i += 1) {
    if (board[i] !== 0) continue;
    const candidates: number[] = [];
    for (let n = 1; n <= 9; n += 1) {
      if (isValidPlacement(board, i, n)) candidates.push(n);
    }
    if (candidates.length === 0) return 0;
    if (bestIdx === -1 || candidates.length < bestCandidates.length) {
      bestIdx = i;
      bestCandidates = candidates;
      if (candidates.length === 1) break;
    }
  }

  if (bestIdx === -1) return 1;

  let count = 0;
  for (const n of bestCandidates) {
    board[bestIdx] = n;
    count += countSolutions(board, limit);
    board[bestIdx] = 0;
    if (count >= limit) return count;
  }
  return count;
}

export function generateSudokuSession(difficulty: SudokuDifficulty): SudokuSession {
  const config =
    SUDOKU_DIFFICULTIES.find((d) => d.id === difficulty) ??
    SUDOKU_DIFFICULTIES[0];

  const solution = Array<number>(81).fill(0);
  fillBoard(solution);

  const puzzle = [...solution];
  const targetRemove = 81 - config.clues;
  let removed = 0;

  // Symmetric cell-pair removal for balanced aesthetic puzzles while verifying uniqueness
  const halfIndices = shuffle(Array.from({ length: 41 }, (_, i) => i));
  let guard = 0;

  for (const i of halfIndices) {
    if (removed >= targetRemove) break;
    const mirror = 80 - i;
    const candidates = i === mirror ? [i] : [i, mirror];
    if (removed + candidates.length > targetRemove && candidates.length === 2) {
      continue;
    }

    const saved = candidates.map((idx) => puzzle[idx]);
    if (saved.some((v) => v === 0)) continue;

    for (const idx of candidates) puzzle[idx] = 0;

    guard += 1;
    const checkCopy = [...puzzle];
    if (countSolutions(checkCopy, 2) === 1) {
      removed += candidates.length;
    } else {
      candidates.forEach((idx, k) => {
        puzzle[idx] = saved[k];
      });
    }

    if (guard > 160) break;
  }

  // Fill any remaining removals greedily if symmetry couldn't hit exact target
  if (removed < targetRemove) {
    const remaining = shuffle(
      puzzle
        .map((v, idx) => (v !== 0 ? idx : -1))
        .filter((idx) => idx !== -1)
    );
    let checks = 0;
    for (const idx of remaining) {
      if (removed >= targetRemove || checks > 240) break;
      const saved = puzzle[idx];
      puzzle[idx] = 0;
      checks += 1;
      if (countSolutions([...puzzle], 2) === 1) {
        removed += 1;
      } else {
        puzzle[idx] = saved;
      }
    }
  }

  return {
    id: `sdk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    difficulty,
    initialBoard: puzzle,
    solution,
    values: [...puzzle],
    notes: Array.from({ length: 81 }, () => []),
    locked: puzzle.map((v) => v !== 0),
    mistakes: 0,
    hintsLeft: SUDOKU_MAX_HINTS,
    hintsUsed: 0,
    elapsedMs: 0,
    status: 'playing',
    undoStack: [],
    updatedAt: Date.now(),
  };
}

export function clearPeerNotes(
  notes: number[][],
  placedIdx: number,
  digit: number
): number[][] {
  const peerSet = new Set(PEER_CACHE[placedIdx]);
  return notes.map((cellNotes, idx) => {
    if (idx === placedIdx) return [];
    if (peerSet.has(idx) && cellNotes.includes(digit)) {
      return cellNotes.filter((n) => n !== digit);
    }
    return cellNotes;
  });
}

export function countRemainingDigits(values: number[], solution: number[]): number[] {
  const counts = Array<number>(10).fill(9);
  for (let i = 0; i < 81; i += 1) {
    const val = values[i];
    if (val >= 1 && val <= 9 && val === solution[i]) {
      counts[val] = Math.max(0, counts[val] - 1);
    }
  }
  return counts;
}

export function isPuzzleSolved(values: number[], solution: number[]): boolean {
  for (let i = 0; i < 81; i += 1) {
    if (values[i] !== solution[i]) return false;
  }
  return true;
}

export function calculateSudokuScore(
  config: SudokuDifficultyConfig,
  elapsedMs: number,
  mistakes: number,
  hintsUsed: number
): number {
  const base = 1000 * config.multiplier;
  const parSeconds =
    config.id === 'easy'
      ? 240
      : config.id === 'medium'
        ? 420
        : config.id === 'hard'
          ? 660
          : 900;
  const elapsedSeconds = Math.max(10, elapsedMs / 1000);
  const speedRatio = Math.max(
    0,
    Math.min(1, (parSeconds * 2 - elapsedSeconds) / (parSeconds * 2))
  );
  const speedBonus = 450 * config.multiplier * speedRatio;
  const mistakePenalty = mistakes * 160;
  const hintPenalty = hintsUsed * 140;

  return Math.max(
    Math.round(250 * config.multiplier),
    Math.round(base + speedBonus - mistakePenalty - hintPenalty)
  );
}
