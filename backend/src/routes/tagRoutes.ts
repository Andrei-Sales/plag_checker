import { Router } from 'express';
import { getTags, addTag, removeTag, updateTags, getDocTags } from '../controllers/tagController';

const router = Router();

// Get all tags
router.get('/', getTags);

// Create a new tag
router.post('/', addTag);

// Delete a tag
router.delete('/:id', removeTag);

// Update document tags
router.put('/document', updateTags);

// Get tags for a specific document
router.get('/document/:id', getDocTags);

export default router;
