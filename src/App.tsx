import { useEffect, useState } from 'react';
import { Menu, MessageSquareText } from 'lucide-react';
import type {
  NavView,
  EvidenceDocument,
  QueryAnswer,
  ActivityItem,
  EvidenceCitation,
  AppSettings,
} from './types';
import {
  DEMO_CASES,
  DEMO_DOCUMENTS,
  INITIAL_QUERY_HISTORY,
  INITIAL_ACTIVITY,
} from './data/demoCase';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EvidenceLibraryView } from './components/EvidenceLibraryView';
import { AssistantView } from './components/AssistantView';
import { ExplorerView } from './components/ExplorerView';
import { ConnectionsView } from './components/ConnectionsView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';

const STORAGE_KEYS = {
  docs: 'fq_documents_v1',
  history: 'fq_history_v1',
  activity: 'fq_activity_v1',
  settings: 'fq_settings_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  retrievalMode: 'auto',
  maxPassages: 7,
  showInterpretations: true,
  highlightMode: 'exact',
  strictCitationValidation: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const VIEW_TITLES: Record<NavView, string> = {
  dashboard: 'Dashboard',
  library: 'Evidence Library',
  assistant: 'AI Evidence Assistant',
  explorer: 'Evidence Explorer',
  connections: 'Evidence Connections',
  history: 'Investigation History',
  settings: 'Settings',
};

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCaseId, setActiveCaseId] = useState(DEMO_CASES[0].id);

  const [documents, setDocuments] = useState<EvidenceDocument[]>(() =>
    readStorage<EvidenceDocument[]>(STORAGE_KEYS.docs, DEMO_DOCUMENTS)
  );
  const [history, setHistory] = useState<QueryAnswer[]>(() =>
    readStorage<QueryAnswer[]>(STORAGE_KEYS.history, INITIAL_QUERY_HISTORY)
  );
  const [activity, setActivity] = useState<ActivityItem[]>(() =>
    readStorage<ActivityItem[]>(STORAGE_KEYS.activity, INITIAL_ACTIVITY)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [activeAnswer, setActiveAnswer] = useState<QueryAnswer | null>(() =>
    INITIAL_QUERY_HISTORY[0] ?? null
  );
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  // Explorer navigation state
  const [explorerDocId, setExplorerDocId] = useState<string>(DEMO_DOCUMENTS[0].id);
  const [explorerSectionId, setExplorerSectionId] = useState<string | null>(null);
  const [explorerQuote, setExplorerQuote] = useState<string | null>(null);
  const [explorerQueryContext, setExplorerQueryContext] = useState<QueryAnswer | null>(null);

  const activeCase = DEMO_CASES.find((c) => c.id === activeCaseId) ?? DEMO_CASES[0];

  // Persist state locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.docs, JSON.stringify(documents));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [documents]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activity));
    } catch {
      // ignore
    }
  }, [activity]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Check backend health / AI availability on mount
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setAiConfigured(Boolean(data?.aiConfigured)))
      .catch(() => setAiConfigured(false));
  }, []);

  const addActivity = (item: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    setActivity((prev) =>
      [
        {
          ...item,
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 25)
    );
  };

  const handleSubmitQuestion = async (question: string) => {
    setActiveView('assistant');
    setQueryLoading(true);
    setQueryError(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          caseId: activeCase.id,
          documents,
          mode: settings.retrievalMode,
          maxPassages: settings.maxPassages,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setQueryError(data?.error || 'Unable to process query.');
        return;
      }

      const answer = data as QueryAnswer;
      setActiveAnswer(answer);
      setHistory((prev) => [answer, ...prev]);
      addActivity({
        type: 'query',
        title: answer.sufficientEvidence ? 'Evidence query completed' : 'Insufficient evidence noted',
        detail: `${question.slice(0, 68)}${question.length > 68 ? '…' : ''} (${answer.citations.length} citations)`,
        queryId: answer.id,
      });
    } catch {
      setQueryError('Network error while contacting the retrieval server. Please retry.');
    } finally {
      setQueryLoading(false);
    }
  };

  const handleOpenDocument = (docId: string, sectionId?: string) => {
    setExplorerDocId(docId);
    setExplorerSectionId(sectionId ?? null);
    setExplorerQuote(null);
    setActiveView('explorer');
  };

  const handleOpenCitation = (citation: EvidenceCitation, queryContext: QueryAnswer) => {
    setExplorerDocId(citation.docId);
    setExplorerSectionId(citation.sectionId);
    setExplorerQuote(citation.quote);
    setExplorerQueryContext(queryContext);
    setActiveView('explorer');
  };

  const handleSelectExplorerCitation = (citation: EvidenceCitation) => {
    setExplorerDocId(citation.docId);
    setExplorerSectionId(citation.sectionId);
    setExplorerQuote(citation.quote);
  };

  const handleAddDocument = (doc: EvidenceDocument) => {
    setDocuments((prev) => [...prev, doc]);
    addActivity({
      type: 'upload',
      title: `${doc.name} indexed`,
      detail: `${doc.pageCount} page(s) · ${doc.sections.length} section(s) ready for retrieval`,
      docId: doc.id,
    });
  };

  const handleDeleteDocument = (docId: string) => {
    const target = documents.find((d) => d.id === docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (explorerDocId === docId) {
      setExplorerDocId(DEMO_DOCUMENTS[0].id);
      setExplorerSectionId(null);
      setExplorerQuote(null);
    }
    if (target) {
      addActivity({
        type: 'review',
        title: `Removed ${target.name}`,
        detail: 'Uploaded document deleted from local case library',
      });
    }
  };

  const handleResetWorkspace = () => {
    setDocuments(DEMO_DOCUMENTS);
    setHistory(INITIAL_QUERY_HISTORY);
    setActivity(INITIAL_ACTIVITY);
    setSettings(DEFAULT_SETTINGS);
    setActiveAnswer(INITIAL_QUERY_HISTORY[0] ?? null);
    setExplorerDocId(DEMO_DOCUMENTS[0].id);
    setExplorerSectionId(null);
    setExplorerQuote(null);
    setExplorerQueryContext(null);
  };

  const uploadedCount = documents.filter((d) => !d.isDemo).length;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#080B10] text-[#E6E9EE]">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        activeCase={activeCase}
        cases={DEMO_CASES}
        onSelectCase={setActiveCaseId}
        documentCount={documents.length}
        historyCount={history.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Compact Workspace Top Bar (contextual breadcrumb + single action) */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#192230] bg-[#0B0F16] px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-[#9AA6B8] hover:bg-[#141B26] hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-[13px]">
              <span className="hidden text-[#64748B] sm:inline whitespace-nowrap">
                {activeCase.id}
              </span>
              <span className="hidden text-[#334155] sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-[#E6E9EE] whitespace-nowrap">
                {VIEW_TITLES[activeView]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'assistant' && (
              <button
                onClick={() => setActiveView('assistant')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2D9D9B]/40 bg-[#14232A] px-3 py-1.5 text-[12px] font-medium text-[#5EC2BF] transition-colors hover:bg-[#19303A] whitespace-nowrap shrink-0"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>Ask Assistant</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Primary Viewport */}
        <main className="flex-1 overflow-y-auto px-4 pt-6 lg:px-8 lg:pt-7">
          {activeView === 'dashboard' && (
            <DashboardView
              activeCase={activeCase}
              documents={documents}
              history={history}
              activity={activity}
              onNavigate={setActiveView}
              onOpenDocument={handleOpenDocument}
              onOpenQuery={(q) => {
                setActiveAnswer(q);
                setActiveView('assistant');
              }}
              onRunQuickQuestion={handleSubmitQuestion}
            />
          )}

          {activeView === 'library' && (
            <EvidenceLibraryView
              caseId={activeCase.id}
              documents={documents}
              onAddDocument={handleAddDocument}
              onDeleteDocument={handleDeleteDocument}
              onOpenInExplorer={handleOpenDocument}
            />
          )}

          {activeView === 'assistant' && (
            <AssistantView
              activeAnswer={activeAnswer}
              recentHistory={history}
              loading={queryLoading}
              error={queryError}
              aiConfigured={aiConfigured}
              retrievalMode={settings.retrievalMode}
              showInterpretations={settings.showInterpretations}
              documentCount={documents.length}
              onSubmitQuestion={handleSubmitQuestion}
              onSelectHistoryItem={(item) => setActiveAnswer(item)}
              onOpenCitation={handleOpenCitation}
              onClearError={() => setQueryError(null)}
            />
          )}

          {activeView === 'explorer' && (
            <ExplorerView
              documents={documents}
              activeDocId={explorerDocId}
              activeSectionId={explorerSectionId}
              activeHighlightQuote={explorerQuote}
              activeQueryContext={explorerQueryContext}
              highlightMode={settings.highlightMode}
              onSelectDocument={(docId, sectionId) => {
                setExplorerDocId(docId);
                setExplorerSectionId(sectionId ?? null);
                setExplorerQuote(null);
              }}
              onSelectCitation={handleSelectExplorerCitation}
              onBackToAssistant={() => setActiveView('assistant')}
              onClearQueryContext={() => {
                setExplorerQueryContext(null);
                setExplorerQuote(null);
              }}
            />
          )}

          {activeView === 'connections' && (
            <ConnectionsView
              documents={documents}
              onOpenDocument={handleOpenDocument}
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              caseId={activeCase.id}
              history={history}
              onReopenQuery={(item) => {
                setActiveAnswer(item);
                setActiveView('assistant');
              }}
              onInspectCitation={handleOpenCitation}
              onDeleteQuery={(id) => {
                setHistory((prev) => prev.filter((item) => item.id !== id));
                if (activeAnswer?.id === id) {
                  setActiveAnswer(null);
                }
              }}
              onRestoreSeedHistory={() => setHistory(INITIAL_QUERY_HISTORY)}
              onStartNewQuery={() => setActiveView('assistant')}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={settings}
              aiConfigured={aiConfigured}
              documentCount={documents.length}
              uploadedCount={uploadedCount}
              historyCount={history.length}
              onUpdateSettings={setSettings}
              onResetWorkspace={handleResetWorkspace}
            />
          )}
        </main>
      </div>
    </div>
  );
}
