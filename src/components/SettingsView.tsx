import { useState } from 'react';
import { ShieldCheck, RotateCcw, Server, CheckCircle2, Info } from 'lucide-react';
import type { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  aiConfigured: boolean | null;
  documentCount: number;
  uploadedCount: number;
  historyCount: number;
  onUpdateSettings: (next: AppSettings) => void;
  onResetWorkspace: () => void;
}

export function SettingsView({
  settings,
  aiConfigured,
  documentCount,
  uploadedCount,
  historyCount,
  onUpdateSettings,
  onResetWorkspace,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const apply = (partial: Partial<AppSettings>) => {
    onUpdateSettings({ ...settings, ...partial });
    setSavedNote('Preferences saved locally.');
    window.setTimeout(() => setSavedNote(null), 1800);
  };

  return (
    <div className="view-enter mx-auto w-full max-w-[920px] space-y-6 pb-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Settings
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            Configure retrieval behavior, citation display, and demonstration workspace storage
          </p>
        </div>
        {savedNote && (
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5EC2BF]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {savedNote}
          </span>
        )}
      </div>

      {/* Retrieval Engine */}
      <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-[Manrope] text-[15px] font-semibold text-[#F1F5F9]">
              Retrieval & Reasoning Mode
            </h2>
            <p className="mt-1 text-[12.5px] text-[#8391A6]">
              Choose how FORENSICQUERY synthesizes answers over retrieved document excerpts.
            </p>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#9AA6B8] shrink-0">
            <Server className="h-3.5 w-3.5 text-[#5EC2BF]" />
            <span>
              {aiConfigured === true
                ? 'AI Service Ready'
                : aiConfigured === false
                  ? 'Fallback Ready'
                  : 'Checking…'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            onClick={() => apply({ retrievalMode: 'auto' })}
            className={`rounded-lg border p-4 text-left transition-colors ${
              settings.retrievalMode === 'auto'
                ? 'border-[#2D9D9B]/60 bg-[#14232A]'
                : 'border-[#1F2937] bg-[#111722] hover:border-[#2A374A]'
            }`}
          >
            <p className="text-[13px] font-semibold text-[#F1F5F9]">
              Auto (Gemini AI + Keyword Fallback)
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-[#9AA6B8]">
              Uses server-side Gemini Helium RAG with citation validation and automatically falls
              back to deterministic keyword retrieval if the AI service is unavailable.
            </p>
          </button>

          <button
            onClick={() => apply({ retrievalMode: 'keyword' })}
            className={`rounded-lg border p-4 text-left transition-colors ${
              settings.retrievalMode === 'keyword'
                ? 'border-[#2D9D9B]/60 bg-[#14232A]'
                : 'border-[#1F2937] bg-[#111722] hover:border-[#2A374A]'
            }`}
          >
            <p className="text-[13px] font-semibold text-[#F1F5F9]">
              Keyword Retrieval Only
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-[#9AA6B8]">
              Runs offline deterministic BM25-ranked retrieval and structured excerpt synthesis
              without calling external AI models.
            </p>
          </button>
        </div>

        <div className="border-t border-[#192230] pt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label htmlFor="max-passages" className="text-[13px] font-medium text-[#E6E9EE]">
              Maximum retrieved passages per query
            </label>
            <p className="text-[12px] text-[#7B899D]">
              Controls how many ranked document sections are passed into synthesis (3–12).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="max-passages"
              type="range"
              min={3}
              max={12}
              value={settings.maxPassages}
              onChange={(e) => apply({ maxPassages: Number(e.target.value) })}
              className="w-32 accent-[#2D9D9B]"
            />
            <span className="w-6 text-right font-mono text-[13px] text-[#5EC2BF] tabular-nums">
              {settings.maxPassages}
            </span>
          </div>
        </div>
      </section>

      {/* Display & Citation Preferences */}
      <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6 space-y-4">
        <h2 className="font-[Manrope] text-[15px] font-semibold text-[#F1F5F9]">
          Evidence Display & Verification
        </h2>

        <div className="flex items-center justify-between gap-4 border-b border-[#192230] pb-4">
          <div>
            <p className="text-[13px] font-medium text-[#E6E9EE]">
              Show analytical interpretations section
            </p>
            <p className="text-[12px] text-[#7B899D]">
              Displays open checks clearly separated from verbatim documented facts.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={settings.showInterpretations}
            onClick={() => apply({ showInterpretations: !settings.showInterpretations })}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              settings.showInterpretations ? 'bg-[#2D9D9B]' : 'bg-[#243041]'
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-[#F8FAFC] transition-transform ${
                settings.showInterpretations ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#192230] pb-4">
          <div>
            <p className="text-[13px] font-medium text-[#E6E9EE]">Citation highlighting style</p>
            <p className="text-[12px] text-[#7B899D]">
              Choose whether clicking a citation highlights the exact quoted substring or only the section block.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-[#1F2937] bg-[#0B0F16] p-1 shrink-0">
            <button
              onClick={() => apply({ highlightMode: 'exact' })}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap ${
                settings.highlightMode === 'exact'
                  ? 'bg-[#14232A] text-[#5EC2BF]'
                  : 'text-[#8391A6] hover:text-[#E6E9EE]'
              }`}
            >
              Exact Quote
            </button>
            <button
              onClick={() => apply({ highlightMode: 'section' })}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap ${
                settings.highlightMode === 'section'
                  ? 'bg-[#14232A] text-[#5EC2BF]'
                  : 'text-[#8391A6] hover:text-[#E6E9EE]'
              }`}
            >
              Full Section
            </button>
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-[12px] text-[#9AA6B8] pt-1">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5EC2BF]" />
          <p>
            Server-side key handling is active. External AI requests execute strictly through the
            backend server route, and every returned citation is validated against indexed document
            chunks before display.
          </p>
        </div>
      </section>

      {/* Reliability Notice & Workspace Reset */}
      <section className="rounded-xl border border-[#1F2937] bg-[#0E131B] p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8391A6]" />
          <div className="text-[12.5px] leading-relaxed text-[#9AA6B8]">
            <p className="font-medium text-[#E6E9EE]">Demonstration Data & Responsibility Notice</p>
            <p className="mt-1">
              Case FQ-2026-001 (The Missing Prototype) contains exclusively fictional people,
              dates, organizations, and logs created for demonstration purposes. AI-generated
              summaries never establish guilt, intent, or legal conclusions.
            </p>
          </div>
        </div>

        <div className="border-t border-[#192230] pt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[12px] text-[#7B899D] tabular-nums">
            Local storage: {documentCount} docs ({uploadedCount} uploaded) · {historyCount} saved queries
          </div>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B2629] bg-[#1C1214] px-3.5 py-2 text-[12px] font-medium text-[#E8A4A4] hover:border-[#7F2D2D] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demonstration Workspace
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#273244] px-3 py-1.5 text-[12px] text-[#CBD5E1]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onResetWorkspace();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#9E3A3A] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#B34343]"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
