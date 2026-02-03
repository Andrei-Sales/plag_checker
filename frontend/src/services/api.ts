import axios, { AxiosError } from 'axios';
import type {
  ApiResponse,
  Document,
  PlagiarismResult,
  UploadResponse,
  Statistics,
  DetailedComparison,
  Tag,
} from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error handler
const handleError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    const message =
      axiosError.response?.data?.message || 'An unexpected error occurred';
    throw new Error(message);
  }
  throw error;
};

/**
 * Upload a file
 */
export const uploadFile = async (file: File): Promise<UploadResponse> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<ApiResponse<UploadResponse>>(
      '/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Upload failed');
    }

    return response.data.data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Get all documents
 */
export const getDocuments = async (): Promise<Document[]> => {
  try {
    const response = await api.get<
      ApiResponse<{ documents: Document[]; total: number }>
    >('/documents');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch documents');
    }

    return response.data.data.documents;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Check plagiarism for a document
 */
export const checkPlagiarism = async (
  documentId: number
): Promise<PlagiarismResult> => {
  try {
    const response = await api.post<ApiResponse<PlagiarismResult>>(
      '/plagiarism-check',
      { documentId }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Plagiarism check failed');
    }

    return response.data.data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Delete a document
 */
export const deleteDocument = async (documentId: number): Promise<void> => {
  try {
    const response = await api.delete<ApiResponse<void>>(
      `/documents/${documentId}`
    );

    if (!response.data.success) {
      throw new Error(response.data.message || 'Delete failed');
    }
  } catch (error) {
    handleError(error);
  }
};

/**
 * Get statistics
 */
export const getStatistics = async (): Promise<Statistics> => {
  try {
    const response = await api.get<ApiResponse<Statistics>>('/statistics');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch statistics');
    }

    return response.data.data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Get detailed comparison between two documents with matching segments
 */
export const getDetailedComparison = async (
  documentId: number,
  comparedDocumentId: number
): Promise<DetailedComparison> => {
  try {
    const response = await api.get<ApiResponse<DetailedComparison>>(
      '/plagiarism-check/detailed-comparison',
      {
        params: { documentId, comparedDocumentId },
      }
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Failed to get detailed comparison');
    }

    return response.data.data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Get all tags
 */
export const getTags = async (): Promise<Tag[]> => {
  try {
    const response = await api.get<ApiResponse<Tag[]>>('/tags');

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch tags');
    }

    return response.data.data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Create a new tag
 */
export const createTag = async (tagName: string, tagColor?: string): Promise<void> => {
  try {
    const response = await api.post<ApiResponse<void>>('/tags', { tagName, tagColor });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to create tag');
    }
  } catch (error) {
    handleError(error);
  }
};

/**
 * Update document tags
 */
export const updateDocumentTags = async (documentId: number, tags: string[]): Promise<void> => {
  try {
    const response = await api.put<ApiResponse<void>>('/tags/document', { documentId, tags });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to update document tags');
    }
  } catch (error) {
    handleError(error);
  }
};

export default api;
