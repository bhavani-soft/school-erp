import axios from 'axios';

// Parse URL: e.g. "greenwood.smartschool.com" -> "greenwood", "dps.localhost" -> "dps"
const host = window.location.hostname;
const parts = host.split('.');
let activeSubdomain = 'default';

if (parts.length > 2) {
  activeSubdomain = parts[0];
} else if (parts.length === 2 && parts[1] === 'localhost') {
  activeSubdomain = parts[0];
}

// Use VITE_API_URL env var (set in Vercel) or fall back to GCP for local dev
const API_BASE = import.meta.env.VITE_API_URL || 'http://35.223.160.10/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'X-Tenant-Subdomain': activeSubdomain
  }
});

// Request Interceptor to dynamically inject selected school context and JWT token
api.interceptors.request.use(
  (config) => {
    const selectedSchoolId = localStorage.getItem('active_school_id');
    if (selectedSchoolId) {
      config.headers['X-Selected-School-ID'] = selectedSchoolId;
    }

    // Inject JWT token for authenticated requests
    const token = localStorage.getItem('school_erp_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Inject active user information for backend DPDP auditing
    const savedUser = localStorage.getItem("school_erp_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.id) {
          config.headers['X-Logged-In-User-Id'] = parsed.id;
          config.headers['X-Logged-In-User-Name'] = parsed.name;
        }
      } catch (e) {
        console.error("Axios interceptor context parsing failed", e);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor to catch 401 Unauthorized errors and force logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Session expired or invalid token. Redirecting to login...");
      localStorage.removeItem("school_erp_user");
      localStorage.removeItem("school_erp_token");
      localStorage.removeItem("active_school_id");
      // Force reload to login route
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
