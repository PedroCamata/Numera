import { useEffect, useState } from 'react';
import type { GameDefinition } from '../games/types';

interface RecordsHubProps {
  games: GameDefinition[];
  initialGameId?: string;
  onPlayGame: (gameId: string) => void;
}

export function RecordsHub({
  games,
  initialGameId,
  onPlayGame,
}: RecordsHubProps) {
  const [activeId, setActiveId] = useState<string>(
    initialGameId && games.some((g) => g.id === initialGameId)
      ? initialGameId
      : games[0].id
  );

  useEffect(() => {
    if (initialGameId && games.some((g) => g.id === initialGameId)) {
      setActiveId(initialGameId);
    }
  }, [games, initialGameId]);

  const activeGame = games.find((g) => g.id === activeId) ?? games[0];
  const RecordsComponent = activeGame.RecordsComponent;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Personal records
          </h1>
          <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
            Saved locally on this device for each game.
          </p>
        </div>

        {/* Segmented tabs generated automatically from registered games */}
        <div
          role="tablist"
          aria-label="Select game records"
          className="inline-flex items-center gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1 sm:self-auto"
        >
          {games.map((game) => {
            const isActive = game.id === activeGame.id;
            return (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(game.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {game.name}
              </button>
            );
          })}
        </div>
      </div>

      <RecordsComponent
        key={activeGame.id}
        onPlayGame={() => onPlayGame(activeGame.id)}
      />
    </section>
  );
}
