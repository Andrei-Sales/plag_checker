import { RowDataPacket, ResultSetHeader } from 'mysql2';
import pool from '../db/config';

export interface Document {
  id: number;
  filename: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  content_text: string;
  plagiarism_percentage: number | null;
  plagiarism_risk_level: 'low' | 'medium' | 'high' | null;
  plagiarism_checked_at: Date | null;
  matched_documents: any | null;
  tags: any | null;
  created_at: Date;
}

export interface MatchedDocumentData {
  documentId: number;
  filename: string;
  similarityScore: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface CreateDocumentData {
  filename: string;
  original_filename: string;
  file_type: string;
  file_size: number;
  content_text: string;
}

/**
 * Create a new document record
 */
export const createDocument = async (data: CreateDocumentData): Promise<number> => {
  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO documents (filename, original_filename, file_type, file_size, content_text)
       VALUES (?, ?, ?, ?, ?)`,
      [data.filename, data.original_filename, data.file_type, data.file_size, data.content_text]
    );

    return result.insertId;
  } catch (error) {
    console.error('Error creating document:', error);
    throw new Error('Failed to save document to database');
  }
};

/**
 * Get all documents
 */
export const getAllDocuments = async (): Promise<Document[]> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, filename, original_filename, file_type, file_size, 
              plagiarism_percentage, plagiarism_risk_level, 
              plagiarism_checked_at, matched_documents, tags, created_at
       FROM documents
       ORDER BY created_at DESC`
    );

    return rows as Document[];
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw new Error('Failed to fetch documents from database');
  }
};

/**
 * Get document by ID
 */
export const getDocumentById = async (id: number): Promise<Document | null> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM documents WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return rows[0] as Document;
  } catch (error) {
    console.error('Error fetching document by ID:', error);
    throw new Error('Failed to fetch document from database');
  }
};

/**
 * Get all documents with content text for plagiarism comparison
 */
export const getAllDocumentsWithContent = async (): Promise<
  Array<{ id: number; filename: string; content_text: string }>
> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, original_filename as filename, content_text FROM documents`
    );

    return rows as Array<{ id: number; filename: string; content_text: string }>;
  } catch (error) {
    console.error('Error fetching documents with content:', error);
    throw new Error('Failed to fetch documents for comparison');
  }
};

/**
 * Get documents count
 */
export const getDocumentsCount = async (): Promise<number> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as count FROM documents`
    );

    return rows[0].count;
  } catch (error) {
    console.error('Error fetching documents count:', error);
    throw new Error('Failed to fetch documents count');
  }
};

/**
 * Update plagiarism results for a document
 */
export const updatePlagiarismResults = async (
  documentId: number,
  percentage: number,
  riskLevel: 'low' | 'medium' | 'high',
  matchedDocuments: MatchedDocumentData[]
): Promise<void> => {
  try {
    await pool.query<ResultSetHeader>(
      `UPDATE documents 
       SET plagiarism_percentage = ?,
           plagiarism_risk_level = ?,
           plagiarism_checked_at = NOW(),
           matched_documents = ?
       WHERE id = ?`,
      [percentage, riskLevel, JSON.stringify(matchedDocuments), documentId]
    );
  } catch (error) {
    console.error('Error updating plagiarism results:', error);
    throw new Error('Failed to update plagiarism results');
  }
};

/**
 * Delete document by ID
 */
export const deleteDocument = async (id: number): Promise<{ success: boolean; filename?: string }> => {
  try {
    // First get the document to retrieve the filename
    const document = await getDocumentById(id);
    
    if (!document) {
      return { success: false };
    }

    // Delete from database
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM documents WHERE id = ?`,
      [id]
    );

    if (result.affectedRows > 0) {
      return { success: true, filename: document.filename };
    }

    return { success: false };
  } catch (error) {
    console.error('Error deleting document:', error);
    throw new Error('Failed to delete document from database');
  }
};
