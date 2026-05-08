import React, { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import './SpendingInsights.css';

const SpendingInsights = () => {
  const { user } = useAuth();
  const { expenses } = useExpenses();
  const { categories, updateBudgetLimit, addCategory, removeCategory } = useBudgets();

  const [showBudgetEditor, setShowBudgetEditor] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryLimit, setNewCategoryLimit] = useState('');

  if (!user) {
    return <Navigate to="/signin" replace />;
  }
  const insights = useMemo(() => {
    const submittedExpenses = expenses.filter(exp => exp.status !== 'draft');

    // Calculate summary statistics
    const totalReports = submittedExpenses.length;
    const totalSpent = submittedExpenses.reduce((sum, exp) => sum + (exp.totalAmount || 0), 0);
    const avgPerReport = totalReports > 0 ? totalSpent / totalReports : 0;

    // Calculate average per item
    const allItems = submittedExpenses.flatMap(exp => exp.items || []);
    const avgPerItem = allItems.length > 0 ? allItems.reduce((sum, item) => sum + item.amount, 0) / allItems.length : 0;

    // Find largest report
    const largestReport = submittedExpenses.reduce((max, exp) =>
      (exp.totalAmount || 0) > (max?.totalAmount || 0) ? exp : max, null);

    // Calculate spending by category
    const categorySpending = {};
    allItems.forEach(item => {
      const category = item.category || 'other';
      categorySpending[category] = (categorySpending[category] || 0) + item.amount;
    });

    const mostUsedCategory = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A';

    // Prepare category chart data
    const categoryChartData = Object.entries(categorySpending).map(([category, amount]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      amount: amount
    })).sort((a, b) => b.amount - a.amount);

    // Prepare spending over time data (by expense item dates, grouped by month)
    const spendingOverTime = submittedExpenses
      .flatMap(exp =>
        exp.items?.map(item => ({
          date: item.date,
          amount: item.amount || 0
        })) || []
      )
      .filter(item => item.date)
      .map(item => ({
        date: new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        amount: item.amount,
        fullDate: item.date,
        sortKey: new Date(item.date).getFullYear() * 100 + new Date(item.date).getMonth()
      }))
      .sort((a, b) => a.sortKey - b.sortKey)
      .reduce((acc, curr) => {
        const existing = acc.find(item => item.date === curr.date);
        if (existing) {
          existing.amount += curr.amount;
        } else {
          acc.push({ date: curr.date, amount: curr.amount });
        }
        return acc;
      }, []);

    // Recent activity (last 5 submitted reports)
    const recentActivity = submittedExpenses
      .filter(exp => exp.submittedAt)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .slice(0, 5);

    // Current-month spending per category
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentMonthSpending = {};
    submittedExpenses.forEach(exp => {
      (exp.items || []).forEach(item => {
        if (!item.date) return;
        const d = new Date(item.date);
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          const cat = item.category || 'other';
          currentMonthSpending[cat] = (currentMonthSpending[cat] || 0) + (item.amount || 0);
        }
      });
    });

    return {
      totalReports,
      totalSpent,
      avgPerReport,
      avgPerItem,
      largestReport,
      mostUsedCategory,
      categoryChartData,
      spendingOverTime,
      recentActivity,
      currentMonthSpending
    };
  }, [expenses]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved': return 'status-approved';
      case 'pending': return 'status-pending';
      case 'draft': return 'status-draft';
      default: return 'status-draft';
    }
  };

  const getBudgetStatus = (spent, limit) => {
    if (!limit) return 'no-limit';
    const pct = spent / limit;
    if (pct >= 1) return 'over';
    if (pct >= 0.8) return 'warning';
    return 'ok';
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const trimmedName = newCategoryName.trim();
    if (!trimmedName) return;
    addCategory(trimmedName, newCategoryLimit);
    setNewCategoryName('');
    setNewCategoryLimit('');
  };

  const currentMonthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="insights-container">
      <div className="insights-header">
        <h1>📊 Spending Insights</h1>
        <Link to="/dashboard" className="back-button">← Back to Dashboard</Link>
      </div>

      <div className="insights-content">
          {/* Section 1: Summary Stats */}
          <div className="insights-section">
            <h3>Summary Statistics</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{insights.totalReports}</div>
                <div className="stat-label">Total Reports</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatCurrency(insights.totalSpent)}</div>
                <div className="stat-label">Total Spent</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatCurrency(insights.avgPerReport)}</div>
                <div className="stat-label">Avg Per Report</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatCurrency(insights.avgPerItem)}</div>
                <div className="stat-label">Avg Per Item</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatCurrency(insights.largestReport?.totalAmount || 0)}</div>
                <div className="stat-label">Largest Report</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{insights.mostUsedCategory}</div>
                <div className="stat-label">Most Used Category</div>
              </div>
            </div>
          </div>

          {/* Section 2: Charts */}
          {insights.categoryChartData.length > 0 && (
            <div className="insights-section">
              <h3>Spending by Category</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={insights.categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="amount" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {insights.spendingOverTime.length > 0 && (
            <div className="insights-section">
              <h3>Spending Over Time</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={insights.spendingOverTime}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Section 3: Budget vs. Actual */}
          <div className="insights-section">
            <div className="budget-section-header">
              <h3>💰 Budget vs. Actual — {currentMonthLabel}</h3>
              <button
                className="manage-budgets-button"
                onClick={() => setShowBudgetEditor(prev => !prev)}
              >
                {showBudgetEditor ? 'Hide Settings' : '⚙️ Manage Budgets'}
              </button>
            </div>

            {showBudgetEditor && (
              <div className="budget-editor">
                <h4>Category Budget Limits</h4>
                <div className="budget-editor-list">
                  {categories.map(cat => (
                    <div key={cat.id} className="budget-editor-row">
                      <span className="budget-cat-name">{cat.name}</span>
                      <div className="budget-cat-controls">
                        <span className="budget-input-prefix">$</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="No limit"
                          value={cat.monthlyLimit || ''}
                          onChange={(e) => updateBudgetLimit(cat.id, e.target.value)}
                          className="budget-limit-input"
                        />
                        {cat.isCustom && (
                          <button
                            className="remove-cat-button"
                            onClick={() => removeCategory(cat.id)}
                            title="Remove category"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <form className="add-category-form" onSubmit={handleAddCategory}>
                  <h4>Add Custom Category</h4>
                  <div className="add-category-fields">
                    <input
                      type="text"
                      placeholder="Category name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="add-cat-name-input"
                      maxLength={40}
                    />
                    <span className="budget-input-prefix">$</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Monthly limit"
                      value={newCategoryLimit}
                      onChange={(e) => setNewCategoryLimit(e.target.value)}
                      className="budget-limit-input"
                    />
                    <button type="submit" className="add-cat-button">Add</button>
                  </div>
                </form>
              </div>
            )}

            <div className="budget-progress-list">
              {categories.map(cat => {
                const spent = insights.currentMonthSpending[cat.id] || 0;
                const limit = cat.monthlyLimit || 0;
                const status = getBudgetStatus(spent, limit);
                const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
                return (
                  <div key={cat.id} className="budget-row">
                    <div className="budget-row-header">
                      <span className="budget-row-name">{cat.name}</span>
                      <span className={`budget-row-amounts budget-status-${status}`}>
                        {formatCurrency(spent)}
                        {limit > 0 ? ` / ${formatCurrency(limit)}` : ' — no limit set'}
                        {status === 'over' && ' 🔴'}
                        {status === 'warning' && ' 🟡'}
                        {status === 'ok' && limit > 0 && ' 🟢'}
                      </span>
                    </div>
                    {limit > 0 && (
                      <div className="budget-bar-track">
                        <div
                          className={`budget-bar-fill budget-bar-${status}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 4: Recent Activity */}
          <div className="insights-section">
            <h3>Recent Activity</h3>
            <div className="recent-activity">
              {insights.recentActivity.length > 0 ? (
                insights.recentActivity.map((expense) => (
                  <div key={expense.id} className="activity-item">
                    <div className="activity-info">
                      <div className="activity-title">{expense.title}</div>
                      <div className="activity-meta">
                        {formatDate(expense.submittedAt)} • {formatCurrency(expense.totalAmount || 0)}
                      </div>
                    </div>
                    <div className={`status-badge ${getStatusBadgeClass(expense.status)}`}>
                      {expense.status.toUpperCase()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-activity">
                  <p>No submitted reports yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  );
};

export default SpendingInsights;