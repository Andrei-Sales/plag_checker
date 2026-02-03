import pool from '../db/config';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Tag {
  id: number;
  tag_name: string;
  tag_color: string;
  usage_count: number;
  created_at: string;
}

/**
 * Get all available tags
 */
export const getAllTags = async (): Promise<Tag[]> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM document_tags ORDER BY usage_count DESC, tag_name ASC'
    );
    return rows as Tag[];
  } catch (error) {
    console.error('Error fetching tags:', error);
    throw new Error('Failed to fetch tags');
  }
};

/**
 * Create a new tag
 */
export const createTag = async (tagName: string, tagColor: string = '#6366f1'): Promise<number> => {
  try {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO document_tags (tag_name, tag_color) VALUES (?, ?)',
      [tagName, tagColor]
    );
    return result.insertId;
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('Tag already exists');
    }
    console.error('Error creating tag:', error);
    throw new Error('Failed to create tag');
  }
};

/**
 * Delete a tag
 */
export const deleteTag = async (tagId: number): Promise<void> => {
  try {
    await pool.query('DELETE FROM document_tags WHERE id = ?', [tagId]);
  } catch (error) {
    console.error('Error deleting tag:', error);
    throw new Error('Failed to delete tag');
  }
};

/**
 * Update document tags
 */
export const updateDocumentTags = async (documentId: number, tags: string[]): Promise<void> => {
  try {
    // Store tags as JSON array
    const tagsJson = JSON.stringify(tags);
    await pool.query('UPDATE documents SET tags = ? WHERE id = ?', [tagsJson, documentId]);

    // Update usage count for each tag
    if (tags.length > 0) {
      for (const tag of tags) {
        await pool.query(
          `INSERT INTO document_tags (tag_name, usage_count) 
           VALUES (?, 1) 
           ON DUPLICATE KEY UPDATE usage_count = usage_count + 1`,
          [tag]
        );
      }
    }
  } catch (error) {
    console.error('Error updating document tags:', error);
    throw new Error('Failed to update document tags');
  }
};

/**
 * Get tags for a specific document
 */
export const getDocumentTags = async (documentId: number): Promise<string[]> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT tags FROM documents WHERE id = ?',
      [documentId]
    );

    if (rows.length === 0 || !rows[0].tags) {
      return [];
    }

    return JSON.parse(rows[0].tags);
  } catch (error) {
    console.error('Error fetching document tags:', error);
    throw new Error('Failed to fetch document tags');
  }
};
