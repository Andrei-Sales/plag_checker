import path from 'path';

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validate file type
 */
export const validateFileType = (filename: string): boolean => {
  const allowedExtensions = ['.pdf', '.docx'];
  const ext = path.extname(filename).toLowerCase();
  return allowedExtensions.includes(ext);
};

/**
 * Validate file size
 */
export const validateFileSize = (size: number, maxSize?: number): boolean => {
  const maxFileSize = maxSize || parseInt(process.env.MAX_FILE_SIZE || '10485760');
  return size <= maxFileSize;
};

/**
 * Get file extension
 */
export const getFileExtension = (filename: string): string => {
  return path.extname(filename).toLowerCase().replace('.', '');
};

/**
 * Format file size to human-readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
