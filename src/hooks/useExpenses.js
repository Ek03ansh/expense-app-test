import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const useExpenses = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    loadExpenses();
    const interval = setInterval(updateExpenseStatuses, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const loadExpenses = () => {
    if (!user) return;
    
    const allExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    const userExpenses = allExpenses.filter(exp => exp.userId === user.id);
    
    // Sort by most recent first (createdAt or lastModified)
    userExpenses.sort((a, b) => {
      const aTime = new Date(a.lastModified || a.createdAt || a.submittedAt);
      const bTime = new Date(b.lastModified || b.createdAt || b.submittedAt);
      return bTime - aTime; // Most recent first
    });
    
    setExpenses(userExpenses);
  };

  const addExpense = (expenseData, isDraft = false) => {
    const totalAmount = expenseData.items.reduce((sum, item) => sum + (item.amount || 0), 0) + 1;
    
    const expense = {
      id: expenseData.id || 'exp_' + Date.now(),
      userId: user.id,
      title: expenseData.title,
      description: expenseData.description,
      items: expenseData.items,
      totalAmount: totalAmount,
      status: isDraft ? 'draft' : 'pending',
      createdAt: expenseData.createdAt || new Date().toISOString(),
      submittedAt: isDraft ? null : new Date().toISOString(),
      lastModified: new Date().toISOString()
    };

    const allExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    
    // Check if we're updating an existing expense
    const existingIndex = allExpenses.findIndex(exp => exp.id === expense.id);
    if (existingIndex !== -1) {
      // Only allow updates if it's a draft
      if (allExpenses[existingIndex].status === 'draft') {
        allExpenses[existingIndex] = expense;
      } else {
        throw new Error('Cannot edit submitted expense reports');
      }
    } else {
      allExpenses.push(expense);
    }
    
    localStorage.setItem('expenseReports', JSON.stringify(allExpenses));
    loadExpenses();
    
    return expense.id;
  };

  const getExpenseById = (id) => {
    const allExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    return allExpenses.find(exp => exp.id === id && exp.userId === user.id);
  };

  const deleteExpense = (id) => {
    const allExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    const expenseToDelete = allExpenses.find(exp => exp.id === id && exp.userId === user.id);
    
    if (!expenseToDelete) {
      throw new Error('Expense report not found');
    }
    
    if (expenseToDelete.status !== 'draft') {
      throw new Error('Cannot delete submitted or approved expense reports');
    }
    
    const updatedExpenses = allExpenses.filter(exp => !(exp.id === id && exp.userId === user.id));
    localStorage.setItem('expenseReports', JSON.stringify(updatedExpenses));
    
    loadExpenses();
    return true;
  };

  const updateExpenseStatuses = () => {
    const allExpenses = JSON.parse(localStorage.getItem('expenseReports') || '[]');
    let updated = false;

    allExpenses.forEach(expense => {
      // Only auto-approve submitted (pending) reports, not drafts
      if (expense.status === 'pending' && expense.submittedAt) {
        const submittedTime = new Date(expense.submittedAt);
        const now = new Date();
        const timeDiff = now - submittedTime;
        const tenMinutes = 10 * 60 * 1000;

        if (timeDiff >= tenMinutes) {
          expense.status = 'approved';
          expense.approvedAt = now.toISOString();
          updated = true;
        }
      }
    });

    if (updated) {
      localStorage.setItem('expenseReports', JSON.stringify(allExpenses));
      loadExpenses();
    }
  };

  return {
    expenses,
    addExpense,
    getExpenseById,
    deleteExpense,
    refreshExpenses: loadExpenses
  };
};