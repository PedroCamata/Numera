import { ArrowRight } from 'lucide-react';
import { computeDeckStats } from '../languages/srs';
import { loadLanguageProgress } from '../languages/storage';
import type { LanguageDefinition } from '../languages/types';

interface LanguagesHubProps {
  languages: LanguageDefinition[];
  onSelectLanguage: (languageId: string) => void;
}

export function LanguagesHub({
  languages,
  onSelectLanguage,
}: LanguagesHubProps) {
  const sortedLanguages = [...languages].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-10 max-w-xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
          Languages
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          High-frequency vocabulary decks with pronunciation guides, spoken
          audio, and spaced-repetition flashcards—available anytime offline.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {sortedLanguages.map((lang) => {
          const store = loadLanguageProgress(lang.storageKey);
          const stats = computeDeckStats(lang.wordCount, store);
          const masteredPct = Math.round((stats.masteredCount / stats.total) * 100);
          const packCount = Math.ceil(lang.wordCount / lang.packSize);

          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-2xl font-bold text-[var(--accent)]">
                    {lang.scriptGlyph}
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                    {lang.wordCount.toLocaleString()} words · {packCount} packs
                  </span>
                </div>

                <div className="mt-6 flex items-baseline gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                    {lang.name}
                  </h2>
                  <span className="text-sm font-medium text-[var(--ink-muted)]">
                    {lang.nativeName}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {lang.description}
                </p>

                <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div
                    className="h-full bg-[var(--match)] transition-[width] duration-300"
                    style={{ width: `${masteredPct}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>{stats.masteredCount} mastered</span>
                  {stats.dueCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--accent)]">
                        {stats.dueCount} due
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{stats.learningCount} learning</span>
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] shrink-0"
                >
                  <span>Study</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
