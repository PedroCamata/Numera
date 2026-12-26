export type ThemeMode = 'light' | 'dark';

export type ActiveView = 'levels' | 'game' | 'records';

export type GamePhase = 'PEEKING' | 'PLAYING' | 'RESOLVING' | 'COMPLETE';

export type DifficultyStrategy =
  | 'distinct'
  | 'transposed'
  | 'mixed'
  | 'lookalike'
  | 'mastery';

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  cols: number;
  rows: number;
  pairs: number;
  multiplier: number;
  strategy: DifficultyStrategy;
  sampleLabel: string;
}

export interface Tile {
  id: string;
  value: string;
  status: 'hidden' | 'revealed' | 'matched';
}

export interface LevelRecord {
  bestScore: number;
  bestMoves: number;
  bestTimeMs: number;
  completions: number;
}

export type RecordsMap = Record<number, LevelRecord>;

export interface CompletionSummaryData {
  level: LevelConfig;
  score: number;
  moves: number;
  timeMs: number;
  accuracy: number;
  previousRecord: LevelRecord | null;
  newBestScore: boolean;
  newBestMoves: boolean;
  newBestTime: boolean;
}
