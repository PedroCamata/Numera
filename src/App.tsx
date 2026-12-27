import { useCallback, useEffect, useState } from 'react';
import { GamesHub } from './components/GamesHub';
import { InstallPrompt } from './components/InstallPrompt';
import { LanguagesHub } from './components/LanguagesHub';
import {
  LanguageTrainer,
  type TrainerTab,
} from './components/languages/LanguageTrainer';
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
import { LANGUAGES, findLanguageById } from './languages/registry';
import { stopSpeech } from './languages/speech';

type RouteState =
  | { kind: 'hub' }
  | { kind: 'game'; gameId: string }
  | { kind: 'languages' }
  | { kind: 'language'; languageId: string; tab?: TrainerTab; storyId?: string }
  | { kind: 'records'; tabId?: string };

function parseHashRoute(): RouteState {
  if (typeof window === 'undefined') return { kind: 'hub' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { kind: 'hub' };

  const [segment, sub, third, fourth] = raw.split('/').map((s) => s.toLowerCase());

  if (segment === 'records') {
    const validGame = sub && findGameById(sub) ? findGameById(sub)!.id : undefined;
    const validLang =
      sub && findLanguageById(sub) ? findLanguageById(sub)!.id : undefined;
    return { kind: 'records', tabId: validGame ?? validLang };
  }

  if (segment === 'languages') {
    if (sub) {
      const matchedLang = findLanguageById(sub);
      if (matchedLang) {
        const validTab: TrainerTab | undefined =
          third === 'wordlist'
            ? 'wordlist'
            : third === 'grammar' && matchedLang.loadGrammar
              ? 'grammar'
              : third === 'reading' && matchedLang.loadReading
                ? 'reading'
                : third === 'packs'
                  ? 'packs'
                  : undefined;
        return {
          kind: 'language',
          languageId: matchedLang.id,
          tab: validTab,
          storyId: validTab === 'reading' && fourth ? fourth : undefined,
        };
      }
    }
    return { kind: 'languages' };
  }

  const matchedGame = findGameById(segment);
  if (matchedGame) {
    return { kind: 'game', gameId: matchedGame.id };
  }

  return { kind: 'hub' };
}

function routeToHash(route: RouteState): string {
  if (route.kind === 'hub') return '#/';
  if (route.kind === 'languages') return '#/languages';
  if (route.kind === 'language') {
    if (route.tab === 'reading') {
      return route.storyId
        ? `#/languages/${route.languageId}/reading/${route.storyId}`
        : `#/languages/${route.languageId}/reading`;
    }
    return route.tab && route.tab !== 'packs'
      ? `#/languages/${route.languageId}/${route.tab}`
      : `#/languages/${route.languageId}`;
  }
  if (route.kind === 'records') {
    return route.tabId ? `#/records/${route.tabId}` : '#/records';
  }
  return `#/${route.gameId}`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadSoundEnabled()
  );
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [isFocusedSession, setIsFocusedSession] = useState(false);

  const navigate = useCallback((next: RouteState) => {
    stopSpeech();
    setRoute(next);
    setIsFocusedSession(false);
    const hash = routeToHash(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      stopSpeech();
      setRoute(parseHashRoute());
      setIsFocusedSession(false);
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

  const activeLanguage =
    route.kind === 'language' ? findLanguageById(route.languageId) : undefined;

  const activeSection =
    route.kind === 'records'
      ? 'records'
      : route.kind === 'languages' || route.kind === 'language'
        ? 'languages'
        : 'games';

  const showFooter =
    (route.kind !== 'game' && route.kind !== 'language') || !isFocusedSession;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200">
      <TopBar
        activeSection={activeSection}
        theme={theme}
        soundEnabled={soundEnabled}
        onGoGames={() => navigate({ kind: 'hub' })}
        onGoLanguages={() => navigate({ kind: 'languages' })}
        onGoRecords={() =>
          navigate({
            kind: 'records',
            tabId:
              route.kind === 'game'
                ? route.gameId
                : route.kind === 'language'
                  ? route.languageId
                  : undefined,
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

        {route.kind === 'languages' && (
          <LanguagesHub
            languages={LANGUAGES}
            onSelectLanguage={(languageId) =>
              navigate({ kind: 'language', languageId })
            }
          />
        )}

        {route.kind === 'language' && activeLanguage && (
          <LanguageTrainer
            key={activeLanguage.id}
            language={activeLanguage}
            initialTab={route.tab}
            initialStoryId={route.storyId}
            onTabChange={(tab) => {
              const next: RouteState = {
                kind: 'language',
                languageId: activeLanguage.id,
                tab,
              };
              setRoute(next);
              const hash = routeToHash(next);
              if (window.location.hash !== hash) {
                window.history.replaceState(null, '', hash);
              }
            }}
            onStoryChange={(storyId) => {
              const next: RouteState = {
                kind: 'language',
                languageId: activeLanguage.id,
                tab: 'reading',
                storyId: storyId ?? undefined,
              };
              setRoute(next);
              const hash = routeToHash(next);
              if (window.location.hash !== hash) {
                window.history.replaceState(null, '', hash);
              }
            }}
            onExitToHub={() => navigate({ kind: 'languages' })}
            onActiveStudyChange={setIsFocusedSession}
          />
        )}

        {route.kind === 'records' && (
          <RecordsHub
            games={GAMES}
            languages={LANGUAGES}
            initialTabId={route.tabId}
            onPlayGame={(gameId) => navigate({ kind: 'game', gameId })}
            onStudyLanguage={(languageId) =>
              navigate({ kind: 'language', languageId })
            }
          />
        )}

        {route.kind === 'game' && ActiveGameComponent && (
          <ActiveGameComponent
            key={activeGame!.id}
            onExitToHub={() => navigate({ kind: 'hub' })}
            onActivePlayChange={setIsFocusedSession}
          />
        )}
      </main>

      {showFooter && <InstallPrompt />}

      <OfflineNotice />
    </div>
  );
}
