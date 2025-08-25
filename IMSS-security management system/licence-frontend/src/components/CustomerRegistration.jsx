import React, { useState, useEffect } from "react";
import api from "../api";

const CustomerRegistration = () => {
  const [formData, setFormData] = useState({
    shopName: "",
    ownerName: "",
    phone: "+94",
    domain: "",
    licenseKey: "",
    activatedDate: "",
    expiredDate: "",
    remainingDays: "",
    maxUsers: "",
    status: "Active",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (formData.expiredDate) {
      const currentDate = new Date();
      const expiredDate = new Date(formData.expiredDate);
      
      // Reset time to start of day for accurate day calculation
      currentDate.setHours(0, 0, 0, 0);
      expiredDate.setHours(0, 0, 0, 0);
      
      const diffTime = expiredDate - currentDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      setFormData((prev) => ({
        ...prev,
        remainingDays: diffDays > 0 ? diffDays : 0,
      }));
    }
  }, [formData.expiredDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number to ensure +94 prefix
    if (name === 'phone') {
      // If user tries to delete +94, restore it
      if (!value.startsWith('+94')) {
        const numericPart = value.replace(/\D/g, ''); // Remove all non-digits
        const newValue = '+94' + (numericPart.startsWith('94') ? numericPart.substring(2) : numericPart);
        setFormData((prev) => ({ ...prev, [name]: newValue }));
        return;
      }
    }
    
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateKey = () => {
    const key = "KEY-" + Math.random().toString(36).substr(2, 10).toUpperCase();
    setFormData((prev) => ({ ...prev, licenseKey: key }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Register customer
      await api.post("/customers", formData);

      // Compose SMS message
      const smsMessage = `Hello ${formData.ownerName}, your shop "${formData.shopName}" is registered successfully. License key: ${formData.licenseKey}. Expiry date: ${formData.expiredDate}.`;

      // Send SMS
      await api.post("/send-sms", {
        phone: formData.phone,
        message: smsMessage,
      });

      setMessage({ type: "success", text: "Customer registered and SMS sent successfully!" });

      // Reset form
      setFormData({
        shopName: "",
        ownerName: "",
        phone: "",
        domain: "",
        licenseKey: "",
        activatedDate: "",
        expiredDate: "",
        remainingDays: "",
        maxUsers: "",
        status: "Active",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to register customer or send SMS.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }
        html, body, #root {
          margin: 0; padding: 0; height: 100%; width: 100%;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(to right, #fff0f3, #ffe5ec);
          overflow: hidden;
        }
        .form-card {
          max-width: 900px;
          max-height: 100vh;
          margin: auto;
          background: white;
          border-radius: 1rem;
          padding: 2rem 3rem;
          box-shadow: 0 10px 30px rgba(255, 0, 0, 0.2);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: fixed;
          inset: 0;
        }
        h2 {
          text-align: center;
          color: #FF0000;
          font-weight: 700;
          margin-bottom: 1.5rem;
        }
        form {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.25rem 2rem;
        }
        label {
          font-weight: 600;
          color: #cc0000;
          margin-bottom: 0.25rem;
          display: block;
        }
        input, select {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.375rem;
          border: 1px solid #ccc;
          font-size: 1rem;
          color: #333;
          background: #fff;
          transition: border-color 0.3s ease;
        }
        input:focus, select:focus {
          border-color: #FF0000;
          outline: none;
          box-shadow: 0 0 5px rgba(255,0,0,0.4);
        }
        input::placeholder {
          color: #999;
        }
        .input-group {
          display: flex;
        }
        .input-group input {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
          flex-grow: 1;
          border-right: none;
        }
        .input-group button {
          background-color: #FF0000;
          border: none;
          color: white;
          font-weight: 600;
          padding: 0 1.2rem;
          cursor: pointer;
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
          transition: background-color 0.3s ease;
        }
        .input-group button:hover {
          background-color: #cc0000;
        }
        .submit-button {
          grid-column: 1 / -1;
          justify-self: center;
          padding: 0.7rem 3rem;
          font-weight: 700;
          font-size: 1.1rem;
          background-color: #FF0000;
          border: none;
          border-radius: 0.5rem;
          color: white;
          cursor: pointer;
          transition: background-color 0.3s ease;
          margin-top: 1rem;
        }
        .submit-button:disabled {
          background-color: #ff6666;
          cursor: not-allowed;
        }
        .submit-button:hover:not(:disabled) {
          background-color: #cc0000;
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
        @media (max-width: 600px) {
          .form-card {
            padding: 1.5rem 2rem;
          }
        }
      `}</style>

      <div className="form-card" role="form">
        <h2>Customer Registration</h2>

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

        <form onSubmit={handleSubmit} noValidate>
          {/* Shop Name */}
          <div>
            <label htmlFor="shopName">Shop Name</label>
            <input
              type="text"
              id="shopName"
              name="shopName"
              value={formData.shopName}
              onChange={handleChange}
              required
              placeholder="Shop or organization name"
            />
          </div>

          {/* Owner Name */}
          <div>
            <label htmlFor="ownerName">Owner Name</label>
            <input
              type="text"
              id="ownerName"
              name="ownerName"
              value={formData.ownerName}
              onChange={handleChange}
              required
              placeholder="Owner's full name"
            />
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="+94771234567"
              pattern="^\+94[0-9]{9}$"
              title="Please enter a valid Sri Lankan phone number starting with +94"
            />
          </div>

          {/* Domain */}
          <div>
            <label htmlFor="domain">Domain / System Name</label>
            <input
              type="text"
              id="domain"
              name="domain"
              value={formData.domain}
              onChange={handleChange}
              required
              placeholder="e.g., example.com"
            />
          </div>

          {/* License Key */}
          <div>
            <label htmlFor="licenseKey">License Key</label>
            <div className="input-group">
              <input
                type="text"
                id="licenseKey"
                name="licenseKey"
                value={formData.licenseKey}
                onChange={handleChange}
                placeholder="Enter or generate license key"
              />
              <button
                type="button"
                onClick={handleGenerateKey}
                aria-label="Generate License Key"
              >
                Generate
              </button>
            </div>
          </div>

          {/* Activated Date */}
          <div>
            <label htmlFor="activatedDate">Activated Date</label>
            <input
              type="date"
              id="activatedDate"
              name="activatedDate"
              value={formData.activatedDate}
              onChange={handleChange}
              required
            />
          </div>

          {/* Expired Date */}
          <div>
            <label htmlFor="expiredDate">Expired Date</label>
            <input
              type="date"
              id="expiredDate"
              name="expiredDate"
              value={formData.expiredDate}
              onChange={handleChange}
              required
            />
          </div>

          {/* Remaining Days */}
          <div>
            <label htmlFor="remainingDays">Remaining Days</label>
            <input
              type="text"
              id="remainingDays"
              name="remainingDays"
              value={formData.remainingDays}
              readOnly
              placeholder="Auto-calculated"
              aria-readonly="true"
            />
          </div>

          {/* Max Users */}
          <div>
            <label htmlFor="maxUsers">Max Users</label>
            <input
              type="number"
              id="maxUsers"
              name="maxUsers"
              value={formData.maxUsers}
              onChange={handleChange}
              required
              min="1"
              placeholder="Allowed users/devices"
            />
          </div>

          {/* Status */}
          <div>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Active">Active</option>
              <option value="Deactive">Deactive</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          {/* Submit */}
          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </>
  );
};

export default CustomerRegistration;
