import type {
  SudokuDifficulty,
  SudokuRecord,
  SudokuRecordsMap,
  SudokuSession,
} from './types';

const RECORDS_KEY = 'numera_sudoku_records_v1';
const SAVED_SESSION_KEY = 'numera_sudoku_saved_v1';

const VALID_DIFFICULTIES = new Set<SudokuDifficulty>([
  'easy',
  'medium',
  'hard',
  'expert',
]);

export function loadSudokuRecords(): SudokuRecordsMap {
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const clean: SudokuRecordsMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!VALID_DIFFICULTIES.has(key as SudokuDifficulty)) continue;
      if (!value || typeof value !== 'object') continue;
      const rec = value as Partial<SudokuRecord>;
      if (
        typeof rec.bestScore === 'number' &&
        typeof rec.bestTimeMs === 'number' &&
        typeof rec.fewestMistakes === 'number' &&
        typeof rec.solvedCount === 'number'
      ) {
        clean[key as SudokuDifficulty] = {
          bestScore: rec.bestScore,
          bestTimeMs: rec.bestTimeMs,
          fewestMistakes: rec.fewestMistakes,
          solvedCount: rec.solvedCount,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveSudokuRecords(records: SudokuRecordsMap): void {
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
}

export function clearSudokuRecords(): void {
  try {
    window.localStorage.removeItem(RECORDS_KEY);
  } catch {
    // Ignore
  }
}

export function loadSavedSudokuSession(): SudokuSession | null {
  try {
    const raw = window.localStorage.getItem(SAVED_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SudokuSession>;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      !VALID_DIFFICULTIES.has(parsed.difficulty as SudokuDifficulty) ||
      !Array.isArray(parsed.initialBoard) ||
      parsed.initialBoard.length !== 81 ||
      !Array.isArray(parsed.solution) ||
      parsed.solution.length !== 81 ||
      !Array.isArray(parsed.values) ||
      parsed.values.length !== 81 ||
      !Array.isArray(parsed.notes) ||
      parsed.notes.length !== 81 ||
      !Array.isArray(parsed.locked) ||
      parsed.locked.length !== 81 ||
      (parsed.status !== 'playing' && parsed.status !== 'paused')
    ) {
      return null;
    }
    return {
      id: parsed.id,
      difficulty: parsed.difficulty as SudokuDifficulty,
      initialBoard: parsed.initialBoard,
      solution: parsed.solution,
      values: parsed.values,
      notes: parsed.notes,
      locked: parsed.locked,
      mistakes: typeof parsed.mistakes === 'number' ? parsed.mistakes : 0,
      hintsLeft: typeof parsed.hintsLeft === 'number' ? parsed.hintsLeft : 3,
      hintsUsed: typeof parsed.hintsUsed === 'number' ? parsed.hintsUsed : 0,
      elapsedMs: typeof parsed.elapsedMs === 'number' ? parsed.elapsedMs : 0,
      status: 'playing',
      undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack : [],
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveSudokuSession(session: SudokuSession): void {
  try {
    if (session.status === 'won' || session.status === 'lost') {
      window.localStorage.removeItem(SAVED_SESSION_KEY);
      return;
    }
    // Trim undo stack to keep localStorage payload lean
    const slim: SudokuSession = {
      ...session,
      undoStack: session.undoStack.slice(-25),
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(SAVED_SESSION_KEY, JSON.stringify(slim));
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedSudokuSession(): void {
  try {
    window.localStorage.removeItem(SAVED_SESSION_KEY);
  } catch {
    // Ignore
  }
}
