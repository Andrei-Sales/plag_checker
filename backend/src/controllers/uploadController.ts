import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { extractText, normalizeText } from '../utils/textExtractor';
import { createDocument, getAllDocumentsWithContent, updatePlagiarismResults } from '../services/documentService';
import { getFileExtension } from '../utils/validation';
import { detectPlagiarism } from '../utils/plagiarismDetector';

/**
 * Handle file upload
 */
export const uploadFile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
      return;
    }

    const file = req.file;
    const fileType = getFileExtension(file.originalname);

    // Extract text from file
    let extractedText: string;
    try {
      extractedText = await extractText(file.path, fileType);
    } catch (error) {
      // Delete the uploaded file if text extraction fails
      await fs.unlink(file.path);
      res.status(400).json({
        success: false,
        message: 'Failed to extract text from file. The file may be corrupted or empty.',
      });
      return;
    }

    // Check if extracted text is empty
    if (!extractedText.trim()) {
      await fs.unlink(file.path);
      res.status(400).json({
        success: false,
        message: 'The uploaded file appears to be empty or contains no readable text.',
      });
      return;
    }

    // Normalize the extracted text
    const normalizedText = normalizeText(extractedText);

    // Save document metadata and content to database
    const documentId = await createDocument({
      filename: file.filename,
      original_filename: file.originalname,
      file_type: fileType,
      file_size: file.size,
      content_text: normalizedText,
    });

    // Automatically check for plagiarism against existing documents
    let plagiarismData = null;
    try {
      const allDocuments = await getAllDocumentsWithContent();
      const documentsToCompare = allDocuments.filter((doc) => doc.id !== documentId);

      if (documentsToCompare.length > 0) {
        const result = detectPlagiarism(normalizedText, documentsToCompare);
        
        // Save plagiarism results to database
        await updatePlagiarismResults(
          documentId,
          result.overallPlagiarismPercentage,
          result.riskLevel,
          result.matchedDocuments
        );

        plagiarismData = {
          percentage: result.overallPlagiarismPercentage,
          riskLevel: result.riskLevel,
          matchedCount: result.matchedDocuments.length,
        };
      }
    } catch (plagiarismError) {
      console.error('Error checking plagiarism:', plagiarismError);
      // Don't fail the upload if plagiarism check fails
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        documentId,
        filename: file.originalname,
        fileType,
        fileSize: file.size,
        textLength: normalizedText.length,
        plagiarism: plagiarismData,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error during file upload',
    });
  }
};
