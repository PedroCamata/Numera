import type { VocabWord, WordTuple } from '../../types';
import { ITALIAN_PART_1 } from './part1';
import { ITALIAN_PART_2 } from './part2';
import { ITALIAN_PART_3 } from './part3';
import { ITALIAN_PART_4 } from './part4';

const ALL_TUPLES: WordTuple[] = [
  ...ITALIAN_PART_1,
  ...ITALIAN_PART_2,
  ...ITALIAN_PART_3,
  ...ITALIAN_PART_4,
];

export const ITALIAN_WORDS: VocabWord[] = ALL_TUPLES.map(
  ([word, translit, meaning, pos], index) => ({
    id: index + 1,
    rank: index + 1,
    word,
    translit,
    meaning,
    pos,
  })
);
