# Changelog - Plagiarism Risk Database Integration

## New Features

### Database Enhancements
- ✅ Added `plagiarism_percentage` column (DECIMAL 5,2) - Stores the plagiarism percentage
- ✅ Added `plagiarism_risk_level` column (ENUM: low/medium/high) - Stores risk assessment
- ✅ Added `plagiarism_checked_at` column (TIMESTAMP) - Records when plagiarism was last checked
- ✅ Added `matched_documents` column (JSON) - Stores list of matched documents with scores
- ✅ Added index on `plagiarism_risk_level` for better query performance

### Backend Improvements
- ✅ Automatic plagiarism check on file upload
- ✅ Plagiarism results saved to database automatically
- ✅ Results persist across page reloads
- ✅ Results update when documents are rechecked
- ✅ API returns plagiarism data with document list

### Frontend Enhancements
- ✅ Plagiarism Risk column added to Documents page
- ✅ Shows risk level badge (LOW/MEDIUM/HIGH)
- ✅ Shows plagiarism percentage
- ✅ Expandable rows to view matched documents
- ✅ Shows which documents were compared
- ✅ Displays similarity scores for each match
- ✅ Data persists across page reloads
- ✅ "Not checked" status for documents without plagiarism data

## Migration Guide

### For Existing Databases

If you already have a database with documents, run the migration:

```bash
cd backend
npm run migrate-db
```

This will add the new plagiarism columns to your existing `documents` table without losing data.

### For New Installations

Just run the setup as usual:

```bash
cd backend
npm run setup-db
```

The new columns will be created automatically.

## How It Works

### 1. Automatic Plagiarism Check on Upload

When you upload a document:
1. File is uploaded and text is extracted
2. Document is saved to database
3. **Plagiarism check runs automatically** against all existing documents
4. Results are saved to the database
5. Upload response includes plagiarism summary

### 2. Manual Plagiarism Recheck

From the Documents page:
1. Click "Check Plagiarism" or "Recheck" button
2. Document is compared against all other documents
3. Results are updated in the database
4. UI refreshes to show new results

### 3. Viewing Matched Documents

In the Documents page:
1. Documents with matches show an expand button (▶) with count
2. Click to expand and see all matched documents
3. View similarity scores and risk levels for each match
4. Click again to collapse

## Database Schema

```sql
CREATE TABLE documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(10) NOT NULL,
  file_size INT NOT NULL,
  content_text LONGTEXT NOT NULL,
  -- NEW COLUMNS --
  plagiarism_percentage DECIMAL(5, 2) DEFAULT NULL,
  plagiarism_risk_level ENUM('low', 'medium', 'high') DEFAULT NULL,
  plagiarism_checked_at TIMESTAMP NULL DEFAULT NULL,
  matched_documents JSON DEFAULT NULL,
  -- END NEW COLUMNS --
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_created_at (created_at),
  INDEX idx_file_type (file_type),
  INDEX idx_risk_level (plagiarism_risk_level)
);
```

## Example matched_documents JSON

```json
[
  {
    "documentId": 2,
    "filename": "original-document.docx",
    "similarityScore": 0.85,
    "riskLevel": "high"
  },
  {
    "documentId": 3,
    "filename": "another-document.pdf",
    "similarityScore": 0.42,
    "riskLevel": "medium"
  }
]
```

## API Response Changes

### GET /api/documents

Now returns plagiarism data:

```json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": 1,
        "filename": "document.pdf",
        "fileType": "pdf",
        "fileSize": "1.2 MB",
        "fileSizeBytes": 1234567,
        "createdAt": "2026-02-03T10:30:00.000Z",
        "plagiarismPercentage": 85.50,
        "plagiarismRiskLevel": "high",
        "plagiarismCheckedAt": "2026-02-03T10:30:05.000Z",
        "matchedDocuments": [
          {
            "documentId": 2,
            "filename": "original.docx",
            "similarityScore": 0.855,
            "riskLevel": "high"
          }
        ]
      }
    ],
    "total": 1
  }
}
```

### POST /api/upload

Now includes plagiarism summary:

```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "documentId": 3,
    "filename": "test.pdf",
    "fileType": "pdf",
    "fileSize": 123456,
    "textLength": 5000,
    "plagiarism": {
      "percentage": 0.42,
      "riskLevel": "medium",
      "matchedCount": 2
    }
  }
}
```

## Benefits

1. **Persistent Storage**: Plagiarism results are saved and don't disappear on page reload
2. **Automatic Detection**: No need to manually check every document
3. **Historical Tracking**: Know when a document was last checked
4. **Detailed Insights**: See exactly which documents match and by how much
5. **Better Performance**: Results are cached in database, no need to recalculate
6. **Data Integrity**: All related data stored together in one place

## Testing

1. Upload first test document (establishes baseline)
2. Upload high-plagiarism document (should auto-check and show HIGH risk)
3. Refresh the page - risk level should still be visible
4. Click expand button to see matched documents
5. Upload more documents and observe automatic risk assessment
6. Click "Recheck" to update plagiarism data

## Troubleshooting

### Migration Issues

If migration fails:
```bash
# Check if columns already exist
# Run this in phpMyAdmin or MySQL:
SHOW COLUMNS FROM documents;

# If columns don't exist, manually add them:
ALTER TABLE documents 
ADD COLUMN plagiarism_percentage DECIMAL(5, 2) DEFAULT NULL,
ADD COLUMN plagiarism_risk_level ENUM('low', 'medium', 'high') DEFAULT NULL,
ADD COLUMN plagiarism_checked_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN matched_documents JSON DEFAULT NULL;
```

### Existing Documents Show "Not checked"

This is normal. Existing documents uploaded before this update won't have plagiarism data. Simply click "Check Plagiarism" to analyze them.

### JSON Parsing Errors

If you see JSON errors, ensure your MySQL version supports JSON columns (MySQL 5.7.8+).

---

**Version**: 2.0.0  
**Date**: February 3, 2026
