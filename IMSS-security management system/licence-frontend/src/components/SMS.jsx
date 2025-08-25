import React, { useEffect, useState } from "react";
import api from "../api";
import "./SMS.css";

const SMS = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [fetchingCustomers, setFetchingCustomers] = useState(true);
  const [error, setError] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [sendingToId, setSendingToId] = useState(null); // which customer is sending SMS now
  const [selectedPhones, setSelectedPhones] = useState({}); // { customerId: phoneNumber }

  const templates = [
    {
      id: "official_expiry",
      name: "Official License Expiry Notice",
      message: `🔔 IMSS LICENSE NOTIFICATION\n\n📋 Dear {name},\n\nYour IMSS Security License is scheduled to expire on {expiry_date}.\n\n⚠️ IMPORTANT: To ensure uninterrupted service and maintain your security coverage, please renew your license before the expiry date.\n\n📞 Contact Support: +1-XXX-XXX-XXXX\n💻 Portal: www.imss-portal.com\n\nThank you for choosing IMSS.\n\n---\nIMSS Support Team`,
      isDefault: true,
    },
    {
      id: "reminder",
      name: "Friendly Reminder",
      message:
        "Dear {name}, your license key will expire on {expiry_date}. Please renew it soon to avoid service interruption.",
      isDefault: false,
    },
    {
      id: "urgent",
      name: "Urgent Renewal Notice",
      message:
        "URGENT: Hello {name}, your IMSS Security key expires on {expiry_date}. Immediate renewal required to maintain protection.",
      isDefault: false,
    },
  ];

  // Auto-select default template on mount
  useEffect(() => {
    const defaultTemplate = templates.find((t) => t.isDefault);
    if (defaultTemplate) {
      setSelectedTemplate(defaultTemplate.message);
      setPreviewTemplate(defaultTemplate);
    }
  }, []);

  // Fetch customers whose license expires in ≤ 30 days
  useEffect(() => {
    const fetchExpiringCustomers = async () => {
      setFetchingCustomers(true);
      setError(null);

      try {
        const response = await api.get("/licenses/expiring-soon");

        if (Array.isArray(response.data)) {
          setCustomers(response.data);

          // Set default selected phone for each customer if phones exist
          const phonesMap = {};
          response.data.forEach((c) => {
            if (c.phones && c.phones.length > 0) {
              phonesMap[c.id] = c.phones[0].number; // default first number
            }
          });
          setSelectedPhones(phonesMap);
        } else {
          setCustomers([]);
          console.warn("Invalid response format from API");
        }
      } catch (err) {
        console.error("Error fetching expiring licenses:", err);
        setError(
          `Failed to load customer data: ${
            err.response?.data?.message || err.message
          }`
        );
        setCustomers([]);
      } finally {
        setFetchingCustomers(false);
      }
    };

    fetchExpiringCustomers();
  }, []);

  // Handle phone number select change per customer
  const handlePhoneChange = (customerId, phoneNumber) => {
    setSelectedPhones((prev) => ({
      ...prev,
      [customerId]: phoneNumber,
    }));
  };

  // Send SMS to specific customer phone
  const handleSendSMS = async (customer) => {
    if (!selectedTemplate) {
      alert("Please select a template before sending.");
      return;
    }

    const phone = selectedPhones[customer.id];
    if (!phone) {
      alert("Please select a phone number to send the SMS.");
      return;
    }

    // Replace placeholders
    const message = selectedTemplate
      .replace(/{name}/g, customer.shopName || "Valued Customer")
      .replace(/{expiry_date}/g, customer.expiryDate || "N/A");

    setSendingToId(customer.id);
    try {
      const response = await api.post("/send-sms", {
        phone,
        message,
        customerId: customer.id,
      });

      console.log("SMS sent successfully:", response.data);
      alert(`✅ SMS sent successfully to ${customer.shopName} (${phone})`);
    } catch (error) {
      console.error("Error sending SMS:", error);
      alert(
        `❌ Failed to send SMS: ${
          error.response?.data?.message || error.message || "Unknown error"
        }`
      );
    } finally {
      setSendingToId(null);
    }
  };

  const handleTemplateChange = (e) => {
    const selectedValue = e.target.value;
    setSelectedTemplate(selectedValue);
    const template = templates.find((t) => t.message === selectedValue);
    setPreviewTemplate(template);
  };

  const getPreviewMessage = () => {
    if (!previewTemplate || customers.length === 0)
      return previewTemplate?.message || "";
    const sampleCustomer = customers[0];
    return previewTemplate.message
      .replace(/{name}/g, sampleCustomer.shopName || "[Customer Name]")
      .replace(/{expiry_date}/g, sampleCustomer.expiryDate || "[Expiry Date]");
  };

  return (
    <div className="sms-container">
      <div className="sms-header">
        <h2 className="sms-title">
          <span className="sms-icon">📱</span>
          SMS Notification Center
        </h2>
        <p className="sms-subtitle">License Expiry Notifications (30 Days)</p>
      </div>

      {/* Template Selection */}
      <div className="template-section">
        <div className="template-selector">
          <label className="template-label">Select SMS Template</label>
          <select
            className="template-dropdown"
            value={selectedTemplate}
            onChange={handleTemplateChange}
          >
            <option value="">-- Choose Template --</option>
            {templates.map((template, index) => (
              <option key={index} value={template.message}>
                {template.name} {template.isDefault ? "(Default)" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Template Preview Box */}
        {previewTemplate && (
          <div className="template-preview-box">
            <div className="preview-header">
              <span className="preview-title">📋 Template Preview</span>
              <span className="preview-badge">{previewTemplate.name}</span>
            </div>
            <div className="preview-content">
              <pre className="preview-text">{getPreviewMessage()}</pre>
            </div>
            <div className="preview-footer">
              <small>
                ✨ This message will be sent to customers with licenses
                expiring within 30 days
              </small>
            </div>
          </div>
        )}
      </div>

      {/* Customers List */}
      <div className="customers-section">
        <div className="customers-header">
          <h3 className="customers-title">👥 Customers Requiring Notification</h3>
          <div className="customers-count">
            {fetchingCustomers ? (
              <span>🔄 Loading...</span>
            ) : (
              <span>
                {customers.length} customer
                {customers.length !== 1 ? "s" : ""} found
              </span>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <div>
              <strong>Error loading customer data:</strong>
              <p>{error}</p>
              <button className="retry-btn" onClick={() => window.location.reload()}>
                🔄 Retry
              </button>
            </div>
          </div>
        )}

        <div className="customers-table-container">
          <table className="customers-table">
            <thead>
              <tr>
                <th>🏪 Shop Name</th>
                <th>📞 Select Phone Number</th>
                <th>📅 Expiry Date</th>
                <th>🚀 Action</th>
              </tr>
            </thead>
            <tbody>
              {fetchingCustomers ? (
                <tr>
                  <td colSpan="4" className="loading-customers">
                    <div className="loading-content">
                      <span className="loading-spinner">🔄</span>
                      <p>Loading customers with expiring licenses...</p>
                    </div>
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((customer, index) => {
                  const daysUntilExpiry = customer.expiryDate
                    ? Math.ceil(
                        (new Date(customer.expiryDate) - new Date()) /
                          (1000 * 60 * 60 * 24)
                      )
                    : "N/A";

                  return (
                    <tr key={customer.id || index} className="customer-row">
                      <td className="shop-name">
                        {customer.shopName || "N/A"}
                        {daysUntilExpiry !== "N/A" && daysUntilExpiry <= 7 && (
                          <span className="urgent-badge">🚨 Urgent</span>
                        )}
                      </td>

                      <td className="phone-select">
                        {customer.phones && customer.phones.length > 0 ? (
                          <select
                            value={selectedPhones[customer.id] || ""}
                            onChange={(e) =>
                              handlePhoneChange(customer.id, e.target.value)
                            }
                          >
                            {customer.phones.map((phoneObj) => (
                              <option key={phoneObj.id} value={phoneObj.number}>
                                {phoneObj.number}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>No phone numbers available</span>
                        )}
                      </td>

                      <td className="expiry-date">
                        {customer.expiryDate || "N/A"}
                        {daysUntilExpiry !== "N/A" && (
                          <small className="days-remaining">
                            ({daysUntilExpiry} days left)
                          </small>
                        )}
                      </td>

                      <td>
                        <button
                          className="send-btn"
                          disabled={
                            sendingToId === customer.id ||
                            !selectedTemplate ||
                            !selectedPhones[customer.id]
                          }
                          onClick={() => handleSendSMS(customer)}
                          title={
                            !selectedPhones[customer.id]
                              ? "Please select a phone number"
                              : "Send SMS notification"
                          }
                        >
                          {sendingToId === customer.id ? "⏳ Sending..." : "📤 Send SMS"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="no-customers">
                    <div className="no-customers-content">
                      <span className="no-customers-icon">✅</span>
                      <p>No customers found with licenses expiring in 30 days.</p>
                      <small>All licenses are up to date!</small>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SMS;
