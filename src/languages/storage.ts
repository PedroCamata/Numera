import type { SrsCardState, SrsProgressStore } from './types';

function emptyStore(): SrsProgressStore {
  return {
    cards: {},
    totalReviews: 0,
    lastStudiedAt: null,
  };
}

export function loadLanguageProgress(storageKey: string): SrsProgressStore {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<SrsProgressStore>;
    if (!parsed || typeof parsed !== 'object') return emptyStore();

    const cleanCards: Record<number, SrsCardState> = {};
    if (parsed.cards && typeof parsed.cards === 'object') {
      for (const [k, v] of Object.entries(parsed.cards)) {
        const id = Number(k);
        if (!Number.isInteger(id) || !v || typeof v !== 'object') continue;
        const c = v as Partial<SrsCardState>;
        if (
          typeof c.reps === 'number' &&
          typeof c.intervalDays === 'number' &&
          typeof c.easeFactor === 'number' &&
          typeof c.dueAt === 'number'
        ) {
          cleanCards[id] = {
            reps: c.reps,
            intervalDays: c.intervalDays,
            easeFactor: c.easeFactor,
            dueAt: c.dueAt,
            lapses: typeof c.lapses === 'number' ? c.lapses : 0,
            lastReviewedAt:
              typeof c.lastReviewedAt === 'number' ? c.lastReviewedAt : 0,
          };
        }
      }
    }

    return {
      cards: cleanCards,
      totalReviews:
        typeof parsed.totalReviews === 'number' ? parsed.totalReviews : 0,
      lastStudiedAt:
        typeof parsed.lastStudiedAt === 'number' ? parsed.lastStudiedAt : null,
    };
  } catch {
    return emptyStore();
  }
}

export function saveLanguageProgress(
  storageKey: string,
  store: SrsProgressStore
): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // Ignore quota or privacy errors
  }
}

export function clearLanguageProgress(storageKey: string): void {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore
  }
}
