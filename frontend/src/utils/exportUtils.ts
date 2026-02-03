import type { Document } from '../types';

/**
 * Export documents data as JSON
 */
export const exportToJSON = (documents: Document[], filename: string = 'plagiarism-report.json') => {
  const dataStr = JSON.stringify(documents, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Export documents data as CSV
 */
export const exportToCSV = (documents: Document[], filename: string = 'plagiarism-report.csv') => {
  // CSV Headers
  const headers = [
    'ID',
    'Filename',
    'File Type',
    'File Size',
    'Upload Date',
    'Plagiarism %',
    'Risk Level',
    'Checked At',
    'Matched Documents Count'
  ];

  // CSV Rows
  const rows = documents.map((doc) => [
    doc.id,
    `"${doc.filename.replace(/"/g, '""')}"`, // Escape quotes
    doc.fileType.toUpperCase(),
    doc.fileSize,
    new Date(doc.createdAt).toLocaleString(),
    doc.plagiarismPercentage !== null ? `${(doc.plagiarismPercentage * 100).toFixed(2)}%` : 'Not Checked',
    doc.plagiarismRiskLevel ? doc.plagiarismRiskLevel.toUpperCase() : 'N/A',
    doc.plagiarismCheckedAt ? new Date(doc.plagiarismCheckedAt).toLocaleString() : 'N/A',
    doc.matchedDocuments ? doc.matchedDocuments.length : 0
  ]);

  // Combine headers and rows
  const csvContent = [headers, ...rows]
    .map((row) => row.join(','))
    .join('\n');

  // Create and download file
  const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Export single document detailed report as HTML
 */
export const exportDetailedReport = (doc: Document) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Plagiarism Report - ${doc.filename}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      background-color: #f9fafb;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
    }
    .header h1 {
      color: #111827;
      margin-bottom: 10px;
    }
    .card {
      background: white;
      border-radius: 8px;
      padding: 24px;
      margin-bottom: 20px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #e5e7eb;
    }
    .info-row:last-child {
      border-bottom: none;
    }
    .label {
      font-weight: 600;
      color: #374151;
    }
    .value {
      color: #6b7280;
    }
    .score {
      font-size: 48px;
      font-weight: bold;
      text-align: center;
      margin: 20px 0;
      color: ${doc.plagiarismRiskLevel === 'high' ? '#ef4444' : doc.plagiarismRiskLevel === 'medium' ? '#f59e0b' : '#10b981'};
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    .badge-low { background: #d1fae5; color: #065f46; }
    .badge-medium { background: #fed7aa; color: #92400e; }
    .badge-high { background: #fee2e2; color: #991b1b; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
    }
    th, td {
      text-align: left;
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    th {
      background-color: #f9fafb;
      font-weight: 600;
      color: #374151;
    }
    .footer {
      text-align: center;
      color: #6b7280;
      font-size: 14px;
      margin-top: 40px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>📝 Plagiarism Detection Report</h1>
    <p style="color: #6b7280;">Generated on ${new Date().toLocaleString()}</p>
  </div>

  <div class="card">
    <h2>Document Information</h2>
    <div class="info-row">
      <span class="label">Filename:</span>
      <span class="value">${doc.filename}</span>
    </div>
    <div class="info-row">
      <span class="label">File Type:</span>
      <span class="value">${doc.fileType.toUpperCase()}</span>
    </div>
    <div class="info-row">
      <span class="label">File Size:</span>
      <span class="value">${doc.fileSize}</span>
    </div>
    <div class="info-row">
      <span class="label">Uploaded:</span>
      <span class="value">${new Date(doc.createdAt).toLocaleString()}</span>
    </div>
    ${doc.plagiarismCheckedAt ? `
    <div class="info-row">
      <span class="label">Last Checked:</span>
      <span class="value">${new Date(doc.plagiarismCheckedAt).toLocaleString()}</span>
    </div>
    ` : ''}
  </div>

  ${doc.plagiarismPercentage !== null ? `
  <div class="card">
    <h2>Plagiarism Analysis</h2>
    <div class="score">${(doc.plagiarismPercentage * 100).toFixed(2)}%</div>
    <div style="text-align: center;">
      <span class="badge badge-${doc.plagiarismRiskLevel}">${doc.plagiarismRiskLevel?.toUpperCase()} RISK</span>
    </div>
  </div>
  ` : '<div class="card"><p style="text-align: center; color: #6b7280;">This document has not been checked for plagiarism yet.</p></div>'}

  ${doc.matchedDocuments && doc.matchedDocuments.length > 0 ? `
  <div class="card">
    <h2>Matched Documents (${doc.matchedDocuments.length})</h2>
    <table>
      <thead>
        <tr>
          <th>Document</th>
          <th>Similarity</th>
          <th>Risk</th>
        </tr>
      </thead>
      <tbody>
        ${doc.matchedDocuments.map((match) => `
        <tr>
          <td>${match.filename}</td>
          <td><strong>${(match.similarityScore * 100).toFixed(2)}%</strong></td>
          <td><span class="badge badge-${match.riskLevel}">${match.riskLevel.toUpperCase()}</span></td>
        </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
  ` : ''}

  <div class="footer">
    <p>Plagiarism Checker © ${new Date().getFullYear()}</p>
    <p>This report was generated automatically. For questions, please contact the administrator.</p>
  </div>
</body>
</html>
  `;

  const dataBlob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${doc.filename.replace(/\.[^/.]+$/, '')}-report.html`;
  link.click();
  URL.revokeObjectURL(url);
};
