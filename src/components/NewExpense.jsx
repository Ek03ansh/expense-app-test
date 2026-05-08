import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import ConfirmationDialog from './ConfirmationDialog';
import NotificationDialog from './NotificationDialog';
import Toast from './Toast';
import ReceiptUpload from './ReceiptUpload';
import ExpenseItem from './ExpenseItem';
import './NewExpense.css';

const NewExpense = () => {
  const { user } = useAuth();
  const { addExpense, getExpenseById, deleteExpense } = useExpenses();
  const { categories } = useBudgets();
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });

  // Initial ID for the first item
  const [initialItemId] = useState(Date.now());

  const [items, setItems] = useState([
    {
      id: initialItemId,
      description: '',
      amount: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      receipt: null
    }
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [originalExpenseId, setOriginalExpenseId] = useState(null);

  // Track which item is being edited in the line-item list
  // Initialize with the first item ID so it starts in edit mode
  const [editingItemId, setEditingItemId] = useState(initialItemId);

  // Dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({ title: '', message: '', type: 'info' });
  const [showToastVisible, setShowToastVisible] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  // Load existing expense if editing
  useEffect(() => {
    if (id && user) {
      const expense = getExpenseById(id);
      if (expense) {
        if (expense.status !== 'draft') {
          showNotificationDialog('Access Denied', 'Cannot edit submitted expense reports', 'error');
          setTimeout(() => navigate('/dashboard'), 2000);
          return;
        }

        setFormData({
          title: expense.title || '',
          description: expense.description || ''
        });

        console.log('Loading expense for editing:', expense);
        console.log('Items structure:', expense.items);
        setItems(expense.items || []);
        setIsEditing(true);
        setOriginalExpenseId(expense.id);
      }
    }
  }, [id, user]);

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleItemChange = (itemId, field, value) => {
    console.log('handleItemChange called:', { itemId, field, value });
    console.log('Current items:', items);
    setItems(prev => {
      const updated = prev.map(item => {
        console.log('Comparing:', { itemId: String(item.id), targetId: String(itemId), match: String(item.id) === String(itemId) });
        return String(item.id) === String(itemId)
          ? { ...item, [field]: value }
          : item;
      });
      console.log('Updated items:', updated);
      return updated;
    });
  };

  const handleReceiptChange = (itemId, receipt) => {
    handleItemChange(itemId, 'receipt', receipt);
  };

  // Receipt validation helpers
  const calculateTotalAmount = () => {
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const isReceiptRequired = (item, totalAmount = null) => {
    const amount = parseFloat(item.amount) || 0;
    const total = totalAmount !== null ? totalAmount : calculateTotalAmount();

    // Receipt required if individual item >= $50
    if (amount >= 50) return true;

    // Receipt required for ALL items if total >= $500
    if (total >= 500) return true;

    return false;
  };

  const validateReceipts = (itemsToValidate) => {
    const totalAmount = itemsToValidate.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const missingReceipts = [];

    itemsToValidate.forEach((item, index) => {
      if (isReceiptRequired(item, totalAmount) && !item.receipt) {
        const itemAmount = parseFloat(item.amount) || 0;
        if (itemAmount >= 50) {
          missingReceipts.push(`Item ${index + 1} requires receipt (amount ≥ $50)`);
        } else if (totalAmount >= 500) {
          missingReceipts.push(`Item ${index + 1} requires receipt (total ≥ $500)`);
        }
      }
    });

    return missingReceipts;
  };

  const addItem = () => {
    const newItemId = Date.now();
    const newItem = {
      id: newItemId,
      description: '',
      amount: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      receipt: null
    };
    setItems(prev => [...prev, newItem]);
    setEditingItemId(newItemId);
  };

  const removeItem = (itemId) => {
    if (items.length > 1) {
      setItems(prev => prev.filter(item => String(item.id) !== String(itemId)));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate that all items have required fields (description is now optional)
    const validItems = items.filter(item =>
      item.amount && item.category && item.date
    );

    if (validItems.length === 0) {
      showNotificationDialog('Validation Error', 'Please add at least one complete expense item.', 'error');
      return;
    }

    // Validate receipts
    const missingReceipts = validateReceipts(validItems);
    if (missingReceipts.length > 0) {
      const message = `Missing required receipts:\n${missingReceipts.join('\n')}`;
      showNotificationDialog('Receipt Required', message, 'error');
      return;
    }

    const processedItems = validItems.map(item => ({
      ...item,
      amount: parseFloat(item.amount)
    }));

    const expenseData = {
      id: originalExpenseId,
      title: formData.title,
      description: formData.description,
      items: processedItems,
      createdAt: isEditing ? undefined : new Date().toISOString()
    };

    try {
      addExpense(expenseData, false); // false = submit, not draft
      navigate('/dashboard');
    } catch (error) {
      showNotificationDialog('Error', error.message, 'error');
    }
  };

  const handleSaveAsDraft = () => {
    if (!formData.title.trim()) {
      showNotificationDialog('Validation Error', 'Please enter a title for the expense report.', 'error');
      return;
    }

    const processedItems = items.map(item => ({
      ...item,
      amount: item.amount ? parseFloat(item.amount) : 0
    }));

    const expenseData = {
      id: originalExpenseId,
      title: formData.title,
      description: formData.description,
      items: processedItems,
      createdAt: isEditing ? undefined : new Date().toISOString()
    };

    try {
      const expenseId = addExpense(expenseData, true); // true = save as draft
      showToast('💾 Expense report saved as draft!', 'success');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      showNotificationDialog('Error', error.message, 'error');
    }
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const handleDelete = () => {
    if (!isEditing || !originalExpenseId) {
      return;
    }
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    try {
      deleteExpense(originalExpenseId);
      setShowDeleteDialog(false);
      navigate('/dashboard');
    } catch (error) {
      setShowDeleteDialog(false);
      showNotificationDialog('Error', error.message, 'error');
    }
  };

  const showNotificationDialog = (title, message, type) => {
    setNotification({ title, message, type });
    setShowNotification(true);
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setShowToastVisible(true);
  };

  return (
    <div className="new-expense-container">
      <header className="new-expense-header">
        <h1>{isEditing ? 'Edit Expense Report' : 'Submit New Expense Report'}</h1>
        <button onClick={handleCancel} className="back-button">
          ← Back to Dashboard
        </button>
      </header>

      <div className="new-expense-content">
        <form onSubmit={handleSubmit} className="expense-form">
          <div className="form-group">
            <label htmlFor="title">Expense Report Title: *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="e.g., Business Trip to NYC"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Overall Description:</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              rows="3"
              placeholder="Optional overall description of the expense report..."
            />
          </div>

          <div className="items-section">
            <div className="items-header">
              <h3>Expense Items</h3>
              <button type="button" onClick={addItem} className="add-item-button">
                + Add Item
              </button>
            </div>

            {items.map((item, index) => (
              <ExpenseItem
                key={item.id}
                index={index}
                item={item}
                onUpdate={handleItemChange}
                onRemove={removeItem}
                isEditing={editingItemId === item.id}
                onEdit={() => setEditingItemId(item.id)}
                onSave={() => setEditingItemId(null)}
                isReceiptRequired={isReceiptRequired}
                categories={categories}
              />
            ))}
          </div>

          <div className="total-section">
            <div className="total-amount">
              <strong>
                Total: ${items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="form-actions">
            <div className="primary-actions">
              <button type="submit" className="submit-button">
                {isEditing ? 'Update & Submit' : 'Submit Expense Report'}
              </button>
              <button type="button" onClick={handleSaveAsDraft} className="draft-button">
                Save as Draft
              </button>
              <button type="button" onClick={handleCancel} className="cancel-button">
                Cancel
              </button>
            </div>
            {isEditing && (
              <div className="secondary-actions">
                <button type="button" onClick={handleDelete} className="delete-button">
                  Delete Draft
                </button>
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Confirmation Dialog for Delete */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        title="Delete Draft"
        message="Are you sure you want to delete this draft expense report? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonStyle="danger"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />

      {/* Notification Dialog */}
      <NotificationDialog
        isOpen={showNotification}
        title={notification.title}
        message={notification.message}
        type={notification.type}
        onClose={() => setShowNotification(false)}
      />

      <Toast
        isVisible={showToastVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setShowToastVisible(false)}
      />
    </div>
  );
};

export default NewExpense;