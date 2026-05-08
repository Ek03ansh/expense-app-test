import React, { useRef, useState } from 'react';
import './ReceiptUpload.css';

const ReceiptUpload = ({ receipt, onReceiptChange, required = false, itemAmount = 0 }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const validateFile = (file) => {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    if (file.size > maxSize) {
      return 'File size must be less than 5MB';
    }

    if (!allowedTypes.includes(file.type)) {
      return 'Only JPG and PNG files are allowed';
    }

    return null;
  };

  const processFile = (file) => {
    const error = validateFile(file);
    if (error) {
      setUploadError(error);
      return;
    }

    setUploadError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      const receiptFile = {
        id: 'receipt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        filename: file.name,
        fileData: e.target.result,
        mimeType: file.type,
        fileSize: file.size,
        uploadedAt: new Date().toISOString()
      };

      onReceiptChange(receiptFile);
    };

    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleRemoveReceipt = () => {
    setUploadError('');
    onReceiptChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getRequirementText = () => {
    if (itemAmount >= 50) {
      return 'Receipt required (item ≥ $50)';
    }
    if (required) {
      return 'Receipt required (total ≥ $500)';
    }
    return 'Receipt not required';
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    return '📎';
  };

  return (
    <div className="receipt-upload">
      <div className="receipt-requirement">
        <span className={`requirement-text ${required || itemAmount >= 50 ? 'required' : 'optional'}`}>
          {getRequirementText()}
        </span>
      </div>

      {!receipt ? (
        <div
          className={`upload-area ${dragActive ? 'drag-active' : ''} ${uploadError ? 'error' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="upload-left">
            <div className="upload-icon">📁</div>
            <div className="upload-text">
              <span className="upload-main">Upload Receipt</span>
            </div>
          </div>
          <div className="upload-right">
            <div className="upload-formats">JPG, PNG</div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </div>
      ) : (
        <div className="receipt-preview">
          <div className="receipt-info">
            <div className="receipt-icon">
              {getFileIcon(receipt.mimeType)}
            </div>
            <div className="receipt-details">
              <div className="receipt-filename">{receipt.filename}</div>
              <div className="receipt-meta">
                {formatFileSize(receipt.fileSize)} • {new Date(receipt.uploadedAt).toLocaleDateString()}
              </div>
            </div>
            <button
              type="button"
              className="remove-receipt"
              onClick={handleRemoveReceipt}
              title="Remove receipt"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="upload-error">
          {uploadError}
        </div>
      )}
    </div>
  );
};

export default ReceiptUpload;