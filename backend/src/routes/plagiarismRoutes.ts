import { Router } from 'express';
import { checkPlagiarism, getDetailedComparison } from '../controllers/plagiarismController';

const router = Router();

/**
 * POST /api/plagiarism-check
 * Check plagiarism for a document
 */
router.post('/', checkPlagiarism);

/**
 * GET /api/plagiarism-check/detailed-comparison
 * Get detailed comparison between two documents with matching text segments
 */
router.get('/detailed-comparison', getDetailedComparison);

export default router;
