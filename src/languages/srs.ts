import type {
  DeckStats,
  SrsCardState,
  SrsProgressStore,
  SrsRating,
  VocabWord,
  WordStatus,
} from './types';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;

export function getCardStatus(state?: SrsCardState): WordStatus {
  if (!state || state.lastReviewedAt === 0) return 'new';
  if (state.reps >= 2 && state.intervalDays >= 14) return 'mastered';
  return 'learning';
}

export function isCardDue(state: SrsCardState | undefined, now = Date.now()): boolean {
  if (!state) return false;
  return state.dueAt <= now;
}

export function applySrsRating(
  prev: SrsCardState | undefined,
  rating: SrsRating,
  now = Date.now()
): SrsCardState {
  const reps = prev?.reps ?? 0;
  const intervalDays = prev?.intervalDays ?? 0;
  const ease = prev?.easeFactor ?? DEFAULT_EASE;
  const lapses = prev?.lapses ?? 0;

  let nextReps = reps;
  let nextInterval = intervalDays;
  let nextEase = ease;
  let nextLapses = lapses;
  let dueAt = now;

  if (rating === 'again') {
    nextReps = 0;
    nextInterval = 0;
    nextEase = Math.max(MIN_EASE, +(ease - 0.2).toFixed(2));
    nextLapses = lapses + 1;
    dueAt = now + 10 * MINUTE_MS;
  } else if (rating === 'hard') {
    if (reps === 0) {
      nextReps = 1;
      nextInterval = 0.5;
      dueAt = now + 12 * 60 * MINUTE_MS;
    } else if (reps === 1) {
      nextReps = 2;
      nextInterval = 2;
      dueAt = now + 2 * DAY_MS;
    } else {
      nextReps = reps + 1;
      nextInterval = Math.max(1, Math.round(intervalDays * 1.2));
      dueAt = now + nextInterval * DAY_MS;
    }
    nextEase = Math.max(MIN_EASE, +(ease - 0.15).toFixed(2));
  } else if (rating === 'good') {
    if (reps === 0) {
      nextReps = 1;
      nextInterval = 1;
    } else if (reps === 1) {
      nextReps = 2;
      nextInterval = 6;
    } else {
      nextReps = reps + 1;
      nextInterval = Math.max(1, Math.round(intervalDays * ease));
    }
    dueAt = now + nextInterval * DAY_MS;
  } else {
    // easy
    if (reps === 0) {
      nextReps = 1;
      nextInterval = 4;
    } else if (reps === 1) {
      nextReps = 2;
      nextInterval = 14;
    } else {
      nextReps = reps + 1;
      nextInterval = Math.max(2, Math.round(intervalDays * ease * 1.3));
    }
    nextEase = +(ease + 0.15).toFixed(2);
    dueAt = now + nextInterval * DAY_MS;
  }

  return {
    reps: nextReps,
    intervalDays: nextInterval,
    easeFactor: nextEase,
    dueAt,
    lapses: nextLapses,
    lastReviewedAt: now,
  };
}

export function formatIntervalLabel(
  prev: SrsCardState | undefined,
  rating: SrsRating
): string {
  const now = Date.now();
  const next = applySrsRating(prev, rating, now);
  const diffMs = Math.max(0, next.dueAt - now);
  const minutes = Math.round(diffMs / MINUTE_MS);

  if (minutes < 60) return `${Math.max(1, minutes)}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d`;
  const months = +(days / 30).toFixed(1);
  return `${months}mo`;
}

export function computeDeckStats(
  words: VocabWord[] | number,
  store: SrsProgressStore,
  now = Date.now()
): DeckStats {
  const ids = Array.isArray(words)
    ? words.map((w) => w.id)
    : Array.from({ length: words }, (_, i) => i + 1);

  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  let dueCount = 0;

  for (const id of ids) {
    const state = store.cards[id];
    const status = getCardStatus(state);
    if (status === 'new') newCount += 1;
    else if (status === 'mastered') masteredCount += 1;
    else learningCount += 1;

    if (isCardDue(state, now)) {
      dueCount += 1;
    }
  }

  return {
    total: ids.length,
    newCount,
    learningCount,
    masteredCount,
    dueCount,
    totalReviews: store.totalReviews,
  };
}
