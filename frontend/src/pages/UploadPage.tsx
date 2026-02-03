import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import PlagiarismScore from '../components/PlagiarismScore';
import ResultsTable from '../components/ResultsTable';
import { uploadFile, checkPlagiarism } from '../services/api';
import type { PlagiarismResult } from '../types';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [plagiarismResult, setPlagiarismResult] = useState<PlagiarismResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setError(null);
    setSuccess(null);
    setPlagiarismResult(null);
    setUploadedFileName(null);
    setIsUploading(true);

    try {
      const result = await uploadFile(file);
      setUploadedFileName(result.filename);
      setSuccess('File uploaded successfully! Checking for plagiarism...');

      // Automatically check for plagiarism
      setIsChecking(true);
      const plagiarismData = await checkPlagiarism(result.documentId);
      setPlagiarismResult(plagiarismData);
      setSuccess('Plagiarism check completed!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
    } finally {
      setIsUploading(false);
      setIsChecking(false);
    }
  };

  const handleNewUpload = () => {
    setPlagiarismResult(null);
    setUploadedFileName(null);
    setError(null);
    setSuccess(null);
  };

  const handleViewDocuments = () => {
    navigate('/documents');
  };

  const handleViewDashboard = () => {
    navigate('/');
  };

  return (
    <div className="container">
      <div className="card">
        <h2 className="card-title">Upload Document for Plagiarism Check</h2>
        <p style={{ color: 'var(--gray-600)', marginBottom: '30px' }}>
          Upload a PDF or DOCX file to check for plagiarism against previously uploaded documents.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!plagiarismResult && (
          <FileUpload
            onFileSelect={handleFileSelect}
            isUploading={isUploading || isChecking}
          />
        )}

        {(isUploading || isChecking) && (
          <div style={{ textAlign: 'center', marginTop: '30px' }}>
            <div className="spinner"></div>
            <p style={{ color: 'var(--gray-600)', marginTop: '10px' }}>
              {isUploading && 'Uploading and extracting text...'}
              {isChecking && 'Analyzing document for plagiarism...'}
            </p>
          </div>
        )}
      </div>

      {plagiarismResult && (
        <>
          <div className="alert alert-info">
            <strong>Document:</strong> {uploadedFileName || plagiarismResult.filename}
            <br />
            <strong>Compared against:</strong> {plagiarismResult.comparedDocumentsCount} document(s)
          </div>

          <PlagiarismScore
            percentage={plagiarismResult.overallPlagiarismPercentage}
            riskLevel={plagiarismResult.riskLevel}
          />

          <ResultsTable matches={plagiarismResult.matchedDocuments} />

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
            <button onClick={handleNewUpload} className="btn btn-primary">
              Upload Another Document
            </button>
            <button onClick={handleViewDocuments} className="btn btn-secondary">
              View All Documents
            </button>
            <button onClick={handleViewDashboard} className="btn btn-secondary">
              Go to Dashboard
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default UploadPage;
