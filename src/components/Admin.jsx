import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ConfirmationDialog from './ConfirmationDialog';
import Toast from './Toast';
import { generateSampleData, markDataAsManuallyReset } from '../utils/dataInitializer';
import './Admin.css';

const Admin = () => {
  const [dataStats, setDataStats] = useState({
    expenseReports: 0,
    totalSize: 0,
    lastAccess: null
  });
  const [showWipeDialog, setShowWipeDialog] = useState(false);
  const [showToastDialog, setShowToastDialog] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  useEffect(() => {
    loadDataStats();
  }, []);

  const loadDataStats = () => {
    try {
      const expenseData = localStorage.getItem('expenseReports');
      const userData = localStorage.getItem('currentUser');
      
      const expenses = expenseData ? JSON.parse(expenseData) : [];
      const totalSize = (expenseData?.length || 0) + (userData?.length || 0);
      
      setDataStats({
        expenseReports: expenses.length,
        totalSize: totalSize,
        lastAccess: new Date().toLocaleString()
      });
    } catch (error) {
      console.error('Error loading data stats:', error);
    }
  };

  const handleWipeData = () => {
    setShowWipeDialog(true);
  };

  const confirmWipeData = () => {
    try {
      // Clear all localStorage data
      localStorage.clear();

      // Mark that data was manually reset (so auto-init won't run again until next app restart)
      markDataAsManuallyReset();

      setShowWipeDialog(false);
      showToast('🗑️ All application data has been permanently deleted!', 'success');

      // Refresh stats
      setTimeout(() => {
        loadDataStats();
      }, 100);
    } catch (error) {
      setShowWipeDialog(false);
      showToast('Failed to wipe data: ' + error.message, 'error');
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setShowToastDialog(true);
  };

  const handleGenerateSampleData = (replaceExisting = true) => {
    const sampleExpenses = generateSampleData();

    // Get existing expenses if appending
    let finalExpenses = sampleExpenses;
    if (!replaceExisting) {
      const existingExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
      finalExpenses = [...existingExpenses, ...sampleExpenses];
    }

    localStorage.setItem('expenseReports', JSON.stringify(finalExpenses));
    loadDataStats();

    const action = replaceExisting ? 'Generated' : 'Added';
    showToast(
      `📊 ${action} ${sampleExpenses.length} sample expense reports with various statuses and scenarios!`,
      'success'
    );
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>System Administration</h1>
        <Link to="/dashboard" className="back-link">← Back to App</Link>
      </div>

      <div className="admin-content">
        <div className="warning-banner">
          Administrative Functions - Use with Caution
        </div>

        <div className="admin-section">
          <h2>Data Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Expense Reports</div>
              <div className="stat-value">{dataStats.expenseReports}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Storage Size</div>
              <div className="stat-value">{dataStats.totalSize} chars</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Last Access</div>
              <div className="stat-value">{dataStats.lastAccess}</div>
            </div>
          </div>
        </div>

        <div className="admin-section">
          <h2>Data Management</h2>
          <div className="admin-actions">
            <button
              onClick={() => handleGenerateSampleData(true)}
              className="admin-button sample-button"
            >
              Generate Sample Data
            </button>

            <button
              onClick={() => handleGenerateSampleData(false)}
              className="admin-button append-button"
            >
              Add Sample Data
            </button>
            
            <button 
              onClick={() => loadDataStats()}
              className="admin-button refresh-button"
            >
              Refresh Statistics
            </button>
          </div>
        </div>

        <div className="admin-section danger-section">
          <h2>Data Reset</h2>
          <p className="danger-warning">
            This will permanently delete all application data including expense reports, 
            user sessions, and stored information. This action cannot be undone.
          </p>
          
          <button 
            onClick={handleWipeData}
            className="admin-button wipe-button"
          >
            Clear All Data
          </button>
        </div>

        <div className="admin-section">
          <h2>System Information</h2>
          <div className="debug-info">
            <p><strong>Route:</strong> /admin</p>
            <p><strong>Storage Keys:</strong> {Object.keys(localStorage).join(', ') || 'None'}</p>
            <p><strong>User Agent:</strong> {navigator.userAgent.substring(0, 50)}...</p>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={showWipeDialog}
        title="Confirm Data Reset"
        message="Are you sure you want to delete all data? This will permanently remove all expense reports, user sessions, and stored information. This action cannot be undone."
        confirmText="Delete All Data"
        cancelText="Cancel"
        confirmButtonStyle="danger"
        onConfirm={confirmWipeData}
        onCancel={() => setShowWipeDialog(false)}
      />

      <Toast
        isVisible={showToastDialog}
        message={toast.message}
        type={toast.type}
        onClose={() => setShowToastDialog(false)}
      />
    </div>
  );
};

export default Admin;