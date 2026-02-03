import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocuments, checkPlagiarism, deleteDocument } from '../services/api';
import type { Document, PlagiarismResult } from '../types';
import PlagiarismScore from '../components/PlagiarismScore';
import ResultsTable from '../components/ResultsTable';
import Pagination from '../components/Pagination';
import SimilarityModal from '../components/SimilarityModal';
import DocumentViewer from '../components/DocumentViewer';
import { exportToJSON, exportToCSV, exportDetailedReport } from '../utils/exportUtils';

const DocumentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [plagiarismResult, setPlagiarismResult] = useState<PlagiarismResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [expandedDocId, setExpandedDocId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; docId: number | null; docName: string }>({
    show: false,
    docId: null,
    docName: '',
  });
  const [deleting, setDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFileType, setFilterFileType] = useState<string>('all');
  const [filterRiskLevel, setFilterRiskLevel] = useState<string>('all');
  const [sortField, setSortField] = useState<'filename' | 'fileSize' | 'createdAt' | 'plagiarismPercentage'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [similarityModal, setSimilarityModal] = useState<{
    show: boolean;
    documentId: number | null;
    comparedDocumentId: number | null;
    comparedDocumentName: string;
  }>({
    show: false,
    documentId: null,
    comparedDocumentId: null,
    comparedDocumentName: '',
  });
  const [viewerModal, setViewerModal] = useState<{
    show: boolean;
    documentId: number | null;
    documentName: string;
  }>({
    show: false,
    documentId: null,
    documentName: '',
  });

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const data = await getDocuments();
      setDocuments(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch documents';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckPlagiarism = async (documentId: number) => {
    try {
      setChecking(true);
      setError(null);
      setSelectedDocument(documentId);
      const result = await checkPlagiarism(documentId);
      setPlagiarismResult(result);
      
      // Refresh documents list to get updated plagiarism data
      await fetchDocuments();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to check plagiarism';
      setError(errorMessage);
      setSelectedDocument(null);
    } finally {
      setChecking(false);
    }
  };

  const toggleExpand = (docId: number) => {
    setExpandedDocId(expandedDocId === docId ? null : docId);
  };

  const handleDeleteClick = (docId: number, docName: string) => {
    setDeleteConfirm({ show: true, docId, docName });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.docId) return;

    try {
      setDeleting(true);
      setError(null);
      await deleteDocument(deleteConfirm.docId);
      
      // Refresh documents list
      await fetchDocuments();
      
      // Close confirmation dialog
      setDeleteConfirm({ show: false, docId: null, docName: '' });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete document';
      setError(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, docId: null, docName: '' });
  };

  const handleSort = (field: 'filename' | 'fileSize' | 'createdAt' | 'plagiarismPercentage') => {
    if (sortField === field) {
      // Toggle direction
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter and search documents
  const filteredAndSortedDocuments = documents
    .filter((doc) => {
      // Search filter
      const matchesSearch = doc.filename.toLowerCase().includes(searchQuery.toLowerCase());

      // File type filter
      const matchesFileType = filterFileType === 'all' || doc.fileType === filterFileType;

      // Risk level filter
      const matchesRiskLevel =
        filterRiskLevel === 'all' ||
        (filterRiskLevel === 'unchecked' && !doc.plagiarismRiskLevel) ||
        doc.plagiarismRiskLevel === filterRiskLevel;

      return matchesSearch && matchesFileType && matchesRiskLevel;
    })
    .sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'filename':
          comparison = a.filename.localeCompare(b.filename);
          break;
        case 'fileSize':
          comparison = a.fileSizeBytes - b.fileSizeBytes;
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'plagiarismPercentage':
          const aVal = a.plagiarismPercentage ?? -1;
          const bVal = b.plagiarismPercentage ?? -1;
          comparison = aVal - bVal;
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedDocuments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDocuments = filteredAndSortedDocuments.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setSelectedDocument(null);
    setPlagiarismResult(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div className="spinner"></div>
          <p style={{ textAlign: 'center', color: 'var(--gray-600)' }}>
            Loading documents...
          </p>
        </div>
      </div>
    );
  }

  if (selectedDocument && plagiarismResult) {
    return (
      <div className="container">
        <div className="card">
          <button onClick={handleBack} className="btn btn-secondary" style={{ marginBottom: '20px' }}>
            ← Back to Documents
          </button>
          <h2 className="card-title">Plagiarism Check Results</h2>
          <div className="alert alert-info">
            <strong>Document:</strong> {plagiarismResult.filename}
            <br />
            <strong>Compared against:</strong> {plagiarismResult.comparedDocumentsCount} document(s)
          </div>
        </div>

        <PlagiarismScore
          percentage={plagiarismResult.overallPlagiarismPercentage}
          riskLevel={plagiarismResult.riskLevel}
        />

        <ResultsTable matches={plagiarismResult.matchedDocuments} />
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 className="card-title" style={{ marginBottom: 0 }}>My Documents</h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {documents.length > 0 && (
              <>
                <button
                  onClick={() => exportToCSV(filteredAndSortedDocuments)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px' }}
                  title="Export as CSV"
                >
                  📊 Export CSV
                </button>
                <button
                  onClick={() => exportToJSON(filteredAndSortedDocuments)}
                  className="btn btn-secondary"
                  style={{ padding: '8px 16px' }}
                  title="Export as JSON"
                >
                  📄 Export JSON
                </button>
              </>
            )}
            <button onClick={() => navigate('/upload')} className="btn btn-primary">
              ➕ Upload New
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Search and Filter Bar */}
        {documents.length > 0 && (
          <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="🔍 Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: '1',
                minWidth: '200px',
                padding: '8px 12px',
                border: '1px solid var(--gray-300)',
                borderRadius: 'var(--border-radius)',
                fontSize: '14px',
              }}
            />
            <select
              value={filterFileType}
              onChange={(e) => setFilterFileType(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--gray-300)',
                borderRadius: 'var(--border-radius)',
                fontSize: '14px',
                backgroundColor: 'white',
              }}
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF</option>
              <option value="docx">DOCX</option>
            </select>
            <select
              value={filterRiskLevel}
              onChange={(e) => setFilterRiskLevel(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid var(--gray-300)',
                borderRadius: 'var(--border-radius)',
                fontSize: '14px',
                backgroundColor: 'white',
              }}
            >
              <option value="all">All Risk Levels</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
              <option value="unchecked">Not Checked</option>
            </select>
            {(searchQuery || filterFileType !== 'all' || filterRiskLevel !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterFileType('all');
                  setFilterRiskLevel('all');
                }}
                className="btn btn-secondary"
                style={{ padding: '8px 12px', fontSize: '14px' }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <p>No documents uploaded yet</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Upload your first document to get started!
            </p>
          </div>
        ) : filteredAndSortedDocuments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <p>No documents match your filters</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th
                    onClick={() => handleSort('filename')}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    title="Click to sort"
                  >
                    File Name {sortField === 'filename' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Type</th>
                  <th
                    onClick={() => handleSort('fileSize')}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    title="Click to sort"
                  >
                    Size {sortField === 'fileSize' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th
                    onClick={() => handleSort('createdAt')}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    title="Click to sort"
                  >
                    Uploaded {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th
                    onClick={() => handleSort('plagiarismPercentage')}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    title="Click to sort"
                  >
                    Plagiarism Risk {sortField === 'plagiarismPercentage' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDocuments.map((doc, index) => {
                  const globalIndex = startIndex + index;
                  const hasMatches = doc.matchedDocuments && doc.matchedDocuments.length > 0;
                  const isExpanded = expandedDocId === doc.id;
                  return (
                    <React.Fragment key={doc.id}>
                      <tr>
                        <td>{index + 1}</td>
                        <td>
                          {doc.filename}
                          {hasMatches && (
                            <button
                              onClick={() => toggleExpand(doc.id)}
                              style={{
                                marginLeft: '8px',
                                background: 'none',
                                border: 'none',
                                color: 'var(--primary-color)',
                                cursor: 'pointer',
                                fontSize: '12px',
                                padding: '2px 6px',
                              }}
                              title="View matched documents"
                            >
                              {isExpanded ? '▼' : '▶'} ({doc.matchedDocuments?.length || 0})
                            </button>
                          )}
                        </td>
                        <td>
                          <span className="badge badge-low">
                            {doc.fileType.toUpperCase()}
                          </span>
                        </td>
                        <td>{doc.fileSize}</td>
                        <td>{formatDate(doc.createdAt)}</td>
                        <td>
                          {doc.plagiarismRiskLevel ? (
                            <div>
                              <span className={`badge badge-${doc.plagiarismRiskLevel}`}>
                                {doc.plagiarismRiskLevel.toUpperCase()}
                              </span>
                              <div style={{ fontSize: '12px', color: 'var(--gray-600)', marginTop: '4px' }}>
                                {(doc.plagiarismPercentage! * 100).toFixed(1)}%
                              </div>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--gray-500)', fontSize: '13px' }}>
                              Not checked
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'nowrap' }}>
                            <button
                              onClick={() => setViewerModal({ show: true, documentId: doc.id, documentName: doc.filename })}
                              className="btn btn-secondary"
                              disabled={checking || deleting}
                              style={{ padding: '8px', fontSize: '16px', minWidth: '36px', width: '36px', height: '36px' }}
                              title="View document"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => handleCheckPlagiarism(doc.id)}
                              className="btn btn-primary"
                              disabled={checking || deleting}
                              style={{ padding: '8px', fontSize: '16px', minWidth: '36px', width: '36px', height: '36px' }}
                              title={doc.plagiarismRiskLevel ? 'Recheck plagiarism' : 'Check plagiarism'}
                            >
                              {checking && selectedDocument === doc.id
                                ? '⏳'
                                : doc.plagiarismRiskLevel ? '🔄' : '✓'}
                            </button>
                            {doc.plagiarismRiskLevel && (
                              <button
                                onClick={() => exportDetailedReport(doc)}
                                className="btn btn-secondary"
                                disabled={checking || deleting}
                                style={{ padding: '8px', fontSize: '16px', minWidth: '36px', width: '36px', height: '36px' }}
                                title="Export detailed report"
                              >
                                📥
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteClick(doc.id, doc.filename)}
                              className="btn btn-secondary"
                              disabled={checking || deleting}
                              style={{
                                padding: '8px',
                                fontSize: '16px',
                                minWidth: '36px',
                                width: '36px',
                                height: '36px',
                                backgroundColor: 'var(--danger-color)',
                                color: 'white',
                              }}
                              title="Delete document"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && hasMatches && (
                        <tr>
                          <td colSpan={7} style={{ backgroundColor: 'var(--gray-50)', padding: '15px' }}>
                            <div style={{ marginLeft: '20px' }}>
                              <strong style={{ color: 'var(--gray-700)', fontSize: '14px' }}>
                                Matched Documents:
                              </strong>
                              <table style={{ marginTop: '10px', width: '100%', fontSize: '13px' }}>
                                <thead>
                                  <tr>
                                    <th style={{ padding: '8px', textAlign: 'left' }}>Document</th>
                                    <th style={{ padding: '8px', textAlign: 'left' }}>Similarity</th>
                                    <th style={{ padding: '8px', textAlign: 'left' }}>Risk</th>
                                    <th style={{ padding: '8px', textAlign: 'left' }}>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {doc.matchedDocuments!.map((match) => (
                                    <tr key={match.documentId}>
                                      <td style={{ padding: '8px' }}>{match.filename}</td>
                                      <td style={{ padding: '8px' }}>
                                        <strong>{(match.similarityScore * 100).toFixed(2)}%</strong>
                                      </td>
                                      <td style={{ padding: '8px' }}>
                                        <span className={`badge badge-${match.riskLevel}`}>
                                          {match.riskLevel.toUpperCase()}
                                        </span>
                                      </td>
                                      <td style={{ padding: '8px' }}>
                                        <button
                                          onClick={() => setSimilarityModal({
                                            show: true,
                                            documentId: doc.id,
                                            comparedDocumentId: match.documentId,
                                            comparedDocumentName: match.filename,
                                          })}
                                          className="btn btn-primary"
                                          style={{ padding: '6px 12px', fontSize: '12px' }}
                                          title="View matching text passages"
                                        >
                                          🔍 View Details
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {documents.length > 0 && filteredAndSortedDocuments.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            totalItems={filteredAndSortedDocuments.length}
          />
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm.show && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={handleDeleteCancel}
        >
          <div
            className="card"
            style={{
              maxWidth: '500px',
              margin: '20px',
              padding: '30px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: '20px', color: 'var(--danger-color)' }}>
              ⚠️ Confirm Delete
            </h3>
            <p style={{ marginBottom: '20px', color: 'var(--gray-700)' }}>
              Are you sure you want to delete <strong>"{deleteConfirm.docName}"</strong>?
              <br />
              <br />
              This action cannot be undone. The document and all its plagiarism data will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={handleDeleteCancel}
                className="btn btn-secondary"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn btn-primary"
                disabled={deleting}
                style={{
                  backgroundColor: 'var(--danger-color)',
                }}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Similarity Modal */}
      {similarityModal.show && similarityModal.documentId && similarityModal.comparedDocumentId && (
        <SimilarityModal
          documentId={similarityModal.documentId}
          comparedDocumentId={similarityModal.comparedDocumentId}
          comparedDocumentName={similarityModal.comparedDocumentName}
          onClose={() => setSimilarityModal({ show: false, documentId: null, comparedDocumentId: null, comparedDocumentName: '' })}
        />
      )}

      {/* Document Viewer Modal */}
      {viewerModal.show && viewerModal.documentId && (
        <DocumentViewer
          documentId={viewerModal.documentId}
          documentName={viewerModal.documentName}
          onClose={() => setViewerModal({ show: false, documentId: null, documentName: '' })}
        />
      )}
    </div>
  );
};

export default DocumentsPage;
