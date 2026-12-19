import { useState } from 'react';
import {
  Search,
  Download,
  ArrowUpRight,
  Trash2,
  RotateCcw,
  AlertTriangle,
  History,
} from 'lucide-react';
import type { EvidenceCitation, QueryAnswer } from '../types';
import { formatDateTime } from '../utils/format';

interface HistoryViewProps {
  caseId: string;
  history: QueryAnswer[];
  onReopenQuery: (item: QueryAnswer) => void;
  onInspectCitation: (citation: EvidenceCitation, item: QueryAnswer) => void;
  onDeleteQuery: (id: string) => void;
  onRestoreSeedHistory: () => void;
  onStartNewQuery: () => void;
}

export function HistoryView({
  caseId,
  history,
  onReopenQuery,
  onInspectCitation,
  onDeleteQuery,
  onRestoreSeedHistory,
  onStartNewQuery,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'supported' | 'insufficient' | 'conflicts'>('all');

  const filtered = history.filter((item) => {
    if (filter === 'supported' && !item.sufficientEvidence) return false;
    if (filter === 'insufficient' && item.sufficientEvidence) return false;
    if (filter === 'conflicts' && item.conflicts.length === 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.citations.some((c) => c.docName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleExport = () => {
    const payload = {
      caseId,
      exportedAt: new Date().toISOString(),
      note: 'Fictional demonstration investigation history exported from FORENSICQUERY.',
      queries: history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${caseId}_investigation_history.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="view-enter mx-auto w-full max-w-[1180px] space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Investigation History
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            {history.length} saved {history.length === 1 ? 'query' : 'queries'} for Case {caseId} · Stored locally in this browser
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRestoreSeedHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#243041] bg-[#141B26] px-3 py-2 text-[12px] font-medium text-[#CBD5E1] hover:border-[#3A4B63] hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Demos
          </button>
          <button
            onClick={handleExport}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2D9D9B]/40 bg-[#14232A] px-3.5 py-2 text-[12px] font-medium text-[#5EC2BF] hover:bg-[#1A3038] disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#1F2937] bg-[#0E131B] p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved questions, answers, or cited filenames…"
            className="w-full rounded-lg border border-[#243041] bg-[#0B0F16] py-2 pl-9 pr-3 text-[13px] text-[#E6E9EE] placeholder:text-[#64748B] focus:border-[#5EC2BF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0F16] p-1 shrink-0">
          {([
            ['all', 'All'],
            ['supported', 'Supported'],
            ['conflicts', 'Discrepancies'],
            ['insufficient', 'Insufficient'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                filter === key
                  ? 'bg-[#1A2535] text-[#F1F5F9]'
                  : 'text-[#8391A6] hover:text-[#CBD5E1]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-12 text-center">
          <History className="mx-auto h-7 w-7 text-[#64748B]" />
          <p className="mt-3 text-[14px] font-medium text-[#E6E9EE]">
            No matching investigation history entries
          </p>
          <p className="mt-1 text-[13px] text-[#7B899D]">
            Run a new evidence query or adjust your current filter settings.
          </p>
          <button
            onClick={onStartNewQuery}
            className="mt-4 rounded-lg bg-[#2D9D9B] px-4 py-2 text-[12.5px] font-medium text-[#061012] hover:bg-[#3BB3B0]"
          >
            Ask AI Evidence Assistant
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-5 transition-colors hover:border-[#2A374A]"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#7B899D] tabular-nums">
                    <span>{formatDateTime(item.askedAt)}</span>
                    <span>·</span>
                    <span>
                      {item.engine === 'gemini-ai'
                        ? item.modelName || 'Gemini Helium'
                        : 'Keyword retrieval'}
                    </span>
                    <span>·</span>
                    <span
                      className={
                        item.sufficientEvidence ? 'text-[#5EC2BF]' : 'text-[#EAB668]'
                      }
                    >
                      {item.sufficientEvidence
                        ? `${item.confidenceLevel} support`
                        : 'Insufficient evidence'}
                    </span>
                    {item.conflicts.length > 0 && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-[#EAB668]">
                          <AlertTriangle className="h-3 w-3" />
                          {item.conflicts.length} discrepanc{item.conflicts.length === 1 ? 'y' : 'ies'}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    onClick={() => onReopenQuery(item)}
                    className="mt-1.5 text-left font-[Manrope] text-[15px] font-semibold text-[#F1F5F9] hover:text-[#5EC2BF] transition-colors"
                  >
                    {item.question}
                  </button>

                  <p className="mt-2 text-[13px] leading-relaxed text-[#9AA6B8] line-clamp-2">
                    {item.answer}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onReopenQuery(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2D9D9B]/40 bg-[#14232A] px-3 py-1.5 text-[12px] font-medium text-[#5EC2BF] hover:bg-[#19303A] whitespace-nowrap"
                  >
                    Reopen
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteQuery(item.id)}
                    className="rounded-lg p-1.5 text-[#7B899D] hover:bg-[#241214] hover:text-[#E06C6C]"
                    aria-label="Delete saved query"
                    title="Delete entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {item.citations.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#192230] pt-3">
                  <span className="text-[11px] text-[#64748B] mr-1">Cited:</span>
                  {item.citations.map((cit) => (
                    <button
                      key={cit.citationId}
                      onClick={() => onInspectCitation(cit, item)}
                      className="rounded border border-[#243041] bg-[#111824] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1] hover:border-[#2D9D9B]/60 hover:text-[#5EC2BF]"
                    >
                      [{cit.citationId}] {cit.docName} p.{cit.page}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
