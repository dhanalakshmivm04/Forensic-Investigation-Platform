import {
  LayoutDashboard,
  FolderOpen,
  MessageSquareText,
  FileSearch,
  Network,
  History,
  Settings,
  X,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';
import type { NavView, InvestigationCase } from '../types';
import { ANALYST_AVATAR_URL } from '../data/demoCase';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  activeCase: InvestigationCase;
  cases: InvestigationCase[];
  onSelectCase: (caseId: string) => void;
  documentCount: number;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'library', label: 'Evidence Library', icon: FolderOpen },
  { id: 'assistant', label: 'AI Evidence Assistant', icon: MessageSquareText },
  { id: 'explorer', label: 'Evidence Explorer', icon: FileSearch },
  { id: 'connections', label: 'Evidence Connections', icon: Network },
  { id: 'history', label: 'Investigation History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeView,
  onNavigate,
  activeCase,
  cases,
  onSelectCase,
  documentCount,
  historyCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (view: NavView) => {
    onNavigate(view);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] shrink-0 flex-col border-r border-[#1F2937] bg-[#0B0F16] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand lockup */}
        <div className="flex items-start justify-between px-5 pt-6 pb-5 border-b border-[#192230]">
          <div className="min-w-0">
            <button
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5EC2BF] rounded"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="2" y="2" width="20" height="20" rx="4" stroke="#2D9D9B" strokeWidth="1.5" fill="#101A24" />
                <circle cx="10.5" cy="10.5" r="4" stroke="#5EC2BF" strokeWidth="1.5" />
                <path d="M13.5 13.5L17.5 17.5" stroke="#5EC2BF" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M7 17H11.5" stroke="#475569" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="font-[Manrope] text-[15px] font-bold tracking-[0.06em] text-[#F1F5F9] whitespace-nowrap">
                FORENSICQUERY
              </span>
            </button>
            <p className="mt-1.5 pl-[34px] text-[11px] tracking-[0.02em] text-[#8391A6]">
              Intelligence Across Evidence
            </p>
          </div>

          <button
            onClick={onCloseMobile}
            className="rounded p-1 text-[#8391A6] hover:bg-[#141B26] hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Investigation Case Selector */}
        <div className="px-4 py-4 border-b border-[#192230]">
          <label
            htmlFor="case-selector"
            className="block px-1 text-[11px] font-medium text-[#7B899D] mb-2"
          >
            Active Investigation
          </label>
          <div className="relative">
            <select
              id="case-selector"
              value={activeCase.id}
              onChange={(e) => onSelectCase(e.target.value)}
              className="w-full appearance-none rounded-lg border border-[#243041] bg-[#101620] px-3 py-2.5 pr-8 text-[13px] font-medium text-[#E6E9EE] transition-colors hover:border-[#2D9D9B]/60 focus:border-[#5EC2BF] focus:outline-none"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B899D]" />
          </div>
          {activeCase.isDemo && (
            <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-[#94A3B8]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#5EC2BF]" />
              <span>Fictional demonstration data</span>
            </p>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            const trailingCount =
              item.id === 'library'
                ? documentCount
                : item.id === 'history'
                  ? historyCount
                  : undefined;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5EC2BF] ${
                  active
                    ? 'bg-[#14232A] text-[#F1F5F9] ring-1 ring-inset ring-[#2D9D9B]/40'
                    : 'text-[#9AA6B8] hover:bg-[#131A24] hover:text-[#E6E9EE]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      active ? 'text-[#5EC2BF]' : 'text-[#64748B] group-hover:text-[#9AA6B8]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof trailingCount === 'number' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums shrink-0 ${
                      active ? 'text-[#5EC2BF]' : 'text-[#64748B]'
                    }`}
                  >
                    {trailingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Analyst Profile Area */}
        <div className="border-t border-[#192230] p-4">
          <button
            onClick={() => handleSelect('settings')}
            className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-[#131A24] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#5EC2BF]"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#2A374A] bg-[#141B26]">
              <img
                src={ANALYST_AVATAR_URL}
                alt="Analyst Hannah Mercer portrait"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#E6E9EE]">
                {activeCase.leadAnalyst}
              </p>
              <p className="truncate text-[11px] text-[#7B899D]">
                Lead Analyst · Demo Workspace
              </p>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
