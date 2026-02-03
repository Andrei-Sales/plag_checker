import natural from 'natural';

const TfIdf = natural.TfIdf;

export interface MatchingSegment {
  text: string;
  startIndex: number;
  endIndex: number;
  matchedText: string;
  matchedStartIndex: number;
  matchedEndIndex: number;
}

export interface SimilarityResult {
  documentId: number;
  filename: string;
  similarityScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  matchingSegments?: MatchingSegment[];
}

export interface PlagiarismResult {
  overallPlagiarismPercentage: number;
  matchedDocuments: SimilarityResult[];
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * Calculate cosine similarity between two texts
 */
export const calculateCosineSimilarity = (text1: string, text2: string): number => {
  const tfidf = new TfIdf();
  tfidf.addDocument(text1);
  tfidf.addDocument(text2);

  // Get terms for both documents
  const terms1 = new Set<string>();
  const terms2 = new Set<string>();

  tfidf.listTerms(0).forEach((item) => terms1.add(item.term));
  tfidf.listTerms(1).forEach((item) => terms2.add(item.term));

  // Create a unified term list
  const allTerms = new Set([...terms1, ...terms2]);

  // Create vectors
  const vector1: number[] = [];
  const vector2: number[] = [];

  allTerms.forEach((term) => {
    vector1.push(tfidf.tfidf(term, 0));
    vector2.push(tfidf.tfidf(term, 1));
  });

  // Calculate cosine similarity
  const dotProduct = vector1.reduce((sum, val, i) => sum + val * vector2[i], 0);
  const magnitude1 = Math.sqrt(vector1.reduce((sum, val) => sum + val * val, 0));
  const magnitude2 = Math.sqrt(vector2.reduce((sum, val) => sum + val * val, 0));

  if (magnitude1 === 0 || magnitude2 === 0) {
    return 0;
  }

  return dotProduct / (magnitude1 * magnitude2);
};

/**
 * Calculate Jaccard similarity between two texts
 */
export const calculateJaccardSimilarity = (text1: string, text2: string): number => {
  const words1 = new Set(text1.split(/\s+/));
  const words2 = new Set(text2.split(/\s+/));

  const intersection = new Set([...words1].filter((x) => words2.has(x)));
  const union = new Set([...words1, ...words2]);

  if (union.size === 0) {
    return 0;
  }

  return intersection.size / union.size;
};

/**
 * Calculate n-gram similarity
 */
export const calculateNGramSimilarity = (
  text1: string,
  text2: string,
  n: number = 3
): number => {
  const getNGrams = (text: string, n: number): Set<string> => {
    const words = text.split(/\s+/);
    const ngrams = new Set<string>();

    for (let i = 0; i <= words.length - n; i++) {
      ngrams.add(words.slice(i, i + n).join(' '));
    }

    return ngrams;
  };

  const ngrams1 = getNGrams(text1, n);
  const ngrams2 = getNGrams(text2, n);

  const intersection = new Set([...ngrams1].filter((x) => ngrams2.has(x)));
  const union = new Set([...ngrams1, ...ngrams2]);

  if (union.size === 0) {
    return 0;
  }

  return intersection.size / union.size;
};

/**
 * Calculate combined similarity score using multiple algorithms
 */
export const calculateSimilarity = (text1: string, text2: string): number => {
  const cosineSim = calculateCosineSimilarity(text1, text2);
  const jaccardSim = calculateJaccardSimilarity(text1, text2);
  const ngramSim = calculateNGramSimilarity(text1, text2);

  // Weighted average: cosine (50%), jaccard (30%), n-gram (20%)
  const similarity = cosineSim * 0.5 + jaccardSim * 0.3 + ngramSim * 0.2;

  return Math.round(similarity * 100) / 100; // Round to 2 decimal places
};

/**
 * Determine risk level based on similarity score
 */
export const determineRiskLevel = (similarityScore: number): 'low' | 'medium' | 'high' => {
  const percentage = similarityScore * 100;

  if (percentage < 30) {
    return 'low';
  } else if (percentage < 60) {
    return 'medium';
  } else {
    return 'high';
  }
};

/**
 * Find matching text segments between two documents
 */
export const findMatchingSegments = (
  text1: string,
  text2: string,
  minWords: number = 5
): MatchingSegment[] => {
  const segments: MatchingSegment[] = [];
  const words1 = text1.split(/\s+/);
  const words2 = text2.split(/\s+/);

  // Find consecutive matching word sequences
  for (let i = 0; i < words1.length - minWords + 1; i++) {
    for (let j = 0; j < words2.length - minWords + 1; j++) {
      let matchLength = 0;
      
      // Count consecutive matching words
      while (
        i + matchLength < words1.length &&
        j + matchLength < words2.length &&
        words1[i + matchLength].toLowerCase() === words2[j + matchLength].toLowerCase()
      ) {
        matchLength++;
      }

      // If match is long enough, add it
      if (matchLength >= minWords) {
        const matchedWords1 = words1.slice(i, i + matchLength);
        const matchedWords2 = words2.slice(j, j + matchLength);
        
        // Calculate character positions
        const text1Before = words1.slice(0, i).join(' ');
        const text2Before = words2.slice(0, j).join(' ');
        const startIndex1 = text1Before.length + (text1Before.length > 0 ? 1 : 0);
        const startIndex2 = text2Before.length + (text2Before.length > 0 ? 1 : 0);
        
        const matchText1 = matchedWords1.join(' ');
        const matchText2 = matchedWords2.join(' ');

        segments.push({
          text: matchText1,
          startIndex: startIndex1,
          endIndex: startIndex1 + matchText1.length,
          matchedText: matchText2,
          matchedStartIndex: startIndex2,
          matchedEndIndex: startIndex2 + matchText2.length,
        });

        // Skip ahead to avoid overlapping matches
        j += matchLength - 1;
      }
    }
  }

  // Remove duplicate/overlapping segments
  return segments.filter((seg, index) => {
    return !segments.slice(0, index).some(
      (prev) =>
        Math.abs(seg.startIndex - prev.startIndex) < 10 &&
        Math.abs(seg.matchedStartIndex - prev.matchedStartIndex) < 10
    );
  }).slice(0, 10); // Limit to top 10 segments
};

/**
 * Detect plagiarism by comparing against existing documents
 */
export const detectPlagiarism = (
  uploadedText: string,
  existingDocuments: Array<{ id: number; filename: string; content_text: string }>,
  includeSegments: boolean = false
): PlagiarismResult => {
  const matchedDocuments: SimilarityResult[] = [];

  // Compare with each existing document
  for (const doc of existingDocuments) {
    const similarityScore = calculateSimilarity(uploadedText, doc.content_text);

    // Only include documents with similarity > 10%
    if (similarityScore > 0.1) {
      const result: SimilarityResult = {
        documentId: doc.id,
        filename: doc.filename,
        similarityScore,
        riskLevel: determineRiskLevel(similarityScore),
      };

      // Add matching segments if requested
      if (includeSegments && similarityScore > 0.2) {
        result.matchingSegments = findMatchingSegments(uploadedText, doc.content_text);
      }

      matchedDocuments.push(result);
    }
  }

  // Sort by similarity score (descending)
  matchedDocuments.sort((a, b) => b.similarityScore - a.similarityScore);

  // Calculate overall plagiarism percentage (highest match or average of top 3)
  let overallPlagiarismPercentage = 0;
  if (matchedDocuments.length > 0) {
    // Use the highest similarity score as the overall percentage
    overallPlagiarismPercentage = matchedDocuments[0].similarityScore;
  }

  return {
    overallPlagiarismPercentage,
    matchedDocuments,
    riskLevel: determineRiskLevel(overallPlagiarismPercentage),
  };
};
