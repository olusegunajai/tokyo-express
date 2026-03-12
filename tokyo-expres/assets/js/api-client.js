/**
 * Tokyo Express CMS - Public API Client
 * Read-only access for public website
 */

const PublicAPI = (function() {
  'use strict';

  const API_BASE = '/api';

  async function request(endpoint) {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) throw new Error('API request failed');
    return response.json();
  }

  return {
    // Routes - public access
    getRoutes: () => request('/routes'),
    getRoute: (id) => request(`/routes/${id}`),
    
    // Stations - public access
    getStations: () => request('/stations'),
    getStation: (id) => request(`/stations/${id}`),
    
    // Content - public access (published only)
    getContent: (params = {}) => {
      const query = new URLSearchParams({ status: 'published', ...params }).toString();
      return request(`/content?${query}`);
    },
    getArticle: (id) => request(`/content/${id}`),
    
    // Stats
    getStats: () => request('/stats'),
    
    // Health
    healthCheck: () => request('/health')
  };
})();