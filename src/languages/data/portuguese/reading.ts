import type { ReadingCollection } from '../../types';
import { PORTUGUESE_LEXICON_A } from './readingLexiconA';
import { PORTUGUESE_LEXICON_B } from './readingLexiconB';
import { PORTUGUESE_STORIES } from './readingStories';

export const PORTUGUESE_READING: ReadingCollection = {
  stories: PORTUGUESE_STORIES,
  lexicon: {
    ...PORTUGUESE_LEXICON_A,
    ...PORTUGUESE_LEXICON_B,
  },
};
