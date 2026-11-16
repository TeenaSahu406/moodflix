// src/api.js
// Single source of truth for the API base URL.
// Vite's dev server proxies /api → http://localhost:5000 (see vite.config.js),
// so we leave baseURL empty here and every page uses a relative /api path.
// This works both locally (via proxy) and when deployed (set VITE_API_URL env var).

import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',   // '' = use Vite proxy in dev
  timeout: 15000,
});

// Global response interceptor – if a 401 comes back, the session is stale;
// wipe localStorage so the app snaps back to the login page cleanly.
instance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('moodflix_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default instance;