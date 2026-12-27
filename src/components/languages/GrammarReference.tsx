import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Volume2, X } from 'lucide-react';
import { isSpeechSupported, speakWord } from '../../languages/speech';
import type {
  GrammarCell,
  GrammarCellData,
  GrammarSection,
  GrammarTable,
} from '../../languages/types';

interface GrammarReferenceProps {
  sections: GrammarSection[];
  speechLang: string;
  languageName: string;
}

function isCellData(cell: GrammarCell): cell is GrammarCellData {
  return typeof cell !== 'string';
}

function cellMatchesQuery(cell: GrammarCell, q: string): boolean {
  if (!isCellData(cell)) {
    return cell.toLowerCase().includes(q);
  }
  return (
    cell.text.toLowerCase().includes(q) ||
    (cell.translit?.toLowerCase().includes(q) ?? false) ||
    (cell.meaning?.toLowerCase().includes(q) ?? false)
  );
}

function looksLikeEndingPattern(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return trimmed.startsWith('-') || trimmed.startsWith('= ');
}

function getIsDesktop(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(min-width: 768px)').matches;
}

function buildDefaultExpanded(
  sections: GrammarSection[],
  expandAll: boolean
): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  let firstMarked = false;
  for (const section of sections) {
    for (const table of section.tables) {
      if (expandAll) {
        map[table.id] = true;
      } else if (!firstMarked) {
        map[table.id] = true;
        firstMarked = true;
      } else {
        map[table.id] = false;
      }
    }
  }
  return map;
}

export function GrammarReference({
  sections,
  speechLang,
  languageName,
}: GrammarReferenceProps) {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    buildDefaultExpanded(sections, getIsDesktop())
  );
  const clearTimerRef = useRef<number | null>(null);
  const speechAvailable = isSpeechSupported();

  useEffect(() => {
    return () => {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  // Reset topic filter if switching to a language whose section IDs differ
  useEffect(() => {
    if (
      topicFilter !== 'all' &&
      !sections.some((section) => section.id === topicFilter)
    ) {
      setTopicFilter('all');
    }
  }, [sections, topicFilter]);

  // Seed default expansion whenever the active topic or language sections change
  useEffect(() => {
    const scoped =
      topicFilter === 'all'
        ? sections
        : sections.filter((section) => section.id === topicFilter);
    setExpandedIds(buildDefaultExpanded(scoped, getIsDesktop()));
  }, [sections, topicFilter]);

  const handleSpeak = (text: string, cellKey: string) => {
    const ok = speakWord(text, speechLang, 0.9);
    if (!ok) return;
    setSpeakingKey(cellKey);
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = window.setTimeout(() => {
      setSpeakingKey((prev) => (prev === cellKey ? null : prev));
    }, 1100);
  };

  const toggleTable = (tableId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [tableId]: !prev[tableId],
    }));
  };

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const scoped =
      topicFilter === 'all'
        ? sections
        : sections.filter((section) => section.id === topicFilter);

    if (!q) return scoped;

    return scoped
      .map((section) => {
        const sectionMetaMatch =
          section.title.toLowerCase().includes(q) ||
          section.shortLabel.toLowerCase().includes(q) ||
          section.description.toLowerCase().includes(q);

        const matchedTables: GrammarTable[] = [];

        for (const table of section.tables) {
          const tableMetaMatch =
            table.title.toLowerCase().includes(q) ||
            (table.note?.toLowerCase().includes(q) ?? false) ||
            table.columns.some((col) => col.toLowerCase().includes(q));

          if (tableMetaMatch) {
            matchedTables.push(table);
            continue;
          }

          const matchedRows = table.rows.filter(
            (row) =>
              row.label.toLowerCase().includes(q) ||
              row.cells.some((cell) => cellMatchesQuery(cell, q))
          );

          if (matchedRows.length > 0) {
            matchedTables.push({ ...table, rows: matchedRows });
          } else if (sectionMetaMatch) {
            matchedTables.push(table);
          }
        }

        if (matchedTables.length === 0) return null;
        return { ...section, tables: matchedTables };
      })
      .filter((s): s is GrammarSection => s !== null);
  }, [searchQuery, sections, topicFilter]);

  const allVisibleTableIds = useMemo(
    () => filteredSections.flatMap((s) => s.tables.map((t) => t.id)),
    [filteredSections]
  );

  const totalTablesShown = allVisibleTableIds.length;
  const hasSearchQuery = searchQuery.trim().length > 0;
  const allExpanded =
    totalTablesShown > 0 &&
    allVisibleTableIds.every((id) => hasSearchQuery || Boolean(expandedIds[id]));

  const handleToggleAll = () => {
    const nextValue = !allExpanded;
    setExpandedIds((prev) => {
      const next = { ...prev };
      for (const id of allVisibleTableIds) {
        next[id] = nextValue;
      }
      return next;
    });
  };

  const renderInteractiveWord = (cell: GrammarCellData, cellKey: string) => {
    const hasSplitEnding =
      cell.stem !== undefined && cell.ending !== undefined;
    const isSpeaking = speakingKey === cellKey;
    const canSpeak = Boolean(cell.speak && speechAvailable);

    const content = (
      <>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className={`text-[13px] sm:text-[14px] font-medium leading-snug ${
              isSpeaking ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
            }`}
          >
            {hasSplitEnding ? (
              <>
                <span>{cell.stem}</span>
                <span className="font-bold text-[var(--accent)]">
                  {cell.ending}
                </span>
              </>
            ) : (
              cell.text
            )}
          </span>
          {canSpeak && (
            <Volume2
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                isSpeaking
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink-muted)]/70 group-hover/word:text-[var(--accent)]'
              }`}
              strokeWidth={2}
            />
          )}
        </div>
        {cell.translit && (
          <div className="mt-0.5 font-mono text-[11px] leading-snug text-[var(--ink-muted)]">
            {cell.translit}
          </div>
        )}
        {cell.meaning && (
          <div className="mt-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
            {cell.meaning}
          </div>
        )}
      </>
    );

    if (!canSpeak) {
      return <div className="min-w-0 py-0.5">{content}</div>;
    }

    return (
      <button
        type="button"
        onClick={() => handleSpeak(cell.speak!, cellKey)}
        aria-label={`Listen to ${cell.speak}`}
        className={`group/word -mx-1.5 block w-full min-h-[40px] rounded-lg px-1.5 py-1 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:scale-[0.985] ${
          isSpeaking
            ? 'bg-[var(--accent-soft)]'
            : 'hover:bg-[var(--surface-muted)]/70'
        }`}
      >
        {content}
      </button>
    );
  };

  return (
    <div>
      {/* Sticky Compact Search & Topic Bar on Mobile; Static Flow on Desktop */}
      <div className="sticky top-[calc(52px+env(safe-area-inset-top))] z-10 -mx-4 mb-4 border-b border-[var(--border-subtle)] bg-[var(--canvas)]/95 px-4 py-2 backdrop-blur-md sm:static sm:mx-0 sm:mb-4 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
        <div className="flex flex-col gap-2 sm:gap-3">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)] sm:left-3.5"
              strokeWidth={2}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search cases, endings, verbs…`}
              aria-label={`Search ${languageName} grammar`}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] pl-9 pr-10 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 sm:h-11 sm:pl-10 sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear grammar search"
                className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Grammar topic filter"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={topicFilter === 'all'}
                onClick={() => setTopicFilter('all')}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 sm:py-2 ${
                  topicFilter === 'all'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                All
              </button>
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  role="tab"
                  aria-selected={topicFilter === section.id}
                  onClick={() => setTopicFilter(section.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 sm:py-2 ${
                    topicFilter === section.id
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {section.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Summary & Expand/Collapse All */}
      {totalTablesShown > 0 && (
        <div className="mb-5 flex items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono tabular-nums whitespace-nowrap">
              {totalTablesShown} {totalTablesShown === 1 ? 'table' : 'tables'}
              {hasSearchQuery ? ' matching' : ''}
            </span>
            {speechAvailable && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">Tap any word to listen</span>
              </>
            )}
          </div>
          {!hasSearchQuery && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="min-h-[36px] rounded-lg px-2 font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allExpanded ? 'Collapse all' : 'Expand all'}
            </button>
          )}
        </div>
      )}

      {/* Empty State */}
      {filteredSections.length === 0 ? (
        <div className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-12 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            No grammar tables matched &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTopicFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-7 sm:gap-10">
          {filteredSections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`grammar-section-${section.id}`}
              className="scroll-mt-[150px] sm:scroll-mt-20"
            >
              <div className="mb-3 sm:mb-4">
                <h2
                  id={`grammar-section-${section.id}`}
                  className="text-lg font-bold tracking-tight text-[var(--ink)] sm:text-xl"
                >
                  {section.title}
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                  {section.description}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:gap-5">
                {section.tables.map((table) => {
                  const isExpanded =
                    hasSearchQuery || Boolean(expandedIds[table.id]);

                  return (
                    <article
                      key={table.id}
                      className="panel-elevation scroll-mt-[150px] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] sm:scroll-mt-20"
                    >
                      {/* Collapsible Card Header */}
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`grammar-table-body-${table.id}`}
                        onClick={() => toggleTable(table.id)}
                        className={`flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--surface-muted)]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] sm:px-5 sm:py-4 ${
                          isExpanded
                            ? 'border-b border-[var(--border-subtle)]'
                            : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h3 className="text-[15px] font-semibold leading-snug text-[var(--ink)]">
                              {table.title}
                            </h3>
                            <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                              {table.rows.length}{' '}
                              {table.rows.length === 1 ? 'row' : 'rows'}
                            </span>
                          </div>
                          {table.note && (
                            <p
                              className={`mt-1 text-xs leading-relaxed text-[var(--ink-muted)] ${
                                isExpanded ? 'block' : 'hidden sm:block'
                              }`}
                            >
                              {table.note}
                            </p>
                          )}
                        </div>

                        <ChevronDown
                          aria-hidden="true"
                          className={`h-5 w-5 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 ${
                            isExpanded ? 'rotate-180 text-[var(--ink)]' : ''
                          }`}
                          strokeWidth={2}
                        />
                      </button>

                      {/* Expanded Content: Grammar Table on All Viewports */}
                      {isExpanded && (
                        <div
                          id={`grammar-table-body-${table.id}`}
                          className="overflow-x-auto overscroll-x-contain"
                        >
                          <table className="w-full min-w-[460px] border-collapse text-left text-sm sm:min-w-[560px]">
                            <thead>
                              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 text-[11px] text-[var(--ink-muted)] sm:text-xs">
                                {table.columns.map((col, colIdx) => (
                                  <th
                                    key={`${table.id}-col-${colIdx}`}
                                    className={`px-3 py-2.5 font-medium whitespace-nowrap sm:px-4 ${
                                      colIdx === 0
                                        ? 'sticky left-0 z-10 border-r border-[var(--border-subtle)] bg-[var(--surface-muted)]'
                                        : 'border-r border-[var(--border-subtle)]/40 last:border-r-0'
                                    }`}
                                  >
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-subtle)]">
                              {table.rows.map((row, rowIdx) => (
                                <tr
                                  key={`${table.id}-r-${rowIdx}`}
                                  className="group transition-colors hover:bg-[var(--surface-muted)]/30"
                                >
                                  <th
                                    scope="row"
                                    className="sticky left-0 z-10 border-r border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2.5 align-top text-xs font-semibold text-[var(--ink)] whitespace-nowrap group-hover:bg-[var(--surface-muted)]/40 transition-colors sm:px-4 sm:py-3"
                                  >
                                    {row.label}
                                  </th>

                                  {row.cells.map((cell, cellIdx) => {
                                    const cellKey = `${table.id}-r-${rowIdx}-${cellIdx}`;
                                    if (!isCellData(cell)) {
                                      const mono = looksLikeEndingPattern(cell);
                                      return (
                                        <td
                                          key={cellKey}
                                          className={`border-r border-[var(--border-subtle)]/40 px-3 py-2.5 align-top last:border-r-0 sm:px-4 sm:py-3 ${
                                            mono
                                              ? 'font-mono text-xs font-semibold text-[var(--accent)] whitespace-nowrap'
                                              : 'text-xs leading-relaxed text-[var(--ink-secondary)]'
                                          }`}
                                        >
                                          {cell}
                                        </td>
                                      );
                                    }

                                    return (
                                      <td
                                        key={cellKey}
                                        className="border-r border-[var(--border-subtle)]/40 px-3 py-2 align-top last:border-r-0 sm:px-4 sm:py-2.5"
                                      >
                                        {renderInteractiveWord(cell, cellKey)}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
