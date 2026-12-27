export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adj'
  | 'adv'
  | 'prep'
  | 'conj'
  | 'pron'
  | 'num'
  | 'part'
  | 'interj'
  | 'phrase';

export type WordTuple = [string, string, string, PartOfSpeech];

export interface VocabWord {
  id: number;
  rank: number;
  word: string;
  translit: string;
  meaning: string;
  pos: PartOfSpeech;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export type WordStatus = 'new' | 'learning' | 'mastered';

export type StudyDirection = 'native-to-en' | 'en-to-native';

export interface SrsCardState {
  reps: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lapses: number;
  lastReviewedAt: number;
}

export interface SrsProgressStore {
  cards: Record<number, SrsCardState>;
  totalReviews: number;
  lastStudiedAt: number | null;
}

export interface DeckStats {
  total: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  dueCount: number;
  totalReviews: number;
}

export interface GrammarCellData {
  text: string;
  /** Optional suffix inside `text` to highlight in the accent color (e.g. "а", "ом") */
  stem?: string;
  ending?: string;
  translit?: string;
  meaning?: string;
  speak?: string;
}

export type GrammarCell = string | GrammarCellData;

export interface GrammarRow {
  label: string;
  cells: GrammarCell[];
}

export interface GrammarTable {
  id: string;
  title: string;
  note?: string;
  columns: string[];
  rows: GrammarRow[];
}

export interface GrammarSection {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  tables: GrammarTable[];
}

export type ReadingLevel = 'A0' | 'A1' | 'A2' | 'B1';

export interface ReadingWordInfo {
  meaning: string;
  translit: string;
  note: string;
}

export interface ReadingStory {
  id: string;
  level: ReadingLevel;
  title: string;
  titleEn: string;
  summary: string;
  paragraphs: string[];
  englishParagraphs: string[];
  /** Optional story-specific overrides keyed by lowercase normalized word */
  overrides?: Record<string, ReadingWordInfo>;
}

export interface ReadingCollection {
  stories: ReadingStory[];
  lexicon: Record<string, ReadingWordInfo>;
}

export interface LanguageDefinition {
  id: string;
  route: string;
  name: string;
  nativeName: string;
  shortCode: string;
  scriptGlyph: string;
  speechLang: string;
  description: string;
  wordCount: number;
  packSize: number;
  storageKey: string;
  readingStorageKey?: string;
  loadWords: () => Promise<VocabWord[]>;
  loadGrammar?: () => Promise<GrammarSection[]>;
  loadReading?: () => Promise<ReadingCollection>;
}
