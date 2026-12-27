import type { ReadingCollection } from '../../types';
import { ITALIAN_LEXICON_A } from './readingLexiconA';
import { ITALIAN_LEXICON_B } from './readingLexiconB';
import { ITALIAN_STORIES } from './readingStories';

export const ITALIAN_READING: ReadingCollection = {
  stories: ITALIAN_STORIES,
  lexicon: {
    ...ITALIAN_LEXICON_A,
    ...ITALIAN_LEXICON_B,
  },
};
