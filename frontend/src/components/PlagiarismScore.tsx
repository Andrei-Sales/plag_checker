import React from 'react';

interface PlagiarismScoreProps {
  percentage: number;
  riskLevel: 'low' | 'medium' | 'high';
}

const PlagiarismScore: React.FC<PlagiarismScoreProps> = ({
  percentage,
  riskLevel,
}) => {
  const displayPercentage = (percentage * 100).toFixed(2);

  const getRiskColor = () => {
    switch (riskLevel) {
      case 'low':
        return 'var(--success-color)';
      case 'medium':
        return 'var(--warning-color)';
      case 'high':
        return 'var(--danger-color)';
      default:
        return 'var(--gray-400)';
    }
  };

  const getRiskLabel = () => {
    switch (riskLevel) {
      case 'low':
        return 'Low Risk';
      case 'medium':
        return 'Medium Risk';
      case 'high':
        return 'High Risk';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="card">
      <h3 className="card-title">Plagiarism Score</h3>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div
          style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: getRiskColor(),
            marginBottom: '10px',
          }}
        >
          {displayPercentage}%
        </div>
        <span className={`badge badge-${riskLevel}`}>
          {getRiskLabel()}
        </span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: `${displayPercentage}%`,
            background: getRiskColor(),
          }}
        >
          {parseFloat(displayPercentage) > 5 && `${displayPercentage}%`}
        </div>
      </div>

      <div
        style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: 'var(--gray-50)',
          borderRadius: 'var(--border-radius)',
          fontSize: '14px',
          color: 'var(--gray-600)',
        }}
      >
        <p style={{ marginBottom: '8px' }}>
          <strong>Risk Levels:</strong>
        </p>
        <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
          <li>🟢 Low: &lt; 30% similarity</li>
          <li>🟡 Medium: 30% - 60% similarity</li>
          <li>🔴 High: &gt; 60% similarity</li>
        </ul>
      </div>
    </div>
  );
};

export default PlagiarismScore;
