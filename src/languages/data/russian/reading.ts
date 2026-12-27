import type { ReadingCollection } from '../../types';
import { READING_LEXICON_A } from './readingLexiconA';
import { READING_LEXICON_B } from './readingLexiconB';
import { RUSSIAN_STORIES } from './readingStories';

export const RUSSIAN_READING: ReadingCollection = {
  stories: RUSSIAN_STORIES,
  lexicon: {
    ...READING_LEXICON_A,
    ...READING_LEXICON_B,
  },
};
