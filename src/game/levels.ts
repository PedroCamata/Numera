import type { LevelConfig, Tile } from './types';

export const PEEK_DURATION_MS = 10_000;
export const MISMATCH_DELAY_MS = 750;

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Warm-Up',
    subtitle: 'Distinct 2-digit numbers on a relaxed grid.',
    cols: 4,
    rows: 3,
    pairs: 6,
    multiplier: 1.0,
    strategy: 'distinct',
    sampleLabel: '2-digit · distinct',
  },
  {
    id: 2,
    name: 'Classic',
    subtitle: 'The traditional 4×4 grid with crisp 2-digit pairs.',
    cols: 4,
    rows: 4,
    pairs: 8,
    multiplier: 1.25,
    strategy: 'distinct',
    sampleLabel: '2-digit · distinct',
  },
  {
    id: 3,
    name: 'Mirrors',
    subtitle: 'Transposed digit pairs like 24 and 42 test precision.',
    cols: 4,
    rows: 4,
    pairs: 8,
    multiplier: 1.6,
    strategy: 'transposed',
    sampleLabel: '2-digit · mirrored',
  },
  {
    id: 4,
    name: 'Expanded',
    subtitle: 'A wider 5×4 board mixing 2- and 3-digit values.',
    cols: 5,
    rows: 4,
    pairs: 10,
    multiplier: 1.9,
    strategy: 'mixed',
    sampleLabel: '2–3 digit · mixed',
  },
  {
    id: 5,
    name: 'Lookalikes',
    subtitle: '3-digit families sharing leading or trailing digits.',
    cols: 6,
    rows: 4,
    pairs: 12,
    multiplier: 2.3,
    strategy: 'lookalike',
    sampleLabel: '3-digit · similar',
  },
  {
    id: 6,
    name: 'Mastery',
    subtitle: '30 tiles of dense 3- and 4-digit recall interference.',
    cols: 6,
    rows: 5,
    pairs: 15,
    multiplier: 2.8,
    strategy: 'mastery',
    sampleLabel: '3–4 digit · dense',
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateDistinctTwoDigit(count: number): string[] {
  const values: string[] = [];
  const used = new Set<string>();

  while (values.length < count) {
    const n = randInt(12, 98);
    const s = String(n);
    const rev = s.split('').reverse().join('');
    if (!used.has(s) && !used.has(rev)) {
      used.add(s);
      values.push(s);
    }
  }

  return values;
}

function generateTransposedPairs(count: number): string[] {
  const pairCount = Math.floor(count / 2);
  const values: string[] = [];
  const used = new Set<string>();

  while (values.length < pairCount * 2) {
    const a = randInt(1, 9);
    const b = randInt(1, 9);
    if (a === b) continue;
    const forward = `${a}${b}`;
    const backward = `${b}${a}`;
    if (used.has(forward) || used.has(backward)) continue;
    used.add(forward);
    used.add(backward);
    values.push(forward, backward);
  }

  if (values.length < count) {
    const extras = generateDistinctTwoDigit(1);
    values.push(...extras);
  }

  return values;
}

function generateMixed(count: number): string[] {
  const twoDigitTarget = Math.floor(count / 2);
  const threeDigitTarget = count - twoDigitTarget;
  const values = generateDistinctTwoDigit(twoDigitTarget);
  const used = new Set<string>(values);

  while (values.length < twoDigitTarget + threeDigitTarget) {
    const n = randInt(104, 986);
    const s = String(n);
    if (!used.has(s)) {
      used.add(s);
      values.push(s);
    }
  }

  return values;
}

function generateLookalikes(count: number): string[] {
  const used = new Set<string>();
  const usedPrefixes = new Set<string>();
  const values: string[] = [];
  const groupCount = Math.ceil(count / 3);

  for (let g = 0; g < groupCount && values.length < count; g += 1) {
    let prefix = `${randInt(1, 9)}${randInt(0, 9)}`;
    let guard = 0;
    while (usedPrefixes.has(prefix) && guard < 40) {
      prefix = `${randInt(1, 9)}${randInt(0, 9)}`;
      guard += 1;
    }
    usedPrefixes.add(prefix);

    const sharePrefix = g % 2 === 0;
    let groupAdded = 0;
    let attempts = 0;

    while (groupAdded < 3 && values.length < count && attempts < 50) {
      attempts += 1;
      const other = randInt(1, 9);
      const candidate = sharePrefix ? `${prefix}${other}` : `${other}${prefix}`;
      if (!used.has(candidate)) {
        used.add(candidate);
        values.push(candidate);
        groupAdded += 1;
      }
    }
  }

  while (values.length < count) {
    const s = String(randInt(105, 989));
    if (!used.has(s)) {
      used.add(s);
      values.push(s);
    }
  }

  return values;
}

function generateMastery(count: number): string[] {
  const used = new Set<string>();
  const values: string[] = [];

  // 3 families of 3-digit lookalikes/transpositions (up to 6)
  for (let f = 0; f < 3 && values.length < count; f += 1) {
    const a = randInt(1, 9);
    let b = randInt(0, 9);
    while (b === a) b = randInt(0, 9);
    let c = randInt(1, 9);
    while (c === a || c === b) c = randInt(1, 9);

    const candidates = [`${a}${b}${c}`, `${a}${c}${b}`];
    for (const s of candidates) {
      if (!used.has(s) && values.length < count) {
        used.add(s);
        values.push(s);
      }
    }
  }

  // Remaining slots: tricky 4-digit families sharing leading digits or swapped tail digits
  let guard = 0;
  while (values.length < count && guard < 100) {
    guard += 1;
    const head = `${randInt(1, 9)}${randInt(0, 9)}`;
    const x = randInt(1, 9);
    let y = randInt(0, 9);
    while (y === x) y = randInt(0, 9);
    const pair = [`${head}${x}${y}`, `${head}${y}${x}`];
    for (const s of pair) {
      if (!used.has(s) && values.length < count) {
        used.add(s);
        values.push(s);
      }
    }
  }

  while (values.length < count) {
    const s = String(randInt(1024, 9876));
    if (!used.has(s)) {
      used.add(s);
      values.push(s);
    }
  }

  return values;
}

export function createDeck(level: LevelConfig): Tile[] {
  let pairValues: string[];

  switch (level.strategy) {
    case 'transposed':
      pairValues = generateTransposedPairs(level.pairs);
      break;
    case 'mixed':
      pairValues = generateMixed(level.pairs);
      break;
    case 'lookalike':
      pairValues = generateLookalikes(level.pairs);
      break;
    case 'mastery':
      pairValues = generateMastery(level.pairs);
      break;
    case 'distinct':
    default:
      pairValues = generateDistinctTwoDigit(level.pairs);
      break;
  }

  const doubled = pairValues.flatMap((value, idx) => [
    { id: `l${level.id}-p${idx}-a`, value, status: 'hidden' as const },
    { id: `l${level.id}-p${idx}-b`, value, status: 'hidden' as const },
  ]);

  return shuffle(doubled);
}

export function calculateScore(
  level: LevelConfig,
  moves: number,
  elapsedMs: number
): { score: number; accuracy: number } {
  const safeMoves = Math.max(moves, level.pairs);
  const efficiency = Math.min(1, level.pairs / safeMoves);
  const accuracy = Math.round(efficiency * 100);

  const base = level.pairs * 100 * level.multiplier;
  const accuracyPoints = base * efficiency * 0.65;
  const parSeconds = level.pairs * 5.5;
  const elapsedSeconds = Math.max(1, elapsedMs / 1000);
  const speedRatio = Math.max(
    0,
    Math.min(1, (parSeconds * 2 - elapsedSeconds) / (parSeconds * 2))
  );
  const speedPoints = level.pairs * 35 * level.multiplier * speedRatio;

  return {
    score: Math.round(base * 0.35 + accuracyPoints + speedPoints),
    accuracy,
  };
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
