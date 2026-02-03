import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const setupDatabase = async (): Promise<void> => {
  let connection;

  try {
    // Connect without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: parseInt(process.env.DB_PORT || '3306')
    });

    console.log('📦 Setting up database...');

    // Create database if not exists
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'plagiarism_checker'}`
    );
    console.log('✅ Database created/verified');

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'plagiarism_checker'}`);

    // Create documents table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        original_filename VARCHAR(255) NOT NULL,
        file_type VARCHAR(10) NOT NULL,
        file_size INT NOT NULL,
        content_text LONGTEXT NOT NULL,
        plagiarism_percentage DECIMAL(5, 2) DEFAULT NULL,
        plagiarism_risk_level ENUM('low', 'medium', 'high') DEFAULT NULL,
        plagiarism_checked_at TIMESTAMP NULL DEFAULT NULL,
        matched_documents JSON DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_created_at (created_at),
        INDEX idx_file_type (file_type),
        INDEX idx_risk_level (plagiarism_risk_level)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Documents table created/verified');

    // Add plagiarism columns to existing tables (migration)
    try {
      await connection.query(`
        ALTER TABLE documents 
        ADD COLUMN IF NOT EXISTS plagiarism_percentage DECIMAL(5, 2) DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS plagiarism_risk_level ENUM('low', 'medium', 'high') DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS plagiarism_checked_at TIMESTAMP NULL DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS matched_documents JSON DEFAULT NULL
      `);
      console.log('✅ Plagiarism columns added/verified');
    } catch (err) {
      // Columns might already exist, that's okay
      console.log('ℹ️  Plagiarism columns already exist or migration not needed');
    }

    console.log('🎉 Database setup completed successfully!');
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export default setupDatabase;
