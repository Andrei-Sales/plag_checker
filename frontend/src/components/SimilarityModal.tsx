import React, { useState, useEffect } from 'react';
import { getDetailedComparison } from '../services/api';
import type { DetailedComparison, MatchingSegment } from '../types';

interface SimilarityModalProps {
  documentId: number;
  comparedDocumentId: number;
  comparedDocumentName: string;
  onClose: () => void;
}

const SimilarityModal: React.FC<SimilarityModalProps> = ({
  documentId,
  comparedDocumentId,
  comparedDocumentName,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<DetailedComparison | null>(null);
  const [activeTab, setActiveTab] = useState<'side-by-side' | 'document1' | 'document2'>('side-by-side');

  useEffect(() => {
    loadComparison();
  }, [documentId, comparedDocumentId]);

  const loadComparison = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getDetailedComparison(documentId, comparedDocumentId);
      setComparison(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comparison');
    } finally {
      setLoading(false);
    }
  };

  const highlightText = (content: string, segments: MatchingSegment[], isDoc1: boolean) => {
    if (!segments || segments.length === 0) return content;

    // Sort segments by start index
    const sortedSegments = [...segments].sort((a, b) => {
      const startA = isDoc1 ? a.startIndex : a.matchedStartIndex;
      const startB = isDoc1 ? b.startIndex : b.matchedStartIndex;
      return startA - startB;
    });

    const parts: JSX.Element[] = [];
    let lastIndex = 0;

    sortedSegments.forEach((segment, idx) => {
      const start = isDoc1 ? segment.startIndex : segment.matchedStartIndex;
      const end = isDoc1 ? segment.endIndex : segment.matchedEndIndex;

      // Add non-highlighted text before this segment
      if (start > lastIndex) {
        parts.push(
          <span key={`text-${idx}`}>{content.substring(lastIndex, start)}</span>
        );
      }

      // Add highlighted segment
      parts.push(
        <mark
          key={`highlight-${idx}`}
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.3)',
            padding: '2px 0',
            borderRadius: '2px',
            fontWeight: 500,
          }}
          title={`Match ${idx + 1}`}
        >
          {content.substring(start, end)}
        </mark>
      );

      lastIndex = end;
    });

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(
        <span key="text-end">{content.substring(lastIndex)}</span>
      );
    }

    return <>{parts}</>;
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
          <div className="card">
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="spinner"></div>
              <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>
                Analyzing similarities...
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

  if (!comparison) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '95%', maxHeight: '90vh', overflow: 'auto' }}
      >
        <div className="card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 className="card-title" style={{ marginBottom: 0 }}>
              🔍 Similarity Analysis
            </h2>
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{ padding: '8px 16px' }}
            >
              ✕ Close
            </button>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <strong>Comparing:</strong> {comparison.document1.filename}
            </p>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
              <strong>With:</strong> {comparison.document2.filename}
            </p>
            <div className="alert alert-info">
              Found <strong>{comparison.segmentCount}</strong> matching text segment(s)
              {comparison.segmentCount > 0 && ' (highlighted in red below)'}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveTab('side-by-side')}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: activeTab === 'side-by-side' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'side-by-side' ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'side-by-side' ? '2px solid var(--primary-color)' : 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'side-by-side' ? 600 : 400,
                transition: 'var(--transition)',
              }}
            >
              Side by Side
            </button>
            <button
              onClick={() => setActiveTab('document1')}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: activeTab === 'document1' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'document1' ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'document1' ? '2px solid var(--primary-color)' : 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'document1' ? 600 : 400,
                transition: 'var(--transition)',
              }}
            >
              {comparison.document1.filename}
            </button>
            <button
              onClick={() => setActiveTab('document2')}
              style={{
                padding: '12px 24px',
                border: 'none',
                background: activeTab === 'document2' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'document2' ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'document2' ? '2px solid var(--primary-color)' : 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'document2' ? 600 : 400,
                transition: 'var(--transition)',
              }}
            >
              {comparison.document2.filename}
            </button>
          </div>

          {/* Content */}
          <div style={{ minHeight: '300px' }}>
            {activeTab === 'side-by-side' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>
                    📄 {comparison.document1.filename}
                  </h3>
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--border-radius-sm)',
                      border: '1px solid var(--border-color)',
                      maxHeight: '500px',
                      overflow: 'auto',
                      fontSize: '14px',
                      lineHeight: '1.8',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {highlightText(comparison.document1.content, comparison.matchingSegments, true)}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>
                    📄 {comparison.document2.filename}
                  </h3>
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--border-radius-sm)',
                      border: '1px solid var(--border-color)',
                      maxHeight: '500px',
                      overflow: 'auto',
                      fontSize: '14px',
                      lineHeight: '1.8',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {highlightText(comparison.document2.content, comparison.matchingSegments, false)}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'document1' && (
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  📄 {comparison.document1.filename}
                </h3>
                <div
                  style={{
                    padding: '20px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '1px solid var(--border-color)',
                    maxHeight: '500px',
                    overflow: 'auto',
                    fontSize: '14px',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {highlightText(comparison.document1.content, comparison.matchingSegments, true)}
                </div>
              </div>
            )}

            {activeTab === 'document2' && (
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)' }}>
                  📄 {comparison.document2.filename}
                </h3>
                <div
                  style={{
                    padding: '20px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '1px solid var(--border-color)',
                    maxHeight: '500px',
                    overflow: 'auto',
                    fontSize: '14px',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {highlightText(comparison.document2.content, comparison.matchingSegments, false)}
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div style={{ marginTop: '24px', padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--border-radius-sm)' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <strong>Legend:</strong>
            </p>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <mark style={{ backgroundColor: 'rgba(239, 68, 68, 0.3)', padding: '4px 8px', borderRadius: '4px' }}>
                  Highlighted Text
                </mark>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  = Matching content (5+ consecutive words)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimilarityModal;
