// frontend/src/pages/HomePage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth'; // Import useAuth hook directly
import './HomePage.css'; // Import the dedicated CSS for this page

const HomePage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Get the login function directly from the useAuth hook
  const { login } = useAuth();

  const handlePatientLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      
      // Basic check: Ensure the logged-in user is a patient for this specific form
      if (response.data.role !== 'patient') {
          setError('This login is for Patients only. Please use Admin/Doctor buttons above.');
          setLoading(false);
          return;
      }
      
      // Call the login function from useAuth to update global state and localStorage
      login(response.data.token, response.data.role, response.data._id);

      navigate('/dashboard'); // Redirect to dashboard on successful patient login
    } catch (err) {
      console.error('Patient Login error:', err.response?.data?.message || err.message);
      setError(err.response?.data?.message || 'Patient login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page-redesign-container">
      {/* Home Page Specific Navbar */}
      <nav className="home-navbar">
        <Link to="/" className="home-navbar-brand">Clinic Management System</Link>
        <div className="home-navbar-buttons">
          {/* Note: /login page will handle actual role-based redirection after login */}
          <Link to="/login" className="home-navbar-btn">Admin Login</Link> 
          <Link to="/login" className="home-navbar-btn">Doctor Login</Link>
        </div>
      </nav>

      {/* Main Content Section */}
      <section className="home-content-section">
        {/* Left Section: Patient Login Form */}
        <div className="patient-login-section">
          <h2 className="patient-login-heading">Patient Login</h2>
          <form onSubmit={handlePatientLoginSubmit} className="patient-login-form">
            <div className="form-group">
              <label htmlFor="patient-email">Email:</label>
              <input
                type="email"
                id="patient-email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="patient-password">Password:</label>
              <input
                type="password"
                id="patient-password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="patient-login-error">{error}</p>}

            <button type="submit" className="patient-login-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Patient Login'}
            </button>
          </form>

          <div className="signup-prompt">
            Don't have an account? <Link to="/register" className="signup-link">Sign Up as Patient</Link>
          </div>
        </div>

        {/* Right Section: Image */}
        <div className="image-section">
          {/* Placeholder image, replace with your actual image path */}
          <img
            src="/Hospital Environment.jpg"
            alt="Clinic Management System"
            className="clinic-illustration-image"
          />
        </div>
      </section>
    </div>
  );
};

export default HomePage;