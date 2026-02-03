import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Migration script to add plagiarism columns to existing databases
 */
const migrateDatabase = async (): Promise<void> => {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'plagiarism_checker',
      port: parseInt(process.env.DB_PORT || '3306')
    });

    console.log('🔄 Starting database migration...');

    // Check if columns exist
    const [columns] = await connection.query(
      `SHOW COLUMNS FROM documents LIKE 'plagiarism_percentage'`
    );

    if ((columns as any[]).length > 0) {
      console.log('✅ Plagiarism columns already exist. No migration needed.');
      return;
    }

    // Add plagiarism columns
    console.log('📝 Adding plagiarism_percentage column...');
    await connection.query(`
      ALTER TABLE documents 
      ADD COLUMN plagiarism_percentage DECIMAL(5, 2) DEFAULT NULL
    `);

    console.log('📝 Adding plagiarism_risk_level column...');
    await connection.query(`
      ALTER TABLE documents 
      ADD COLUMN plagiarism_risk_level ENUM('low', 'medium', 'high') DEFAULT NULL
    `);

    console.log('📝 Adding plagiarism_checked_at column...');
    await connection.query(`
      ALTER TABLE documents 
      ADD COLUMN plagiarism_checked_at TIMESTAMP NULL DEFAULT NULL
    `);

    console.log('📝 Adding matched_documents column...');
    await connection.query(`
      ALTER TABLE documents 
      ADD COLUMN matched_documents JSON DEFAULT NULL
    `);

    console.log('📝 Adding index on plagiarism_risk_level...');
    await connection.query(`
      ALTER TABLE documents 
      ADD INDEX idx_risk_level (plagiarism_risk_level)
    `);

    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  migrateDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export default migrateDatabase;
