import { useEffect, useState } from 'react';
import type { GameDefinition } from '../games/types';
import type { LanguageDefinition } from '../languages/types';
import { LanguageRecordsPanel } from './languages/LanguageRecordsPanel';

interface RecordsHubProps {
  games: GameDefinition[];
  languages: LanguageDefinition[];
  initialTabId?: string;
  onPlayGame: (gameId: string) => void;
  onStudyLanguage: (languageId: string) => void;
}

export function RecordsHub({
  games,
  languages,
  initialTabId,
  onPlayGame,
  onStudyLanguage,
}: RecordsHubProps) {
  const sortedGames = [...games].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );
  const sortedLanguages = [...languages].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );
  const allTabs = [
    ...sortedGames.map((g) => ({
      kind: 'game' as const,
      id: g.id,
      label: g.name,
    })),
    ...sortedLanguages.map((l) => ({
      kind: 'language' as const,
      id: l.id,
      label: l.name,
    })),
  ];

  const [activeId, setActiveId] = useState<string>(
    initialTabId && allTabs.some((t) => t.id === initialTabId)
      ? initialTabId
      : allTabs[0].id
  );

  useEffect(() => {
    if (initialTabId && allTabs.some((t) => t.id === initialTabId)) {
      setActiveId(initialTabId);
    }
  }, [initialTabId]);

  const activeGame = games.find((g) => g.id === activeId);
  const activeLanguage = languages.find((l) => l.id === activeId);
  const GameRecordsComponent = activeGame?.RecordsComponent;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Personal records
          </h1>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            Saved locally on this device across games and languages.
          </p>
        </div>

        {/* Segmented tabs generated automatically from both registries */}
        <div
          role="tablist"
          aria-label="Select records section"
          className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1 sm:self-auto"
        >
          {allTabs.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeGame && GameRecordsComponent && (
        <GameRecordsComponent
          key={activeGame.id}
          onPlayGame={() => onPlayGame(activeGame.id)}
        />
      )}

      {!activeGame && activeLanguage && (
        <LanguageRecordsPanel
          key={activeLanguage.id}
          language={activeLanguage}
          onStudyLanguage={() => onStudyLanguage(activeLanguage.id)}
        />
      )}
    </section>
  );
}
