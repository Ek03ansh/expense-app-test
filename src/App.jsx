import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import SignIn from './components/SignIn';
import Dashboard from './components/Dashboard';
import NewExpense from './components/NewExpense';
import SpendingInsights from './components/SpendingInsights';
import Admin from './components/Admin';
import { initializeAppData } from './utils/dataInitializer';
import './App.css';

function App() {
  useEffect(() => {
    initializeAppData();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/new-expense" element={<NewExpense />} />
            <Route path="/edit-expense/:id" element={<NewExpense />} />
            <Route path="/insights" element={<SpendingInsights />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;