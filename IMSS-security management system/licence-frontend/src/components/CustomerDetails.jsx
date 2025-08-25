import React, { useState, useEffect } from "react";
import api from "../api";

const CustomerDetails = ({ customers: initialCustomers, onRefresh }) => {
  // Local state copy of customers to allow UI updates
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    setCustomers(initialCustomers || []);
  }, [initialCustomers]);

  // Handler for Activate button
  const handleActivate = async (customer) => {
    setLoading(true);
    setMessage({ type: "", text: "" });
    
    try {
      await api.patch(`/customers/${customer.id}/status`, { status: "Active" });
      
      // Update status to Active in local state
      setCustomers((prevCustomers) =>
        prevCustomers.map((c) =>
          c.id === customer.id ? { ...c, status: "Active" } : c
        )
      );
      
      setMessage({ type: "success", text: `License activated for ${customer.shop_name}` });
      if (onRefresh) onRefresh();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to activate license" });
      console.error("Activate error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handler for Deactivate button
  const handleDeactivate = async (customer) => {
    setLoading(true);
    setMessage({ type: "", text: "" });
    
    try {
      await api.patch(`/customers/${customer.id}/status`, { status: "Deactive" });
      
      // Update status to Deactive in local state
      setCustomers((prevCustomers) =>
        prevCustomers.map((c) =>
          c.id === customer.id ? { ...c, status: "Deactive" } : c
        )
      );
      
      setMessage({ type: "success", text: `License deactivated for ${customer.shop_name}` });
      if (onRefresh) onRefresh();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to deactivate license" });
      console.error("Deactivate error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handler for View button (now inline editing)
  const handleView = (customer) => {
    setEditingCustomer(customer.id);
    setEditFormData({
      shop_name: customer.shop_name,
      owner_name: customer.owner_name,
      phone: customer.phone,
      domain: customer.domain,
      license_key: customer.license_key,
      activated_date: customer.activated_date,
      expired_date: customer.expired_date,
      max_users: customer.max_users,
      status: customer.status
    });
  };

  // Handler for Update button (save inline edits)
  const handleUpdate = async (customerId) => {
    setLoading(true);
    setMessage({ type: "", text: "" });
    
    try {
      // Map frontend field names to backend expected names
      const updateData = {
        shopName: editFormData.shop_name,
        ownerName: editFormData.owner_name,
        phone: editFormData.phone,
        domain: editFormData.domain,
        licenseKey: editFormData.license_key,
        activatedDate: editFormData.activated_date,
        expiredDate: editFormData.expired_date,
        maxUsers: parseInt(editFormData.max_users),
        status: editFormData.status
      };

      await api.put(`/customers/${customerId}`, updateData);
      
      // Update local state
      setCustomers(prevCustomers =>
        prevCustomers.map(c =>
          c.id === customerId ? { ...c, ...editFormData } : c
        )
      );
      
      setEditingCustomer(null);
      setEditFormData({});
      setMessage({ type: "success", text: "Customer updated successfully" });
      if (onRefresh) onRefresh();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update customer" });
      console.error("Update error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingCustomer(null);
    setEditFormData({});
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handler for Delete button
  const handleDelete = async (customer) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete customer "${customer.shop_name}"? This action cannot be undone.`
    );
    
    if (!confirmDelete) return;
    
    setLoading(true);
    setMessage({ type: "", text: "" });
    
    try {
      await api.delete(`/customers/${customer.id}`);
      
      // Remove from local state
      setCustomers(prevCustomers =>
        prevCustomers.filter(c => c.id !== customer.id)
      );
      
      setMessage({ type: "success", text: `Customer "${customer.shop_name}" deleted successfully` });
      if (onRefresh) onRefresh();
    } catch (error) {
      setMessage({ type: "error", text: "Failed to delete customer" });
      console.error("Delete error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        html, body, #root {
          margin: 0; padding: 0;
          height: 100%;
          width: 100%;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          overflow: hidden;
        }

        .user-directory-container {
          height: 100vh;
          width: 100%;
          background: linear-gradient(135deg, #fff0f3, #ffe5ec);
          display: flex;
          justify-content: center;
          padding: 1rem 2rem;
          box-sizing: border-box;
          overflow: hidden;
        }

        .card {
          background-color: #ffffff;
          border-radius: 16px;
          padding: 1.5rem;
          width: 100%;
          max-width: 1200px;
          max-height: 90vh;
          box-shadow: 0 12px 30px rgba(255, 0, 0, 0.2);
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
        }

        h2 {
          color: #FF0000;
          font-weight: 700;
          font-size: 2rem;
          margin-bottom: 1rem;
          text-align: center;
          flex-shrink: 0;
        }

        .no-users-text {
          text-align: center;
          font-size: 1.3rem;
          color: #6c757d;
          flex-shrink: 0;
        }

        .table-wrapper {
          flex-grow: 1;
          overflow-x: auto;
          overflow-y: auto;
          max-height: calc(90vh - 100px);
          border-radius: 12px;
          box-shadow: inset 0 0 10px rgba(255, 0, 0, 0.1);
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          min-width: 1100px;
          table-layout: fixed;
          word-break: break-word;
          white-space: normal;
        }

        thead tr {
          background-color: #FF0000;
        }

        th {
          color: white;
          padding: 12px 10px;
          text-align: left;
          font-weight: 700;
          position: sticky;
          top: 0;
          background: #FF0000;
          z-index: 1;
          white-space: normal;
          word-break: break-word;
        }

        tbody tr:nth-child(even) {
          background-color: #f8f9fa;
        }

        td {
          padding: 12px 10px;
          color: #212529;
          border-bottom: 1px solid #dee2e6;
          white-space: normal;
          word-break: break-word;
          max-width: 150px;
          vertical-align: middle;
        }

        a.link {
          color: #FF0000;
          font-weight: 600;
          text-decoration: underline;
          word-break: break-word;
        }

        .action-buttons {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
        }

        .btn {
          cursor: pointer;
          padding: 4px 8px;
          font-size: 12px;
          border-radius: 4px;
          border: none;
          font-weight: 600;
          color: white;
          transition: background-color 0.3s ease;
          white-space: nowrap;
        }

        .btn-activate {
          background-color: #28a745;
        }
        .btn-activate:hover {
          background-color: #218838;
        }

        .btn-deactivate {
          background-color: #dc3545;
        }
        .btn-deactivate:hover {
          background-color: #c82333;
        }

        .btn-view {
          background-color: #007bff;
        }
        .btn-view:hover {
          background-color: #0069d9;
        }

        .btn-update {
          background-color: #ffc107;
          color: #212529;
        }
        .btn-update:hover {
          background-color: #e0a800;
          color: #212529;
        }

        .btn-delete {
          background-color: #dc3545;
        }
        .btn-delete:hover {
          background-color: #c82333;
        }

        .btn-save {
          background-color: #28a745;
        }
        .btn-save:hover {
          background-color: #218838;
        }

        .btn-cancel {
          background-color: #6c757d;
        }
        .btn-cancel:hover {
          background-color: #5a6268;
        }

        .edit-input {
          width: 100%;
          padding: 4px 6px;
          border: 1px solid #ccc;
          border-radius: 3px;
          font-size: 12px;
        }

        .edit-select {
          width: 100%;
          padding: 4px 6px;
          border: 1px solid #ccc;
          border-radius: 3px;
          font-size: 12px;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .message-success {
          background-color: #d4edda;
          color: #155724;
          padding: 10px;
          margin-bottom: 15px;
          border-radius: 5px;
          font-weight: 500;
          text-align: center;
        }

        .message-error {
          background-color: #f8d7da;
          color: #721c24;
          padding: 10px;
          margin-bottom: 15px;
          border-radius: 5px;
          font-weight: 500;
          text-align: center;
        }

        @media (max-width: 768px) {
          .card {
            padding: 1rem;
            max-width: 100%;
          }

          table {
            min-width: 900px;
          }
        }
      `}</style>

      <div className="user-directory-container">
        <div className="card">
          <h2>Customer Details</h2>

          {message.text && (
            <div
              className={
                message.type === "success" ? "message-success" : "message-error"
              }
              role="alert"
            >
              {message.text}
            </div>
          )}

          {customers.length === 0 ? (
            <p className="no-users-text">No customers registered yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Shop Name</th><th>Owner Name</th><th>Phone</th><th>Domain</th><th>License Key</th><th>Activated Date</th><th>Expired Date</th><th>Remaining Days</th><th>Max Users</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {customers.map((customer, i) => {
                    const isEditing = editingCustomer === customer.id;
                    return (
                      <tr key={customer.id || i}>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              className="edit-input"
                              value={editFormData.shop_name || ''}
                              onChange={(e) => handleInputChange('shop_name', e.target.value)}
                            />
                          ) : (
                            customer.shop_name
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              className="edit-input"
                              value={editFormData.owner_name || ''}
                              onChange={(e) => handleInputChange('owner_name', e.target.value)}
                            />
                          ) : (
                            customer.owner_name
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="tel"
                              className="edit-input"
                              value={editFormData.phone || ''}
                              onChange={(e) => handleInputChange('phone', e.target.value)}
                            />
                          ) : (
                            customer.phone
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              className="edit-input"
                              value={editFormData.domain || ''}
                              onChange={(e) => handleInputChange('domain', e.target.value)}
                            />
                          ) : (
                            <a
                              href={`https://${customer.domain}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link"
                            >
                              {customer.domain}
                            </a>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              className="edit-input"
                              value={editFormData.license_key || ''}
                              onChange={(e) => handleInputChange('license_key', e.target.value)}
                            />
                          ) : (
                            customer.license_key
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="date"
                              className="edit-input"
                              value={editFormData.activated_date || ''}
                              onChange={(e) => handleInputChange('activated_date', e.target.value)}
                            />
                          ) : (
                            customer.activated_date
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="date"
                              className="edit-input"
                              value={editFormData.expired_date || ''}
                              onChange={(e) => handleInputChange('expired_date', e.target.value)}
                            />
                          ) : (
                            customer.expired_date
                          )}
                        </td>
                        <td>{Math.floor(customer.remaining_days)}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="edit-input"
                              value={editFormData.max_users || ''}
                              onChange={(e) => handleInputChange('max_users', e.target.value)}
                              min="1"
                            />
                          ) : (
                            customer.max_users
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <select
                              className="edit-select"
                              value={editFormData.status || ''}
                              onChange={(e) => handleInputChange('status', e.target.value)}
                            >
                              <option value="Active">Active</option>
                              <option value="Deactive">Deactive</option>
                              <option value="Expired">Expired</option>
                            </select>
                          ) : (
                            <span
                              style={{
                                fontWeight: "600",
                                color:
                                  customer.status.toLowerCase() === "active"
                                    ? "#800000"
                                    : "#dc3545",
                              }}
                            >
                              {customer.status}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="action-buttons">
                            {isEditing ? (
                              <>
                                <button
                                  className="btn btn-save"
                                  onClick={() => handleUpdate(customer.id)}
                                  title="Save Changes"
                                  disabled={loading}
                                >
                                  Save
                                </button>
                                <button
                                  className="btn btn-cancel"
                                  onClick={handleCancelEdit}
                                  title="Cancel"
                                  disabled={loading}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  className="btn btn-activate"
                                  onClick={() => handleActivate(customer)}
                                  title="Activate"
                                  disabled={loading}
                                >
                                  Activate
                                </button>
                                <button
                                  className="btn btn-deactivate"
                                  onClick={() => handleDeactivate(customer)}
                                  title="Deactivate"
                                  disabled={loading}
                                >
                                  Deactivate
                                </button>
                                <button
                                  className="btn btn-view"
                                  onClick={() => handleView(customer)}
                                  title="Edit"
                                  disabled={loading}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-delete"
                                  onClick={() => handleDelete(customer)}
                                  title="Delete"
                                  disabled={loading}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CustomerDetails;
