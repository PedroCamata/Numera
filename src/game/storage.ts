import type { LevelRecord, RecordsMap, ThemeMode } from './types';

const RECORDS_KEY = 'numera_records_v1';
const THEME_KEY = 'numera_theme';
const SOUND_KEY = 'numera_sound';

export function loadRecords(): RecordsMap {
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const clean: RecordsMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      const id = Number(key);
      if (!Number.isInteger(id) || !value || typeof value !== 'object') continue;
      const rec = value as Partial<LevelRecord>;
      if (
        typeof rec.bestScore === 'number' &&
        typeof rec.bestMoves === 'number' &&
        typeof rec.bestTimeMs === 'number' &&
        typeof rec.completions === 'number'
      ) {
        clean[id] = {
          bestScore: rec.bestScore,
          bestMoves: rec.bestMoves,
          bestTimeMs: rec.bestTimeMs,
          completions: rec.completions,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveRecords(records: RecordsMap): void {
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearRecords(): void {
  try {
    window.localStorage.removeItem(RECORDS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(SOUND_KEY);
    if (saved === 'false') return false;
  } catch {
    // Ignore
  }
  return true;
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore
  }
}
