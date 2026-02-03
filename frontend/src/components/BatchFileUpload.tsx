import React, { useState, useRef } from 'react';

export interface FileWithProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  documentId?: number;
}

interface BatchFileUploadProps {
  onFilesSelect: (files: File[]) => void;
  files: FileWithProgress[];
  isUploading: boolean;
  accept?: string;
  maxSize?: number;
}

const BatchFileUpload: React.FC<BatchFileUploadProps> = ({
  onFilesSelect,
  files,
  isUploading,
  accept = '.pdf,.docx',
  maxSize = 10485760, // 10MB
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(file.type)) {
      return 'Only PDF and DOCX files are allowed';
    }

    // Check file size
    if (file.size > maxSize) {
      return `File size must be less than ${(maxSize / 1048576).toFixed(0)}MB`;
    }

    return null;
  };

  const processFiles = (fileList: FileList | File[]) => {
    const filesArray = Array.from(fileList);
    const validFiles: File[] = [];
    const errors: string[] = [];

    filesArray.forEach((file) => {
      const validationError = validateFile(file);
      if (validationError) {
        errors.push(`${file.name}: ${validationError}`);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setError(errors.join('\n'));
    } else {
      setError(null);
    }

    if (validFiles.length > 0) {
      onFilesSelect(validFiles);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      processFiles(event.target.files);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);

    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      processFiles(event.dataTransfer.files);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getStatusIcon = (status: FileWithProgress['status']) => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'uploading':
        return '⏳';
      case 'error':
        return '❌';
      default:
        return '📄';
    }
  };

  return (
    <div>
      <div
        className={`file-upload-zone ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <div className="file-upload-icon">📚</div>
        <div className="file-upload-text">
          {isUploading ? (
            'Uploading files...'
          ) : (
            <>
              <strong>Click to upload</strong> or drag and drop
            </>
          )}
        </div>
        <div className="file-upload-hint">
          Select multiple PDF or DOCX files (MAX. 10MB each)
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={isUploading}
          multiple
        />
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginTop: '20px', whiteSpace: 'pre-line' }}>
          {error}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
            Upload Queue ({files.length} file{files.length > 1 ? 's' : ''})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {files.map((fileWithProgress, index) => (
              <div
                key={index}
                style={{
                  padding: '16px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--border-radius-sm)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '24px' }}>
                    {getStatusIcon(fileWithProgress.status)}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                      {fileWithProgress.file.name}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
                      {formatFileSize(fileWithProgress.file.size)}
                      {fileWithProgress.status === 'completed' && ' • Uploaded successfully'}
                      {fileWithProgress.status === 'uploading' && ' • Uploading...'}
                      {fileWithProgress.status === 'error' && ` • ${fileWithProgress.error}`}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {fileWithProgress.progress}%
                  </div>
                </div>
                {/* Progress Bar */}
                {fileWithProgress.status === 'uploading' && (
                  <div
                    style={{
                      width: '100%',
                      height: '6px',
                      backgroundColor: 'var(--bg-tertiary)',
                      borderRadius: '3px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${fileWithProgress.progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, var(--primary-color), #8b5cf6)',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchFileUpload;
