import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Volume2, X } from 'lucide-react';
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

export function GrammarReference({
  sections,
  speechLang,
  languageName,
}: GrammarReferenceProps) {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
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

  const totalTablesShown = useMemo(
    () => filteredSections.reduce((sum, s) => sum + s.tables.length, 0),
    [filteredSections]
  );

  const isFiltering = topicFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div>
      {/* Search & Topic Filter Toolbar */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
              placeholder={`Search ${languageName} cases, endings, verbs, pronouns, prepositions…`}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] pl-10 pr-9 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear grammar search"
                className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="font-mono text-xs text-[var(--ink-muted)] tabular-nums sm:text-right whitespace-nowrap shrink-0">
            {totalTablesShown} {totalTablesShown === 1 ? 'table' : 'tables'}
            {isFiltering ? ' matching' : ''}
          </div>
        </div>

        <div className="overflow-x-auto pb-1 -mx-1 px-1">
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
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* Empty State */}
      {filteredSections.length === 0 ? (
        <div className="panel-elevation rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-14 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            No grammar tables matched &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTopicFilter('all');
            }}
            className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {filteredSections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`grammar-section-${section.id}`}
            >
              <div className="mb-4">
                <h2
                  id={`grammar-section-${section.id}`}
                  className="text-xl font-bold tracking-tight text-[var(--ink)]"
                >
                  {section.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {section.description}
                </p>
              </div>

              <div className="flex flex-col gap-5">
                {section.tables.map((table) => (
                  <article
                    key={table.id}
                    className="panel-elevation overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]"
                  >
                    <div className="border-b border-[var(--border-subtle)] px-5 py-4">
                      <h3 className="text-[15px] font-semibold text-[var(--ink)]">
                        {table.title}
                      </h3>
                      {table.note && (
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {table.note}
                        </p>
                      )}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/55 text-xs text-[var(--ink-muted)]">
                            {table.columns.map((col, colIdx) => (
                              <th
                                key={`${table.id}-col-${colIdx}`}
                                className={`px-4 py-2.5 font-medium whitespace-nowrap ${
                                  colIdx === 0
                                    ? 'sticky left-0 z-10 border-r border-[var(--border-subtle)]/70 bg-[var(--surface-muted)]'
                                    : ''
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
                              key={`${table.id}-row-${rowIdx}`}
                              className="group transition-colors hover:bg-[var(--surface-muted)]/35"
                            >
                              <th
                                scope="row"
                                className="sticky left-0 z-10 border-r border-[var(--border-subtle)]/70 bg-[var(--surface)] px-4 py-3 align-top text-xs font-semibold text-[var(--ink)] whitespace-nowrap group-hover:bg-[var(--surface-muted)]/45 transition-colors"
                              >
                                {row.label}
                              </th>

                              {row.cells.map((cell, cellIdx) => {
                                const cellKey = `${table.id}-${rowIdx}-${cellIdx}`;
                                if (!isCellData(cell)) {
                                  const mono = looksLikeEndingPattern(cell);
                                  return (
                                    <td
                                      key={cellKey}
                                      className={`px-4 py-3 align-top ${
                                        mono
                                          ? 'font-mono text-xs font-medium text-[var(--accent)]'
                                          : 'text-xs leading-relaxed text-[var(--ink-secondary)]'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  );
                                }

                                const hasSplitEnding =
                                  cell.stem !== undefined &&
                                  cell.ending !== undefined;
                                const isSpeaking = speakingKey === cellKey;

                                return (
                                  <td
                                    key={cellKey}
                                    className="px-4 py-3 align-top"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <div className="text-[14px] font-medium leading-snug text-[var(--ink)]">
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
                                      </div>

                                      {cell.speak && speechAvailable && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleSpeak(cell.speak!, cellKey)
                                          }
                                          aria-label={`Play pronunciation for ${cell.speak}`}
                                          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                                            isSpeaking
                                              ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                                              : 'text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent)]'
                                          }`}
                                        >
                                          <Volume2
                                            className="h-3.5 w-3.5"
                                            strokeWidth={2}
                                          />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
