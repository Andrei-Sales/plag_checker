import { Router } from 'express';
import uploadRoutes from './uploadRoutes';
import documentRoutes from './documentRoutes';
import plagiarismRoutes from './plagiarismRoutes';
import statisticsRoutes from './statisticsRoutes';
import tagRoutes from './tagRoutes';

const router = Router();

// Mount routes
router.use('/upload', uploadRoutes);
router.use('/documents', documentRoutes);
router.use('/plagiarism-check', plagiarismRoutes);
router.use('/statistics', statisticsRoutes);
router.use('/tags', tagRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
