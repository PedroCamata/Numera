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
