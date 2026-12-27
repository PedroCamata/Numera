import type { LanguageDefinition } from './types';

/**
 * Central language registry.
 * To add another language to Numera:
 * 1. Create a dataset module under src/languages/data/<id>/words.ts returning VocabWord[]
 * 2. Append one entry below.
 * The Languages hub, hash routing (#/languages/<id>), spaced-repetition engine,
 * 50-word packs, flashcards, audio, searchable word list, and Records tab
 * all wire up automatically.
 */
export const LANGUAGES: LanguageDefinition[] = [
  {
    id: 'english',
    route: 'english',
    name: 'English',
    nativeName: 'English',
    shortCode: 'EN',
    scriptGlyph: 'A',
    speechLang: 'en-US',
    description:
      'Build everyday fluency with the 1,000 most used English words, stress pronunciation guides, plain-English meanings, grammar tables, A0–B1 reading stories, and spoken audio.',
    wordCount: 1000,
    packSize: 50,
    storageKey: 'numera_lang_en_srs_v1',
    readingStorageKey: 'numera_lang_en_reading_v1',
    loadWords: () =>
      import('./data/english/words').then((m) => m.ENGLISH_WORDS),
    loadGrammar: () =>
      import('./data/english/grammar').then((m) => m.ENGLISH_GRAMMAR),
    loadReading: () =>
      import('./data/english/reading').then((m) => m.ENGLISH_READING),
  },
  {
    id: 'italian',
    route: 'italian',
    name: 'Italian',
    nativeName: 'Italiano',
    shortCode: 'IT',
    scriptGlyph: 'À',
    speechLang: 'it-IT',
    description:
      'Build everyday fluency with the 1,000 most used Italian words, stress pronunciation guides, grammar tables, A0–B1 reading stories, and spoken audio.',
    wordCount: 1000,
    packSize: 50,
    storageKey: 'numera_lang_it_srs_v1',
    readingStorageKey: 'numera_lang_it_reading_v1',
    loadWords: () =>
      import('./data/italian/words').then((m) => m.ITALIAN_WORDS),
    loadGrammar: () =>
      import('./data/italian/grammar').then((m) => m.ITALIAN_GRAMMAR),
    loadReading: () =>
      import('./data/italian/reading').then((m) => m.ITALIAN_READING),
  },
  {
    id: 'portuguese',
    route: 'portuguese',
    name: 'Portuguese (Brazil)',
    nativeName: 'Português',
    shortCode: 'PT',
    scriptGlyph: 'Ã',
    speechLang: 'pt-BR',
    description:
      'Build everyday fluency with the 1,000 most used Brazilian Portuguese words, stress pronunciation guides, grammar tables, A0–B1 reading stories, and spoken audio.',
    wordCount: 1000,
    packSize: 50,
    storageKey: 'numera_lang_pt_br_srs_v1',
    readingStorageKey: 'numera_lang_pt_br_reading_v1',
    loadWords: () =>
      import('./data/portuguese/words').then((m) => m.PORTUGUESE_WORDS),
    loadGrammar: () =>
      import('./data/portuguese/grammar').then((m) => m.PORTUGUESE_GRAMMAR),
    loadReading: () =>
      import('./data/portuguese/reading').then((m) => m.PORTUGUESE_READING),
  },
  {
    id: 'russian',
    route: 'russian',
    name: 'Russian',
    nativeName: 'Русский',
    shortCode: 'RU',
    scriptGlyph: 'Я',
    speechLang: 'ru-RU',
    description:
      'Build everyday fluency with the 1,000 most used Russian words, Latin pronunciation guides, spoken audio, and spaced repetition.',
    wordCount: 1000,
    packSize: 50,
    storageKey: 'numera_lang_ru_srs_v1',
    readingStorageKey: 'numera_lang_ru_reading_v1',
    loadWords: () =>
      import('./data/russian/words').then((m) => m.RUSSIAN_WORDS),
    loadGrammar: () =>
      import('./data/russian/grammar').then((m) => m.RUSSIAN_GRAMMAR),
    loadReading: () =>
      import('./data/russian/reading').then((m) => m.RUSSIAN_READING),
  },
];

export function findLanguageById(id: string): LanguageDefinition | undefined {
  return LANGUAGES.find((l) => l.id === id || l.route === id);
}
