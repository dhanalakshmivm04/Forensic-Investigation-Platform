import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Table2,
  Search,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';
import type { EvidenceDocument, EvidenceCitation, QueryAnswer } from '../types';
import { formatBytes, formatShortDate, parseCitationTokens } from '../utils/format';

interface ExplorerViewProps {
  documents: EvidenceDocument[];
  activeDocId: string;
  activeSectionId: string | null;
  activeHighlightQuote: string | null;
  activeQueryContext: QueryAnswer | null;
  highlightMode: 'exact' | 'section';
  onSelectDocument: (docId: string, sectionId?: string) => void;
  onSelectCitation: (citation: EvidenceCitation) => void;
  onBackToAssistant: () => void;
  onClearQueryContext: () => void;
}

function renderHighlightedContent(
  text: string,
  quote: string | null,
  enabled: boolean
) {
  if (!enabled || !quote || quote.trim().length < 10) {
    return text;
  }

  // Find longest matching substring anchor (case-insensitive)
  const cleanQuote = quote.replace(/\.\.\.$/, '').trim();
  const lowerText = text.toLowerCase();
  let matchIndex = lowerText.indexOf(cleanQuote.toLowerCase());
  let matchLen = cleanQuote.length;

  if (matchIndex === -1 && cleanQuote.length > 40) {
    const anchor = cleanQuote.slice(0, 48).toLowerCase();
    matchIndex = lowerText.indexOf(anchor);
    matchLen = Math.min(cleanQuote.length, text.length - matchIndex);
  }

  if (matchIndex === -1) return text;

  return (
    <>
      {text.slice(0, matchIndex)}
      <mark className="rounded px-0.5 bg-[#2D9D9B]/30 text-[#E6FFFD] ring-1 ring-[#5EC2BF]/50">
        {text.slice(matchIndex, matchIndex + matchLen)}
      </mark>
      {text.slice(matchIndex + matchLen)}
    </>
  );
}

export function ExplorerView({
  documents,
  activeDocId,
  activeSectionId,
  activeHighlightQuote,
  activeQueryContext,
  highlightMode,
  onSelectDocument,
  onSelectCitation,
  onBackToAssistant,
  onClearQueryContext,
}: ExplorerViewProps) {
  const [docSearch, setDocSearch] = useState('');
  const [pageFilter, setPageFilter] = useState<'all' | number>('all');
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) ?? documents[0],
    [documents, activeDocId]
  );

  // Reset page filter when switching documents or jumping to a citation
  useEffect(() => {
    if (activeSectionId && activeDoc) {
      const targetSec = activeDoc.sections.find((s) => s.id === activeSectionId);
      if (targetSec) {
        setPageFilter('all');
        requestAnimationFrame(() => {
          const el = sectionRefs.current[activeSectionId];
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    } else {
      setPageFilter('all');
    }
  }, [activeDoc?.id, activeSectionId, activeDoc]);

  const filteredDocs = documents.filter((d) =>
    d.name.toLowerCase().includes(docSearch.toLowerCase()) ||
    d.category.toLowerCase().includes(docSearch.toLowerCase())
  );

  const uniquePages = useMemo(() => {
    if (!activeDoc) return [];
    return Array.from(new Set(activeDoc.sections.map((s) => s.page))).sort((a, b) => a - b);
  }, [activeDoc]);

  const visibleSections = useMemo(() => {
    if (!activeDoc) return [];
    if (pageFilter === 'all') return activeDoc.sections;
    return activeDoc.sections.filter((s) => s.page === pageFilter);
  }, [activeDoc, pageFilter]);

  if (!activeDoc) {
    return (
      <div className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-12 text-center">
        <p className="text-[14px] text-[#CBD5E1]">No documents available to inspect.</p>
      </div>
    );
  }

  const citationMap = new Map<string, EvidenceCitation>();
  activeQueryContext?.citations.forEach((c) => citationMap.set(c.citationId, c));

  return (
    <div className="view-enter flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Evidence Explorer
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            Inspect extracted document pages, structured logs, and highlighted supporting passages
          </p>
        </div>
        {activeQueryContext && (
          <button
            onClick={onBackToAssistant}
            className="inline-flex items-center gap-2 rounded-lg border border-[#273244] bg-[#141B26] px-3.5 py-2 text-[12px] font-medium text-[#E6E9EE] hover:border-[#3A4B63] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to AI Assistant
          </button>
        )}
      </div>

      {/* 3-pane forensic workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* Left: Compact Document Switcher */}
        <aside className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-3 xl:col-span-3 xl:sticky xl:top-6">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              placeholder="Filter evidence…"
              className="w-full rounded-lg border border-[#243041] bg-[#0B0F16] py-1.5 pl-8 pr-2.5 text-[12px] text-[#E6E9EE] placeholder:text-[#64748B] focus:border-[#5EC2BF] focus:outline-none"
            />
          </div>

          <div className="space-y-1 max-h-[340px] xl:max-h-[580px] overflow-y-auto pr-1">
            {filteredDocs.map((doc) => {
              const selected = doc.id === activeDoc.id;
              const citedCount = activeQueryContext
                ? activeQueryContext.citations.filter((c) => c.docId === doc.id).length
                : 0;
              return (
                <button
                  key={doc.id}
                  onClick={() => onSelectDocument(doc.id)}
                  className={`flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left transition-colors ${
                    selected
                      ? 'bg-[#14232A] text-[#F1F5F9] ring-1 ring-inset ring-[#2D9D9B]/40'
                      : 'text-[#9AA6B8] hover:bg-[#131A24] hover:text-[#E6E9EE]'
                  }`}
                >
                  {doc.fileType === 'CSV' ? (
                    <Table2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5EC2BF]" />
                  ) : (
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium">{doc.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#7B899D] tabular-nums">
                      {doc.fileType} · {doc.pageCount}p
                      {citedCount > 0 && (
                        <span className="ml-1 text-[#5EC2BF]">· {citedCount} cited</span>
                      )}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Document Reader */}
        <section
          className={`rounded-xl border border-[#1F2937] bg-[#0E131B] overflow-hidden ${
            activeQueryContext ? 'xl:col-span-5' : 'xl:col-span-6'
          }`}
        >
          {/* Document metadata header */}
          <div className="border-b border-[#1F2937] bg-[#0B0F16] px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] text-[#5EC2BF]">
                {activeDoc.fileType} · {activeDoc.category} · {formatBytes(activeDoc.fileSizeBytes)}
                {activeDoc.isDemo ? ' · Demo Data' : ''}
              </p>
              <span className="font-mono text-[11px] text-[#7B899D] tabular-nums">
                {formatShortDate(activeDoc.uploadedAt)}
              </span>
            </div>
            <h2 className="mt-1 font-[Manrope] text-lg font-semibold text-[#F8FAFC]">
              {activeDoc.name}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#8391A6]">{activeDoc.author}</p>

            {/* Page switcher */}
            {uniquePages.length > 1 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setPageFilter('all')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    pageFilter === 'all'
                      ? 'bg-[#1A2535] text-[#F1F5F9]'
                      : 'text-[#8391A6] hover:bg-[#141B26] hover:text-[#CBD5E1]'
                  }`}
                >
                  All Pages ({uniquePages.length})
                </button>
                {uniquePages.map((pg) => (
                  <button
                    key={pg}
                    onClick={() => setPageFilter(pg)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors tabular-nums ${
                      pageFilter === pg
                        ? 'bg-[#14232A] text-[#5EC2BF] ring-1 ring-inset ring-[#2D9D9B]/40'
                        : 'text-[#8391A6] hover:bg-[#141B26] hover:text-[#CBD5E1]'
                    }`}
                  >
                    Page {pg}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Readable content body */}
          <div className="p-5 space-y-6 max-h-[680px] overflow-y-auto">
            {activeDoc.csvColumns && activeDoc.csvRows && (
              <div className="overflow-x-auto rounded-lg border border-[#1F2937]">
                <table className="w-full text-left text-[11.5px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#1F2937] bg-[#0B0F16] text-[#8391A6]">
                      {activeDoc.csvColumns.map((col) => (
                        <th key={col} className="px-2.5 py-2 font-medium whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#192230]">
                    {activeDoc.csvRows.map((row, idx) => {
                      const rowText = Object.values(row).join(' ').toLowerCase();
                      const isRowHighlighted = Boolean(
                        activeHighlightQuote &&
                          (rowText.includes(row['Timestamp']?.toLowerCase() || '___') &&
                            activeHighlightQuote.toLowerCase().includes((row['Timestamp'] || '___').toLowerCase()))
                      );
                      return (
                        <tr
                          key={idx}
                          className={
                            isRowHighlighted
                              ? 'citation-highlight'
                              : 'hover:bg-[#131A24]/60'
                          }
                        >
                          {activeDoc.csvColumns!.map((col) => (
                            <td
                              key={col}
                              className={`px-2.5 py-2 text-[#CBD5E1] align-top ${
                                col === 'Timestamp' || col === 'Badge ID'
                                  ? 'font-mono tabular-nums whitespace-nowrap'
                                  : ''
                              } ${
                                col === 'Result' && row[col] === 'DENIED'
                                  ? 'text-[#E06C6C] font-medium'
                                  : ''
                              }`}
                            >
                              {row[col]}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="space-y-4">
              {visibleSections.map((sec) => {
                const isTarget = activeSectionId === sec.id;
                return (
                  <article
                    key={sec.id}
                    ref={(el) => {
                      sectionRefs.current[sec.id] = el;
                    }}
                    className={`rounded-lg border p-4 transition-colors ${
                      isTarget
                        ? 'citation-highlight border-[#5EC2BF]/50'
                        : 'border-[#192230] bg-[#111722]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#7B899D] tabular-nums">
                        Page {sec.page} {sec.metadata ? `· ${sec.metadata}` : ''}
                      </span>
                      {isTarget && (
                        <span className="text-[11px] font-medium text-[#5EC2BF]">
                          Cited passage
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-[Manrope] text-[14px] font-semibold text-[#F1F5F9]">
                      {sec.heading}
                    </h3>
                    <p className="mt-2 text-[13px] leading-[1.68] text-[#CBD5E1] whitespace-pre-wrap">
                      {renderHighlightedContent(
                        sec.content,
                        isTarget ? activeHighlightQuote : null,
                        highlightMode === 'exact'
                      )}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Active AI Answer Context OR Document Metadata Outline */}
        <aside
          className={`rounded-xl border border-[#1F2937] bg-[#0E131B] p-5 xl:sticky xl:top-6 ${
            activeQueryContext ? 'xl:col-span-4' : 'xl:col-span-3'
          }`}
        >
          {activeQueryContext ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-[#5EC2BF]">
                    Active Query Context
                  </p>
                  <h3 className="mt-1 font-[Manrope] text-[14px] font-semibold text-[#F8FAFC] leading-snug">
                    {activeQueryContext.question}
                  </h3>
                </div>
                <button
                  onClick={onClearQueryContext}
                  className="text-[11px] text-[#7B899D] hover:text-[#CBD5E1] whitespace-nowrap"
                >
                  Clear
                </button>
              </div>

              <div className="border-t border-[#192230] pt-3 text-[13px] leading-relaxed text-[#CBD5E1]">
                {parseCitationTokens(activeQueryContext.answer).map((part, idx) => {
                  if (part.type === 'text') return <span key={idx}>{part.value}</span>;
                  const cit = citationMap.get(part.value);
                  if (!cit) return <span key={idx}>[{part.value}]</span>;
                  return (
                    <button
                      key={idx}
                      onClick={() => onSelectCitation(cit)}
                      className="mx-0.5 inline font-mono text-[11px] font-medium text-[#5EC2BF] underline decoration-[#2D9D9B]/50 underline-offset-2 hover:text-[#98E8E6]"
                    >
                      [{part.value}]
                    </button>
                  );
                })}
              </div>

              {activeQueryContext.conflicts.length > 0 && (
                <div className="rounded-lg border border-[#6E4E1F] bg-[#211A0E] p-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#EAB668]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Cross-source discrepancy noted
                  </p>
                  <p className="mt-1 text-[12px] text-[#CBD5E1]">
                    {activeQueryContext.conflicts[0].summary}
                  </p>
                </div>
              )}

              <div className="border-t border-[#192230] pt-3">
                <p className="text-[11px] font-medium text-[#7B899D] mb-2">
                  Supporting Citations ({activeQueryContext.citations.length})
                </p>
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {activeQueryContext.citations.map((cit) => {
                    const isActive =
                      cit.docId === activeDoc.id && cit.sectionId === activeSectionId;
                    return (
                      <button
                        key={cit.citationId}
                        onClick={() => onSelectCitation(cit)}
                        className={`w-full rounded-lg border p-3 text-left transition-colors ${
                          isActive
                            ? 'border-[#5EC2BF]/50 bg-[#14232A]'
                            : 'border-[#1F2937] bg-[#111722] hover:border-[#2D9D9B]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-medium text-[#5EC2BF]">
                            [{cit.citationId}] {cit.docName}
                          </span>
                          <span className="font-mono text-[#7B899D] tabular-nums">
                            p.{cit.page}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#CBD5E1] line-clamp-3">
                          “{cit.quote}”
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#5EC2BF]" />
                <h3 className="font-[Manrope] text-[14px] font-semibold text-[#F1F5F9]">
                  Document Outline
                </h3>
              </div>

              <p className="text-[12px] leading-relaxed text-[#9AA6B8]">
                {activeDoc.summary}
              </p>

              <div className="border-t border-[#192230] pt-3">
                <p className="text-[11px] font-medium text-[#7B899D] mb-2">
                  Sections ({activeDoc.sections.length})
                </p>
                <div className="space-y-1">
                  {activeDoc.sections.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => onSelectDocument(activeDoc.id, sec.id)}
                      className={`w-full rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors ${
                        activeSectionId === sec.id
                          ? 'bg-[#14232A] text-[#5EC2BF]'
                          : 'text-[#9AA6B8] hover:bg-[#131A24] hover:text-[#E6E9EE]'
                      }`}
                    >
                      <span className="block truncate font-medium">{sec.heading}</span>
                      <span className="block font-mono text-[11px] text-[#64748B] tabular-nums">
                        Page {sec.page}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
