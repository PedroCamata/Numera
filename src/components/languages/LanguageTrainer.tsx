import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookText,
  Layers,
  Search,
  Shuffle,
  Table2,
  Volume2,
  X,
} from 'lucide-react';
import { isSpeechSupported, speakWord, stopSpeech } from '../../languages/speech';
import { computeDeckStats, getCardStatus, isCardDue } from '../../languages/srs';
import {
  loadLanguageProgress,
  saveLanguageProgress,
} from '../../languages/storage';
import type {
  GrammarSection,
  LanguageDefinition,
  PartOfSpeech,
  ReadingCollection,
  SrsCardState,
  SrsProgressStore,
  VocabWord,
  WordStatus,
} from '../../languages/types';
import { FlashcardSession } from './FlashcardSession';
import { GrammarReference } from './GrammarReference';
import { ReadingPractice } from './ReadingPractice';

export type TrainerTab = 'packs' | 'wordlist' | 'grammar' | 'reading';

interface LanguageTrainerProps {
  language: LanguageDefinition;
  initialTab?: TrainerTab;
  initialStoryId?: string;
  onTabChange?: (tab: TrainerTab) => void;
  onStoryChange?: (storyId: string | null) => void;
  onExitToHub: () => void;
  onActiveStudyChange?: (studying: boolean) => void;
}

type StatusFilter = 'all' | 'due' | WordStatus;

interface ActiveSessionState {
  title: string;
  queue: VocabWord[];
  packIndex: number | null;
  isAllWords?: boolean;
}

function shuffleWords(items: VocabWord[]): VocabWord[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const POS_LABELS: Array<{ value: 'all' | PartOfSpeech; label: string }> = [
  { value: 'all', label: 'All types' },
  { value: 'verb', label: 'Verbs' },
  { value: 'noun', label: 'Nouns' },
  { value: 'adj', label: 'Adjectives' },
  { value: 'adv', label: 'Adverbs' },
  { value: 'prep', label: 'Prepositions' },
  { value: 'pron', label: 'Pronouns' },
  { value: 'conj', label: 'Conjunctions' },
  { value: 'num', label: 'Numbers' },
  { value: 'part', label: 'Particles' },
  { value: 'phrase', label: 'Phrases' },
];

function resolveValidTab(
  language: LanguageDefinition,
  tab?: TrainerTab
): TrainerTab {
  if (tab === 'wordlist') return 'wordlist';
  if (tab === 'grammar' && language.loadGrammar) return 'grammar';
  if (tab === 'reading' && language.loadReading) return 'reading';
  return 'packs';
}

export function LanguageTrainer({
  language,
  initialTab,
  initialStoryId,
  onTabChange,
  onStoryChange,
  onExitToHub,
  onActiveStudyChange,
}: LanguageTrainerProps) {
  const [words, setWords] = useState<VocabWord[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [grammarSections, setGrammarSections] = useState<GrammarSection[] | null>(
    null
  );
  const [grammarError, setGrammarError] = useState<string | null>(null);
  const [grammarLoading, setGrammarLoading] = useState(false);
  const [readingCollection, setReadingCollection] =
    useState<ReadingCollection | null>(null);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [readingLoading, setReadingLoading] = useState(false);
  const [store, setStore] = useState<SrsProgressStore>(() =>
    loadLanguageProgress(language.storageKey)
  );
  const [activeTab, setActiveTab] = useState<TrainerTab>(() =>
    resolveValidTab(language, initialTab)
  );
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(
    null
  );

  // Word list filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeech>('all');
  const [visibleLimit, setVisibleLimit] = useState(80);
  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    setActiveTab(resolveValidTab(language, initialTab));
  }, [initialTab, language]);

  useEffect(() => {
    let cancelled = false;
    setWords(null);
    setLoadError(null);
    setGrammarSections(null);
    setGrammarError(null);
    setGrammarLoading(false);
    setReadingCollection(null);
    setReadingError(null);
    setReadingLoading(false);
    setStore(loadLanguageProgress(language.storageKey));

    language
      .loadWords()
      .then((loaded) => {
        if (!cancelled) setWords(loaded);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load the vocabulary deck.');
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const loadGrammarIfNeeded = useCallback(() => {
    if (!language.loadGrammar || grammarSections || grammarLoading) return;
    setGrammarLoading(true);
    setGrammarError(null);
    language
      .loadGrammar()
      .then((loaded) => {
        setGrammarSections(loaded);
      })
      .catch(() => {
        setGrammarError('Could not load grammar tables.');
      })
      .finally(() => {
        setGrammarLoading(false);
      });
  }, [grammarLoading, grammarSections, language]);

  const loadReadingIfNeeded = useCallback(() => {
    if (!language.loadReading || readingCollection || readingLoading) return;
    setReadingLoading(true);
    setReadingError(null);
    language
      .loadReading()
      .then((loaded) => {
        setReadingCollection(loaded);
      })
      .catch(() => {
        setReadingError('Could not load reading stories.');
      })
      .finally(() => {
        setReadingLoading(false);
      });
  }, [language, readingCollection, readingLoading]);

  useEffect(() => {
    if (activeTab === 'grammar') {
      loadGrammarIfNeeded();
    } else if (activeTab === 'reading') {
      loadReadingIfNeeded();
    }
  }, [activeTab, loadGrammarIfNeeded, loadReadingIfNeeded]);

  const selectTab = useCallback(
    (tab: TrainerTab) => {
      stopSpeech();
      const next = resolveValidTab(language, tab);
      setActiveTab(next);
      onTabChange?.(next);
    },
    [language, onTabChange]
  );

  useEffect(() => {
    onActiveStudyChange?.(activeSession !== null);
    return () => onActiveStudyChange?.(false);
  }, [activeSession, onActiveStudyChange]);

  const handleRateCard = useCallback(
    (wordId: number, nextState: SrsCardState) => {
      setStore((prev) => {
        const next: SrsProgressStore = {
          cards: {
            ...prev.cards,
            [wordId]: nextState,
          },
          totalReviews: prev.totalReviews + 1,
          lastStudiedAt: Date.now(),
        };
        saveLanguageProgress(language.storageKey, next);
        return next;
      });
    },
    [language.storageKey]
  );

  const packs = useMemo(() => {
    if (!words) return [];
    const result: Array<{
      index: number;
      startRank: number;
      endRank: number;
      words: VocabWord[];
    }> = [];
    for (let i = 0; i < words.length; i += language.packSize) {
      const slice = words.slice(i, i + language.packSize);
      result.push({
        index: result.length,
        startRank: slice[0].rank,
        endRank: slice[slice.length - 1].rank,
        words: slice,
      });
    }
    return result;
  }, [language.packSize, words]);

  const overallStats = useMemo(() => {
    if (!words) return null;
    return computeDeckStats(words, store);
  }, [store, words]);

  const startPack = useCallback(
    (packIndex: number) => {
      const pack = packs[packIndex];
      if (!pack) return;
      const now = Date.now();
      const due = pack.words.filter((w) => isCardDue(store.cards[w.id], now));
      const fresh = pack.words.filter(
        (w) => getCardStatus(store.cards[w.id]) === 'new'
      );
      const learning = pack.words.filter((w) => {
        const s = store.cards[w.id];
        return s && !isCardDue(s, now) && getCardStatus(s) !== 'mastered';
      });
      // Prioritize due cards, then new cards, then learning cards (fall back to full pack)
      const queue =
        due.length + fresh.length > 0
          ? [...due, ...fresh]
          : learning.length > 0
            ? [...learning]
            : [...pack.words];

      setActiveSession({
        title: `Pack ${String(packIndex + 1).padStart(2, '0')} (${pack.startRank}–${pack.endRank})`,
        queue,
        packIndex,
      });
    },
    [packs, store.cards]
  );

  const startAllWords = useCallback(() => {
    if (!words || words.length === 0) return;
    setActiveSession({
      title: `All Words (${words.length.toLocaleString()})`,
      queue: shuffleWords(words),
      packIndex: null,
      isAllWords: true,
    });
  }, [words]);

  const startDueReview = useCallback(() => {
    if (!words) return;
    const now = Date.now();
    const due = words.filter((w) => isCardDue(store.cards[w.id], now));
    if (due.length === 0) {
      startPack(0);
      return;
    }
    setActiveSession({
      title: `Due Review (${due.length})`,
      queue: due.slice(0, 40),
      packIndex: null,
    });
  }, [startPack, store.cards, words]);

  const filteredWords = useMemo(() => {
    if (!words) return [];
    const q = searchQuery.trim().toLowerCase();
    const now = Date.now();

    return words.filter((w) => {
      if (posFilter !== 'all' && w.pos !== posFilter) return false;

      if (statusFilter !== 'all') {
        const s = store.cards[w.id];
        if (statusFilter === 'due' && !isCardDue(s, now)) return false;
        if (
          statusFilter !== 'due' &&
          getCardStatus(s) !== statusFilter
        ) {
          return false;
        }
      }

      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.translit.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        String(w.rank) === q
      );
    });
  }, [posFilter, searchQuery, statusFilter, store.cards, words]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleLimit(80);
  }, [searchQuery, statusFilter, posFilter]);

  if (loadError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-[var(--ink-secondary)]">{loadError}</p>
        <button
          type="button"
          onClick={onExitToHub}
          className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Back to Languages
        </button>
      </section>
    );
  }

  if (!words || !overallStats) {
    return (
      <section className="mx-auto w-full max-w-5xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading {language.name} deck…
      </section>
    );
  }

  if (activeSession) {
    const nextPackIdx =
      activeSession.packIndex !== null &&
      activeSession.packIndex < packs.length - 1
        ? activeSession.packIndex + 1
        : null;

    return (
      <FlashcardSession
        language={language}
        title={activeSession.title}
        initialQueue={activeSession.queue}
        store={store}
        hasNextPack={nextPackIdx !== null}
        onRateCard={handleRateCard}
        onNextPack={() => {
          if (nextPackIdx !== null) startPack(nextPackIdx);
        }}
        onRestartSession={() => {
          if (activeSession.isAllWords) {
            startAllWords();
          } else if (activeSession.packIndex !== null) {
            const p = packs[activeSession.packIndex];
            setActiveSession({
              ...activeSession,
              queue: [...p.words],
            });
          } else {
            startDueReview();
          }
        }}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  const displayedWords = filteredWords.slice(0, visibleLimit);

  const isGrammarMobileCompact =
    activeTab === 'grammar' || activeTab === 'reading';

  return (
    <section
      className={`mx-auto w-full max-w-5xl px-4 sm:px-6 sm:py-12 ${
        isGrammarMobileCompact ? 'py-4' : 'py-8'
      }`}
    >
      <button
        type="button"
        onClick={onExitToHub}
        className={`${
          isGrammarMobileCompact ? 'mb-3 sm:mb-6' : 'mb-6'
        } inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer`}
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        <span>All languages</span>
      </button>

      {/* Header */}
      <div
        className={`flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-6 ${
          isGrammarMobileCompact ? 'mb-4' : 'mb-8'
        }`}
      >
        <div className="max-w-xl">
          <div className="flex items-baseline gap-2.5 sm:gap-3">
            <h1
              className={`font-bold tracking-tight text-[var(--ink)] sm:text-4xl ${
                isGrammarMobileCompact ? 'text-2xl' : 'text-3xl'
              }`}
            >
              {language.name}
            </h1>
            <span
              className={`font-medium text-[var(--ink-muted)] sm:text-lg ${
                isGrammarMobileCompact ? 'text-base' : 'text-lg'
              }`}
            >
              {language.nativeName}
            </span>
          </div>
          <p
            className={`mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)] ${
              isGrammarMobileCompact ? 'hidden sm:block' : 'block'
            }`}
          >
            {language.wordCount.toLocaleString()} most common words grouped into{' '}
            {packs.length} packs of {language.packSize}, with spaced repetition
            {language.loadGrammar && language.loadReading
              ? ', grammar tables, reading practice, and spoken audio.'
              : language.loadGrammar
                ? ', grammar reference tables, and spoken audio.'
                : ' and spoken audio.'}
          </p>
        </div>

        <button
          type="button"
          onClick={overallStats.dueCount > 0 ? startDueReview : () => startPack(0)}
          className={`${
            isGrammarMobileCompact ? 'hidden sm:inline-flex' : 'inline-flex'
          } items-center gap-2 self-start rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:self-auto`}
        >
          <span>
            {overallStats.dueCount > 0
              ? `Review ${overallStats.dueCount} due`
              : 'Start Pack 01'}
          </span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </div>

      {/* Stats Strip + Tabs */}
      <div
        className={`flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:border-y sm:border-[var(--border-subtle)] sm:py-5 ${
          isGrammarMobileCompact
            ? 'mb-3'
            : 'mb-8 border-y border-[var(--border-subtle)] py-5'
        }`}
      >
        <div
          className={`${
            isGrammarMobileCompact ? 'hidden sm:flex' : 'flex'
          } flex-wrap items-center gap-x-7 gap-y-3`}
        >
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Due</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--accent)] tabular-nums">
              {overallStats.dueCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Mastered</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--match)] tabular-nums">
              {overallStats.masteredCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">Learning</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--ink)] tabular-nums">
              {overallStats.learningCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">New</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-[var(--ink-secondary)] tabular-nums">
              {overallStats.newCount}
            </div>
          </div>
        </div>

        <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="Study view"
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'packs'}
              onClick={() => selectTab('packs')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'packs'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Packs ({packs.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wordlist'}
              onClick={() => selectTab('wordlist')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'wordlist'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Word List</span>
            </button>
            {language.loadGrammar && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'grammar'}
                onClick={() => selectTab('grammar')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'grammar'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Grammar</span>
              </button>
            )}
            {language.loadReading && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reading'}
                onClick={() => selectTab('reading')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'reading'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <BookText className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Reading</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Packs Grid */}
      {activeTab === 'packs' && (
        <div className="space-y-4">
          {/* Combined All-Words Knowledge Check Pack */}
          <button
            type="button"
            onClick={startAllWords}
            className="panel-elevation group flex w-full flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:flex-row sm:items-center sm:p-6"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                <Shuffle className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={2} />
                <span>All packs combined · 1–{words.length.toLocaleString()}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="text-lg font-bold tracking-tight text-[var(--ink)]">
                  All Words
                </h2>
                <span className="text-xs text-[var(--ink-muted)]">
                  {words.length.toLocaleString()} {language.name} words shuffled
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Test your knowledge across all {packs.length} packs in a single randomized flashcard session.
              </p>

              <div className="mt-3.5 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className="h-full bg-[var(--match)] transition-[width] duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        ((overallStats.masteredCount +
                          overallStats.learningCount * 0.4) /
                          Math.max(1, overallStats.total)) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-3.5 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
              <div className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                <span>
                  {overallStats.masteredCount}/{overallStats.total}
                </span>
                {overallStats.dueCount > 0 && (
                  <span className="ml-2 font-semibold text-[var(--accent)]">
                    {overallStats.dueCount} due
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-[var(--accent-hover)] whitespace-nowrap">
                <span>Quiz all {words.length.toLocaleString()}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </div>
          </button>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {packs.map((pack) => {
            const pStats = computeDeckStats(pack.words, store);
            const pct = Math.round(
              ((pStats.masteredCount + pStats.learningCount * 0.4) /
                pStats.total) *
                100
            );
            return (
              <button
                key={pack.index}
                type="button"
                onClick={() => startPack(pack.index)}
                className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                    <span>Pack {String(pack.index + 1).padStart(2, '0')}</span>
                    <span>
                      {pack.startRank}–{pack.endRank}
                    </span>
                  </div>

                  <div className="mt-3 text-base font-bold text-[var(--ink)]">
                    {pack.words.slice(0, 3).map((w) => w.word).join(', ')}
                  </div>
                  <div className="mt-1 truncate text-xs text-[var(--ink-muted)]">
                    {pack.words.slice(0, 3).map((w) => w.meaning.split(',')[0]).join(', ')}…
                  </div>

                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                    <div
                      className="h-full bg-[var(--match)] transition-[width] duration-300"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
                  <span>
                    {pStats.masteredCount}/{pStats.total}
                    {pStats.dueCount > 0 && (
                      <span className="ml-2 font-semibold text-[var(--accent)]">
                        {pStats.dueCount} due
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                    strokeWidth={2}
                  />
                </div>
              </button>
            );
          })}
          </div>
        </div>
      )}

      {/* Searchable 1,000-Word Reference List */}
      {activeTab === 'wordlist' && (
        <div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={2}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language.id === 'english'
                    ? 'Search English, pronunciation, meaning, or #rank…'
                    : `Search ${language.name}, pronunciation, English, or #rank…`
                }
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] pl-10 pr-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
            </div>

            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value as 'all' | PartOfSpeech)}
              aria-label="Filter by part of speech"
              className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            >
              {POS_LABELS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1">
              {(['all', 'due', 'learning', 'mastered', 'new'] as StatusFilter[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {filteredWords.length} of {words.length} words
            </span>
          </div>

          <div className="panel-elevation overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
            {displayedWords.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[var(--ink-muted)]">
                No matching words found. Try clearing your search or filters.
              </div>
            ) : (
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                    <th className="px-4 py-3 font-medium w-16">Rank</th>
                    <th className="px-4 py-3 font-medium">{language.name}</th>
                    <th className="px-4 py-3 font-medium">Pronunciation</th>
                    <th className="px-4 py-3 font-medium">
                      {language.id === 'english' ? 'Meaning' : 'English'}
                    </th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right w-20">
                      <span className="sr-only">Audio</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {displayedWords.map((w) => {
                    const card = store.cards[w.id];
                    const status = getCardStatus(card);
                    const due = isCardDue(card);

                    return (
                      <tr
                        key={w.id}
                        className="hover:bg-[var(--surface-muted)]/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                          {w.rank}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                          {w.word}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[var(--ink-secondary)]">
                          {w.translit}
                        </td>
                        <td className="px-4 py-3 text-[var(--ink-secondary)]">
                          <span>{w.meaning}</span>
                          <span className="ml-2 text-[11px] text-[var(--ink-muted)]">
                            {w.pos}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium capitalize">
                          <span
                            className={
                              due
                                ? 'text-[var(--accent)] font-semibold'
                                : status === 'mastered'
                                  ? 'text-[var(--match)]'
                                  : status === 'learning'
                                    ? 'text-[var(--ink)]'
                                    : 'text-[var(--ink-muted)]'
                            }
                          >
                            {due ? 'Due' : status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {speechAvailable && (
                            <button
                              type="button"
                              onClick={() => speakWord(w.word, language.speechLang, 0.9)}
                              aria-label={`Play pronunciation for ${w.word}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                            >
                              <Volume2 className="h-4 w-4" strokeWidth={2} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {filteredWords.length > visibleLimit && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 120)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                Show more ({filteredWords.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Grammar Reference Tables */}
      {activeTab === 'grammar' && language.loadGrammar && (
        <>
          {grammarError ? (
            <div className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-12 text-center">
              <p className="text-sm text-[var(--ink-secondary)]">
                {grammarError}
              </p>
              <button
                type="button"
                onClick={loadGrammarIfNeeded}
                className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : !grammarSections ? (
            <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
              Loading {language.name} grammar tables…
            </div>
          ) : (
            <GrammarReference
              sections={grammarSections}
              speechLang={language.speechLang}
              languageName={language.name}
            />
          )}
        </>
      )}

      {/* Graded Reading Practice */}
      {activeTab === 'reading' && language.loadReading && (
        <>
          {readingError ? (
            <div className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-12 text-center">
              <p className="text-sm text-[var(--ink-secondary)]">
                {readingError}
              </p>
              <button
                type="button"
                onClick={loadReadingIfNeeded}
                className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : !readingCollection ? (
            <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
              Loading {language.name} reading stories…
            </div>
          ) : (
            <ReadingPractice
              collection={readingCollection}
              speechLang={language.speechLang}
              languageName={language.name}
              storageKey={
                language.readingStorageKey ?? `${language.storageKey}_reading`
              }
              initialStoryId={initialStoryId}
              onStoryChange={onStoryChange}
            />
          )}
        </>
      )}
    </section>
  );
}
