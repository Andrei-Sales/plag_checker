import { Request, Response } from 'express';
import { getAllDocuments, getDocumentsCount, deleteDocument } from '../services/documentService';
import { formatFileSize } from '../utils/validation';
import fs from 'fs/promises';
import path from 'path';
import { getUploadDir } from '../utils/fileUpload';

/**
 * Get all documents
 */
export const getDocuments = async (req: Request, res: Response): Promise<void> => {
  try {
    const documents = await getAllDocuments();

    // Format the response
    const formattedDocuments = documents.map((doc) => ({
      id: doc.id,
      filename: doc.original_filename,
      fileType: doc.file_type,
      fileSize: formatFileSize(doc.file_size),
      fileSizeBytes: doc.file_size,
      createdAt: doc.created_at,
      plagiarismPercentage: doc.plagiarism_percentage,
      plagiarismRiskLevel: doc.plagiarism_risk_level,
      plagiarismCheckedAt: doc.plagiarism_checked_at,
      matchedDocuments: doc.matched_documents ? JSON.parse(doc.matched_documents as any) : null,
      tags: doc.tags ? JSON.parse(doc.tags as any) : null,
    }));

    const count = await getDocumentsCount();

    res.status(200).json({
      success: true,
      data: {
        documents: formattedDocuments,
        total: count,
      },
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch documents',
    });
  }
};

/**
 * Delete a document
 */
export const deleteDocumentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      res.status(400).json({
        success: false,
        message: 'Invalid document ID',
      });
      return;
    }

    const result = await deleteDocument(parseInt(id));

    if (!result.success) {
      res.status(404).json({
        success: false,
        message: 'Document not found',
      });
      return;
    }

    // Delete the physical file from uploads directory
    if (result.filename) {
      const uploadDir = getUploadDir();
      const filePath = path.join(uploadDir, result.filename);
      
      try {
        await fs.unlink(filePath);
        console.log(`✅ File deleted: ${result.filename}`);
      } catch (fileError) {
        // File might not exist, but database record is deleted
        console.warn(`⚠️  Could not delete file: ${result.filename}`, fileError);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete document',
    });
  }
};
