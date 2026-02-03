import { Router } from 'express';
import { upload } from '../utils/fileUpload';
import { uploadFile } from '../controllers/uploadController';

const router = Router();

/**
 * POST /api/upload
 * Upload a document file (PDF or DOCX)
 */
router.post('/', upload.single('file'), uploadFile);

export default router;
