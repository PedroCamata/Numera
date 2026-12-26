export type SudokuDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface SudokuDifficultyConfig {
  id: SudokuDifficulty;
  name: string;
  subtitle: string;
  clues: number;
  multiplier: number;
}

export type SudokuStatus = 'playing' | 'paused' | 'won' | 'lost';

export interface SudokuUndoEntry {
  values: number[];
  notes: number[][];
}

export interface SudokuSession {
  id: string;
  difficulty: SudokuDifficulty;
  initialBoard: number[];
  solution: number[];
  values: number[];
  notes: number[][];
  locked: boolean[];
  mistakes: number;
  hintsLeft: number;
  hintsUsed: number;
  elapsedMs: number;
  status: SudokuStatus;
  undoStack: SudokuUndoEntry[];
  updatedAt: number;
}

export interface SudokuRecord {
  bestScore: number;
  bestTimeMs: number;
  fewestMistakes: number;
  solvedCount: number;
}

export type SudokuRecordsMap = Partial<Record<SudokuDifficulty, SudokuRecord>>;

export interface SudokuCompletionData {
  difficulty: SudokuDifficultyConfig;
  won: boolean;
  score: number;
  timeMs: number;
  mistakes: number;
  hintsUsed: number;
  previousRecord: SudokuRecord | null;
  newBestScore: boolean;
  newBestTime: boolean;
  newBestMistakes: boolean;
}
