import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { ThemeMode } from '../game/types';

export type NavSection = 'games' | 'languages' | 'records';

interface TopBarProps {
  activeSection: NavSection;
  theme: ThemeMode;
  soundEnabled: boolean;
  onGoGames: () => void;
  onGoLanguages: () => void;
  onGoRecords: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

export function TopBar({
  activeSection,
  theme,
  soundEnabled,
  onGoGames,
  onGoLanguages,
  onGoRecords,
  onToggleTheme,
  onToggleSound,
}: TopBarProps) {
  const navItems: Array<{
    id: NavSection;
    label: string;
    onClick: () => void;
  }> = [
    { id: 'games', label: 'Games', onClick: onGoGames },
    { id: 'languages', label: 'Languages', onClick: onGoLanguages },
    { id: 'records', label: 'Records', onClick: onGoRecords },
  ];

  return (
    <header className="safe-top w-full border-b border-[var(--border-subtle)] bg-[var(--canvas)]/95 backdrop-blur-sm sticky top-0 z-20">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-element wordmark */}
        <button
          type="button"
          onClick={onGoGames}
          className="text-xl font-bold tracking-tight text-[var(--ink)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-md cursor-pointer"
        >
          Numera
        </button>

        {/* Zone 2: Minimal text navigation links */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-4 text-sm font-medium sm:gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm ${
                  isActive
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Sound & theme utility toggles */}
        <div className="flex items-center gap-1 shrink-0 sm:gap-1.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
            ) : (
              <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.8} />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
            ) : (
              <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
