import React, { useState } from 'react';
import ReceiptUpload from './ReceiptUpload';

const ExpenseItem = ({
    item,
    index,
    onUpdate,
    onRemove,
    isEditing,
    onEdit,
    onSave,
    isReceiptRequired,
    categories
}) => {
    const [localItem, setLocalItem] = useState({ ...item });

    // Update local state when item changes or when entering edit mode, 
    // but we want to drive the form from the parent's state usually if we want to save purely on "Save".
    // However, for this refactor, let's keep it simple:
    // The parent passes `item` which is the source of truth.
    // In edit mode, we can either update parent immediately (like before) or use local state.
    // The previous implementation updated parent immediately using handleItemChange. 
    // Let's stick to that pattern to minimize regression risk, but strictly speaking "Save" usually implies "Commit".
    // Given the previous code didn't have a "Save Item" button (only Submit Report), 
    // let's assume "Save" here just means "Exit Edit Mode".

    const handleChange = (field, value) => {
        onUpdate(item.id, field, value);
    };

    if (!isEditing) {
        return (
            <div className="expense-item-read">
                <div className="item-summary-row">
                    <div className="item-col date">
                        <span className="label">Date</span>
                        <span className="value">{item.date}</span>
                    </div>
                    <div className="item-col category">
                        <span className="label">Category</span>
                        <span className="value">
                            {item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1) : '-'}
                        </span>
                    </div>
                    <div className="item-col description">
                        <span className="label">Description</span>
                        <span className="value">{item.description || '-'}</span>
                    </div>
                    <div className="item-col amount">
                        <span className="label">Amount</span>
                        <span className="value">${parseFloat(item.amount || 0).toFixed(2)}</span>
                    </div>
                    <div className="item-col receipt">
                        <span className="label">Receipt</span>
                        <span className="value">
                            {item.receipt ? '✅ Attached' : isReceiptRequired(item) ? '❌ Required' : 'Optional'}
                        </span>
                    </div>
                    <div className="item-actions">
                        <button type="button" onClick={onEdit} className="edit-icon-button" title="Edit Item">
                            ✏️
                        </button>
                        <button type="button" onClick={() => onRemove(item.id)} className="delete-icon-button" title="Remove Item">
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="expense-item edit-mode">
            <div className="item-header">
                <span className="item-number">Item {index + 1}</span>
                <div className="edit-actions">
                    <button type="button" onClick={onSave} className="save-item-button">
                        Done
                    </button>
                </div>
            </div>

            <div className="item-fields">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor={`category-${item.id}`}>Category: *</label>
                        <select
                            id={`category-${item.id}`}
                            value={item.category}
                            onChange={(e) => handleChange('category', e.target.value)}
                            required
                        >
                            <option value="">Select Category</option>
                            {(categories || []).map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor={`amount-${item.id}`}>Amount ($): *</label>
                        <input
                            id={`amount-${item.id}`}
                            type="number"
                            value={item.amount}
                            onChange={(e) => handleChange('amount', e.target.value)}
                            step="0.01"
                            min="0"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor={`date-${item.id}`}>Date: *</label>
                        <input
                            id={`date-${item.id}`}
                            type="date"
                            value={item.date}
                            onChange={(e) => handleChange('date', e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor={`description-${item.id}`}>Description:</label>
                    <input
                        id={`description-${item.id}`}
                        type="text"
                        value={item.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Optional description"
                    />
                </div>

                <div className="form-group">
                    <label>Receipt:</label>
                    <ReceiptUpload
                        receipt={item.receipt}
                        onReceiptChange={(receipt) => handleChange('receipt', receipt)}
                        required={isReceiptRequired(item)}
                        itemAmount={parseFloat(item.amount) || 0}
                    />
                </div>
            </div>
        </div>
    );
};

export default ExpenseItem;
