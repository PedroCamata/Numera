import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eraser,
  Lightbulb,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Trophy,
  Undo2,
} from 'lucide-react';
import { soundEngine } from '../../game/audio';
import { formatTime } from '../../game/levels';
import type { GameModuleProps } from '../types';
import {
  SUDOKU_DIFFICULTIES,
  SUDOKU_MAX_MISTAKES,
  calculateSudokuScore,
  clearPeerNotes,
  countRemainingDigits,
  generateSudokuSession,
  isPuzzleSolved,
} from './engine';
import {
  clearSavedSudokuSession,
  loadSavedSudokuSession,
  loadSudokuRecords,
  saveSudokuRecords,
  saveSudokuSession,
} from './storage';
import { SudokuGrid } from './SudokuGrid';
import type {
  SudokuCompletionData,
  SudokuDifficulty,
  SudokuRecordsMap,
  SudokuSession,
} from './types';

export function SudokuGame({ onExitToHub, onActivePlayChange }: GameModuleProps) {
  const [records, setRecords] = useState<SudokuRecordsMap>(() =>
    loadSudokuRecords()
  );
  const [savedSession, setSavedSession] = useState<SudokuSession | null>(() =>
    loadSavedSudokuSession()
  );
  const [session, setSession] = useState<SudokuSession | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [completionData, setCompletionData] =
    useState<SudokuCompletionData | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    onActivePlayChange?.(session !== null);
    return () => onActivePlayChange?.(false);
  }, [onActivePlayChange, session]);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Run elapsed timer while actively playing
  useEffect(() => {
    if (!session || session.status !== 'playing') {
      stopTimer();
      return;
    }
    lastTickRef.current = Date.now();
    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      setSession((prev) => {
        if (!prev || prev.status !== 'playing') return prev;
        const next = { ...prev, elapsedMs: prev.elapsedMs + delta };
        return next;
      });
    }, 500);

    return () => stopTimer();
  }, [session?.id, session?.status, stopTimer]);

  // Persist active game progress locally whenever meaningful state changes
  useEffect(() => {
    if (!session) return;
    if (session.status === 'won' || session.status === 'lost') {
      clearSavedSudokuSession();
      setSavedSession(null);
      return;
    }
    saveSudokuSession(session);
  }, [session]);

  const startNewGame = useCallback((difficulty: SudokuDifficulty) => {
    const fresh = generateSudokuSession(difficulty);
    setCompletionData(null);
    setNotesMode(false);
    setSelectedIndex(null);
    setSession(fresh);
    saveSudokuSession(fresh);
    setSavedSession(fresh);
  }, []);

  const resumeSavedGame = useCallback(() => {
    const existing = savedSession ?? loadSavedSudokuSession();
    if (!existing) return;
    setCompletionData(null);
    setNotesMode(false);
    setSelectedIndex(null);
    setSession({ ...existing, status: 'playing' });
  }, [savedSession]);

  const retrySamePuzzle = useCallback(() => {
    if (!session) return;
    const reset: SudokuSession = {
      ...session,
      id: `sdk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      values: [...session.initialBoard],
      notes: Array.from({ length: 81 }, () => []),
      locked: session.initialBoard.map((v) => v !== 0),
      mistakes: 0,
      hintsLeft: 3,
      hintsUsed: 0,
      elapsedMs: 0,
      status: 'playing',
      undoStack: [],
      updatedAt: Date.now(),
    };
    setCompletionData(null);
    setNotesMode(false);
    setSelectedIndex(null);
    setSession(reset);
  }, [session]);

  const backToDifficulties = useCallback(() => {
    stopTimer();
    if (session && (session.status === 'playing' || session.status === 'paused')) {
      saveSudokuSession({ ...session, status: 'playing' });
      setSavedSession({ ...session, status: 'playing' });
    }
    setCompletionData(null);
    setSession(null);
  }, [session, stopTimer]);

  const finishGame = useCallback(
    (finalSession: SudokuSession, won: boolean) => {
      const config =
        SUDOKU_DIFFICULTIES.find((d) => d.id === finalSession.difficulty) ??
        SUDOKU_DIFFICULTIES[0];

      if (!won) {
        soundEngine.playMismatch();
        setCompletionData({
          difficulty: config,
          won: false,
          score: 0,
          timeMs: finalSession.elapsedMs,
          mistakes: finalSession.mistakes,
          hintsUsed: finalSession.hintsUsed,
          previousRecord: records[config.id] ?? null,
          newBestScore: false,
          newBestTime: false,
          newBestMistakes: false,
        });
        return;
      }

      const score = calculateSudokuScore(
        config,
        finalSession.elapsedMs,
        finalSession.mistakes,
        finalSession.hintsUsed
      );
      const prev = records[config.id] ?? null;
      const newBestScore = !prev || score > prev.bestScore;
      const newBestTime = !prev || finalSession.elapsedMs < prev.bestTimeMs;
      const newBestMistakes =
        !prev || finalSession.mistakes < prev.fewestMistakes;

      const updated: SudokuRecordsMap = {
        ...records,
        [config.id]: {
          bestScore: prev ? Math.max(prev.bestScore, score) : score,
          bestTimeMs: prev
            ? Math.min(prev.bestTimeMs, finalSession.elapsedMs)
            : finalSession.elapsedMs,
          fewestMistakes: prev
            ? Math.min(prev.fewestMistakes, finalSession.mistakes)
            : finalSession.mistakes,
          solvedCount: prev ? prev.solvedCount + 1 : 1,
        },
      };

      setRecords(updated);
      saveSudokuRecords(updated);
      soundEngine.playComplete();

      setCompletionData({
        difficulty: config,
        won: true,
        score,
        timeMs: finalSession.elapsedMs,
        mistakes: finalSession.mistakes,
        hintsUsed: finalSession.hintsUsed,
        previousRecord: prev,
        newBestScore,
        newBestTime,
        newBestMistakes,
      });
    },
    [records]
  );

  const handleDigitInput = useCallback(
    (digit: number) => {
      if (!session || session.status !== 'playing' || selectedIndex === null) {
        return;
      }
      if (session.locked[selectedIndex]) return;

      const undoEntry = {
        values: [...session.values],
        notes: session.notes.map((n) => [...n]),
      };

      if (notesMode) {
        // Cannot add notes to a cell that already holds a value
        if (session.values[selectedIndex] !== 0) return;
        const currentNotes = session.notes[selectedIndex];
        const nextCellNotes = currentNotes.includes(digit)
          ? currentNotes.filter((n) => n !== digit)
          : [...currentNotes, digit].sort((a, b) => a - b);
        const nextNotes = session.notes.map((n, i) =>
          i === selectedIndex ? nextCellNotes : n
        );
        soundEngine.playNote();
        setSession({
          ...session,
          notes: nextNotes,
          undoStack: [...session.undoStack, undoEntry],
        });
        return;
      }

      // Placing a digit
      if (session.values[selectedIndex] === digit) return;
      const isCorrect = session.solution[selectedIndex] === digit;
      const nextValues = [...session.values];
      nextValues[selectedIndex] = digit;

      if (isCorrect) {
        const nextNotes = clearPeerNotes(session.notes, selectedIndex, digit);
        const solved = isPuzzleSolved(nextValues, session.solution);
        const nextSession: SudokuSession = {
          ...session,
          values: nextValues,
          notes: nextNotes,
          status: solved ? 'won' : 'playing',
          undoStack: [...session.undoStack, undoEntry],
        };
        setSession(nextSession);
        if (solved) {
          finishGame(nextSession, true);
        } else {
          soundEngine.playMatch();
        }
      } else {
        const nextMistakes = session.mistakes + 1;
        const lost = nextMistakes >= SUDOKU_MAX_MISTAKES;
        const nextSession: SudokuSession = {
          ...session,
          values: nextValues,
          mistakes: nextMistakes,
          status: lost ? 'lost' : 'playing',
          undoStack: [...session.undoStack, undoEntry],
        };
        setSession(nextSession);
        if (lost) {
          finishGame(nextSession, false);
        } else {
          soundEngine.playMismatch();
        }
      }
    },
    [finishGame, notesMode, selectedIndex, session]
  );

  const handleErase = useCallback(() => {
    if (!session || session.status !== 'playing' || selectedIndex === null) {
      return;
    }
    if (session.locked[selectedIndex]) return;
    if (
      session.values[selectedIndex] === 0 &&
      session.notes[selectedIndex].length === 0
    ) {
      return;
    }

    const undoEntry = {
      values: [...session.values],
      notes: session.notes.map((n) => [...n]),
    };

    const nextValues = [...session.values];
    nextValues[selectedIndex] = 0;
    const nextNotes = session.notes.map((n, i) =>
      i === selectedIndex ? [] : n
    );

    soundEngine.playFlip();
    setSession({
      ...session,
      values: nextValues,
      notes: nextNotes,
      undoStack: [...session.undoStack, undoEntry],
    });
  }, [selectedIndex, session]);

  const handleUndo = useCallback(() => {
    if (!session || session.status !== 'playing') return;
    if (session.undoStack.length === 0) return;

    const last = session.undoStack[session.undoStack.length - 1];
    soundEngine.playFlip();
    setSession({
      ...session,
      values: last.values,
      notes: last.notes,
      undoStack: session.undoStack.slice(0, -1),
    });
  }, [session]);

  const handleHint = useCallback(() => {
    if (!session || session.status !== 'playing') return;
    if (session.hintsLeft <= 0) return;

    let target = selectedIndex;
    if (
      target === null ||
      session.locked[target] ||
      session.values[target] === session.solution[target]
    ) {
      target = session.values.findIndex((v, i) => v !== session.solution[i]);
    }
    if (target === -1) return;

    const digit = session.solution[target];
    const nextValues = [...session.values];
    nextValues[target] = digit;
    const nextNotes = clearPeerNotes(session.notes, target, digit);
    const nextLocked = [...session.locked];
    nextLocked[target] = true;
    const solved = isPuzzleSolved(nextValues, session.solution);

    const nextSession: SudokuSession = {
      ...session,
      values: nextValues,
      notes: nextNotes,
      locked: nextLocked,
      hintsLeft: session.hintsLeft - 1,
      hintsUsed: session.hintsUsed + 1,
      status: solved ? 'won' : 'playing',
      undoStack: [],
    };

    setSelectedIndex(target);
    setSession(nextSession);
    if (solved) {
      finishGame(nextSession, true);
    } else {
      soundEngine.playHint();
    }
  }, [finishGame, selectedIndex, session]);

  const handleTogglePause = useCallback(() => {
    if (!session) return;
    if (session.status === 'playing') {
      setSession({ ...session, status: 'paused' });
    } else if (session.status === 'paused') {
      setSession({ ...session, status: 'playing' });
    }
  }, [session]);

  // Keyboard support
  useEffect(() => {
    if (!session || completionData) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key.toLowerCase() === 'z' && session.status === 'playing') {
          e.preventDefault();
          handleUndo();
        }
        return;
      }

      const key = e.key;

      if (key.toLowerCase() === 'p') {
        e.preventDefault();
        handleTogglePause();
        return;
      }

      if (session.status !== 'playing') return;

      if (/^[1-9]$/.test(key)) {
        e.preventDefault();
        handleDigitInput(Number(key));
      } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
        e.preventDefault();
        handleErase();
      } else if (key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesMode((prev) => !prev);
      } else if (key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (key.toLowerCase() === 'h') {
        e.preventDefault();
        handleHint();
      } else if (
        key === 'ArrowUp' ||
        key === 'ArrowDown' ||
        key === 'ArrowLeft' ||
        key === 'ArrowRight'
      ) {
        e.preventDefault();
        setSelectedIndex((prev) => {
          if (prev === null) return 0;
          if (key === 'ArrowUp') return prev >= 9 ? prev - 9 : prev;
          if (key === 'ArrowDown') return prev < 72 ? prev + 9 : prev;
          if (key === 'ArrowLeft') return prev % 9 > 0 ? prev - 1 : prev;
          return prev % 9 < 8 ? prev + 1 : prev;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    completionData,
    handleDigitInput,
    handleErase,
    handleHint,
    handleTogglePause,
    handleUndo,
    session,
  ]);

  const remainingDigits = useMemo(() => {
    if (!session) return Array<number>(10).fill(9);
    return countRemainingDigits(session.values, session.solution);
  }, [session?.values, session?.solution]);

  // Difficulty selection screen
  if (!session) {
    const totalSolved = SUDOKU_DIFFICULTIES.reduce(
      (sum, d) => sum + (records[d.id]?.solvedCount ?? 0),
      0
    );
    const savedDiff = savedSession
      ? SUDOKU_DIFFICULTIES.find((d) => d.id === savedSession.difficulty)
      : null;

    return (
      <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={onExitToHub}
          className="mb-6 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          <span>All games</span>
        </button>

        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl [text-wrap:balance]">
              Sudoku
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Every puzzle is generated with a single unique solution. Use pencil
              notes to map candidates, undo freely, and keep mistakes under three.
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-sm text-[var(--ink-muted)] whitespace-nowrap">
              <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
                {totalSolved}
              </span>{' '}
              solved
            </div>
            {savedSession && savedDiff ? (
              <button
                type="button"
                onClick={resumeSavedGame}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Play className="h-4 w-4" strokeWidth={2.2} />
                <span>Resume {savedDiff.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startNewGame('easy')}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>Start Easy</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>

        {savedSession && savedDiff && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4">
            <div className="text-sm text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink)]">
                In progress: {savedDiff.name}
              </span>
              <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {formatTime(savedSession.elapsedMs)}
              </span>
              <span className="mx-2 text-[var(--ink-muted)]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {savedSession.mistakes}/{SUDOKU_MAX_MISTAKES} mistakes
              </span>
            </div>
            <button
              type="button"
              onClick={resumeSavedGame}
              className="text-sm font-semibold text-[var(--accent)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Continue puzzle
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {SUDOKU_DIFFICULTIES.map((diff, idx) => {
            const rec = records[diff.id];
            return (
              <button
                key={diff.id}
                type="button"
                onClick={() => startNewGame(diff.id)}
                className="panel-elevation group flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <span className="font-mono font-medium tabular-nums">
                      Tier 0{idx + 1}
                    </span>
                    <span className="font-mono tabular-nums">
                      {diff.clues} starting clues
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold tracking-tight text-[var(--ink)]">
                    {diff.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {diff.subtitle}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  {rec ? (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                      <span className="font-semibold text-[var(--ink)]">
                        {formatTime(rec.bestTimeMs)}
                      </span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span>{rec.bestScore.toLocaleString()} pts</span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span>{rec.solvedCount} solved</span>
                    </div>
                  ) : (
                    <span className="text-xs text-[var(--ink-muted)]">
                      No record yet
                    </span>
                  )}
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] shrink-0"
                    strokeWidth={2}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  const diffConfig =
    SUDOKU_DIFFICULTIES.find((d) => d.id === session.difficulty) ??
    SUDOKU_DIFFICULTIES[0];
  const anyNewBest =
    completionData &&
    (completionData.newBestScore ||
      completionData.newBestTime ||
      completionData.newBestMistakes);

  return (
    <section className="safe-bottom mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-3 py-4 sm:px-6 sm:py-6">
      {/* Unobtrusive HUD */}
      <div className="mb-4 flex w-full max-w-[496px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={backToDifficulties}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>Levels</span>
          </button>
          <span className="h-4 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--ink)] whitespace-nowrap">
            {diffConfig.name}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 font-mono text-xs sm:text-sm text-[var(--ink-secondary)] tabular-nums">
            <span
              className={
                session.mistakes >= SUDOKU_MAX_MISTAKES - 1
                  ? 'font-semibold text-red-600 dark:text-red-400'
                  : ''
              }
            >
              {session.mistakes}/{SUDOKU_MAX_MISTAKES}{' '}
              <span className="font-sans text-[11px] sm:text-xs text-[var(--ink-muted)]">
                mistakes
              </span>
            </span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">
              ·
            </span>
            <span className="font-semibold text-[var(--ink)]">
              {formatTime(session.elapsedMs)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleTogglePause}
            aria-label={session.status === 'paused' ? 'Resume game' : 'Pause game'}
            title={session.status === 'paused' ? 'Resume (P)' : 'Pause (P)'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {session.status === 'paused' ? (
              <Play className="h-4 w-4" strokeWidth={2} />
            ) : (
              <Pause className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* 9x9 Grid */}
      <SudokuGrid
        values={session.values}
        solution={session.solution}
        notes={session.notes}
        locked={session.locked}
        selectedIndex={selectedIndex}
        isPaused={session.status === 'paused'}
        onSelectCell={setSelectedIndex}
        onResume={handleTogglePause}
      />

      {/* Action Toolbar */}
      <div className="mt-4 grid w-full max-w-[496px] grid-cols-4 gap-2">
        <button
          type="button"
          onClick={handleUndo}
          disabled={session.undoStack.length === 0 || session.status !== 'playing'}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 disabled:cursor-default transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Undo2 className="h-4 w-4" strokeWidth={2} />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={handleErase}
          disabled={
            session.status !== 'playing' ||
            selectedIndex === null ||
            session.locked[selectedIndex]
          }
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 disabled:cursor-default transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Eraser className="h-4 w-4" strokeWidth={2} />
          <span>Erase</span>
        </button>

        <button
          type="button"
          onClick={() => setNotesMode((prev) => !prev)}
          aria-pressed={notesMode}
          disabled={session.status !== 'playing'}
          className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            notesMode
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
              : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
          }`}
        >
          <Pencil className="h-4 w-4" strokeWidth={2} />
          <span>Notes</span>
        </button>

        <button
          type="button"
          onClick={handleHint}
          disabled={session.hintsLeft <= 0 || session.status !== 'playing'}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 disabled:cursor-default transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <Lightbulb className="h-4 w-4" strokeWidth={2} />
          <span className="font-mono tabular-nums">Hint {session.hintsLeft}</span>
        </button>
      </div>

      {/* Touch-friendly 1-9 Number Pad */}
      <div
        role="group"
        aria-label="Number pad"
        className="mt-3 grid w-full max-w-[496px] grid-cols-9 gap-1.5 sm:gap-2"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
          const left = remainingDigits[digit];
          const isDone = left === 0 && !notesMode;
          return (
            <button
              key={digit}
              type="button"
              disabled={session.status !== 'playing' || isDone}
              onClick={() => handleDigitInput(digit)}
              aria-label={`Enter ${digit}, ${left} remaining`}
              className={`panel-elevation flex h-14 flex-col items-center justify-center rounded-xl border transition-all duration-100 touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:translate-y-0.5 ${
                isDone
                  ? 'border-[var(--border-subtle)]/60 bg-[var(--surface-muted)]/60 opacity-40 cursor-default shadow-none'
                  : 'border-[var(--border-subtle)] bg-[var(--surface)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              <span className="font-mono text-lg font-semibold leading-none tabular-nums sm:text-xl">
                {digit}
              </span>
              <span className="mt-1 font-mono text-[10px] leading-none text-[var(--ink-muted)] tabular-nums">
                {left}
              </span>
            </button>
          );
        })}
      </div>

      {/* Victory / Game Over Dialog */}
      {completionData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sudoku-complete-title"
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
        >
          <div className="panel-elevation w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                  Sudoku · {completionData.difficulty.name}
                </p>
                <h2
                  id="sudoku-complete-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)]"
                >
                  {completionData.won ? 'Puzzle solved' : 'Out of mistakes'}
                </h2>
              </div>
              <span
                aria-hidden="true"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  completionData.won
                    ? 'bg-[var(--match-surface)] text-[var(--match)] border-[var(--match-border)]'
                    : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30'
                }`}
              >
                {completionData.won ? (
                  <CheckCircle2 className="h-5 w-5" strokeWidth={2.2} />
                ) : (
                  <AlertCircle className="h-5 w-5" strokeWidth={2.2} />
                )}
              </span>
            </div>

            {completionData.won && anyNewBest && (
              <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--match)]">
                <Trophy className="h-4 w-4" strokeWidth={2.2} />
                <span>
                  {completionData.previousRecord
                    ? 'New personal best achieved'
                    : 'First solve recorded'}
                </span>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--border-subtle)] py-5">
              <div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {completionData.won ? 'Score' : 'Mistakes'}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                  {completionData.won
                    ? completionData.score.toLocaleString()
                    : `${completionData.mistakes}/${SUDOKU_MAX_MISTAKES}`}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--ink-muted)]">Time</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                  {formatTime(completionData.timeMs)}
                </div>
              </div>
              {completionData.won && (
                <>
                  <div>
                    <div className="text-xs text-[var(--ink-muted)]">Mistakes</div>
                    <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                      {completionData.mistakes}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--ink-muted)]">Hints used</div>
                    <div className="mt-1 font-mono text-2xl font-semibold text-[var(--ink)] tabular-nums">
                      {completionData.hintsUsed}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
              <button
                type="button"
                onClick={() => startNewGame(completionData.difficulty.id)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>New Puzzle</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>

              {!completionData.won && (
                <button
                  type="button"
                  onClick={retrySamePuzzle}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={2} />
                  <span>Retry</span>
                </button>
              )}

              <button
                type="button"
                onClick={backToDifficulties}
                className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors whitespace-nowrap cursor-pointer"
              >
                Difficulties
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
