import { Request, Response } from 'express';
import { getAllDocuments } from '../services/documentService';

/**
 * Get statistics and analytics data
 */
export const getStatistics = async (req: Request, res: Response): Promise<void> => {
  try {
    const documents = await getAllDocuments();

    // Calculate statistics
    const totalDocuments = documents.length;
    
    const checkedDocuments = documents.filter(doc => doc.plagiarism_percentage !== null);
    const uncheckedDocuments = totalDocuments - checkedDocuments.length;

    // Risk level distribution
    const lowRisk = documents.filter(doc => doc.plagiarism_risk_level === 'low').length;
    const mediumRisk = documents.filter(doc => doc.plagiarism_risk_level === 'medium').length;
    const highRisk = documents.filter(doc => doc.plagiarism_risk_level === 'high').length;

    // File type distribution
    const pdfCount = documents.filter(doc => doc.file_type === 'pdf').length;
    const docxCount = documents.filter(doc => doc.file_type === 'docx').length;

    // Average plagiarism percentage (only for checked documents)
    const avgPlagiarism = checkedDocuments.length > 0
      ? checkedDocuments.reduce((sum, doc) => sum + (doc.plagiarism_percentage || 0), 0) / checkedDocuments.length
      : 0;

    // Highest and lowest plagiarism
    const plagiarismScores = checkedDocuments
      .map(doc => doc.plagiarism_percentage || 0)
      .sort((a, b) => b - a);
    
    const highestPlagiarism = plagiarismScores[0] || 0;
    const lowestPlagiarism = plagiarismScores[plagiarismScores.length - 1] || 0;

    // Recent uploads (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUploads = documents.filter(
      doc => new Date(doc.created_at) >= sevenDaysAgo
    ).length;

    // Total file size
    const totalFileSize = documents.reduce((sum, doc) => sum + doc.file_size, 0);

    // Documents with matches
    const documentsWithMatches = documents.filter(
      doc => doc.matched_documents && JSON.parse(doc.matched_documents as any).length > 0
    ).length;

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalDocuments,
          checkedDocuments: checkedDocuments.length,
          uncheckedDocuments,
          recentUploads,
          documentsWithMatches,
        },
        plagiarism: {
          averagePercentage: avgPlagiarism,
          highestPercentage: highestPlagiarism,
          lowestPercentage: lowestPlagiarism,
        },
        riskDistribution: {
          low: lowRisk,
          medium: mediumRisk,
          high: highRisk,
          unchecked: uncheckedDocuments,
        },
        fileTypes: {
          pdf: pdfCount,
          docx: docxCount,
        },
        storage: {
          totalBytes: totalFileSize,
          totalMB: (totalFileSize / (1024 * 1024)).toFixed(2),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
    });
  }
};
