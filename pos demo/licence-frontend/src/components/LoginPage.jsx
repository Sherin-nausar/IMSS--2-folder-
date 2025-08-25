import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './LoginPage.css';

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!licenseKey) {
      setError('Please enter a license key');
      return;
    }
    
    setLoading(true);

    try {
      // First validate the license key
      const licenseResponse = await api.post('/validate-license', { 
        license_key: licenseKey 
      });

      if (!licenseResponse.data.valid) {
        throw new Error('Invalid or expired license key');
      }

      // If license is valid, proceed with login
      const response = await api.post('/login', { 
        email, 
        password,
        license_key: licenseKey 
      });

      // Save token and license key to localStorage
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('license_key', licenseKey);

      // Update Axios default headers
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;

      if (onLoginSuccess) onLoginSuccess();
      navigate('/dashboard');
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        if (status === 401) {
          setError(err.response.data.message || 'Invalid email or password.');
        } else if (status === 403) {
          setError('License key is invalid or has expired.');
        } else if (status === 422) {
          const validationErrors = err.response.data.errors;
          if (validationErrors) {
            const messages = Object.values(validationErrors).flat();
            setError(messages.join(', '));
          } else {
            setError('Validation failed. Please check your input.');
          }
        } else if (status === 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.response.data.message || 'Login failed. Please try again.');
        }
      } else if (err.code === 'ERR_NETWORK') {
        setError('Network error. Please check your internet connection.');
      } else {
        setError(err.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="full-screen-bg d-flex justify-content-center align-items-center vh-100">
      <div className="login-container card shadow p-4">
        <h3 className="text-center mb-4" style={{ color: '#FF0000' }}>
          Admin Login
        </h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="licenseKey" className="form-label">License Key</label>
            <input
              id="licenseKey"
              type="text"
              className="form-control mb-3"
              placeholder="Enter your license key"
              value={licenseKey}
              onChange={(e) => { setLicenseKey(e.target.value); setError(''); }}
              required
              disabled={loading}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3 position-relative">
            <label htmlFor="password" className="form-label">Password</label>
            <div className="input-group">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                required
                disabled={loading}
              />
              <span
                className="input-group-text"
                style={{ cursor: 'pointer' }}
                onClick={() => setShowPassword(!showPassword)}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </span>
            </div>
          </div>

          <div className="d-grid gap-2">
            <button 
              type="submit" 
              className="btn btn-danger"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
