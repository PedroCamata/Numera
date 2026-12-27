import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../../game/audio';
import { isSpeechSupported, speakWord, stopSpeech } from '../../languages/speech';
import { applySrsRating, formatIntervalLabel } from '../../languages/srs';
import type {
  LanguageDefinition,
  SrsProgressStore,
  SrsRating,
  StudyDirection,
  VocabWord,
} from '../../languages/types';

interface FlashcardSessionProps {
  language: LanguageDefinition;
  title: string;
  initialQueue: VocabWord[];
  store: SrsProgressStore;
  hasNextPack: boolean;
  onRateCard: (wordId: number, nextState: ReturnType<typeof applySrsRating>) => void;
  onNextPack: () => void;
  onRestartSession: () => void;
  onExit: () => void;
}

const RATING_OPTIONS: Array<{
  rating: SrsRating;
  label: string;
  shortcut: string;
  colorClass: string;
}> = [
  {
    rating: 'again',
    label: 'Again',
    shortcut: '1',
    colorClass:
      'border-red-500/35 text-red-600 dark:text-red-400 hover:bg-red-500/10',
  },
  {
    rating: 'hard',
    label: 'Hard',
    shortcut: '2',
    colorClass:
      'border-amber-500/35 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10',
  },
  {
    rating: 'good',
    label: 'Good',
    shortcut: '3',
    colorClass:
      'border-[var(--accent)]/40 text-[var(--accent)] hover:bg-[var(--accent)]/10',
  },
  {
    rating: 'easy',
    label: 'Easy',
    shortcut: '4',
    colorClass:
      'border-[var(--match-border)] text-[var(--match)] hover:bg-[var(--match-surface)]',
  },
];

export function FlashcardSession({
  language,
  title,
  initialQueue,
  store,
  hasNextPack,
  onRateCard,
  onNextPack,
  onRestartSession,
  onExit,
}: FlashcardSessionProps) {
  const [queue, setQueue] = useState<VocabWord[]>(initialQueue);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState<StudyDirection>('native-to-en');
  const [reviewedCount, setReviewedCount] = useState(0);
  const [recalledCount, setRecalledCount] = useState(0);
  const [slowAudio, setSlowAudio] = useState(false);
  const speechAvailable = isSpeechSupported();

  const currentWord = queue[currentIdx] ?? null;
  const isComplete = currentWord === null;
  const cardState = currentWord ? store.cards[currentWord.id] : undefined;

  useEffect(() => {
    setQueue(initialQueue);
    setCurrentIdx(0);
    setIsFlipped(false);
    setReviewedCount(0);
    setRecalledCount(0);
  }, [initialQueue]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleSpeak = useCallback(
    (forceSlow?: boolean) => {
      if (!currentWord) return;
      const useSlow = forceSlow ?? slowAudio;
      speakWord(currentWord.word, language.speechLang, useSlow ? 0.7 : 0.92);
    },
    [currentWord, language.speechLang, slowAudio]
  );

  const handleFlip = useCallback(() => {
    if (isComplete) return;
    setIsFlipped((prev) => {
      const next = !prev;
      soundEngine.playFlip();
      return next;
    });
  }, [isComplete]);

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!currentWord || !isFlipped) return;

      const nextState = applySrsRating(store.cards[currentWord.id], rating);
      onRateCard(currentWord.id, nextState);
      setReviewedCount((prev) => prev + 1);

      if (rating === 'again') {
        soundEngine.playMismatch();
        // Re-queue card later inside the same session for immediate reinforcement
        const insertAt = Math.min(queue.length, currentIdx + 4);
        const updatedQueue = [...queue];
        updatedQueue.splice(insertAt, 0, currentWord);
        setQueue(updatedQueue);
      } else {
        setRecalledCount((prev) => prev + 1);
        if (rating === 'easy') soundEngine.playMatch();
        else soundEngine.playFlip();
      }

      setIsFlipped(false);
      setCurrentIdx((prev) => prev + 1);
    },
    [currentIdx, currentWord, isFlipped, onRateCard, queue, store.cards]
  );

  // Keyboard shortcuts: Space/Enter flip, A audio, 1-4 rating
  useEffect(() => {
    if (isComplete) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (key === ' ' || (key === 'enter' && target?.tagName !== 'BUTTON')) {
        e.preventDefault();
        handleFlip();
      } else if (key === 'a') {
        e.preventDefault();
        handleSpeak();
      } else if (isFlipped && key === '1') {
        e.preventDefault();
        handleRate('again');
      } else if (isFlipped && key === '2') {
        e.preventDefault();
        handleRate('hard');
      } else if (isFlipped && key === '3') {
        e.preventDefault();
        handleRate('good');
      } else if (isFlipped && key === '4') {
        e.preventDefault();
        handleRate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, handleRate, handleSpeak, isComplete, isFlipped]);

  if (isComplete) {
    const accuracy =
      reviewedCount > 0 ? Math.round((recalledCount / reviewedCount) * 100) : 0;

    return (
      <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="panel-elevation w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                {language.name} · {title}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)]">
                Session complete
              </h2>
            </div>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--match-border)] bg-[var(--match-surface)] text-[var(--match)]"
            >
              <CheckCircle2 className="h-5 w-5" strokeWidth={2.2} />
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 border-y border-[var(--border-subtle)] py-5">
            <div>
              <div className="text-xs text-[var(--ink-muted)]">Reviews</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {reviewedCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--ink-muted)]">Recall rate</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {accuracy}%
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
            {hasNextPack && (
              <button
                type="button"
                onClick={onNextPack}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Next Pack</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            )}
            <button
              type="button"
              onClick={onRestartSession}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2} />
              <span>Practice Again</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap cursor-pointer"
            >
              All Packs
            </button>
          </div>
        </div>
      </section>
    );
  }

  const remaining = Math.max(1, queue.length - currentIdx);
  const progressPct = Math.round(
    (currentIdx / Math.max(1, queue.length)) * 100
  );

  const frontIsNative = direction === 'native-to-en';

  return (
    <section className="safe-bottom mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8">
      {/* Top Study HUD */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>Back</span>
          </button>
          <span className="h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--ink)] whitespace-nowrap">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Direction toggle */}
          <div
            role="group"
            aria-label="Flashcard direction"
            className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-0.5 text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => {
                setDirection('native-to-en');
                setIsFlipped(false);
              }}
              className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap cursor-pointer ${
                direction === 'native-to-en'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {language.id === 'english' ? 'EN → DEF' : `${language.shortCode} → EN`}
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('en-to-native');
                setIsFlipped(false);
              }}
              className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap cursor-pointer ${
                direction === 'en-to-native'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {language.id === 'english' ? 'DEF → EN' : `EN → ${language.shortCode}`}
            </button>
          </div>

          <span className="font-mono text-xs font-medium text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
            {remaining} left
          </span>
        </div>
      </div>

      {/* Slim progress bar */}
      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Flashcard */}
      <div className="flex flex-1 flex-col justify-center">
        <div
          onClick={handleFlip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleFlip();
            }
          }}
          aria-label={isFlipped ? 'Flashcard answer shown' : 'Flip flashcard'}
          className="panel-elevation flex min-h-[290px] w-full flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:min-h-[340px] sm:p-9 cursor-pointer transition-colors hover:border-[var(--accent)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          {/* Card metadata header */}
          <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
            <span className="font-mono tabular-nums">
              #{currentWord.rank}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              {currentWord.pos}
            </span>

            {speechAvailable && (frontIsNative || isFlipped) && (
              <div
                className="flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSlowAudio((prev) => !prev)}
                  aria-pressed={slowAudio}
                  title="Toggle slow pronunciation"
                  className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                    slowAudio
                      ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  0.7×
                </button>
                <button
                  type="button"
                  onClick={() => handleSpeak()}
                  aria-label={`Listen to ${currentWord.word}`}
                  title="Listen (A)"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]/70 px-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Listen</span>
                </button>
              </div>
            )}
          </div>

          {/* Center content */}
          <div className="my-6 flex flex-col items-center justify-center text-center">
            {frontIsNative ? (
              <>
                <div className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl [text-wrap:balance]">
                  {currentWord.word}
                </div>
                {isFlipped ? (
                  <div className="mt-6 w-full max-w-md border-t border-[var(--border-subtle)] pt-5">
                    <div className="font-mono text-sm text-[var(--accent)]">
                      {currentWord.translit}
                    </div>
                    <div className="mt-2 text-2xl font-semibold text-[var(--ink)]">
                      {currentWord.meaning}
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 text-xs text-[var(--ink-muted)]">
                    Tap card or press Space to reveal
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
                  {currentWord.meaning}
                </div>
                {isFlipped ? (
                  <div className="mt-6 w-full max-w-md border-t border-[var(--border-subtle)] pt-5">
                    <div className="text-3xl font-bold text-[var(--ink)] sm:text-4xl">
                      {currentWord.word}
                    </div>
                    <div className="mt-2 font-mono text-sm text-[var(--accent)]">
                      {currentWord.translit}
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 text-xs text-[var(--ink-muted)]">
                    Recall the {language.name} word, then tap to reveal
                  </p>
                )}
              </>
            )}
          </div>

          {/* Bottom spacer / subtle cue */}
          <div className="text-center text-[11px] text-[var(--ink-muted)]">
            {isFlipped ? 'Rate how well you remembered this word' : ''}
          </div>
        </div>

        {/* Action Bar: Reveal or SM-2 Rating Buttons */}
        <div className="mt-5 min-h-[68px]">
          {!isFlipped ? (
            <button
              type="button"
              onClick={handleFlip}
              className="w-full rounded-xl bg-[var(--accent)] py-3.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Show Answer
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {RATING_OPTIONS.map((opt) => (
                <button
                  key={opt.rating}
                  type="button"
                  onClick={() => handleRate(opt.rating)}
                  className={`panel-elevation flex h-[64px] flex-col items-center justify-center rounded-xl border bg-[var(--surface)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${opt.colorClass}`}
                >
                  <span className="text-xs font-bold sm:text-sm">
                    {opt.label}
                  </span>
                  <span className="mt-1 font-mono text-[11px] opacity-80 tabular-nums">
                    {formatIntervalLabel(cardState, opt.rating)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
