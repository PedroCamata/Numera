import type { VocabWord, WordTuple } from '../../types';
import { ENGLISH_PART_1 } from './part1';
import { ENGLISH_PART_2 } from './part2';
import { ENGLISH_PART_3 } from './part3';
import { ENGLISH_PART_4 } from './part4';

const ALL_TUPLES: WordTuple[] = [
  ...ENGLISH_PART_1,
  ...ENGLISH_PART_2,
  ...ENGLISH_PART_3,
  ...ENGLISH_PART_4,
];

export const ENGLISH_WORDS: VocabWord[] = ALL_TUPLES.map(
  ([word, translit, meaning, pos], index) => ({
    id: index + 1,
    rank: index + 1,
    word,
    translit,
    meaning,
    pos,
  })
);
