import { GoogleGenAI } from '@google/genai';
import type { EvidenceDocument, EvidenceCitation, QueryAnswer } from '../src/types.ts';
import type { RetrievedChunk } from './retrieval.ts';

let sharedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!sharedClient) {
    sharedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedClient;
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    sufficientEvidence: {
      type: 'boolean',
      description: 'True only if the provided excerpts contain direct evidence to answer the question.',
    },
    confidenceLevel: {
      type: 'string',
      enum: ['High', 'Moderate', 'Limited', 'Insufficient'],
    },
    answer: {
      type: 'string',
      description:
        'Concise, objective, forensic-style answer grounded solely in the retrieved chunks using inline [C1], [C2] markers. If insufficient, start with "Insufficient evidence in the available documents."',
    },
    documentedFacts: {
      type: 'array',
      items: { type: 'string' },
      description: 'Direct facts explicitly stated in the retrieved chunks, each referencing [C#].',
    },
    interpretations: {
      type: 'array',
      items: { type: 'string' },
      description: 'Careful analytical observations or open verification steps clearly distinguished from facts.',
    },
    conflicts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          summary: { type: 'string' },
          citationIds: { type: 'array', items: { type: 'string' } },
        },
        required: ['topic', 'summary', 'citationIds'],
      },
      description: 'Conflicting or discrepant statements between sources without declaring either source false.',
    },
    citations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          citationId: { type: 'string', description: 'Sequential ID matching [C1], [C2], etc.' },
          chunkId: { type: 'string', description: 'Exact chunkId from the provided retrieved passages.' },
          quote: { type: 'string', description: 'Exact verbatim quote copied from that chunk.' },
          relevanceNote: { type: 'string', description: 'One short sentence explaining why this passage supports the answer.' },
        },
        required: ['citationId', 'chunkId', 'quote', 'relevanceNote'],
      },
    },
    suggestedFollowUps: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'sufficientEvidence',
    'confidenceLevel',
    'answer',
    'documentedFacts',
    'interpretations',
    'conflicts',
    'citations',
    'suggestedFollowUps',
  ],
};

const SYSTEM_INSTRUCTION = `You are FORENSICQUERY, a careful, neutral forensic document intelligence assistant analyzing fictional demonstration investigation records.

Strict grounding rules:
1. Answer ONLY from the retrieved evidence passages provided in the prompt. Never use outside knowledge, invent names, fabricate dates, or reference documents not provided.
2. Every factual claim must cite an inline marker like [C1], [C2] corresponding to an entry in your citations array.
3. For each citation, copy the EXACT chunkId provided and quote an EXACT verbatim passage from that chunk.
4. Clearly separate documented facts (explicitly stated) from analytical interpretations or open questions.
5. If two sources conflict (e.g., differing times, locations, or statements), describe the discrepancy neutrally without declaring either source false.
6. Never declare guilt, wrongdoing, intent, or legal conclusions. Treat all data as fictional demonstration records.
7. If the retrieved passages do NOT contain sufficient evidence to answer the question accurately, set sufficientEvidence to false, confidenceLevel to "Insufficient", and begin the answer with exactly: "Insufficient evidence in the available documents." Do not fabricate citations.
8. Keep prose crisp, objective, and authoritative.`;

export async function generateGroundedAnswer(
  caseId: string,
  question: string,
  documents: EvidenceDocument[],
  retrieved: RetrievedChunk[]
): Promise<QueryAnswer> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const chunkMap = new Map<string, RetrievedChunk>();
  const contextBlocks = retrieved.map((ch) => {
    chunkMap.set(ch.chunkId, ch);
    return [
      `--- CHUNK ${ch.chunkId} ---`,
      `Document: ${ch.docName} (${ch.fileType}, ${ch.category})`,
      `Page: ${ch.page} | Section: ${ch.sectionHeading}`,
      `Content: ${ch.text}`,
    ].join('\n');
  });

  const prompt = [
    `Active Case: ${caseId} (Fictional demonstration data — ${documents.length} total documents indexed)`,
    `Investigator Question: ${question}`,
    '',
    'Retrieved Evidence Passages:',
    contextBlocks.length > 0 ? contextBlocks.join('\n\n') : '(No matching passages retrieved)',
    '',
    'Return a structured JSON response strictly adhering to the schema and grounding rules.',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction: SYSTEM_INSTRUCTION,
    store: false,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: RESPONSE_SCHEMA,
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Empty response returned from Gemini API.');
  }

  const parsed = JSON.parse(rawText) as {
    sufficientEvidence: boolean;
    confidenceLevel: 'High' | 'Moderate' | 'Limited' | 'Insufficient';
    answer: string;
    documentedFacts: string[];
    interpretations: string[];
    conflicts: Array<{ topic: string; summary: string; citationIds: string[] }>;
    citations: Array<{ citationId: string; chunkId: string; quote: string; relevanceNote: string }>;
    suggestedFollowUps: string[];
  };

  // Strictly post-validate every citation against real retrieved chunks (prevents fabricated citations)
  const validatedCitations: EvidenceCitation[] = [];
  const validCitationIds = new Set<string>();

  for (const c of parsed.citations ?? []) {
    const sourceChunk = chunkMap.get(c.chunkId);
    if (!sourceChunk) continue;
    const cleanQuote = (c.quote || '').trim();
    const verifiedQuote =
      cleanQuote.length >= 12 &&
      sourceChunk.text.toLowerCase().includes(cleanQuote.slice(0, 28).toLowerCase())
        ? cleanQuote
        : sourceChunk.text.slice(0, 260).trim() + (sourceChunk.text.length > 260 ? '...' : '');

    validatedCitations.push({
      citationId: c.citationId,
      docId: sourceChunk.docId,
      docName: sourceChunk.docName,
      page: sourceChunk.page,
      sectionId: sourceChunk.sectionId,
      sectionHeading: sourceChunk.sectionHeading,
      quote: verifiedQuote,
      relevanceNote: c.relevanceNote || 'Supports the retrieved finding.',
    });
    validCitationIds.add(c.citationId);
  }

  const validatedConflicts = (parsed.conflicts ?? []).map((cf) => ({
    topic: cf.topic,
    summary: cf.summary,
    citationIds: (cf.citationIds ?? []).filter((id) => validCitationIds.has(id)),
  }));

  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    caseId,
    question,
    askedAt: new Date().toISOString(),
    engine: 'gemini-ai',
    modelName: 'Gemini Helium',
    engineNote: 'Generated via server-side retrieval-augmented generation with post-validated source citations.',
    sufficientEvidence: Boolean(parsed.sufficientEvidence),
    confidenceLevel: parsed.sufficientEvidence ? parsed.confidenceLevel || 'Moderate' : 'Insufficient',
    answer: parsed.answer || 'Insufficient evidence in the available documents.',
    documentedFacts: Array.isArray(parsed.documentedFacts) ? parsed.documentedFacts : [],
    interpretations: Array.isArray(parsed.interpretations) ? parsed.interpretations : [],
    conflicts: validatedConflicts,
    citations: validatedCitations,
    retrievedChunkCount: retrieved.length,
    documentsSearched: documents.filter((d) => d.status === 'Processed').length,
    suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
      ? parsed.suggestedFollowUps.slice(0, 3)
      : [],
  };
}
