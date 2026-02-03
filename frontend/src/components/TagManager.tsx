import React, { useState, useEffect } from 'react';
import { getTags, updateDocumentTags } from '../services/api';
import type { Tag } from '../types';

interface TagManagerProps {
  documentId: number;
  currentTags: string[];
  onClose: () => void;
  onUpdate: () => void;
}

const TagManager: React.FC<TagManagerProps> = ({
  documentId,
  currentTags,
  onClose,
  onUpdate,
}) => {
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>(currentTags ||[]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    try {
      setLoading(true);
      const tags = await getTags();
      setAvailableTags(tags);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tags');
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await updateDocumentTags(documentId, selectedTags);
      onUpdate();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tags');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '600px' }}
      >
        <div className="card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 className="card-title" style={{ marginBottom: 0 }}>
              🏷️ Manage Tags
            </h2>
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{ padding: '8px 16px' }}
            >
              ✕
            </button>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="spinner"></div>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Select tags for this document:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {availableTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag.tag_name);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => toggleTag(tag.tag_name)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '20px',
                          border: isSelected ? `2px solid ${tag.tag_color}` : '2px solid var(--border-color)',
                          backgroundColor: isSelected ? `${tag.tag_color}20` : 'transparent',
                          color: isSelected ? tag.tag_color : 'var(--text-secondary)',
                          fontWeight: isSelected ? 600 : 400,
                          fontSize: '13px',
                          cursor: 'pointer',
                          transition: 'var(--transition)',
                        }}
                      >
                        {isSelected && '✓ '}{tag.tag_name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
                <button
                  onClick={handleSave}
                  className="btn btn-primary"
                  disabled={saving}
                  style={{ flex: 1 }}
                >
                  {saving ? '⏳ Saving...' : '💾 Save Tags'}
                </button>
                <button
                  onClick={onClose}
                  className="btn btn-secondary"
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TagManager;
