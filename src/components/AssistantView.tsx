import React, { useState } from 'react';
import {
  Send,
  Loader2,
  AlertTriangle,
  FileSearch,
  ArrowUpRight,
  Info,
  Scale,
  BookOpenCheck,
  AlertCircle,
} from 'lucide-react';
import type { EvidenceCitation, QueryAnswer } from '../types';
import { SAMPLE_QUESTIONS } from '../data/demoCase';
import { formatDateTime, parseCitationTokens } from '../utils/format';

interface AssistantViewProps {
  activeAnswer: QueryAnswer | null;
  recentHistory: QueryAnswer[];
  loading: boolean;
  error: string | null;
  aiConfigured: boolean | null;
  retrievalMode: 'auto' | 'keyword';
  showInterpretations: boolean;
  documentCount: number;
  onSubmitQuestion: (question: string) => void;
  onSelectHistoryItem: (item: QueryAnswer) => void;
  onOpenCitation: (citation: EvidenceCitation, answer: QueryAnswer) => void;
  onClearError: () => void;
}

export function AssistantView({
  activeAnswer,
  recentHistory,
  loading,
  error,
  aiConfigured,
  retrievalMode,
  showInterpretations,
  documentCount,
  onSubmitQuestion,
  onSelectHistoryItem,
  onOpenCitation,
  onClearError,
}: AssistantViewProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    onSubmitQuestion(trimmed);
    setInput('');
  };

  const citationMap = new Map<string, EvidenceCitation>();
  activeAnswer?.citations.forEach((c) => citationMap.set(c.citationId, c));

  const renderInlineText = (text: string) => {
    if (!activeAnswer) return text;
    return parseCitationTokens(text).map((part, idx) => {
      if (part.type === 'text') return <span key={idx}>{part.value}</span>;
      const cit = citationMap.get(part.value);
      if (!cit) return <span key={idx}>[{part.value}]</span>;
      return (
        <button
          key={idx}
          onClick={() => onOpenCitation(cit, activeAnswer)}
          className="mx-0.5 inline rounded px-1 py-0.5 font-mono text-[11px] font-medium bg-[#14232A] text-[#5EC2BF] ring-1 ring-inset ring-[#2D9D9B]/35 transition-colors hover:bg-[#1B343D] hover:text-[#B4F4F2]"
          title={`Open ${cit.docName} · Page ${cit.page}`}
        >
          {part.value}
        </button>
      );
    });
  };

  const modeLabel =
    retrievalMode === 'keyword'
      ? 'Keyword Retrieval Mode'
      : aiConfigured === false
        ? 'Keyword Fallback Active'
        : 'Gemini Helium RAG · Fallback Ready';

  return (
    <div className="view-enter mx-auto w-full max-w-[1200px] space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            AI Evidence Assistant
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            Retrieval-grounded cross-document inquiry across {documentCount} indexed evidence files
          </p>
        </div>
        <p className="font-mono text-[11.5px] text-[#7B899D] whitespace-nowrap shrink-0">
          {modeLabel}
        </p>
      </div>

      {/* Query Composer Surface */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#243041] bg-[#0E131B] p-4 focus-within:border-[#2D9D9B]/70 transition-colors"
      >
        <label htmlFor="evidence-query-input" className="sr-only">
          Ask a question across the evidence documents
        </label>
        <textarea
          id="evidence-query-input"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Ask across all evidence documents (e.g., Are there inconsistencies between the witness statement and the incident report?)…"
          className="w-full resize-none bg-transparent text-[14px] leading-relaxed text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#192230] pt-3">
          <p className="text-[11.5px] text-[#64748B]">
            Answers cite exact retrieved passages only · Findings do not establish guilt or legal conclusions
          </p>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2D9D9B] px-4 py-2 text-[13px] font-medium text-[#061012] transition-colors hover:bg-[#3BB3B0] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Retrieving Evidence…
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Analyze Evidence
              </>
            )}
          </button>
        </div>
      </form>

      {/* Suggested Forensic Questions */}
      <div className="space-y-2">
        <p className="text-[11.5px] font-medium text-[#7B899D]">Suggested Investigation Questions</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              disabled={loading}
              onClick={() => onSubmitQuestion(q)}
              className="rounded-lg border border-[#1F2937] bg-[#0E131B] px-3.5 py-2.5 text-left text-[12.5px] leading-snug text-[#CBD5E1] transition-colors hover:border-[#2D9D9B]/60 hover:bg-[#131A24] hover:text-white disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-[#7F2D2D] bg-[#241214] p-4 text-[13px] text-[#F5B7B1]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E06C6C]" />
          <div className="flex-1">{error}</div>
          <button
            onClick={onClearError}
            className="text-[12px] text-[#F5B7B1]/80 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[13px] text-[#5EC2BF]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Searching across {documentCount} indexed evidence files and validating citations…</span>
          </div>
          <div className="space-y-2.5 animate-pulse">
            <div className="h-4 w-3/4 rounded bg-[#1A2433]" />
            <div className="h-4 w-full rounded bg-[#1A2433]" />
            <div className="h-4 w-5/6 rounded bg-[#1A2433]" />
          </div>
          <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2 animate-pulse">
            <div className="h-24 rounded-lg bg-[#141B26]" />
            <div className="h-24 rounded-lg bg-[#141B26]" />
          </div>
        </div>
      )}

      {/* Active Grounded Response */}
      {!loading && activeAnswer && (
        <article className="rounded-xl border border-[#1F2937] bg-[#0E131B] overflow-hidden">
          {/* Question & Reliability Metadata Bar */}
          <div className="border-b border-[#1F2937] bg-[#0B0F16] px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#8391A6] font-mono tabular-nums">
              <span>
                {activeAnswer.engine === 'gemini-ai'
                  ? `Engine: ${activeAnswer.modelName || 'Gemini Helium'} RAG`
                  : 'Engine: Keyword Retrieval Fallback'}{' '}
                · {activeAnswer.documentsSearched} docs searched ·{' '}
                {activeAnswer.retrievedChunkCount} passages retrieved
              </span>
              <span>{formatDateTime(activeAnswer.askedAt)}</span>
            </div>
            <h2 className="mt-2 font-[Manrope] text-lg font-semibold text-[#F8FAFC] leading-snug">
              {activeAnswer.question}
            </h2>
            {activeAnswer.engineNote && (
              <p className="mt-2 flex items-center gap-1.5 text-[12px] text-[#7B899D]">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#5EC2BF]" />
                <span>{activeAnswer.engineNote}</span>
              </p>
            )}
          </div>

          <div className="p-6 space-y-6">
            {/* Insufficient Evidence Banner */}
            {!activeAnswer.sufficientEvidence && (
              <div className="rounded-lg border border-[#6E4E1F] bg-[#211A0E] p-4 flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EAB668]" />
                <div>
                  <p className="text-[13px] font-semibold text-[#F4D092]">
                    Insufficient evidence in the available documents
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#E2D2B5]">
                    {activeAnswer.answer}
                  </p>
                </div>
              </div>
            )}

            {/* Main Synthesized Finding */}
            {activeAnswer.sufficientEvidence && (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-[12px] font-semibold text-[#9AA6B8]">
                    Evidence-Grounded Answer
                  </h3>
                  <span className="text-[12px] text-[#5EC2BF] tabular-nums">
                    Support level: {activeAnswer.confidenceLevel} · {activeAnswer.citations.length}{' '}
                    verified citation{activeAnswer.citations.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="text-[14.5px] leading-[1.7] text-[#E6E9EE] max-w-[78ch]">
                  {renderInlineText(activeAnswer.answer)}
                </p>
              </section>
            )}

            {/* Conflicting Information (Neutral Framing) */}
            {activeAnswer.conflicts.length > 0 && (
              <section className="rounded-lg border border-[#6E4E1F]/80 bg-[#1B160D] p-4 space-y-3">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#EAB668]">
                  <Scale className="h-4 w-4 shrink-0" />
                  <span>Conflicting or Discrepant Information Across Sources</span>
                </div>
                <p className="text-[12px] text-[#C8B99E]">
                  These discrepancies are highlighted neutrally; neither source is declared false without further verification.
                </p>
                <div className="divide-y divide-[#3B2E18]">
                  {activeAnswer.conflicts.map((conflict, idx) => (
                    <div key={idx} className="pt-3 first:pt-0">
                      <p className="text-[13px] font-medium text-[#F5E0BA]">{conflict.topic}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#D8CBB3]">
                        {renderInlineText(conflict.summary)}
                      </p>
                      {conflict.citationIds.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {conflict.citationIds.map((cid) => {
                            const cit = citationMap.get(cid);
                            if (!cit) return null;
                            return (
                              <button
                                key={cid}
                                onClick={() => onOpenCitation(cit, activeAnswer)}
                                className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] bg-[#2D2312] text-[#EAB668] hover:bg-[#3A2E17]"
                              >
                                {cid}: {cit.docName} p.{cit.page}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Documented Facts vs Interpretations Split */}
            {(activeAnswer.documentedFacts.length > 0 ||
              (showInterpretations && activeAnswer.interpretations.length > 0)) && (
              <div className="grid grid-cols-1 gap-6 border-t border-[#192230] pt-6 md:grid-cols-2">
                {activeAnswer.documentedFacts.length > 0 && (
                  <section>
                    <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#F1F5F9]">
                      <BookOpenCheck className="h-4 w-4 text-[#5EC2BF]" />
                      Documented Facts
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {activeAnswer.documentedFacts.map((fact, idx) => (
                        <li
                          key={idx}
                          className="text-[13px] leading-relaxed text-[#CBD5E1] pl-3 border-b border-[#192230] pb-2.5 last:border-b-0"
                        >
                          {renderInlineText(fact)}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {showInterpretations && activeAnswer.interpretations.length > 0 && (
                  <section>
                    <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#CBD5E1]">
                      <Info className="h-4 w-4 text-[#8391A6]" />
                      Interpretations & Open Checks
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {activeAnswer.interpretations.map((note, idx) => (
                        <li
                          key={idx}
                          className="text-[13px] leading-relaxed text-[#9AA6B8] pl-3 border-b border-[#192230] pb-2.5 last:border-b-0"
                        >
                          {renderInlineText(note)}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Exact Source Citations & Supporting Excerpts */}
            {activeAnswer.citations.length > 0 && (
              <section className="border-t border-[#192230] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="font-[Manrope] text-[15px] font-semibold text-[#F1F5F9]">
                    Supporting Excerpts & Source References
                  </h3>
                  <span className="text-[12px] text-[#7B899D]">
                    Click any citation to highlight the passage inside Evidence Explorer
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {activeAnswer.citations.map((cit) => (
                    <button
                      key={cit.citationId}
                      onClick={() => onOpenCitation(cit, activeAnswer)}
                      className="group flex flex-col justify-between rounded-lg border border-[#1F2937] bg-[#111722] p-4 text-left transition-colors hover:border-[#2D9D9B]/60 hover:bg-[#141E2B]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[12px] font-medium text-[#5EC2BF]">
                            [{cit.citationId}] {cit.docName}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8391A6] tabular-nums group-hover:text-[#5EC2BF]">
                            Page {cit.page}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] text-[#7B899D] truncate">
                          {cit.sectionHeading}
                        </p>
                        <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#D1D9E6]">
                          “{cit.quote}”
                        </p>
                      </div>
                      <p className="mt-3 pt-2 border-t border-[#1C2636] text-[11.5px] text-[#8391A6]">
                        {cit.relevanceNote}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Follow-up suggestions */}
            {activeAnswer.suggestedFollowUps.length > 0 && (
              <section className="border-t border-[#192230] pt-4">
                <p className="text-[11.5px] font-medium text-[#7B899D] mb-2">
                  Follow-up Inquiries
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeAnswer.suggestedFollowUps.map((fq) => (
                    <button
                      key={fq}
                      onClick={() => onSubmitQuestion(fq)}
                      className="rounded-lg border border-[#243041] bg-[#111824] px-3 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#2D9D9B]/60 hover:text-white"
                    >
                      {fq}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>
      )}

      {/* Empty Initial State */}
      {!loading && !activeAnswer && (
        <div className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-12 text-center">
          <FileSearch className="mx-auto h-8 w-8 text-[#5EC2BF]" />
          <h2 className="mt-3 font-[Manrope] text-base font-semibold text-[#F1F5F9]">
            Ready for cross-evidence inquiry
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[13px] text-[#8391A6]">
            Enter a natural-language question above or select any suggested prompt to retrieve
            relevant passages, surface discrepancies, and inspect verified citations.
          </p>
        </div>
      )}

      {/* Quick switch strip to previous session queries */}
      {recentHistory.length > 1 && (
        <section className="pt-2">
          <p className="text-[11.5px] font-medium text-[#7B899D] mb-2.5">
            Recent Queries in Case History
          </p>
          <div className="flex flex-wrap gap-2">
            {recentHistory.slice(0, 5).map((item) => {
              const selected = activeAnswer?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectHistoryItem(item)}
                  className={`max-w-[320px] truncate rounded-lg border px-3 py-1.5 text-[12px] transition-colors ${
                    selected
                      ? 'border-[#2D9D9B]/50 bg-[#14232A] text-[#5EC2BF]'
                      : 'border-[#1F2937] bg-[#0E131B] text-[#9AA6B8] hover:border-[#2D9D9B]/40 hover:text-white'
                  }`}
                >
                  {item.question}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
