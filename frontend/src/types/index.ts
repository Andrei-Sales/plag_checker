export interface Tag {
  id: number;
  tag_name: string;
  tag_color: string;
  usage_count: number;
  created_at: string;
}

export interface Document {
  id: number;
  filename: string;
  fileType: string;
  fileSize: string;
  fileSizeBytes: number;
  createdAt: string;
  plagiarismPercentage: number | null;
  plagiarismRiskLevel: 'low' | 'medium' | 'high' | null;
  plagiarismCheckedAt: string | null;
  matchedDocuments: MatchedDocument[] | null;
  tags: string[] | null;
}

export interface MatchingSegment {
  text: string;
  startIndex: number;
  endIndex: number;
  matchedText: string;
  matchedStartIndex: number;
  matchedEndIndex: number;
}

export interface MatchedDocument {
  documentId: number;
  filename: string;
  similarityScore: number;
  similarityPercentage: string;
  riskLevel: 'low' | 'medium' | 'high';
  matchingSegments?: MatchingSegment[];
}

export interface DetailedComparison {
  document1: {
    id: number;
    filename: string;
    content: string;
  };
  document2: {
    id: number;
    filename: string;
    content: string;
  };
  matchingSegments: MatchingSegment[];
  segmentCount: number;
}

export interface PlagiarismResult {
  documentId: number;
  filename: string;
  overallPlagiarismPercentage: number;
  plagiarismPercentageDisplay: string;
  riskLevel: 'low' | 'medium' | 'high';
  matchedDocuments: MatchedDocument[];
  comparedDocumentsCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface UploadResponse {
  documentId: number;
  filename: string;
  fileType: string;
  fileSize: number;
  textLength: number;
}

export interface Statistics {
  overview: {
    totalDocuments: number;
    checkedDocuments: number;
    uncheckedDocuments: number;
    recentUploads: number;
    documentsWithMatches: number;
  };
  plagiarism: {
    averagePercentage: number;
    highestPercentage: number;
    lowestPercentage: number;
  };
  riskDistribution: {
    low: number;
    medium: number;
    high: number;
    unchecked: number;
  };
  fileTypes: {
    pdf: number;
    docx: number;
  };
  storage: {
    totalBytes: number;
    totalMB: string;
  };
}
