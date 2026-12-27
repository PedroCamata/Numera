import type { VocabWord, WordTuple } from '../../types';
import { PORTUGUESE_PART_1 } from './part1';
import { PORTUGUESE_PART_2 } from './part2';
import { PORTUGUESE_PART_3 } from './part3';
import { PORTUGUESE_PART_4 } from './part4';

const ALL_TUPLES: WordTuple[] = [
  ...PORTUGUESE_PART_1,
  ...PORTUGUESE_PART_2,
  ...PORTUGUESE_PART_3,
  ...PORTUGUESE_PART_4,
];

export const PORTUGUESE_WORDS: VocabWord[] = ALL_TUPLES.map(
  ([word, translit, meaning, pos], index) => ({
    id: index + 1,
    rank: index + 1,
    word,
    translit,
    meaning,
    pos,
  })
);
