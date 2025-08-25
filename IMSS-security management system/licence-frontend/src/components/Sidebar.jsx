// src/components/Sidebar.jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
  };

  return (
    <div className="sidebar p-3 vh-100 d-flex flex-column">
      <h4 className="sidebar-title text-center mb-4">🔐 IMSS Admin</h4>
      <ul className="nav flex-column flex-grow-1">
        <li className="nav-item mb-3">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            end
          >
            <span role="img" aria-label="dashboard" className="nav-icon">🏠</span>Dashboard
          </NavLink>
        </li>
        <li className="nav-item mb-3">
          <NavLink
            to="/dashboard/register"
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            <span role="img" aria-label="user" className="nav-icon">👥</span> Customer Registration
          </NavLink>
        </li>
        <li className="nav-item mb-3">
          <NavLink
            to="/dashboard/directory"
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            <span role="img" aria-label="folder" className="nav-icon">📁</span> Customer Details
          </NavLink>
        </li>
        <li className="nav-item mb-3">
          <NavLink
            to="/dashboard/management"
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            <span role="img" aria-label="manage" className="nav-icon">🛠️</span> User Management
          </NavLink>
        </li>
        <li className="nav-item mb-3">
          <NavLink
            to="/dashboard/reports"
            className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
          >
            <span role="img" aria-label="sms" className="nav-icon">💬</span> SMS
          </NavLink>
        </li>
      </ul>
      <div className="sidebar-footer mt-auto text-center">
        <button 
          onClick={handleLogout}
          className="btn btn-outline-danger btn-sm w-100 mb-2"
        >
          <span role="img" aria-label="logout" className="nav-icon">🚪</span> Logout
        </button>
        <small>© 2025 IMSS Admin</small>
      </div>
    </div>
  );
};

export default Sidebar;
