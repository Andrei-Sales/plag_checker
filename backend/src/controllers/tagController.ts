import { Request, Response } from 'express';
import { getAllTags, createTag, deleteTag, updateDocumentTags, getDocumentTags } from '../services/tagService';

/**
 * Get all tags
 */
export const getTags = async (req: Request, res: Response): Promise<void> => {
  try {
    const tags = await getAllTags();

    res.status(200).json({
      success: true,
      data: tags,
    });
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tags',
    });
  }
};

/**
 * Create a new tag
 */
export const addTag = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tagName, tagColor } = req.body;

    if (!tagName) {
      res.status(400).json({
        success: false,
        message: 'Tag name is required',
      });
      return;
    }

    const tagId = await createTag(tagName, tagColor || '#6366f1');

    res.status(201).json({
      success: true,
      message: 'Tag created successfully',
      data: { id: tagId, tagName, tagColor },
    });
  } catch (error) {
    console.error('Error creating tag:', error);
    
    if (error instanceof Error && error.message === 'Tag already exists') {
      res.status(409).json({
        success: false,
        message: 'Tag already exists',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create tag',
    });
  }
};

/**
 * Delete a tag
 */
export const removeTag = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await deleteTag(parseInt(id));

    res.status(200).json({
      success: true,
      message: 'Tag deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting tag:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete tag',
    });
  }
};

/**
 * Update document tags
 */
export const updateTags = async (req: Request, res: Response): Promise<void> => {
  try {
    const { documentId, tags } = req.body;

    if (!documentId || !Array.isArray(tags)) {
      res.status(400).json({
        success: false,
        message: 'Document ID and tags array are required',
      });
      return;
    }

    await updateDocumentTags(documentId, tags);

    res.status(200).json({
      success: true,
      message: 'Document tags updated successfully',
    });
  } catch (error) {
    console.error('Error updating document tags:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update document tags',
    });
  }
};

/**
 * Get tags for a document
 */
export const getDocTags = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const tags = await getDocumentTags(parseInt(id));

    res.status(200).json({
      success: true,
      data: tags,
    });
  } catch (error) {
    console.error('Error fetching document tags:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch document tags',
    });
  }
};
