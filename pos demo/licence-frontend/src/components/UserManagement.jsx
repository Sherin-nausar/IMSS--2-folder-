import React, { useState, useEffect } from 'react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'manager',
    pagePermissions: {
      customerRegistration: {
        add: false,
        edit: false,
        view: false,
        update: false,
        delete: false
      },
      customerDetails: {
        add: false,
        edit: false,
        view: false,
        update: false,
        delete: false
      },
      sms: {
        add: false,
        edit: false,
        view: false,
        update: false,
        delete: false
      }
    }
  });

  // API base URL - adjust this to match your backend URL
  const API_BASE_URL = 'http://127.0.0.1:8001/api';

  // Get auth token from localStorage (assuming you have JWT auth)
  const getAuthToken = () => {
    return localStorage.getItem('token') || '';
  };

  // API service functions
  const apiService = {
    // Fetch all users
    fetchUsers: async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
            'Accept': 'application/json',
          },
        });
        
        if (!response.ok) {
          // Check if response is HTML (error page)
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('text/html')) {
            throw new Error(`Server error (${response.status}): Please check if the backend server is running`);
          }
          
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch users');
        }
        
        const data = await response.json();
        return data.data || [];
      } catch (error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('Cannot connect to server. Please check if the backend server is running on http://127.0.0.1:8001');
        }
        console.error('Error fetching users:', error);
        throw error;
      }
    },

    // Create new user
    createUser: async (userData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            name: userData.name,
            email: userData.email,
            role: userData.role,
            page_permissions: userData.pagePermissions,
          }),
        });
        
        if (!response.ok) {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('text/html')) {
            throw new Error(`Server error (${response.status}): Please check if the backend server is running`);
          }
          
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to create user');
        }
        
        const data = await response.json();
        return data.data;
      } catch (error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('Cannot connect to server. Please check if the backend server is running on http://127.0.0.1:8001');
        }
        console.error('Error creating user:', error);
        throw error;
      }
    },

    // Update user
    updateUser: async (userId, userData) => {
      try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
          },
          body: JSON.stringify({
            name: userData.name,
            email: userData.email,
            role: userData.role,
            page_permissions: userData.pagePermissions,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to update user');
        }
        
        const data = await response.json();
        return data.data;
      } catch (error) {
        console.error('Error updating user:', error);
        throw error;
      }
    },

    // Delete user
    deleteUser: async (userId) => {
      try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
          },
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete user');
        }
        
        return true;
      } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
      }
    }
  };

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const fetchedUsers = await apiService.fetchUsers();
      
      // Transform the data to match frontend structure
      const transformedUsers = fetchedUsers.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        pagePermissions: user.page_permissions || {
          customerRegistration: { add: false, edit: false, view: false, update: false, delete: false },
          customerDetails: { add: false, edit: false, view: false, update: false, delete: false },
          sms: { add: false, edit: false, view: false, update: false, delete: false }
        }
      }));
      
      setUsers(transformedUsers);
    } catch (error) {
      setError('Failed to load users. Please try again.');
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'admin', label: 'Admin' },
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'accountant', label: 'Accountant' }
  ];

  const pages = [
    { key: 'customerRegistration', label: 'Customer Registration' },
    { key: 'customerDetails', label: 'Customer Details' },
    { key: 'sms', label: 'SMS Page' }
  ];

  const permissions = [
    { key: 'add', label: 'Add' },
    { key: 'edit', label: 'Edit' },
    { key: 'view', label: 'View' },
    { key: 'update', label: 'Update' },
    { key: 'delete', label: 'Delete' }
  ];

  // Auto-grant all permissions for admin role
  useEffect(() => {
    if (formData.role === 'admin') {
      const allPermissions = {};
      pages.forEach(page => {
        allPermissions[page.key] = {
          add: true,
          edit: true,
          view: true,
          update: true,
          delete: true
        };
      });
      
      setFormData(prev => ({
        ...prev,
        pagePermissions: allPermissions
      }));
    }
  }, [formData.role]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePermissionChange = (pageKey, permissionKey) => {
    // Don't allow unchecking permissions for admin
    if (formData.role === 'admin') return;
    
    setFormData(prev => ({
      ...prev,
      pagePermissions: {
        ...prev.pagePermissions,
        [pageKey]: {
          ...prev.pagePermissions[pageKey],
          [permissionKey]: !prev.pagePermissions[pageKey][permissionKey]
        }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      if (editingUser !== null) {
        // Update existing user
        const updatedUser = await apiService.updateUser(editingUser.id, formData);
        
        // Update local state
        setUsers(users.map(user => 
          user.id === editingUser.id 
            ? { 
                ...updatedUser, 
                pagePermissions: updatedUser.page_permissions || formData.pagePermissions 
              }
            : user
        ));
        
        setEditingUser(null);
      } else {
        // Add new user
        const newUser = await apiService.createUser(formData);
        
        // Add to local state
        const transformedUser = {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          pagePermissions: newUser.page_permissions || formData.pagePermissions
        };
        
        setUsers([...users, transformedUser]);
      }
      
      resetForm();
    } catch (error) {
      setError(error.message || 'Failed to save user. Please try again.');
      console.error('Error saving user:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      role: 'manager',
      pagePermissions: {
        customerRegistration: {
          add: false,
          edit: false,
          view: false,
          update: false,
          delete: false
        },
        customerDetails: {
          add: false,
          edit: false,
          view: false,
          update: false,
          delete: false
        },
        sms: {
          add: false,
          edit: false,
          view: false,
          update: false,
          delete: false
        }
      }
    });
    setShowAddForm(false);
    setEditingUser(null);
  };

  const handleEdit = (index) => {
    const user = users[index];
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      pagePermissions: user.pagePermissions
    });
    setShowAddForm(true);
  };

  const handleDelete = async (index) => {
    const user = users[index];
    
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        setLoading(true);
        setError('');
        
        await apiService.deleteUser(user.id);
        
        // Remove from local state
        setUsers(users.filter((_, i) => i !== index));
      } catch (error) {
        setError(error.message || 'Failed to delete user. Please try again.');
        console.error('Error deleting user:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const getTotalPermissions = (pagePermissions) => {
    let total = 0;
    Object.values(pagePermissions).forEach(pagePerms => {
      total += Object.values(pagePerms).filter(Boolean).length;
    });
    return total;
  };

  return (
    <>
      <style>{`
        html, body, #root {
          margin: 0;
          padding: 0;
          height: 100%;
          width: 100%;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #fff5f5;
        }

        .page {
          min-height: 100vh;
          width: 100%;
          background: linear-gradient(to bottom right, #fff0f0, #ffe6e6);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 2rem 1rem;
          box-sizing: border-box;
        }

        .card {
          background-color: #ffffff;
          border-radius: 16px;
          padding: 2rem;
          width: 100%;
          box-shadow: 0 12px 30px rgba(255, 0, 0, 0.2);
          box-sizing: border-box;
        }

        h2 {
          color: #FF0000;
          font-weight: 700;
          font-size: 2rem;
          margin-bottom: 1.5rem;
          text-align: center;
        }

        .header-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .total-users {
          color: #FF0000;
          font-weight: 600;
          font-size: 1.1rem;
        }

        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .btn-primary {
          background-color: #FF0000;
          color: white;
        }

        .btn-primary:hover {
          background-color: #cc0000;
        }

        .btn-secondary {
          background-color: #6c757d;
          color: white;
          margin-left: 10px;
        }

        .btn-secondary:hover {
          background-color: #5a6268;
        }

        .btn-danger {
          background-color: #dc3545;
          color: white;
          margin-right: 5px;
        }

        .btn-danger:hover {
          background-color: #c82333;
        }

        .btn-warning {
          background-color: #ffc107;
          color: #212529;
        }

        .btn-warning:hover {
          background-color: #e0a800;
        }

        .form-container {
          background-color: #f8f9fa;
          padding: 2rem;
          border-radius: 12px;
          margin-bottom: 2rem;
          border: 2px solid #FF0000;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        label {
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #FF0000;
        }

        input, select {
          padding: 10px;
          border: 2px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
          transition: border-color 0.3s ease;
        }

        input:focus, select:focus {
          outline: none;
          border-color: #FF0000;
        }

        .permissions-container {
          background-color: white;
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid #ddd;
        }

        .page-permission-section {
          margin-bottom: 2rem;
          padding: 1rem;
          background-color: #f8f9fa;
          border-radius: 8px;
          color: #FF0000;
          border-left: 4px solid #FF0000;
        }

        .page-permission-section:last-child {
          margin-bottom: 0;
        }

        .page-title {
          color: #FF0000;
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 1rem 0;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #dee2e6;
        }

        .permissions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .permission-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .permission-item input[type="checkbox"] {
          width: auto;
          margin: 0;
        }

        .permission-item.disabled {
          opacity: 0.6;
          pointer-events: none;
        }

        .page-permissions-row {
          margin-bottom: 0.5rem;
        }

        .page-name {
          font-weight: 600;
          font-size: 11px;
          color: #FF0000;
          margin-bottom: 2px;
        }

        .page-perms {
          display: flex;
          flex-wrap: wrap;
          gap: 2px;
        }

        .table-wrapper {
          overflow-x: auto;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          background-color: #ffffff;
          border-radius: 12px;
          overflow: hidden;
        }

        thead tr {
          background-color: #FF0000;
        }

        th {
          color: #ffffff;
          padding: 15px;
          font-weight: 700;
          text-align: left;
          font-size: 14px;
        }

        tbody tr:nth-child(even) {
          background-color: #fff5f5;
        }

        tbody tr:hover {
          background-color: #ffe6e6;
        }

        td {
          padding: 15px;
          font-size: 14px;
          color: #333;
          border-bottom: 1px solid #eee;
        }

        .role-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .role-admin {
          background-color: #FF0000;
          color: white;
        }

        .role-super_admin {
          background-color: #6f42c1;
          color: white;
        }

        .role-manager {
          background-color: #007bff;
          color: white;
        }

        .role-accountant {
          background-color: #28a745;
          color: white;
        }

        .permissions-display {
          font-size: 12px;
        }

        .permission-badge {
          display: inline-block;
          background-color: #e9ecef;
          color: #495057;
          padding: 2px 6px;
          border-radius: 4px;
          margin: 1px;
          font-size: 10px;
        }

        .no-users-text {
          text-align: center;
          font-size: 1.3rem;
          color: #666;
          padding: 3rem;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .permissions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .header-actions {
            flex-direction: column;
            gap: 1rem;
          }
        }
      `}</style>

      <div className="page">
        <div className="card">
          <h2>User Management</h2>
          
          <div className="header-actions">
            <div>
              <span style={{ color: '#666', fontSize: '14px' }}>
                Total Users: {users.length}
              </span>
              {loading && (
                <span style={{ color: '#800000', fontSize: '14px', marginLeft: '10px' }}>
                  Loading...
                </span>
              )}
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddForm(!showAddForm)}
              disabled={loading}
            >
              {showAddForm ? 'Cancel' : 'Add New User'}
            </button>
          </div>

          {error && (
            <div style={{
              backgroundColor: '#f8d7da',
              color: '#721c24',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '1rem',
              border: '1px solid #f5c6cb'
            }}>
              {error}
            </div>
          )}

          {showAddForm && (
            <div className="form-container">
              <h3 style={{ color: '#800000', marginBottom: '1.5rem' }}>
                {editingUser !== null ? 'Edit User' : 'Add New User'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Full Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="role">Role *</label>
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                    >
                      {roles.map(role => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Page Permissions</label>
                  <div className="permissions-container">
                    {formData.role === 'admin' && (
                      <p style={{ color: '#800000', fontWeight: '600', margin: '0 0 1rem 0' }}>
                        Admin role has all permissions for all pages by default
                      </p>
                    )}
                    
                    {pages.map(page => (
                      <div key={page.key} className="page-permission-section">
                        <h4 className="page-title">{page.label}</h4>
                        <div className="permissions-grid">
                          {permissions.map(permission => (
                            <div 
                              key={`${page.key}-${permission.key}`} 
                              className={`permission-item ${formData.role === 'admin' ? 'disabled' : ''}`}
                            >
                              <input
                                type="checkbox"
                                id={`permission-${page.key}-${permission.key}`}
                                checked={formData.pagePermissions[page.key][permission.key]}
                                onChange={() => handlePermissionChange(page.key, permission.key)}
                                disabled={formData.role === 'admin'}
                              />
                              <label htmlFor={`permission-${page.key}-${permission.key}`} style={{ margin: 0, fontWeight: 'normal' }}>
                                {permission.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={resetForm} disabled={loading}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : (editingUser !== null ? 'Update User' : 'Add User')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {users.length === 0 ? (
            <p className="no-users-text">No users found. Click "Add New User" to get started.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Permissions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge role-${user.role}`}>
                          {roles.find(r => r.value === user.role)?.label}
                        </span>
                      </td>
                      <td>
                        <div className="permissions-display">
                          {pages.map(page => {
                            const pagePerms = user.pagePermissions[page.key];
                            const grantedPerms = Object.entries(pagePerms)
                              .filter(([_, granted]) => granted)
                              .map(([perm, _]) => perm);
                            
                            if (grantedPerms.length > 0) {
                              return (
                                <div key={page.key} className="page-permissions-row">
                                  <div className="page-name">{page.label}:</div>
                                  <div className="page-perms">
                                    {grantedPerms.map(perm => (
                                      <span key={`${page.key}-${perm}`} className="permission-badge">
                                        {permissions.find(p => p.key === perm)?.label}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })}
                          <div style={{ fontSize: '10px', color: '#666', marginTop: '4px' }}>
                            Total: {getTotalPermissions(user.pagePermissions)}/15 permissions
                          </div>
                        </div>
                      </td>
                      <td>
                        <button
                          className="btn btn-warning"
                          onClick={() => handleEdit(index)}
                          style={{ marginRight: '5px' }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(index)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserManagement;
