import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../features/auth/authSlice';
import '../styles/Login.css';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'user'
  });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    setError('');

    try {
      console.log('Attempting login with:', { ...formData, password: '***' });
      
      const response = await fetch('https://my-backend-ov6w.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: formData.role
        }),
      });

      const data = await response.json();
      console.log('Login response:', { ...data, token: data.token ? '[EXISTS]' : '[MISSING]' });

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      if (!data.user || !data.token) {
        throw new Error('Invalid server response');
      }

      if (data.user.role !== formData.role) {
        throw new Error('Invalid role for this user');
      }

      // Create user data object with token
      const userData = {
        ...data.user,
        token: data.token
      };

      // Update Redux state and localStorage
      dispatch(loginSuccess(userData));

      // Navigate based on role
      navigate(userData.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      setError(error.message);
      dispatch(loginFailure(error.message));
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">Welcome Back!</h1>
          <p className="login-subtitle">Log in to your Road Hazard Reporter account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="form-floating">
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <label htmlFor="email">Email address</label>
            </div>
            <i className="bi bi-envelope form-icon"></i>
          </div>
          
          <div className="form-group">
            <div className="form-floating">
              <input
                type="password"
                className="form-control"
                id="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <label htmlFor="password">Password</label>
            </div>
            <i className="bi bi-lock form-icon"></i>
          </div>

          <div className="form-group">
            <div className="form-floating">
              <select
                className="form-select"
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
              </select>
              <label htmlFor="role">Select Role</label>
              <i className="bi bi-person-badge form-icon"></i>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger mb-3">
              {error}
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="remember" />
              <label className="form-check-label" htmlFor="remember">Remember me</label>
            </div>
            <Link to="/forgot-password" className="text-primary text-decoration-none">
              Forgot Password?
            </Link>
          </div>

          <button type="submit" className="login-button">
            <span>Log In</span>
          </button>

          <div className="divider">
            <span>or continue with</span>
          </div>

          <div className="social-login">
            <button type="button" className="social-button">
              <i className="bi bi-google"></i>
            </button>
            <button type="button" className="social-button">
              <i className="bi bi-facebook"></i>
            </button>
            <button type="button" className="social-button">
              <i className="bi bi-twitter"></i>
            </button>
          </div>

          <p className="text-center mt-4">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary text-decoration-none">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;