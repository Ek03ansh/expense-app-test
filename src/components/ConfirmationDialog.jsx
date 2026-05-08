import React from 'react';
import './ConfirmationDialog.css';

const ConfirmationDialog = ({ 
  isOpen, 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  confirmButtonStyle = 'danger',
  onConfirm, 
  onCancel 
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  return (
    <div className="dialog-backdrop" onClick={handleBackdropClick}>
      <div className="dialog-content">
        <div className="dialog-header">
          <h3 className="dialog-title">{title}</h3>
        </div>
        
        <div className="dialog-body">
          <p className="dialog-message">{message}</p>
        </div>
        
        <div className="dialog-actions">
          <button 
            type="button" 
            onClick={onCancel}
            className="dialog-button dialog-button-cancel"
          >
            {cancelText}
          </button>
          <button 
            type="button" 
            onClick={onConfirm}
            className={`dialog-button dialog-button-${confirmButtonStyle}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;