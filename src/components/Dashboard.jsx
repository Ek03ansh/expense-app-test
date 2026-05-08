import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import './Dashboard.css';

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { expenses } = useExpenses();

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  // Helper function to handle both new and legacy expense formats
  const getTotalAmount = (expense) => {
    if (expense.totalAmount !== undefined) {
      return expense.totalAmount;
    }
    // Legacy format fallback
    if (expense.amount !== undefined) {
      return expense.amount;
    }
    // New format calculation
    if (expense.items && Array.isArray(expense.items)) {
      return expense.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    }
    return 0;
  };

  const getStatusDisplayInfo = (expense) => {
    switch (expense.status) {
      case 'draft':
        return { text: 'DRAFT', class: 'draft' };
      case 'pending':
        return { text: 'PENDING', class: 'pending' };
      case 'approved':
        return { text: 'APPROVED', class: 'approved' };
      default:
        return { text: expense.status.toUpperCase(), class: expense.status };
    }
  };

  // Helper function to get items array
  const getItems = (expense) => {
    if (expense.items && Array.isArray(expense.items)) {
      return expense.items;
    }
    // Legacy format fallback - convert to items array
    if (expense.amount !== undefined) {
      return [{
        description: expense.title || 'Expense',
        amount: expense.amount,
        category: expense.category || 'other',
        date: expense.date || expense.submittedAt?.split('T')[0] || new Date().toISOString().split('T')[0]
      }];
    }
    return [];
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Expense Reports Dashboard</h1>
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <Link to="/insights" className="insights-button">
            Insights
          </Link>
          <button onClick={signOut} className="signout-button">
            Sign Out
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="actions">
          <Link to="/new-expense" className="new-expense-button">
            New Expense Report
          </Link>
        </div>

        <div className="expense-list">
          <h2>Your Expense Reports</h2>
          
          {expenses.length === 0 ? (
            <div className="no-expenses">
              <p>No expense reports found.</p>
            </div>
          ) : (
            <div className="expenses-grid">
              {expenses.map((expense) => {
                const statusInfo = getStatusDisplayInfo(expense);
                return (
                <div key={expense.id} className="expense-card">
                  <div className="expense-header">
                    <h3>{expense.title}</h3>
                    <div className="status-actions">
                      <span className={`status ${statusInfo.class}`}>
                        {statusInfo.text}
                      </span>
                      {expense.status === 'draft' && (
                        <Link to={`/edit-expense/${expense.id}`} className="edit-button">
                          Edit
                        </Link>
                      )}
                    </div>
                  </div>
                  
                  <div className="expense-details">
                    <div className="expense-row">
                      <span className="label">Total Amount:</span>
                      <span className="value total-amount">${getTotalAmount(expense).toFixed(2)}</span>
                    </div>
                    
                    <div className="expense-row">
                      <span className="label">Items:</span>
                      <span className="value">{getItems(expense).length} item{getItems(expense).length !== 1 ? 's' : ''}</span>
                    </div>
                    
                    <div className="expense-row">
                      <span className="label">{expense.status === 'draft' ? 'Last Modified:' : 'Submitted:'}</span>
                      <span className="value">
                        {expense.status === 'draft' 
                          ? formatDateTime(expense.lastModified || expense.createdAt)
                          : formatDateTime(expense.submittedAt)
                        }
                      </span>
                    </div>
                    
                    {expense.description && (
                      <div className="expense-row">
                        <span className="label">Description:</span>
                        <span className="value description">{expense.description}</span>
                      </div>
                    )}

                    <div className="items-breakdown">
                      <div className="items-header">
                        <span className="label">Item Breakdown:</span>
                      </div>
                      <div className="items-list">
                        {getItems(expense).map((item, index) => (
                          <div key={index} className="item-row">
                            <div className="item-info">
                              <span className="item-description">
                                {item.description}
                                {item.receipt && <span className="receipt-indicator" title="Receipt attached">📎</span>}
                              </span>
                              <span className="item-meta">
                                {item.category} • {formatDate(item.date)}
                              </span>
                            </div>
                            <span className="item-amount">${(item.amount || 0).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;