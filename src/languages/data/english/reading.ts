import type { ReadingCollection } from '../../types';
import { ENGLISH_LEXICON_A } from './readingLexiconA';
import { ENGLISH_LEXICON_B } from './readingLexiconB';
import { ENGLISH_STORIES } from './readingStories';

export const ENGLISH_READING: ReadingCollection = {
  stories: ENGLISH_STORIES,
  lexicon: {
    ...ENGLISH_LEXICON_A,
    ...ENGLISH_LEXICON_B,
  },
};
