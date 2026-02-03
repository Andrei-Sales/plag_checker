import { Request, Response } from 'express';
import { getDocumentById, getAllDocumentsWithContent, updatePlagiarismResults } from '../services/documentService';
import { detectPlagiarism, findMatchingSegments } from '../utils/plagiarismDetector';

/**
 * Check plagiarism for a document
 */
export const checkPlagiarism = async (req: Request, res: Response): Promise<void> => {
  try {
    const { documentId } = req.body;

    // Validate input
    if (!documentId) {
      res.status(400).json({
        success: false,
        message: 'Document ID is required',
      });
      return;
    }

    // Get the uploaded document
    const uploadedDocument = await getDocumentById(parseInt(documentId));

    if (!uploadedDocument) {
      res.status(404).json({
        success: false,
        message: 'Document not found',
      });
      return;
    }

    // Get all other documents for comparison (excluding the current one)
    const allDocuments = await getAllDocumentsWithContent();
    const documentsToCompare = allDocuments.filter((doc) => doc.id !== uploadedDocument.id);

    if (documentsToCompare.length === 0) {
      res.status(200).json({
        success: true,
        message: 'No other documents to compare against',
        data: {
          documentId: uploadedDocument.id,
          filename: uploadedDocument.original_filename,
          overallPlagiarismPercentage: 0,
          plagiarismPercentageDisplay: '0%',
          riskLevel: 'low',
          matchedDocuments: [],
          comparedDocumentsCount: 0,
        },
      });
      return;
    }

    // Detect plagiarism
    const result = detectPlagiarism(uploadedDocument.content_text, documentsToCompare);

    // Save plagiarism results to database
    await updatePlagiarismResults(
      uploadedDocument.id,
      result.overallPlagiarismPercentage,
      result.riskLevel,
      result.matchedDocuments
    );

    // Format the response
    const formattedMatches = result.matchedDocuments.map((match) => ({
      documentId: match.documentId,
      filename: match.filename,
      similarityScore: match.similarityScore,
      similarityPercentage: `${(match.similarityScore * 100).toFixed(2)}%`,
      riskLevel: match.riskLevel,
    }));

    res.status(200).json({
      success: true,
      data: {
        documentId: uploadedDocument.id,
        filename: uploadedDocument.original_filename,
        overallPlagiarismPercentage: result.overallPlagiarismPercentage,
        plagiarismPercentageDisplay: `${(result.overallPlagiarismPercentage * 100).toFixed(2)}%`,
        riskLevel: result.riskLevel,
        matchedDocuments: formattedMatches,
        comparedDocumentsCount: documentsToCompare.length,
      },
    });
  } catch (error) {
    console.error('Error checking plagiarism:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check plagiarism',
    });
  }
};

/**
 * Get detailed comparison between two documents with matching segments
 */
export const getDetailedComparison = async (req: Request, res: Response): Promise<void> => {
  try {
    const { documentId, comparedDocumentId } = req.query;

    // Validate input
    if (!documentId || !comparedDocumentId) {
      res.status(400).json({
        success: false,
        message: 'Both documentId and comparedDocumentId are required',
      });
      return;
    }

    // Get both documents
    const doc1 = await getDocumentById(parseInt(documentId as string));
    const doc2 = await getDocumentById(parseInt(comparedDocumentId as string));

    if (!doc1 || !doc2) {
      res.status(404).json({
        success: false,
        message: 'One or both documents not found',
      });
      return;
    }

    // Find matching segments
    const matchingSegments = findMatchingSegments(doc1.content_text, doc2.content_text);

    res.status(200).json({
      success: true,
      data: {
        document1: {
          id: doc1.id,
          filename: doc1.original_filename,
          content: doc1.content_text,
        },
        document2: {
          id: doc2.id,
          filename: doc2.original_filename,
          content: doc2.content_text,
        },
        matchingSegments,
        segmentCount: matchingSegments.length,
      },
    });
  } catch (error) {
    console.error('Error getting detailed comparison:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get detailed comparison',
    });
  }
};
