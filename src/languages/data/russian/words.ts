import type { VocabWord, WordTuple } from '../../types';
import { RUSSIAN_PART_1 } from './part1';
import { RUSSIAN_PART_2 } from './part2';
import { RUSSIAN_PART_3 } from './part3';
import { RUSSIAN_PART_4 } from './part4';

const RAW_RUSSIAN: WordTuple[] = [
  ...RUSSIAN_PART_1,
  ...RUSSIAN_PART_2,
  ...RUSSIAN_PART_3,
  ...RUSSIAN_PART_4,
];

export const RUSSIAN_WORDS: VocabWord[] = RAW_RUSSIAN.map(
  ([word, translit, meaning, pos], idx) => ({
    id: idx + 1,
    rank: idx + 1,
    word,
    translit,
    meaning,
    pos,
  })
);
