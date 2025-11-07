import axios from 'axios';

// Create an axios instance with custom configuration
const api = axios.create({
    baseURL: 'https://my-backend-ov6w.onrender.com',
    // Remove default Content-Type to let axios set it automatically for FormData
    timeout: 30000, // Increased timeout for Render's cold starts
    withCredentials: true // Enable sending cookies with requests if needed
});

// Add a request interceptor to include auth token if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Add a response interceptor to handle common errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Network error or server not responding
        if (!error.response) {
            console.error('Network Error:', error.message);
            // You might want to show a user-friendly error message here
            return Promise.reject({
                message: 'Unable to connect to the server. Please check your internet connection or try again later.'
            });
        }

        // Handle specific status codes
        switch (error.response.status) {
            case 401:
                // Unauthorized
                localStorage.removeItem('token');
                window.location.href = '/login';
                break;
            case 403:
                // Forbidden
                console.error('Access forbidden');
                break;
            case 404:
                // Not found
                console.error('Resource not found');
                break;
            case 500:
                // Server error
                console.error('Server error:', error.response.data);
                break;
            default:
                console.error('API Error:', error.response.data);
        }
        
        return Promise.reject(error);
    }
);

export default api;