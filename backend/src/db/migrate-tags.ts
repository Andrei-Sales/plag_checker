import pool from './config';

async function migrateTags() {
  const connection = await pool.getConnection();

  try {
    console.log('Starting tags migration...');

    // Add tags column to documents table
    await connection.query(`
      ALTER TABLE documents 
      ADD COLUMN IF NOT EXISTS tags JSON DEFAULT NULL
      COMMENT 'Array of tags for categorizing documents'
    `);

    console.log('✓ Added tags column to documents table');

    // Create tags table for managing available tags
    await connection.query(`
      CREATE TABLE IF NOT EXISTS document_tags (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tag_name VARCHAR(50) NOT NULL UNIQUE,
        tag_color VARCHAR(20) DEFAULT '#6366f1',
        usage_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_tag_name (tag_name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('✓ Created document_tags table');

    // Insert default tags
    const defaultTags = [
      { name: 'Research', color: '#6366f1' },
      { name: 'Essay', color: '#8b5cf6' },
      { name: 'Report', color: '#ec4899' },
      { name: 'Assignment', color: '#f59e0b' },
      { name: 'Thesis', color: '#10b981' },
      { name: 'Article', color: '#3b82f6' },
      { name: 'Draft', color: '#6b7280' },
      { name: 'Final', color: '#14b8a6' },
    ];

    for (const tag of defaultTags) {
      await connection.query(
        `INSERT IGNORE INTO document_tags (tag_name, tag_color) VALUES (?, ?)`,
        [tag.name, tag.color]
      );
    }

    console.log('✓ Inserted default tags');

    console.log('\n✅ Tags migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}

// Run migration
migrateTags().catch((error) => {
  console.error('Migration error:', error);
  process.exit(1);
});
