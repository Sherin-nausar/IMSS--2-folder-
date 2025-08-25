// src/App.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import LoginPage from './components/LoginPage';
import CustomerRegistration from './components/CustomerRegistration';
import CustomerDetails from './components/CustomerDetails';
import UserManagement from './components/UserManagement';
import SecurityReports from './components/SMS';
import Dashboard from './components/Dashboard';
import api from './api';

const ProtectedRoute = ({ children, isAuthenticated }) => {
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const DashboardLayout = ({ children, onLogout }) => (
  <div className="d-flex" style={{ height: '100vh', overflow: 'hidden' }}>
    <Sidebar onLogout={onLogout} />
    <main className="flex-grow-1 overflow-auto p-4" style={{ background: '#f8f9fa' }}>
      {children}
    </main>
  </div>
);

const App = () => {
  const [users, setUsers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Wrap fetchUsers with useCallback to avoid dependency issues
  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/licenses'); // token sent automatically
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      if (error.response && error.response.status === 401) {
        handleLogout();
      }
    }
  }, []);

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    try {
      const response = await api.get('/customers'); // token sent automatically
      setCustomers(response.data);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      if (error.response && error.response.status === 401) {
        handleLogout();
      }
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      fetchUsers();
      fetchCustomers();
    }
  }, [fetchUsers, fetchCustomers]);

  const handleAddUser = async (userData) => {
    try {
      const response = await api.post('/licenses', userData); // token included automatically
      setUsers((prev) => [...prev, response.data.license]);
    } catch (error) {
      console.error('Failed to add user:', error);
      throw error;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage
                onLoginSuccess={() => {
                  setIsAuthenticated(true);
                  fetchUsers();
                }}
              />
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardLayout onLogout={handleLogout}>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/register"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardLayout onLogout={handleLogout}>
                <CustomerRegistration onRegister={() => fetchCustomers()} />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/directory"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardLayout onLogout={handleLogout}>
                <CustomerDetails customers={customers} onRefresh={fetchCustomers} />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/management"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardLayout onLogout={handleLogout}>
                <UserManagement users={users} />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/reports"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <DashboardLayout onLogout={handleLogout}>
                <SecurityReports />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
