import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Languages,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { loadReadStoryIds, saveReadStoryIds } from '../../languages/readingStorage';
import {
  isSpeechSupported,
  speakSequence,
  speakWord,
  stopSpeech,
} from '../../languages/speech';
import type {
  ReadingCollection,
  ReadingLevel,
  ReadingStory,
  ReadingWordInfo,
} from '../../languages/types';

interface ReadingPracticeProps {
  collection: ReadingCollection;
  speechLang: string;
  languageName: string;
  storageKey: string;
  initialStoryId?: string;
  onStoryChange?: (storyId: string | null) => void;
}

interface SelectedWordState {
  surface: string;
  key: string;
  tokenId: string;
  info: ReadingWordInfo | null;
}

type LevelFilter = 'all' | ReadingLevel;

const LEVELS: LevelFilter[] = ['all', 'A0', 'A1', 'A2', 'B1'];
const WORD_REGEX = /[\p{L}]+(?:[-'’][\p{L}]+)*/gu;

function normalizeLookupKey(surface: string): string {
  return surface.toLowerCase().replace(/’/g, "'");
}

interface Segment {
  type: 'word' | 'text';
  value: string;
  key?: string;
}

function tokenizeLine(line: string, prefix: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  WORD_REGEX.lastIndex = 0;
  let idx = 0;

  while ((match = WORD_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: line.slice(lastIndex, match.index),
      });
    }
    const word = match[0];
    segments.push({
      type: 'word',
      value: word,
      key: `${prefix}-${idx++}`,
    });
    lastIndex = match.index + word.length;
  }

  if (lastIndex < line.length) {
    segments.push({
      type: 'text',
      value: line.slice(lastIndex),
    });
  }

  return segments;
}

function countStoryWords(story: ReadingStory): number {
  let count = 0;
  for (const p of story.paragraphs) {
    const matches = p.match(WORD_REGEX);
    if (matches) count += matches.length;
  }
  return count;
}

function splitIntoSentences(story: ReadingStory): string[] {
  const raw = [story.title, ...story.paragraphs];
  const sentences: string[] = [];
  for (const block of raw) {
    const cleaned = block.replace(/^[—–-]\s*/g, '').trim();
    const parts = cleaned
      .split(/(?<=[.!?…])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    sentences.push(...parts);
  }
  return sentences;
}

export function ReadingPractice({
  collection,
  speechLang,
  languageName,
  storageKey,
  initialStoryId,
  onStoryChange,
}: ReadingPracticeProps) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(() => {
    if (
      initialStoryId &&
      collection.stories.some((s) => s.id === initialStoryId)
    ) {
      return initialStoryId;
    }
    return null;
  });
  const [readIds, setReadIds] = useState<string[]>(() =>
    loadReadStoryIds(storageKey)
  );
  const [selectedWord, setSelectedWord] = useState<SelectedWordState | null>(
    null
  );
  const [showEnglish, setShowEnglish] = useState(false);
  const [isPlayingStory, setIsPlayingStory] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [isWordSpeaking, setIsWordSpeaking] = useState(false);

  const cancelStoryRef = useRef<(() => void) | null>(null);
  const wordTimerRef = useRef<number | null>(null);
  const speechAvailable = isSpeechSupported();

  // Sync storage when language changes
  useEffect(() => {
    setReadIds(loadReadStoryIds(storageKey));
  }, [storageKey]);

  // Sync external route story selection
  useEffect(() => {
    if (
      initialStoryId &&
      collection.stories.some((s) => s.id === initialStoryId)
    ) {
      setActiveStoryId(initialStoryId);
    } else if (initialStoryId === undefined) {
      setActiveStoryId(null);
    }
  }, [collection.stories, initialStoryId]);

  const stopStoryPlayback = useCallback(() => {
    if (cancelStoryRef.current) {
      cancelStoryRef.current();
      cancelStoryRef.current = null;
    } else {
      stopSpeech();
    }
    setIsPlayingStory(false);
  }, []);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      stopStoryPlayback();
      if (wordTimerRef.current !== null) {
        window.clearTimeout(wordTimerRef.current);
      }
    };
  }, [stopStoryPlayback]);

  // Reset per-story UI when changing stories
  useEffect(() => {
    stopStoryPlayback();
    setSelectedWord(null);
    setShowEnglish(false);
    setIsWordSpeaking(false);
  }, [activeStoryId, stopStoryPlayback]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);

  const openStory = useCallback(
    (storyId: string) => {
      setActiveStoryId(storyId);
      onStoryChange?.(storyId);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [onStoryChange]
  );

  const closeStory = useCallback(() => {
    stopStoryPlayback();
    setActiveStoryId(null);
    onStoryChange?.(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [onStoryChange, stopStoryPlayback]);

  const toggleRead = useCallback(
    (storyId: string) => {
      setReadIds((prev) => {
        const exists = prev.includes(storyId);
        const next = exists
          ? prev.filter((id) => id !== storyId)
          : [...prev, storyId];
        saveReadStoryIds(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  const activeStoryIndex = useMemo(
    () =>
      activeStoryId
        ? collection.stories.findIndex((s) => s.id === activeStoryId)
        : -1,
    [activeStoryId, collection.stories]
  );

  const activeStory =
    activeStoryIndex >= 0 ? collection.stories[activeStoryIndex] : null;

  const filteredStories = useMemo(() => {
    if (levelFilter === 'all') return collection.stories;
    return collection.stories.filter((s) => s.level === levelFilter);
  }, [collection.stories, levelFilter]);

  const handleWordClick = useCallback(
    (surface: string, tokenId: string) => {
      if (!activeStory) return;
      const key = normalizeLookupKey(surface);
      const info =
        activeStory.overrides?.[key] ?? collection.lexicon[key] ?? null;

      setSelectedWord((prev) =>
        prev?.tokenId === tokenId ? null : { surface, key, tokenId, info }
      );
    },
    [activeStory, collection.lexicon]
  );

  const handleSpeakSelectedWord = useCallback(
    (word: string) => {
      stopStoryPlayback();
      const ok = speakWord(word, speechLang, slowMode ? 0.68 : 0.9);
      if (!ok) return;
      setIsWordSpeaking(true);
      if (wordTimerRef.current !== null) {
        window.clearTimeout(wordTimerRef.current);
      }
      wordTimerRef.current = window.setTimeout(() => {
        setIsWordSpeaking(false);
      }, 1050);
    },
    [slowMode, speechLang, stopStoryPlayback]
  );

  const startStoryPlayback = useCallback(
    (rate: number) => {
      if (!activeStory) return;
      stopStoryPlayback();
      setIsPlayingStory(true);
      const sentences = splitIntoSentences(activeStory);
      cancelStoryRef.current = speakSequence(sentences, speechLang, rate, () => {
        cancelStoryRef.current = null;
        setIsPlayingStory(false);
      });
    },
    [activeStory, speechLang, stopStoryPlayback]
  );

  const handleToggleStoryAudio = () => {
    if (isPlayingStory) {
      stopStoryPlayback();
    } else {
      startStoryPlayback(slowMode ? 0.7 : 0.95);
    }
  };

  const handleChangeSpeed = (slow: boolean) => {
    setSlowMode(slow);
    if (isPlayingStory) {
      startStoryPlayback(slow ? 0.7 : 0.95);
    }
  };

  const renderInteractiveLine = (
    text: string,
    prefix: string,
    className: string
  ) => {
    const segments = tokenizeLine(text, prefix);
    return (
      <span className={className}>
        {segments.map((seg, i) => {
          if (seg.type === 'text') {
            return <span key={`${prefix}-t-${i}`}>{seg.value}</span>;
          }
          const tokenId = seg.key!;
          const isSelected = selectedWord?.tokenId === tokenId;
          return (
            <button
              key={tokenId}
              type="button"
              onClick={() => handleWordClick(seg.value, tokenId)}
              aria-pressed={isSelected}
              className={`inline cursor-pointer rounded-[6px] px-[2px] -mx-[1px] py-[1px] text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isSelected
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] underline decoration-[var(--accent)] decoration-2 underline-offset-4'
                  : 'text-inherit hover:bg-[var(--surface-muted)]'
              }`}
            >
              {seg.value}
            </button>
          );
        })}
      </span>
    );
  };

  // ==================== LIBRARY VIEW ====================
  if (!activeStory) {
    const readCount = collection.stories.filter((s) =>
      readSet.has(s.id)
    ).length;

    return (
      <div>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Filter stories by level"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1"
            >
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={levelFilter === lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    levelFilter === lvl
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {lvl === 'all' ? 'All levels' : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {readCount} of {collection.stories.length} read
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          {filteredStories.map((story) => {
            const isRead = readSet.has(story.id);
            const wordCount = countStoryWords(story);
            const mins = Math.max(1, Math.round(wordCount / 70));

            return (
              <button
                key={story.id}
                type="button"
                onClick={() => openStory(story.id)}
                className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="font-semibold text-[var(--accent)]">
                        {story.level}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{wordCount} words</span>
                      <span aria-hidden="true">·</span>
                      <span>~{mins} min</span>
                    </div>

                    {isRead && (
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--match)]">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                        <span>Read</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--ink)]">
                    {story.title}
                  </h3>
                  <div className="mt-0.5 text-sm font-medium text-[var(--ink-secondary)]">
                    {story.titleEn}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {story.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--ink-secondary)] group-hover:text-[var(--accent)] transition-colors">
                  <span>{isRead ? 'Read again' : 'Start reading'}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== STORY READER VIEW ====================
  const isRead = readSet.has(activeStory.id);
  const wordCount = countStoryWords(activeStory);
  const mins = Math.max(1, Math.round(wordCount / 70));
  const prevStory =
    activeStoryIndex > 0 ? collection.stories[activeStoryIndex - 1] : null;
  const nextStory =
    activeStoryIndex < collection.stories.length - 1
      ? collection.stories[activeStoryIndex + 1]
      : null;

  return (
    <div className={selectedWord ? 'pb-48 lg:pb-0' : 'pb-6 lg:pb-0'}>
      {/* Reader Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={closeStory}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          <span>All texts</span>
        </button>

        <button
          type="button"
          onClick={() => toggleRead(activeStory.id)}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isRead
              ? 'border-[var(--match-border)] bg-[var(--match-surface)] text-[var(--match)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
          }`}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>{isRead ? 'Read' : 'Mark as read'}</span>
        </button>
      </div>

      {/* Main Split: Story (Left) + Sticky Word Inspector (Desktop Right) */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-7">
        <div className="min-w-0">
          {/* Story Card */}
          <article className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              <span className="font-semibold text-[var(--accent)]">
                {activeStory.level}
              </span>
              <span aria-hidden="true">·</span>
              <span>{wordCount} words</span>
              <span aria-hidden="true">·</span>
              <span>~{mins} min</span>
            </div>

            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              {renderInteractiveLine(activeStory.title, 'title', '')}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
              {activeStory.titleEn}
            </p>

            {/* Audio Controls Strip */}
            {speechAvailable && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5 border-y border-[var(--border-subtle)] py-3">
                <button
                  type="button"
                  onClick={handleToggleStoryAudio}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isPlayingStory
                      ? 'bg-[var(--ink)] text-[var(--surface)]'
                      : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  {isPlayingStory ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Stop audio</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Listen to story</span>
                    </>
                  )}
                </button>

                <div
                  role="group"
                  aria-label="Audio speed"
                  className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1"
                >
                  <button
                    type="button"
                    onClick={() => handleChangeSpeed(false)}
                    aria-pressed={!slowMode}
                    className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      !slowMode
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    1×
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeSpeed(true)}
                    aria-pressed={slowMode}
                    className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      slowMode
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    0.7×
                  </button>
                </div>
              </div>
            )}

            <p className="mt-4 text-xs text-[var(--ink-muted)]">
              Tap any {languageName} word for{' '}
              {speechLang.startsWith('en') ? 'meaning' : 'translation'},
              pronunciation, audio, and grammar note.
            </p>

            {/* Story Paragraphs */}
            <div className="mt-5 flex flex-col gap-5 text-[19px] leading-[1.9] text-[var(--ink)] sm:text-[21px] sm:leading-[1.95]">
              {activeStory.paragraphs.map((paragraph, pIdx) => (
                <p key={`${activeStory.id}-p-${pIdx}`}>
                  {renderInteractiveLine(paragraph, `p-${pIdx}`, '')}
                </p>
              ))}
            </div>
          </article>

          {/* Collapsible Full English Translation */}
          <div className="panel-elevation mt-4 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]">
            <button
              type="button"
              aria-expanded={showEnglish}
              onClick={() => setShowEnglish((prev) => !prev)}
              className="flex min-h-[54px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[var(--surface-muted)]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                <Languages
                  aria-hidden="true"
                  className="h-4 w-4 text-[var(--accent)]"
                  strokeWidth={2}
                />
                <span>
                  {speechLang.startsWith('en')
                    ? showEnglish
                      ? 'Hide simple summary'
                      : 'Show simple summary'
                    : showEnglish
                      ? 'Hide English translation'
                      : 'Show English translation'}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
                  showEnglish ? 'rotate-180 text-[var(--ink)]' : ''
                }`}
                strokeWidth={2}
              />
            </button>

            {showEnglish && (
              <div className="border-t border-[var(--border-subtle)] px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-col gap-3.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  {activeStory.englishParagraphs.map((eng, eIdx) => (
                    <p key={`${activeStory.id}-en-${eIdx}`}>{eng}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Prev / Next Navigation */}
          <div className="mt-5 flex items-center justify-between gap-3">
            {prevStory ? (
              <button
                type="button"
                onClick={() => openStory(prevStory.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2 text-left text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="truncate max-w-[120px] sm:max-w-[200px]">
                  {prevStory.title}
                </span>
              </button>
            ) : (
              <span />
            )}

            {nextStory ? (
              <button
                type="button"
                onClick={() => openStory(nextStory.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2 text-right text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <span className="truncate max-w-[120px] sm:max-w-[200px]">
                  {nextStory.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
              </button>
            ) : (
              <span />
            )}
          </div>
        </div>

        {/* Desktop Sticky Word Inspector */}
        <aside
          aria-label="Word translation details"
          className="hidden lg:sticky lg:top-24 lg:block"
        >
          <div className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
            {selectedWord ? (
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                      {selectedWord.surface}
                    </div>
                    {selectedWord.info && (
                      <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                        {selectedWord.info.translit}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedWord(null)}
                    aria-label="Close word details"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>

                {selectedWord.info ? (
                  <>
                    <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
                      <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                        Meaning
                      </div>
                      <div className="mt-0.5 text-base font-semibold text-[var(--ink)]">
                        {selectedWord.info.meaning}
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                        Grammar note
                      </div>
                      <div className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {selectedWord.info.note}
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-xs text-[var(--ink-muted)]">
                    No dictionary entry found for this word.
                  </p>
                )}

                {speechAvailable && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeakSelectedWord(selectedWord.surface)
                    }
                    className={`mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isWordSpeaking
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                    }`}
                  >
                    <Volume2 className="h-4 w-4" strokeWidth={2} />
                    <span>Listen</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="py-6 text-center">
                <div className="text-sm font-semibold text-[var(--ink)]">
                  Word inspector
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  Click any {languageName} word in the story to see its meaning,
                  pronunciation, audio, and grammar note.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Sheet Word Inspector (< 1024px) */}
      {selectedWord && (
        <div
          role="dialog"
          aria-label={`Translation for ${selectedWord.surface}`}
          className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface)]/98 px-4 pt-3.5 shadow-[0_-12px_32px_-12px_rgba(15,23,42,0.22)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto max-w-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="text-xl font-bold tracking-tight text-[var(--ink)]">
                    {selectedWord.surface}
                  </span>
                  {selectedWord.info && (
                    <span className="font-mono text-xs text-[var(--ink-muted)]">
                      {selectedWord.info.translit}
                    </span>
                  )}
                </div>
                {selectedWord.info ? (
                  <>
                    <div className="mt-1 text-[15px] font-semibold text-[var(--accent)]">
                      {selectedWord.info.meaning}
                    </div>
                    <div className="mt-0.5 text-xs leading-snug text-[var(--ink-secondary)]">
                      {selectedWord.info.note}
                    </div>
                  </>
                ) : (
                  <div className="mt-1 text-xs text-[var(--ink-muted)]">
                    No dictionary entry found for this word.
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {speechAvailable && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeakSelectedWord(selectedWord.surface)
                    }
                    aria-label={`Play pronunciation for ${selectedWord.surface}`}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                      isWordSpeaking
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'bg-[var(--accent)] text-white active:bg-[var(--accent-hover)]'
                    }`}
                  >
                    <Volume2 className="h-5 w-5" strokeWidth={2} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedWord(null)}
                  aria-label="Close translation"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
