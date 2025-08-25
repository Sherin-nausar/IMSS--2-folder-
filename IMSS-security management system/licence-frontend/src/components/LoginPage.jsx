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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/login', { email, password });

      // Save token to localStorage
      localStorage.setItem('token', response.data.access_token);

      // Update Axios default headers
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;

      // Callback if provided
      if (onLoginSuccess) onLoginSuccess();

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        if (status === 401) {
          setError(err.response.data.message || 'Invalid email or password.');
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
        setError('An unexpected error occurred. Please try again.');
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
        <form onSubmit={handleLogin}>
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

          {error && (
            <div className="alert alert-danger mb-3" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <div className="d-grid">
            <button
              type="submit"
              className="btn btn-maroon"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Login
                </>
              )}
            </button>
          </div>
        </form>


      </div>
    </div>
  );
}

export default LoginPage;
