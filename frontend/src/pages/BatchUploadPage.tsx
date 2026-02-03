import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadFile } from '../services/api';
import BatchFileUpload, { FileWithProgress } from '../components/BatchFileUpload';

const BatchUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState<FileWithProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const handleFilesSelect = (selectedFiles: File[]) => {
    const newFiles: FileWithProgress[] = selectedFiles.map((file) => ({
      file,
      progress: 0,
      status: 'pending' as const,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const uploadFiles = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    setCompletedCount(0);
    setErrorCount(0);

    for (let i = 0; i < files.length; i++) {
      if (files[i].status === 'completed') {
        continue; // Skip already uploaded files
      }

      try {
        // Update status to uploading
        setFiles((prev) =>
          prev.map((f, index) =>
            index === i ? { ...f, status: 'uploading' as const, progress: 0 } : f
          )
        );

        // Simulate progress (since we don't have real progress from API)
        const progressInterval = setInterval(() => {
          setFiles((prev) =>
            prev.map((f, index) =>
              index === i && f.progress < 90
                ? { ...f, progress: Math.min(f.progress + 10, 90) }
                : f
            )
          );
        }, 200);

        // Upload file
        const result = await uploadFile(files[i].file);

        clearInterval(progressInterval);

        // Update status to completed
        setFiles((prev) =>
          prev.map((f, index) =>
            index === i
              ? {
                  ...f,
                  status: 'completed' as const,
                  progress: 100,
                  documentId: result.documentId,
                }
              : f
          )
        );

        setCompletedCount((prev) => prev + 1);
      } catch (error) {
        // Update status to error
        setFiles((prev) =>
          prev.map((f, index) =>
            index === i
              ? {
                  ...f,
                  status: 'error' as const,
                  error: error instanceof Error ? error.message : 'Upload failed',
                }
              : f
          )
        );

        setErrorCount((prev) => prev + 1);
      }
    }

    setIsUploading(false);
  };

  const clearCompleted = () => {
    setFiles((prev) => prev.filter((f) => f.status !== 'completed'));
  };

  const clearAll = () => {
    setFiles([]);
    setCompletedCount(0);
    setErrorCount(0);
  };

  const retryFailed = async () => {
    // Reset failed files to pending
    setFiles((prev) =>
      prev.map((f) => (f.status === 'error' ? { ...f, status: 'pending' as const, error: undefined } : f))
    );
    // Retry upload
    await uploadFiles();
  };

  return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <div className="card">
        <h1 className="card-title">📚 Batch Upload Documents</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Upload multiple PDF or DOCX files at once for plagiarism detection.
        </p>

        <BatchFileUpload
          onFilesSelect={handleFilesSelect}
          files={files}
          isUploading={isUploading}
        />

        {/* Actions */}
        {files.length > 0 && (
          <div
            style={{
              marginTop: '24px',
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={uploadFiles}
                className="btn btn-primary"
                disabled={isUploading || files.every((f) => f.status === 'completed')}
              >
                {isUploading ? '⏳ Uploading...' : `📤 Upload ${files.filter((f) => f.status !== 'completed').length} File(s)`}
              </button>

              {errorCount > 0 && !isUploading && (
                <button onClick={retryFailed} className="btn btn-secondary">
                  🔄 Retry Failed ({errorCount})
                </button>
              )}

              {completedCount > 0 && (
                <button onClick={clearCompleted} className="btn btn-secondary">
                  ✓ Clear Completed ({completedCount})
                </button>
              )}

              <button
                onClick={clearAll}
                className="btn btn-secondary"
                disabled={isUploading}
              >
                🗑️ Clear All
              </button>
            </div>

            {/* Stats */}
            {(completedCount > 0 || errorCount > 0) && (
              <div style={{ display: 'flex', gap: '20px', fontSize: '14px' }}>
                {completedCount > 0 && (
                  <span style={{ color: 'var(--success-color)', fontWeight: 600 }}>
                    ✅ {completedCount} completed
                  </span>
                )}
                {errorCount > 0 && (
                  <span style={{ color: 'var(--danger-color)', fontWeight: 600 }}>
                    ❌ {errorCount} failed
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Success Message */}
        {completedCount > 0 && !isUploading && errorCount === 0 && (
          <div className="alert alert-success" style={{ marginTop: '24px' }}>
            🎉 Successfully uploaded {completedCount} file{completedCount > 1 ? 's' : ''}!
            The documents will be automatically checked for plagiarism.
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
          <button
            onClick={() => navigate('/upload')}
            className="btn btn-secondary"
          >
            ← Single Upload
          </button>
          <button
            onClick={() => navigate('/documents')}
            className="btn btn-secondary"
          >
            📂 View Documents
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            🏠 Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatchUploadPage;
