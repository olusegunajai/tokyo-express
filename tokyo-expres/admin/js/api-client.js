/**
 * Tokyo Express CMS - Admin API Client
 * Handles all API communication with Neon DB backend
 */

const API_BASE = '/api';
const AUTH_BASE = '/auth';

const ApiClient = (function() {
  'use strict';

  let authToken = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');

  /**
   * Make authenticated API request
   */
  async function request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
        ...options.headers
      },
      ...options
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        // Token expired, try to refresh
        const refreshed = await refreshToken();
        if (refreshed) {
          // Retry request with new token
          config.headers.Authorization = `Bearer ${authToken}`;
          return fetch(url, config).then(handleResponse);
        } else {
          // Refresh failed, logout
          logout();
          throw new Error('Session expired');
        }
      }

      return handleResponse(response);
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async function handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || error.message || `HTTP ${response.status}`);
    }
    return response.json();
  }

  /**
   * Authentication endpoints
   */
  async function login(email, password, remember = false) {
    const response = await fetch(`${AUTH_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, remember })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data = await response.json();
    
    // Store token
    authToken = data.token;
    if (remember) {
      localStorage.setItem('auth_token', authToken);
    } else {
      sessionStorage.setItem('auth_token', authToken);
    }
    
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data;
  }

  async function logout() {
    try {
      await fetch(`${AUTH_BASE}/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      clearAuth();
    }
  }

  async function refreshToken() {
    try {
      const response = await fetch(`${AUTH_BASE}/refresh`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        authToken = data.token;
        
        // Update storage
        if (localStorage.getItem('auth_token')) {
          localStorage.setItem('auth_token', authToken);
        } else {
          sessionStorage.setItem('auth_token', authToken);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  function clearAuth() {
    authToken = null;
    localStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  function isAuthenticated() {
    return !!authToken;
  }

  function getCurrentUser() {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  }

  /**
   * Package endpoints
   */
  const packages = {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/packages?${query}`);
    },
    
    get: (id) => request(`/packages/${id}`),
    
    create: (data) => request('/packages', {
      method: 'POST',
      body: data
    }),
    
    update: (id, data) => request(`/packages/${id}`, {
      method: 'PUT',
      body: data
    }),
    
    delete: (id) => request(`/packages/${id}`, {
      method: 'DELETE'
    })
  };

  /**
   * User endpoints
   */
  const users = {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/users?${query}`);
    },
    
    get: (id) => request(`/users/${id}`),
    
    create: (data) => request('/users', {
      method: 'POST',
      body: data
    }),
    
    update: (id, data) => request(`/users/${id}`, {
      method: 'PUT',
      body: data
    }),
    
    delete: (id) => request(`/users/${id}`, {
      method: 'DELETE'
    })
  };

  /**
   * Route endpoints
   */
  const routes = {
    list: () => request('/routes'),
    
    get: (id) => request(`/routes/${id}`),
    
    create: (data) => request('/routes', {
      method: 'POST',
      body: data
    }),
    
    update: (id, data) => request(`/routes/${id}`, {
      method: 'PUT',
      body: data
    }),
    
    delete: (id) => request(`/routes/${id}`, {
      method: 'DELETE'
    })
  };

  /**
   * Content endpoints
   */
  const content = {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/content?${query}`);
    },
    
    get: (id) => request(`/content/${id}`),
    
    create: (data) => request('/content', {
      method: 'POST',
      body: data
    }),
    
    update: (id, data) => request(`/content/${id}`, {
      method: 'PUT',
      body: data
    }),
    
    delete: (id) => request(`/content/${id}`, {
      method: 'DELETE'
    })
  };

  /**
   * Station endpoints
   */
  const stations = {
    list: () => request('/stations'),
    get: (id) => request(`/stations/${id}`),
    create: (data) => request('/stations', { method: 'POST', body: data })
  };

  /**
   * Settings endpoints
   */
  const settings = {
    get: () => request('/settings'),
    update: (data) => request('/settings', { method: 'PUT', body: data })
  };

  /**
   * Stats endpoint
   */
  const stats = {
    get: () => request('/stats')
  };

  /**
   * Health check
   */
  const health = {
    check: () => request('/health')
  };

  // Public API
  return {
    // Auth
    login,
    logout,
    refreshToken,
    isAuthenticated,
    getCurrentUser,
    clearAuth,
    
    // Resources
    packages,
    users,
    routes,
    content,
    stations,
    settings,
    stats,
    health,
    
    // Raw request
    request
  };
})();