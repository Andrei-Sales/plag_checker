import { Router } from 'express';
import { getDocuments, deleteDocumentById } from '../controllers/documentController';

const router = Router();

/**
 * GET /api/documents
 * Get all documents
 */
router.get('/', getDocuments);

/**
 * DELETE /api/documents/:id
 * Delete a document by ID
 */
router.delete('/:id', deleteDocumentById);

export default router;
