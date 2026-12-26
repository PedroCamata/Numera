import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CompleteSummary } from '../../components/CompleteSummary';
import { GameBoard } from '../../components/GameBoard';
import { LevelSelect } from '../../components/LevelSelect';
import { soundEngine } from '../../game/audio';
import {
  LEVELS,
  MISMATCH_DELAY_MS,
  PEEK_DURATION_MS,
  calculateScore,
  createDeck,
} from '../../game/levels';
import { loadRecords, saveRecords } from '../../game/storage';
import type {
  CompletionSummaryData,
  GamePhase,
  LevelConfig,
  RecordsMap,
  Tile,
} from '../../game/types';
import type { GameModuleProps } from '../types';

export function MemoryGame({ onExitToHub, onActivePlayChange }: GameModuleProps) {
  const [records, setRecords] = useState<RecordsMap>(() => loadRecords());
  const [isPlayingBoard, setIsPlayingBoard] = useState(false);

  const [currentLevel, setCurrentLevel] = useState<LevelConfig>(LEVELS[0]);
  const [phase, setPhase] = useState<GamePhase>('PEEKING');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [isMismatchPair, setIsMismatchPair] = useState(false);
  const [moves, setMoves] = useState(0);
  const [peekRemainingMs, setPeekRemainingMs] = useState(PEEK_DURATION_MS);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [completionData, setCompletionData] =
    useState<CompletionSummaryData | null>(null);

  const peekTimerRef = useRef<number | null>(null);
  const playTimerRef = useRef<number | null>(null);
  const resolveTimeoutRef = useRef<number | null>(null);
  const peekEndAtRef = useRef<number>(0);
  const playStartAtRef = useRef<number>(0);

  useEffect(() => {
    onActivePlayChange?.(isPlayingBoard);
    return () => onActivePlayChange?.(false);
  }, [isPlayingBoard, onActivePlayChange]);

  const clearAllTimers = useCallback(() => {
    if (peekTimerRef.current !== null) {
      window.clearInterval(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    if (playTimerRef.current !== null) {
      window.clearInterval(playTimerRef.current);
      playTimerRef.current = null;
    }
    if (resolveTimeoutRef.current !== null) {
      window.clearTimeout(resolveTimeoutRef.current);
      resolveTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const beginPlayPhase = useCallback(() => {
    if (peekTimerRef.current !== null) {
      window.clearInterval(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    setPeekRemainingMs(0);
    setPhase('PLAYING');
    playStartAtRef.current = Date.now();
    setElapsedMs(0);
    soundEngine.playStart();

    playTimerRef.current = window.setInterval(() => {
      setElapsedMs(Date.now() - playStartAtRef.current);
    }, 200);
  }, []);

  const startLevel = useCallback(
    (level: LevelConfig) => {
      clearAllTimers();
      setCurrentLevel(level);
      setTiles(createDeck(level));
      setSelectedIndices([]);
      setIsMismatchPair(false);
      setMoves(0);
      setElapsedMs(0);
      setCompletionData(null);
      setPeekRemainingMs(PEEK_DURATION_MS);
      setPhase('PEEKING');
      setIsPlayingBoard(true);

      peekEndAtRef.current = Date.now() + PEEK_DURATION_MS;
      peekTimerRef.current = window.setInterval(() => {
        const remaining = peekEndAtRef.current - Date.now();
        if (remaining <= 0) {
          beginPlayPhase();
        } else {
          setPeekRemainingMs(remaining);
        }
      }, 50);
    },
    [beginPlayPhase, clearAllTimers]
  );

  const handleBackToLevels = useCallback(() => {
    clearAllTimers();
    setCompletionData(null);
    setIsPlayingBoard(false);
  }, [clearAllTimers]);

  const handleSkipPeek = useCallback(() => {
    if (phase === 'PEEKING') beginPlayPhase();
  }, [beginPlayPhase, phase]);

  const handleRestart = useCallback(() => {
    startLevel(currentLevel);
  }, [currentLevel, startLevel]);

  const finalizeLevel = useCallback(
    (finalMoves: number, finalElapsedMs: number) => {
      if (playTimerRef.current !== null) {
        window.clearInterval(playTimerRef.current);
        playTimerRef.current = null;
      }
      setElapsedMs(finalElapsedMs);

      const { score, accuracy } = calculateScore(
        currentLevel,
        finalMoves,
        finalElapsedMs
      );
      const prev = records[currentLevel.id] ?? null;
      const newBestScore = !prev || score > prev.bestScore;
      const newBestMoves = !prev || finalMoves < prev.bestMoves;
      const newBestTime = !prev || finalElapsedMs < prev.bestTimeMs;

      const updatedRecord = {
        bestScore: prev ? Math.max(prev.bestScore, score) : score,
        bestMoves: prev ? Math.min(prev.bestMoves, finalMoves) : finalMoves,
        bestTimeMs: prev
          ? Math.min(prev.bestTimeMs, finalElapsedMs)
          : finalElapsedMs,
        completions: prev ? prev.completions + 1 : 1,
      };

      const nextRecords: RecordsMap = {
        ...records,
        [currentLevel.id]: updatedRecord,
      };
      setRecords(nextRecords);
      saveRecords(nextRecords);

      setPhase('COMPLETE');
      soundEngine.playComplete();

      resolveTimeoutRef.current = window.setTimeout(() => {
        setCompletionData({
          level: currentLevel,
          score,
          moves: finalMoves,
          timeMs: finalElapsedMs,
          accuracy,
          previousRecord: prev,
          newBestScore,
          newBestMoves,
          newBestTime,
        });
        resolveTimeoutRef.current = null;
      }, 320);
    },
    [currentLevel, records]
  );

  const handleTileSelect = useCallback(
    (index: number) => {
      if (phase !== 'PLAYING') return;
      const targetTile = tiles[index];
      if (!targetTile || targetTile.status !== 'hidden') return;
      if (selectedIndices.includes(index)) return;

      soundEngine.playFlip();

      const nextTiles = tiles.map((t, i) =>
        i === index ? { ...t, status: 'revealed' as const } : t
      );

      if (selectedIndices.length === 0) {
        setTiles(nextTiles);
        setSelectedIndices([index]);
        return;
      }

      const firstIndex = selectedIndices[0];
      const firstTile = tiles[firstIndex];
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (firstTile.value === targetTile.value) {
        const matchedTiles = nextTiles.map((t, i) =>
          i === firstIndex || i === index
            ? { ...t, status: 'matched' as const }
            : t
        );
        setTiles(matchedTiles);
        setSelectedIndices([]);
        setIsMismatchPair(false);

        const allMatched = matchedTiles.every((t) => t.status === 'matched');
        if (allMatched) {
          const finalElapsed = Math.max(250, Date.now() - playStartAtRef.current);
          finalizeLevel(nextMoves, finalElapsed);
        } else {
          soundEngine.playMatch();
        }
      } else {
        setTiles(nextTiles);
        setSelectedIndices([firstIndex, index]);
        setIsMismatchPair(true);
        setPhase('RESOLVING');
        soundEngine.playMismatch();

        resolveTimeoutRef.current = window.setTimeout(() => {
          setTiles((prev) =>
            prev.map((t, i) =>
              i === firstIndex || i === index
                ? { ...t, status: 'hidden' as const }
                : t
            )
          );
          setSelectedIndices([]);
          setIsMismatchPair(false);
          setPhase('PLAYING');
          resolveTimeoutRef.current = null;
        }, MISMATCH_DELAY_MS);
      }
    },
    [finalizeLevel, moves, phase, selectedIndices, tiles]
  );

  useEffect(() => {
    if (!isPlayingBoard) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'r' && !completionData) {
        e.preventDefault();
        handleRestart();
      } else if (key === 's' && phase === 'PEEKING') {
        e.preventDefault();
        handleSkipPeek();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completionData, handleRestart, handleSkipPeek, isPlayingBoard, phase]);

  const matchedPairs = Math.floor(
    tiles.filter((t) => t.status === 'matched').length / 2
  );
  const currentLevelIdx = LEVELS.findIndex((l) => l.id === currentLevel.id);
  const nextLevel =
    currentLevelIdx >= 0 && currentLevelIdx < LEVELS.length - 1
      ? LEVELS[currentLevelIdx + 1]
      : null;

  if (!isPlayingBoard) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <div className="px-4 pt-8 sm:px-6 sm:pt-10 -mb-6">
          <button
            type="button"
            onClick={onExitToHub}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            <span>All games</span>
          </button>
        </div>
        <LevelSelect
          levels={LEVELS}
          records={records}
          onStartLevel={startLevel}
        />
      </div>
    );
  }

  return (
    <>
      <GameBoard
        level={currentLevel}
        tiles={tiles}
        phase={phase}
        peekRemainingMs={peekRemainingMs}
        elapsedMs={elapsedMs}
        moves={moves}
        matchedPairs={matchedPairs}
        selectedIndices={selectedIndices}
        isMismatchPair={isMismatchPair}
        onTileSelect={handleTileSelect}
        onSkipPeek={handleSkipPeek}
        onRestart={handleRestart}
        onBackToLevels={handleBackToLevels}
      />

      {completionData && (
        <CompleteSummary
          data={completionData}
          hasNextLevel={Boolean(nextLevel)}
          onNextLevel={() => {
            if (nextLevel) startLevel(nextLevel);
          }}
          onReplay={handleRestart}
          onAllLevels={handleBackToLevels}
        />
      )}
    </>
  );
}
