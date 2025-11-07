import { createSlice } from '@reduxjs/toolkit';

const getInitialUser = () => {
  try {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    localStorage.removeItem('user'); // Clear invalid data
    return null;
  }
};

const initialState = {
  user: getInitialUser(),
  isAuthenticated: !!localStorage.getItem('token'),
  isEmailVerified: false,
  verificationEmailSent: false,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      if (!action.payload || !action.payload.token) {
        console.error('Invalid payload in loginSuccess:', action.payload);
        return;
      }

      // Separate token from user data
      const { token, ...userData } = action.payload;
      
      state.loading = false;
      state.isAuthenticated = true;
      state.user = userData;
      state.error = null;
      
      // Store in localStorage
      try {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', token);
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isEmailVerified = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
    verificationEmailSent: (state) => {
      state.verificationEmailSent = true;
    },
    emailVerified: (state) => {
      state.isEmailVerified = true;
      if (state.user) {
        state.user.emailVerified = true;
      }
    }
  }
});

export const { 
  loginStart, 
  loginSuccess, 
  loginFailure, 
  logout,
  updateUser,
  verificationEmailSent,
  emailVerified
} = authSlice.actions;

export default authSlice.reducer;