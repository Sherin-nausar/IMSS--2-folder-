// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState({
    totalLicenses: 1247,
    activeLicenses: 892,
    expiringSoon: 23,
    revenue: 45678
  });

  const [recentActivities] = useState([
    { id: 1, action: 'License Renewed', user: 'John Doe', time: '2 hours ago', type: 'success' },
    { id: 2, action: 'New License Request', user: 'Jane Smith', time: '4 hours ago', type: 'info' },
    { id: 3, action: 'License Expired', user: 'Mike Johnson', time: '6 hours ago', type: 'warning' },
    { id: 4, action: 'Payment Received', user: 'Sarah Wilson', time: '8 hours ago', type: 'success' },
  ]);

  const [quickActions] = useState([
    { title: 'Issue New License', icon: '📄', color: 'primary' },
    { title: 'Renew License', icon: '🔄', color: 'success' },
    { title: 'Generate Report', icon: '📊', color: 'info' },
    { title: 'Manage Users', icon: '👥', color: 'warning' },
  ]);

  return (
    <div className="dashboard-container">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <span className="title-icon">📊</span>
            License Management Dashboard
          </h1>
          <p className="dashboard-subtitle">Monitor and manage your license operations</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary">
            <span className="btn-icon">➕</span>
            New License
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3 className="stat-number">{stats.totalLicenses.toLocaleString()}</h3>
            <p className="stat-label">Total Licenses</p>
            <span className="stat-trend positive">+12% from last month</span>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3 className="stat-number">{stats.activeLicenses.toLocaleString()}</h3>
            <p className="stat-label">Active Licenses</p>
            <span className="stat-trend positive">+8% from last month</span>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3 className="stat-number">{stats.expiringSoon}</h3>
            <p className="stat-label">Expiring Soon</p>
            <span className="stat-trend negative">+3 from last week</span>
          </div>
        </div>

        <div className="stat-card info">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3 className="stat-number">${stats.revenue.toLocaleString()}</h3>
            <p className="stat-label">Monthly Revenue</p>
            <span className="stat-trend positive">+15% from last month</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Quick Actions */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
            <span className="card-subtitle">Frequently used operations</span>
          </div>
          <div className="quick-actions-grid">
            {quickActions.map((action, index) => (
              <button key={index} className={`quick-action-btn ${action.color}`}>
                <div className="action-icon">{action.icon}</div>
                <span className="action-title">{action.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Recent Activities</h3>
            <span className="card-subtitle">Latest system activities</span>
          </div>
          <div className="activities-list">
            {recentActivities.map((activity) => (
              <div key={activity.id} className={`activity-item ${activity.type}`}>
                <div className="activity-indicator"></div>
                <div className="activity-content">
                  <div className="activity-main">
                    <span className="activity-action">{activity.action}</span>
                    <span className="activity-user">by {activity.user}</span>
                  </div>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn">View All Activities</button>
        </div>

        {/* License Status Chart */}
        <div className="dashboard-card chart-card">
          <div className="card-header">
            <h3 className="card-title">License Distribution</h3>
            <span className="card-subtitle">Current license status breakdown</span>
          </div>
          <div className="chart-container">
            <div className="chart-placeholder">
              <div className="chart-visual">
                <div className="chart-segment active" style={{width: '60%'}}>
                  <span>Active (60%)</span>
                </div>
                <div className="chart-segment pending" style={{width: '25%'}}>
                  <span>Pending (25%)</span>
                </div>
                <div className="chart-segment expired" style={{width: '15%'}}>
                  <span>Expired (15%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="dashboard-card">
          <div className="card-header">
            <h3 className="card-title">System Status</h3>
            <span className="card-subtitle">Current system health</span>
          </div>
          <div className="status-list">
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span className="status-label">Database Connection</span>
              <span className="status-value">Online</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span className="status-label">API Services</span>
              <span className="status-value">Running</span>
            </div>
            <div className="status-item">
              <div className="status-indicator warning"></div>
              <span className="status-label">Background Jobs</span>
              <span className="status-value">2 Pending</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span className="status-label">Storage</span>
              <span className="status-value">85% Used</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
