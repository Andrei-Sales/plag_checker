import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extract text from PDF file
 */
export const extractTextFromPDF = async (filePath: string): Promise<string> => {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF file');
  }
};

/**
 * Extract text from DOCX file
 */
export const extractTextFromDOCX = async (filePath: string): Promise<string> => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('Error extracting text from DOCX:', error);
    throw new Error('Failed to extract text from DOCX file');
  }
};

/**
 * Extract text based on file type
 */
export const extractText = async (filePath: string, fileType: string): Promise<string> => {
  const normalizedType = fileType.toLowerCase();
  
  if (normalizedType === 'pdf' || normalizedType === '.pdf') {
    return extractTextFromPDF(filePath);
  } else if (normalizedType === 'docx' || normalizedType === '.docx') {
    return extractTextFromDOCX(filePath);
  } else {
    throw new Error(`Unsupported file type: ${fileType}`);
  }
};

/**
 * Normalize text for plagiarism detection
 * - Convert to lowercase
 * - Remove extra whitespace
 * - Remove unnecessary punctuation
 */
export const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
    .replace(/\s+/g, ' ')      // Replace multiple spaces with single space
    .trim();
};
