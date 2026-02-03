import React, { useState, useEffect } from 'react';
import { getDetailedComparison } from '../services/api';

interface DocumentViewerProps {
  documentId: number;
  documentName: string;
  onClose: () => void;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({
  documentId,
  documentName,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    loadDocument();
  }, [documentId]);

  const loadDocument = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the detailed comparison endpoint with same ID to get document content
      const data = await getDetailedComparison(documentId, documentId);
      setContent(data.document1.content);
      
      // Calculate stats
      const words = data.document1.content.trim().split(/\s+/).length;
      setWordCount(words);
      setCharCount(data.document1.content.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const highlightSearch = (text: string) => {
    if (!searchTerm.trim()) return text;

    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          style={{
            backgroundColor: 'rgba(251, 191, 36, 0.4)',
            padding: '2px 0',
            borderRadius: '2px',
          }}
        >
          {part}
        </mark>
      ) : (
        <span key={index}>{part}</span>
      )
    );
  };

  const downloadDocument = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentName.replace(/\.[^/.]+$/, '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    alert('Document content copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
          <div className="card">
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="spinner"></div>
              <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>
                Loading document...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
          <div className="card">
            <div className="alert alert-error">{error}</div>
            <button onClick={onClose} className="btn btn-secondary" style={{ width: '100%' }}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '95%', maxHeight: '90vh' }}
      >
        <div className="card" style={{ margin: 0, height: '90vh', display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexShrink: 0 }}>
            <div>
              <h2 className="card-title" style={{ marginBottom: '4px' }}>
                📄 {documentName}
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
                {wordCount.toLocaleString()} words • {charCount.toLocaleString()} characters
              </p>
            </div>
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{ padding: '8px 16px' }}
            >
              ✕ Close
            </button>
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', flexShrink: 0 }}>
            <input
              type="text"
              placeholder="🔍 Search in document..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                minWidth: '200px',
                padding: '10px 16px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-sm)',
                fontSize: '14px',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              onClick={copyToClipboard}
              className="btn btn-secondary"
              style={{ padding: '10px 20px', fontSize: '14px' }}
              title="Copy to clipboard"
            >
              📋 Copy
            </button>
            <button
              onClick={downloadDocument}
              className="btn btn-secondary"
              style={{ padding: '10px 20px', fontSize: '14px' }}
              title="Download as text file"
            >
              💾 Download
            </button>
          </div>

          {/* Content */}
          <div
            style={{
              flex: 1,
              padding: '24px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--border-radius-sm)',
              border: '1px solid var(--border-color)',
              overflow: 'auto',
              fontSize: '14px',
              lineHeight: '1.8',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'Georgia, "Times New Roman", serif',
            }}
          >
            {searchTerm ? highlightSearch(content) : content}
          </div>

          {/* Footer Stats */}
          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-sm)', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <span>📊 <strong>{wordCount.toLocaleString()}</strong> words</span>
              <span>🔤 <strong>{charCount.toLocaleString()}</strong> characters</span>
              <span>📄 <strong>{Math.ceil(wordCount / 250)}</strong> pages (approx)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;
