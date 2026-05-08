import React from 'react';
import './ConfirmationDialog.css';

const NotificationDialog = ({ 
  isOpen, 
  title, 
  message, 
  type = 'info', // 'success', 'error', 'warning', 'info'
  buttonText = 'OK',
  onClose 
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getButtonStyle = () => {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'danger';
      case 'warning': return 'primary';
      default: return 'primary';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      default: return 'ℹ';
    }
  };

  return (
    <div className="dialog-backdrop" onClick={handleBackdropClick}>
      <div className="dialog-content">
        <div className="dialog-header">
          <h3 className="dialog-title">
            <span className={`dialog-icon dialog-icon-${type}`}>
              {getIcon()}
            </span>
            {title}
          </h3>
        </div>
        
        <div className="dialog-body">
          <p className="dialog-message">{message}</p>
        </div>
        
        <div className="dialog-actions">
          <button 
            type="button" 
            onClick={onClose}
            className={`dialog-button dialog-button-${getButtonStyle()}`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationDialog;