export type NavView =
  | 'dashboard'
  | 'library'
  | 'assistant'
  | 'explorer'
  | 'connections'
  | 'history'
  | 'settings';

export type DocumentCategory =
  | 'Official Reports'
  | 'Witness Statements'
  | 'Communications'
  | 'Technical Logs'
  | 'Case Summaries'
  | 'Uploaded Evidence';

export type FileFormat = 'PDF' | 'CSV' | 'TXT';

export type ProcessingStatus = 'Processed' | 'Processing' | 'Error';

export interface DocumentSection {
  id: string;
  page: number;
  heading: string;
  content: string;
  metadata?: string;
}

export interface CsvRow {
  [column: string]: string;
}

export interface EvidenceDocument {
  id: string;
  caseId: string;
  name: string;
  fileType: FileFormat;
  category: DocumentCategory;
  status: ProcessingStatus;
  uploadedAt: string;
  author: string;
  fileSizeBytes: number;
  pageCount: number;
  summary: string;
  isDemo: boolean;
  sections: DocumentSection[];
  csvColumns?: string[];
  csvRows?: CsvRow[];
}

export interface InvestigationCase {
  id: string;
  name: string;
  description: string;
  organization: string;
  location: string;
  assetRef: string;
  incidentDate: string;
  openedDate: string;
  isDemo: boolean;
  leadAnalyst: string;
  bannerUrl: string;
}

export interface EvidenceCitation {
  citationId: string;
  docId: string;
  docName: string;
  page: number;
  sectionId: string;
  sectionHeading: string;
  quote: string;
  relevanceNote: string;
}

export interface EvidenceConflict {
  topic: string;
  summary: string;
  citationIds: string[];
}

export interface QueryAnswer {
  id: string;
  caseId: string;
  question: string;
  askedAt: string;
  engine: 'gemini-ai' | 'keyword-fallback';
  engineNote?: string;
  modelName?: string;
  sufficientEvidence: boolean;
  confidenceLevel: 'High' | 'Moderate' | 'Limited' | 'Insufficient';
  answer: string;
  documentedFacts: string[];
  interpretations: string[];
  conflicts: EvidenceConflict[];
  citations: EvidenceCitation[];
  retrievedChunkCount: number;
  documentsSearched: number;
  suggestedFollowUps: string[];
}

export type GraphNodeType = 'document' | 'person' | 'date' | 'event' | 'fact';

export interface GraphNode {
  id: string;
  label: string;
  type: GraphNodeType;
  description: string;
  sourceDocIds: string[];
  status: 'documented' | 'discrepancy' | 'unverified';
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
  classification: 'documented' | 'cross-reference' | 'discrepancy';
  evidenceNote: string;
  sourceDocId: string;
  sectionId: string;
  page: number;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  type: 'query' | 'upload' | 'review' | 'system';
  title: string;
  detail: string;
  docId?: string;
  queryId?: string;
}

export interface AppSettings {
  retrievalMode: 'auto' | 'keyword';
  maxPassages: number;
  showInterpretations: boolean;
  highlightMode: 'exact' | 'section';
  strictCitationValidation: boolean;
}
