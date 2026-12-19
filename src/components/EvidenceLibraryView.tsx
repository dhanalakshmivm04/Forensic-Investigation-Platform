import React, { useRef, useState } from 'react';
import {
  Search,
  Upload,
  FileText,
  Table2,
  Eye,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ArrowUpRight,
} from 'lucide-react';
import type { EvidenceDocument, DocumentCategory } from '../types';
import { formatBytes, formatShortDate } from '../utils/format';

interface EvidenceLibraryViewProps {
  caseId: string;
  documents: EvidenceDocument[];
  onAddDocument: (doc: EvidenceDocument) => void;
  onDeleteDocument: (docId: string) => void;
  onOpenInExplorer: (docId: string, sectionId?: string) => void;
}

const CATEGORIES: Array<'All' | DocumentCategory> = [
  'All',
  'Official Reports',
  'Witness Statements',
  'Communications',
  'Technical Logs',
  'Case Summaries',
  'Uploaded Evidence',
];

export function EvidenceLibraryView({
  caseId,
  documents,
  onAddDocument,
  onDeleteDocument,
  onOpenInExplorer,
}: EvidenceLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | DocumentCategory>('All');
  const [selectedType, setSelectedType] = useState<'All' | 'PDF' | 'CSV' | 'TXT'>('All');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<EvidenceDocument | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = documents.filter((doc) => {
    if (selectedCategory !== 'All' && doc.category !== selectedCategory) return false;
    if (selectedType !== 'All' && doc.fileType !== selectedType) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const haystack = `${doc.name} ${doc.category} ${doc.author} ${doc.summary} ${doc.sections
        .map((s) => `${s.heading} ${s.content}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  const processUploadFile = async (file: File) => {
    setUploadError(null);
    setUploadSuccess(null);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && !lowerName.endsWith('.txt') && !lowerName.endsWith('.csv')) {
      setUploadError(
        `Unsupported file format for "${file.name}". Please upload a PDF (.pdf), plain text (.txt), or CSV (.csv) document.`
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError(`"${file.name}" exceeds the 10 MB upload limit.`);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('caseId', caseId);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        setUploadError(data?.error || 'Could not extract readable text from the uploaded file.');
        return;
      }

      if (data?.document) {
        onAddDocument(data.document as EvidenceDocument);
        setUploadSuccess(
          `Indexed "${data.document.name}" (${data.document.sections.length} section(s), ${data.document.pageCount} page(s)). It is now searchable by the AI Evidence Assistant.`
        );
      }
    } catch {
      setUploadError('Network error while uploading the file. Check server connection and retry.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processUploadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processUploadFile(file);
  };

  return (
    <div className="view-enter mx-auto w-full max-w-[1280px] space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[Manrope] text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Evidence Library
          </h1>
          <p className="mt-1 text-[13px] text-[#8391A6]">
            {documents.length} documents in Case {caseId} · Preloaded demonstration files plus analyst uploads
          </p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2D9D9B] px-4 py-2.5 text-[13px] font-medium text-[#061012] transition-colors hover:bg-[#3BB3B0] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? 'Extracting text…' : 'Upload Evidence'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.csv,application/pdf,text/plain,text/csv"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload PDF, TXT, or CSV evidence file"
        />
      </div>

      {/* Drag and Drop Upload Surface */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-5 transition-colors ${
          isDragging
            ? 'border-[#5EC2BF] bg-[#14232A]/70'
            : 'border-[#2A374A] bg-[#0E131B]'
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Upload className="mt-0.5 h-5 w-5 shrink-0 text-[#5EC2BF]" />
            <div>
              <p className="text-[13px] font-medium text-[#E6E9EE]">
                Drag and drop additional evidence files here
              </p>
              <p className="mt-0.5 text-[12px] text-[#7B899D]">
                Supported formats: searchable PDF (.pdf), plain text (.txt), structured logs (.csv) · Max 10 MB · Parsed in memory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-[#273244] bg-[#141B26] px-3.5 py-2 text-[12px] font-medium text-[#CBD5E1] transition-colors hover:border-[#3A4B63] hover:text-white whitespace-nowrap shrink-0"
          >
            Browse Files
          </button>
        </div>

        {uploadError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#7F2D2D] bg-[#241214] p-3 text-[12px] text-[#F5B7B1]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E06C6C]" />
            <div className="flex-1">{uploadError}</div>
            <button
              onClick={() => setUploadError(null)}
              aria-label="Dismiss error"
              className="text-[#F5B7B1]/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {uploadSuccess && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#1E5957] bg-[#0F2426] p-3 text-[12px] text-[#A8E6E4]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5EC2BF]" />
            <div className="flex-1">{uploadSuccess}</div>
            <button
              onClick={() => setUploadSuccess(null)}
              aria-label="Dismiss confirmation"
              className="text-[#A8E6E4]/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Search & Filter Controls */}
      <div className="space-y-3 rounded-xl border border-[#1F2937] bg-[#0E131B] p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filenames, authors, sections, or extracted content…"
              className="w-full rounded-lg border border-[#243041] bg-[#0B0F16] py-2 pl-9 pr-3 text-[13px] text-[#E6E9EE] placeholder:text-[#64748B] focus:border-[#5EC2BF] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#0B0F16] p-1 border border-[#1F2937] shrink-0">
            {(['All', 'PDF', 'CSV', 'TXT'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  selectedType === t
                    ? 'bg-[#1A2535] text-[#F1F5F9]'
                    : 'text-[#8391A6] hover:text-[#CBD5E1]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-md px-2.5 py-1 text-[12px] transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#14232A] text-[#5EC2BF] ring-1 ring-inset ring-[#2D9D9B]/40'
                  : 'text-[#8391A6] hover:bg-[#141B26] hover:text-[#E6E9EE]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Document Table */}
      <div className="overflow-hidden rounded-xl border border-[#1F2937] bg-[#0E131B]">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[14px] font-medium text-[#E6E9EE]">No matching documents found</p>
            <p className="mt-1 text-[13px] text-[#7B899D]">
              Adjust your search phrase or reset category and file-type filters.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedType('All');
              }}
              className="mt-4 rounded-lg border border-[#273244] bg-[#141B26] px-4 py-2 text-[12px] font-medium text-[#E6E9EE] hover:border-[#3A4B63]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1F2937] bg-[#0B0F16] text-[11px] font-medium text-[#7B899D]">
                  <th className="py-3 pl-5 pr-4">Document</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Format</th>
                  <th className="px-3 py-3 text-right">Size</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#192230]">
                {filtered.map((doc) => (
                  <tr
                    key={doc.id}
                    className="group transition-colors hover:bg-[#131A24]/75"
                  >
                    <td className="py-4 pl-5 pr-4">
                      <button
                        onClick={() => onOpenInExplorer(doc.id)}
                        className="flex items-start gap-3 text-left"
                      >
                        {doc.fileType === 'CSV' ? (
                          <Table2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5EC2BF]" />
                        ) : (
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#8391A6] group-hover:text-[#5EC2BF]" />
                        )}
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#F1F5F9] group-hover:text-[#5EC2BF] transition-colors">
                            {doc.name}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#7B899D] line-clamp-1 max-w-[380px]">
                            {doc.author} · {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                            {doc.sections.length} sections · {formatShortDate(doc.uploadedAt)}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-3 py-4 text-[12px] text-[#CBD5E1] whitespace-nowrap">
                      {doc.category}
                      {doc.isDemo && (
                        <span className="ml-2 text-[11px] text-[#64748B]">· Demo</span>
                      )}
                    </td>
                    <td className="px-3 py-4 font-mono text-[12px] text-[#9AA6B8] whitespace-nowrap">
                      {doc.fileType}
                    </td>
                    <td className="px-3 py-4 text-right font-mono text-[12px] text-[#9AA6B8] tabular-nums whitespace-nowrap">
                      {formatBytes(doc.fileSizeBytes)}
                    </td>
                    <td className="px-3 py-4 text-[12px] text-[#5EC2BF] whitespace-nowrap">
                      {doc.status}
                    </td>
                    <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#243041] bg-[#141B26] px-2.5 py-1.5 text-[12px] text-[#CBD5E1] hover:border-[#3A4B63] hover:text-white"
                          title="Quick Preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                        <button
                          onClick={() => onOpenInExplorer(doc.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#2D9D9B]/40 bg-[#14232A] px-2.5 py-1.5 text-[12px] text-[#5EC2BF] hover:bg-[#19303A]"
                          title="Inspect in Evidence Explorer"
                        >
                          Explorer
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        {!doc.isDemo && (
                          <button
                            onClick={() => onDeleteDocument(doc.id)}
                            className="rounded-md p-1.5 text-[#8391A6] hover:bg-[#241214] hover:text-[#E06C6C]"
                            aria-label={`Remove ${doc.name}`}
                            title="Remove uploaded file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Document Quick Preview Drawer / Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${previewDoc.name}`}
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="flex max-h-[86vh] w-full max-w-[780px] flex-col overflow-hidden rounded-xl border border-[#273244] bg-[#0E131B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1F2937] px-6 py-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-[#5EC2BF]">
                  {previewDoc.fileType} · {previewDoc.category} · {previewDoc.pageCount}{' '}
                  {previewDoc.pageCount === 1 ? 'page' : 'pages'}
                  {previewDoc.isDemo ? ' · Fictional Demonstration Record' : ''}
                </p>
                <h2 className="mt-1 truncate font-[Manrope] text-lg font-semibold text-[#F8FAFC]">
                  {previewDoc.name}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#8391A6]">{previewDoc.author}</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="rounded-lg p-1.5 text-[#8391A6] hover:bg-[#141B26] hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <p className="text-[13px] leading-relaxed text-[#CBD5E1]">{previewDoc.summary}</p>

              {previewDoc.csvColumns && previewDoc.csvRows ? (
                <div className="overflow-x-auto rounded-lg border border-[#1F2937]">
                  <table className="w-full text-left text-[12px] border-collapse">
                    <thead>
                      <tr className="border-b border-[#1F2937] bg-[#0B0F16] text-[#8391A6]">
                        {previewDoc.csvColumns.map((col) => (
                          <th key={col} className="px-3 py-2 font-medium whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#192230]">
                      {previewDoc.csvRows.slice(0, 14).map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#131A24]/60">
                          {previewDoc.csvColumns!.map((col) => (
                            <td
                              key={col}
                              className={`px-3 py-2 text-[#CBD5E1] align-top ${
                                col === 'Timestamp' || col === 'Badge ID'
                                  ? 'font-mono whitespace-nowrap tabular-nums text-[11px]'
                                  : ''
                              } ${col === 'Result' && row[col] === 'DENIED' ? 'text-[#E06C6C] font-medium' : ''}`}
                            >
                              {row[col]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-4 divide-y divide-[#192230]">
                  {previewDoc.sections.map((sec) => (
                    <article key={sec.id} className="pt-4 first:pt-0">
                      <p className="font-mono text-[11px] text-[#7B899D]">
                        Page {sec.page} {sec.metadata ? `· ${sec.metadata}` : ''}
                      </p>
                      <h3 className="mt-1 text-[14px] font-semibold text-[#F1F5F9]">
                        {sec.heading}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#CBD5E1] whitespace-pre-wrap">
                        {sec.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#1F2937] bg-[#0B0F16] px-6 py-3.5">
              <span className="text-[11px] text-[#64748B]">
                Extracted readable preview available offline
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-lg border border-[#273244] px-3.5 py-2 text-[12px] font-medium text-[#CBD5E1] hover:text-white"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const id = previewDoc.id;
                    setPreviewDoc(null);
                    onOpenInExplorer(id);
                  }}
                  className="rounded-lg bg-[#2D9D9B] px-3.5 py-2 text-[12px] font-medium text-[#061012] hover:bg-[#3BB3B0]"
                >
                  Open in Explorer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
