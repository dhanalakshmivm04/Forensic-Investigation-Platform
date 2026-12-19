import path from 'path';
import type { EvidenceDocument, DocumentSection, CsvRow } from '../src/types.ts';

function sanitizeDisplayName(originalName: string): string {
  const base = path.basename(originalName).replace(/[^\w.\- ()]/g, '_').trim();
  return base || 'uploaded_evidence.txt';
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitTextIntoSections(text: string, prefix: string): { sections: DocumentSection[]; pageCount: number } {
  const cleaned = text.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const sections: DocumentSection[] = [];
  let buffer = '';
  let sectionIdx = 1;
  let currentPage = 1;
  let wordsOnPage = 0;

  for (const para of paragraphs) {
    const words = para.split(/\s+/).length;
    if (buffer.length > 0 && (buffer.split(/\s+/).length + words > 220)) {
      sections.push({
        id: `${prefix}-s-${sectionIdx}`,
        page: currentPage,
        heading: `Section ${sectionIdx} — Extracted Passage`,
        metadata: `Page ${currentPage}`,
        content: buffer.trim(),
      });
      sectionIdx++;
      buffer = para;
      if (wordsOnPage > 340) {
        currentPage++;
        wordsOnPage = words;
      } else {
        wordsOnPage += words;
      }
    } else {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
      wordsOnPage += words;
    }
  }

  if (buffer.trim().length > 0) {
    sections.push({
      id: `${prefix}-s-${sectionIdx}`,
      page: currentPage,
      heading: `Section ${sectionIdx} — Extracted Passage`,
      metadata: `Page ${currentPage}`,
      content: buffer.trim(),
    });
  }

  return { sections, pageCount: currentPage };
}

export async function extractEvidenceFromUpload(
  buffer: Buffer,
  originalName: string,
  caseId: string
): Promise<EvidenceDocument> {
  const safeName = sanitizeDisplayName(originalName);
  const ext = path.extname(safeName).toLowerCase();
  const docId = `doc-upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (!['.pdf', '.txt', '.csv'].includes(ext)) {
    throw new Error(
      `Unsupported file type "${ext || 'unknown'}". Upload a PDF (.pdf), plain text (.txt), or CSV (.csv) file.`
    );
  }

  if (buffer.length === 0) {
    throw new Error('The uploaded file is empty and cannot be indexed.');
  }

  if (ext === '.txt') {
    const text = buffer.toString('utf8').replace(/\u0000/g, '').trim();
    if (text.length < 10) {
      throw new Error('Text file contains insufficient readable content (minimum 10 characters).');
    }
    const { sections, pageCount } = splitTextIntoSections(text, docId);
    return {
      id: docId,
      caseId,
      name: safeName,
      fileType: 'TXT',
      category: 'Uploaded Evidence',
      status: 'Processed',
      uploadedAt: new Date().toISOString(),
      author: 'Uploaded by Analyst',
      fileSizeBytes: buffer.length,
      pageCount,
      summary: text.slice(0, 200).replace(/\s+/g, ' ').trim() + (text.length > 200 ? '...' : ''),
      isDemo: false,
      sections,
    };
  }

  if (ext === '.csv') {
    const raw = buffer.toString('utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
    const lines = raw.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('CSV file must include a header row and at least one data row.');
    }
    const csvColumns = parseCsvLine(lines[0]).map((col, idx) => col || `Column ${idx + 1}`);
    const csvRows: CsvRow[] = lines.slice(1, 501).map((line) => {
      const cells = parseCsvLine(line);
      const row: CsvRow = {};
      csvColumns.forEach((col, i) => {
        row[col] = cells[i] ?? '';
      });
      return row;
    });

    const sections: DocumentSection[] = [];
    const chunkSize = 10;
    for (let i = 0; i < csvRows.length; i += chunkSize) {
      const slice = csvRows.slice(i, i + chunkSize);
      const text = slice
        .map((row) => csvColumns.map((col) => `${col}: ${row[col]}`).join(' | '))
        .join('\n');
      sections.push({
        id: `${docId}-r-${Math.floor(i / chunkSize) + 1}`,
        page: 1,
        heading: `Rows ${i + 1}–${i + slice.length}`,
        metadata: `${csvColumns.length} columns · CSV Structured Segment`,
        content: text,
      });
    }

    return {
      id: docId,
      caseId,
      name: safeName,
      fileType: 'CSV',
      category: 'Uploaded Evidence',
      status: 'Processed',
      uploadedAt: new Date().toISOString(),
      author: 'Uploaded Structured Log',
      fileSizeBytes: buffer.length,
      pageCount: 1,
      summary: `Structured CSV file with ${csvRows.length} indexed rows across ${csvColumns.length} columns (${csvColumns.slice(0, 4).join(', ')}).`,
      isDemo: false,
      csvColumns,
      csvRows,
      sections,
    };
  }

  // PDF extraction via unpdf (ESM-native, no native binaries)
  try {
    const header = buffer.subarray(0, 5).toString('latin1');
    if (header !== '%PDF-') {
      throw new Error('File does not contain a valid PDF header and could not be read.');
    }

    const { extractText, getDocumentProxy } = await import('unpdf');
    const uint8 = new Uint8Array(buffer);
    const pdf = await getDocumentProxy(uint8);
    const result = await extractText(pdf, { mergePages: false });
    const pages = Array.isArray(result.text) ? result.text : [String(result.text || '')];

    const sections: DocumentSection[] = [];
    let totalReadableChars = 0;
    pages.forEach((pageText, index) => {
      const cleaned = (pageText || '').replace(/\s+/g, ' ').trim();
      if (cleaned.length > 0) {
        totalReadableChars += cleaned.length;
        sections.push({
          id: `${docId}-p-${index + 1}`,
          page: index + 1,
          heading: `Page ${index + 1} — Extracted PDF Content`,
          metadata: `Extracted via text layer · Page ${index + 1} of ${pages.length}`,
          content: cleaned,
        });
      }
    });

    if (totalReadableChars < 15) {
      throw new Error(
        'This PDF appears to be scanned or image-only with no extractable text layer. Upload a text-searchable PDF, TXT, or CSV file.'
      );
    }

    return {
      id: docId,
      caseId,
      name: safeName,
      fileType: 'PDF',
      category: 'Uploaded Evidence',
      status: 'Processed',
      uploadedAt: new Date().toISOString(),
      author: 'Uploaded PDF Evidence',
      fileSizeBytes: buffer.length,
      pageCount: Math.max(1, pages.length),
      summary:
        sections[0].content.slice(0, 210).trim() +
        (sections[0].content.length > 210 ? '...' : ''),
      isDemo: false,
      sections,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to parse PDF content.';
    throw new Error(`PDF extraction failed: ${message}`);
  }
}
