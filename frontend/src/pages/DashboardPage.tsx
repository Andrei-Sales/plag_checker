import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStatistics } from '../services/api';
import type { Statistics } from '../types';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch statistics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div className="spinner"></div>
          <p style={{ textAlign: 'center', color: 'var(--gray-600)' }}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">{error || 'Failed to load statistics'}</div>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, subtitle, icon, color }: any) => (
    <div
      className="card"
      style={{
        flex: '1',
        minWidth: '200px',
        padding: '20px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '32px', marginBottom: '10px' }}>{icon}</div>
      <div style={{ fontSize: '32px', fontWeight: 'bold', color, marginBottom: '8px' }}>
        {value}
      </div>
      <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--gray-700)', marginBottom: '4px' }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
          {subtitle}
        </div>
      )}
    </div>
  );

  const BarChart = ({ data, maxValue }: { data: Array<{ label: string; value: number; color: string }>; maxValue: number }) => (
    <div style={{ padding: '20px 0' }}>
      {data.map((item) => (
        <div key={item.label} style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px' }}>
            <span style={{ fontWeight: '500', color: 'var(--gray-700)' }}>{item.label}</span>
            <span style={{ fontWeight: '600', color: item.color }}>{item.value}</span>
          </div>
          <div style={{ width: '100%', height: '20px', backgroundColor: 'var(--gray-200)', borderRadius: '10px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                height: '100%',
                backgroundColor: item.color,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const totalCheckedDocs = stats.overview.checkedDocuments;
  const riskData = [
    { label: '🟢 Low Risk', value: stats.riskDistribution.low, color: 'var(--success-color)' },
    { label: '🟡 Medium Risk', value: stats.riskDistribution.medium, color: 'var(--warning-color)' },
    { label: '🔴 High Risk', value: stats.riskDistribution.high, color: 'var(--danger-color)' },
    { label: '⚪ Not Checked', value: stats.riskDistribution.unchecked, color: 'var(--gray-400)' },
  ];

  const fileTypeData = [
    { label: 'PDF', value: stats.fileTypes.pdf, color: '#ef4444' },
    { label: 'DOCX', value: stats.fileTypes.docx, color: '#3b82f6' },
  ];

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className="card-title" style={{ marginBottom: 0 }}>📊 Dashboard</h2>
          <button onClick={() => navigate('/documents')} className="btn btn-secondary">
            View Documents
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <StatCard
          icon="📄"
          title="Total Documents"
          value={stats.overview.totalDocuments}
          subtitle={`${stats.overview.recentUploads} uploaded this week`}
          color="var(--primary-color)"
        />
        <StatCard
          icon="✅"
          title="Checked"
          value={stats.overview.checkedDocuments}
          subtitle={`${stats.overview.uncheckedDocuments} pending`}
          color="var(--success-color)"
        />
        <StatCard
          icon="🔍"
          title="With Matches"
          value={stats.overview.documentsWithMatches}
          subtitle={`${((stats.overview.documentsWithMatches / stats.overview.totalDocuments) * 100 || 0).toFixed(0)}% of total`}
          color="var(--warning-color)"
        />
        <StatCard
          icon="💾"
          title="Storage Used"
          value={stats.storage.totalMB}
          subtitle="MB total"
          color="var(--gray-600)"
        />
      </div>

      {/* Plagiarism Statistics */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 className="card-title">Plagiarism Overview</h3>
        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', marginTop: '20px' }}>
          <div style={{ flex: '1', minWidth: '150px', textAlign: 'center' }}>
            <div style={{ fontSize: '14px', color: 'var(--gray-600)', marginBottom: '8px' }}>Average</div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--primary-color)' }}>
              {(stats.plagiarism.averagePercentage * 100).toFixed(1)}%
            </div>
          </div>
          <div style={{ flex: '1', minWidth: '150px', textAlign: 'center' }}>
            <div style={{ fontSize: '14px', color: 'var(--gray-600)', marginBottom: '8px' }}>Highest</div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--danger-color)' }}>
              {(stats.plagiarism.highestPercentage * 100).toFixed(1)}%
            </div>
          </div>
          <div style={{ flex: '1', minWidth: '150px', textAlign: 'center' }}>
            <div style={{ fontSize: '14px', color: 'var(--gray-600)', marginBottom: '8px' }}>Lowest</div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--success-color)' }}>
              {(stats.plagiarism.lowestPercentage * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title">Risk Distribution</h3>
          <BarChart data={riskData} maxValue={stats.overview.totalDocuments} />
        </div>

        <div className="card">
          <h3 className="card-title">File Types</h3>
          <BarChart data={fileTypeData} maxValue={stats.overview.totalDocuments} />
          <div style={{ marginTop: '20px', padding: '12px', backgroundColor: 'var(--gray-50)', borderRadius: 'var(--border-radius)', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>PDF:</span>
              <span style={{ fontWeight: '600' }}>{stats.fileTypes.pdf} ({((stats.fileTypes.pdf / stats.overview.totalDocuments) * 100 || 0).toFixed(0)}%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>DOCX:</span>
              <span style={{ fontWeight: '600' }}>{stats.fileTypes.docx} ({((stats.fileTypes.docx / stats.overview.totalDocuments) * 100 || 0).toFixed(0)}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 className="card-title">Quick Actions</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '16px' }}>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            ➕ Upload New Document
          </button>
          <button onClick={() => navigate('/documents')} className="btn btn-secondary">
            📄 View All Documents
          </button>
          <button onClick={fetchStatistics} className="btn btn-secondary">
            🔄 Refresh Statistics
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
