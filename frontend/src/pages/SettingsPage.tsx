import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTags, createTag } from '../services/api';
import type { Tag } from '../types';

interface Settings {
  plagiarismThresholds: {
    low: number;
    medium: number;
    high: number;
  };
  algorithmWeights: {
    cosine: number;
    jaccard: number;
    ngram: number;
  };
  fileSettings: {
    maxFileSize: number;
    minWordMatch: number;
  };
  displaySettings: {
    itemsPerPage: number;
    defaultSortField: string;
    defaultSortDirection: string;
  };
}

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<Settings>({
    plagiarismThresholds: {
      low: 30,
      medium: 60,
      high: 100,
    },
    algorithmWeights: {
      cosine: 50,
      jaccard: 30,
      ngram: 20,
    },
    fileSettings: {
      maxFileSize: 10,
      minWordMatch: 5,
    },
    displaySettings: {
      itemsPerPage: 10,
      defaultSortField: 'createdAt',
      defaultSortDirection: 'desc',
    },
  });

  const [tags, setTags] = useState<Tag[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#6366f1');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
    loadTags();
  }, []);

  const loadSettings = () => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('plagiarismSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const loadTags = async () => {
    try {
      const fetchedTags = await getTags();
      setTags(fetchedTags);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const handleSaveSettings = () => {
    setSaving(true);
    try {
      // Save to localStorage
      localStorage.setItem('plagiarismSettings', JSON.stringify(settings));
      setMessage({ type: 'success', text: '✓ Settings saved successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      const defaultSettings: Settings = {
        plagiarismThresholds: {
          low: 30,
          medium: 60,
          high: 100,
        },
        algorithmWeights: {
          cosine: 50,
          jaccard: 30,
          ngram: 20,
        },
        fileSettings: {
          maxFileSize: 10,
          minWordMatch: 5,
        },
        displaySettings: {
          itemsPerPage: 10,
          defaultSortField: 'createdAt',
          defaultSortDirection: 'desc',
        },
      };
      setSettings(defaultSettings);
      localStorage.setItem('plagiarismSettings', JSON.stringify(defaultSettings));
      setMessage({ type: 'success', text: '✓ Settings reset to default' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleAddTag = async () => {
    if (!newTagName.trim()) {
      setMessage({ type: 'error', text: 'Tag name cannot be empty' });
      return;
    }

    try {
      await createTag(newTagName.trim(), newTagColor);
      setNewTagName('');
      setNewTagColor('#6366f1');
      await loadTags();
      setMessage({ type: 'success', text: '✓ Tag created successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to create tag' });
    }
  };

  const totalWeight = settings.algorithmWeights.cosine + settings.algorithmWeights.jaccard + settings.algorithmWeights.ngram;

  return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <div className="card">
        <h1 className="card-title">⚙️ Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Configure plagiarism detection thresholds, algorithms, and application preferences.
        </p>

        {message && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '24px' }}>
            {message.text}
          </div>
        )}

        {/* Plagiarism Thresholds */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)' }}>
            🎯 Plagiarism Risk Thresholds
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Define the percentage ranges for different risk levels
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                Low Risk (0% - ?)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.plagiarismThresholds.low}
                onChange={(e) => setSettings({
                  ...settings,
                  plagiarismThresholds: { ...settings.plagiarismThresholds, low: parseInt(e.target.value) || 0 }
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Currently: 0% - {settings.plagiarismThresholds.low}%</span>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                Medium Risk (? - ?)
              </label>
              <input
                type="number"
                min={settings.plagiarismThresholds.low}
                max="100"
                value={settings.plagiarismThresholds.medium}
                onChange={(e) => setSettings({
                  ...settings,
                  plagiarismThresholds: { ...settings.plagiarismThresholds, medium: parseInt(e.target.value) || 0 }
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                Currently: {settings.plagiarismThresholds.low}% - {settings.plagiarismThresholds.medium}%
              </span>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                High Risk (? - 100%)
              </label>
              <div style={{
                padding: '10px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
              }}>
                {settings.plagiarismThresholds.medium}% - 100%
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Auto-calculated</span>
            </div>
          </div>
        </div>

        {/* Algorithm Weights */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)' }}>
            🧮 Algorithm Weights
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Adjust the weight of each similarity algorithm (Total must equal 100%)
          </p>

          <div style={{ display: 'grid', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: 600, fontSize: '14px' }}>Cosine Similarity</label>
                <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{settings.algorithmWeights.cosine}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.algorithmWeights.cosine}
                onChange={(e) => setSettings({
                  ...settings,
                  algorithmWeights: { ...settings.algorithmWeights, cosine: parseInt(e.target.value) }
                })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: 600, fontSize: '14px' }}>Jaccard Similarity</label>
                <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{settings.algorithmWeights.jaccard}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.algorithmWeights.jaccard}
                onChange={(e) => setSettings({
                  ...settings,
                  algorithmWeights: { ...settings.algorithmWeights, jaccard: parseInt(e.target.value) }
                })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: 600, fontSize: '14px' }}>N-gram Similarity</label>
                <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{settings.algorithmWeights.ngram}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.algorithmWeights.ngram}
                onChange={(e) => setSettings({
                  ...settings,
                  algorithmWeights: { ...settings.algorithmWeights, ngram: parseInt(e.target.value) }
                })}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{
              padding: '12px',
              backgroundColor: totalWeight === 100 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              borderRadius: 'var(--border-radius-sm)',
              border: `1px solid ${totalWeight === 100 ? 'var(--success-color)' : 'var(--danger-color)'}`,
            }}>
              <span style={{ fontWeight: 600, color: totalWeight === 100 ? 'var(--success-color)' : 'var(--danger-color)' }}>
                Total: {totalWeight}% {totalWeight === 100 ? '✓' : `(must be 100%)`}
              </span>
            </div>
          </div>
        </div>

        {/* File Settings */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)' }}>
            📁 File & Detection Settings
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                Max File Size (MB)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={settings.fileSettings.maxFileSize}
                onChange={(e) => setSettings({
                  ...settings,
                  fileSettings: { ...settings.fileSettings, maxFileSize: parseInt(e.target.value) || 1 }
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                Min Consecutive Words for Match
              </label>
              <input
                type="number"
                min="3"
                max="20"
                value={settings.fileSettings.minWordMatch}
                onChange={(e) => setSettings({
                  ...settings,
                  fileSettings: { ...settings.fileSettings, minWordMatch: parseInt(e.target.value) || 3 }
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)' }}>
            🖥️ Display Preferences
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '14px' }}>
                Items Per Page
              </label>
              <select
                value={settings.displaySettings.itemsPerPage}
                onChange={(e) => setSettings({
                  ...settings,
                  displaySettings: { ...settings.displaySettings, itemsPerPage: parseInt(e.target.value) }
                })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tag Management */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)' }}>
            🏷️ Tag Management
          </h2>
          
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="New tag name..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              }}
            />
            <input
              type="color"
              value={newTagColor}
              onChange={(e) => setNewTagColor(e.target.value)}
              style={{
                width: '60px',
                height: '42px',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-sm)',
                cursor: 'pointer',
              }}
            />
            <button onClick={handleAddTag} className="btn btn-primary">
              + Add Tag
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {tags.map((tag) => (
              <div
                key={tag.id}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  backgroundColor: `${tag.tag_color}20`,
                  border: `2px solid ${tag.tag_color}`,
                  color: tag.tag_color,
                  fontWeight: 600,
                  fontSize: '13px',
                }}
              >
                {tag.tag_name} ({tag.usage_count})
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
          <button
            onClick={handleSaveSettings}
            className="btn btn-primary"
            disabled={saving || totalWeight !== 100}
            style={{ flex: 1 }}
          >
            {saving ? '⏳ Saving...' : '💾 Save Settings'}
          </button>
          <button
            onClick={handleResetSettings}
            className="btn btn-secondary"
          >
            🔄 Reset to Default
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
