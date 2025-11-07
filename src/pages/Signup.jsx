import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../features/auth/authSlice';
import '../styles/SignUp.css';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });
  
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Valid email is required';
    }
    
    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    if (!formData.password.match(/^(?=.*[0-9])(?=.*[!@#$%^&*])/)) {
      newErrors.password = 'Password must contain a number and special character';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      console.log('Submitting registration data:', {
        ...formData,
        password: '[HIDDEN]'
      });

      console.log('Attempting registration with:', {
        name: formData.name,
        email: formData.email,
        role: formData.role
      });

      const response = await fetch('https://my-backend-ov6w.onrender.com/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role
        }),
      });

      const data = await response.json();
      console.log('Registration response:', data);

      console.log('Server response:', {
        status: response.status,
        statusText: response.statusText,
        data
      });

      if (!response.ok) {
        if (data.errors) {
          throw new Error(data.errors.join(', '));
        }
        throw new Error(data.message || `Registration failed with status ${response.status}`);
      }

      // Check the actual response structure
      console.log('Registration response data:', data);

      if (!data.token && !data.data) {
        // Some APIs return data in a 'data' property
        throw new Error('Invalid response format from server. Response: ' + JSON.stringify(data));
      }

      // Store user data with token
      const userData = {
        ...(data.user || data.data),
        token: data.token
      };

      // Update Redux state
      dispatch(loginSuccess(userData));
      
      // Navigate to appropriate dashboard
      navigate(userData.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ 
        submit: error.message || 'Registration failed. Please try again.' 
      });
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      // In production, implement actual Google OAuth
      const mockGoogleUser = {
        id: Math.floor(Math.random() * 1000),
        name: 'Google User',
        email: 'google.user@example.com',
        role: formData.role
      };
      
      dispatch(loginSuccess(mockGoogleUser));
      navigate(formData.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      setErrors({ submit: 'Google sign up failed. Please try again.' });
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <div className="signup-header">
          <h1 className="signup-title">Create Account</h1>
          <p className="text-muted">Join our community of road safety champions</p>
        </div>
        
        <button className="google-button mb-4" onClick={handleGoogleSignUp}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" 
               alt="Google" 
               className="google-icon" />
          Sign up with Google
        </button>
        
        <div className="divider">
          <span>or sign up with email</span>
        </div>

        <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <div className="form-floating">
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      id="name"
                      name="name"
                      placeholder="Your Name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                    <label htmlFor="name">Full Name</label>
                    <i className="bi bi-person form-icon"></i>
                  </div>
                  {errors.name && <div className="invalid-feedback show">{errors.name}</div>}
                </div>

                <div className="form-group">
                  <div className="form-floating">
                    <input
                      type="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Your Email"
                    />
                    <label htmlFor="email">Email address</label>
                    <i className="bi bi-envelope form-icon"></i>
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-floating">
                    <input
                      type="password"
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Password"
                    />
                    <label htmlFor="password">Password</label>
                    <i className="bi bi-lock form-icon"></i>
                    {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-floating">
                    <input
                      type="password"
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm Password"
                    />
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <i className="bi bi-lock-check form-icon"></i>
                    {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-floating">
                    <select
                      className="form-select"
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                    >
                      <option value="user">Normal User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <label htmlFor="role">Select Role</label>
                    <i className="bi bi-person-badge form-icon"></i>
                  </div>
                </div>

                {errors.submit && (
                  <div className="alert alert-danger mb-3">{errors.submit}</div>
                )}

                <button type="submit" className="btn btn-primary w-100">
                  Sign Up
                </button>
        </form>
      </div>
    </div>
  );
}

export default Signup;