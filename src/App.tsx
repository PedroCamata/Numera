import { useCallback, useEffect, useState } from 'react';
import { GamesHub } from './components/GamesHub';
import { InstallPrompt } from './components/InstallPrompt';
import { OfflineNotice } from './components/OfflineNotice';
import { RecordsHub } from './components/RecordsHub';
import { TopBar } from './components/TopBar';
import { soundEngine } from './game/audio';
import {
  loadSoundEnabled,
  loadTheme,
  saveSoundEnabled,
  saveTheme,
} from './game/storage';
import type { ThemeMode } from './game/types';
import { GAMES, findGameById } from './games/registry';

type RouteState =
  | { kind: 'hub' }
  | { kind: 'game'; gameId: string }
  | { kind: 'records'; gameId?: string };

function parseHashRoute(): RouteState {
  if (typeof window === 'undefined') return { kind: 'hub' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { kind: 'hub' };

  const [segment, sub] = raw.split('/').map((s) => s.toLowerCase());
  if (segment === 'records') {
    const valid = sub && findGameById(sub) ? sub : undefined;
    return { kind: 'records', gameId: valid };
  }

  const matchedGame = findGameById(segment);
  if (matchedGame) {
    return { kind: 'game', gameId: matchedGame.id };
  }

  return { kind: 'hub' };
}

function routeToHash(route: RouteState): string {
  if (route.kind === 'hub') return '#/';
  if (route.kind === 'records') {
    return route.gameId ? `#/records/${route.gameId}` : '#/records';
  }
  return `#/${route.gameId}`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadSoundEnabled()
  );
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [isPlayingActiveBoard, setIsPlayingActiveBoard] = useState(false);

  const navigate = useCallback((next: RouteState) => {
    setRoute(next);
    setIsPlayingActiveBoard(false);
    const hash = routeToHash(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      setIsPlayingActiveBoard(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0e1116' : '#f2f4f7');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const activeGame =
    route.kind === 'game' ? findGameById(route.gameId) : undefined;
  const ActiveGameComponent = activeGame?.Component;

  const showFooter =
    route.kind !== 'game' || !isPlayingActiveBoard;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200">
      <TopBar
        activeSection={route.kind === 'records' ? 'records' : 'games'}
        theme={theme}
        soundEnabled={soundEnabled}
        onGoHome={() => navigate({ kind: 'hub' })}
        onGoRecords={() =>
          navigate({
            kind: 'records',
            gameId: route.kind === 'game' ? route.gameId : undefined,
          })
        }
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <main className="flex flex-1 flex-col">
        {route.kind === 'hub' && (
          <GamesHub
            games={GAMES}
            onSelectGame={(gameId) => navigate({ kind: 'game', gameId })}
          />
        )}

        {route.kind === 'records' && (
          <RecordsHub
            games={GAMES}
            initialGameId={route.gameId}
            onPlayGame={(gameId) => navigate({ kind: 'game', gameId })}
          />
        )}

        {route.kind === 'game' && ActiveGameComponent && (
          <ActiveGameComponent
            key={activeGame!.id}
            onExitToHub={() => navigate({ kind: 'hub' })}
            onActivePlayChange={setIsPlayingActiveBoard}
          />
        )}
      </main>

      {showFooter && <InstallPrompt />}

      <OfflineNotice />
    </div>
  );
}
