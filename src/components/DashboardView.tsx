import {
  ArrowRight,
  FileText,
  MessageSquareText,
  Upload,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type {
  InvestigationCase,
  EvidenceDocument,
  QueryAnswer,
  ActivityItem,
  NavView,
} from '../types';
import { TIMELINE_EVENTS } from '../data/demoCase';
import { formatDateTime } from '../utils/format';

interface DashboardViewProps {
  activeCase: InvestigationCase;
  documents: EvidenceDocument[];
  history: QueryAnswer[];
  activity: ActivityItem[];
  onNavigate: (view: NavView) => void;
  onOpenDocument: (docId: string, sectionId?: string) => void;
  onOpenQuery: (query: QueryAnswer) => void;
  onRunQuickQuestion: (question: string) => void;
}

const CHART_COLORS = ['#2D9D9B', '#3E7B91', '#4B6584', '#5A7D7C', '#3A4F6B', '#6B8C8A'];

export function DashboardView({
  activeCase,
  documents,
  history,
  activity,
  onNavigate,
  onOpenDocument,
  onOpenQuery,
  onRunQuickQuestion,
}: DashboardViewProps) {
  const processedDocs = documents.filter((d) => d.status === 'Processed').length;
  const totalSections = documents.reduce((acc, d) => acc + d.sections.length, 0);
  const totalPages = documents.reduce((acc, d) => acc + d.pageCount, 0);

  // Compute category distribution directly from active documents
  const categoryMap = new Map<string, number>();
  for (const doc of documents) {
    categoryMap.set(doc.category, (categoryMap.get(doc.category) ?? 0) + 1);
  }
  const categoryData = Array.from(categoryMap.entries())
    .map(([name, count]) => ({
      name: name.replace('Statements', 'Stmt.').replace('Communications', 'Comms.'),
      fullName: name,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const recentQueries = history.slice(0, 4);

  return (
    <div className="view-enter mx-auto w-full max-w-[1280px] space-y-8 pb-12">
      {/* Active Investigation Hero Strip */}
      <section className="relative overflow-hidden rounded-xl border border-[#1F2937] bg-[#0E131B]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
            <div>
              <p className="text-[12px] text-[#5EC2BF] font-mono tabular-nums">
                Case {activeCase.id} · Demonstration Data · Opened {activeCase.openedDate}
              </p>
              <h1 className="mt-2 font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-[32px] leading-tight">
                {activeCase.name}
              </h1>
              <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-[#9AA6B8]">
                {activeCase.description} Cross-reference official intake reports, witness
                recollections, archived communications, and electronic access logs with exact
                passage citations.
              </p>
              <p className="mt-3 text-[12px] text-[#7B899D]">
                {activeCase.organization} · {activeCase.location} · Asset: {activeCase.assetRef}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2D9D9B] px-4 py-2.5 text-[13px] font-medium text-[#061012] transition-colors hover:bg-[#3BB3B0] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EC2BF]"
              >
                <MessageSquareText className="h-4 w-4" />
                Ask AI Evidence Assistant
              </button>
              <button
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#273244] bg-[#141B26] px-4 py-2.5 text-[13px] font-medium text-[#E6E9EE] transition-colors hover:border-[#3A4B63] hover:bg-[#192231] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EC2BF]"
              >
                <Upload className="h-4 w-4 text-[#9AA6B8]" />
                Add Evidence Files
              </button>
            </div>
          </div>

          <div className="relative min-h-[190px] lg:col-span-5 lg:min-h-0">
            <img
              src={activeCase.bannerUrl}
              alt="Quiet modern research optics corridor at night"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0E131B] via-[#0E131B]/35 to-transparent lg:bg-gradient-to-r lg:from-[#0E131B] lg:via-[#0E131B]/25 lg:to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Single-row KPI metrics derived strictly from live case state */}
      <section
        aria-label="Investigation metrics"
        className="grid grid-cols-2 divide-y divide-[#1F2937] rounded-xl border border-[#1F2937] bg-[#0E131B] md:grid-cols-4 md:divide-x md:divide-y-0"
      >
        <div className="p-5">
          <p className="text-[12px] text-[#8391A6]">Total Evidence Documents</p>
          <p className="mt-1.5 font-mono text-[28px] font-medium leading-none text-[#F1F5F9] tabular-nums">
            {documents.length}
          </p>
          <p className="mt-2 text-[12px] text-[#64748B] tabular-nums">
            {totalPages} total pages indexed
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12px] text-[#8391A6]">Processed & Searchable</p>
          <p className="mt-1.5 font-mono text-[28px] font-medium leading-none text-[#5EC2BF] tabular-nums">
            {processedDocs}
          </p>
          <p className="mt-2 text-[12px] text-[#64748B] tabular-nums">
            {totalSections} citable sections
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12px] text-[#8391A6]">Recorded AI Queries</p>
          <p className="mt-1.5 font-mono text-[28px] font-medium leading-none text-[#F1F5F9] tabular-nums">
            {history.length}
          </p>
          <p className="mt-2 text-[12px] text-[#64748B] tabular-nums">
            Saved in case history
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12px] text-[#8391A6]">Flagged Open Discrepancies</p>
          <p className="mt-1.5 font-mono text-[28px] font-medium leading-none text-[#D99B43] tabular-nums">
            3
          </p>
          <p className="mt-2 text-[12px] text-[#64748B]">
            Cart timing · KV-104 dock · Camera gap
          </p>
        </div>
      </section>

      {/* Main 2-column Intelligence Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Distribution + Quick Questions */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-[Manrope] text-[16px] font-semibold text-[#F1F5F9]">
                  Document Category Distribution
                </h2>
                <p className="mt-0.5 text-[12px] text-[#7B899D]">
                  Live breakdown of indexed sources in {activeCase.id}
                </p>
              </div>
              <button
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5EC2BF] hover:underline whitespace-nowrap shrink-0"
              >
                Open Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
                >
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#475569"
                    tick={{ fill: '#8391A6', fontSize: 12 }}
                    axisLine={{ stroke: '#1F2937' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={118}
                    stroke="#475569"
                    tick={{ fill: '#CBD5E1', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    contentStyle={{
                      backgroundColor: '#141B26',
                      border: '1px solid #273244',
                      borderRadius: '8px',
                      color: '#E6E9EE',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => [`${value} document(s)`, 'Indexed']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || String(_label)
                    }
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {categoryData.map((entry, idx) => (
                      <Cell key={entry.fullName} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent AI Queries */}
          <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-[Manrope] text-[16px] font-semibold text-[#F1F5F9]">
                  Recent AI Queries
                </h2>
                <p className="mt-0.5 text-[12px] text-[#7B899D]">
                  Select any query to inspect its grounded findings and citations
                </p>
              </div>
              <button
                onClick={() => onNavigate('history')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5EC2BF] hover:underline whitespace-nowrap shrink-0"
              >
                View History
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {recentQueries.length === 0 ? (
              <div className="mt-5 py-8 text-center">
                <p className="text-[13px] text-[#9AA6B8]">No saved questions yet.</p>
                <button
                  onClick={() =>
                    onRunQuickQuestion("What information is available about the prototype's last recorded access?")
                  }
                  className="mt-3 text-[13px] font-medium text-[#5EC2BF] hover:underline"
                >
                  Run your first evidence query
                </button>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#192230]">
                {recentQueries.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => onOpenQuery(q)}
                    className="group flex w-full items-start justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#131A24]/60 -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#E6E9EE] group-hover:text-white line-clamp-1">
                        {q.question}
                      </p>
                      <p className="mt-1 text-[12px] text-[#7B899D] tabular-nums">
                        {q.citations.length} citations ·{' '}
                        {q.sufficientEvidence ? `${q.confidenceLevel} support` : 'Insufficient evidence'}{' '}
                        · {q.engine === 'gemini-ai' ? 'Gemini Helium' : 'Keyword retrieval'} ·{' '}
                        {formatDateTime(q.askedAt)}
                      </p>
                    </div>
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[#475569] transition-transform group-hover:translate-x-0.5 group-hover:text-[#5EC2BF]" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Incident Timeline + Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-[Manrope] text-[16px] font-semibold text-[#F1F5F9]">
                  Investigation Timeline
                </h2>
                <p className="mt-0.5 text-[12px] text-[#7B899D]">
                  Key documented milestones (Oct 13–15, 2026)
                </p>
              </div>
              <button
                onClick={() => onNavigate('connections')}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5EC2BF] hover:underline whitespace-nowrap shrink-0"
              >
                Map View
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#192230]">
              {TIMELINE_EVENTS.slice(0, 6).map((evt) => (
                <button
                  key={`${evt.date}-${evt.label}`}
                  onClick={() => onOpenDocument(evt.docId, evt.sectionId)}
                  className="group flex w-full items-start gap-3 py-3 text-left transition-colors hover:bg-[#131A24]/60 -mx-2 px-2 rounded-lg"
                >
                  <span className="mt-0.5 font-mono text-[11px] text-[#8391A6] tabular-nums w-[104px] shrink-0">
                    {evt.date}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#E6E9EE] group-hover:text-white">
                      {evt.type === 'discrepancy' && (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D99B43]" />
                      )}
                      <span className="truncate">{evt.label}</span>
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#7B899D] line-clamp-1">{evt.detail}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6">
            <h2 className="font-[Manrope] text-[16px] font-semibold text-[#F1F5F9]">
              Recent Activity
            </h2>
            <div className="mt-4 divide-y divide-[#192230]">
              {activity.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-start gap-3 py-3">
                  <div className="mt-0.5 shrink-0 text-[#64748B]">
                    {item.type === 'query' ? (
                      <MessageSquareText className="h-4 w-4 text-[#5EC2BF]" />
                    ) : item.type === 'upload' ? (
                      <FileText className="h-4 w-4 text-[#8391A6]" />
                    ) : (
                      <Clock className="h-4 w-4 text-[#8391A6]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#E6E9EE]">{item.title}</p>
                    <p className="mt-0.5 text-[12px] text-[#7B899D]">{item.detail}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#5B687C] tabular-nums">
                      {formatDateTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Quick inquiry starters strip */}
      <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-[Manrope] text-[15px] font-semibold text-[#F1F5F9]">
              Suggested Cross-Evidence Questions
            </h2>
            <p className="text-[12px] text-[#7B899D]">
              Launch a grounded retrieval query directly across all {processedDocs} indexed documents
            </p>
          </div>
          <span className="text-[11px] text-[#64748B]">
            Demo data only · Findings do not establish legal conclusions
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {[
            'Which documents mention the same incident date?',
            "What information is available about the prototype's last recorded access?",
            'Are there inconsistencies between the witness statement and the incident report?',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => onRunQuickQuestion(prompt)}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#243041] bg-[#111824] px-4 py-3 text-left text-[13px] text-[#CBD5E1] transition-colors hover:border-[#2D9D9B]/60 hover:text-white"
            >
              <span className="line-clamp-2">{prompt}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#5EC2BF]" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
