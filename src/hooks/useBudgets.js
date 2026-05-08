import { useState, useCallback } from 'react';

const STORAGE_KEY = 'categoryBudgets';

export const DEFAULT_CATEGORIES = [
  { id: 'accommodation', name: 'Accommodation', monthlyLimit: 500 },
  { id: 'transport', name: 'Transportation', monthlyLimit: 300 },
  { id: 'meals', name: 'Meals & Entertainment', monthlyLimit: 200 },
  { id: 'office', name: 'Office Supplies', monthlyLimit: 150 },
  { id: 'conference', name: 'Conference/Training', monthlyLimit: 500 },
  { id: 'other', name: 'Other', monthlyLimit: 100 },
];

const loadCategories = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore parse errors
  }
  return DEFAULT_CATEGORIES;
};

const persist = (updated) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const useBudgets = () => {
  const [categories, setCategories] = useState(loadCategories);

  const updateBudgetLimit = useCallback((id, limit) => {
    setCategories(prev => {
      const updated = prev.map(c =>
        c.id === id ? { ...c, monthlyLimit: parseFloat(limit) || 0 } : c
      );
      persist(updated);
      return updated;
    });
  }, []);

  const addCategory = useCallback((name, monthlyLimit = 0) => {
    const id = 'custom_' + Date.now();
    setCategories(prev => {
      const updated = [...prev, { id, name, monthlyLimit: parseFloat(monthlyLimit) || 0, isCustom: true }];
      persist(updated);
      return updated;
    });
  }, []);

  const removeCategory = useCallback((id) => {
    setCategories(prev => {
      const updated = prev.filter(c => !(c.id === id && c.isCustom));
      persist(updated);
      return updated;
    });
  }, []);

  const refreshCategories = useCallback(() => {
    setCategories(loadCategories());
  }, []);

  return { categories, updateBudgetLimit, addCategory, removeCategory, refreshCategories };
};
