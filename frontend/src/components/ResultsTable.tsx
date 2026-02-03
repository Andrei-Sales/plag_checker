import React from 'react';
import type { MatchedDocument } from '../types';

interface ResultsTableProps {
  matches: MatchedDocument[];
}

const ResultsTable: React.FC<ResultsTableProps> = ({ matches }) => {
  if (matches.length === 0) {
    return (
      <div className="card">
        <h3 className="card-title">Matched Documents</h3>
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <p>No significant matches found!</p>
          <p style={{ fontSize: '14px', marginTop: '10px' }}>
            This document appears to be original.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="card-title">Matched Documents ({matches.length})</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Document Name</th>
              <th>Similarity</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((match, index) => (
              <tr key={match.documentId}>
                <td>{index + 1}</td>
                <td>{match.filename}</td>
                <td>
                  <strong>{match.similarityPercentage}</strong>
                </td>
                <td>
                  <span className={`badge badge-${match.riskLevel}`}>
                    {match.riskLevel.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;
