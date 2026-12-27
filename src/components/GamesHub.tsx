import { ArrowRight } from 'lucide-react';
import type { GameDefinition } from '../games/types';

interface GamesHubProps {
  games: GameDefinition[];
  onSelectGame: (gameId: string) => void;
}

export function GamesHub({ games, onSelectGame }: GamesHubProps) {
  const sortedGames = [...games].sort((a, b) =>
    a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
  );

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-10 max-w-xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
          Daily brain training
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          Calm, distraction-free number games designed to run offline with local
          personal bests saved directly on your device.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {sortedGames.map((game) => {
          const summary = game.getSummary();
          const Icon = game.IconComponent;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--ink)]">
                    <Icon className="h-9 w-9" />
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap">
                    {game.metaLabel}
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-bold tracking-tight text-[var(--ink)]">
                  {game.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {game.tagline}
                </p>
              </div>

              <div className="mt-7 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                  <span>{summary.progressLabel}</span>
                  {summary.secondaryLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--accent)] capitalize">
                        {summary.secondaryLabel}
                      </span>
                    </>
                  )}
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] shrink-0"
                >
                  <span>Play</span>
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
