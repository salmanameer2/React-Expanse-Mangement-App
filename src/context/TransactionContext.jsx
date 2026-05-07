import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const TransactionContext = createContext();

const INITIAL_CATEGORIES = [
  { id: '1', name: 'Food', icon: 'Utensils', color: '#ef4444', type: 'expense', budget: 15000 },
  { id: '2', name: 'Rent', icon: 'Home', color: '#3b82f6', type: 'expense', budget: 45000 },
  { id: '3', name: 'Salary', icon: 'Wallet', color: '#10b981', type: 'income', budget: 0 },
  { id: '4', name: 'Bills', icon: 'Zap', color: '#f59e0b', type: 'expense', budget: 10000 },
  { id: '5', name: 'Shopping', icon: 'ShoppingBag', color: '#8b5cf6', type: 'expense', budget: 5000 },
];

export const TransactionProvider = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setCategories(INITIAL_CATEGORIES);
      setLoading(false);
      return;
    }

    const txKey = `expense_tracker_transactions_${user.email}`;
    const catKey = `expense_tracker_categories_${user.email}`;

    const savedTransactions = localStorage.getItem(txKey);
    const savedCategories = localStorage.getItem(catKey);

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    } else {
      // Start with nill entries for fresh account
      setTransactions([]);
    }

    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    } else {
      setCategories(INITIAL_CATEGORIES);
    }
    
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!loading && user) {
      const txKey = `expense_tracker_transactions_${user.email}`;
      const catKey = `expense_tracker_categories_${user.email}`;
      localStorage.setItem(txKey, JSON.stringify(transactions));
      localStorage.setItem(catKey, JSON.stringify(categories));
    }
  }, [transactions, categories, loading, user]);

  const addTransaction = (transaction) => {
    setTransactions((prev) => [{ ...transaction, id: Date.now().toString() }, ...prev]);
  };

  const updateTransaction = (id, updatedData) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedData } : t))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const addCategory = (category) => {
    setCategories((prev) => [...prev, { ...category, id: Date.now().toString() }]);
  };

  const updateCategory = (id, updatedData) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updatedData } : c))
    );
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        categories,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        deleteCategory,
        loading,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
};
