import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './SignIn.css';

const SignIn = () => {
  const { user, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (signIn(email, password)) {
      // Navigation will happen automatically due to user state change
    } else {
      setError('Invalid credentials. Please use the demo credentials provided.');
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@company.com');
    setPassword('demo123');
    setError('');
  };

  return (
    <div className="signin-container">
      <div className="signin-card">
        <h1>Employee Intranet</h1>
        <h2>Sign In</h2>

        <form onSubmit={handleSubmit} className="signin-form">
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="signin-button">
            Sign In
          </button>
        </form>
        
        {error && <div className="error">{error}</div>}

        <div className="demo-credentials">
          <div className="demo-info">
            <p><strong>Demo Credentials:</strong></p>
            <p>Username: demo@company.com</p>
            <p>Password: demo123</p>
          </div>
          <button 
            type="button" 
            onClick={fillDemoCredentials}
            className="demo-fill-button"
          >
            Use Demo Credentials
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignIn;